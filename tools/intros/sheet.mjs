// Draws the end of every line of the given intros on one picture, to check the drawings by eye.
// Run from the repository root: node tools/intros/sheet.mjs sheet.png C1 C2
import { chromium } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

const [out, ...codes] = process.argv.slice(2);
const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom", logLevel: "error" });
const { intros } = await vite.ssrLoadModule("/src/engine/lessons.ts");
const { drawings } = await vite.ssrLoadModule("/src/intro/drawings.ts");
const cells = [];
for (const intro of intros.filter((i) => codes.includes(i.lesson))) {
  let n = 0;
  for (const scene of intro.scenes) {
    const timed = intro.timing.lines.slice(n, (n += scene.lines.length));
    const end = intro.timing.lines[n]?.start ?? intro.timing.seconds;
    timed.forEach((line, i) => {
      const at = (timed[i + 1]?.start ?? end) - 0.35;
      const picture = drawings[intro.lesson][scene.kind]({ t: at - timed[0].start + 0.3, at: (k) => at - timed[k].start });
      cells.push(`<figure>${renderToStaticMarkup(createElement("svg", { viewBox: "0 0 640 360", width: 480 }, picture))}<figcaption>${intro.lesson} ${line.text}</figcaption></figure>`);
    });
  }
}
await vite.close();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1980, height: 400 } });
await page.setContent(`<style>body{margin:4px;display:flex;flex-wrap:wrap;gap:6px;font:15px sans-serif}figure{margin:0;width:480px}svg{display:block;font-family:sans-serif}</style>${cells.join("")}`);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
