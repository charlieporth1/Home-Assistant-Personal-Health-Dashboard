/**
 * Health Dashboard Card Suite for Home Assistant
 *
 * Connects and displays:
 *  - Feelfit (body composition & smart scale)
 *  - Google Health / HAGHS (activity, vitals, sleep, nutrition)
 *  - Eight Sleep (dual-side bed climate control, hub status, biometrics)
 *  - Sleep Climate (sleep_climate_ctp AI night program, schedule curve, citations)
 *
 * Cards registered:
 *  - custom:health-overview-card
 *  - custom:health-feelfit-card
 *  - custom:health-google-health-card
 *  - custom:health-eight-sleep-card
 *  - custom:health-sleep-climate-card
 *
 * Zero external dependencies. Strict entity-diff memoization prevents unnecessary
 * re-renders on large Home Assistant instances.
 */

const CARD_VERSION = "1.0.0";

const SHARED_STYLES = `
  :host {
    display: block;
    --hd-bg: var(--ha-card-background, var(--card-background-color, #1c1e26));
    --hd-surface: rgba(127, 138, 168, 0.09);
    --hd-surface-hover: rgba(127, 138, 168, 0.16);
    --hd-border: var(--divider-color, rgba(127, 138, 168, 0.18));
    --hd-text: var(--primary-text-color, #eef1f7);
    --hd-muted: var(--secondary-text-color, #9aa4b8);
    --hd-accent: var(--primary-color, #38bdf8);
    --hd-green: #22c55e;
    --hd-teal: #14b8a6;
    --hd-blue: #3b82f6;
    --hd-indigo: #6366f1;
    --hd-purple: #a855f7;
    --hd-amber: #f59e0b;
    --hd-rose: #f43f5e;
    --hd-cyan: #06b6d4;
    --hd-radius: var(--ha-card-border-radius, 16px);
  }

  ha-card {
    background: var(--hd-bg);
    border-radius: var(--hd-radius);
    border: 1px solid var(--hd-border);
    padding: 18px 20px;
    color: var(--hd-text);
    box-sizing: border-box;
    overflow: hidden;
  }

  .hd-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 16px;
  }

  .hd-title-group {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .hd-icon-badge {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background: rgba(56, 189, 248, 0.14);
    color: var(--hd-accent);
  }

  .hd-icon-badge.green { background: rgba(34, 197, 94, 0.14); color: var(--hd-green); }
  .hd-icon-badge.purple { background: rgba(168, 85, 247, 0.14); color: var(--hd-purple); }
  .hd-icon-badge.indigo { background: rgba(99, 102, 241, 0.14); color: var(--hd-indigo); }
  .hd-icon-badge.amber { background: rgba(245, 158, 11, 0.14); color: var(--hd-amber); }
  .hd-icon-badge.rose { background: rgba(244, 63, 94, 0.14); color: var(--hd-rose); }
  .hd-icon-badge.teal { background: rgba(20, 184, 166, 0.14); color: var(--hd-teal); }

  .hd-title {
    font-size: 1.08rem;
    font-weight: 700;
    letter-spacing: -0.01em;
    line-height: 1.2;
    margin: 0;
  }

  .hd-subtitle {
    font-size: 0.78rem;
    color: var(--hd-muted);
    margin-top: 2px;
  }

  .hd-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 0.74rem;
    font-weight: 600;
    background: var(--hd-surface);
    color: var(--hd-muted);
    white-space: nowrap;
  }

  .hd-pill.active, .hd-pill.ok {
    background: rgba(34, 197, 94, 0.15);
    color: var(--hd-green);
  }
  .hd-pill.cooling {
    background: rgba(56, 189, 248, 0.16);
    color: #38bdf8;
  }
  .hd-pill.heating {
    background: rgba(245, 158, 11, 0.16);
    color: var(--hd-amber);
  }
  .hd-pill.warn {
    background: rgba(244, 63, 94, 0.16);
    color: var(--hd-rose);
  }
  .hd-pill.ai {
    background: rgba(168, 85, 247, 0.16);
    color: var(--hd-purple);
  }

  .hd-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: currentColor;
  }

  .hd-grid {
    display: grid;
    gap: 10px;
  }
  .hd-grid-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .hd-grid-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .hd-grid-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }

  @media (max-width: 600px) {
    .hd-grid-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .hd-grid-3 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  .hd-tile {
    background: var(--hd-surface);
    border: 1px solid transparent;
    border-radius: 12px;
    padding: 12px 13px;
    transition: background 0.15s ease, border-color 0.15s ease, transform 0.12s ease;
    cursor: pointer;
    min-width: 0;
  }

  .hd-tile:hover {
    background: var(--hd-surface-hover);
    border-color: var(--hd-border);
  }

  .hd-tile.static {
    cursor: default;
  }
  .hd-tile.static:hover {
    background: var(--hd-surface);
    border-color: transparent;
  }

  .hd-tile-label {
    font-size: 0.72rem;
    font-weight: 600;
    color: var(--hd-muted);
    text-transform: uppercase;
    letter-spacing: 0.04em;
    display: flex;
    align-items: center;
    gap: 5px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .hd-tile-value {
    font-size: 1.32rem;
    font-weight: 700;
    margin-top: 5px;
    line-height: 1.15;
    letter-spacing: -0.02em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .hd-tile-unit {
    font-size: 0.78rem;
    font-weight: 500;
    color: var(--hd-muted);
    margin-left: 3px;
  }

  .hd-tile-sub {
    font-size: 0.72rem;
    color: var(--hd-muted);
    margin-top: 3px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .hd-section-label {
    font-size: 0.72rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--hd-muted);
    margin: 16px 0 8px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .hd-btn {
    appearance: none;
    border: 1px solid var(--hd-border);
    background: var(--hd-surface);
    color: var(--hd-text);
    border-radius: 10px;
    padding: 7px 13px;
    font-size: 0.8rem;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    transition: background 0.15s ease, border-color 0.15s ease, transform 0.1s ease;
    font-family: inherit;
  }

  .hd-btn:hover {
    background: var(--hd-surface-hover);
    border-color: var(--hd-accent);
  }
  .hd-btn:active { transform: scale(0.97); }

  .hd-btn.primary {
    background: var(--hd-accent);
    color: #0b1120;
    border-color: transparent;
  }
  .hd-btn.primary:hover { filter: brightness(1.08); }

  .hd-btn.danger {
    background: rgba(244, 63, 94, 0.16);
    color: var(--hd-rose);
    border-color: rgba(244, 63, 94, 0.3);
  }

  .hd-btn.small {
    padding: 5px 10px;
    font-size: 0.74rem;
    border-radius: 8px;
  }

  .hd-bar-track {
    width: 100%;
    height: 8px;
    border-radius: 999px;
    background: rgba(127, 138, 168, 0.18);
    overflow: hidden;
    display: flex;
  }

  .hd-bar-fill {
    height: 100%;
    transition: width 0.35s ease;
  }

  .hd-legend {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 14px;
    margin-top: 8px;
    font-size: 0.74rem;
    color: var(--hd-muted);
  }

  .hd-legend-item {
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }

  .hd-swatch {
    width: 9px;
    height: 9px;
    border-radius: 3px;
    flex-shrink: 0;
  }

  .hd-divider {
    height: 1px;
    background: var(--hd-border);
    margin: 14px 0;
  }

  .hd-ring-wrap {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .hd-ring-center {
    position: absolute;
    text-align: center;
    line-height: 1.1;
  }

  .hd-ring-val {
    font-size: 1.15rem;
    font-weight: 800;
  }

  .hd-ring-lbl {
    font-size: 0.64rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--hd-muted);
  }

  .hd-collapsible-toggle {
    background: none;
    border: none;
    color: var(--hd-accent);
    font-size: 0.75rem;
    font-weight: 600;
    cursor: pointer;
    padding: 2px 4px;
    font-family: inherit;
  }
  .hd-collapsible-toggle:hover { text-decoration: underline; }

  .hd-sparkline-box {
    background: var(--hd-surface);
    border-radius: 12px;
    padding: 10px 12px;
    margin-top: 12px;
  }
`;

/* =========================
 * Shared Utility Functions
 * ========================= */

function isValidState(st) {
  return st && st.state !== undefined && st.state !== null &&
    st.state !== "unknown" && st.state !== "unavailable" && st.state !== "";
}

function getStateObj(hass, entityId) {
  if (!hass || !entityId || !hass.states) return null;
  return hass.states[entityId] || null;
}

