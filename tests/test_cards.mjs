import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const JS_PATH = path.join(ROOT, "www", "health-dashboard-card.js");

// Minimal browser DOM mock for testing custom elements in Node
const registry = new Map();
const customCards = [];

class MockShadowRoot {
  constructor() {
    this._html = "";
    this.renderCount = 0;
    this.listeners = new Map();
  }
  get innerHTML() { return this._html; }
  set innerHTML(v) {
    this._html = String(v);
    this.renderCount += 1;
  }
  addEventListener(type, fn) { this.listeners.set(type, fn); }
  removeEventListener(type) { this.listeners.delete(type); }
}

class MockHTMLElement {
  constructor() {
    this.shadowRoot = null;
    this.dispatched = [];
  }
  attachShadow() {
    this.shadowRoot = new MockShadowRoot();
    return this.shadowRoot;
  }
  dispatchEvent(ev) { this.dispatched.push(ev); }
}

const sandbox = {
  HTMLElement: MockHTMLElement,
  CustomEvent: class CustomEvent {
    constructor(type, init) { this.type = type; this.detail = init?.detail; }
  },
  customElements: {
    define(tag, cls) { registry.set(tag, cls); },
    get(tag) { return registry.get(tag); },
  },
  window: { customCards },
  console: { info: () => {}, warn: console.warn, error: console.error },
  Date, Math, Number, String, Boolean, Array, Object, Set, Map, JSON,
  setTimeout, clearTimeout,
};

const code = fs.readFileSync(JS_PATH, "utf8");
vm.runInNewContext(code, sandbox, { filename: JS_PATH });

// 1. Verify all 5 custom elements + window.customCards registered
const expectedTags = [
  "health-overview-card",
  "health-feelfit-card",
  "health-google-health-card",
  "health-eight-sleep-card",
  "health-sleep-climate-card",
];
for (const tag of expectedTags) {
  assert.ok(registry.has(tag), `Expected custom element ${tag} to be registered`);
  assert.ok(customCards.some(c => c.type === tag), `Expected ${tag} in window.customCards`);
}

// Build realistic hass mock (matching max-ubuntu-server live states)
function makeHass(overrides = {}) {
  const calls = [];
  const baseStates = {
    "sensor.charlieporth1_weight": { state: "80.05", last_updated: "2026-12-12T10:00:00Z", attributes: { unit_of_measurement: "kg" } },
    "sensor.charlieporth1_score": { state: "85.1", last_updated: "2026-12-12T10:00:00Z", attributes: {} },
    "sensor.charlieporth1_bmi": { state: "25.3", last_updated: "2026-12-12T10:00:00Z", attributes: {} },
    "sensor.charlieporth1_bodyfat": { state: "18.4", last_updated: "2026-12-12T10:00:00Z", attributes: {} },
    "sensor.charlieporth1_muscle": { state: "52.7", last_updated: "2026-12-12T10:00:00Z", attributes: {} },
    "sensor.charlieporth1_hydration": { state: "58.9", last_updated: "2026-12-12T10:00:00Z", attributes: {} },
    "sensor.charles_steps": { state: "2490", last_updated: "2026-12-12T18:00:00Z", attributes: {} },
    "sensor.charles_resting_heart_rate": { state: "57", last_updated: "2026-12-12T18:00:00Z", attributes: {} },
    "sensor.charles_heart_rate_variability": { state: "82.768", last_updated: "2026-12-12T18:00:00Z", attributes: {} },
    "sensor.charles_oxygen_saturation": { state: "98.0", last_updated: "2026-12-12T18:00:00Z", attributes: {} },
    "sensor.charles_time_asleep": { state: "8.383", last_updated: "2026-12-12T08:00:00Z", attributes: {} },
    "sensor.charles_deep_sleep": { state: "0.8", last_updated: "2026-12-12T08:00:00Z", attributes: {} },
    "sensor.charles_rem_sleep": { state: "1.95", last_updated: "2026-12-12T08:00:00Z", attributes: {} },
    "sensor.charles_light_sleep": { state: "5.6", last_updated: "2026-12-12T08:00:00Z", attributes: {} },
    "sensor.charles_time_awake": { state: "1.866", last_updated: "2026-12-12T08:00:00Z", attributes: {} },
    "sensor.charles_time_in_bed": { state: "10.25", last_updated: "2026-12-12T08:00:00Z", attributes: {} },
    "climate.charles_s_eight_sleep_side_climate": { state: "off", last_updated: "2026-12-12T08:00:00Z", attributes: { current_temperature: 75, temperature: 68, min_temp: 55, max_temp: 110 } },
    "sensor.charles_s_eight_sleep_side_bed_temperature": { state: "73.4", last_updated: "2026-12-12T18:00:00Z", attributes: {} },
    "sensor.charles_s_eight_sleep_side_heart_rate": { state: "unknown", last_updated: "2026-12-12T18:00:00Z", attributes: {} },
    "binary_sensor.charles_s_eight_sleep_side_bed_presence": { state: "off", last_updated: "2026-12-12T08:00:00Z", attributes: {} },
    "binary_sensor.master_bedroom_charlieporth1_gmail_com_eight_sleep_hub_online": { state: "on", last_updated: "2026-12-12T18:00:00Z", attributes: {} },
    "switch.sleep_climate_charles_night_program": { state: "off", last_updated: "2026-12-12T08:00:00Z", attributes: {} },
    "sensor.sleep_climate_charles_phase": {
      state: "off",
      last_updated: "2026-12-12T08:00:00Z",
      attributes: {
        last_summary: "AI: Cooler deep sleep",
        last_note: "Promotes rapid cooling at bedtime.",
        last_note_refs: [{ id: "9216955", t: "Kräuchi et al. 1997", u: "https://pubmed.ncbi.nlm.nih.gov/9216955/" }],
      },
    },
    "sensor.sleep_climate_charles_tonight_s_plan": {
      state: "deep-sleep hours -1°, late night -1°",
      last_updated: "2026-12-12T17:50:50Z",
      attributes: { for_night: "2026-12-12", ai_summary: "Stable thermal support" },
    },
    "sensor.unrelated_noisy_entity": { state: "1", last_updated: "2026-12-12T18:00:00Z", attributes: {} },
    ...overrides,
  };
  return {
    states: baseStates,
    calls,
    callService(domain, service, data) { calls.push({ domain, service, data }); },
    callWS: async () => null,
  };
}

