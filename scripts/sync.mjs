// Writes the docs and the reference from Klyro's own repository into
// src/generated/, which git ignores: there is no second copy to go stale.
//
//   node scripts/sync.mjs                 reads klyro-sh/klyro's main branch
//   KLYRO_DIR=../klyro node scripts/sync.mjs   reads a local checkout
//
// It fails when something it names is gone from Klyro (a README heading, a
// file, an export), so a rename there shows up here as a failed build.
import { execFileSync } from "node:child_process";
import { existsSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, posix, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import GithubSlugger from "github-slugger";
import { BLOB, EXCLUDED_DOCS, FILE_PAGES, README_PAGES, README_SKIPPED, REPO } from "./docs-map.mjs";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const OUT = join(ROOT, "src/generated");
const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "inherit"] });

function source() {
  if (process.env.KLYRO_DIR) return resolve(process.env.KLYRO_DIR);
  const dir = join(ROOT, ".klyro");
  rmSync(dir, { recursive: true, force: true });
  run("git", ["clone", "--quiet", "--single-branch", "--branch", "main", `${REPO}.git`, dir]);
  return dir;
}
const klyro = source();
if (!existsSync(join(klyro, "node_modules/commander"))) {
  run("npm", ["ci", "--omit=dev", "--ignore-scripts", "--no-audit", "--no-fund"], klyro);
}
const read = (file) => readFileSync(join(klyro, file), "utf8");
const commit = run("git", ["rev-parse", "HEAD"], klyro).trim();

rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, "docs"), { recursive: true });

// ---- guides: the README's sections and docs/*.md --------------------------

/** Splits Markdown at its h2 and h3 headings, ignoring `#` inside code fences. */
function sections(markdown) {
  const slugger = new GithubSlugger();
  const parts = [{ level: 0, title: "", slug: "", lines: [] }];
  let fence = false;
  for (const line of markdown.split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) fence = !fence;
    const heading = fence ? null : /^(#{1,6}) (.+?)\s*#*$/.exec(line);
    if (heading) {
      const slug = slugger.slug(plain(heading[2]));
      if (heading[1].length <= 3) {
        parts.push({ level: heading[1].length, title: heading[2], slug, lines: [] });
        continue;
      }
      (parts.at(-1).deeper ??= []).push(slug);
    }
    parts.at(-1).lines.push(line);
  }
  return parts;
}
const plain = (text) => text.replace(/[`*]/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");

/** Every page to write: { slug, title, group, order, source, body }. */
const pages = [];
/** Where each heading of a source file lives on the site: file -> anchor -> url. */
const anchors = new Map();
const place = (file, anchor, url) => {
  if (!anchors.has(file)) anchors.set(file, new Map());
  anchors.get(file).set(anchor, url);
};

/** Adds sections to a page: its own title goes, and headings move up when it had one. */
function addPage(page, file, parts) {
  const url = `/docs/${page.slug}/`;
  const slugger = new GithubSlugger();
  const single = parts.filter((p) => p.level === 2).length === 1 && parts[0].level === 2;
  const promoted = single || parts[0].level === 3;
  const body = parts.map((part, i) => {
    const lead = i === 0 && promoted;
    if (lead) place(file, part.slug, url);
    else if (part.level > 0) place(file, part.slug, `${url}#${slugger.slug(plain(part.title))}`);
    for (const deep of part.deeper ?? []) place(file, deep, `${url}#${deep}`);
    const level = Math.max(2, part.level - (promoted ? 1 : 0));
    return `${lead || part.level === 0 ? "" : `${"#".repeat(level)} ${part.title}\n`}${part.lines.join("\n")}`;
  });
  pages.push({ ...page, source: file, body: body.join("\n") });
}

const readme = sections(read("README.md"));
const taken = new Set();
const pick = (title, whole = true) => {
  const at = readme.findIndex((p) => p.title === title);
  if (at === -1) throw new Error(`README.md has no heading "${title}" any more: update scripts/docs-map.mjs`);
  const picked = [readme[at]];
  for (let i = at + 1; whole && i < readme.length && readme[i].level > readme[at].level; i++) picked.push(readme[i]);
  return picked.filter((p) => !taken.has(p));
};
// Pages made of an h3 come first, so that the h2 around it leaves it out.
for (const page of [...README_PAGES].sort((a, b) => Number(b.nested ?? false) - Number(a.nested ?? false))) {
  const parts = page.headings.flatMap((title) => pick(title));
  parts.forEach((p) => taken.add(p));
  addPage(page, "README.md", parts);
}
// A new README section gets a page of its own rather than going missing.
for (const part of readme.filter((p) => p.level === 2 && !taken.has(p) && !README_SKIPPED.includes(p.title))) {
  addPage({ slug: part.slug, title: plain(part.title), group: "More", order: 900 }, "README.md", pick(part.title));
}