function numVal(hass, entityId) {
  const st = getStateObj(hass, entityId);
  if (!isValidState(st)) return null;
  const n = Number(st.state);
  return Number.isFinite(n) ? n : null;
}

function strVal(hass, entityId, fallback = "—") {
  const st = getStateObj(hass, entityId);
  return isValidState(st) ? String(st.state) : fallback;
}

function fmtNum(n, decimals = 1, fallback = "—") {
  if (n === null || n === undefined || !Number.isFinite(n)) return fallback;
  return decimals === 0 ? Math.round(n).toLocaleString() : n.toFixed(decimals);
}

function fmtHours(h, fallback = "—") {
  if (h === null || h === undefined || !Number.isFinite(h)) return fallback;
  const totalMin = Math.round(h * 60);
  const hrs = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
}

function fmtSeconds(s, fallback = "—") {
  if (s === null || s === undefined || !Number.isFinite(s)) return fallback;
  return fmtHours(s / 3600, fallback);
}

function fmtTimeShort(isoStr, fallback = "—") {
  if (!isoStr || isoStr === "unknown" || isoStr === "unavailable") return fallback;
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return fallback;
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function fmtRelativeTime(isoStr, fallback = "—") {
  if (!isoStr || isoStr === "unknown" || isoStr === "unavailable") return fallback;
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return fallback;
  const diffMin = Math.round((Date.now() - d.getTime()) / 60000);
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.round(diffHr / 24)}d ago`;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function openMoreInfo(el, entityId) {
  if (!entityId) return;
  el.dispatchEvent(new CustomEvent("hass-more-info", {
    bubbles: true,
    composed: true,
    detail: { entityId },
  }));
}

function buildRingSvg(pct, size, stroke, color, label, displayVal) {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(pct) ? pct : 0));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;
  return `
    <div class="hd-ring-wrap" style="width:${size}px;height:${size}px;">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none"
          stroke="rgba(127,138,168,0.18)" stroke-width="${stroke}" />
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none"
          stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"
          stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"
          transform="rotate(-90 ${size / 2} ${size / 2})" />
      </svg>
      <div class="hd-ring-center">
        <div class="hd-ring-val">${escapeHtml(displayVal)}</div>
        <div class="hd-ring-lbl">${escapeHtml(label)}</div>
      </div>
    </div>
  `;
}

function buildSparklineSvg(points, color = "#38bdf8", height = 46) {
  if (!points || points.length < 2) {
    return `<div style="font-size:0.74rem;color:var(--hd-muted);padding:8px 0;">Not enough recent history yet</div>`;
  }
  const width = 280;
  const padY = 6;
  const min = Math.min(...points.map(p => p.v));
  const max = Math.max(...points.map(p => p.v));
  const span = max - min || 1;
  const coords = points.map((p, i) => {
    const x = (i / (points.length - 1)) * width;
    const y = height - padY - ((p.v - min) / span) * (height - padY * 2);
    return [x, y];
  });
  const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c[0].toFixed(1)},${c[1].toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L${width},${height} L0,${height} Z`;
  const last = coords[coords.length - 1];
  return `
    <svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" preserveAspectRatio="none" style="display:block;overflow:visible;">
      <defs>
        <linearGradient id="sp-${color.replace("#", "")}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${color}" stop-opacity="0.32" />
          <stop offset="100%" stop-color="${color}" stop-opacity="0.0" />
        </linearGradient>
      </defs>
      <path d="${areaPath}" fill="url(#sp-${color.replace("#", "")})" />
      <path d="${linePath}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
      <circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="3.5" fill="${color}" />
    </svg>
  `;
}

/* ===================================================
 * Base Card with Strict Entity-Diff Memoization
 * =================================================== */

class HealthBaseCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._lastFingerprint = null;
    this._boundClick = this._onRootClick.bind(this);
  }

  connectedCallback() {
    this.shadowRoot.addEventListener("click", this._boundClick);
  }

  disconnectedCallback() {
    this.shadowRoot.removeEventListener("click", this._boundClick);
  }

  setConfig(config) {
    this._config = { ...this._defaultConfig(), ...(config || {}) };
    this._lastFingerprint = null;
    if (this._hass) this._maybeRender(true);
  }

  set hass(hass) {
    this._hass = hass;
    this._maybeRender(false);
  }

  _defaultConfig() {
    return {};
  }

  _watchedEntities() {
    return [];
  }

  _computeFingerprint(hass) {
    const ids = this._watchedEntities();
    let fp = "";
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i];
      if (!id) continue;
      const st = hass.states[id];
      if (st) {
        fp += id + ":" + st.state + ":" + (st.last_updated || "") + "|";
      } else {
        fp += id + ":missing|";
      }
    }
    return fp;
  }

  _maybeRender(force = false) {
    if (!this._hass) return;
    const fp = this._computeFingerprint(this._hass);
    if (!force && fp === this._lastFingerprint) return;
    this._lastFingerprint = fp;
    this._render();
  }

  _onRootClick(ev) {
    const target = ev.composedPath().find(
      el => el && el.dataset && (el.dataset.entity || el.dataset.action)
    );
    if (!target) return;
    if (target.dataset.action) {
      ev.stopPropagation();
      this._handleAction(target.dataset.action, target.dataset);
    } else if (target.dataset.entity) {
      openMoreInfo(this, target.dataset.entity);
    }
  }

  _handleAction(_action, _dataset) {}

  _render() {}

  getCardSize() {
    return 4;
  }
}

/* ===================================================
 * 1. Health Overview Card (Hero Unified Banner)
 * =================================================== */

class HealthOverviewCard extends HealthBaseCard {
  _defaultConfig() {
    return {
      title: "Health & Sleep Command Center",
      step_goal: 10000,
      entities: {
        weight_feelfit: "sensor.charlieporth1_weight",
        body_score: "sensor.charlieporth1_score",
        bodyfat: "sensor.charlieporth1_bodyfat",
        steps: "sensor.charles_steps",
        rhr: "sensor.charles_resting_heart_rate",
        hrv: "sensor.charles_heart_rate_variability",
        spo2: "sensor.charles_oxygen_saturation",
        time_asleep: "sensor.charles_time_asleep",
        bed_climate: "climate.charles_s_eight_sleep_side_climate",
        bed_temp: "sensor.charles_s_eight_sleep_side_bed_temperature",
        bed_presence: "binary_sensor.charles_s_eight_sleep_side_bed_presence",
        sleep_climate_switch: "switch.sleep_climate_charles_night_program",
        sleep_climate_phase: "sensor.sleep_climate_charles_phase",
        sleep_climate_plan: "sensor.sleep_climate_charles_tonight_s_plan",
      },
    };
  }

  _watchedEntities() {
    return Object.values(this._config.entities || {});
  }

