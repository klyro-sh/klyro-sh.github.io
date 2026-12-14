// @ts-check
import { defineConfig } from "astro/config";

// Served from the custom domain klyro.sh (see public/CNAME), at the root, so
// `base` stays at "/". `site` is the canonical URL of every page.
export default defineConfig({
  site: "https://klyro.sh",
});
