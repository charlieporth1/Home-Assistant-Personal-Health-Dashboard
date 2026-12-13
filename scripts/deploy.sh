#!/usr/bin/env bash
set -euo pipefail

HOST="${HA_HOST:-charlieporth1@100.123.122.46}"
CONTAINER="${HA_CONTAINER:-home-assistant}"
HA_CONFIG_DIR="${HA_CONFIG_DIR:-/mnt/HDD/var/lib/docker/volumes/ha-config/_data}"
CARD_VERSION="1.0.0"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

echo "==> Deploying Health Dashboard v${CARD_VERSION} to ${HOST}"

# 1. Copy JS card bundle and YAML dashboard to server /tmp
scp -q "$PROJECT_DIR/www/health-dashboard-card.js" "${HOST}:/tmp/health-dashboard-card.js"
scp -q "$PROJECT_DIR/dashboards/health_dashboard.yaml" "${HOST}:/tmp/health_dashboard.yaml"

# 2. Install files, register Lovelace resource, and add YAML dashboard entry idempotently
ssh "$HOST" "sudo bash -s" <<EOF
set -euo pipefail

CONFIG_DIR="${HA_CONFIG_DIR}"
TS=\$(date +%Y%m%d-%H%M%S)

mkdir -p "\$CONFIG_DIR/www/health-dashboard"
cp /tmp/health-dashboard-card.js "\$CONFIG_DIR/www/health-dashboard/health-dashboard-card.js"
cp /tmp/health_dashboard.yaml "\$CONFIG_DIR/health_dashboard.yaml"
chmod 644 "\$CONFIG_DIR/www/health-dashboard/health-dashboard-card.js" "\$CONFIG_DIR/health_dashboard.yaml"
rm -f /tmp/health-dashboard-card.js /tmp/health_dashboard.yaml

# Register or update Lovelace resource
python3 - "\$CONFIG_DIR/.storage/lovelace_resources" "${CARD_VERSION}" "\$TS" <<'PYEOF'
import json, shutil, sys, uuid

path, version, ts = sys.argv[1], sys.argv[2], sys.argv[3]
target_prefix = "/local/health-dashboard/health-dashboard-card.js"
target_url = f"{target_prefix}?v={version}"

with open(path, "r", encoding="utf-8") as f:
    data = json.load(f)

items = data.setdefault("data", {}).setdefault("items", [])
found = False
changed = False
for item in items:
    url = item.get("url", "")
    if url.startswith(target_prefix):
        found = True
        if url != target_url or item.get("type") != "module":
            item["url"] = target_url
            item["type"] = "module"
            changed = True
        break

if not found:
    items.append({
        "id": uuid.uuid4().hex,
        "type": "module",
        "url": target_url,
    })
    changed = True

if changed:
    shutil.copy2(path, f"{path}.bak-{ts}")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)
    print(f"Updated lovelace_resources -> {target_url}")
else:
    print(f"lovelace_resources already up to date ({target_url})")
PYEOF

# Ensure health-dashboard is registered under lovelace.dashboards in configuration.yaml
python3 - "\$CONFIG_DIR/configuration.yaml" "\$TS" <<'PYEOF'
import re, shutil, sys

path, ts = sys.argv[1], sys.argv[2]
with open(path, "r", encoding="utf-8") as f:
    text = f.read()

if "health-dashboard:" in text and "health_dashboard.yaml" in text:
    print("configuration.yaml already has health-dashboard registered")
    sys.exit(0)

block = """    health-dashboard:
      mode: yaml
      filename: health_dashboard.yaml
      title: Health
      icon: mdi:heart-pulse
      show_in_sidebar: true
      require_admin: false
"""

m = re.search(r"(^lovelace:\s*\n\s+dashboards:\s*\n)", text, flags=re.MULTILINE)
if m:
    new_text = text[:m.end()] + block + text[m.end():]
else:
    new_text = text.rstrip() + "\n\nlovelace:\n  dashboards:\n" + block

shutil.copy2(path, f"{path}.bak-{ts}")
with open(path, "w", encoding="utf-8") as f:
    f.write(new_text)
print("Registered health-dashboard in configuration.yaml")
PYEOF

echo "==> Validating Home Assistant configuration..."
docker exec "${CONTAINER}" python -m homeassistant --script check_config --config /config | tail -n 20
EOF

echo "==> Restarting Home Assistant container (${CONTAINER}) to load new dashboard..."
ssh "$HOST" "sudo docker restart ${CONTAINER} >/dev/null"

echo "==> Waiting for Home Assistant HTTP on port 8123..."
ssh "$HOST" 'for i in $(seq 1 45); do
  code=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:8123/local/health-dashboard/health-dashboard-card.js || true)
  if [ "$code" = "200" ]; then
    echo "SUCCESS: /local/health-dashboard/health-dashboard-card.js returned HTTP 200 (after ${i} checks)"
    exit 0
  fi
  sleep 2
done
echo "WARNING: Timed out waiting for HTTP 200 on port 8123"
exit 1'

echo "==> Deployment complete! Open: http://100.123.122.46:8123/health-dashboard/overview"
