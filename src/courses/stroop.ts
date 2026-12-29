import type { Course, Test } from "./types";

const COLORS = `const colors = ["红", "绿", "蓝", "黄"];\n`;
const trialShape: Test[] = [
  { name: "要几道题，就给几道题", code: `${COLORS}ok(Array.isArray(makeTrials(colors, 8)), "要返回一个数组，检查一下有没有写 return");\nfor (const n of [4, 16]) ok(makeTrials(colors, n).length === n, "要 " + n + " 道题，得到了 " + makeTrials(colors, n).length + " 道");` },
  { name: "每道题都有 word 和 color，而且是给定的颜色", code: `${COLORS}for (const t of makeTrials(colors, 40)) ok(t && colors.includes(t.word) && colors.includes(t.color), "有一道题是 " + JSON.stringify(t) + "，word 和 color 都要从 colors 里来");` },
];
const REC = `const trial = { word: "红", color: "蓝" };\n`;
const recordShape: Test[] = [
  { name: "记下题目和反应时", code: `${REC}const r = makeRecord(trial, "蓝", 1000, 1640);\nok(r && r.word === "红" && r.color === "蓝", "记录里要有原来的 word 和 color");\nok(r.rt === 640, "1000 出现、1640 按键，rt 应该是 640，得到了 " + r.rt);` },
  { name: "按颜色判断对错，不看字", code: `${REC}ok(makeRecord(trial, "蓝", 0, 500).correct === true, "“红”字是蓝色的，按“蓝”应该算对");\nok(makeRecord(trial, "红", 0, 500).correct === false, "“红”字是蓝色的，按“红”应该算错");` },
  { name: "标出字和颜色是否一致", code: `ok(makeRecord({ word: "红", color: "红" }, "红", 0, 500).same === true, "红色的“红”字，same 应该是 true");\nok(makeRecord({ word: "红", color: "蓝" }, "蓝", 0, 500).same === false, "蓝色的“红”字，same 应该是 false");` },
];
const MAKE = `const rec = (rt, correct = true) => ({ word: "红", color: "红", same: true, correct, rt });\n`;
const cleanShape: Test[] = [
  { name: "答错的不要", code: `${MAKE}const kept = cleanRecords([rec(600), rec(610, false), rec(620)]);\nok(Array.isArray(kept), "要返回一个数组");\nok(kept.length === 2 && kept.every((r) => r.correct), "3 条里有 1 条答错，应该剩 2 条，得到了 " + kept.length + " 条");` },
  { name: "漏答的不要", code: `${MAKE}ok(cleanRecords([rec(600), rec(null, false), rec(620)]).length === 2, "rt 是 null 的那条要去掉");` },
  { name: "原来的数据没有被改动", code: `${MAKE}const raw = [rec(600), rec(9000), rec(610, false)];\nconst before = JSON.stringify(raw);\ncleanRecords(raw);\nok(JSON.stringify(raw) === before, "原始数据变了。用 filter 会得到新数组，不会动原来的");` },
];
const EFF = `const rec = (same, rt) => ({ same, correct: true, rt });\n`;
const effectShape: Test[] = [
  { name: "effect 等于不一致减一致", code: `${EFF}const r = stroopEffect([rec(true, 500), rec(true, 600), rec(false, 700), rec(false, 800)]);\nok(r && r.same === 550, "一致条件应该是 550，得到了 " + (r && r.same));\nok(r.diff === 750, "不一致条件应该是 750，得到了 " + r.diff);\nok(r.effect === 200, "effect 应该是 200，得到了 " + r.effect);` },
  { name: "少了一种条件就返回 null", code: `${EFF}ok(stroopEffect([rec(true, 500)]) === null, "只有一致的数据，没法比较，应该返回 null");\nok(stroopEffect([]) === null, "没有数据，应该返回 null");` },
];

