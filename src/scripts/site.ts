// 深浅色
const root = document.documentElement;
document.querySelector("#theme")!.addEventListener("click", () => {
  const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme:dark)").matches;
  root.dataset.theme = dark ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch {}
});

// 搜索
type Doc = { title: string; url: string; tags: string[]; summary: string; text: string };
const dialog = document.querySelector<HTMLDialogElement>("#search")!;
const input = dialog.querySelector("input")!;
const note = dialog.querySelector("p")!;
const list = dialog.querySelector("ul")!;
let docs: Promise<Doc[]> | null = null;

const load = () => (docs ??= fetch("/search.json").then((r) => { if (!r.ok) throw Error(); return r.json(); }).catch((e) => { docs = null; throw e; }));

function open() {
  if (dialog.open) return;
  dialog.showModal();
  input.select();
  search();
}

function marked(text: string, terms: string[]) {
  const span = document.createElement("span");
  const low = text.toLowerCase();
  for (let i = 0; i < text.length; ) {
    let at = -1, len = 0;
    for (const t of terms) {
      const k = low.indexOf(t, i);
      if (k >= 0 && (at < 0 || k < at)) { at = k; len = t.length; }
    }
    if (at < 0) { span.append(text.slice(i)); break; }
    const m = document.createElement("mark");
    m.textContent = text.slice(at, at + len);
    span.append(text.slice(i, at), m);
    i = at + len;
  }
  return span;
}

async function search() {
  const query = input.value;
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) { list.replaceChildren(); note.textContent = "可以用空格分开多个词"; load().catch(() => {}); return; }
  let all: Doc[];
  try { all = await load(); } catch { list.replaceChildren(); note.textContent = "搜索数据没有加载成功，请稍后再试"; return; }
  if (query !== input.value) return;
  const hits = all.map((d) => {
    let score = 0;
    for (const t of terms) {
      const s = (d.title.toLowerCase().includes(t) ? 8 : 0) + (d.tags.join(" ").toLowerCase().includes(t) ? 4 : 0) + (d.summary.toLowerCase().includes(t) ? 2 : 0) + (d.text.toLowerCase().includes(t) ? 1 : 0);
      if (!s) return null;
      score += s;
    }
    return { d, score };
  }).filter((h) => h !== null).sort((a, b) => b.score - a.score);
  note.textContent = hits.length ? `找到 ${hits.length} 篇` : "没有找到，换个词试试";
  list.replaceChildren(...hits.map(({ d }) => {
    const li = document.createElement("li"), a = document.createElement("a"), h = document.createElement("strong"), p = document.createElement("p");
    a.href = d.url;
    h.append(marked(d.title, terms));
    const at = Math.min(...terms.map((t) => d.text.toLowerCase().indexOf(t)).filter((i) => i >= 0));
    const from = Number.isFinite(at) ? Math.max(0, at - 24) : -1;
    p.append(marked(from < 0 ? d.summary : (from ? "…" : "") + d.text.slice(from, from + 110) + "…", terms));
    a.append(h, p); li.append(a);
    return li;
  }));
}

document.querySelector("#open-search")!.addEventListener("click", open);
input.addEventListener("input", search);
dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
document.addEventListener("keydown", (e) => {
  const typing = (e.target as HTMLElement).closest?.("input,textarea,select,[contenteditable]");
  if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey)) { e.preventDefault(); open(); }
});
dialog.addEventListener("keydown", (e) => {
  if (e.isComposing || !["ArrowDown", "ArrowUp", "Enter"].includes(e.key)) return;
  const links = [...list.querySelectorAll("a")];
  const at = links.indexOf(document.activeElement as HTMLAnchorElement);
  if (e.key === "Enter") { if (at < 0 && links[0]) { e.preventDefault(); links[0].click(); } return; }
  e.preventDefault();
  const next = e.key === "ArrowDown" ? at + 1 : at - 1;
  if (next < 0) input.focus(); else links[Math.min(next, links.length - 1)]?.focus();
});

export {};
