import { COURSES } from "../courses";
import type { Option } from "../courses/types";
import type { runTests } from "../courses/run";

type Report = ReturnType<typeof runTests>;
type Saved = { choice?: number; code: Record<number, string>; done?: string; quiz: Record<number, number> };

const root = document.querySelector<HTMLElement>("[data-course]")!;
const course = COURSES.find((c) => c.id === root.dataset.course)!;
const KEY = `course:${course.id}`;
let state: Record<string, Saved> = {};
try { state = JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {}; } catch {}
for (const s of course.steps) state[s.id] = { ...state[s.id], code: state[s.id]?.code ?? {}, quiz: state[s.id]?.quiz ?? {} };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> = {}, ...kids: (Node | string)[]) => {
  const n = document.createElement(tag);
  Object.assign(n, props);
  n.append(...kids);
  return n;
};
const button = (text: string, onclick: () => void, className = "plain") => el("button", { type: "button", className, textContent: text, onclick });

/** 在 Worker 里跑，写出死循环也不会卡住页面 */
function check(o: Option, fn: string, code: string): Promise<Report> {
  return new Promise((done) => {
    const w = new Worker(new URL("./course-worker.ts", import.meta.url), { type: "module" });
    let timer = 0;
    const end = (r: Report) => { clearTimeout(timer); w.terminate(); done(r); };
    timer = window.setTimeout(() => end({ error: "测试程序没有加载出来，检查一下网络再试", results: [] }), 20000);
    w.onerror = () => end({ error: "测试程序出错了，刷新页面再试一次", results: [] });
    w.onmessage = (e) => {
      if (e.data !== "ready") return end(e.data);
      clearTimeout(timer);
      timer = window.setTimeout(() => end({ error: "跑了 3 秒还没结束，看看循环是不是停不下来", results: [] }), 3000);
      w.postMessage({ helpers: course.helpers, code, fn, tests: o.tests });
    };
  });
}

async function editor(parent: HTMLElement, doc: string, onChange: (s: string) => void) {
  const [{ basicSetup, EditorView }, { javascript }, { syntaxHighlighting, HighlightStyle }, { tags: t }] = await Promise.all([
    import("codemirror"), import("@codemirror/lang-javascript"), import("@codemirror/language"), import("@lezer/highlight"),
  ]);
  const colors = HighlightStyle.define([
    { tag: [t.keyword, t.operatorKeyword, t.controlKeyword], color: "var(--accent)" },
    { tag: [t.string, t.number, t.bool, t.null], color: "var(--literal)" },
    { tag: t.comment, color: "var(--soft)" },
  ]);
  const view = new EditorView({
    doc, parent,
    extensions: [basicSetup, javascript(), syntaxHighlighting(colors), EditorView.lineWrapping, EditorView.contentAttributes.of({ "aria-label": "代码" }),
      EditorView.updateListener.of((u) => { if (u.docChanged) onChange(u.state.doc.toString()); })],
  });
  return (s: string) => view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: s } });
}

// 每一关的代码各自包一层，变量重名也不会打架
const wrap = (parts: string[]) => course.build([course.helpers, ...parts.map((code, i) => `const ${course.steps[i].fn} = (() => {\n${code}\nreturn ${course.steps[i].fn};\n})();`)].join("\n"));
const play = document.querySelector<HTMLDialogElement>("#play")!;
function open(html: string) {
  play.querySelector("iframe")?.remove();
  const frame = el("iframe", { title: course.title, srcdoc: html });
  frame.setAttribute("sandbox", "allow-scripts");
  play.append(frame);
  play.showModal();
  frame.addEventListener("load", () => frame.focus());
}
play.querySelector("button")!.onclick = () => play.close();
play.addEventListener("close", () => play.querySelector("iframe")?.remove());
document.querySelector<HTMLElement>("#demo")!.onclick = () => open(wrap(course.steps.map((s) => s.options[0].solution)));

function draw(i: number) {
  const step = course.steps[i], mine = state[step.id];
  const body = document.querySelector(`#${step.id} .body`)!;
  if (i > 0 && !state[course.steps[i - 1].id].done) {
    body.replaceChildren(el("p", { className: "locked", textContent: "上一关通过以后，这里就会打开。" }));
    return;
  }
  const learn = el("div", { innerHTML: step.learn });
  const work = el("div"), choices = el("div", { className: "choices" });
  const paint = () => [...choices.children].forEach((b, n) => b.setAttribute("aria-pressed", String(n === mine.choice)));
  step.options.forEach((o, n) => choices.append(button(o.label, () => { mine.choice = n; save(); paint(); practice(i, work); }, "choice")));
  paint();
  body.replaceChildren(learn, el("h3", { textContent: "先做个决定" }), el("p", { textContent: step.question }), choices, work);
  if (mine.choice !== undefined) practice(i, work);
}

