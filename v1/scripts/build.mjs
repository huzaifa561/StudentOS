import "./landscape.mjs";
import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const asset = (path) =>
  "data:image/svg+xml;base64," + readFileSync(path).toString("base64");
const icon = asset("public/favicon.svg");
const js = await build({
  entryPoints: ["app/main.tsx"],
  define: { "process.env.NODE_ENV": '"production"' },
  jsx: "automatic",
  write: false,
  bundle: true,
  minify: true,
});
const css = readFileSync("app/globals.css", "utf8").replace(
  "/ridge.svg",
  asset("public/ridge.svg"),
);
const script = js.outputFiles[0].text
  .replaceAll("/favicon.svg", icon)
  .replaceAll("</script", "<\\/script");
const html =
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>StudentOS · Academic planner</title><meta name="description" content="Plan classes, simulate grades and save a semester report in a local student workspace."><meta name="theme-color" content="#101219"><link rel="manifest" href="./app.webmanifest"><link rel="icon" href="' +
  icon +
  '"><style>' +
  css +
  '</style></head><body><div id="root"></div><script>' +
  script +
  "</script></body></html>";
mkdirSync("dist", { recursive: true });
writeFileSync("dist/index.html", html);
writeFileSync("dist/.nojekyll", "");
for (const file of [
  "app.webmanifest",
  "favicon.svg",
  "icon192.png",
  "icon512.png",
])
  writeFileSync("dist/" + file, readFileSync("public/" + file));
writeFileSync(
  "dist/THIRD_PARTY_NOTICES.txt",
  readFileSync("THIRD_PARTY_NOTICES.txt"),
);
writeFileSync(
  "dist/sw.js",
  readFileSync("public/sw.js", "utf8").replace("BUILD_ID", String(Date.now())),
);