const files = ["SECURITY.md", ...globSync("docs/**/*.md", { cwd: klyro }).map((f) => f.replaceAll("\\", "/"))].filter((f) => !EXCLUDED_DOCS.includes(f)).sort();
for (const file of Object.keys(FILE_PAGES)) if (!files.includes(file)) throw new Error(`Klyro has no ${file} any more: update scripts/docs-map.mjs`);
for (const file of files) {
  const parts = sections(read(file));
  const h1 = parts.findIndex((p) => p.level === 1);
  const heading = h1 === -1 ? file : plain(parts[h1].title);
  const slug = file.replace(/^docs\//, "").replace(/\.md$/, "").toLowerCase();
  const page = { slug, title: heading, group: "More", order: 900, ...FILE_PAGES[file] };
  if (h1 !== -1) {
    place(file, parts[h1].slug, `/docs/${page.slug}/`);
    parts[h1] = { ...parts[h1], level: 0 };
  }
  place(file, "", `/docs/${page.slug}/`);
  addPage(page, file, parts);
}
place("api/openapi.json", "", "/docs/api/");
place("changes/README.md", "", "/docs/changelog/");
place("README.md", "", "/docs/");

/** A link written for GitHub, as the site's own page when there is one, else as the file on GitHub. */
function link(target, file) {
  if (/^[a-z]+:/i.test(target)) return target;
  const [path, anchor = ""] = target.split("#");
  const to = path === "" ? file : posix.normalize(posix.join(posix.dirname(file), path)).replace(/\/$/, "");
  const known = anchors.get(to);
  if (known) {
    const url = known.get(anchor);
    if (url) return url;
  }
  if (!existsSync(join(klyro, to))) throw new Error(`${file} links to ${target}, which Klyro does not have`);
  return `${BLOB}${to}${anchor ? `#${anchor}` : ""}`;
}
function relink(body, file) {
  let fence = false;
  return body
    .split("\n")
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) fence = !fence;
      return fence ? line : line.replace(/\]\(([^)\s]+)\)/g, (_, to) => `](${link(to, file)})`);
    })
    .join("\n");
}
for (const page of pages) {
  const target = join(OUT, "docs", `${page.slug}.md`);
  mkdirSync(dirname(target), { recursive: true });
  const { title, group, order, source: from } = page;
  const front = Object.entries({ title, group, order, source: from }).map(([k, v]) => `${k}: ${JSON.stringify(v)}`);
  writeFileSync(target, `---\n${front.join("\n")}\n---\n${relink(page.body, page.source).trim()}\n`);
}

// ---- reference: commands, settings, HTTP API ------------------------------

await import("./klyro-loader.mjs");
const load = (file) => import(pathToFileURL(join(klyro, file)).href);
const json = (name, value) => writeFileSync(join(OUT, `${name}.json`), `${JSON.stringify(value, null, 1)}\n`);

const { buildProgram } = await load("src/cli.ts");
const visible = (command) => !command._hidden && command.name() !== "help";
const describe = (command, path) => ({
  name: [...path, command.name()].join(" "),
  description: command.description(),
  usage: command.usage(),
  args: command.registeredArguments.map((a) => ({ name: a.name(), description: a.description, required: a.required })),
  options: command.options.filter((o) => !o.hidden).map((o) => ({ flags: o.flags, description: o.description, ...(o.defaultValue === undefined ? {} : { default: String(o.defaultValue) }) })),
  commands: command.commands.filter(visible).map((c) => describe(c, [...path, command.name()])),
});
const cli = buildProgram().commands.filter(visible).map((c) => describe(c, ["klyro"]));
if (cli.length === 0) throw new Error("no commands found in src/cli.ts");
json("cli", cli);

const { SETTINGS_HELP } = await load("src/web/shared-settings-help.ts");
if (Object.keys(SETTINGS_HELP ?? {}).length === 0) throw new Error("no settings found in src/web/shared-settings-help.ts");
json("settings", Object.entries(SETTINGS_HELP).map(([key, help]) => ({ key, ...help })));

json("openapi", JSON.parse(read("api/openapi.json")));

// ---- changelog: changes/*.md, dated by the commit that added each ---------

const added = new Map();
let at = { date: "", subject: "" };
for (const line of run("git", ["log", "--diff-filter=A", "--name-only", "--format=>%cI %s", "--", "changes"], klyro).split("\n")) {
  if (line.startsWith(">")) at = { date: line.slice(1, 11), subject: line.slice(27) };
  else if (line !== "" && !added.has(line)) added.set(line, at);
}
const changes = globSync("changes/*.md", { cwd: klyro })
  .map((f) => f.replaceAll("\\", "/"))
  .filter((f) => f !== "changes/README.md")
  .map((file) => {
    const entry = /^---\ntype: (\w+)\n---\n([\s\S]+)$/.exec(read(file));
    if (!entry) throw new Error(`${file} is not in the form changes/README.md gives`);
    const { date, subject } = added.get(file) ?? { date: "", subject: "" };
    const pull = /\(#(\d+)\)$/.exec(subject)?.[1];
    return { file, type: entry[1], text: entry[2].trim(), date, ...(pull ? { pull: Number(pull) } : {}) };
  })
  .sort((a, b) => b.date.localeCompare(a.date) || (b.pull ?? 0) - (a.pull ?? 0));
json("changes", changes);
json("source", { commit });

console.log(`Synced Klyro ${commit.slice(0, 7)}: ${pages.length} pages, ${cli.length} commands, ${Object.keys(SETTINGS_HELP).length} settings, ${changes.length} changes`);
