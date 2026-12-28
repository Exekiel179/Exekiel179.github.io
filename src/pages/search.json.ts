import { getPosts, plainText, postUrl } from "../lib/posts";
export async function GET() {
  const posts = await getPosts();
  return Response.json(posts.map((p) => ({ title: p.data.title, url: postUrl(p), tags: p.data.tags, summary: p.data.summary, text: plainText(p.body ?? "") })));
}
