#!/usr/bin/env python3
"""Static figure renderer for the recipes.

The pedigree (ancestor chart) figure is generated from
figures/pedigree-data.json — an Ahnentafel layout is a pure function of
the ancestor numbers, so the drawing never needs to be edited by hand.
This script rewrites the <svg> inside <div id="fig"> of ../pedigree.html
and ../pedigree.ja.html with a freshly generated figure.

The keizu figure is likewise generated, from figures/keizu-data.json
(the per-generation left-to-right order is recorded in the data under
layout.order; all geometry is computed). Run main_keizu() for it.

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




# ---------------------------------------------------------------- keizu
# Geometry generated from figures/keizu-data.json. The only hand-made
# decision left is where each box sits inside its generation,
# recorded in the data itself (layout.order + layout.x); the rest —
# marriage double lines, sibling bars, single-parent drops, the double
# drop for an adopted child, dashed side relations — is a function of
# the couples / births / relations lists.
K_BOX_W, K_BOX_H = 136, 58
K_ROW_Y = [64, 238, 412]
DASH = {"teacher-disciple": "5 4", "sworn-ally": "1.5 3.5", "friendship": "1.5 3.5"}


def keizu_svg(data, lang):
    persons = {p["id"]: p for p in data["persons"]}
    pos = {}  # id -> (x, y, cx, cy)
    for g, row in enumerate(data["layout"]["order"]):
        for slot, pid in enumerate(row):
            x = data["layout"]["x"][g][slot]
            y = K_ROW_Y[g]
            pos[pid] = (x, y, x + K_BOX_W / 2, y + K_BOX_H / 2)
    line = ('stroke="%s" stroke-width="1.4"' % INK)
    out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 500" width="760" height="500">']
    # generation labels and separators (label, separator, label, ...)
    for g, label in enumerate(data["generations"][lang]):
        if g:
            out.append(f'<line x1="0" y1="{K_ROW_Y[g] - 26}" x2="760" y2="{K_ROW_Y[g] - 26}" stroke="#ccc" stroke-width="1"/>')
        cy = K_ROW_Y[g] + K_BOX_H / 2
        out.append(f'<text x="16" y="{cy + 4:.1f}" font-size="12" text-anchor="middle" fill="#666" font-family={FONT}>{esc(label)}</text>')
    # marriages: double horizontal line between facing edges
    for c in data["couples"]:
        xa, _, cxa, cya = pos[c["a"]]
        xb = pos[c["b"]][0]
        for dy in (-3.5, 3.5):
            out.append(f'<line x1="{xa + K_BOX_W}" y1="{cya + dy:.1f}" x2="{xb}" y2="{cya + dy:.1f}" {line}/>')
    # side relations: dashed line between facing edges, label above
    for r in data["relations"]:
        xa, _, cxa, cya = pos[r["a"]]
        xb, _, cxb, _ = pos[r["b"]]
        left, right = (xa, xb) if cxa < cxb else (xb, xa)
        out.append(f'<line x1="{left + K_BOX_W}" y1="{cya:.1f}" x2="{right}" y2="{cya:.1f}" {line} stroke-dasharray="{DASH[r["kind"]]}"/>')
        out.append(f'<text x="{(left + K_BOX_W + right) / 2:.1f}" y="{cya - 8:.1f}" font-size="10.5" text-anchor="middle" fill="#555" font-family={FONT}>{esc(r["label"][lang])}</text>')
    # births, grouped by parent set in data order
    groups, seen = [], {}
    for b in data["births"]:
        key = tuple(b["parents"])
        if key not in seen:
            seen[key] = []
            groups.append((key, seen[key]))
        seen[key].append(b)
    for parents, kids in groups:
        pgen = persons[parents[0]]["gen"]
        bottom = K_ROW_Y[pgen] + K_BOX_H
        bar_y = bottom + 20
        child_top = K_ROW_Y[pgen + 1]
        if len(parents) == 2:
            jx = (pos[parents[0]][2] + pos[parents[1]][2]) / 2
        else:
            jx = pos[parents[0]][2]
        out.append(f'<line x1="{jx:.1f}" y1="{bottom}" x2="{jx:.1f}" y2="{bar_y}" {line}/>')
        cxs = [pos[k["child"]][2] for k in kids]
        if len(kids) > 1:
            out.append(f'<line x1="{min(cxs):.1f}" y1="{bar_y}" x2="{max(cxs):.1f}" y2="{bar_y}" {line}/>')
        for k in kids:
            cx = pos[k["child"]][2]
            if k["kind"] == "adopted":
                for dx in (-3.5, 3.5):
                    out.append(f'<line x1="{cx + dx:.1f}" y1="{bar_y}" x2="{cx + dx:.1f}" y2="{child_top}" {line}/>')
            else:
                out.append(f'<line x1="{cx:.1f}" y1="{bar_y}" x2="{cx:.1f}" y2="{child_top}" {line}/>')
            out.append(f'<text x="{cx + 7:.1f}" y="{(bar_y + child_top) / 2 + 3:.1f}" font-size="10" text-anchor="start" fill="#666" font-family={FONT}>{esc(k["label"][lang])}</text>')
    # boxes, in data persons order
    for p in data["persons"]:
        x, y, cx, _ = pos[p["id"]]
        out.append(f'<rect x="{x}" y="{y}" width="{K_BOX_W}" height="{K_BOX_H}" fill="{PAPER}" {line}/>')
        out.append(f'<text x="{cx:.1f}" y="{y + 22}" font-size="14.5" text-anchor="middle" fill="{INK}" font-weight="600" font-family={FONT}>{esc(p["name"][lang])}</text>')
        out.append(f'<text x="{cx:.1f}" y="{y + 38}" font-size="10" text-anchor="middle" fill="#555" font-family={FONT}>{esc(p["years"])}</text>')
        out.append(f'<text x="{cx:.1f}" y="{y + 51}" font-size="9.5" text-anchor="middle" fill="#777" font-family={FONT}>{esc(p["role"][lang])}</text>')
    out.append("</svg>")
    return "".join(out)


def main_keizu():
    data = json.loads((HERE / "keizu-data.json").read_text(encoding="utf-8"))
    for lang, page_name in [("en", "keizu.html"), ("ja", "keizu.ja.html")]:
        page_path = HERE.parent / page_name
        page = page_path.read_text(encoding="utf-8")
        svg = keizu_svg(data, lang)
        new, count = re.subn(r'<div id="fig"><svg.*?</svg></div>',
                             '<div id="fig">' + svg + "</div>",
                             page, flags=re.S)
        assert count == 1, page_name
        page_path.write_text(new, encoding="utf-8")
        print(page_name, "keizu figure regenerated,", len(svg), "chars")


if __name__ == "__main__":
    main()
    main_keizu()
