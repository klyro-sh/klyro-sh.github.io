// Fails when a page in dist/ links to a page, file or heading the site does not have.
import { existsSync, globSync, readFileSync } from "node:fs";

const pages = new Map(globSync("dist/**/*.html").map((file) => {
  const html = readFileSync(file, "utf8");
  return [`/${file.replaceAll("\\", "/").slice(5).replace(/index\.html$/, "")}`, { html, ids: new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])) }];
}));
const problems = new Set();
for (const [page, { html }] of pages) {
  for (const [, raw] of html.matchAll(/\s(?:href|src|srcset)="([^"]+)"/g)) {
    const url = new URL(raw.replaceAll("&amp;", "&"), `https://klyro.sh${page}`);
    if (url.origin !== "https://klyro.sh") continue;
    const path = decodeURIComponent(url.pathname);
    const target = pages.get(path);
    if (!target && !(existsSync(`dist${path}`) && !path.endsWith("/"))) problems.add(`${page}: ${raw} is not on the site`);
    else if (target && url.hash && !target.ids.has(decodeURIComponent(url.hash.slice(1)))) problems.add(`${page}: ${raw} names a heading that page does not have`);
  }
}
if (problems.size > 0) {
  console.error([...problems].join("\n"));
  process.exit(1);
}
console.log(`Links hold on ${pages.size} pages`);
