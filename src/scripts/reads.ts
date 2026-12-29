// 阅读人数：同一个浏览器读同一页只算一次。计数存在 vercount.one，只在正式网址上工作
const API = "https://events.vercount.one/api/v2/log";
const box = document.querySelector<HTMLElement>("[data-reads]");
const site = document.querySelector<HTMLElement>("[data-visitors]");

async function count() {
  if (location.hostname !== document.body.dataset.host) return;
  const url = location.origin + location.pathname;
  let known = false, been = false;
  try { known = localStorage.getItem("read:" + location.pathname) === "1"; been = localStorage.getItem("been") === "1"; } catch { return; }
  const res = known
    ? await fetch(`${API}?url=${encodeURIComponent(url)}`)
    : await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url, isNewUv: !been }) });
  const { status, data } = await res.json();
  if (!res.ok || status !== "success") return;
  try { localStorage.setItem("read:" + location.pathname, "1"); localStorage.setItem("been", "1"); } catch {}
  if (box && data.page_pv > 0) { box.textContent = `${data.page_pv} 人读过`; box.hidden = false; }
  if (site && data.site_uv > 0) { site.textContent = `${data.site_uv} 人来过`; site.hidden = false; }
}
count().catch(() => {}); // 计数服务打不开时不显示，不影响阅读

export {};