  _render() {
    const e = this._config.entities;
    const h = this._hass;

    const score = numVal(h, e.body_score);
    const weightKg = numVal(h, e.weight_feelfit);
    const weightLb = weightKg !== null ? weightKg * 2.20462 : null;
    const steps = numVal(h, e.steps);
    const stepPct = steps !== null ? Math.min(100, (steps / (this._config.step_goal || 10000)) * 100) : 0;
    const timeAsleep = numVal(h, e.time_asleep);
    const sleepPct = timeAsleep !== null ? Math.min(100, (timeAsleep / 8) * 100) : 0;
    const rhr = numVal(h, e.rhr);
    const hrv = numVal(h, e.hrv);
    const spo2 = numVal(h, e.spo2);

    const bedClimate = getStateObj(h, e.bed_climate);
    const bedTemp = numVal(h, e.bed_temp) ?? (bedClimate?.attributes?.current_temperature ?? null);
    const bedMode = bedClimate?.state || "off";
    const inBed = strVal(h, e.bed_presence, "off") === "on";

    const scActive = strVal(h, e.sleep_climate_switch, "off") === "on";
    const scPhase = strVal(h, e.sleep_climate_phase, "off");
    const scPlan = strVal(h, e.sleep_climate_plan, "—");

    this.shadowRoot.innerHTML = `
      <style>
        ${SHARED_STYLES}
        .ov-rings {
          display: flex;
          align-items: center;
          justify-content: space-around;
          gap: 14px;
          flex-wrap: wrap;
          padding: 6px 0 14px;
        }
        .ov-ring-card {
          display: flex;
          align-items: center;
          gap: 12px;
          background: var(--hd-surface);
          border-radius: 14px;
          padding: 12px 16px;
          flex: 1 1 170px;
          cursor: pointer;
          border: 1px solid transparent;
          transition: background 0.15s ease, border-color 0.15s ease;
        }
        .ov-ring-card:hover {
          background: var(--hd-surface-hover);
          border-color: var(--hd-border);
        }
        .ov-ring-meta { min-width: 0; }
        .ov-ring-title { font-size: 0.78rem; font-weight: 700; color: var(--hd-text); }
        .ov-ring-sub { font-size: 0.74rem; color: var(--hd-muted); margin-top: 3px; }
        .ov-status-bar {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 12px;
        }
      </style>
      <ha-card>
        <div class="hd-header">
          <div class="hd-title-group">
            <div class="hd-icon-badge rose"><ha-icon icon="mdi:heart-pulse"></ha-icon></div>
            <div>
              <h2 class="hd-title">${escapeHtml(this._config.title)}</h2>
              <div class="hd-subtitle">Feelfit &bull; Google Health &bull; Eight Sleep &bull; Sleep Climate</div>
            </div>
          </div>
          <div class="hd-pill ${inBed ? "cooling" : "ok"}">
            <span class="hd-dot"></span>
            ${inBed ? "In Bed" : "Awake"}
          </div>
        </div>

        <div class="ov-rings">
          <div class="ov-ring-card" data-entity="${escapeHtml(e.time_asleep)}">
            ${buildRingSvg(sleepPct, 66, 6, "#6366f1", "Sleep", fmtHours(timeAsleep))}
            <div class="ov-ring-meta">
              <div class="ov-ring-title">Last Sleep</div>
              <div class="ov-ring-sub">Goal: 8h 0m</div>
            </div>
          </div>

          <div class="ov-ring-card" data-entity="${escapeHtml(e.steps)}">
            ${buildRingSvg(stepPct, 66, 6, "#22c55e", "Steps", fmtNum(steps, 0))}
            <div class="ov-ring-meta">
              <div class="ov-ring-title">Daily Activity</div>
              <div class="ov-ring-sub">Goal: ${Number(this._config.step_goal || 10000).toLocaleString()}</div>
            </div>
          </div>

          <div class="ov-ring-card" data-entity="${escapeHtml(e.body_score)}">
            ${buildRingSvg(score ?? 0, 66, 6, "#14b8a6", "Score", fmtNum(score, 0))}
            <div class="ov-ring-meta">
              <div class="ov-ring-title">Feelfit Body</div>
              <div class="ov-ring-sub">${weightLb !== null ? `${weightLb.toFixed(1)} lb (${weightKg.toFixed(1)} kg)` : "—"}</div>
            </div>
          </div>
        </div>

        <div class="hd-grid hd-grid-4">
          <div class="hd-tile" data-entity="${escapeHtml(e.rhr)}">
            <div class="hd-tile-label"><ha-icon icon="mdi:heart" style="--mdc-icon-size:14px;color:var(--hd-rose);"></ha-icon> Resting HR</div>
            <div class="hd-tile-value">${fmtNum(rhr, 0)}<span class="hd-tile-unit">bpm</span></div>
            <div class="hd-tile-sub">Google Health</div>
          </div>

          <div class="hd-tile" data-entity="${escapeHtml(e.hrv)}">
            <div class="hd-tile-label"><ha-icon icon="mdi:pulse" style="--mdc-icon-size:14px;color:var(--hd-indigo);"></ha-icon> HRV</div>
            <div class="hd-tile-value">${fmtNum(hrv, 0)}<span class="hd-tile-unit">ms</span></div>
            <div class="hd-tile-sub">SpO2: ${fmtNum(spo2, 0)}%</div>
          </div>

          <div class="hd-tile" data-entity="${escapeHtml(e.bed_climate)}">
            <div class="hd-tile-label"><ha-icon icon="mdi:bed" style="--mdc-icon-size:14px;color:var(--hd-cyan);"></ha-icon> Eight Sleep</div>
            <div class="hd-tile-value">${fmtNum(bedTemp, 0)}<span class="hd-tile-unit">&deg;F</span></div>
            <div class="hd-tile-sub">Mode: ${escapeHtml(bedMode)}</div>
          </div>

          <div class="hd-tile" data-entity="${escapeHtml(e.sleep_climate_switch)}">
            <div class="hd-tile-label"><ha-icon icon="mdi:weather-night" style="--mdc-icon-size:14px;color:var(--hd-purple);"></ha-icon> Sleep Climate</div>
            <div class="hd-tile-value" style="font-size:1.05rem;">${scActive ? escapeHtml(scPhase) : "Standby"}</div>
            <div class="hd-tile-sub" title="${escapeHtml(scPlan)}">${escapeHtml(scPlan)}</div>
          </div>
        </div>
      </ha-card>
    `;
  }

  getCardSize() { return 4; }
}

/* ===================================================
 * 2. Feelfit Body Composition Card
 * =================================================== */

class HealthFeelfitCard extends HealthBaseCard {
  constructor() {
    super();
    this._showMeasurements = false;
    this._historyPoints = null;
    this._lastHistoryFetch = 0;
  }

  _defaultConfig() {
    return {
      title: "Feelfit Body Composition",
      show_measurements_default: false,
      history_days: 14,
      entities: {
        weight: "sensor.charlieporth1_weight",
        score: "sensor.charlieporth1_score",
        bmi: "sensor.charlieporth1_bmi",
        bodyfat: "sensor.charlieporth1_bodyfat",
        muscle: "sensor.charlieporth1_muscle",
        muscular_mass: "sensor.charlieporth1_muscular_mass_kg",
        hydration: "sensor.charlieporth1_hydration",
        visceral_fat: "sensor.charlieporth1_visceral_fat",
        subcutaneous_fat: "sensor.charlieporth1_subcutaneous_fat",
        metabolic_age: "sensor.charlieporth1_metabolic_age",
        bmr: "sensor.charlieporth1_bmr",
        bone_mass: "sensor.charlieporth1_bone_mass",
        protein: "sensor.charlieporth1_protein",
        fat_free_weight: "sensor.charlieporth1_fat_free_weight",
        heart_rate: "sensor.charlieporth1_heart_rate",
        timestamp: "sensor.charlieporth1_timestamp",
        waist: "sensor.charlieporth1_waist",
        chest: "sensor.charlieporth1_chest",
        abdomen: "sensor.charlieporth1_abdomen",
        hips: "sensor.charlieporth1_hips",
        neck: "sensor.charlieporth1_neck",
        shoulders: "sensor.charlieporth1_shoulders",
        left_arm: "sensor.charlieporth1_left_arm",
        right_arm: "sensor.charlieporth1_right_arm",
        left_thigh: "sensor.charlieporth1_left_thigh",
        right_thigh: "sensor.charlieporth1_right_thigh",
        left_calf: "sensor.charlieporth1_left_calf",
        right_calf: "sensor.charlieporth1_right_calf",
      },
    };
  }

  setConfig(config) {
    super.setConfig(config);
    this._showMeasurements = Boolean(this._config.show_measurements_default);
  }

  _watchedEntities() {
    return Object.values(this._config.entities || {});
  }

  async _fetchWeightHistory() {
    if (!this._hass || !this._hass.callWS) return;
    const now = Date.now();
    if (now - this._lastHistoryFetch < 300000) return; // cache 5 min
    this._lastHistoryFetch = now;
    const entityId = this._config.entities?.weight;
    if (!entityId) return;
    try {
      const days = this._config.history_days || 14;
      const start = new Date(now - days * 86400000).toISOString();
      const res = await this._hass.callWS({
        type: "history/history_during_period",
        start_time: start,
        entity_ids: [entityId],
        minimal_response: true,
        no_attributes: true,
      });
      const series = res?.[entityId] || [];
      const pts = [];
      for (const item of series) {
        const v = Number(item.s);
        if (Number.isFinite(v) && v > 0) {
          pts.push({ t: item.lu, v });
        }
      }
      // Downsample to at most 40 points
      const step = Math.max(1, Math.floor(pts.length / 40));
      this._historyPoints = pts.filter((_, i) => i % step === 0 || i === pts.length - 1);
      this._render();
    } catch (_err) {
      // Silently ignore if history WS unavailable
    }
  }

  _handleAction(action) {
    if (action === "toggle-measurements") {
      this._showMeasurements = !this._showMeasurements;
      this._render();
    }
  }