export const stroop: Course = {
  id: "stroop",
  title: "写一个 Stroop 小实验",
  summary: "蓝色的“红”字，你会按哪个键？从出题、计时到算出结果，一关一关把这个经典实验写成能玩的网页。",
  audience: "没写过代码也可以，对心理学实验好奇就行",
  time: "大约一个半小时",
  intro: [
    "屏幕上出现一个“红”字，但它是蓝色的。请你说出它的颜色，多半会卡一下。这就是 Stroop 效应。",
    "这门课带你把它做成一个能玩的网页。界面我已经搭好了，剩下四个关键的地方留给你：出题、记录、清理数据、算结果。每一关先做一个决定，再写十行左右的代码，测试通过就往下走。",
    "全程在这个页面里完成，不用装软件。写到哪里会存在你的浏览器里，下次打开接着写。",
  ],
  helpers: `// 从列表里随机挑一个
function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
// 返回打乱顺序的新列表
function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}`,
  steps: [
    {
      id: "trials",
      title: "出题",
      goal: "写一个函数，给它颜色和题数，它还给你一组题。",
      fn: "makeTrials",
      learn: `<p>一道题有两样东西：写的是什么字，用什么颜色显示。在 JavaScript 里，可以把它们放进一个<strong>对象</strong>：</p>
<pre><code>{ word: "红", color: "蓝" }   // 蓝色的“红”字</code></pre>
<p>很多道题排在一起，就是<strong>数组</strong>。先准备一个空数组，用 <code>for</code> 循环一道一道放进去：</p>
<pre><code>const list = [];
for (let i = 0; i &lt; 3; i++) {
  list.push("第" + i + "道");
}</code></pre>
<p>字和颜色相同，叫“一致”；不同，叫“不一致”。两种题都要有，才能比较。</p>
<p>有两个现成的小工具可以直接用：<code>pick(列表)</code> 随机挑一个，<code>shuffle(列表)</code> 返回打乱顺序的新列表。</p>`,
      question: "一致和不一致的题，各出多少？",
      options: [
        {
          label: "每道题抛一次硬币",
          reply: "写起来最简单，顺序也猜不到。代价是数量不固定：16 道题里，可能碰巧有 11 道一致。题目少的时候，两边的数据量会差很多。",
          plan: ["准备一个空数组", "循环 n 次，每次先随机挑一个颜色", "用 Math.random() < 0.5 抛硬币，正面就让字和颜色相同", "反面就从剩下的颜色里挑一个字", "返回数组"],
          starter: `function makeTrials(colors, n) {
  const trials = [];
  for (let i = 0; i < n; i++) {
    const color = pick(colors);
    // 这里抛硬币：一半的机会 word 和 color 相同，
    // 另一半从别的颜色里挑一个
    const word = color;
    trials.push({ word, color });
  }
  return trials;
}
`,
          solution: `function makeTrials(colors, n) {
  const trials = [];
  for (let i = 0; i < n; i++) {
    const color = pick(colors);
    const others = colors.filter((c) => c !== color);
    const word = Math.random() < 0.5 ? color : pick(others);
    trials.push({ word, color });
  }
  return trials;
}
`,
          hints: ["Math.random() 会给出 0 到 1 之间的小数，小于 0.5 的机会正好是一半。", "colors.filter((c) => c !== color) 能得到“除了 color 以外的颜色”。", "条件 ? 甲 : 乙，意思是条件成立就用甲，否则用乙。"],
          tests: [...trialShape, { name: "一致和不一致大约各占一半", code: `${COLORS}const list = makeTrials(colors, 4000);\nconst share = list.filter((t) => t.word === t.color).length / list.length;\nok(share > 0.44 && share < 0.56, "4000 道题里，一致的占了 " + Math.round(share * 100) + "%，应该在 50% 左右");` }],
        },
        {
          label: "先排好一半一半，再打乱",
          reply: "两种题一样多，比较起来更公平，很多实验都这么做。代价是多一步打乱，而且细心的人数着数着，能猜到最后几道是什么。",
          plan: ["准备一个空数组", "循环 n 次，每次随机挑一个颜色", "前一半的题，让字和颜色相同", "后一半的题，从剩下的颜色里挑一个字", "用 shuffle 打乱以后再返回"],
          starter: `function makeTrials(colors, n) {
  const trials = [];
  for (let i = 0; i < n; i++) {
    const color = pick(colors);
    // 前一半（i < n / 2）word 和 color 相同，
    // 后一半从别的颜色里挑一个
    const word = color;
    trials.push({ word, color });
  }
  // 返回之前别忘了打乱
  return trials;
}
`,
          solution: `function makeTrials(colors, n) {
  const trials = [];
  for (let i = 0; i < n; i++) {
    const color = pick(colors);
    const others = colors.filter((c) => c !== color);
    const word = i < n / 2 ? color : pick(others);
    trials.push({ word, color });
  }
  return shuffle(trials);
}
`,
          hints: ["colors.filter((c) => c !== color) 能得到“除了 color 以外的颜色”。", "条件 ? 甲 : 乙，意思是条件成立就用甲，否则用乙。", "shuffle 不会改动原来的数组，要把它的结果返回：return shuffle(trials)。"],
          tests: [...trialShape, { name: "一致和不一致正好各一半", code: `${COLORS}for (let k = 0; k < 12; k++) {\n  const same = makeTrials(colors, 40).filter((t) => t.word === t.color).length;\n  ok(same === 20, "40 道题里应该有 20 道一致，得到了 " + same + " 道");\n}` }, { name: "顺序打乱了", code: `${COLORS}const first = makeTrials(colors, 60).slice(0, 30).filter((t) => t.word === t.color).length;\nok(first > 0 && first < 30, "一致的题全挤在一头，返回之前用 shuffle 打乱一下");` }],
        },
      ],
      quiz: [
        { q: "如果所有题的字和颜色都一致，会怎么样？", options: ["实验更准，因为大家都答得对", "没有东西可以比较，看不出 Stroop 效应", "程序会报错"], answer: 1, why: "Stroop 效应看的是两种条件的差。只有一种条件，就没有差可算。" },
        { q: "为什么要打乱顺序，不先做完一致的再做不一致的？", options: ["打乱以后程序跑得更快", "免得把越做越熟、越做越累的影响，算到字和颜色头上", "只是为了好玩"], answer: 1, why: "如果不一致的题总在后面，变慢可能只是因为累了。打乱以后，这种影响会摊到两边。" },
      ],
    },
    {
      id: "record",
      title: "记录",
      goal: "按下答案的那一刻，把这道题记成一条数据。",
      fn: "makeRecord",
      learn: `<p>计时其实就是做减法。题目出现时看一眼表，按键时再看一眼，两个时间一减，就是反应时，单位是毫秒：</p>
<pre><code>const rt = answeredAt - shownAt;</code></pre>
<p>判断对错要小心一点：问的是<strong>颜色</strong>，所以拿答案和 <code>trial.color</code> 比，不是和 <code>trial.word</code> 比。比较用三个等号，结果是 <code>true</code> 或 <code>false</code>：</p>
<pre><code>"蓝" === "蓝"   // true</code></pre>
<p>如果三秒都没有按，网页会把 <code>answer</code> 和 <code>answeredAt</code> 都传成 <code>null</code>，意思是“没有”。</p>`,
      question: "三秒没按，这道题怎么记？",
      options: [
        {
          label: "记成漏答，反应时空着",
          reply: "数据最完整，之后还能查一查谁漏得多、漏在哪种题上。代价是后面每一步都得记着：有些 rt 是空的，不能直接拿去算平均。",
          plan: ["先看 answeredAt 是不是 null", "是的话 rt 记成 null，不是就做减法", "用 answer 和 color 比较，得到 correct", "用 word 和 color 比较，得到 same", "把这些一起返回"],
          starter: `function makeRecord(trial, answer, shownAt, answeredAt) {
  return {
    word: trial.word,
    color: trial.color,
    same: false,     // 字和颜色一致吗？
    correct: false,  // 答对了吗？
    rt: 0,           // 反应时；没有按就是 null
  };
}
`,
          solution: `function makeRecord(trial, answer, shownAt, answeredAt) {
  return {
    word: trial.word,
    color: trial.color,
    same: trial.word === trial.color,
    correct: answer === trial.color,
    rt: answeredAt === null ? null : answeredAt - shownAt,
  };
}
`,
          hints: ["same 和 correct 都可以直接写成一个比较：trial.word === trial.color。", "没按的时候 answer 是 null，它和任何颜色都不相等，所以 correct 自然是 false。", "rt 可以写成：answeredAt === null ? null : 两个时间相减。"],
          tests: [...recordShape, { name: "没按就记成漏答", code: `${REC}const r = makeRecord(trial, null, 1000, null);\nok(r && r.rt === null, "没有按键，rt 应该是 null，得到了 " + (r && r.rt));\nok(r.correct === false, "没有按键，correct 应该是 false");` }],
        },
        {
          label: "这道题不记",
          reply: "后面算起来省心，拿到的每条数据都有反应时。代价是漏答就这么消失了，事后没法知道漏了几道。如果有人只在难的题上漏，结果会显得比实际好看。",
          plan: ["先看 answeredAt 是不是 null，是就直接 return null", "做减法得到 rt", "用 answer 和 color 比较，得到 correct", "用 word 和 color 比较，得到 same", "把这些一起返回"],
          starter: `function makeRecord(trial, answer, shownAt, answeredAt) {
  // 没有按键的话，在这里直接 return null

  return {
    word: trial.word,
    color: trial.color,
    same: false,     // 字和颜色一致吗？
    correct: false,  // 答对了吗？
    rt: 0,           // 反应时
  };
}
`,
          solution: `function makeRecord(trial, answer, shownAt, answeredAt) {
  if (answeredAt === null) return null;
  return {
    word: trial.word,
    color: trial.color,
    same: trial.word === trial.color,
    correct: answer === trial.color,
    rt: answeredAt - shownAt,
  };
}
`,
          hints: ["if (条件) return null; 会让函数到这里就结束，后面的不再执行。", "same 和 correct 都可以直接写成一个比较：trial.word === trial.color。", "rt 就是 answeredAt - shownAt，注意别减反了。"],
          tests: [...recordShape, { name: "没按就返回 null", code: `${REC}ok(makeRecord(trial, null, 1000, null) === null, "没有按键，应该返回 null");` }],
        },
      ],
      quiz: [
        { q: "屏幕上是绿色的“黄”字，按了“黄”，correct 是什么？", options: ["true", "false", "null"], answer: 1, why: "问的是颜色，正确答案是“绿”。按“黄”说明被字带跑了，这正是实验想抓住的那一下。" },
        { q: "在网页上测到的反应时，适合怎么用？", options: ["精确到每一毫秒，直接当真值", "比较同一个人在两种条件下的差别", "完全不能用"], answer: 1, why: "屏幕和键盘都会带来延迟。同一台设备上，两种条件的延迟差不多，相减以后能抵消一大部分，所以比较差别更可靠。" },
      ],
    },
    {
      id: "clean",
      title: "清理数据",
      goal: "把答错的、漏答的和离谱的反应时去掉，留下能用的。",
      fn: "cleanRecords",
      learn: `<p>有人会不小心提前按下，也有人做到一半去回了条消息。这样的反应时混进去，平均数就歪了。</p>
<p>数组的 <code>filter</code> 会逐条问一个问题，回答 <code>true</code> 的留下，组成一个新数组。原来的数据不会动：</p>
<pre><code>const big = [3, 8, 5].filter((x) =&gt; x &gt; 4);   // [8, 5]</code></pre>
<p>几个条件要同时满足，用 <code>&amp;&amp;</code> 连起来，读作“并且”。</p>
<p>有一件事比代码要紧：剔除的标准要在<strong>看到结果之前</strong>定好。看着结果改标准，想要什么结论都能改出来。</p>`,
      question: "什么样的反应时算离谱？",
      options: [
        {
          label: "固定界限：200 到 2000 毫秒",
          reply: "规则一句话就能说清，对每个人都一样，也能在实验前写进方案。代价是有点死板：反应本来就慢的人，可能被多删掉一些。",
          plan: ["对 records 用 filter", "答对的才留", "rt 不小于 200", "rt 不大于 2000", "返回留下来的数组"],
          starter: `function cleanRecords(records) {
  // r 是其中一条记录，里面有 r.correct 和 r.rt
  return records.filter((r) => true);
}
`,
          solution: `function cleanRecords(records) {
  return records.filter((r) => r.correct && r.rt >= 200 && r.rt <= 2000);
}
`,
          hints: ["把 true 换成真正的条件，先只写 r.correct 试试。", "“不小于”写作 >=，“不大于”写作 <=。", "三个条件用 && 连起来：r.correct && r.rt >= 200 && …"],
          tests: [...cleanShape, { name: "太快和太慢的不要，200 和 2000 要留", code: `${MAKE}const kept = cleanRecords([rec(120), rec(200), rec(700), rec(2000), rec(2500)]).map((r) => r.rt);\nok(JSON.stringify(kept) === "[200,700,2000]", "应该留下 200、700、2000，得到了 " + JSON.stringify(kept));` }],
        },
        {
          label: "看每个人自己：离平均太远的不要",
          reply: "标准跟着人走，反应慢的人不会吃亏。这里用“离平均数超过 2.5 个标准差”。代价是要多算两个数，而且数据很少时，一个特别大的值会把标准差也撑大，反而删不掉它自己。",
          plan: ["先留下答对的，里面不会有漏答", "如果不到 2 条，没法算标准差，直接返回", "算平均数 mean", "算标准差 sd", "留下离 mean 不超过 2.5 个 sd 的"],
          starter: `function cleanRecords(records) {
  const good = records.filter((r) => r.correct);
  if (good.length < 2) return good;

  let sum = 0;
  for (const r of good) sum += r.rt;
  const mean = sum / good.length;

  // 标准差：每个数离平均多远，先平方再加起来
  let squares = 0;
  for (const r of good) squares += (r.rt - mean) ** 2;
  const sd = Math.sqrt(squares / (good.length - 1));

  // 最后一步：只留下离 mean 不超过 2.5 * sd 的
  return good;
}
`,
          solution: `function cleanRecords(records) {
  const good = records.filter((r) => r.correct);
  if (good.length < 2) return good;

  let sum = 0;
  for (const r of good) sum += r.rt;
  const mean = sum / good.length;

  let squares = 0;
  for (const r of good) squares += (r.rt - mean) ** 2;
  const sd = Math.sqrt(squares / (good.length - 1));

  return good.filter((r) => Math.abs(r.rt - mean) <= 2.5 * sd);
}
`,
          hints: ["离平均多远，不管是快是慢，用 Math.abs(r.rt - mean) 去掉正负号。", "在 good 上再用一次 filter，把结果返回。", "条件是：Math.abs(r.rt - mean) <= 2.5 * sd。"],
          tests: [...cleanShape, { name: "离平均太远的不要", code: `${MAKE}const list = [580, 590, 600, 610, 620, 600, 595, 605, 585, 615, 600, 600].map((x) => rec(x));\nconst kept = cleanRecords([...list, rec(5000)]);\nok(kept.length === 12 && kept.every((r) => r.rt < 1000), "12 个 600 上下的数里混了一个 5000，应该只去掉它，现在留下了 " + kept.length + " 条");` }],
        },
      ],
      quiz: [
        { q: "算完结果发现没有差别，换个剔除标准再试试，行不行？", options: ["行，试到有差别为止", "不行，标准要在看结果之前定好", "只要不写进报告就行"], answer: 1, why: "试得够多，总会碰巧出现差别。真想看看不同标准的影响，可以把每种标准的结果都报告出来。" },
        { q: "为什么用 filter 得到新数组，不直接删原来的数据？", options: ["原始数据还在，做错了可以重来", "filter 写起来更酷", "原来的数组不能修改"], answer: 0, why: "原始数据是唯一的底稿。清理出来的放在另一份里，什么时候都能回头核对。" },
      ],
    },
    {
      id: "effect",
      title: "算结果",
      goal: "算出两种条件各自要多久，再看看差了多少。",
      fn: "stroopEffect",
      learn: `<p>最后一步，把数据分成一致和不一致两堆，各自用一个数来代表，再相减。</p>
<p>从记录里只取出反应时，用 <code>map</code>。它把每一条换成你想要的东西：</p>
<pre><code>const rts = records.filter((r) =&gt; r.same).map((r) =&gt; r.rt);</code></pre>
<p>函数里面还可以再写一个小函数，免得同样的事写两遍。</p>
<p>也别忘了意外：如果某一堆是空的，除以 0 会得到 <code>NaN</code>，意思是“这不是个数”。与其让它悄悄传下去，不如先检查，直接返回 <code>null</code>。</p>`,
      question: "用哪个数代表一堆反应时？",
      options: [
        {
          label: "平均数",
          reply: "最常见，每条数据都用上了，也方便和别的研究比较。代价是怕极端值，所以上一关的清理很要紧。",
          plan: ["写一个小函数，算一个数组的平均数", "取出一致的反应时，再取出不一致的", "有一堆是空的就返回 null", "两堆各算平均数", "返回 same、diff，以及 effect = diff - same"],
          starter: `function stroopEffect(records) {
  const mean = (list) => {
    let sum = 0;
    for (const x of list) sum += x;
    return sum / list.length;
  };

  const sameRts = records.filter((r) => r.same).map((r) => r.rt);
  // 用同样的办法，取出不一致的反应时

  // 哪一堆是空的，就返回 null

  return { same: mean(sameRts), diff: 0, effect: 0 };
}
`,
          solution: `function stroopEffect(records) {
  const mean = (list) => {
    let sum = 0;
    for (const x of list) sum += x;
    return sum / list.length;
  };

  const sameRts = records.filter((r) => r.same).map((r) => r.rt);
  const diffRts = records.filter((r) => !r.same).map((r) => r.rt);
  if (sameRts.length === 0 || diffRts.length === 0) return null;

  const same = mean(sameRts);
  const diff = mean(diffRts);
  return { same, diff, effect: diff - same };
}
`,
          hints: ["感叹号表示“不”：!r.same 就是不一致。", "数组有几个元素，看 list.length；“或者”写作 ||。", "先把 mean(sameRts) 和 mean(diffRts) 存进两个变量，effect 就是后一个减前一个。"],
          tests: [...effectShape, { name: "用的是平均数", code: `${EFF}const r = stroopEffect([rec(true, 500), rec(true, 500), rec(true, 800), rec(false, 900)]);\nok(r.same === 600, "500、500、800 的平均数是 600，得到了 " + r.same);` }],
        },
        {
          label: "中位数",
          reply: "把数从小到大排好，取正中间那个，一两个特别慢的反应几乎影响不到它。代价是没有用上每个数的大小；如果两种条件的题数差很多，中位数的比较也可能有偏差。",
          plan: ["写一个小函数：先排序，再取中间的数", "个数是双数时，取中间两个的平均", "取出一致的反应时，再取出不一致的", "有一堆是空的就返回 null", "返回 same、diff，以及 effect = diff - same"],
          starter: `function stroopEffect(records) {
  const median = (list) => {
    const sorted = [...list].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    // 个数是单数，返回 sorted[mid]
    // 个数是双数，返回 sorted[mid - 1] 和 sorted[mid] 的平均
    return sorted[mid];
  };

  const sameRts = records.filter((r) => r.same).map((r) => r.rt);
  // 用同样的办法，取出不一致的反应时

  // 哪一堆是空的，就返回 null

  return { same: median(sameRts), diff: 0, effect: 0 };
}
`,
          solution: `function stroopEffect(records) {
  const median = (list) => {
    const sorted = [...list].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  };

  const sameRts = records.filter((r) => r.same).map((r) => r.rt);
  const diffRts = records.filter((r) => !r.same).map((r) => r.rt);
  if (sameRts.length === 0 || diffRts.length === 0) return null;

  const same = median(sameRts);
  const diff = median(diffRts);
  return { same, diff, effect: diff - same };
}
`,
          hints: ["sorted.length % 2 是除以 2 的余数，等于 1 就是单数。", "感叹号表示“不”：!r.same 就是不一致。", "数组有几个元素，看 list.length；“或者”写作 ||。"],
          tests: [...effectShape, { name: "用的是中位数", code: `${EFF}const r = stroopEffect([rec(true, 900), rec(true, 500), rec(true, 510), rec(false, 900)]);\nok(r.same === 510, "900、500、510 排好以后，中间是 510，得到了 " + r.same);` }],
        },
      ],
      quiz: [
        { q: "effect 是 120，说明什么？", options: ["不一致的题平均慢了大约 120 毫秒", "答对了 120 道题", "一致的题更难"], answer: 0, why: "effect 是不一致减去一致。正数说明字和颜色打架时更慢。" },
        { q: "你自己做了 16 道题，effect 是负的，是不是推翻了 Stroop 效应？", options: ["是，数据说了算", "不能这么说，一个人做十几道题，偶然的起伏很大", "说明程序一定写错了"], answer: 1, why: "单个人、十几道题，波动很大。想下结论，需要更多的人、更多的题，还要做统计检验。" },
      ],
    },
  ],
  ending: "四关都写完了。现在这个实验里，出题、记录、清理、算结果，跑的都是你自己的代码。",
  build: (code) => PAGE.replace("/*CODE*/", () => code.replace(/<\/(script)/gi, "<\\/$1").replace(/<!--/g, "<\\!--")),
};

