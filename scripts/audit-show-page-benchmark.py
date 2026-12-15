#!/usr/bin/env python3
"""Audit active show pages against the current Vegas Sidekick benchmark."""
from pathlib import Path
import json
import re
import sys
from partner_booking import is_direct_partner, partner_errors

ROOT = Path(__file__).resolve().parents[1]
DB = ROOT / "data" / "show-database.json"

REQUIRED_SNIPPETS = {
    "canonical CSS / share styling": "/assets/show-canonical.css",
    "canonical JS / share behavior": "/assets/show-canonical.js",
    "canonical layout flag": 'data-canonical-layout="2"',
    "quick facts": '<section class="facts"',
    "ticker": 'class="ticker"',
    "ticker track": 'class="ticker-track"',
    "sticky subnav": 'class="subnav"',
    "descriptive overview": 'id="about"',
    "Quick Take": 'id="quick"',
    "showtimes module": 'id="showtimes"',
    "photos": 'id="photos"',
    "FAQ": 'id="faq"',
    "author card": 'class="author-card"',
    "final CTA": "final-section",
    "mobile ticket bar": 'class="mobile-bar',
    "shared showtimes CSS": "/assets/showtimes-booking.css",
    "shared showtimes JS": "/assets/showtimes-booking.js",
}

RETIRED_PATTERNS = {
    "separate Good Fit section": r'id="fit"',
    'visible "Who it fits best" section': r'>\s*Who it fits best\s*<',
    'visible "Good fit / Good to know" heading': r'>\s*Good fit\s*/\s*Good to know\s*<',
    'retired "Think twice" framing': r'>\s*Think twice\s*<',
    'retired "Honest downside" framing': r'>\s*Honest downside\s*<',
    'retired "Typical start" label': r'>\s*Typical start\s*<',
    "generic placeholder Kris take": r'makes the most sense when the premise itself is what you want',
}

FRESHNESS = re.compile(r"Show info confirmed [A-Z][a-z]+ 20\d{2}")
EVENT_TYPE = re.compile(r'"@type"\s*:\s*"Event(?:Series)?"')

def load_active_records():
    data = json.loads(DB.read_text(encoding="utf-8"))
    return [
        r for r in data.get("records", [])
        if r.get("status") == "active" and r.get("page_path")
    ]

def page_file(record):
    return ROOT / record["page_path"].strip("/") / "index.html"

def position(text, ident):
    return text.find(f'id="{ident}"')

def main():
    issues = []
    active = load_active_records()
    runtime = (ROOT / 'assets' / 'show-canonical.js').read_text(encoding='utf-8')
    for marker in ('ensureShowShareControl()', 'data-show-share', 'navigator.share', 'show_share', 'Share this show'):
        if marker not in runtime:
            issues.append(f'shared runtime: missing share feature {marker}')

    for record in active:
        path = page_file(record)
        rel = path.relative_to(ROOT).as_posix()
        if not path.exists():
            issues.append(f"{rel}: page missing")
            continue

        text = path.read_text(encoding="utf-8", errors="ignore")

        direct = is_direct_partner(record)
        if direct:
            issues.extend(f"{rel}: {e}" for e in partner_errors(record, text))
        for label, snippet in REQUIRED_SNIPPETS.items():
            if direct and label in {"shared showtimes CSS", "shared showtimes JS"}:
                continue  # alternate widget is explicitly validated above
            if snippet not in text:
                issues.append(f"{rel}: missing {label}")

        # The shared runtime mounts the share control below the hero ticket CTA.
        hero = re.search(r'<header\b[^>]*class=["\'][^"\']*\bhero\b[^"\']*["\'][^>]*>(.*?)</header>', text, re.I | re.S)
        if not hero or not re.search(r'class=["\'][^"\']*\b(?:vs-ticket-primary|cta)\b[^"\']*["\']', hero.group(1)):
            issues.append(f"{rel}: share control has no hero ticket action")
        if not re.search(r'<script\b[^>]*src=["\']/assets/show-canonical\.js(?:\?[^"\']*)?["\']', text, re.I):
            issues.append(f"{rel}: missing executable share runtime script")

        for label, pattern in RETIRED_PATTERNS.items():
            if re.search(pattern, text, re.I):
                issues.append(f"{rel}: {label}")

        fresh = FRESHNESS.findall(text)
        if len(fresh) != 1:
            issues.append(f"{rel}: visible freshness count is {len(fresh)}; expected 1")

        about = position(text, "about")
        quick = position(text, "quick")
        showtimes = position(text, "showtimes")
        photos = position(text, "photos")

        if min(about, quick, showtimes, photos) >= 0:
            cinematic = bool(hero and re.search(r'\bct-cinematic\b', hero.group(0).split(">", 1)[0]))
            ordered = (showtimes < about < photos < quick) if cinematic else (about < photos < quick < showtimes)
            if not ordered:
                expected = "showtimes → about → photos → quick" if cinematic else "about → photos → quick → showtimes"
                issues.append(f"{rel}: buyer journey order must be {expected}")

        if not EVENT_TYPE.search(text):
            issues.append(f"{rel}: missing Event/EventSeries JSON-LD")

        if 'class="take"' in text and "Kris" not in text[text.find('class="take"'):text.find('class="take"')+900]:
            issues.append(f"{rel}: Quick Take recommendation block is malformed")

    print(f"Checked {len(active)} active show pages against the current benchmark.")
    if issues:
        print("Show-page benchmark audit FAILED:")
        for issue in issues:
            print(" -", issue)
        return 1

    print("All active show pages pass the benchmark structure/regression audit.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