  _render() {
    const e = this._config.entities;
    const h = this._hass;

    this._fetchWeightHistory();

    const weightKg = numVal(h, e.weight);
    const weightLb = weightKg !== null ? weightKg * 2.20462 : null;
    const score = numVal(h, e.score);
    const bmi = numVal(h, e.bmi);
    const bodyfat = numVal(h, e.bodyfat);
    const muscle = numVal(h, e.muscle);
    const muscleKg = numVal(h, e.muscular_mass);
    const hydration = numVal(h, e.hydration);
    const visceral = numVal(h, e.visceral_fat);
    const subcut = numVal(h, e.subcutaneous_fat);
    const metaAge = numVal(h, e.metabolic_age);
    const bmr = numVal(h, e.bmr);
    const bone = numVal(h, e.bone_mass);
    const protein = numVal(h, e.protein);
    const ffw = numVal(h, e.fat_free_weight);
    const ts = strVal(h, e.timestamp, "");

    const bmiLabel = bmi === null ? "—"
      : bmi < 18.5 ? "Underweight"
      : bmi < 25 ? "Healthy"
      : bmi < 30 ? "Overweight"
      : "Obese";
    const bmiColor = bmi === null ? "var(--hd-muted)"
      : bmi < 25 ? "var(--hd-green)"
      : bmi < 30 ? "var(--hd-amber)"
      : "var(--hd-rose)";

    const measurements = [
      ["Waist", e.waist], ["Chest", e.chest], ["Abdomen", e.abdomen],
      ["Hips", e.hips], ["Neck", e.neck], ["Shoulders", e.shoulders],
      ["L Arm", e.left_arm], ["R Arm", e.right_arm], ["L Thigh", e.left_thigh],
      ["R Thigh", e.right_thigh], ["L Calf", e.left_calf], ["R Calf", e.right_calf],
    ];

    const historyDelta = (this._historyPoints && this._historyPoints.length >= 2)
      ? (this._historyPoints[this._historyPoints.length - 1].v - this._historyPoints[0].v) * 2.20462
      : null;

    this.shadowRoot.innerHTML = `
      <style>
        ${SHARED_STYLES}
        .ff-hero {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          background: var(--hd-surface);
          border-radius: 14px;
          padding: 14px 16px;
          margin-bottom: 12px;
        }
        .ff-weight-main {
          font-size: 2rem;
          font-weight: 800;
          letter-spacing: -0.03em;
          line-height: 1.05;
        }
        .ff-weight-alt {
          font-size: 0.84rem;
          color: var(--hd-muted);
          margin-top: 4px;
        }
      </style>
      <ha-card>
        <div class="hd-header">
          <div class="hd-title-group">
            <div class="hd-icon-badge teal"><ha-icon icon="mdi:scale-bathroom"></ha-icon></div>
            <div>
              <h2 class="hd-title">${escapeHtml(this._config.title)}</h2>
              <div class="hd-subtitle">Last weigh-in: ${ts ? escapeHtml(fmtRelativeTime(ts, ts)) : "—"}</div>
            </div>
          </div>
          <div class="hd-pill ok">Score ${fmtNum(score, 1)}</div>
        </div>

        <div class="ff-hero" data-entity="${escapeHtml(e.weight)}" style="cursor:pointer;">
          <div>
            <div class="hd-tile-label">Weight</div>
            <div class="ff-weight-main">
              ${weightLb !== null ? weightLb.toFixed(1) : "—"}<span class="hd-tile-unit" style="font-size:1rem;">lb</span>
            </div>
            <div class="ff-weight-alt">
              ${weightKg !== null ? `${weightKg.toFixed(2)} kg` : "—"}
              &bull; BMI <strong style="color:${bmiColor};">${fmtNum(bmi, 1)} (${bmiLabel})</strong>
            </div>
          </div>
          ${buildRingSvg(score ?? 0, 74, 7, "#14b8a6", "Body", fmtNum(score, 0))}
        </div>

        <div class="hd-grid hd-grid-3">
          <div class="hd-tile" data-entity="${escapeHtml(e.bodyfat)}">
            <div class="hd-tile-label">Body Fat</div>
            <div class="hd-tile-value">${fmtNum(bodyfat, 1)}<span class="hd-tile-unit">%</span></div>
            <div class="hd-tile-sub">Subcut: ${fmtNum(subcut, 1)}%</div>
          </div>

          <div class="hd-tile" data-entity="${escapeHtml(e.muscle)}">
            <div class="hd-tile-label">Muscle</div>
            <div class="hd-tile-value">${fmtNum(muscle, 1)}<span class="hd-tile-unit">%</span></div>
            <div class="hd-tile-sub">${fmtNum(muscleKg, 1)} kg mass</div>
          </div>

          <div class="hd-tile" data-entity="${escapeHtml(e.hydration)}">
            <div class="hd-tile-label">Hydration</div>
            <div class="hd-tile-value">${fmtNum(hydration, 1)}<span class="hd-tile-unit">%</span></div>
            <div class="hd-tile-sub">Protein: ${fmtNum(protein, 1)}%</div>
          </div>

          <div class="hd-tile" data-entity="${escapeHtml(e.visceral_fat)}">
            <div class="hd-tile-label">Visceral Fat</div>
            <div class="hd-tile-value">${fmtNum(visceral, 0)}</div>
            <div class="hd-tile-sub">Index (1–12 ideal)</div>
          </div>

          <div class="hd-tile" data-entity="${escapeHtml(e.metabolic_age)}">
            <div class="hd-tile-label">Metabolic Age</div>
            <div class="hd-tile-value">${fmtNum(metaAge, 0)}<span class="hd-tile-unit">yrs</span></div>
            <div class="hd-tile-sub">BMR: ${fmtNum(bmr, 0)} kcal</div>
          </div>

          <div class="hd-tile" data-entity="${escapeHtml(e.bone_mass)}">
            <div class="hd-tile-label">Bone Mass</div>
            <div class="hd-tile-value">${fmtNum(bone, 2)}<span class="hd-tile-unit">kg</span></div>
            <div class="hd-tile-sub">Lean: ${fmtNum(ffw, 1)} kg</div>
          </div>
        </div>

        <div class="hd-sparkline-box" data-entity="${escapeHtml(e.weight)}" style="cursor:pointer;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span class="hd-tile-label">${this._config.history_days || 14}-Day Weight Trend</span>
            <span style="font-size:0.74rem;font-weight:600;color:${historyDelta === null ? "var(--hd-muted)" : historyDelta <= 0 ? "var(--hd-green)" : "var(--hd-amber)"};">
              ${historyDelta !== null ? `${historyDelta > 0 ? "+" : ""}${historyDelta.toFixed(1)} lb` : "—"}
            </span>
          </div>
          ${buildSparklineSvg(this._historyPoints, "#14b8a6", 44)}
        </div>

        <div class="hd-section-label">
          <span>Body Measurements</span>
          <button class="hd-collapsible-toggle" data-action="toggle-measurements">
            ${this._showMeasurements ? "Hide" : "Show"}
          </button>
        </div>

        ${this._showMeasurements ? `
          <div class="hd-grid hd-grid-4">
            ${measurements.map(([lbl, eid]) => `
              <div class="hd-tile" data-entity="${escapeHtml(eid)}" style="padding:8px 10px;">
                <div class="hd-tile-label">${escapeHtml(lbl)}</div>
                <div class="hd-tile-value" style="font-size:1rem;">${escapeHtml(strVal(h, eid, "—"))}</div>
              </div>
            `).join("")}
          </div>
        ` : ""}
      </ha-card>
    `;
  }

  getCardSize() { return 6; }
}

/* ===================================================
 * 3. Google Health (HAGHS) Card
 * =================================================== */

class HealthGoogleHealthCard extends HealthBaseCard {
  _defaultConfig() {
    return {
      title: "Google Health",
      step_goal: 10000,
      entities: {
        steps: "sensor.charles_steps",
        distance: "sensor.charles_distance",
        active_calories: "sensor.charles_active_calories",
        total_calories: "sensor.charles_total_calories",
        active_zone_minutes: "sensor.charles_active_zone_minutes",
        floors: "sensor.charles_floors",
        light_activity: "sensor.charles_light_activity",
        moderate_activity: "sensor.charles_moderate_activity",
        vigorous_activity: "sensor.charles_vigorous_activity",
        rhr: "sensor.charles_resting_heart_rate",
        hrv: "sensor.charles_heart_rate_variability",
        spo2: "sensor.charles_oxygen_saturation",
        resp_rate: "sensor.charles_respiratory_rate",
        time_asleep: "sensor.charles_time_asleep",
        deep_sleep: "sensor.charles_deep_sleep",
        rem_sleep: "sensor.charles_rem_sleep",
        light_sleep: "sensor.charles_light_sleep",
        time_awake: "sensor.charles_time_awake",
        time_in_bed: "sensor.charles_time_in_bed",
        sleep_start: "sensor.charles_sleep_start_time",
        sleep_end: "sensor.charles_sleep_end_time",
        calories_consumed: "sensor.charles_calories_consumed",
        protein: "sensor.charles_protein",
        carbs: "sensor.charles_total_carbohydrates",
        fat: "sensor.charles_total_fat",
        water: "sensor.charles_water_intake",
        last_sync: "sensor.mobiletrack_last_sync_time",
      },
    };
  }

