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

## Baseline and deployment policy
This workflow is separate from the existing deploy and operations workflows.
Do not require its status for merging or deployment until its initial baseline
has been reviewed. Failures are visible, not suppressed. Existing deploy gates
remain unchanged. Historical hardcoded prices, Spotlight-only ticket validation,
old CTA branding, template exceptions and date-sensitive savings checks must be
reviewed rather than automatically changing current facts to make tests pass.
The runner labels these known review areas in its report.

## Scope
Static checks cover catalog and search prices, discount calculations, structured data,
closed-show leakage, ticket links, SEO metadata, media, guide rankings, mobile hero
markup, booking UI, internal links and Sidekick Index datasets. These checks do not
prove live ticket availability, browser rendering, or partner checkout attribution.
Add new scripts explicitly to the runner after reviewing side effects.
