#!/usr/bin/env python3
"""Build an atomic, portal-specific news snapshot and preserve the full archive."""
import base64
import csv
import io
import json
from pathlib import Path
from build_sitemaps import normalized, timestamp, load_routes

ASSETS = Path("assets")
PORTALS = ("sports", "rojo", "f1")

def read_rows(path):
    with path.open(encoding="utf-8-sig", newline="") as f:
        reader = csv.reader(f)
        header = next(reader)
        names = [normalized(v) for v in header]
        if not {"publicar", "fecha", "hora", "categoria", "titulo", "resumen"}.issubset(names):
            raise ValueError("Invalid news header")
        rows = [row for row in reader if len(row) == len(header)]
    return header, names, rows

def accepts(portal, category):
    c = normalized(category)
    if portal == "sports":
        return True
    if portal == "rojo":
        return c == "independiente"
    return c in {"f1", "f2", "f3", "formula 1", "formula 2", "formula 3",
                 "formula uno", "formula dos", "formula tres"}

def identity_pairs(rows, names):
    out = set()
    for row in rows:
        item = dict(zip(names, [v.strip() for v in row]))
        if normalized(item["publicar"]) != "si" or not item["titulo"]:
            continue
        when = timestamp(item)
        if when:
            out.add((int(when.timestamp()*1000), item["titulo"]))
    return out

def write_atomic(path, text):
    if path.exists() and path.read_text(encoding="utf-8") == text:
        return
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(text, encoding="utf-8", newline="")
    tmp.replace(path)

def csv_text(header, rows):
    buf = io.StringIO(newline="")
    writer = csv.writer(buf, lineterminator="\n")
    writer.writerow(header)
    writer.writerows(rows)
    return buf.getvalue()

def main():
    header, names, live = read_rows(ASSETS / "news-live.csv")
    archive_header, archive_names, archive = read_rows(ASSETS / "news-archive.csv")
    i = names.index("categoria")
    j = archive_names.index("categoria")
    source_routes = load_routes()
    decoded = {}
    for token, route in source_routes.items():
        try:
            identity = json.loads(base64.urlsafe_b64decode(token + "="*(-len(token)%4)))
            if len(identity) == 3:
                decoded[token] = (int(identity[1]), str(identity[2]), route)
        except (ValueError, TypeError, IndexError):
            continue
    if not source_routes or len(decoded) < len(source_routes)*0.95:
        raise ValueError("Article route index missing or invalid")
    for portal in PORTALS:
        recent = [r for r in live if accepts(portal, r[i])]
        # Home uses all original live rows for its portal, not a new editorial cap.
        historical = [r for r in archive if accepts(portal, r[j])]
        pairs = identity_pairs(recent, names) if portal == "sports" else identity_pairs(historical, archive_names) | identity_pairs(recent, names)
        routes = {token: route for token, (stamp, title, route) in decoded.items() if (stamp, title) in pairs}
        if not recent or not routes:
            raise ValueError("Empty home snapshot: " + portal)
        payload = {"version": 1, "portal": portal, "csv": csv_text(header, recent), "routes": routes}
        write_atomic(ASSETS / f"home-{portal}.json", json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n")
        if portal != "sports":
            write_atomic(ASSETS / f"news-archive-{portal}.csv", csv_text(archive_header, historical))
        print(f"{portal}: {len(recent)} live, {len(historical)} historical, {len(routes)} route mappings")

if __name__ == "__main__":
    main()
