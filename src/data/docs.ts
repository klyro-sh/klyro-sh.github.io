import { getCollection } from "astro:content";

/** The reference pages, which are built from data rather than Markdown. */
const REFERENCE = [
  { title: "Commands", href: "/docs/cli/" },
  { title: "Settings", href: "/docs/settings/" },
  { title: "HTTP API", href: "/docs/api/" },
  { title: "Changelog", href: "/docs/changelog/" },
];
const GROUPS = ["Get started", "Use Klyro", "AI, tracker and code host", "Reference", "Security", "Contribute", "More"];

/** The sidebar: every synced page in its group, with the reference between them. */
export async function sidebar() {
  const docs = (await getCollection("docs")).sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
  return GROUPS.map((group) => ({
    group,
    links: group === "Reference" ? REFERENCE : docs.filter((d) => d.data.group === group).map((d) => ({ title: d.data.title, href: `/docs/${d.id}/` })),
  })).filter((g) => g.links.length > 0);
}

/** Help text from Klyro's source: escaped, with `code` and links to GitHub issues. */
export function inline(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
}
