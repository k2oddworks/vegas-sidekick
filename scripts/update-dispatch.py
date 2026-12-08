"""Generate Dispatch RSS and Google News sitemap from static HTML; stdlib only."""
import argparse
import json
import re
from datetime import datetime, timedelta, timezone
from email.utils import format_datetime
from html.parser import HTMLParser
from pathlib import Path
from zoneinfo import ZoneInfo
import xml.etree.ElementTree as ET

BASE = "https://vegassidekick.com"
ROOT = Path(__file__).resolve().parents[1]
PACIFIC = ZoneInfo("America/Los_Angeles")
ATOM = "http://www.w3.org/2005/Atom"
DC = "http://purl.org/dc/elements/1.1/"
SM = "http://www.sitemaps.org/schemas/sitemap/0.9"
NEWS = "http://www.google.com/schemas/sitemap-news/0.9"
TYPES = {"Article", "NewsArticle", "BlogPosting"}
ET.register_namespace("atom", ATOM)
ET.register_namespace("dc", DC)
ET.register_namespace("news", NEWS)
ET.register_namespace("", SM)


class Page(HTMLParser):
    def __init__(self, content):
        super().__init__(convert_charrefs=True)
        self.schemas, self.canonicals, self.robots = [], [], []
        self.in_json = False
        self.buffer = []
        self.feed(content)
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "script" and a.get("type") == "application/ld+json":
            self.in_json, self.buffer = True, []
        elif tag == "link" and "canonical" in a.get("rel", "").split():
            self.canonicals.append(a.get("href"))
        elif tag == "meta" and a.get("name", "").lower() in {"robots", "googlebot", "googlebot-news"}:
            self.robots.append(a.get("content", "").lower())

    def handle_data(self, data):
        if self.in_json:
            self.buffer.append(data)

    def handle_endtag(self, tag):
        if tag == "script" and self.in_json:
            self.schemas.append(json.loads("".join(self.buffer)))
            self.in_json = False


def nodes(value):
    if isinstance(value, list):
        for item in value:
            yield from nodes(item)
    elif isinstance(value, dict):
        yield value
        yield from nodes(value.get("@graph", []))


def date(value):
    if not isinstance(value, str):
        raise ValueError("Missing or invalid date")
    if re.fullmatch(r"\d{4}-\d{2}-\d{2}", value):
        # Date-only legacy metadata: midnight UTC is a serialization convention,
        # not a claimed publication time. Preserve original date in news XML.
        return datetime.fromisoformat(value).replace(tzinfo=timezone.utc)
    result = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if result.tzinfo is None:
        raise ValueError("Timestamp must include a timezone")
    return result.astimezone(timezone.utc)


def load(root, now):
    records, errors, seen = [], [], set()
    for path in sorted((root / "news").glob("*/index.html")):
        try:
            page = Page(path.read_text(encoding="utf-8-sig"))
            if any(re.search(r"\b(noindex|none)\b", v) for v in page.robots):
                continue
            candidates = [n for s in page.schemas for n in nodes(s)
                          if isinstance(n.get("@type"), str) and n["@type"] in TYPES]
            if len(candidates) != 1:
                raise ValueError("Expected exactly one article schema")
            a = candidates[0]
            url = BASE + "/" + path.parent.relative_to(root).as_posix() + "/"
            if page.canonicals != [url]:
                raise ValueError("Canonical does not match article path")
            if url in seen:
                raise ValueError("Duplicate canonical")
            authors = a.get("author")
            if isinstance(authors, dict):
                authors = [authors]
            if not isinstance(authors, list) or not authors or any(
                not isinstance(x, dict) or not x.get("name") or not x.get("url") for x in authors
            ):
                raise ValueError("Missing named author or biography URL")
            headline = a.get("headline")
            if not isinstance(headline, str) or not headline.strip():
                raise ValueError("Missing headline")
            published, modified = date(a.get("datePublished")), date(a.get("dateModified"))
            if modified < published:
                raise ValueError("Modified date precedes publication")
            if published > now or modified > now:
                raise ValueError("Future article date")
            seen.add(url)
            records.append(dict(url=url, headline=headline.strip(), author=", ".join(x["name"] for x in authors),
                                description=a.get("description", ""), published=published,
                                original=a["datePublished"], kind=a["@type"]))
        except (ValueError, TypeError, KeyError, OSError) as exc:
            errors.append(f"{path.relative_to(root)}: {exc}")
    if errors:
        raise ValueError("\n".join(errors))
    if not records:
        raise ValueError("No Dispatch articles found; refusing to replace feeds")
    return sorted(records, key=lambda a: (a["published"], a["url"]), reverse=True)


