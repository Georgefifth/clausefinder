"""Minimal HTML -> text converter using only the Python stdlib.

Keeps block-level structure as paragraphs so sentence-level analysis works.
"""
import sys
import re
from html.parser import HTMLParser

BLOCK = {
    "p", "div", "li", "h1", "h2", "h3", "h4", "h5", "h6",
    "tr", "table", "section", "article", "br", "blockquote", "ul", "ol",
}
SKIP = {"script", "style", "noscript", "nav", "footer", "header", "svg", "iframe"}


class Extractor(HTMLParser):
    def __init__(self):
        super().__init__()
        self.chunks = []
        self.skip_depth = 0

    def handle_starttag(self, tag, attrs):
        if tag in SKIP:
            self.skip_depth += 1
        elif tag in BLOCK:
            self.chunks.append("\n")

    def handle_endtag(self, tag):
        if tag in SKIP and self.skip_depth > 0:
            self.skip_depth -= 1
        elif tag in BLOCK:
            self.chunks.append("\n")

    def handle_data(self, data):
        if self.skip_depth == 0:
            self.chunks.append(data)


def html_to_text(raw: str) -> str:
    # Drop inline scripts/styles that HTMLParser still walks attribute-free.
    raw = re.sub(r"(?is)<(script|style|noscript)[^>]*>.*?</\1>", " ", raw)
    p = Extractor()
    p.feed(raw)
    text = "".join(p.chunks)
    text = text.replace("\xa0", " ").replace("’", "'").replace("‘", "'")
    text = text.replace("“", '"').replace("”", '"').replace("—", "--")
    text = text.replace("–", "-").replace("&nbsp;", " ").replace("&amp;", "&")
    # Collapse whitespace within lines, keep paragraph breaks.
    lines = [re.sub(r"[ \t]+", " ", ln).strip() for ln in text.split("\n")]
    lines = [ln for ln in lines if ln]
    out = "\n\n".join(lines)
    out = re.sub(r"\n{3,}", "\n\n", out)
    return out


if __name__ == "__main__":
    src, dst = sys.argv[1], sys.argv[2]
    with open(src, encoding="utf-8", errors="ignore") as f:
        raw = f.read()
    text = html_to_text(raw)
    with open(dst, "w", encoding="utf-8") as f:
        f.write(text)
    print(f"{dst}: {len(text)} chars, {text.count(chr(10)) + 1} lines")
