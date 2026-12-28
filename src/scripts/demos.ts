// 文章里的互动图：<figure data-demo="名字">
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", text = "") => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text) n.textContent = text;
  return n;
};

function bowl(root: HTMLElement) {
  const START = 12, END = 23, MOVED = 15;
  const pos = (h: number) => ((h - START) / (END - START)) * 100;
  const slider = (label: string, value: number, min: number) => {
    const wrap = el("label"), name = el("span", "", label), input = el("input"), out = el("output");
    input.type = "range"; input.min = String(min); input.max = "22"; input.step = "1"; input.value = String(value);
    wrap.append(name, input, out);
    return { wrap, input, out };
  };
  const track = (label: string) => {
    const row = el("div", "track"), name = el("span", "", label), bar = el("div", "bar"), a = el("i", "", "客厅"), b = el("i", "new", "厨房");
    bar.append(a, b); row.append(name, bar);
    return { row, bar, cut(h: number) { a.style.width = `${pos(h)}%`; b.style.width = `${100 - pos(h)}%`; } };
  };
  const real = track("碗在哪"), book = track("本子上写着"), tracks = el("div", "tracks");
  const now = [el("em"), el("em")];
  real.bar.append(now[0]); book.bar.append(now[1]);
  tracks.append(real.row, book.row);
  const cat = slider("年糕去吃饭", 18, 13), rec = slider("记到本子上", 20, MOVED);
  const result = el("p", "result"); result.setAttribute("aria-live", "polite");
  const controls = el("div", "controls"); controls.append(cat.wrap, rec.wrap);
  root.append(tracks, controls, result);

  const draw = () => {
    const c = Number(cat.input.value), r = Number(rec.input.value);
    cat.out.textContent = `${c}:00`; rec.out.textContent = `${r}:00`;
    cat.input.setAttribute("aria-valuetext", `${c}点`); rec.input.setAttribute("aria-valuetext", `${r}点`);
    real.cut(MOVED); book.cut(r);
    now.forEach((n) => (n.style.left = `${pos(c)}%`));
    const at = c >= MOVED ? "厨房" : "客厅", says = c >= r ? "厨房" : "客厅";
    root.classList.toggle("miss", at !== says);
    result.textContent = at === says
      ? `${c} 点，本子写着${says}，碗也在${at}。年糕吃上了。`
      : `${c} 点，本子写着${says}，碗已经在${at}。年糕扑了个空，但本子 ${r} 点才改，赖不着它。`;
  };
  [cat.input, rec.input].forEach((i) => i.addEventListener("input", draw));
  draw();
}

function folder(root: HTMLElement) {
  const encode = (p: string) => p.replace(/[^a-zA-Z0-9]/g, "-");
  const rows = ["/Users/me/Claude/稿件", "/Users/me/Claude/测试"].map((value, i) => {
    const row = el("label", "path"), input = el("input"), out = el("code");
    input.type = "text"; input.value = value; input.spellcheck = false;
    input.setAttribute("aria-label", `第 ${i + 1} 个项目路径`);
    row.append(input, out); root.append(row);
    return { input, out };
  });
  const result = el("p", "result"); result.setAttribute("aria-live", "polite"); root.append(result);
  const draw = () => {
    const paths = rows.map((r) => r.input.value), names = paths.map(encode);
    rows.forEach((r, i) => (r.out.textContent = names[i] || " "));
    const clash = paths[0] !== paths[1] && names[0] === names[1];
    root.classList.toggle("miss", clash);
    result.textContent = paths.some((p) => !p) ? "两个路径都要填。" : paths[0] === paths[1] ? "这是同一个文件夹。" : clash ? "撞上了，两个项目会共用一份记忆。" : "没撞，各记各的。";
  };
  rows.forEach((r) => r.input.addEventListener("input", draw));
  draw();
}

const demos: Record<string, (root: HTMLElement) => void> = { bowl, folder };
document.querySelectorAll<HTMLElement>("[data-demo]").forEach((n) => demos[n.dataset.demo!]?.(n));

export {};
