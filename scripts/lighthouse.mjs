/**
 * Mide el rendimiento de SoftMoney con Lighthouse y guarda un resumen en JSON.
 *
 * Requisitos: `npm run build && npm start` (puerto 5173), la API Django en el
 * puerto 8000 y Google Chrome instalado.
 *
 * Uso: npm run lighthouse -- [archivo-de-salida.json]
 * Variables opcionales: BASE_URL, API_URL, LH_USER, LH_PASSWORD, LH_RUNS.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import lighthouse, { desktopConfig } from "lighthouse";
import puppeteer from "puppeteer-core";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:5173";
const API_URL = process.env.API_URL ?? "http://127.0.0.1:8000/api";
const RUNS = Number(process.env.LH_RUNS ?? 3);
const OUTPUT = process.argv[2] ?? "docs/rendimiento/lighthouse.json";

const pages = [
  { name: "Login", path: "/", auth: false },
  { name: "Contabilidad", path: "/?modulo=accounting&vista=overview", auth: true },
  { name: "Recursos Humanos", path: "/?modulo=hr&vista=historia-laboral", auth: true },
];

async function login() {
  const response = await fetch(`${API_URL}/auth/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: process.env.LH_USER ?? "demo",
      password: process.env.LH_PASSWORD ?? "presentacion",
    }),
  });
  if (!response.ok) throw new Error(`Login fallido (${response.status}).`);
  return response.json();
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

async function measure(browser, page, device, tokens) {
  const runs = [];
  for (let run = 0; run < RUNS; run += 1) {
    // Contexto aislado: evita que la sesión de una página contamine la siguiente.
    const context = await browser.createBrowserContext();
    const tab = await context.newPage();
    if (page.auth) {
      await tab.evaluateOnNewDocument((pair) => {
        localStorage.setItem("softmoney_access_token", pair.access);
        localStorage.setItem("softmoney_refresh_token", pair.refresh);
      }, tokens);
    }
    const result = await lighthouse(
      `${BASE_URL}${page.path}`,
      { output: "json", logLevel: "error" },
      device === "desktop" ? desktopConfig : undefined,
      tab,
    );
    await context.close();
    if (result.lhr.runtimeError) throw new Error(result.lhr.runtimeError.message);
    runs.push(result.lhr);
  }

  const score = (id) => Math.round(median(runs.map((lhr) => lhr.categories[id].score)) * 100);
  const metric = (id) => median(runs.map((lhr) => lhr.audits[id].numericValue));
  const failed = Object.values(runs[0].audits)
    .filter((audit) => audit.score !== null && audit.score < 0.9)
    .map((audit) => `${audit.id}: ${audit.displayValue ?? audit.title}`);

  return {
    page: page.name,
    device,
    performance: score("performance"),
    accessibility: score("accessibility"),
    bestPractices: score("best-practices"),
    seo: score("seo"),
    fcpMs: Math.round(metric("first-contentful-paint")),
    lcpMs: Math.round(metric("largest-contentful-paint")),
    tbtMs: Math.round(metric("total-blocking-time")),
    cls: Number(metric("cumulative-layout-shift").toFixed(3)),
    speedIndexMs: Math.round(metric("speed-index")),
    transferKB: Math.round(metric("total-byte-weight") / 1024),
    failed,
  };
}

const tokens = await login();
const browser = await puppeteer.launch({ channel: "chrome", headless: true });
const results = [];
try {
  for (const device of ["mobile", "desktop"]) {
    for (const page of pages) results.push(await measure(browser, page, device, tokens));
  }
} finally {
  await browser.close();
}

mkdirSync(dirname(OUTPUT), { recursive: true });
writeFileSync(
  OUTPUT,
  `${JSON.stringify({ date: new Date().toISOString(), runs: RUNS, results }, null, 2)}\n`,
);
console.table(results.map(({ failed, ...row }) => ({ ...row, failed: failed.length })));