// 2. Test rendering, no NaN/undefined, and strict memoization on all 5 cards
for (const tag of expectedTags) {
  const Cls = registry.get(tag);
  const el = new Cls();
  el.setConfig({});
  const hass1 = makeHass();
  el.hass = hass1;
  assert.equal(el.shadowRoot.renderCount, 1, `${tag} should render once on initial hass`);
  assert.ok(!el.shadowRoot.innerHTML.includes("NaN"), `${tag} must not contain NaN`);
  assert.ok(!el.shadowRoot.innerHTML.includes("undefined"), `${tag} must not contain undefined`);

  // Unrelated entity update MUST NOT re-render
  const hass2 = makeHass({
    "sensor.unrelated_noisy_entity": { state: "999", last_updated: "2026-12-12T18:00:01Z", attributes: {} },
  });
  el.hass = hass2;
  assert.equal(el.shadowRoot.renderCount, 1, `${tag} must skip re-render on unrelated entity update`);
}

// 3. Verify Eight Sleep interactive actions dispatch correct HA services
{
  const Cls = registry.get("health-eight-sleep-card");
  const el = new Cls();
  el.setConfig({});
  const hass = makeHass();
  el.hass = hass;
  el._handleAction("toggle-power", { climate: "climate.charles_s_eight_sleep_side_climate" });
  el._handleAction("step-temp", { climate: "climate.charles_s_eight_sleep_side_climate", delta: "-1" });
  assert.deepEqual(JSON.parse(JSON.stringify(hass.calls[0])), {
    domain: "climate",
    service: "set_hvac_mode",
    data: { entity_id: "climate.charles_s_eight_sleep_side_climate", hvac_mode: "heat_cool" },
  });
  assert.deepEqual(JSON.parse(JSON.stringify(hass.calls[1])), {
    domain: "climate",
    service: "set_temperature",
    data: { entity_id: "climate.charles_s_eight_sleep_side_climate", temperature: 67 },
  });
}

// 4. Verify Sleep Climate interactive actions dispatch correct HA services
{
  const Cls = registry.get("health-sleep-climate-card");
  const el = new Cls();
  el.setConfig({});
  const hass = makeHass();
  el.hass = hass;
  el._handleAction("toggle-program", {});
  el._handleAction("back-to-plan", {});
  assert.deepEqual(JSON.parse(JSON.stringify(hass.calls[0])), {
    domain: "switch",
    service: "toggle",
    data: { entity_id: "switch.sleep_climate_charles_night_program" },
  });
  assert.deepEqual(JSON.parse(JSON.stringify(hass.calls[1])), {
    domain: "sleep_climate_ctp",
    service: "back_to_plan",
    data: { entity_id: "switch.sleep_climate_charles_night_program" },
  });
}

console.log("ALL TESTS PASSED (" + expectedTags.length + " cards verified: registration, render, no-NaN, memoization, actions)");
