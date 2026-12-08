"""Validate generated Dispatch feeds and exercise generator edge cases."""
import importlib.util
from pathlib import Path
from datetime import datetime, timezone, timedelta
from email.utils import parsedate_to_datetime
import tempfile
import unittest
import xml.etree.ElementTree as ET

spec = importlib.util.spec_from_file_location("dispatch", Path(__file__).with_name("update-dispatch.py"))
dispatch = importlib.util.module_from_spec(spec)
spec.loader.exec_module(dispatch)


class GeneratorTests(unittest.TestCase):
    def test_age_and_type(self):
        now = datetime(2026, 12, 7, 20, tzinfo=timezone.utc)
        def record(slug, kind, hours):
            d = now - timedelta(hours=hours)
            return dict(url=dispatch.BASE + "/news/" + slug + "/", headline="A & B",
                        author="Kris Kidd", description="Test < text", published=d,
                        original=d.isoformat(), kind=kind)
        records = [record("recent", "NewsArticle", 2), record("review", "Article", 3),
                   record("old", "NewsArticle", 49)]
        output, count = dispatch.generate(records, now)
        self.assertEqual(count, 1)
        rss = ET.fromstring(output["dispatch-rss.xml"])
        self.assertEqual(len(rss.findall("./channel/item")), 3)
        self.assertEqual(rss.findtext("./channel/item/title"), "A & B")
        self.assertEqual(parsedate_to_datetime(rss.findtext("./channel/item/pubDate")), records[0]["published"])
        sitemap = ET.fromstring(output["news-sitemap.xml"])
        self.assertEqual(len(sitemap), 1)
        self.assertEqual(sitemap[0].findtext("{" + dispatch.SM + "}loc"), records[0]["url"])

    def test_parser(self):
        p = dispatch.Page('<link rel="canonical" href="https://vegassidekick.com/news/test/"><script type="application/ld+json">[{"@type":"NewsArticle"},{"@type":"Event"}]</script>')
        self.assertEqual(len(list(dispatch.nodes(p.schemas[0]))), 2)
        self.assertEqual(len(p.canonicals), 1)

    def test_empty_archive_rejected(self):
        with tempfile.TemporaryDirectory() as folder:
            with self.assertRaises(ValueError):
                dispatch.load(Path(folder), datetime.now(timezone.utc))

    def test_invalid_date(self):
        with self.assertRaises(ValueError):
            dispatch.date("2026-12-07T08:00:00")

    def test_exact_boundary(self):
        now = datetime(2026, 12, 7, 20, tzinfo=timezone.utc)
        d = now - timedelta(hours=48)
        record = dict(url=dispatch.BASE + "/news/boundary/", headline="Boundary",
                      author="Kris Kidd", description="", published=d,
                      original=d.isoformat(), kind="NewsArticle")
        self.assertEqual(dispatch.generate([record], now)[1], 1)
        self.assertEqual(dispatch.generate([record], now + timedelta(seconds=1))[1], 0)


if __name__ == "__main__":
    unittest.main()
