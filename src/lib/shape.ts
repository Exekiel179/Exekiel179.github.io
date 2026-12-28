export type Block = { kind: "head" | "text" | "code"; chars: number; lines: number; size: number };

/** 把 Markdown 拆成标题、正文、代码三种块，size 近似它在页面上的高度 */
export function shapeOf(md: string): Block[] {
  const blocks: Block[] = [];
  let kind: Block["kind"] | null = null;
  let buf: string[] = [];

  const push = () => {
    const chars = buf.join("").trim().length;
    if (kind && chars && !/^<(?!strong|em)/.test(buf[0])) {
      const size = kind === "head" ? 2 : kind === "code" ? buf.length + 2 : Math.ceil(chars / 38) + 1;
      blocks.push({ kind, chars, lines: buf.length, size });
    }
    kind = null;
    buf = [];
  };

  for (const line of md.split("\n")) {
    if (line.startsWith("```")) {
      const closing = kind === "code";
      push();
      if (!closing) kind = "code";
    } else if (kind === "code") buf.push(line);
    else if (/^#{2,6} /.test(line)) { push(); kind = "head"; buf = [line]; push(); }
    else if (!line.trim()) push();
    else { kind = "text"; buf.push(line); }
  }
  push();
  return blocks;
}