  _watchedEntities() {
    return Object.values(this._config.entities || {});
  }

  _render() {
    const e = this._config.entities;
    const h = this._hass;

    const steps = numVal(h, e.steps);
    const goal = this._config.step_goal || 10000;
    const stepPct = steps !== null ? Math.min(100, (steps / goal) * 100) : 0;
    const distance = numVal(h, e.distance);
    const activeCal = numVal(h, e.active_calories);
    const totalCal = numVal(h, e.total_calories);
    const azm = numVal(h, e.active_zone_minutes);

    const rhr = numVal(h, e.rhr);
    const hrv = numVal(h, e.hrv);
    const spo2 = numVal(h, e.spo2);
    const resp = numVal(h, e.resp_rate);

    const deep = numVal(h, e.deep_sleep) ?? 0;
    const rem = numVal(h, e.rem_sleep) ?? 0;
    const light = numVal(h, e.light_sleep) ?? 0;
    const awake = numVal(h, e.time_awake) ?? 0;
    const timeAsleep = numVal(h, e.time_asleep);
    const timeInBed = numVal(h, e.time_in_bed);
    const stageSum = deep + rem + light + awake;
    const efficiency = (timeAsleep && timeInBed && timeInBed > 0)
      ? Math.round((timeAsleep / timeInBed) * 100)
      : null;

    const water = numVal(h, e.water);
    const calIn = numVal(h, e.calories_consumed);
    const protein = numVal(h, e.protein);
    const carbs = numVal(h, e.carbs);
    const fat = numVal(h, e.fat);
    const lastSync = strVal(h, e.last_sync, "");

    this.shadowRoot.innerHTML = `
      <style>${SHARED_STYLES}</style>
      <ha-card>
        <div class="hd-header">
          <div class="hd-title-group">
            <div class="hd-icon-badge green"><ha-icon icon="mdi:run-fast"></ha-icon></div>
            <div>
              <h2 class="hd-title">${escapeHtml(this._config.title)}</h2>
              <div class="hd-subtitle">Synced: ${lastSync ? escapeHtml(fmtRelativeTime(lastSync, lastSync)) : "—"}</div>
            </div>
          </div>
          <div class="hd-pill active">${Math.round(stepPct)}% Step Goal</div>
        </div>

        <div class="hd-tile" data-entity="${escapeHtml(e.steps)}" style="margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px;">
            <span class="hd-tile-label">Steps Today</span>
            <span style="font-size:0.84rem;font-weight:700;">${fmtNum(steps, 0)} <span class="hd-tile-unit">/ ${goal.toLocaleString()}</span></span>
          </div>
          <div class="hd-bar-track">
            <div class="hd-bar-fill" style="width:${stepPct.toFixed(1)}%;background:linear-gradient(90deg,#22c55e,#14b8a6);"></div>
          </div>
          <div style="display:flex;justify-content:space-between;margin-top:6px;font-size:0.74rem;color:var(--hd-muted);">
            <span>${fmtNum(distance, 2)} mi</span>
            <span>${fmtNum(activeCal, 0)} active / ${fmtNum(totalCal, 0)} total kcal</span>
            <span>${fmtNum(azm, 0)} AZM</span>
          </div>
        </div>

        <div class="hd-section-label"><span>Vitals</span></div>
        <div class="hd-grid hd-grid-4">
          <div class="hd-tile" data-entity="${escapeHtml(e.rhr)}">
            <div class="hd-tile-label">Resting HR</div>
            <div class="hd-tile-value">${fmtNum(rhr, 0)}<span class="hd-tile-unit">bpm</span></div>
          </div>
          <div class="hd-tile" data-entity="${escapeHtml(e.hrv)}">
            <div class="hd-tile-label">HRV</div>
            <div class="hd-tile-value">${fmtNum(hrv, 0)}<span class="hd-tile-unit">ms</span></div>
          </div>
          <div class="hd-tile" data-entity="${escapeHtml(e.spo2)}">
            <div class="hd-tile-label">SpO2</div>
            <div class="hd-tile-value">${fmtNum(spo2, 0)}<span class="hd-tile-unit">%</span></div>
          </div>
          <div class="hd-tile" data-entity="${escapeHtml(e.resp_rate)}">
            <div class="hd-tile-label">Resp Rate</div>
            <div class="hd-tile-value">${fmtNum(resp, 1)}<span class="hd-tile-unit">/m</span></div>
          </div>
        </div>

        <div class="hd-section-label">
          <span>Sleep Stages</span>
          <span style="font-weight:600;color:var(--hd-text);">${fmtHours(timeAsleep)} asleep${efficiency !== null ? ` (${efficiency}% eff)` : ""}</span>
        </div>
        <div class="hd-tile" data-entity="${escapeHtml(e.time_asleep)}">
          <div class="hd-bar-track" style="height:12px;">
            ${stageSum > 0 ? `
              <div class="hd-bar-fill" style="width:${(deep / stageSum * 100).toFixed(1)}%;background:#6366f1;" title="Deep: ${fmtHours(deep)}"></div>
              <div class="hd-bar-fill" style="width:${(rem / stageSum * 100).toFixed(1)}%;background:#a855f7;" title="REM: ${fmtHours(rem)}"></div>
              <div class="hd-bar-fill" style="width:${(light / stageSum * 100).toFixed(1)}%;background:#38bdf8;" title="Light: ${fmtHours(light)}"></div>
              <div class="hd-bar-fill" style="width:${(awake / stageSum * 100).toFixed(1)}%;background:#f59e0b;" title="Awake: ${fmtHours(awake)}"></div>
            ` : ""}
          </div>
          <div class="hd-legend">
            <span class="hd-legend-item"><span class="hd-swatch" style="background:#6366f1;"></span>Deep ${fmtHours(deep)}</span>
            <span class="hd-legend-item"><span class="hd-swatch" style="background:#a855f7;"></span>REM ${fmtHours(rem)}</span>
            <span class="hd-legend-item"><span class="hd-swatch" style="background:#38bdf8;"></span>Light ${fmtHours(light)}</span>
            <span class="hd-legend-item"><span class="hd-swatch" style="background:#f59e0b;"></span>Awake ${fmtHours(awake)}</span>
          </div>
        </div>

        <div class="hd-section-label"><span>Nutrition & Hydration</span></div>
        <div class="hd-grid hd-grid-4">
          <div class="hd-tile" data-entity="${escapeHtml(e.water)}">
            <div class="hd-tile-label">Water</div>
            <div class="hd-tile-value" style="font-size:1.1rem;">${fmtNum(water, 0)}<span class="hd-tile-unit">oz</span></div>
          </div>
          <div class="hd-tile" data-entity="${escapeHtml(e.calories_consumed)}">
            <div class="hd-tile-label">Intake</div>
            <div class="hd-tile-value" style="font-size:1.1rem;">${fmtNum(calIn, 0)}<span class="hd-tile-unit">kcal</span></div>
          </div>
          <div class="hd-tile" data-entity="${escapeHtml(e.protein)}">
            <div class="hd-tile-label">Protein</div>
            <div class="hd-tile-value" style="font-size:1.1rem;">${fmtNum(protein, 0)}<span class="hd-tile-unit">g</span></div>
          </div>
          <div class="hd-tile" data-entity="${escapeHtml(e.carbs)}">
            <div class="hd-tile-label">Carbs / Fat</div>
            <div class="hd-tile-value" style="font-size:1.0rem;">${fmtNum(carbs, 0)}/${fmtNum(fat, 0)}<span class="hd-tile-unit">g</span></div>
          </div>
        </div>
      </ha-card>
    `;
  }

  getCardSize() { return 6; }
}

/* ===================================================
 * 4. Eight Sleep Pod Control & Biometrics Card
 * =================================================== */