def sub(parent, tag, text=None, **attrs):
    element = ET.SubElement(parent, tag, attrs)
    if text is not None:
        element.text = text
    return element


def serialize(element):
    ET.indent(element, space="  ")
    return ET.tostring(element, encoding="utf-8", xml_declaration=True) + b"\n"


def generate(records, now):
    rss = ET.Element("rss", version="2.0")
    channel = sub(rss, "channel")
    sub(channel, "title", "Vegas Dispatch")
    sub(channel, "link", BASE + "/news/")
    sub(channel, "description", "Las Vegas entertainment news, concert announcements, reviews and industry analysis from Vegas Sidekick.")
    sub(channel, "language", "en-us")
    sub(channel, f"{{{ATOM}}}link", href=BASE + "/dispatch-rss.xml", rel="self", type="application/rss+xml")
    sitemap = ET.Element(f"{{{SM}}}urlset")
    count = 0
    for a in records:
        item = sub(channel, "item")
        sub(item, "title", a["headline"])
        sub(item, "link", a["url"])
        sub(item, "guid", a["url"], isPermaLink="true")
        sub(item, f"{{{DC}}}creator", a["author"])
        sub(item, "pubDate", format_datetime(a["published"], usegmt=True))
        if a["description"]:
            sub(item, "description", a["description"])
        # Date-only articles conservatively expire at 48 hours after local midnight.
        age_start = a["published"]
        if len(a["original"]) == 10:
            age_start = datetime.fromisoformat(a["original"]).replace(tzinfo=PACIFIC).astimezone(timezone.utc)
        if a["kind"] != "NewsArticle" or not now - timedelta(hours=48) <= age_start <= now:
            continue
        count += 1
        if count > 1000:
            raise ValueError("News sitemap exceeds 1000 entries")
        entry = sub(sitemap, f"{{{SM}}}url")
        sub(entry, f"{{{SM}}}loc", a["url"])
        news = sub(entry, f"{{{NEWS}}}news")
        publication = sub(news, f"{{{NEWS}}}publication")
        sub(publication, f"{{{NEWS}}}name", "Vegas Sidekick")
        sub(publication, f"{{{NEWS}}}language", "en")
        sub(news, f"{{{NEWS}}}publication_date", a["original"])
        sub(news, f"{{{NEWS}}}title", a["headline"])
    outputs = {"dispatch-rss.xml": serialize(rss), "news-sitemap.xml": serialize(sitemap)}
    for content in outputs.values():
        ET.fromstring(content)
    return outputs, count


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=ROOT)
    parser.add_argument("--check", action="store_true", help="Validate and compare without writing")
    args = parser.parse_args()
    now = datetime.now(timezone.utc)
    records = load(args.root, now)
    outputs, count = generate(records, now)
    for name, content in outputs.items():
        path = args.root / name
        if path.exists() and path.read_bytes() == content:
            continue
        if args.check:
            raise SystemExit(f"Out of date: {name}")
        temp = path.with_suffix(".xml.tmp")
        temp.write_bytes(content)
        temp.replace(path)
    print(f"Validated {len(records)} articles; RSS: {len(records)}, recent news: {count}")


if __name__ == "__main__":
    main()