function practice(i: number, work: HTMLElement) {
  const step = course.steps[i], mine = state[step.id], n = mine.choice!, o = step.options[n];
  const box = el("div", { className: "editor" }), out = el("div", { className: "report" }), hints = el("ol", { className: "hints" });
  out.setAttribute("role", "status");
  const code = () => mine.code[n] ?? o.starter;
  let last: Report | null = null, set = (_: string) => {};
  let shown = 0;

  const run = button("运行测试", async () => {
    run.disabled = true; run.textContent = "正在运行";
    const tried = code();
    const r = (last = await check(o, step.fn, tried));
    run.disabled = false; run.textContent = "运行测试";
    const pass = !r.error && r.results.every((x) => x.ok);
    out.replaceChildren(...(r.error ? [el("p", { className: "bad", textContent: r.error })] : [
      el("ul", {}, ...r.results.map((x) => el("li", { className: x.ok ? "good" : "bad" }, el("b", { textContent: x.ok ? "通过" : "没过" }), el("span", {}, x.name, ...(x.message ? [el("small", { textContent: x.message })] : []))))),
      ...(pass ? [el("p", { textContent: "全部通过，这一关成了。" })] : []),
    ]));
    if (pass) finish(tried);
  }, "solid");

  const finish = (passed: string) => {
    const fresh = !mine.done;
    mine.done = passed; save();
    quiz(i, after);
    if (fresh && i + 1 < course.steps.length) draw(i + 1);
    ending(); marks();
  };
  const hint = button("给点提示", () => {
    if (shown < o.hints.length) hints.append(el("li", { textContent: o.hints[shown++] }));
    if (shown === o.hints.length) hint.disabled = true;
  });
  const answer = button("看参考答案", () => {
    const pre = el("pre", {}, el("code", { textContent: o.solution }));
    answer.replaceWith(); hints.after(el("div", { className: "answer" }, pre, button("用它替换我的代码", () => { set(o.solution); })));
  });
  const reset = button("重新开始", () => { if (confirm("这一关写的代码会恢复成最初的样子，确定吗？")) set(o.starter); });
  const ask = button("复制去问 AI", async () => {
    const report = !last ? "还没有运行测试。" : last.error ?? last.results.map((x) => `- ${x.ok ? "通过" : "没过"}：${x.name}${x.message ? `（${x.message}）` : ""}`).join("\n");
    const prompt = `我在学 JavaScript，正在做“${course.title}”这门课的第 ${i + 1} 关“${step.title}”。\n目标：${step.goal}\n我选的做法：${o.label}\n计划：\n${o.plan.map((p, k) => `${k + 1}. ${p}`).join("\n")}\n\n可以直接用的小工具：\n${course.helpers}\n\n我的代码：\n${code()}\n\n测试结果：\n${report}\n\n请像老师一样，指出我卡在哪里，给我一个小提示。先不要直接给完整答案。`;
    try { await navigator.clipboard.writeText(prompt); ask.textContent = "已复制，去粘贴给 AI"; } catch { ask.textContent = "复制失败"; }
    setTimeout(() => (ask.textContent = "复制去问 AI"), 2400);
  });

  const after = el("div");
  work.replaceChildren(
    el("p", { className: "reply", textContent: o.reply }),
    el("h3", { textContent: "照着这个计划写" }), el("ol", {}, ...o.plan.map((p) => el("li", { textContent: p }))),
    el("h3", { textContent: "写代码" }), box,
    el("div", { className: "actions" }, run, hint, answer, ask, reset), hints, out, after,
  );
  editor(box, code(), (s) => { mine.code[n] = s; save(); }).then((f) => (set = f)).catch(() => {
    const area = el("textarea", { value: code(), spellcheck: false, rows: 16, oninput: () => { mine.code[n] = area.value; save(); } });
    area.setAttribute("aria-label", "代码");
    box.append(area); set = (s) => { area.value = s; mine.code[n] = s; save(); };
  });
  if (mine.done) quiz(i, after);
}

function quiz(i: number, at: HTMLElement) {
  const step = course.steps[i], mine = state[step.id];
  at.replaceChildren(el("h3", { textContent: "想一想" }), ...step.quiz.map((q, k) => {
    const why = el("p", { className: "why" }), group = el("fieldset", {}, el("legend", { textContent: q.q }));
    why.setAttribute("role", "status");
    const tell = (a: number) => { why.textContent = (a === q.answer ? "对。" : "不太对，再想想。") + (a === q.answer ? q.why : ""); };
    q.options.forEach((text, a) => {
      const input = el("input", { type: "radio", name: `${step.id}-${k}`, checked: mine.quiz[k] === a, onchange: () => { mine.quiz[k] = a; save(); tell(a); } });
      group.append(el("label", {}, input, text));
    });
    if (mine.quiz[k] !== undefined) tell(mine.quiz[k]);
    group.append(why);
    return group;
  }), ...(i + 1 < course.steps.length ? [el("p", {}, el("a", { href: `#${course.steps[i + 1].id}`, textContent: `去下一关：${course.steps[i + 1].title}` }))] : [el("p", {}, el("a", { href: "#finish", textContent: "去看成品" }))]));
}

function ending() {
  const codes = course.steps.map((s) => state[s.id].done);
  if (codes.some((c) => !c)) return;
  const html = () => wrap(course.steps.map((s) => state[s.id].done!));
  document.querySelector("#finish .body")!.replaceChildren(
    el("p", { textContent: course.ending }),
    el("div", { className: "actions" }, button("玩一玩", () => open(html()), "solid"), button("下载这个网页", () => {
      const url = URL.createObjectURL(new Blob([html()], { type: "text/html" }));
      el("a", { href: url, download: `${course.id}.html` }).click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    })),
    el("p", { className: "reply", textContent: "下载下来是一个单独的文件，双击就能打开，也可以发给朋友玩。想改题数，用编辑器打开它，找到 N = 16。" }),
  );
}

const marks = () => course.steps.forEach((s) => root.querySelector(`.toc a[href="#${s.id}"]`)!.classList.toggle("done", !!state[s.id].done));

course.steps.forEach((_, i) => draw(i));
ending(); marks();
