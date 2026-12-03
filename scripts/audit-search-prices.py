#!/usr/bin/env python3
"""Read-only search inventory and starting-price parity gate."""
import json
import re
import sys
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MONEY = re.compile(r"\$\s*(\d+(?:,\d{3})*(?:\.\d{1,2})?)(?![\d,])")


def price(value):
    if type(value) not in (int, float):
        raise ValueError("expected numeric price")
    result = Decimal(str(value))
    if not result.is_finite() or result <= 0:
        raise ValueError("expected positive finite price")
    return result


def audit(records, entries):
    issues = []
    by_url = {}
    for record in records:
        url = record.get("page_path")
        if not isinstance(url, str) or not url:
            issues.append("database record missing page_path")
            continue
        if url in by_url:
            issues.append(f"{url}: duplicate database record")
        by_url[url] = record
    active = {url for url, row in by_url.items() if row.get("status") == "active"}
    seen = set()
    for entry in entries:
        if not isinstance(entry, dict):
            issues.append("search entry is not an object")
            continue
        url = entry.get("url")
        if not isinstance(url, str) or not url:
            issues.append("search entry missing URL")
            continue
        if url in seen:
            issues.append(f"{url}: duplicate search entry")
        seen.add(url)
        if url not in active:
            issues.append(f"{url}: unknown or non-active show in search")
            continue
        try:
            expected = price(by_url[url].get("our_price"))
        except ValueError as exc:
            issues.append(f"{url}: invalid database price: {exc}")
            continue
        try:
            actual = price(entry.get("price"))
            if actual != expected:
                issues.append(f"{url}: search price {actual} != database {expected}")
        except ValueError as exc:
            issues.append(f"{url}: invalid search price: {exc}")
        label = entry.get("pd")
        match = MONEY.fullmatch(label) if isinstance(label, str) else None
        if not match or Decimal(match.group(1).replace(",", "")) != expected:
            issues.append(f"{url}: display price {label!r} != database price {expected}")
        # Search copy currently contains only starting-ticket dollar amounts.
        # Flag other amounts for human review, never automatically rewrite them.
        for field in ("kw", "sub", "name"):
            value = entry.get(field, "")
            if not isinstance(value, str):
                issues.append(f"{url}: {field} must be text")
                continue
            for match in MONEY.finditer(value):
                if Decimal(match.group(1).replace(",", "")) != expected:
                    issues.append(f"{url}: {field} contains {match.group(0)}; expected starting price {expected}")
    for url in sorted(active - seen):
        issues.append(f"{url}: active show missing from search")
    if not active:
        issues.append("database contains no active shows")
    return issues


def self_test():
    url = "/shows/comedy/example/"
    records = [{"page_path": url, "status": "active", "our_price": 71},
               {"page_path": "/closed/", "status": "closed", "our_price": None}]
    good = {"url": url, "price": 71, "pd": "$71", "kw": "Tickets from $71."}
    cases = [
        ([good], False),
        ([dict(good, price=65)], True),
        ([dict(good, pd="$65")], True),
        ([dict(good, kw="Tickets from $65.")], True),
        ([dict(good, price="71")], True),
        ([dict(good, price=True)], True),
        ([], True),
        ([good, good], True),
        ([good, dict(good, url="/closed/")], True),
        ([good, dict(good, url="/unknown/")], True),
    ]
    for entries, should_fail in cases:
        if bool(audit(records, entries)) != should_fail:
            raise RuntimeError(f"search audit regression test failed: {entries}")
    print(f"PASS: {len(cases)} search audit regression cases")


def main():
    self_test()
    try:
        records = json.loads((ROOT / "data/show-database.json").read_text(encoding="utf-8"))["records"]
        source = (ROOT / "components/search-data.js").read_text(encoding="utf-8")
        match = re.fullmatch(r"\s*(?:/\*[\s\S]*?\*/\s*)?window\.VS_SHOWS\s*=\s*(\[[\s\S]*\]);\s*", source)
        if not match:
            raise ValueError("expected exactly one JSON search-array assignment")
        entries = json.loads(match.group(1))
        if not isinstance(records, list) or not isinstance(entries, list):
            raise ValueError("expected database and search arrays")
        issues = audit(records, entries)
    except (OSError, ValueError, KeyError, TypeError, ArithmeticError) as exc:
        print(f"FAIL: unable to audit search data: {exc}")
        return 1
    if issues:
        for issue in issues:
            print("FAIL: " + issue)
        print(f"Search price audit failed: {len(issues)} issue(s)")
        return 1
    print(f"PASS: {len(entries)} active search entries match database inventory and starting prices")
    return 0


if __name__ == "__main__":
    sys.exit(main())
