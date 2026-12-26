// @ts-check
import { defineConfig } from "astro/config";
import site from "./src/integrations/site.ts";

export default defineConfig({
  site: "https://klyro.sh",
  trailingSlash: "always",
  integrations: [site()],
  markdown: { shikiConfig: { theme: "github-dark" } },
});
