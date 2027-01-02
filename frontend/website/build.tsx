import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { read, root } from "./content.js";
import { missing, pages, Site } from "./site.js";

// Build only the public artifact. Never copy the app, vault, data or repository tree.
const out = "website/dist/";
rmSync(out, { recursive: true, force: true });
mkdirSync(out + "assets", { recursive: true });
const files: Record<string, string> = {
  "icon.svg": "app/icon.svg",
  "summit.svg": "public/summit.svg",
  "dashboard.png": "../docs/dashboard.png",
  "site.js": "website/client.js",
  "studyPlan.js": "website/.build/app/studyPlan.js",
  "lucide-license.txt": "node_modules/lucide-react/LICENSE",
  "tailwind-license.txt": "node_modules/tailwindcss/LICENSE",
};
let fonts = "";
for (const font of ["inter", "manrope"]) {
  const dir = "node_modules/@fontsource-variable/" + font + "/";
  files[font + ".woff2"] = dir + "files/" + font + "-latin-wght-normal.woff2";
  files[font + "-license.txt"] = dir + "LICENSE";
  fonts +=
    '@font-face{font-family:"' +
    font +
    ' Variable";font-display:swap;font-weight:' +
    (font === "inter" ? 100 : 200) +
    " 900;src:url(" +
    font +
    '.woff2) format("woff2")}\n';
}
for (const [dest, src] of Object.entries(files)) copyFileSync(src, out + "assets/" + dest);

// Reuse the dashboard styles and reset without requiring Next.js at runtime.
const dashboard = read("app/style.css")
  .replace('@import "tailwindcss";', read("node_modules/tailwindcss/preflight.css"))
  .replaceAll("url(/summit.svg)", "url(summit.svg)")
  .replaceAll(".hero button", ".hero .start");
writeFileSync(out + "assets/site.css", fonts + dashboard + "\n" + read("website/public.css"));

for (const page of [...pages, missing]) {
  if (page !== missing) mkdirSync(out + page.path, { recursive: true });
  writeFileSync(
    out + page.path + (page === missing ? "" : "index.html"),
    "<!doctype html>" + renderToStaticMarkup(<Site page={page} />),
  );
}
writeFileSync(
  out + "sitemap.xml",
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...pages.map((p) => "  <url><loc>" + new URL(p.path, root).href + "</loc></url>"),
    "</urlset>",
    "",
  ].join("\n"),
);
writeFileSync(out + ".nojekyll", "");
// A project-level robots file is informational on github.io. Crawlers use the host root.
writeFileSync(
  out + "robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + new URL("sitemap.xml", root).href + "\n",
);
