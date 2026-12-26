// Which part of Klyro's repository becomes which docs page. Text never lives
// here, only the order and the short titles of the sidebar.
export const REPO = "https://github.com/klyro-sh/klyro";
export const BLOB = `${REPO}/blob/main/`;

export const README_PAGES = [
  { slug: "installation", title: "Installation", group: "Get started", order: 10, headings: ["Requirements", "Install"] },
  { slug: "quick-start", title: "Quick start", group: "Get started", order: 20, headings: ["Quick start"] },
  { slug: "how-it-works", title: "How it works", group: "Get started", order: 30, headings: ["How it works"] },
  { slug: "features", title: "Features", group: "Get started", order: 40, headings: ["Features"] },
  { slug: "web-app", title: "The web app", group: "Use Klyro", order: 110, headings: ["The web app"] },
  { slug: "phone", title: "Your phone, over Tailscale", group: "Use Klyro", order: 120, headings: ["Your phone, over Tailscale"] },
  { slug: "mcp", title: "Connect an MCP client", group: "Use Klyro", order: 130, headings: ["Connect an MCP client"], nested: true },
  { slug: "configuration", title: "Configuration", group: "Use Klyro", order: 140, headings: ["Configuration"] },
  { slug: "update", title: "Update Klyro", group: "Use Klyro", order: 150, headings: ["Update"] },
  { slug: "providers", title: "Providers", group: "AI, tracker and code host", order: 210, headings: ["Providers"] },
  { slug: "safety", title: "Safety", group: "Security", order: 310, headings: ["Safety"] },
  { slug: "contributing", title: "Build and contribute", group: "Contribute", order: 410, headings: ["Build and contribute"] },
];
/** README sections that need no page: the index itself, the pitch, and what the footer links to. */
export const README_SKIPPED = ["Contents", "Why Klyro", "Documentation", "Acknowledgements", "License"];

/** Files with a place of their own; any other file in docs/ goes under "More" by itself. */
export const FILE_PAGES = {
  "docs/runtimes/claude-code.md": { title: "Claude Code", group: "AI, tracker and code host", order: 220 },
  "docs/runtimes/codex.md": { title: "Codex CLI", group: "AI, tracker and code host", order: 230 },
  "docs/runtimes/local-pi.md": { title: "Local models", group: "AI, tracker and code host", order: 240 },
  "docs/security/threat-model.md": { title: "Threat model", group: "Security", order: 320 },
  "docs/security/evidence.md": { title: "Security evidence", group: "Security", order: 330 },
  "docs/security/crypto-policy.md": { title: "Cryptography policy", group: "Security", order: 340 },
  "docs/security/ci-audit.md": { title: "CI audit", group: "Security", order: 350 },
  "SECURITY.md": { slug: "report-a-vulnerability", title: "Report a vulnerability", group: "Security", order: 360 },
  "docs/runtimes.md": { slug: "add-a-runtime", title: "Add an AI runtime", group: "Contribute", order: 420 },
  "docs/providers.md": { slug: "add-a-provider", title: "Add a tracker or code host", group: "Contribute", order: 430 },
};
/** Written for people who change Klyro's web app; it stays in the repository. */
export const EXCLUDED_DOCS = ["docs/design.md"];
