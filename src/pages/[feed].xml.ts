// 填写 SITE.url 后才会生成 rss.xml 和 sitemap.xml
import type { APIContext } from "astro";
import { getPosts, isoDate, postUrl, tagUrl } from "../lib/posts";
import { COURSES, courseUrl } from "../courses";
import { SITE } from "../site";

export const getStaticPaths = () => (SITE.url ? [{ params: { feed: "rss" } }, { params: { feed: "sitemap" } }] : []);
const x = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const abs = (path: string) => x(new URL(path, SITE.url).href);

export async function GET({ params }: APIContext) {
  const posts = await getPosts();
  const head = '<?xml version="1.0" encoding="UTF-8"?>';
  const body = params.feed === "rss"
    ? `<rss version="2.0"><channel><title>${x(SITE.name)}</title><link>${abs("/")}</link><description>${x(SITE.intro)}</description><language>zh-CN</language>${posts.map((p) => `<item><title>${x(p.data.title)}</title><link>${abs(postUrl(p))}</link><guid>${abs(postUrl(p))}</guid><pubDate>${p.data.date.toUTCString()}</pubDate><description>${x(p.data.summary)}</description></item>`).join("")}</channel></rss>`
    : `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${["/", "/projects/", "/courses/", ...COURSES.map(courseUrl), ...new Set(posts.flatMap((p) => p.data.tags.map(tagUrl)))].map((u) => `<url><loc>${abs(u)}</loc></url>`).join("")}${posts.map((p) => `<url><loc>${abs(postUrl(p))}</loc><lastmod>${isoDate(p.data.updated ?? p.data.date)}</lastmod></url>`).join("")}</urlset>`;
  return new Response(head + body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
