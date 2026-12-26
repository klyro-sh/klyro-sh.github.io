import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Written by scripts/sync.mjs from Klyro's repository; never by hand.
const docs = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/generated/docs" }),
  schema: z.object({ title: z.string(), group: z.string(), order: z.number(), source: z.string() }),
});
export const collections = { docs };
