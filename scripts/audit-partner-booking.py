#!/usr/bin/env python3
"""Offline guard for direct-booking partner routing; never requests affiliate URLs."""
import json
import re
import sys
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
PARTNERS = {
    "all-motown": "https://spotlight.vegas/shows/tribute/all-motown/",
    "all-shook-up": "https://spotlight.vegas/shows/tribute/all-shook-up/",
    "america-the-show": "https://spotlight.vegas/shows/tribute/america-the-show/",
    "king-of-diamonds": "https://spotlight.vegas/shows/tribute/neil-diamond/",
    "motown-brunch": "https://spotlight.vegas/shows/music/motown-brunch/",
    "queen-selena": "https://spotlight.vegas/shows/tribute/queen-selena/",
    "sinatra-live": "https://spotlight.vegas/shows/tribute/sinatra-live/"
}
EXCLUDED = {"_archive", "archive", "archives", "preview", "docs", "scripts", "hq", "node_modules", "show-price-index", "reference", "tests"}

class BookingHTML(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags = []
    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))

def partner_errors(record, html):
    slug = record["slug"]
    expected = f"https://sincityseats.com/shows/{slug}?ref=vegassidekick"
    path = record["page_path"]
    allowed = {expected, path + "#showtimes", "https://vegassidekick.com" + path + "#showtimes"}
    errors = []
    if record.get("verification") != "verified_sin_city_seats" or record.get("price_source") != "Sin City Seats":
        errors.append("wrong provider authority")
    if record.get("ticket_url") not in allowed:
        errors.append("incorrect canonical booking destination")
    if "spotlight.vegas" in json.dumps(record).lower():
        errors.append("legacy Spotlight URL remains in active record")
    reader = BookingHTML()
    reader.feed(html)
    anchors = [a for tag, a in reader.tags if tag == "a"]
    primary = [a for a in anchors if set((a.get("class") or "").split()) & {"vs-ticket-primary", "vs-primary-book"}]
    if not primary or any(a.get("href") != "#showtimes" for a in primary):
        errors.append("primary CTA must open the on-page booking calendar")
    if not any(a.get("href") == expected for a in anchors):
        errors.append("missing tracked Sin City Seats fallback")
    for a in anchors:
        href = a.get("href") or ""
        if urlsplit(href).hostname in {"sincityseats.com", "www.sincityseats.com"} and urlsplit(href).path.startswith("/shows/") and href != expected:
            errors.append("incorrect Sin City Seats show URL: " + href)
    if not any("scs-dates" in (a.get("class") or "").split() and a.get("data-show") == slug and a.get("data-ref") == "vegassidekick" for _, a in reader.tags):
        errors.append("missing or incorrect tracked calendar")
    if not any(a.get("id") == "showtimes" for _, a in reader.tags):
        errors.append("missing showtimes anchor")
    if not any(tag == "script" and a.get("src") == "https://sincityseats.com/js/scs-dates.js" for tag, a in reader.tags):
        errors.append("missing booking widget script")
    return errors

def main():
    records = json.loads((ROOT / "data/show-database.json").read_text(encoding="utf-8"))["records"]
    active = {r["slug"]: r for r in records if r.get("status") == "active"}
    errors = []
    for slug in PARTNERS:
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
