# Home Assistant Health Dashboard

A custom, zero-dependency Home Assistant Lovelace dashboard and Web Component card suite that unifies biometric, body composition, activity, and sleep-climate data from four Home Assistant integrations:

- **Feelfit** (`feelfit`) — Smart scale body composition, BMI, body fat, muscle mass, hydration, visceral fat, metabolic age, BMR, 14/30-day weight sparkline, and collapsible body measurements.
- **Google Health** (`google_health` / `haghs`) — Daily steps progress, distance, active/total calories, resting heart rate, HRV, SpO2, respiratory rate, stacked sleep stage breakdown (Deep / REM / Light / Awake), nutrition, and hydration.
- **Eight Sleep** (`eight_sleep`) — Dual-side interactive temperature controls (`-1°` / `+1°`, Power `heat_cool`/`off`, alarm toggle), bed presence & autopilot badges, hub health (online, water, priming, room temp, power), and sleep scores/biometrics.
- **Sleep Climate** (`sleep_climate_ctp`) — Live AI night program status, interactive SVG thermal schedule curve (via the `sleep_climate_ctp/card` WebSocket API comparing AI Plan vs. baseline), clinical rationale notes with clickable PubMed citations, and Start/Stop, ±1° adjust, and Back to Plan controls.

---

## Dashboard Views

The YAML dashboard (`dashboards/health_dashboard.yaml`) creates a **Health** sidebar item (`mdi:heart-pulse`) with four responsive views:

| View | Path | Contents |
|---|---|---|
| **Overview** | `/health-dashboard/overview` | Unified hero banner (`health-overview-card`) + 2-column grid with Sleep Climate, Eight Sleep, Google Health, and Feelfit cards |
| **Sleep & Climate** | `/health-dashboard/sleep` | Sleep Climate AI curve, Eight Sleep dual-side controls, 24h bed & bedroom temperature history graph, and Eight Sleep diagnostics |
| **Body & Feelfit** | `/health-dashboard/body` | Full Feelfit card (body measurements expanded, 30-day sparkline) + 14-day weight and body composition trend graphs |
| **Activity & Vitals** | `/health-dashboard/activity` | Google Health daily summary + 7-day Resting HR/HRV, Steps/Calories, and Sleep Stage history graphs |

---

## Custom Cards Included

All five cards live in a single self-contained ES module (`www/health-dashboard-card.js`) and register with Home Assistant's visual Card Picker:

| Card Type | Purpose |
|---|---|
| `custom:health-overview-card` | Unified readiness banner with circular gauges (Sleep, Steps, Body Score) and quick-status tiles |
| `custom:health-feelfit-card` | Smart scale body composition, BMI classification, 14/30-day SVG sparkline, and collapsible measurements |
| `custom:health-google-health-card` | Step goal progress bar, vitals grid, stacked sleep stages bar, and nutrition/hydration tiles |
| `custom:health-eight-sleep-card` | Hub status pills + dual-side interactive temperature, power, alarm, and sleep metric controls |
| `custom:health-sleep-climate-card` | Live `sleep_climate_ctp/card` WebSocket thermal curve, AI rationale + PubMed links, and program controls |

### Performance & Reliability

- **Strict entity-diff memoization**: Each card fingerprints only its watched entities (`state` + `last_updated`) and skips re-rendering when unrelated entities update—preventing browser tab lag or freezes on large Home Assistant instances.
- **Throttled WebSocket & history caching**: History sparklines cache for 5 minutes and `sleep_climate_ctp/card` WebSocket calls cache for 2 minutes.
- **Graceful daytime/offline handling**: `unknown` and `unavailable` states (such as Eight Sleep biometrics during daytime) render cleanly as `—` with zero `NaN` or `undefined` leaks.
- **Native More Info dialogs**: Clicking any metric tile opens Home Assistant's native `hass-more-info` history dialog for that entity.
- **Theme-aware styling**: Uses Home Assistant CSS variables (`--ha-card-background`, `--primary-text-color`, `--secondary-text-color`, `--divider-color`, `--primary-color`) for seamless light and dark theme support.

---

## Project Structure

```text
Health-Dashboard/
├── www/
│   └── health-dashboard-card.js   # Custom Web Component card suite (5 cards)
├── dashboards/
│   └── health_dashboard.yaml      # 4-view Lovelace YAML dashboard
├── scripts/
│   └── deploy.sh                  # Idempotent SSH deploy script for max-ubuntu-server
├── tests/
│   └── test_cards.mjs             # Automated Node.js unit tests for all 5 cards
├── README.md
└── AI-Changelog.md
```

---

## Deployment to `max-ubuntu-server`

The server is reachable over Tailscale (`100.123.122.46`). Run:

```bash
./scripts/deploy.sh
```

What `scripts/deploy.sh` does:
1. Copies `www/health-dashboard-card.js` to `/config/www/health-dashboard/health-dashboard-card.js`.
2. Copies `dashboards/health_dashboard.yaml` to `/config/health_dashboard.yaml`.
3. Registers `/local/health-dashboard/health-dashboard-card.js?v=1.0.0` in `.storage/lovelace_resources` (creating a timestamped backup first).
4. Adds `health-dashboard` under `lovelace: dashboards:` in `configuration.yaml` (creating a timestamped backup first).
5. Validates the Home Assistant configuration via `check_config`.
6. Restarts the `home-assistant` Docker container and verifies HTTP 200 on `/local/health-dashboard/health-dashboard-card.js`.

Once deployed, open:
- `http://100.123.122.46:8123/health-dashboard/overview` (or click **Health** in the Home Assistant sidebar).

### Manual Installation (Other Home Assistant Instances)

1. Copy `www/health-dashboard-card.js` to `<config>/www/health-dashboard/health-dashboard-card.js`.
2. In Home Assistant, go to **Settings → Dashboards → ⋮ → Resources → Add Resource**:
   - URL: `/local/health-dashboard/health-dashboard-card.js?v=1.0.0`
   - Type: **JavaScript Module**
3. Copy `dashboards/health_dashboard.yaml` to `<config>/health_dashboard.yaml` and update entity IDs to match your instance.
4. Add to `configuration.yaml` and restart Home Assistant:
   ```yaml
   lovelace:
     dashboards:
       health-dashboard:
         mode: yaml
         filename: health_dashboard.yaml
         title: Health
         icon: mdi:heart-pulse
         show_in_sidebar: true
         require_admin: false
   ```

---

## Testing

Run the local card test suite (verifies element registration, rendering, `NaN`/`undefined` safety, anti-freeze entity memoization, and HA service calls):

```bash
node tests/test_cards.mjs
```

---

## Rollback

To remove the dashboard from `max-ubuntu-server`:
1. Restore the timestamped backups of `configuration.yaml` and `.storage/lovelace_resources` in `/mnt/HDD/var/lib/docker/volumes/ha-config/_data/`.
2. Remove `/config/health_dashboard.yaml` and `/config/www/health-dashboard/`.
3. Restart the `home-assistant` container.
