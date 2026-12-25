"""Extract the 600 theory questions from the official PDF.

Usage: python extract-questions.py <questions.pdf> [--text-only]
Needs: pip install pymupdf

The correct answer is the underlined one. The PDF draws underlines as thin
filled rectangles, so the answer is read from geometry and never guessed: the
script fails when a question does not have exactly one underlined answer.
"""

import json
import re
import sys
from pathlib import Path

import fitz

ROOT = Path(__file__).resolve().parent.parent
IMAGE_DIR = ROOT / "public" / "questions"
OUTPUT = ROOT / "src" / "data" / "questions.json"

CHAPTER_ENDS = [180, 205, 263, 300, 485, 600]
QUESTION = re.compile(r"^Câu\s+(\d+)\s*[.:]\s*(.*)$")
ANSWER = re.compile(r"^([1-4])\s*[.\-]\s*(.*)$")
COLUMN_GAP = re.compile(r"\s{4,}(?=[1-4]\.\s)")
HEADING = re.compile(r"^(CHƯƠNG|Chương)\s+[IVX]+")


def split_columns(line):
    """Split a line into its columns: some questions print two or three answers
    side by side, separated by a run of spaces."""
    chars = [
        (char["c"], fitz.Rect(char["bbox"]), "Bold" in span["font"])
        for span in line["spans"]
        for char in span["chars"]
    ]
    text = "".join(char for char, _, _ in chars)
    starts = [0] + [m.end() for m in COLUMN_GAP.finditer(text)]

    for start, end in zip(starts, starts[1:] + [len(chars)]):
        visible = [c for c in chars[start:end] if c[0].strip()]
        if not visible:
            continue
        box = fitz.Rect()
        for _, char_box, _ in visible:
            box |= char_box
        yield text[start:end].strip(), box, all(bold for _, _, bold in visible)


def page_items(page):
    """Lines and images of a page in reading order."""
    underlines = [
        fitz.Rect(d["rect"])
        for d in page.get_drawings()
        if d["rect"].height < 2 and d["rect"].width > 4
    ]
    items = []

    for block in page.get_text("rawdict")["blocks"]:
        for line in block.get("lines", []):
            for text, box, bold in split_columns(line):
                if box.y1 < 54 and text.isdigit():
                    continue  # page number
                marked = sum(
                    max(0, min(u.x1, box.x1) - max(u.x0, box.x0))
                    for u in underlines
                    if box.y0 + box.height * 0.6 < u.y0 < box.y1 + 2
                )
                items.append(
                    {
                        "kind": "text",
                        "box": box,
                        "text": text,
                        "bold": bold,
                        "underlined": marked > box.width * 0.5,
                    }
                )

    for info in page.get_image_info():
        box = fitz.Rect(info["bbox"]) & page.rect
        if box.width > 8 and box.height > 8:
            items.append({"kind": "image", "box": box})

    # Fragments of one visual line share a baseline but not an exact y0.
    return sorted(items, key=lambda i: (round(i["box"].y0 / 4), i["box"].x0))


def parse(document):
    questions = []
    current = None

    for page in document:
        for item in page_items(page):
            if item["kind"] == "image":
                if current:
                    current["images"].append((page.number, item["box"]))
                continue

            text = item["text"]
            found = QUESTION.match(text)
            if found and int(found[1]) == len(questions) + 1:
                current = {
                    "id": int(found[1]),
                    "text": found[2],
                    "answers": {},
                    "marks": {},
                    "last": None,
                    "images": [],
                    "closed": False,
                }
                questions.append(current)
                continue

            if current is None:
                continue
            if HEADING.match(text):
                current["closed"] = True
            if current["closed"]:
                continue

            answer = None if item["bold"] else ANSWER.match(text)
            number = int(answer[1]) if answer else None
            if number and number not in current["answers"]:
                current["answers"][number] = answer[2]
                current["marks"][number] = item["underlined"]
                current["last"] = number
            elif current["last"]:
                current["answers"][current["last"]] += " " + text
                current["marks"][current["last"]] |= item["underlined"]
            elif current["images"] and re.fullmatch(r"[\d\s]+", text):
                # Sign numbers printed under a picture belong to the picture.
                current["images"].append((page.number, item["box"]))
            else:
                current["text"] += " " + text

    return questions


def save_image(document, question):
    """Render every picture of a question, as one file per page it spans."""
    names = []
    text_only = "--text-only" in sys.argv
    for number in sorted({page for page, _ in question["images"]}):
        area = fitz.Rect()
        for page, box in question["images"]:
            if page == number:
                area |= box
        suffix = f"-{len(names) + 1}" if names else ""
        name = f"{question['id']}{suffix}.jpg"
        if not text_only:
            pixmap = document[number].get_pixmap(clip=area, matrix=fitz.Matrix(2, 2))
            pixmap.save(IMAGE_DIR / name, jpg_quality=82)
        names.append(name)
    return names


def clean(text):
    text = re.sub(r"\s+", " ", text).strip()
    return text.replace("đường b ộ", "đường bộ")  # typo in the book, question 3


def main():
    document = fitz.open(sys.argv[1])
    questions = parse(document)
    problems = []

    if len(questions) != 600:
        problems.append(f"expected 600 questions, found {len(questions)}")

    if "--text-only" not in sys.argv:
        for old in IMAGE_DIR.glob("*.jpg"):
            old.unlink()

    output = []
    for q in questions:
        numbers = sorted(q["answers"])
        correct = [n for n in numbers if q["marks"][n]]
        if len(correct) != 1:
            problems.append(f"question {q['id']}: underlined answers {correct}")
        if len(numbers) < 2 or numbers != list(range(1, len(numbers) + 1)):
            problems.append(f"question {q['id']}: answer numbers {numbers}")
        output.append(
            {
                "id": q["id"],
                "chapter": next(
                    i for i, end in enumerate(CHAPTER_ENDS, 1) if q["id"] <= end
                ),
                "text": clean(q["text"]),
                "images": save_image(document, q),
                "answers": [clean(q["answers"][n]) for n in numbers],
                "correct": correct[0] if correct else None,
            }
        )

    OUTPUT.write_text(json.dumps(output, ensure_ascii=False, indent=1) + "\n")
    print(f"{len(output)} questions, {sum(bool(q['images']) for q in output)} with images")

    if problems:
        sys.exit("\n".join(problems))


if __name__ == "__main__":
    main()
