import { readFile, writeFile } from "node:fs/promises";
import worker from "../dist/server/server.js";

const base = process.env.PAGES_BASE;
const origin = process.env.PAGES_ORIGIN;
if (!base?.startsWith("/") || !base.endsWith("/") || !origin) {
  throw new Error("Set PAGES_BASE and PAGES_ORIGIN to the GitHub Pages URL.");
}

const site = new URL(base, origin);
const output = new URL("../dist/client/", import.meta.url);
const response = await worker.fetch(new Request(site), {}, {});
const html = await response.text();
if (!response.ok || !html.includes("<h1") || !html.includes("Quote requests will open soon")) {
  throw new Error("Could not render the ClearRoute homepage (HTTP " + response.status + ").");
}
await writeFile(new URL("index.html", output), html);
await writeFile(new URL(".nojekyll", output), "");

const manifestUrl = new URL("site.webmanifest", output);
const manifest = JSON.parse(await readFile(manifestUrl, "utf8"));
for (const icon of manifest.icons) {
  icon.src = new URL(icon.src.replace(/^\//, ""), site).pathname;
}
await writeFile(manifestUrl, JSON.stringify(manifest));
await writeFile(
  new URL("sitemap.xml", output),
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    `  <url><loc>${site.href}</loc></url>\n</urlset>\n`,
);
