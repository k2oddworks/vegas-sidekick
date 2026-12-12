# Website Quality Checks

The consolidated workflow runs on pushes to main, pull requests targeting main,
manual requests, and daily at 22:30 UTC (2:30 PM Pacific standard time, 3:30 PM daylight time).
It runs 28 existing audit scripts, Dispatch generator tests, and Node syntax checks
for shared JavaScript assets. Every check runs even if an earlier check fails.
The Actions summary and downloadable artifact include individual exit codes and logs.

Run locally from the repository root with Python 3.12 and Node 24:
```sh
python3 scripts/run-website-quality.py
```
The report defaults to qa-results/; set VS_QA_REPORT_DIR to use another directory.
Legacy media/internal-link audits may generate local Markdown reports. The CI job
has read-only repository permissions and never commits, deploys or modifies production.

## Mandatory deployment policy
The main Cloudflare workflow now runs the same ten critical audits plus shared
JavaScript syntax checks before asset generation and Wrangler deployment.
Any nonzero exit blocks deployment; no continue-on-error or bypass is configured.
The legacy Force Deploy workflow has been retired. Use the main deployment
workflow's manual trigger on main. Existing production remains unchanged when
checks fail. The full 28-audit workflow remains independent for diagnostics.

Mandatory checks:
- scripts/audit-ticket-links.py
- scripts/audit-closed-show-catalog-leaks.py
- scripts/audit-search-prices.py
- scripts/audit-category-catalog-prices.py
- scripts/audit-event-schema.py
- scripts/audit-site-health.py
- scripts/audit-catalog-js-syntax.py
- scripts/audit-catalog-discounts.cjs
- scripts/audit-guides.cjs
- scripts/audit-sidekick-index-datasets.py
- Node syntax checks for shared assets and components.

Run the mandatory subset locally: `python3 scripts/run-website-quality.py --critical`.
The initial full run found existing failures, including the Spotlight-only ticket
validator, pricing, schema and site health. These critical checks intentionally
block releases until defects and partner-specific validation rules are resolved.
Do not change verified show facts merely to satisfy historical checks. Other
legacy styling, freshness, and template checks remain report-only for deployment.
The runner's review-only notes are explanatory, never a bypass of a mandatory check.

## Scope
Static checks cover catalog and search prices, discount calculations, structured data,
closed-show leakage, ticket links, SEO metadata, media, guide rankings, mobile hero
markup, booking UI, internal links and Sidekick Index datasets. These checks do not
prove live ticket availability, browser rendering, or partner checkout attribution.
Add new scripts explicitly to the runner after reviewing side effects.
