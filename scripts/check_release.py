#!/usr/bin/env python3
"""Check the published Balance Atlas HTML and DOCX using only the Python standard library."""
import argparse
import base64
from collections import Counter
from html.parser import HTMLParser
import io
import json
from pathlib import Path
import posixpath
import re
import sys
import unicodedata
import xml.etree.ElementTree as ET
import zipfile

WORD_NAME = "ECH3023_Study_Guide.docx"
HTML_NAMES = ("index.html", "ECH3023_Balance_Atlas.html", "dist/index.html")
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
M = "{http://schemas.openxmlformats.org/officeDocument/2006/math}"
R = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"
DRAW = "{http://schemas.openxmlformats.org/drawingml/2006/main}"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def normalized(text):
    return " ".join(unicodedata.normalize("NFC", text).split())


def word_text(paragraph):
    return "".join(node.text or "" for node in paragraph.iter(W + "t"))


class PageLinks(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.targets = set()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            self.ids.add(attrs["id"])
        if tag == "a" and attrs.get("href", "").startswith("#"):
            self.targets.add(attrs["href"][1:])


class EquationHTML(HTMLParser):
    """Keep script levels so O₂ in a species index differs from an unindexed O2."""

    def __init__(self):
        super().__init__()
        self.parts = []

    def handle_data(self, data):
        self.parts.append(data)

    def handle_starttag(self, tag, attrs):
        if tag in ("sub", "sup"):
            self.parts.append("_{" if tag == "sub" else "^{")

    def handle_endtag(self, tag):
        if tag in ("sub", "sup"):
            self.parts.append("}")


def word_math(node):
    if node.tag == M + "t":
        return node.text or ""
    if node.tag == M + "acc":
        mark = node.find(".//" + M + "chr").attrib[M + "val"]
        return unicodedata.normalize("NFC", word_math(node.find(M + "e")) + mark)
    content = "".join(word_math(child) for child in node)
    if node.tag in (M + "sub", M + "sup"):
        return ("_{" if node.tag == M + "sub" else "^{") + content + "}"
    return content


def embedded(html, name):
    match = re.search(r"\bconst\s+" + name + r"\s*=\s*", html)
    require(match, f"Missing HTML payload {name}")
    return json.JSONDecoder().raw_decode(html, match.end())[0]


def inspect_docx(data):
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        require(archive.testzip() is None, "Corrupt DOCX archive member")
        members = set(archive.namelist())
        require("[Content_Types].xml" in members, "Missing DOCX content types")
        doc = ET.fromstring(archive.read("word/document.xml"))
        rels = ET.fromstring(archive.read("word/_rels/document.xml.rels"))
        images = {r.attrib["Id"]: r.attrib["Target"] for r in rels if r.attrib["Type"].endswith("/image")}
        for image in doc.iter(DRAW + "blip"):
            target = images[image.attrib[R + "embed"]]
            require(posixpath.normpath(posixpath.join("word", target)) in members, f"Missing Word image {target}")
    return doc


def validate(html, word):
    links = PageLinks()
    links.feed(html)
    links.close()
    routes = {"home", "contents", "practice", "equations", "reference"}
    require(routes <= links.targets, "Missing one or more main HTML navigation links")
    require(links.targets <= routes | links.ids, "Unknown static HTML navigation target")
    chapters = embedded(html, "ATLAS")
    require(base64.b64decode(embedded(html, "WORD_EDITION"), validate=True) == word,
            "Embedded Word download differs from the standalone DOCX")
    ids = [c["id"] for c in chapters]
    require(len(ids) >= 17 and ids == [f"{i:02d}" for i in range(1, len(ids) + 1)],
            "Missing, duplicated, or unsorted chapter IDs")
    doc = inspect_docx(word)
    paras = doc.find(W + "body").findall(W + "p")
    marks = [(b.attrib[W + "name"], i) for i, p in enumerate(paras) for b in p.iter(W + "bookmarkStart")]
    duplicates = [key for key, n in Counter(key for key, _ in marks).items() if n != 1]
    require(not duplicates, f"Duplicate Word bookmarks {duplicates}")
    bookmarks = dict(marks)
    for link in doc.iter(W + "hyperlink"):
        target = link.get(W + "anchor")
        require(not target or target in bookmarks, f"Broken Word link to {target}")

    equations = []
    problems = 0
    for chapter_number, chapter in enumerate(chapters):
        cid = chapter["id"]
        chapter_start = bookmarks["Chapter" + cid]
        next_chapter = "Chapter" + ids[chapter_number + 1] if chapter_number + 1 < len(ids) else "Solutions"
        chapter_end = bookmarks[next_chapter]
        require(word_text(paras[bookmarks["Chapter" + cid]]) == chapter["title"], f"Chapter {cid} title mismatch")
        require(chapter["lessons"] and len(chapter["problems"]) >= 3, f"Incomplete chapter {cid}")
        equations.extend(q for lesson in chapter["lessons"] for q in lesson["equations"])
        for n, problem in enumerate(chapter["problems"], 1):
            problems += 1
            qid, sid = f"Q{cid}_{n}", f"S{cid}_{n}"
            q, s = bookmarks[qid], bookmarks[sid]
            require(chapter_start < q < chapter_end and bookmarks["Solutions"] < s, f"Misplaced bookmark {qid} or {sid}")
            title = normalized(f"{int(cid)}.{n} {problem['title']}")
            require(normalized(word_text(paras[q])) == normalized(word_text(paras[s])) == title, f"{qid} title mismatch")
            require(normalized(word_text(paras[q + 1])).startswith(normalized(problem["prompt"]) + " "), f"{qid} prompt mismatch")
            require(problem["steps"] and problem["answer"].strip(), f"{sid} lacks a worked solution")
            for step, text in enumerate(problem["steps"], 1):
                require(normalized(word_text(paras[s + step])) == normalized(str(step) + text), f"{sid} step {step} mismatch")
            result = paras[s + len(problem["steps"]) + 1]
            require(normalized(problem["answer"]) in normalized(word_text(result)), f"{sid} answer mismatch")
            for p, target in ((paras[q + 1], sid), (result, qid)):
                require(target in [h.get(W + "anchor") for h in p.iter(W + "hyperlink")], f"Missing link to {target}")

    native = list(doc.iter(M + "oMath"))
    require(len(equations) == len(native) >= 131, f"Unexpected equation counts: HTML {len(equations)}, Word {len(native)}")
    for q, math in zip(equations, native):
        parsed = EquationHTML()
        parsed.feed(q["html"])
        parsed.close()
        require(q["name"].strip() and q["meaning"].strip(), "Unnamed or unexplained equation")
        require(normalized(word_math(math)) == normalized("".join(parsed.parts)), f"Equation mismatch: {q['name']}")
    return f"{len(chapters)} chapters, {len(equations)} equations, {problems} worked problems and their return links"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", nargs="?", type=Path, default=Path(__file__).resolve().parents[1],
                        help="directory containing the published HTML and DOCX (default: repository root)")
    root = parser.parse_args().directory
    paths = [root / name for name in HTML_NAMES if (root / name).is_file()]
    require(paths, "Missing index.html, ECH3023_Balance_Atlas.html, or built dist/index.html")
    html = paths[0].read_bytes()
    for path in paths[1:]:
        require(html == path.read_bytes(), f"Published HTML copies differ: {paths[0].name}, {path.name}")
    word_path = root / WORD_NAME
    if root.name == "dist" and not word_path.exists():
        word_path = root.parent / WORD_NAME
    summary = validate(html.decode("utf-8"), word_path.read_bytes())
    print(f"Release verified: {summary}. Embedded Word download matches exactly.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, KeyError, ValueError, IndexError, ET.ParseError, zipfile.BadZipFile) as exc:
        sys.exit(f"Release check failed: {exc}")
