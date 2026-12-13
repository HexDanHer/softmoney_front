/**
 * Mide cuánto tarda el usuario en ver los datos reales (no un "Cargando...") con
 * 4G lento y CPU 4x más lenta aplicados de verdad. Complementa a Lighthouse.
 * Uso: node scripts/datos-visibles.mjs   (mismos requisitos que lighthouse.mjs)
 */
import puppeteer from "puppeteer-core";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:5173";
const API_URL = process.env.API_URL ?? "http://127.0.0.1:8000/api";
const RUNS = Number(process.env.LH_RUNS ?? 5);
const pages = [
  ["Login", "/", "#softmoney-identifier", false],
  ["Contabilidad", "/?modulo=accounting&vista=products", "table tbody tr button", true],
  ["Recursos Humanos", "/?modulo=hr&vista=historia-laboral", "table tbody tr button", true],
];

const response = await fetch(`${API_URL}/auth/login/`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    username: process.env.LH_USER ?? "demo",
    password: process.env.LH_PASSWORD ?? "presentacion",
  }),
});
if (!response.ok) throw new Error(`Login fallido (${response.status}).`);
const tokens = await response.json();

const browser = await puppeteer.launch({ channel: "chrome", headless: true });
const rows = [];
for (const [name, path, selector, auth] of pages) {
  const times = [];
  const firstContent = [];
  for (let run = 0; run < RUNS; run += 1) {
    const context = await browser.createBrowserContext();
    const tab = await context.newPage();
    await tab.setViewport({ width: 412, height: 823, isMobile: true, deviceScaleFactor: 1.75 });
    await tab.emulateNetworkConditions({
      latency: 150,
      download: (1.6 * 1024 * 1024) / 8,
      upload: (750 * 1024) / 8,
    });
    await tab.emulateCPUThrottling(4);
    await tab.evaluateOnNewDocument(
      (pair, target) => {
        if (pair) {
          localStorage.setItem("softmoney_access_token", pair.access);
          localStorage.setItem("softmoney_refresh_token", pair.refresh);
        }
        const check = () => {
          const element = document.querySelector(target);
          if (element?.checkVisibility()) window.__visibleAt = performance.now();
          else requestAnimationFrame(check);
        };
        requestAnimationFrame(check);
      },
      auth ? tokens : null,
      selector,
    );
    await tab.goto(`${BASE_URL}${path}`, { timeout: 60000 });
    const handle = await tab.waitForFunction(() => window.__visibleAt, { timeout: 60000 });
    times.push(await handle.jsonValue());
    firstContent.push(
      await tab.evaluate(
        () => performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0,
      ),
    );
    await context.close();
  }
  const median = (list) => Math.round(list.sort((a, b) => a - b)[Math.floor(list.length / 2)]);
  rows.push({ pagina: name, fcpMs: median(firstContent), datosVisiblesMs: median(times) });
}
await browser.close();
console.table(rows);
