// Writes index.html from the starting content and copies the public files to dist/.
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { DEFAULT_CONTENT } from "../lib/content.mjs";
import { renderPage } from "../lib/render.mjs";
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
const html = renderPage(DEFAULT_CONTENT);
writeFileSync("index.html", html);
writeFileSync("dist/index.html", html);
for (const dir of ["assets", "admin"]) cpSync(dir, `dist/${dir}`, { recursive: true });
