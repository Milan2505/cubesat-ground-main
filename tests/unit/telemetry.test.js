import test from "node:test";
import assert from "node:assert/strict";
import {
  parseTelemetryFrame,
  evaluatePassWindow,
  filterTelemetryFrames,
} from "../../src/telemetry.js";

test("parse une trame v1 nominale", () => {
  const res = parseTelemetryFrame("SAT1|BAT:85|TEMP:21|MODE:NOMINAL");
  assert.equal(res.valid, true);
  assert.equal(res.version, "v1");
  assert.equal(res.satId, "SAT1");
  assert.equal(res.battery, 85);
  assert.equal(res.temp, 21);
  assert.equal(res.alert, false);
});

test("parse une trame v2 avec champ SOLAR", () => {
  const res = parseTelemetryFrame("V2|SAT1|BAT:64|TEMP:28|SOLAR:1|MODE:PAYLOAD");
  assert.equal(res.valid, true);
  assert.equal(res.version, "v2");
  assert.equal(res.solarActive, true);
  assert.equal(res.alert, false);
});

test("déclenche une alerte si batterie faible", () => {
  const res = parseTelemetryFrame("SAT1|BAT:15|TEMP:22|MODE:SAFE");
  assert.equal(res.valid, true);
  assert.equal(res.alert, true);
});

test("rejette une trame vide", () => {
  const res = parseTelemetryFrame("   ");
  assert.equal(res.valid, false);
});

test("rejette une trame sans |", () => {
  const res = parseTelemetryFrame("FOO");
  assert.equal(res.valid, false);
});

test("rejette une trame v1 tronquee sans champ TEMP", () => {
  const res = parseTelemetryFrame("SAT1|BAT:80|MODE:NOMINAL");
  assert.equal(res.valid, false);
});

test("rejette les mesures non numeriques", () => {
  const res = parseTelemetryFrame("SAT1|BAT:bad|TEMP:21|MODE:NOMINAL");
  assert.equal(res.valid, false);
});

test("rejette les mesures vides", () => {
  const res = parseTelemetryFrame("SAT1|BAT:|TEMP:21|MODE:NOMINAL");
  assert.equal(res.valid, false);
});

test("déclenche une alerte si température élevée", () => {
  const res = parseTelemetryFrame("SAT1|BAT:85|TEMP:48|MODE:PAYLOAD");
  assert.equal(res.valid, true);
  assert.equal(res.alert, true);
});

test("rejette une trame sans identifiant satellite", () => {
  const res = parseTelemetryFrame("|BAT:85|TEMP:21");
  assert.equal(res.valid, false);
});

test("rejette un champ sans séparateur deux-points", () => {
  const res = parseTelemetryFrame("SAT1|BAT85|TEMP:21");
  assert.equal(res.valid, false);
});

test("évalue correctement la fenêtre de passage", () => {
  assert.equal(evaluatePassWindow(20, 15).visible, true);
  assert.equal(evaluatePassWindow(10, 15).visible, false);
  assert.throws(() => evaluatePassWindow(Number.NaN), /Élévation invalide/);
});

test("filtre les trames en alerte et par satellite", () => {
  const frames = [
    parseTelemetryFrame("SAT1|BAT:15|TEMP:22|MODE:SAFE"),
    parseTelemetryFrame("SAT1|BAT:85|TEMP:21|MODE:NOMINAL"),
    parseTelemetryFrame("SAT2|BAT:70|TEMP:50|MODE:PAYLOAD"),
  ];

  assert.equal(filterTelemetryFrames(frames).length, 3);
  assert.deepEqual(
    filterTelemetryFrames(frames, { alertsOnly: true }).map((f) => f.satId),
    ["SAT1", "SAT2"],
  );
  assert.deepEqual(
    filterTelemetryFrames(frames, { satId: "sat1" }).map((f) => f.mode),
    ["SAFE", "NOMINAL"],
  );
  assert.deepEqual(
    filterTelemetryFrames(frames, { alertsOnly: true, satId: "SAT2" }).map((f) => f.satId),
    ["SAT2"],
  );
});
