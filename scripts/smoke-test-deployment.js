const url = process.argv[2];

if (!url) {
  throw new Error("Pass the deployed GitHub Pages URL as the first argument");
}

let lastError;
for (let attempt = 1; attempt <= 10; attempt += 1) {
  try {
    const response = await fetch(url);
    const html = await response.text();
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    if (!html.includes("CubeSat 3U") || !html.includes("telemetry-form")) {
      throw new Error("The deployed page is missing expected station content");
    }
    const badgeUrl = new URL("badges/coverage.svg", url.endsWith("/") ? url : `${url}/`);
    const badgeResponse = await fetch(badgeUrl);
    const badge = await badgeResponse.text();
    if (!badgeResponse.ok || !badge.includes("<svg")) {
      throw new Error("The deployed coverage badge is missing or invalid");
    }
    console.log(`Smoke test passed for ${url}`);
    process.exit(0);
  } catch (error) {
    lastError = error;
    if (attempt < 10) {
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }
  }
}

throw new Error(`Deployment smoke test failed for ${url}: ${lastError.message}`);
