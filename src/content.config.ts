import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

export const collections = {
  posts: defineCollection({
    loader: glob({ pattern: "*.md", base: "./src/content/posts" }),
    schema: z.object({
      title: z.string(),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      tags: z.array(z.string()).min(1),
      summary: z.string(),
      series: z.string().optional(),
      order: z.number().default(0), // 系列里的第几篇；不写就按文件名排序
      draft: z.boolean().default(false),
    }),
  }),
};
