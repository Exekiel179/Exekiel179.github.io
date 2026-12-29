import { COURSES, courseUrl } from "../courses";
import { getPosts, plainText, postUrl } from "../lib/posts";
export async function GET() {
  const posts = await getPosts();
  const courses = COURSES.map((c) => ({ title: c.title, url: courseUrl(c), tags: ["课程"], summary: c.summary, text: c.intro.join(" ") + " " + c.steps.map((s) => `${s.title}：${s.goal}`).join(" ") }));
  return Response.json([...courses, ...posts.map((p) => ({ title: p.data.title, url: postUrl(p), tags: p.data.tags, summary: p.data.summary, text: plainText(p.body ?? "") }))]);
}
