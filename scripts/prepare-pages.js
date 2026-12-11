import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const summary = JSON.parse(readFileSync("coverage/coverage-summary.json", "utf8"));
const percentage = summary.total?.lines?.pct;

if (typeof percentage !== "number" || !Number.isFinite(percentage)) {
  throw new Error("Coverage summary does not contain a valid total line percentage");
}

const label = "coverage";
const value = `${percentage.toFixed(1)}%`;
const valueWidth = Math.max(38, value.length * 7 + 12);
const labelWidth = 66;
const color = percentage >= 80 ? "#4c1" : percentage >= 50 ? "#dfb317" : "#e05d44";
const width = labelWidth + valueWidth;
const badge = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="20" role="img" aria-label="${label}: ${value}"><linearGradient id="b" x2="0" y2="100%"><stop offset="0" stop-color="#bbb" stop-opacity=".1"/><stop offset="1" stop-opacity=".1"/></linearGradient><clipPath id="r"><rect width="${width}" height="20" rx="3"/></clipPath><g clip-path="url(#r)"><path fill="#555" d="M0 0h${labelWidth}v20H0z"/><path fill="${color}" d="M${labelWidth} 0h${valueWidth}v20H${labelWidth}z"/><path fill="url(#b)" d="M0 0h${width}v20H0z"/></g><g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11"><text x="${labelWidth / 2}" y="15">${label}</text><text x="${labelWidth + valueWidth / 2}" y="15">${value}</text></g></svg>`;

mkdirSync("site/badges", { recursive: true });
cpSync("src", "site", { recursive: true });
writeFileSync("site/badges/coverage.svg", badge);
console.log(`Prepared Pages site with ${value} line coverage badge`);
