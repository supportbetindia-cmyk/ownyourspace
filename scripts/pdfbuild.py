"""
Shared layout helpers for the project's client-facing PDFs.

Used by generate-requirements-pdf.py and generate-intake-pdf.py. Property field
lists are parsed out of src/db/ so the documents can't drift from the schema.
"""

import re
import sys
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import (
    KeepTogether,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

ROOT = Path(__file__).resolve().parent.parent

INK = colors.HexColor("#1b2a3a")
ACCENT = colors.HexColor("#c2410c")
RULE = colors.HexColor("#9aa7b4")
MUTED = colors.HexColor("#5b6b7b")
BAND = colors.HexColor("#eef2f6")

# reportlab's base-14 fonts have no rupee glyph (U+20B9) — it renders as a
# black box. "Rs." everywhere instead.
RUPEE = "Rs."

CONTENT_W = A4[0] - 3 * cm

_styles = getSampleStyleSheet()
BODY = ParagraphStyle("body", parent=_styles["Normal"], fontName="Helvetica",
                      fontSize=8.5, leading=11.5, textColor=INK)
NOTE = ParagraphStyle("note", parent=BODY, fontSize=7.5, leading=10, textColor=MUTED)
FIELD = ParagraphStyle("field", parent=BODY, fontSize=8, leading=10)
CELL = ParagraphStyle("cell", parent=BODY, fontSize=7.5, leading=9.5)
H1 = ParagraphStyle("h1", parent=_styles["Title"], fontName="Helvetica-Bold",
                    fontSize=19, leading=23, textColor=INK, spaceAfter=2)
SUB = ParagraphStyle("sub", parent=BODY, fontSize=9, leading=12,
                     textColor=MUTED, alignment=TA_CENTER)
SECTION = ParagraphStyle("section", parent=BODY, fontName="Helvetica-Bold",
                         fontSize=9.5, leading=12, textColor=colors.white)


# --------------------------------------------------------------------------- #
# Schema parsing — keeps the documents honest                                  #
# --------------------------------------------------------------------------- #

def enum_values(source: str, name: str) -> list[str]:
    """Pull the string list out of pgEnum("<name>", [...])."""
    match = re.search(rf'pgEnum\(\s*"{name}"\s*,\s*\[(.*?)\]', source, re.S)
    if not match:
        sys.exit(f"Could not find pgEnum {name!r} in schema.ts")
    return re.findall(r'"([^"]+)"', match.group(1))


def amenity_groups(source: str) -> dict[str, list[str]]:
    """{category: [amenity name, ...]} from the AMENITIES seed array."""
    groups: dict[str, list[str]] = {}
    for name, category in re.findall(
        r'\{\s*name:\s*"([^"]+)",\s*icon:\s*"[^"]+",\s*category:\s*"([^"]+)"\s*\}', source
    ):
        groups.setdefault(category, []).append(name)
    return groups


SCHEMA_SRC = (ROOT / "src" / "db" / "schema.ts").read_text(encoding="utf-8")
SEED_SRC = (ROOT / "src" / "db" / "seed-data.ts").read_text(encoding="utf-8")

PROPERTY_TYPES = enum_values(SCHEMA_SRC, "property_type")
FURNISHING = enum_values(SCHEMA_SRC, "furnishing")
FITOUT = enum_values(SCHEMA_SRC, "fitout_status")
POSSESSION = enum_values(SCHEMA_SRC, "possession_status")
AMENITIES = amenity_groups(SEED_SRC)
CITIES = re.findall(r'name: "([^"]+)",\n\s*state:', SEED_SRC)

# Fail loudly rather than silently shipping a half-empty document.
assert len(PROPERTY_TYPES) == 8, PROPERTY_TYPES
assert len(FURNISHING) == 3, FURNISHING
assert len(FITOUT) == 4, FITOUT
assert len(POSSESSION) == 2, POSSESSION
assert sum(len(v) for v in AMENITIES.values()) > 25, AMENITIES
assert CITIES, CITIES


def label(value: str) -> str:
    return value.replace("_", " ").title()


def _star(text: str) -> str:
    """Trailing '*' marks a required answer."""
    return text[:-1] + '<font color="#c2410c">*</font>' if text.endswith("*") else text


# --------------------------------------------------------------------------- #
# Blocks                                                                       #
# --------------------------------------------------------------------------- #

def section(number: int, title: str, hint: str = "", intro: str = "") -> KeepTogether:
    text = f"{number}. {title.upper()}"
    if hint:
        text += f'   <font size="7.5" color="#ffd7c2">{hint}</font>'
    bar = Table([[Paragraph(text, SECTION)]], colWidths=[CONTENT_W])
    bar.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), INK),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("TOPPADDING", (0, 0), (-1, -1), 4.5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4.5),
    ]))
    # keepWithNext alone doesn't survive an intervening Spacer, so bundle the
    # header with its intro explicitly — otherwise headers orphan at page feet.
    block = [bar, Spacer(1, 7)]
    if intro:
        block += [Paragraph(intro, BODY), Spacer(1, 7)]
    return KeepTogether(block)