class HealthEightSleepCard extends HealthBaseCard {
  _defaultConfig() {
    return {
      title: "Eight Sleep Pod",
      hub: {
        online: "binary_sensor.master_bedroom_charlieporth1_gmail_com_eight_sleep_hub_online",
        has_water: "binary_sensor.master_bedroom_charlieporth1_gmail_com_eight_sleep_hub_has_water",
        is_priming: "binary_sensor.master_bedroom_charlieporth1_gmail_com_eight_sleep_hub_is_priming",
        room_temp: "sensor.charlieporth1_gmail_com_s_eight_sleep_room_temperature",
        power: "sensor.eight_sleep_current_consumption",
      },
      sides: [
        {
          name: "Charles",
          climate: "climate.charles_s_eight_sleep_side_climate",
          bed_temp: "sensor.charles_s_eight_sleep_side_bed_temperature",
          target_temp: "sensor.charles_s_eight_sleep_side_target_temperature",
          presence: "binary_sensor.charles_s_eight_sleep_side_bed_presence",
          autopilot: "binary_sensor.master_bedroom_charles_s_eight_sleep_side_autopilot_active",
          fitness: "sensor.charles_s_eight_sleep_side_sleep_fitness_score",
          quality: "sensor.charles_s_eight_sleep_side_sleep_quality_score",
          hr: "sensor.charles_s_eight_sleep_side_heart_rate",
          hrv: "sensor.charles_s_eight_sleep_side_hrv",
          breath: "sensor.charles_s_eight_sleep_side_breath_rate",
          stage: "sensor.charles_s_eight_sleep_side_sleep_stage",
          time_slept: "sensor.charles_s_eight_sleep_side_time_slept",
          alarm_switch: "switch.charles_s_eight_sleep_side_next_alarm",
          next_alarm: "sensor.charles_s_eight_sleep_side_next_alarm",
          alarm_snooze: "button.master_bedroom_charles_s_eight_sleep_side_alarm_snooze",
          alarm_dismiss: "button.master_bedroom_charles_s_eight_sleep_side_alarm_dismiss",
        },
        {
          name: "Kimberly",
          climate: "climate.kimberly_s_eight_sleep_side_climate",
          bed_temp: "sensor.kimberly_s_eight_sleep_side_bed_temperature",
          target_temp: "sensor.kimberly_s_eight_sleep_side_target_temperature",
          presence: "binary_sensor.kimberly_s_eight_sleep_side_bed_presence",
          autopilot: "binary_sensor.master_bedroom_kimberly_s_eight_sleep_side_autopilot_active",
          fitness: "sensor.kimberly_s_eight_sleep_side_sleep_fitness_score",
          quality: "sensor.kimberly_s_eight_sleep_side_sleep_quality_score",
          hr: "sensor.kimberly_s_eight_sleep_side_heart_rate",
          hrv: "sensor.kimberly_s_eight_sleep_side_hrv",
          breath: "sensor.kimberly_s_eight_sleep_side_breath_rate",
          stage: "sensor.kimberly_s_eight_sleep_side_sleep_stage",
          time_slept: "sensor.kimberly_s_eight_sleep_side_time_slept",
          alarm_switch: "switch.kimberly_s_eight_sleep_side_next_alarm",
          next_alarm: "sensor.kimberly_s_eight_sleep_side_next_alarm",
          alarm_snooze: "button.master_bedroom_kimberly_s_eight_sleep_side_alarm_snooze",
          alarm_dismiss: "button.master_bedroom_kimberly_s_eight_sleep_side_alarm_dismiss",
        },
      ],
    };
  }

  _watchedEntities() {
    const ids = Object.values(this._config.hub || {});
    for (const side of this._config.sides || []) {
      for (const [k, v] of Object.entries(side)) {
        if (k !== "name" && typeof v === "string") ids.push(v);
      }
    }
    return ids;
  }

  _handleAction(action, ds) {
    if (!this._hass) return;
    if (action === "toggle-power" && ds.climate) {
      const st = getStateObj(this._hass, ds.climate);
      const isOff = !st || st.state === "off";
      this._hass.callService("climate", "set_hvac_mode", {
        entity_id: ds.climate,
        hvac_mode: isOff ? "heat_cool" : "off",
      });
    } else if (action === "step-temp" && ds.climate) {
      const st = getStateObj(this._hass, ds.climate);
      const cur = Number(st?.attributes?.temperature ?? 72);
      const minT = Number(st?.attributes?.min_temp ?? 55);
      const maxT = Number(st?.attributes?.max_temp ?? 110);
      const next = Math.max(minT, Math.min(maxT, cur + Number(ds.delta || 0)));
      this._hass.callService("climate", "set_temperature", {
        entity_id: ds.climate,
        temperature: next,
      });
    } else if (action === "toggle-alarm" && ds.alarm) {
      this._hass.callService("switch", "toggle", { entity_id: ds.alarm });
    } else if (action === "press-button" && ds.button) {
      this._hass.callService("button", "press", { entity_id: ds.button });
    }
  }

  _renderSide(side) {
    const h = this._hass;
    const cl = getStateObj(h, side.climate);
    const mode = cl?.state || "off";
    const isOn = mode !== "off" && mode !== "unavailable" && mode !== "unknown";
    const curTemp = numVal(h, side.bed_temp) ?? (cl?.attributes?.current_temperature ?? null);
    const targetTemp = cl?.attributes?.temperature ?? numVal(h, side.target_temp);
    const inBed = strVal(h, side.presence, "off") === "on";
    const autopilot = strVal(h, side.autopilot, "off") === "on";
    const fitness = numVal(h, side.fitness);
    const quality = numVal(h, side.quality);
    const hr = numVal(h, side.hr);
    const hrv = numVal(h, side.hrv);
    const stage = strVal(h, side.stage, "—");
    const timeSlept = numVal(h, side.time_slept);
    const alarmOn = strVal(h, side.alarm_switch, "off") === "on";
    const nextAlarm = strVal(h, side.next_alarm, "");

    const tempTone = !isOn ? "" : (targetTemp !== null && curTemp !== null && targetTemp < curTemp ? "cooling" : "heating");

    return `
      <div class="es-side">
        <div class="es-side-head">
          <div>
            <div style="font-weight:700;font-size:0.98rem;display:flex;align-items:center;gap:6px;">
              ${escapeHtml(side.name)}
              ${inBed ? `<span class="hd-pill cooling" style="padding:2px 7px;font-size:0.68rem;">In Bed</span>` : ""}
              ${autopilot ? `<span class="hd-pill ai" style="padding:2px 7px;font-size:0.68rem;">Autopilot</span>` : ""}
            </div>
            <div class="hd-subtitle" data-entity="${escapeHtml(side.climate)}" style="cursor:pointer;">
              Current: ${fmtNum(curTemp, 0)}&deg;F &bull; Stage: ${escapeHtml(stage)}
            </div>
          </div>
          <button class="hd-btn small ${isOn ? "primary" : ""}" data-action="toggle-power" data-climate="${escapeHtml(side.climate)}">
            <ha-icon icon="mdi:power" style="--mdc-icon-size:15px;"></ha-icon>
            ${isOn ? "On" : "Off"}
          </button>
        </div>

        <div class="es-temp-row">
          <button class="hd-btn small" data-action="step-temp" data-climate="${escapeHtml(side.climate)}" data-delta="-1" aria-label="Decrease temperature">&minus;1&deg;</button>
          <div class="es-target-display ${tempTone}" data-entity="${escapeHtml(side.climate)}" style="cursor:pointer;">
            <span class="es-target-num">${fmtNum(targetTemp, 0)}&deg;F</span>
            <span class="es-target-lbl">${isOn ? "Target Temp" : "Pod Off"}</span>
          </div>
          <button class="hd-btn small" data-action="step-temp" data-climate="${escapeHtml(side.climate)}" data-delta="1" aria-label="Increase temperature">+1&deg;</button>
        </div>

        <div class="hd-grid hd-grid-3" style="margin-top:10px;">
          <div class="hd-tile" data-entity="${escapeHtml(side.fitness)}" style="padding:8px 10px;">
            <div class="hd-tile-label">Fitness</div>
            <div class="hd-tile-value" style="font-size:1rem;">${fmtNum(fitness, 0)}${fitness !== null ? "%" : ""}</div>
          </div>
          <div class="hd-tile" data-entity="${escapeHtml(side.quality)}" style="padding:8px 10px;">
            <div class="hd-tile-label">Quality</div>
            <div class="hd-tile-value" style="font-size:1rem;">${fmtNum(quality, 0)}${quality !== null ? "%" : ""}</div>
          </div>
          <div class="hd-tile" data-entity="${escapeHtml(side.time_slept)}" style="padding:8px 10px;">
            <div class="hd-tile-label">Slept</div>
            <div class="hd-tile-value" style="font-size:1rem;">${fmtSeconds(timeSlept)}</div>
          </div>
        </div>

        <div class="es-footer-row">
          <span style="font-size:0.74rem;color:var(--hd-muted);">
            HR: <strong>${fmtNum(hr, 0)}</strong> &bull; HRV: <strong>${fmtNum(hrv, 0)}</strong>
          </span>
          <div style="display:flex;gap:6px;align-items:center;">
            <button class="hd-btn small ${alarmOn ? "primary" : ""}" data-action="toggle-alarm" data-alarm="${escapeHtml(side.alarm_switch)}" title="Next Alarm: ${escapeHtml(fmtTimeShort(nextAlarm))}">
              <ha-icon icon="mdi:alarm" style="--mdc-icon-size:14px;"></ha-icon>
              ${fmtTimeShort(nextAlarm, alarmOn ? "On" : "Off")}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  _render() {
    const hub = this._config.hub || {};
    const h = this._hass;
    const online = strVal(h, hub.online, "off") === "on";
    const hasWater = strVal(h, hub.has_water, "on") === "on";
    const priming = strVal(h, hub.is_priming, "off") === "on";
    const roomTemp = numVal(h, hub.room_temp);
    const power = numVal(h, hub.power);

    this.shadowRoot.innerHTML = `
      <style>
        ${SHARED_STYLES}
        .es-sides {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
          gap: 12px;
        }
        .es-side {
          background: var(--hd-surface);
          border: 1px solid var(--hd-border);
          border-radius: 14px;
          padding: 13px 14px;
        }
        .es-side-head {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 8px;
          margin-bottom: 12px;
        }
        .es-temp-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          background: rgba(127,138,168,0.08);
          border-radius: 12px;
          padding: 8px 10px;
        }
        .es-target-display { text-align: center; }
        .es-target-num { display: block; font-size: 1.45rem; font-weight: 800; line-height: 1.1; }
        .es-target-display.cooling .es-target-num { color: #38bdf8; }
        .es-target-display.heating .es-target-num { color: #f59e0b; }
        .es-target-lbl { font-size: 0.68rem; text-transform: uppercase; letter-spacing: 0.04em; color: var(--hd-muted); }
        .es-footer-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-top: 10px;
          padding-top: 8px;
          border-top: 1px solid var(--hd-border);
        }
        .es-hub-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-bottom: 12px;
        }
      </style>
      <ha-card>
        <div class="hd-header">
          <div class="hd-title-group">
            <div class="hd-icon-badge indigo"><ha-icon icon="mdi:bed-king"></ha-icon></div>
            <div>
              <h2 class="hd-title">${escapeHtml(this._config.title)}</h2>
              <div class="hd-subtitle">Room ${fmtNum(roomTemp, 1)}&deg;F${power !== null ? ` &bull; ${fmtNum(power, 0)} W` : ""}</div>
            </div>
          </div>
          <div class="hd-pill ${online ? "ok" : "warn"}">
            <span class="hd-dot"></span>
            ${online ? "Hub Online" : "Offline"}
          </div>
        </div>

