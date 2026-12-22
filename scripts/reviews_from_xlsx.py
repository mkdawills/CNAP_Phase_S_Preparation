"""Update reviews.json from Heather's "Phase S - Expert Reviewers by Component" spreadsheet.

Usage:  python3 scripts/reviews_from_xlsx.py path/to/spreadsheet.xlsx

Reads the "Email Status and Notes" tab. Each component has a block of columns:
  <Component> (an "x" marks an assigned reviewer) | Emailed for Review (date) |
  Received Review and Housed in the Working Draft Folder (date) | Notes
and each row below the header is one reviewer. Reviewers are listed in the order of the
"Phase S Tentative Plan" tab when that tab is present.

Only the reviewer lists, the dates, and the notes come from the spreadsheet. Everything
else in reviews.json (component order, Smartsheet rows, key dates) is kept as it is.
"""
import json, sys, datetime, pathlib
import openpyxl

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "reviews.json"
# Spreadsheet column heading -> component key in reviews.json
NAMES = {"overall": "center", "center": "center", "admin core": "admin", "neuroscience core": "neuro",
         "ni core": "ni", "srp core": "srp"}


def iso(v):
    if isinstance(v, (datetime.date, datetime.datetime)):
        return v.strftime("%Y-%m-%d")
    return None


def clean(name):
    return " ".join(str(name).split())


def main(path):
    wb = openpyxl.load_workbook(path, data_only=True)
    ws = wb["Email Status and Notes"]
    rows = [r for r in ws.iter_rows(values_only=True)]
    header = next(r for r in rows if any(isinstance(c, str) and c.strip().lower() in NAMES for c in r))
    blocks = {}  # key -> {col, emailed, received, notes}
    for i, c in enumerate(header):
        key = NAMES.get(str(c or "").strip().lower())
        if not key:
            continue
        b = {"col": i, "emailed": None, "received": None, "notes": None}
        for j in range(i + 1, min(i + 5, len(header))):
            h = str(header[j] or "").strip().lower()
            if NAMES.get(h):
                break
            if h.startswith("emailed"):
                b["emailed"] = j
            elif h.startswith("received"):
                b["received"] = j
            elif h.startswith("notes"):
                b["notes"] = j
        blocks[key] = b

    plan_order = {}
    if "Phase S Tentative Plan" in wb.sheetnames:
        for r in wb["Phase S Tentative Plan"].iter_rows(values_only=True):
            key = NAMES.get(str(r[0] or "").strip().lower())
            if key:
                plan_order[key] = [clean(n).lower() for n in r[1:] if n]

    found = {k: {"reviewers": [], "notes": []} for k in blocks}
    # Reviewer names sit in the column just before the first component block
    # (column A in the first layout; column B once a marker column was added in front).
    name_col = min(b["col"] for b in blocks.values()) - 1
    start = rows.index(header) + 1
    for r in rows[start:]:
        person = clean(r[name_col]) if r[name_col] else ""
        if not person:
            continue
        for key, b in blocks.items():
            mark = r[b["col"]] if b["col"] < len(r) else None
            if not (mark and str(mark).strip()):
                continue
            em = iso(r[b["emailed"]]) if b["emailed"] is not None else None
            rc = iso(r[b["received"]]) if b["received"] is not None else None
            found[key]["reviewers"].append({"name": person, "emailed": em, "received": rc})
            note = r[b["notes"]] if b["notes"] is not None else None
            if note and str(note).strip() and str(note).strip() not in found[key]["notes"]:
                found[key]["notes"].append(str(note).strip())

    def rank(key, name):
        order = plan_order.get(key, [])
        low = name.lower()
        for i, n in enumerate(order):
            if n == low or n.replace("ue", "u") == low.replace("ue", "u"):
                return i
        return 99

    data = json.loads(OUT.read_text())
    for comp in data["components"]:
        f = found.get(comp["key"])
        if f is None:
            continue
        # Keep a hand-entered "partial" note (some documents back) until the review is fully back.
        partial = {x["name"]: x["partial"] for x in comp.get("reviewers", []) if x.get("partial")}
        for x in f["reviewers"]:
            if not x["received"] and x["name"] in partial:
                x["partial"] = partial[x["name"]]
        comp["reviewers"] = sorted(f["reviewers"], key=lambda x: rank(comp["key"], x["name"]))
        comp["notes"] = f["notes"]
    today = datetime.date.today()
    data["updated"] = today.isoformat()
    data["updatedLabel"] = today.strftime("%a, %b ") + str(today.day) + today.strftime(", %Y")
    data["source"] = pathlib.Path(path).name
    OUT.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")
    for comp in data["components"]:
        rv = comp["reviewers"]
        print(f'{comp["name"]}: {len(rv)} reviewers, {sum(1 for x in rv if x["emailed"])} emailed, '
              f'{sum(1 for x in rv if x["received"])} received')


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