def fields(rows: list[str]) -> Table:
    """Two-up label + write-on-the-line pairs."""
    data, extra = [], []
    for index in range(0, len(rows), 2):
        pair = rows[index : index + 2]
        row = len(data)
        line = []
        for name in pair:
            line += [Paragraph(_star(name), FIELD), ""]
        if len(pair) == 1:
            # Odd field out — run the blank to the right edge as ONE cell, so
            # only one rule is drawn under it.
            line += ["", ""]
            extra += [("SPAN", (1, row), (3, row)),
                      ("LINEBELOW", (1, row), (1, row), 0.5, RULE)]
        else:
            extra += [("LINEBELOW", (1, row), (1, row), 0.5, RULE),
                      ("LINEBELOW", (3, row), (3, row), 0.5, RULE)]
        data.append(line)

    table = Table(data, colWidths=[3.6 * cm, 5.0 * cm, 3.6 * cm, 5.0 * cm])
    table.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "BOTTOM"),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (1, 0), (1, -1), 14),
        *extra,
    ]))
    return table


def tick() -> Table:
    """A true 9x9pt square. Styling the containing cell with BOX instead would
    stretch the border to the full row height and draw a sliver."""
    return Table([[""]], colWidths=[9], rowHeights=[9],
                 style=TableStyle([("BOX", (0, 0), (-1, -1), 0.7, INK)]))


def box_row(options: list[str], columns: int) -> Table:
    width = CONTENT_W / columns
    data = []
    for start in range(0, len(options), columns):
        chunk = options[start : start + columns]
        row = []
        for option in chunk:
            row += [tick(), Paragraph(option, FIELD)]
        row += [""] * ((columns - len(chunk)) * 2)
        data.append(row)

    table = Table(data, colWidths=[0.52 * cm, width - 0.52 * cm] * columns,
                  rowHeights=[0.58 * cm] * len(data))
    table.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 4),
        ("TOPPADDING", (0, 0), (-1, -1), 1),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 1),
    ]))
    return table


def choice(prompt: str, options: list[str], columns: int) -> KeepTogether:
    """A prompt and its tick-boxes, kept on one page."""
    return KeepTogether([
        Paragraph(_star(prompt), FIELD), Spacer(1, 3),
        box_row(options, columns), Spacer(1, 7),
    ])


def checklist(prompt: str, items: list[str]) -> KeepTogether:
    return choice(prompt, items, 2)


def writing_box(height: float, caption: str = "") -> KeepTogether:
    """An empty ruled block for free text."""
    block = [Table([[""]], colWidths=[CONTENT_W], rowHeights=[height],
                   style=TableStyle([("BOX", (0, 0), (-1, -1), 0.5, RULE)]))]
    if caption:
        block += [Spacer(1, 3), Paragraph(caption, NOTE)]
    block.append(Spacer(1, 8))
    return KeepTogether(block)


def data_table(headers: list[str], rows: list[list[str]], widths: list[float]) -> Table:
    data = [[Paragraph(f"<b>{h}</b>", CELL) for h in headers]]
    data += [[Paragraph(c, CELL) for c in row] for row in rows]
    table = Table(data, colWidths=widths, repeatRows=1)
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), BAND),
        ("LINEBELOW", (0, 0), (-1, 0), 0.6, INK),
        ("LINEBELOW", (0, 1), (-1, -2), 0.3, RULE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
    ]))
    return table


def title_block(title: str, subtitle: str) -> list:
    return [
        Paragraph(title, H1),
        Paragraph(subtitle, SUB),
        Spacer(1, 4),
        Table([[""]], colWidths=[CONTENT_W], rowHeights=[2],
              style=TableStyle([("BACKGROUND", (0, 0), (-1, -1), ACCENT)])),
        Spacer(1, 14),
    ]


def build(story: list, out: Path, title: str, footer_text: str) -> None:
    def footer(canvas, doc):
        canvas.saveState()
        canvas.setFont("Helvetica", 7)
        canvas.setFillColor(MUTED)
        canvas.drawString(1.5 * cm, 1.05 * cm, footer_text)
        canvas.drawRightString(A4[0] - 1.5 * cm, 1.05 * cm, f"Page {doc.page}")
        canvas.setStrokeColor(BAND)
        canvas.setLineWidth(0.5)
        canvas.line(1.5 * cm, 1.45 * cm, A4[0] - 1.5 * cm, 1.45 * cm)
        canvas.restoreState()

    SimpleDocTemplate(
        str(out), pagesize=A4,
        leftMargin=1.5 * cm, rightMargin=1.5 * cm,
        topMargin=1.4 * cm, bottomMargin=1.8 * cm,
        title=title, author="realstate",
    ).build(story, onFirstPage=footer, onLaterPages=footer)
    print(f"Wrote {out}")
