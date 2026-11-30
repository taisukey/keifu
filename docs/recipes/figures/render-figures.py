#!/usr/bin/env python3
"""Static figure renderer for the recipes.

The pedigree (ancestor chart) figure is generated from
figures/pedigree-data.json — an Ahnentafel layout is a pure function of
the ancestor numbers, so the drawing never needs to be edited by hand.
This script rewrites the <svg> inside <div id="fig"> of ../pedigree.html
and ../pedigree.ja.html with a freshly generated figure.

The keizu figure's data has been extracted to figures/keizu-data.json,
but its layout is hand-composed (couples, sibling bars and side
relations placed by eye); generating it is the next step.

Usage: python3 render-figures.py
"""
import json
import pathlib
import re

HERE = pathlib.Path(__file__).resolve().parent
FONT = '"Hiragino Mincho ProN","Yu Mincho",serif'
INK = "#1a1a1a"
PAPER = "#fdfcf9"

# Ahnentafel geometry, matching the published figure.
BOX_W, BOX_H = 188, 46
COL_X = [26, 262, 498, 734]
CENTRE_Y = 302
SPAN = 512


def gen_of(n):
    return n.bit_length() - 1


def centre(n):
    g = gen_of(n)
    idx = n - (1 << g)
    return CENTRE_Y + (idx - ((1 << g) - 1) / 2) * (SPAN / (1 << g))


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def pedigree_svg(data, lang):
    out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 950 580" width="950" height="580">']
    # column headers and separators
    for g, head in enumerate(data["headers"][lang]):
        cx = COL_X[g] + 94
        out.append(f'<text x="{cx:.1f}" y="24" font-size="12" text-anchor="middle" fill="#666" font-family={FONT}>{esc(head)}</text>')
        if g:
            sx = COL_X[g] - 28
            out.append(f'<line x1="{sx}" y1="34" x2="{sx}" y2="572" stroke="#ddd" stroke-width="1"/>')
    people = {p["n"]: p for p in data["people"]}
    # connectors: each non-leaf person joins to their two parents
    for n in sorted(people):
        if gen_of(n) >= 3:
            continue
        x = COL_X[gen_of(n)]
        cy = centre(n)
        jx = x + BOX_W + 24
        cy_f, cy_m = centre(2 * n), centre(2 * n + 1)
        out.append(f'<line x1="{x + BOX_W}" y1="{cy:.1f}" x2="{jx}" y2="{cy:.1f}" stroke="{INK}" stroke-width="1.3"/>')
        out.append(f'<line x1="{jx}" y1="{cy_f:.1f}" x2="{jx}" y2="{cy_m:.1f}" stroke="{INK}" stroke-width="1.3"/>')
        out.append(f'<line x1="{jx}" y1="{cy_f:.1f}" x2="{jx + 24}" y2="{cy_f:.1f}" stroke="{INK}" stroke-width="1.3"/>')
        out.append(f'<line x1="{jx}" y1="{cy_m:.1f}" x2="{jx + 24}" y2="{cy_m:.1f}" stroke="{INK}" stroke-width="1.3"/>')
    # boxes
    for n in sorted(people):
        p = people[n]
        x = COL_X[gen_of(n)]
        y = centre(n) - BOX_H / 2
        out.append(f'<rect x="{x}" y="{y:.1f}" width="{BOX_W}" height="{BOX_H}" fill="{PAPER}" stroke="{INK}" stroke-width="1.3"/>')
        out.append(f'<rect x="{x}" y="{y:.1f}" width="20" height="16" fill="{INK}"/>')
        out.append(f'<text x="{x + 10}" y="{y + 12.5:.1f}" font-size="10" text-anchor="middle" fill="{PAPER}" font-weight="600" font-family={FONT}>{n}</text>')
        out.append(f'<text x="{x + 102:.1f}" y="{y + 20:.1f}" font-size="13.5" text-anchor="middle" fill="{INK}" font-weight="600" font-family={FONT}>{esc(p["name"][lang])}</text>')
        out.append(f'<text x="{x + 102:.1f}" y="{y + 36:.1f}" font-size="9.5" text-anchor="middle" fill="#666" font-family={FONT}>{esc(p["sub"][lang])}</text>')
    out.append("</svg>")
    return "".join(out)


def main():
    data = json.loads((HERE / "pedigree-data.json").read_text(encoding="utf-8"))
    for lang, page_name in [("en", "pedigree.html"), ("ja", "pedigree.ja.html")]:
        page_path = HERE.parent / page_name
        page = page_path.read_text(encoding="utf-8")
        svg = pedigree_svg(data, lang)
        new, count = re.subn(r'<div id="fig"><svg.*?</svg></div>',
                             '<div id="fig">' + svg + "</div>",
                             page, flags=re.S)
        assert count == 1, page_name
        page_path.write_text(new, encoding="utf-8")
        print(page_name, "figure regenerated,", len(svg), "chars")


if __name__ == "__main__":
    main()
