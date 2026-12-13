# AI Changelog

Changes made to this project with AI assistance (Antigravity).

## 1.0.0 (2026-12-12): Initial custom Health Dashboard & card suite deployed to `max-ubuntu-server`

**Request:** Create a custom Home Assistant dashboard in this directory connecting Feelfit, Google Health, Eight Sleep, and Sleep Climate, write `README.md` and `AI-Changelog.md`, and deploy to `max-ubuntu-server` via Tailscale to test.

- **Server & integration discovery (`max-ubuntu-server` via Tailscale `100.123.122.46`):**
  - Inspected the running `home-assistant` Docker container (`/mnt/HDD/var/lib/docker/volumes/ha-config/_data`), config entries, entity registry, and live recorder states.
  - Mapped live entities across all four requested integrations:
    - `feelfit` (`charlieporth1` — 38 enabled entities including weight, BMI, body fat, muscle, hydration, visceral fat, metabolic age, BMR, bone mass, protein, and body circumferences).
    - `google_health` / `haghs` (`Charles` — 35 enabled entities including steps, distance, active/total calories, resting HR, HRV, SpO2, respiratory rate, sleep stages, nutrition, water intake, and sync status).
    - `eight_sleep` (`charlieporth1@gmail.com` — 94 enabled entities covering both Charles's and Kimberly's sides, hub status, room temperature, alarms, and power consumption via `tplink`).
    - `sleep_climate_ctp` (`Charles` — 4 enabled entities plus the `sleep_climate_ctp/card` WebSocket API and `adjust` / `back_to_plan` services).
- **Custom Web Component card suite (`www/health-dashboard-card.js`):**
  - Built five zero-dependency Shadow DOM Lovelace cards registered in `customElements` and `window.customCards`:
    - `custom:health-overview-card` — Unified readiness banner with SVG progress rings (Sleep, Steps, Feelfit Body Score) and live status tiles across all four integrations.
    - `custom:health-feelfit-card` — Smart scale body composition, BMI badge, 14/30-day SVG weight trend sparkline (via `history/history_during_period`), and collapsible body measurements.
    - `custom:health-google-health-card` — Step goal progress bar, vitals grid, stacked sleep stages bar with efficiency calculation, and nutrition/hydration tiles.
    - `custom:health-eight-sleep-card` — Hub health pills + dual-side interactive temperature controls (`-1°` / `+1°`, Power `heat_cool`/`off`, alarm toggle) and sleep biometrics.
    - `custom:health-sleep-climate-card` — Live `sleep_climate_ctp/card` WebSocket SVG thermal schedule curve (AI plan vs. baseline), clinical rationale notes with clickable PubMed citations, and Start/Stop, ±1° adjust, and Back to Plan controls.
  - Added strict entity-diff memoization (`HealthBaseCard._computeFingerprint`) so cards skip re-rendering when unrelated entities update, preventing browser tab lag/freezes on large HA instances.
  - Added graceful handling of `unknown`/`unavailable` states and click-to-open native `hass-more-info` dialogs on metric tiles.
- **Multi-view Lovelace YAML dashboard (`dashboards/health_dashboard.yaml`):**
  - Created four responsive `sections`-layout views: **Overview**, **Sleep & Climate**, **Body & Feelfit**, and **Activity & Vitals**, pairing the custom cards with native `history-graph` and `entities` cards.
- **Deployment & verification (`scripts/deploy.sh`, `tests/test_cards.mjs`):**
  - Added idempotent Tailscale SSH deploy script that backs up `configuration.yaml` and `.storage/lovelace_resources`, installs the JS module and YAML dashboard, runs Home Assistant `check_config`, restarts `home-assistant`, and verifies HTTP 200 serving of the card bundle.
  - Added Node.js unit test suite (`tests/test_cards.mjs`) verifying all 5 cards' registration, rendering, `NaN`/`undefined` safety, anti-freeze memoization, and Home Assistant service dispatches.
- **Documentation (`README.md`, `AI-Changelog.md`):**
  - Documented architecture, dashboard views, custom cards, deployment, manual setup, testing, and rollback.
