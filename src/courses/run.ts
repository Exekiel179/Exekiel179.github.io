import type { Test } from "./types";
export type Result = { name: string; ok: boolean; message: string };

/** 在 Worker 和 Node 测试里共用：跑学员的代码，再逐条检查 */
export function runTests(helpers: string, code: string, fn: string, tests: Test[]): { error?: string; results: Result[] } {
  let target: unknown;
  try {
    target = new Function(`"use strict";\n${helpers}\n${code}\nreturn typeof ${fn} === "function" ? ${fn} : null;`)();
  } catch (e) {
    return { error: `代码还跑不起来：${text(e)}`, results: [] };
  }
  if (!target) return { error: `没有找到函数 ${fn}，函数名不要改`, results: [] };
  const ok = (pass: unknown, message: string) => { if (!pass) throw new Failed(message); };
  return {
    results: tests.map((t) => {
      try {
        new Function(fn, "ok", `"use strict";\n${t.code}`)(target, ok);
        return { name: t.name, ok: true, message: "" };
      } catch (e) {
        return { name: t.name, ok: false, message: e instanceof Failed ? e.message : `运行时出错：${text(e)}` };
      }
    }),
  };
}
class Failed extends Error {}
const text = (e: unknown) => (e instanceof Error ? e.message : String(e));
