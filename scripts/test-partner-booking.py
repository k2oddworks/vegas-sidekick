#!/usr/bin/env python3
"""Offline regression fixtures: valid partner, invalid provider/CTA/ref, missing widget."""
import unittest
from partner_booking import is_direct_partner, partner_errors

SLUG = "queen-selena"
URL = "https://sincityseats.com/shows/queen-selena?ref=vegassidekick"
RECORD = {"slug": SLUG, "page_path": "/shows/music/queen-selena/",
          "verification": "verified_sin_city_seats", "price_source": "Sin City Seats",
          "ticket_url": URL}
HTML = ('<section id="showtimes"><div class="scs-dates" data-show="queen-selena" '
        'data-ref="vegassidekick"></div><script src="https://sincityseats.com/js/scs-dates.js"></script>'
        '<a href="#showtimes" class="cta vs-ticket-primary">Get Tickets</a>'
        '<a href="' + URL + '">Book</a></section>')

class PartnerTests(unittest.TestCase):
    def test_valid(self):
        self.assertEqual(partner_errors(RECORD, HTML), [])
    def test_metadata_corruption_is_still_protected(self):
        bad = dict(RECORD, verification="verified_spotlight", price_source="Spotlight")
        self.assertTrue(is_direct_partner(bad))
        self.assertIn("wrong provider authority", partner_errors(bad, HTML))
        self.assertFalse(is_direct_partner({"slug": "carrot-top", "verification": "verified_spotlight"}))
    def test_legacy_record(self):
        bad = dict(RECORD, spotlight={"affiliate_url": "https://spotlight.vegas/shows/tribute/queen-selena/ref/vegassidekick"})
        self.assertIn("legacy Spotlight URL remains in active record", partner_errors(bad, HTML))
    def test_legacy_fallback(self):
        bad = HTML.replace(URL, "https://spotlight.vegas/shows/tribute/queen-selena/")
        self.assertIn("missing tracked Sin City Seats fallback", partner_errors(RECORD, bad))
    def test_missing_ref(self):
        self.assertIn("missing tracked Sin City Seats fallback", partner_errors(RECORD, HTML.replace("?ref=vegassidekick", "")))
    def test_missing_widget(self):
        self.assertIn("missing or incorrect tracked calendar", partner_errors(RECORD, HTML.replace('data-show="queen-selena"', 'data-show="wrong"')))
    def test_primary(self):
        self.assertIn("primary CTA must open the on-page booking calendar", partner_errors(RECORD, HTML.replace('href="#showtimes"', 'href="' + URL + '"')))
if __name__ == "__main__":
    unittest.main()
