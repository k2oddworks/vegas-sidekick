#!/usr/bin/env python3
"""Audit direct-partner routing without contacting ticket providers."""
import json
import re
import sys
from urllib.parse import urlsplit
from partner_booking import ROOT, PARTNERS, EXCLUDED, is_direct_partner, partner_errors

def main():
    records = json.loads((ROOT / "data/show-database.json").read_text(encoding="utf-8"))["records"]
    active = {r["slug"]: r for r in records if r.get("status") == "active"}
    errors = []
    all_records = {r["slug"]: r for r in records}
    for slug in set(PARTNERS) | {r["slug"] for r in active.values() if is_direct_partner(r)}:
        if slug not in all_records:
            errors.append(f"{slug}: known partner missing from database; retain archived record")
            continue
        record = active.get(slug)
        if record is None:
            continue  # closed/paused shows must use their separate closure checks
        page = ROOT / record["page_path"].strip("/") / "index.html"
        if not page.is_file():
            errors.append(f"{slug}: missing show page")
            continue
        errors.extend(f"{slug}: {e}" for e in partner_errors(record, page.read_text(encoding="utf-8")))
    pattern = re.compile(r"(?:https?://)?(?:www\\.)?spotlight\\.vegas" + r"(?:" + "|".join(re.escape(urlsplit(u).path.rstrip("/")) for u in PARTNERS.values()) + r")(?=[/\\s?#\"'<>]|$)", re.I)
    checked = 0
    for p in ROOT.rglob("*"):
        rel = p.relative_to(ROOT)
        if any(part in EXCLUDED or part.startswith(".") for part in rel.parts):
            continue
        if not p.is_file() or (p.suffix.lower() not in {".html", ".js", ".json", ".xml", ".csv"} and p.name != "_redirects"):
            continue
        checked += 1
        for match in pattern.finditer(p.read_text(encoding="utf-8", errors="replace")):
            errors.append(f"{rel}: obsolete direct-partner Spotlight URL: {match.group()}")
    for error in errors:
        print("ERROR:", error)
    print(f"Partner booking audit: {len(set(active) & set(PARTNERS))} active partners; {checked} public text files; {len(errors)} errors")
    return int(bool(errors))

if __name__ == "__main__":
    sys.exit(main())