        <div class="es-hub-pills">
          <span class="hd-pill ${hasWater ? "ok" : "warn"}" data-entity="${escapeHtml(hub.has_water)}" style="cursor:pointer;">
            <ha-icon icon="mdi:water" style="--mdc-icon-size:13px;"></ha-icon>
            ${hasWater ? "Water OK" : "Low Water"}
          </span>
          ${priming ? `<span class="hd-pill cooling">Priming...</span>` : ""}
          <span class="hd-pill" data-entity="${escapeHtml(hub.room_temp)}" style="cursor:pointer;">
            <ha-icon icon="mdi:thermometer" style="--mdc-icon-size:13px;"></ha-icon>
            Room ${fmtNum(roomTemp, 1)}&deg;F
          </span>
        </div>

        <div class="es-sides">
          ${(this._config.sides || []).map(s => this._renderSide(s)).join("")}
        </div>
      </ha-card>
    `;
  }

  getCardSize() { return 6; }
}

/* ===================================================
 * 5. Sleep Climate AI Night Program Card
 * =================================================== */

class HealthSleepClimateCard extends HealthBaseCard {
  constructor() {
    super();
    this._wsData = null;
    this._lastWsFetch = 0;
  }

  _defaultConfig() {
    return {
      title: "Sleep Climate AI Program",
      entities: {
        night_program: "switch.sleep_climate_charles_night_program",
        phase: "sensor.sleep_climate_charles_phase",
        plan: "sensor.sleep_climate_charles_tonight_s_plan",
        program_ends: "sensor.sleep_climate_charles_program_ends",
      },
    };
  }

  _watchedEntities() {
    return Object.values(this._config.entities || {});
  }

  async _fetchWsData(force = false) {
    if (!this._hass || !this._hass.callWS) return;
    const now = Date.now();
    if (!force && now - this._lastWsFetch < 120000) return; // cache 2 min
    this._lastWsFetch = now;
    const sw = this._config.entities?.night_program;
    if (!sw) return;
    try {
      const data = await this._hass.callWS({
        type: "sleep_climate_ctp/card",
        entity_id: sw,
      });
      this._wsData = data;
      this._render();
    } catch (_err) {
      // Fallback cleanly to entity attributes if WS not available
    }
  }

  _handleAction(action, ds) {
    if (!this._hass) return;
    const sw = this._config.entities?.night_program;
    if (!sw) return;
    if (action === "toggle-program") {
      this._hass.callService("switch", "toggle", { entity_id: sw });
      setTimeout(() => this._fetchWsData(true), 1200);
    } else if (action === "back-to-plan") {
      this._hass.callService("sleep_climate_ctp", "back_to_plan", { entity_id: sw });
      setTimeout(() => this._fetchWsData(true), 1200);
    } else if (action === "adjust-temp") {
      const curTarget = this._getCurrentScheduleTemp();
      const delta = Number(ds.delta || 0);
      if (curTarget !== null) {
        this._hass.callService("sleep_climate_ctp", "adjust", {
          entity_id: sw,
          temperature: curTarget + delta,
        });
        setTimeout(() => this._fetchWsData(true), 1200);
      }
    }
  }

  _getCurrentScheduleTemp() {
    const run = this._wsData?.run;
    const idx = this._wsData?.index;
    if (run?.schedule && Number.isInteger(idx) && run.schedule[idx]?.temperature !== undefined) {
      return Number(run.schedule[idx].temperature);
    }
    return null;
  }

  _buildCurveSvg(schedule, normalSchedule, activeIdx, unit = "°F") {
    if (!Array.isArray(schedule) || schedule.length < 2) return "";
    const temps = [
      ...schedule.map(s => Number(s.temperature)).filter(Number.isFinite),
      ...(Array.isArray(normalSchedule) ? normalSchedule.map(s => Number(s.temperature)).filter(Number.isFinite) : []),
    ];
    if (temps.length < 2) return "";
    const minT = Math.min(...temps) - 2;
    const maxT = Math.max(...temps) + 2;
    const span = maxT - minT || 1;
    const W = 340, H = 96, padX = 14, padY = 16;

    const toXY = (arr) => arr.map((step, i) => {
      const x = padX + (i / (arr.length - 1)) * (W - padX * 2);
      const y = H - padY - ((Number(step.temperature) - minT) / span) * (H - padY * 2);
      return [x, y, step];
    });

    const pts = toXY(schedule);
    const pathMain = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
    const areaMain = `${pathMain} L${pts[pts.length - 1][0].toFixed(1)},${H - padY} L${pts[0][0].toFixed(1)},${H - padY} Z`;

    let pathNormal = "";
    if (Array.isArray(normalSchedule) && normalSchedule.length >= 2) {
      const npts = toXY(normalSchedule);
      pathNormal = npts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
    }

    const dots = pts.map((p, i) => {
      const isActive = i === activeIdx;
      const tLabel = Number.isFinite(Number(p[2].temperature)) ? `${Math.round(Number(p[2].temperature))}°` : "";
      const timeLabel = p[2].at ? fmtTimeShort(p[2].at, "") : (p[2].phase || "");
      return `
        <circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${isActive ? 5 : 3}"
          fill="${isActive ? "#22c55e" : "#a855f7"}" stroke="var(--hd-bg)" stroke-width="1.5" />
        <text x="${p[0].toFixed(1)}" y="${(p[1] - 7).toFixed(1)}" text-anchor="middle"
          font-size="9" font-weight="700" fill="var(--hd-text)">${escapeHtml(tLabel)}</text>
        ${(i === 0 || i === pts.length - 1 || i === Math.floor(pts.length / 2)) ? `
          <text x="${p[0].toFixed(1)}" y="${H - 2}" text-anchor="middle"
            font-size="8.5" fill="var(--hd-muted)">${escapeHtml(timeLabel)}</text>
        ` : ""}
      `;
    }).join("");

    return `
      <div class="hd-sparkline-box" style="margin-top:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <span class="hd-tile-label">Tonight's Thermal Curve (${escapeHtml(unit)})</span>
          <span style="font-size:0.7rem;color:var(--hd-muted);">
            <span style="color:#a855f7;">&#9644;</span> AI Plan
            ${pathNormal ? `&nbsp;&nbsp;<span style="color:var(--hd-muted);">&#9476;</span> Baseline` : ""}
          </span>
        </div>
        <svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" style="display:block;overflow:visible;">
          <defs>
            <linearGradient id="sc-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#a855f7" stop-opacity="0.28" />
              <stop offset="100%" stop-color="#a855f7" stop-opacity="0.0" />
            </linearGradient>
          </defs>
          <path d="${areaMain}" fill="url(#sc-grad)" />
          ${pathNormal ? `<path d="${pathNormal}" fill="none" stroke="rgba(154,164,184,0.45)" stroke-width="1.5" stroke-dasharray="4 3" />` : ""}
          <path d="${pathMain}" fill="none" stroke="#a855f7" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" />
          ${dots}
        </svg>
      </div>
    `;
  }

  _render() {
    const e = this._config.entities;
    const h = this._hass;

    this._fetchWsData(false);

    const running = strVal(h, e.night_program, "off") === "on";
    const phaseObj = getStateObj(h, e.phase);
    const planObj = getStateObj(h, e.plan);
    const phase = isValidState(phaseObj) ? phaseObj.state : "off";
    const planText = isValidState(planObj) ? planObj.state : "No adjustments";
    const endsAt = strVal(h, e.program_ends, "");

    const wsRun = this._wsData?.run || {};
    const aiSummary = wsRun.summary || planObj?.attributes?.ai_summary || phaseObj?.attributes?.last_summary || "Adaptive thermal profile";
    const note = wsRun.note || phaseObj?.attributes?.last_note || "";
    const refs = wsRun.note_refs || phaseObj?.attributes?.last_note_refs || [];
    const lastEnded = phaseObj?.attributes?.last_ended;
    const lastReason = phaseObj?.attributes?.last_reason;
    const unit = this._wsData?.unit || "°F";

    this.shadowRoot.innerHTML = `
      <style>
        ${SHARED_STYLES}
        .sc-note {
          background: var(--hd-surface);
          border-left: 3px solid var(--hd-purple);
          border-radius: 10px;
          padding: 10px 12px;
          margin-top: 12px;
          font-size: 0.8rem;
          line-height: 1.45;
          color: var(--hd-text);
        }
        .sc-refs {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 8px;
        }
        .sc-ref-link {
          font-size: 0.7rem;
          color: var(--hd-accent);
          background: rgba(56, 189, 248, 0.12);
          padding: 3px 8px;
          border-radius: 999px;
          text-decoration: none;
          font-weight: 600;
        }
        .sc-ref-link:hover { text-decoration: underline; }
        .sc-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 14px;
        }
      </style>
      <ha-card>
        <div class="hd-header">
          <div class="hd-title-group">
            <div class="hd-icon-badge purple"><ha-icon icon="mdi:weather-night"></ha-icon></div>
            <div>
              <h2 class="hd-title">${escapeHtml(this._config.title)}</h2>
              <div class="hd-subtitle">${escapeHtml(aiSummary)}</div>
            </div>
          </div>
          <div class="hd-pill ${running ? "active" : "ai"}">
            <span class="hd-dot"></span>
            ${running ? `Active: ${escapeHtml(phase)}` : "Standby"}
          </div>
        </div>

        <div class="hd-grid hd-grid-2">
          <div class="hd-tile" data-entity="${escapeHtml(e.plan)}">
            <div class="hd-tile-label">Tonight's Plan</div>
            <div class="hd-tile-value" style="font-size:0.98rem;white-space:normal;">${escapeHtml(planText)}</div>
            <div class="hd-tile-sub">For night: ${escapeHtml(planObj?.attributes?.for_night || "Tonight")}</div>
          </div>

          <div class="hd-tile" data-entity="${escapeHtml(e.phase)}">
            <div class="hd-tile-label">${running ? "Program Ends" : "Last Session"}</div>
            <div class="hd-tile-value" style="font-size:0.98rem;">
              ${running ? escapeHtml(fmtTimeShort(endsAt)) : escapeHtml(fmtRelativeTime(lastEnded))}
            </div>
            <div class="hd-tile-sub">${running ? `Phase: ${escapeHtml(phase)}` : escapeHtml(lastReason || "Completed")}</div>
          </div>
        </div>

        ${this._buildCurveSvg(wsRun.schedule, wsRun.normal_schedule, this._wsData?.index, unit)}

        ${note ? `
          <div class="sc-note">
            <div style="font-size:0.7rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--hd-purple);margin-bottom:4px;">
              AI Clinical Rationale
            </div>
            <div>${escapeHtml(note)}</div>
            ${Array.isArray(refs) && refs.length > 0 ? `
              <div class="sc-refs">
                ${refs.map(r => `
                  <a class="sc-ref-link" href="${escapeHtml(r.u || "#")}" target="_blank" rel="noopener noreferrer">
                    ${escapeHtml(r.t || r.id || "Study")}
                  </a>
                `).join("")}
              </div>
            ` : ""}
          </div>
        ` : ""}

        <div class="sc-actions">
          <button class="hd-btn ${running ? "danger" : "primary"}" data-action="toggle-program">
            <ha-icon icon="${running ? "mdi:stop" : "mdi:play"}" style="--mdc-icon-size:16px;"></ha-icon>
            ${running ? "Stop Night Program" : "Start Night Program"}
          </button>
          ${running ? `
            <button class="hd-btn" data-action="adjust-temp" data-delta="-1">&minus;1&deg;</button>
            <button class="hd-btn" data-action="adjust-temp" data-delta="1">+1&deg;</button>
            <button class="hd-btn" data-action="back-to-plan">
              <ha-icon icon="mdi:restore" style="--mdc-icon-size:15px;"></ha-icon>
              Back to Plan
            </button>
          ` : ""}
        </div>
      </ha-card>
    `;
  }

  getCardSize() { return 6; }
}

/* ===================================================
 * Custom Element Registration & Card Picker Metadata
 * =================================================== */

const CARD_DEFS = [
  ["health-overview-card", HealthOverviewCard, "Health Dashboard: Overview", "Unified daily readiness banner for Feelfit, Google Health, Eight Sleep, and Sleep Climate"],
  ["health-feelfit-card", HealthFeelfitCard, "Health Dashboard: Feelfit", "Feelfit smart scale body composition, 14-day weight trend, and body measurements"],
  ["health-google-health-card", HealthGoogleHealthCard, "Health Dashboard: Google Health", "Google Health activity rings, vitals, sleep stages, and nutrition"],
  ["health-eight-sleep-card", HealthEightSleepCard, "Health Dashboard: Eight Sleep", "Eight Sleep dual-side temperature control, hub status, and sleep biometrics"],
  ["health-sleep-climate-card", HealthSleepClimateCard, "Health Dashboard: Sleep Climate", "Sleep Climate AI night program, thermal curve, clinical rationale, and controls"],
];

if (typeof customElements !== "undefined") {
  for (const [tag, cls] of CARD_DEFS) {
    if (!customElements.get(tag)) {
      customElements.define(tag, cls);
    }
  }
}

if (typeof window !== "undefined") {
  window.customCards = window.customCards || [];
  for (const [tag, _cls, name, description] of CARD_DEFS) {
    if (!window.customCards.some(c => c.type === tag)) {
      window.customCards.push({ type: tag, name, description, preview: false });
    }
  }
  console.info(
    `%c HEALTH-DASHBOARD %c v${CARD_VERSION} `,
    "color:#0b1120;background:#38bdf8;font-weight:700;padding:2px 6px;border-radius:4px 0 0 4px;",
    "color:#eef1f7;background:#1e293b;font-weight:600;padding:2px 6px;border-radius:0 4px 4px 0;"
  );
}
