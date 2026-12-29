// 每一关：参考答案必须全部通过，起始代码必须还没做完，提到的函数都要在成品里。运行：npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { runTests } from "../src/courses/run.ts";
import { stroop } from "../src/courses/stroop.ts";

for (const course of [stroop])
  for (const step of course.steps)
    for (const o of step.options)
      test(`${course.title} / ${step.title} / ${o.label}`, () => {
        for (let i = 0; i < 20; i++) {
          const done = runTests(course.helpers, o.solution, step.fn, o.tests);
          assert.equal(done.error, undefined);
          assert.deepEqual(done.results.filter((r) => !r.ok), []);
        }
        const start = runTests(course.helpers, o.starter, step.fn, o.tests);
        assert.equal(start.error, undefined, "起始代码要能运行");
        assert.ok(start.results.some((r) => !r.ok), "起始代码不应该直接通过");
        for (const q of step.quiz) assert.ok(q.options[q.answer] && q.why);
      });

test("两种选择的测试互相区分得开", () => {
  for (const step of stroop.steps) {
    const [a, b] = step.options;
    const crossed = [runTests(stroop.helpers, a.solution, step.fn, b.tests), runTests(stroop.helpers, b.solution, step.fn, a.tests)];
    assert.ok(crossed.some((r) => r.results.some((x) => !x.ok)), step.title);
  }
});

test("代码写坏时给出说明", () => {
  assert.match(runTests("", "function f( {", "f", []).error!, /跑不起来/);
  assert.match(runTests("", "const g = 1", "f", []).error!, /没有找到函数/);
});
