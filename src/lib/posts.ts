import { getCollection, type CollectionEntry } from "astro:content";
import { TAG_SLUGS } from "../site";
import { shapeOf } from "./shape";

export type Post = CollectionEntry<"posts">;

/** 系列里的先后 */
export const byOrder = (a: Post, b: Post) => a.data.order - b.data.order || a.id.localeCompare(b.id);
export const inSeries = (name: string, all: Post[]) => all.filter((p) => p.data.series === name).sort(byOrder);

export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection("posts", (p) => import.meta.env.DEV || !p.data.draft);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || byOrder(a, b));
}

export const isoDate = (d: Date) => d.toISOString().slice(0, 10);
export const tagSlug = (t: string) => TAG_SLUGS[t] ?? t.toLowerCase().replace(/\s+/g, "-");
export const tagUrl = (t: string) => `/tags/${tagSlug(t)}/`;
export const postUrl = (p: Post) => `/posts/${p.id}/`;

/** 中文约每分钟 400 字，代码按每行 3 秒估算 */
export function minutes(p: Post) {
  const s = shapeOf(p.body ?? "");
  const chars = s.filter((b) => b.kind !== "code").reduce((n, b) => n + b.chars, 0);
  const lines = s.filter((b) => b.kind === "code").reduce((n, b) => n + b.lines, 0);
  return Math.max(1, Math.round(chars / 400 + lines / 20));
}

export function related(post: Post, all: Post[], n = 2) {
  const shared = (p: Post) => p.data.tags.filter((t) => post.data.tags.includes(t)).length;
  return all.filter((p) => p.id !== post.id).sort((a, b) => shared(b) - shared(a)).slice(0, n);
}

/** 系列文章给出上一篇和下一篇，其他文章按标签推荐 */
export function next(post: Post, all: Post[]) {
  if (!post.data.series) return related(post, all).map((p) => ({ post: p, label: "" }));
  const same = inSeries(post.data.series, all);
  const i = same.findIndex((p) => p.id === post.id);
  return [{ post: same[i - 1], label: "上一篇" }, { post: same[i + 1], label: "下一篇" }].filter((x) => x.post);
}

export function plainText(md: string) {
  return md.replace(/^<figure[\s\S]*?^<\/figure>$/gm, "").replace(/^```.*$/gm, "").replace(/<\/?(?:strong|em|br)>/g, " ").replace(/^\|[\s|:-]+\|$/gm, "").replace(/\\([*_<\[\]`|~])/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/^#+\s*/gm, "").replace(/[*`]/g, "").replace(/\s+/g, " ").trim();
}
