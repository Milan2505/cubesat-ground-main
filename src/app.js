import {
  parseTelemetryFrame,
  evaluatePassWindow,
  filterTelemetryFrames,
} from "./telemetry.js";

const history = [];

function createCell(doc, text) {
  const cell = doc.createElement("td");
  cell.textContent = text;
  return cell;
}

export function initApp(doc = document) {
  const form = doc.getElementById("telemetry-form");
  const input = doc.getElementById("telemetry-input");
  const elevationInput = doc.getElementById("elevation-input");
  const passStatus = doc.getElementById("pass-status");
  const feedback = doc.getElementById("feedback");
  const tbody = doc.getElementById("telemetry-rows");
  const alertCount = doc.getElementById("alert-count");
  const alertsOnlyFilter = doc.getElementById("alerts-only-filter");
  const satFilter = doc.getElementById("sat-filter");

  if (!form || !input || !tbody) return;

  const renderRows = () => {
    const visibleFrames = filterTelemetryFrames(history, {
      alertsOnly: Boolean(alertsOnlyFilter?.checked),
      satId: satFilter?.value ?? "",
    });

    tbody.replaceChildren(
      ...visibleFrames.map((item) => {
        const row = doc.createElement("tr");
        if (item.alert) {
          row.className = "row-alert";
        }
        row.append(
          createCell(doc, item.satId),
          createCell(doc, item.version),
          createCell(doc, Number.isNaN(item.battery) ? "N/A" : `${item.battery}%`),
          createCell(doc, Number.isNaN(item.temp) ? "N/A" : `${item.temp}°C`),
          createCell(doc, item.mode),
          createCell(doc, item.alert ? "ALERTE" : "OK"),
        );
        return row;
      }),
    );
  };

  const updatePass = () => {
    const elev = Number(elevationInput?.value ?? 0);
    try {
      const res = evaluatePassWindow(elev);
      passStatus.textContent = res.visible
        ? `Passage actif (${res.elevationDeg}° ≥ ${res.minElevationDeg}°)`
        : `Hors fenêtre (${res.elevationDeg}° < ${res.minElevationDeg}°)`;
      passStatus.dataset.visible = String(res.visible);
    } catch (err) {
      passStatus.textContent = err.message;
    }
  };

  elevationInput?.addEventListener("input", updatePass);
  alertsOnlyFilter?.addEventListener("change", renderRows);
  satFilter?.addEventListener("input", renderRows);
  updatePass();

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const parsed = parseTelemetryFrame(input.value);

    if (!parsed.valid) {
      feedback.textContent = `Erreur : ${parsed.error}`;
      feedback.className = "feedback error";
      return;
    }

    history.unshift(parsed);
    if (alertCount) {
      alertCount.textContent = String(history.filter((item) => item.alert).length);
    }
    feedback.textContent = parsed.alert
      ? `Alerte détectée sur ${parsed.satId} (${parsed.version})`
      : `Trame ${parsed.version} archivée pour ${parsed.satId}`;
    feedback.className = parsed.alert ? "feedback alert" : "feedback ok";

    renderRows();
    input.value = "";
  });
}

if (typeof document !== "undefined") {
  initApp(document);
}
