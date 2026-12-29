export type Test = { name: string; code: string };
export type Option = {
  label: string;
  /** 选了以后导师怎么回应：好处和代价都要说 */
  reply: string;
  plan: string[];
  starter: string;
  solution: string;
  hints: string[];
  tests: Test[];
};
export type Quiz = { q: string; options: string[]; answer: number; why: string };
export type Step = {
  id: string;
  title: string;
  goal: string;
  /** 要写的函数名，测试时从学员代码里取出来 */
  fn: string;
  /** 先讲再练，可以写 HTML */
  learn: string;
  question: string;
  options: Option[];
  quiz: Quiz[];
};
export type Course = {
  id: string;
  title: string;
  summary: string;
  audience: string;
  time: string;
  intro: string[];
  /** 每一关都能直接用的小工具 */
  helpers: string;
  steps: Step[];
  /** 用学员写好的代码拼出成品网页 */
  build: (code: string) => string;
  ending: string;
};
