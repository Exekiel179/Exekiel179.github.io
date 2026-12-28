const prose = document.querySelector<HTMLElement>(".prose")!;
const map = document.querySelector<HTMLElement>(".map .shape")!;

// 代码块：语言名和复制按钮
prose.querySelectorAll<HTMLElement>("pre").forEach((pre) => {
  const box = document.createElement("div"), bar = document.createElement("div"), lang = document.createElement("span"), copy = document.createElement("button");
  box.className = "code"; bar.className = "code-bar"; copy.type = "button";
  lang.textContent = pre.dataset.language === "plaintext" ? "" : pre.dataset.language ?? "";
  copy.textContent = "复制";
  copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(pre.innerText); copy.textContent = "已复制"; }
    catch { copy.textContent = "复制失败，请手动选择"; }
    setTimeout(() => (copy.textContent = "复制"), 1800);
  });
  pre.replaceWith(box); bar.append(lang, copy); box.append(bar, pre);
});

if (document.querySelector("[data-demo]")) import("./demos");

// 用页面上的真实高度重画结构图，并随阅读填色
const blocks = [...prose.children] as HTMLElement[];
const bars = blocks.map((el) => {
  const bar = document.createElement("i");
  bar.className = /^H\d$/.test(el.tagName) ? "head" : el.classList.contains("code") ? "code" : "text";
  return bar;
});
map.replaceChildren(...bars);

const toc = new Map([...document.querySelectorAll<HTMLAnchorElement>(".toc a")].map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
const heads = [...prose.querySelectorAll<HTMLElement>("h2[id],h3[id]")].filter((h) => toc.has(h.id));

function measure() {
  blocks.forEach((el, i) => (bars[i].style.flexGrow = String(el.offsetHeight)));
  paint();
}
function paint() {
  const line = innerHeight * 0.6;
  const end = scrollY + innerHeight >= root.scrollHeight - 4;
  blocks.forEach((el, i) => bars[i].classList.toggle("read", end || el.getBoundingClientRect().top < line));
  const now = heads.filter((h) => h.getBoundingClientRect().top < innerHeight * 0.35).at(-1);
  toc.forEach((a, id) => (id === now?.id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
}
const root = document.documentElement;
let queued = false;
addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; paint(); }); } }, { passive: true });
new ResizeObserver(measure).observe(prose);

map.addEventListener("click", (e) => {
  const r = map.getBoundingClientRect(), p = prose.getBoundingClientRect();
  scrollTo({ top: scrollY + p.top + ((e.clientX - r.left) / r.width) * p.height - innerHeight * 0.3, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
});

export {};