const PAGE = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Stroop 小实验</title><style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-content:center;justify-items:center;gap:36px;padding:24px;background:#15191b;color:#eef1f0;font:17px/1.8 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;text-align:center}
#stage{min-height:150px;display:grid;place-items:center;font-size:96px;font-weight:700;line-height:1.3}#stage.text{display:block;min-height:0;font-size:17px;font-weight:400;line-height:1.8;max-width:30em}
#keys{display:flex;gap:12px}button{font:inherit;color:inherit;background:#2a3134;border:0;border-radius:6px;padding:12px 20px;cursor:pointer}button:hover{background:#374044}button:focus-visible{outline:2px solid #fff;outline-offset:2px}
small{display:block;color:#a9b4b0;font-size:13px}table{border-collapse:collapse;margin:0 auto 12px}td{padding:4px 16px;text-align:left}td+td{text-align:right;font-variant-numeric:tabular-nums}[hidden]{display:none!important}
@media(max-width:480px){button{padding:10px 15px}#keys{gap:8px}}
</style></head><body><div id="stage" class="text" aria-live="polite"></div><div id="keys" hidden></div><button id="go">开始</button>
<script>
const COLORS = { 红: "#ff5a52", 绿: "#38c172", 蓝: "#5b95ff", 黄: "#ffd23f" };
const names = Object.keys(COLORS), N = 16, LIMIT = 3000;
const stage = document.querySelector("#stage"), keys = document.querySelector("#keys"), go = document.querySelector("#go");
const say = (html) => { stage.className = "text"; stage.style.color = ""; stage.innerHTML = html; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let answer = null;
names.forEach((n, i) => { const b = document.createElement("button"); b.innerHTML = n + "<small>" + (i + 1) + "</small>"; b.onclick = () => answer && answer(n); keys.append(b); });
addEventListener("keydown", (e) => { const n = names[Number(e.key) - 1]; if (n && answer && !e.repeat) { e.preventDefault(); answer(n); } });
say("看到字以后，按它的<b>颜色</b>，不管写的是什么。<br>用键盘 1 到 4，或者点下面的按钮。一共 " + N + " 道，越快越好，也尽量别错。");
function show(trial) {
  return new Promise((done) => {
    stage.className = ""; stage.textContent = trial.word; stage.style.color = COLORS[trial.color];
    requestAnimationFrame((shown) => {
      const timer = setTimeout(() => { answer = null; done([null, shown, null]); }, LIMIT);
      answer = (n) => { const now = performance.now(); answer = null; clearTimeout(timer); done([n, shown, Math.max(now, shown)]); };
    });
  });
}
go.onclick = async () => {
  go.hidden = true; keys.hidden = false;
  try {
    const records = [];
    for (const trial of App.makeTrials(names, N)) {
      stage.className = ""; stage.style.color = "#a9b4b0"; stage.textContent = "+"; await wait(500);
      const [a, shown, at] = await show(trial);
      stage.textContent = ""; await wait(250);
      const r = App.makeRecord(trial, a, shown, at); if (r) records.push(r);
    }
    keys.hidden = true;
    const kept = App.cleanRecords(records), r = App.stroopEffect(kept), ms = (x) => Math.round(x) + " 毫秒";
    say(r ? "<table><tr><td>字和颜色一致</td><td>" + ms(r.same) + "</td></tr><tr><td>字和颜色不一致</td><td>" + ms(r.diff) + "</td></tr><tr><td>相差</td><td>" + ms(r.effect) + "</td></tr></table>做了 " + N + " 道，用上了 " + kept.length + " 道。<small>只有十几道题，数字会忽高忽低，玩玩就好。</small>" : "能用的数据太少，算不出来。再来一次试试？");
  } catch (e) { keys.hidden = true; say("实验中途出错了：<span></span>"); stage.querySelector("span").textContent = e.message; }
  go.textContent = "再来一次"; go.hidden = false;
};
</script><script>
var App = (() => {
/*CODE*/
return { makeTrials, makeRecord, cleanRecords, stroopEffect };
})();
</script></body></html>`;
