#!/usr/bin/env python3
"""Convert the publisher's TAM2008 USFM archive into the reader JSON without rewriting verse wording."""
from __future__ import annotations
import json, re, sys, zipfile
from pathlib import Path

EXPECTED = set("""GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV""".split())

def visible_text(s: str) -> str:
    # Remove non-scripture notes and USFM formatting markers; retain the printed verse words.
    s = re.sub(r"\\f .*?\\f\*", " ", s)
    s = re.sub(r"\\x .*?\\x\*", " ", s)
    s = re.sub(r"\\[a-zA-Z0-9]+\s*", " ", s)
    s = s.replace("\\\\", " ")
    s = re.sub(r"\s+", " ", s)
    return s.strip()

def parse_usfm(text: str):
    book_id = None
    chapters = {}
    current_chapter = None
    current_verse = None
    for raw in text.splitlines():
        line = raw.strip()
        if not line:
            continue
        m = re.match(r"\\id\s+([A-Z0-9]{3})", line)
        if m:
            book_id = m.group(1)
            continue
        m = re.match(r"\\c\s+(\d+)", line)
        if m:
            current_chapter = int(m.group(1))
            chapters.setdefault(current_chapter, {})
            current_verse = None
            continue
        m = re.match(r"\\v\s+(\d+)(?:[-–]\d+)?\s*(.*)", line)
        if m and current_chapter is not None:
            current_verse = int(m.group(1))
            body = visible_text(m.group(2))
            chapters[current_chapter].setdefault(current_verse, "")
            if body:
                chapters[current_chapter][current_verse] += (" " if chapters[current_chapter][current_verse] else "") + body
            continue
        if current_chapter is not None and current_verse is not None:
            # Continuation lines and paragraph/poetry lines belong to the current verse.
            body = visible_text(line)
            if body:
                chapters[current_chapter][current_verse] += (" " if chapters[current_chapter][current_verse] else "") + body
    return book_id, chapters

def main():
    archive = Path(sys.argv[1])
    output = Path(sys.argv[2])
    parsed = {}
    with zipfile.ZipFile(archive) as zf:
        for name in zf.namelist():
            if not name.lower().endswith((".sfm", ".usfm", ".txt")):
                continue
            try:
                text = zf.read(name).decode("utf-8-sig")
            except UnicodeDecodeError:
                continue
            book_id, chapters = parse_usfm(text)
            if book_id in EXPECTED and chapters:
                parsed[book_id] = chapters
    missing = sorted(EXPECTED - parsed.keys())
    if missing:
        raise SystemExit("Missing Bible books in USFM archive: " + ", ".join(missing))
    books = {}
    total_verses = 0
    for book_id in sorted(parsed, key=lambda x: list(EXPECTED).index(x)):
        chapter_list = []
        for chapter_num in sorted(parsed[book_id]):
            verses = []
            for verse_num, verse_text in sorted(parsed[book_id][chapter_num].items()):
                if not verse_text:
                    continue
                verses.append({"verse": verse_num, "text": verse_text})
            if not verses:
                raise SystemExit(f"Empty chapter: {book_id} {chapter_num}")
            total_verses += len(verses)
            chapter_list.append(verses)
        books[book_id] = {"chapters": chapter_list}
    if len(books) != 66 or total_verses < 20000:
        raise SystemExit(f"Validation failed: {len(books)} books, {total_verses} verses")
    payload = {
        "translation": "TAM2008",
        "title": "புனித பைபிள் படிக்க எளிதாக",
        "copyright": "Copyright © 1994-2008 World Bible Translation Center",
        "attribution": "Tamil Easy Reading Bible (TAM2008) - Copyright © World Bible Translation Center. Used by permission.",
        "books": books,
    }
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"Validated {len(books)} books and {total_verses} verses -> {output}")

if __name__ == "__main__":
    main()
