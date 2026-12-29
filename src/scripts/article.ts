const prose = document.querySelector<HTMLElement>(".prose")!;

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

// 目录跟着阅读位置走
const toc = new Map([...document.querySelectorAll<HTMLAnchorElement>(".toc a")].map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
const heads = [...prose.querySelectorAll<HTMLElement>("h2[id]")].filter((h) => toc.has(h.id));
function paint() {
  const now = heads.filter((h) => h.getBoundingClientRect().top < innerHeight * 0.35).at(-1);
  toc.forEach((a, id) => (id === now?.id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
}
let queued = false;
addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; paint(); }); } }, { passive: true });
paint();

export {};
