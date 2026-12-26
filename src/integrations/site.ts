import type { AstroIntegration } from "astro";
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

/** After the build: the search index in dist/pagefind/, and sitemap.xml. */
export default function site(): AstroIntegration {
  let origin = "";
  return {
    name: "klyro:site",
    hooks: {
      "astro:config:done": ({ config }) => { origin = config.site ?? ""; },
      "astro:build:done": async ({ dir, pages, logger }) => {
        const root = fileURLToPath(dir);
        const pagefind = await import("pagefind");
        const { index, errors } = await pagefind.createIndex({ forceLanguage: "en" });
        if (!index) throw new Error(`pagefind: ${errors.join("; ")}`);
        try {
          const added = await index.addDirectory({ path: root });
          const written = await index.writeFiles({ outputPath: `${root}pagefind` });
          const problems = [...added.errors, ...written.errors];
          if (problems.length > 0) throw new Error(`pagefind: ${problems.join("; ")}`);
          logger.info(`search covers ${added.page_count} pages`);
        } finally {
          await pagefind.close();
        }
        const urls = pages.filter((p) => !p.pathname.startsWith("404")).map((p) => `<url><loc>${new URL(p.pathname, origin).href}</loc></url>`);
        await writeFile(`${root}sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`);
      },
    },
  };
}
