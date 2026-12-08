# Vegas Dispatch publishing checklist

For every new or substantively revised article:

- [ ] Verify factual claims against original venue, artist, promoter or other attributable sources. Link the specific announcement where available; distinguish later corroboration from original reporting. Never invent a source, quote or firsthand experience.
- [ ] Use a visible named author with a link to the real author biography; Kris Kidd: /about/kris-kidd/. Identify reviews, analysis, news and promotional material accurately.
- [ ] Include visible Published and, when substantively revised, Updated dates using time elements with datetime values. Preserve original publication dates; do not refresh dates for template changes.
- [ ] Use NewsArticle for timely reporting, Article for reviews, analysis and evergreen guides. Include headline matching the visible article, description, representative image, datePublished, dateModified, author name and URL, publisher and canonical mainEntityOfPage. Validate JSON-LD and keep Open Graph dates consistent.
- [ ] Include links to /editorial/#standards and /editorial/#corrections and /dispatch-rss.xml. Record material factual corrections with dated correction notes. Disclose affiliate links, complimentary access and relevant conflicts.
- [ ] Add the article to /news/ and sitemap.xml. RSS is generated automatically from article schema; never reset original publication dates for ordinary edits.
- [ ] Check the Dispatch feeds GitHub Actions run. It generates news-sitemap.xml from NewsArticle entries published within the last 48 hours and removes expired entries. Do not remove older articles from the ordinary sitemap.
- [ ] Check canonical URL, indexability, internal links, mobile layout, image rights, and validate RSS and sitemap XML.
- [ ] Verify live deployment and use Search Console URL inspection as appropriate. Google News inclusion is automatic consideration, not guaranteed.

## Legacy source follow-up
- Blue Dot Fever: recover exact Pollstar dataset or original reporting before adding a source URL.
- May 7 Live Nation roundup: recover the original listings release.
- May 14 and May 19 roundups: linked related reporting where available; original announcement references remain to be recovered where absent.
- November Index update: internal calendar linked; verify underlying individual announcements if adding source citations.
- First-timer guide: recommendations are editorial; verify official show schedules and age rules before adding citations.
- Existing links in older event articles may expire; don't claim a current venue page was the original source without evidence.

## Feed automation
- Workflow: .github/workflows/dispatch-update.yml. Runs on relevant main pushes, hourly (minute 17 UTC), or manual dispatch. It tests, regenerates, validates, then commits only changed feed XML. No third-party Python packages or deployment credentials.
- Local generation: `python scripts/update-dispatch.py` (Python 3.9+ with timezone database; Windows may require tzdata). Tests: `python scripts/validate-dispatch.py`. Check freshness: `python scripts/update-dispatch.py --check`.
- Date-only legacy entries use midnight UTC in RSS for compatibility with the existing feed; new articles should supply actual timezone-aware timestamps. News sitemap expiration uses local midnight for date-only entries, conservatively.
- Failed run: inspect Actions logs, correct metadata or permissions, then rerun. Do not bypass validation. Concurrent main changes can cause a safe push rejection; rerun against the latest main.
- Verify Cloudflare deployment after the first bot commit. Workflow-generated XML can deploy separately from the article commit. Scheduled runs may be delayed by GitHub.
