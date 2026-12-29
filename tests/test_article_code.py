"""从文章里取出代码来测，保证贴出来的就是能跑的。运行：python3 tests/test_article_code.py"""
import contextlib, io, json, re, subprocess, sys, unittest
from pathlib import Path

POSTS = Path(__file__).parent.parent / "src/content/posts"
MD = (POSTS / "amnesiac-cat.md").read_text("utf-8")
CODE = next(c for c in re.findall(r"```python\n(.*?)```", MD, re.S) if "def recall" in c)
SHOWN = re.search(r"跑出来是这样：\n\n```text\n(.*?)```", MD, re.S)[1]

class ArticleCode(unittest.TestCase):
    def setUp(self):
        self.m = {"__name__": "notebook"}
        exec(CODE, self.m)
    def values(self, at, known=None, attr="饭碗位置"):
        return sorted(r["value"] for r in self.m["recall"]("年糕", attr, at, known))
    def test_printed_output(self):
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            exec(CODE, {"__name__": "__main__"})
        self.assertEqual(out.getvalue(), SHOWN)
    def test_late_old_news_does_not_overwrite(self):
        m = self.m; r, l = m["record"], m["learn"]
        l("年糕", "饭碗位置", "客厅", "08", "08", [r("08", "主人", "")])
        l("年糕", "饭碗位置", "书房", "12", "12", [r("12", "主人", "")])
        l("年糕", "饭碗位置", "厨房", "09", "20", [r("09", "年糕", "")])
        self.assertEqual([self.values(t) for t in ("08", "10", "13", "21")], [["客厅"], ["厨房"], ["书房"], ["书房"]])
        self.assertEqual(self.values("10", "13"), ["客厅"])
    def test_same_event_counts_once(self):
        m = self.m; e = m["record"]("08", "主人", "")
        for now in ("08", "09", "10"):
            m["learn"]("年糕", "饭碗位置", "客厅", now, now, [e])
        rows = m["recall"]("年糕", "饭碗位置", "11")
        self.assertEqual((len(rows), json.loads(rows[0]["evidence"])), (1, [e]))
    def test_multi_value(self):
        m = self.m
        for v in ("东窗", "西窗", "东窗"):
            m["learn"]("年糕", "窗台", v, "08", "08", [m["record"]("08", "主人", "")])
        self.assertEqual(self.values("09", attr="窗台"), ["东窗", "西窗"])
    def test_weakest_source_and_missing_evidence(self):
        m = self.m
        a, b = m["record"]("08", "主人", ""), m["record"]("08", "陌生人", "")
        m["learn"]("年糕", "窗台", "东窗", "08", "08", [a, b])
        self.assertEqual(m["recall"]("年糕", "窗台", "09")[0]["source"], "陌生人")
        for bad in ([], [999]):
            with self.assertRaises(ValueError):
                m["learn"]("年糕", "窗台", "东窗", "09", "10", bad)
        self.assertEqual(len(m["recall"]("年糕", "窗台", "11")), 1)

class CatSeries(unittest.TestCase):
    def test_printed_output(self):
        found = 0
        for path in sorted(POSTS.glob("cat-*.md")):
            for code, shown in re.findall(r"```python\n((?:(?!```).)*?)```\n\n跑出来是这样：\n\n```text\n(.*?)```", path.read_text("utf-8"), re.S):
                out = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True, timeout=60, check=True).stdout
                with self.subTest(path.name):
                    self.assertEqual(out.strip(), shown.strip())
                found += 1
        self.assertEqual(found, 12)

unittest.main()
