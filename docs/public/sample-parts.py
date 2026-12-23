#!/usr/bin/env python3
"""Build the sample data for sample-parts.html.

Creates sample-parts.db (SQLite) next to this script and exports the
same content as sample-parts.json in the keifu data format. The page
fetches the JSON; the .db is the editable source of the sample, so
the recipe shows the whole path: database -> JSON -> keifu.

Data is generic demonstration vocabulary, the same shape a small
parts catalogue or BOM table would have.
"""
import json
import os
import sqlite3

HERE = os.path.dirname(os.path.abspath(__file__))
DB = os.path.join(HERE, "sample-parts.db")
OUT = os.path.join(HERE, "sample-parts.json")

PARTS = [
    # id, code, name, kind, phase, day, role
    ("proj", "PRJ", "Project", "root", "design", 0, "Project root"),
    ("eng", "ENG-000", "Engine assembly", "assembly", "design", 0, "Engine assembly"),
    ("pst", "PST-201", "Piston", "part", "proto", 1, "Piston"),
    ("crk", "CRK-100", "Crankshaft", "assembly", "proto", 1, "Crankshaft assembly"),
    ("cyl", "CYL-110", "Cylinder", "part", "proto", 1, "Cylinder block"),
    ("clip", "CLIP", "Circlip", "part", "verify", 2, "Shared fastener"),
    ("gsk", "GSK-050", "Gasket", "part", "verify", 2, "Sealing"),
    ("blt", "BLT-M6", "Bolt M6", "part", "verify", 2, "Shared fastener"),
]
BOM = [
    # parent, child, qty
    ("proj", "eng", 1),
    ("eng", "pst", 1),
    ("eng", "crk", 1),
    ("eng", "cyl", 1),
    ("pst", "clip", 2),
    ("crk", "clip", 2),
    ("cyl", "gsk", 1),
    ("cyl", "blt", 4),
]
DATES = ["2026-01-01", "2026-01-02", "2026-01-03"]
EVENTS = [
    (0, "Design — the overall structure is defined"),
    (1, "Prototype — components are added and revised"),
    (2, "Verification — quantities are checked and adopted"),
]


def main():
    if os.path.exists(DB):
        os.remove(DB)
    con = sqlite3.connect(DB)
    con.executescript(
        """
        CREATE TABLE parts (
          id TEXT PRIMARY KEY, code TEXT, name TEXT, kind TEXT,
          phase TEXT, day INTEGER, role TEXT
        );
        CREATE TABLE bom (
          parent_id TEXT, child_id TEXT, qty INTEGER
        );
        """
    )
    con.executemany("INSERT INTO parts VALUES (?,?,?,?,?,?,?)", PARTS)
    con.executemany("INSERT INTO bom VALUES (?,?,?)", BOM)
    con.commit()

    day_of = {p[0]: p[5] for p in PARTS}
    data = {
        "nodes": [
            {
                "id": p[0],
                "label": p[2],
                "kind": p[3],
                "group": p[4],
                "day": p[5],
                "meta": {"code": p[1], "role": p[6], "phase": p[4]},
            }
            for p in PARTS
        ],
        "edges": [
            {"from": a, "to": b, "qty": q, "day": day_of[b]} for a, b, q in BOM
        ],
        "dates": DATES,
        "events": [{"day": d, "text": t} for d, t in EVENTS],
    }
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    con.close()
    print("wrote", DB, "and", OUT, ":", len(PARTS), "parts,", len(BOM), "edges")


if __name__ == "__main__":
    main()
