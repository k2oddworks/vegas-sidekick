# VS_CHAT_CONTEXT.md — Vegas Sidekick Living Project Context

**As of:** October 9, 2026
**Purpose:** Living source of project context, decisions, operating rules, architecture, and lessons learned for ChatGPT/Codex or any future AI collaborator working on Vegas Sidekick.

> This file is not the coding-agent instruction file. `AGENTS.md` should eventually contain concise execution rules for coding agents. This file records what Vegas Sidekick is, how it currently works, what has already been decided, and the context needed to avoid repeating old mistakes.

---

## 1. What Vegas Sidekick Is

Vegas Sidekick (`vegassidekick.com`) is a Las Vegas show-discovery and ticket-affiliate site. The business helps visitors choose Vegas shows, compare options, understand differences and value, and hand off ticket purchases through Spotlight.Vegas affiliate links.

Founder / Chief Experience Officer: **Kris Kidd**.

Mascot: **Spike**, a compact green ribbed cactus with white sunglasses. The approved 2027 identity, creative palette, slogans and canonical assets are documented in `BRAND.md`; that reference supersedes older mascot descriptions.

The site should feel like advice from a knowledgeable Vegas local who works in tickets, not a generic tourism portal or ticket marketplace.

### Revenue model

Primary revenue comes from affiliate commissions on Spotlight.Vegas ticket links using the Vegas Sidekick referral path:

`/ref/vegassidekick`

Never invent, guess, or fabricate an affiliate URL. If the correct ticket URL is not known or verifiable, flag it.

---

## 2. Brand Voice — Non-Negotiable

2027 direction: **The Insider With a Weird Side** — bold modern surrealism with selective retro influence in marketing; credible, functional website UI. See `BRAND.md` for the governing design standard.

The governing brand reference is the **Vegas Sidekick Brand Bible**, especially Section 3 Voice & Tone and its Do/Don't guidance.

### One-Line Test

Before shipping customer-facing copy, ask:

> **Would a Vegas local who works in tickets actually say this to a friend?**

### Voice characteristics

- direct
- useful
- warm
- practical
- numbers-first when relevant
- dry humor when natural
- comfortable stating practical caveats
- never PR-sounding
- never generic travel fluff

### Never invent firsthand experience

Do not write that Kris attended, saw, sat in, tested, experienced, or personally witnessed something unless Kris explicitly said so.

### Avoid unsupported urgency and trust theater

Do not use claims such as:

- “Selling fast”
- “Prices may increase”
- “Book early” unless tied to a real, verified reason
- “No hidden fees”
- “Zero hidden fees”
- “Secure booking”
- “Instant delivery”

Do not add fake countdowns, fake scarcity, fake review signals, or generic conversion-pressure copy.

### Freshness wording

Prefer one concise visible freshness signal near the Kris author card:

**Show info confirmed September 2026**

Avoid repetitive customer-facing “price checked on...” language unless the date itself adds value.

---

## 3. Repository and Deployment

GitHub repository:

`k2oddworks/vegas-sidekick`

Default branch:

`main`

The site is a largely static site deployed through Cloudflare.

### Critical deployment lesson

There is/has been a GitHub Actions workflow named similarly to **Deploy to Cloudflare Workers** that can report failure while the actual site changes still deploy successfully through the site's normal Cloudflare path.

**Never conclude that production is not live solely because that GitHub Actions workflow failed.**

When reporting work:

- “merged to `main`” is safe when verified
- “going through the normal deployment path” is safe
- only claim something is actually live after independently verifying production when that verification matters

---

## 4. Current Show-Page System

The current canonical show-page system uses:

- `shows/magic/nathan-burton-comedy-magic/index.html` as the current show-page benchmark / model
- `SHOW-PAGE-BENCHMARK.md` as the governing detailed UX / copy / seating specification
- `AGENTS.md` as the concise coding-agent execution guide
- `scripts/canonicalize-show-pages.py` is a legacy migration helper only; it is guarded and should not be used to rewrite current active show pages
- `assets/show-canonical.css`
- `assets/show-canonical.js`

Older `vegas-the-show-TEMPLATE.html`, `absinthe-BENCHMARK.html`, Carrot Top, and V Theater examples are legacy references only when they do not conflict with the Nathan Burton benchmark.

Do not redesign show pages from scratch when adding or rebuilding a show. Reuse the established system.

### Standard customer-facing section flow

Current canonical show pages generally use:

1. Hero
2. Five quick facts (location first)
3. Ticker
4. Sticky section navigation
5. What is [Show]? descriptive overview
6. Photos
7. Quick Take + compact Good Fit
8. Showtimes / booking module
9. Official trailer when verified
10. Interactive seat guide where useful
11. FAQ
12. Related shows
13. Next useful click
14. Author / freshness / disclosure
15. Final CTA
16. Mobile sticky ticket bar

**Locked copy rule:** Hero and Quick Take must not duplicate or lightly paraphrase each other. Hero answers what the show is; Quick Take answers whether it is worth seeing and who it makes sense for. Good Fit belongs inside Quick Take as a compact callout, not in a second later section.



### Nathan Burton benchmark decisions — locked September 9, 2026

Nathan Burton is the new model for active show product pages. The important decisions are system-level, not Nathan-specific facts:

- Keep honesty positive. Do not use recurring **Think twice / downside / honest downside** sections.
- **Good to know** is optional and only for real useful facts; never relabel rejection copy.
- **Good Fit** should be positive and compact. It lives inside Quick Take; on desktop it uses the compact horizontal treatment. Do not repeat it later in a separate **Who it fits best** section.
- **Kris’s take** should reinforce a useful reason to choose the show, not inject generic doubt or tell the customer they may want a different category.
- Do not use **tradeoff** in customer-facing copy. Explain what each option offers.
- Do not describe a show or seat as interactive, in the action, likely to be selected, etc. unless Kris explicitly confirms it.
- **Booking tip** is optional. Keep it only when it gives a concrete show-specific action; remove generic filler.
- Use **Start time / Start times**, never “Typical start.”
- Prefer **See available dates & times →** for schedule inventory links.
- Preferred price line: **Tickets start at $X. Other price points may be available.**
- Keep one visible freshness signal near the author card: **Show info confirmed Month YYYY**. Exact dates remain in structured metadata.
- Do not narrate obvious UI behavior (for example, telling users to look at photos).
- Photo lightboxes should support desktop previous/next, keyboard arrows, mobile swipe, and image count. Odd-aspect images must not break desktop gallery layout.
- Seating charts are **room-based reusable layouts**: preserve real geometry, reuse one room across shows, use row slabs when exact seat counts are unnecessary, keep physical zone names separate from Sweet Spot / Our Pick labels, and show mobile tap feedback immediately in view.
- Do not add generic seating disclaimers. Add a warning only when there is a real unusual limitation the customer needs to know.
- Useful seating layouts may also generate a matching static gallery chart from the same geometry/data.
- Nathan Burton Theater reusable implementation lives in `data/seat-layouts/nathan-burton-theater.json`, `assets/seat-layouts/nathan-burton-theater.css`, `assets/seat-layouts/nathan-burton-theater.js`, and `images/nathan-burton-theater-seating-chart.svg`.

### Structured data

For active shows:

- use appropriate `Event` / `EventSeries` schema
- `offers.price` must be a **bare number**, never `$62`
- do not fabricate schedules that cannot be safely represented
- closed archives should not carry active Event/EventSeries schema

Use the repo’s schema audit before shipping changes that affect show facts.

---

## 5. Ticket CTA Design Decision

As of September 8, 2026, the sitewide **primary ticket-purchase CTA color is Warm Amber**.

Core treatment:

- fill: `#FFB000`
- text: near-black / dark charcoal (`#171225` currently used)
- pink remains a Vegas Sidekick brand/accent color

The Warm Amber rollout covered primary ticket actions sitewide. Do **not** globally replace pink branding, newsletter treatments, decorative accents, or logo colors.

A recurring audit exists to help prevent primary ticket buttons from drifting back to inconsistent colors.

---

## 6. Mobile Hero System

A full active-show mobile hero audit was completed across **71 active show pages**.

### Problem solved

A universal `object-fit: cover` treatment was cropping wide promotional artwork, including titles, logos, and performers.

### Current default

The preferred mobile hero mode is **safe**:

- full hero artwork remains visible with `object-fit: contain`
- the same image fills the surrounding frame as a softened / darkened blurred background
- per-show focal positioning remains available
- desktop hero behavior remains separate

Data-backed records may express this concept as:

```json
"mobile_hero": {
  "fit": "safe",
  "position": "center center"
}
```

### Current global mobile refinement

The latest global safe-mode treatment intentionally:

- avoids a heavy “card in a box” look
- uses restrained rounded corners
- uses subtle shadow / outline
- keeps enough cushion around artwork
- does not shrink wide promotional art too aggressively

The global default is considered **finished** unless a real recurring problem emerges. Fix individual odd aspect-ratio shows through per-show focal positioning rather than endlessly retuning the global system.

Permanent audit:

`scripts/audit-mobile-show-heroes.py`

---

## 7. Show Database — New Operational Direction

The project is moving away from one JSON file per show toward a **Vegas Sidekick Show Database**.

### Why

The goal is not merely clean developer architecture. The goal is a business-friendly operational source of truth that Kris or a future owner can inspect and edit in one place.

### Current master dataset

`data/show-database.json`

A spreadsheet-style internal interface exists at:

`/admin/show-database/`

The interface has been merged to `main`.

### V1 interface capabilities

The current Show Database UI includes concepts such as:

- spreadsheet-style table
- search
- filters
- sorting
- Active / Closed / Needs Review views
- multi-row selection
- bulk editing concepts
- show detail drawer
- local draft persistence
- JSON export
- live-page link

### Important limitation

Direct secure **Save to GitHub / update the live site** is not yet considered safely connected.

The existing admin GitHub OAuth implementation was found to contain a credential embedded in repo code. Do **not** build new write capabilities on that authentication path without securing it first.

### Desired long-term Show Database behavior

The database should become the operational control center for:

- show status
- Vegas Sidekick price
- regular/list price
- schedule
- dark days
- venue / showroom
- runtime
- age guidance
- ticket URL
- media
- trailer
- restrictions
- verification date and source

It should **not casually overwrite editorial judgment**, including:

- Kris’s Take
- Good Fit / Good to Know
- rankings
- guide inclusion
- editorial verdicts
- subjective recommendations

### Verification states

A useful long-term pattern is to distinguish:

- verified by Kris
- verified from Spotlight
- stale / old verification
- unverified
- conflicting source

The prior per-show JSON pilot established the value of provenance. Preserve that lesson in the Show Database architecture.

---

## 8. Spotlight as Operational Ticketing Source

As of September 8, 2026, Spotlight’s public show pages are used as an operational source for current ticketing facts where Spotlight explicitly publishes them.

Facts suitable for reconciliation include:

- current Vegas Sidekick starting price
- regular/list price when shown
- schedule
- dark days
- multiple showtimes
- venue / showroom
- runtime
- age guidance
- canonical Spotlight ticket URL

### How reconciliation works

The system can read Spotlight’s **public HTML pages** without a private API:

1. start from a known Spotlight show URL
2. request the public page
3. parse labeled page fields
4. normalize them into Vegas Sidekick data
5. compare with current site values
6. update only fields that are safe to own

This is web-page parsing, not private API access.

### Important caution

Spotlight HTML is presentation markup, not a stable machine API. Its formatting can vary, for example:

- `2 hours` vs `120 minutes`
- schedules with omitted AM/PM
- multiple prices rendered compactly
- changes in markup

Therefore:

- never blindly trust raw scraper output
- normalize and validate
- do not bypass authentication, CAPTCHAs, blocks, or other access controls
- keep request frequency reasonable

### September 8 reconciliation

A full reconciliation matched **71/71 active shows** to Spotlight product pages with zero fetch failures during that run.

The pass updated the Show Database and customer-facing factual surfaces, including price/schedule/runtime/age/venue where available, and propagated changed prices to linked customer pages.

The broader lesson matters more than the exact counts: **the Show Database should be reconciled against the actual ticketing source before being treated as authoritative.**

---

## 9. Catalog JavaScript Failure — Important Lesson

After the Spotlight reconciliation, the root `/shows/` page displayed **0 shows** while category pages appeared mostly normal.

### Root cause

Venue names containing apostrophes were inserted into single-quoted JavaScript object literals without safe escaping, breaking the entire catalog array.

Affected examples included:

- X Burlesque / Bugsy’s Cabaret
- Tournament of Kings / King Arthur’s Arena

A single malformed record can cause the entire browser-side grid to fail and show zero results even when the HTML document itself loads.

### Permanent rule

Any process that writes data into JavaScript literals must **serialize safely**. Do not construct JS data with naive string interpolation.

Permanent safeguard:

`scripts/audit-catalog-js-syntax.py`

The Operations workflow now includes catalog JavaScript syntax checking so this class of failure is treated as a P0 accuracy issue.

---

## 10. Active vs Closed Shows

Closed show pages should generally **remain online as archives**.

### Closure policy

When a show closes:

- remove it from active catalogs
- remove active ticket CTAs
- remove active Event/EventSeries schema
- add appropriate closure treatment
- keep the canonical URL/page alive
- update guides and related modules where necessary
- do not delete the page merely because the show closed

Known closed archives include:

- Mad Apple
- David Goldrake’s current Vegas run

Mad Apple previously leaked back into `/shows/` after its archive page had already been correctly closed. A permanent audit now checks for closed shows remaining in active catalog data.

Permanent safeguard:

`scripts/audit-closed-show-catalog-leaks.py`

---

## 11. Internal Linking System

Vegas Sidekick now has a deliberate internal-linking baseline rather than ad hoc link insertion.

### Philosophy

- contextual, not confetti
- links should help the visitor choose the next useful page
- do not invent relationships
- do not change categories merely to satisfy a link target
- do not automate rankings or subjective recommendations

Current reusable tooling includes:

- `scripts/full-internal-link-build.py`
- `scripts/run-full-internal-link-build.py`
- `scripts/audit-internal-links.py`

A prior completed baseline brought tracked show, guide, Dispatch, venue, category, and hub pages to zero internal-link review candidates and zero broken contextual targets at that time.

New content should preserve this standard.

---

## 12. SERP Metadata System

A deterministic metadata cleanup was completed across canonical/indexable pages to reduce duplicate formulaic titles and weak descriptions.

Reusable tooling includes:

- `scripts/optimize-serp-metadata.py`
- `scripts/optimize-site-serp-overrides.py`
- `scripts/audit-serp-metadata.py`

Goals:

- unique enough to stand apart from competing pages
- factual
- category-aware
- useful for CTR
- no templated spam feel

Do not mass-rewrite metadata without preserving page intent and verified facts.

---

## 13. Content / Link Hygiene

Reusable audit:

`scripts/audit-content-link-hygiene.py`

It checks for issues such as:

- banned / stale urgency copy
- stale presale / on-sale language
- old freshness wording
- internal links pointing to redirect sources
- broken local href/src targets

Do not reintroduce retired wording simply because an older template or source document contains it.

---

## 14. Operations System

Priority order:

- **P0 Accuracy**
- **P1 Revenue**
- **P2 Growth**
- **P3 Enhancement**

Known P0 accuracy problems take precedence over discretionary P3 polish.

### Current recurring Operations audits

`.github/workflows/operations-audits.yml`

Current categories include:

- Event/EventSeries schema
- site health
- SERP metadata
- content/link hygiene
- internal linking
- media inventory
- mobile show heroes
- closed-show catalog leakage
- ticket CTA consistency
- catalog JavaScript syntax

### Automation philosophy

Fully deterministic checks can enforce mechanical rules.

Examples:

- broken paths/images
- malformed schema
- bad numeric price format
- duplicate metadata
- closed-show leakage
- syntax errors
- missing hero treatment

Human judgment remains required for:

- rankings
- Kris’s Take
- Good Fit / Good to Know
- guide inclusion
- subjective editorial copy
- disputed source facts
- whether a third-party claim is trustworthy

---

## 15. Media Rules

Use real existing photography and show/event assets.

Do not generate fake event imagery for actual show pages.

Do not duplicate the same photo merely to hit an image count.

Do not expose internal notes such as “needs five photos” or asset-count commentary to customers.

Video trailers:

- official YouTube embeds only
- never guess a video
- never re-host a guessed trailer

A media audit exists at:

`scripts/audit-show-media.py`

There are still many active shows with relatively thin show-specific image inventories. Treat media work as opportunity-based rather than a requirement to force an arbitrary count everywhere.

---

## 16. Guides

Guides are not disposable SEO listicles. They should help a visitor make a decision.

Current principles:

- rankings must be intentional
- factual claims must stay synced with show status and price changes
- if a ranked show closes, remove or contextualize it appropriately
- “cheapest,” “from $X,” and similar claims require maintenance
- internal links should lead naturally into relevant show pages

VEGAS! The Show is currently intended as the #1 recommendation on the first-timers guide.

Newsletter signup:

- mid-article signup is preferred when it fits the reader flow
- avoid an awkward text CTA disconnected from the actual signup form

---

## 17. Vegas Dispatch

The current Dispatch benchmark is the **Activate Town Square** article treatment.

For Dispatch rebuilds:

- prioritize upcoming/current stories before archival material
- preserve and verify actual reporting
- use real assets
- strong mobile hero
- quick facts where useful
- ticker
- sticky section navigation
- scannable structure
- mid-article Spike newsletter signup
- useful internal links
- Kris Kidd avatar/byline
- appropriate NewsArticle/Breadcrumb/FAQ schema

### Kris’s Take

Include **🌵 Kris’s take** only when there is a meaningful editorial observation.

It may be drafted in Kris’s voice using known Vegas/ticket/event context, but must not invent firsthand attendance or personal experience.

Remove stale presale/on-sale language and unsupported urgency.

---

## 18. Show Facts — Never Guess

For any show, do not invent:

- price
- regular/list price
- Spotlight affiliate URL
- schedule
- dark days
- dated schedule phases
- age rule
- runtime
- venue / showroom
- show status
- trailer

When a fact is uncertain, stale, or conflicting, surface the uncertainty instead of filling the gap with a plausible guess.

---

## 19. Past Structured-Data Pilot — Lessons to Keep

Before the Show Database pivot, four per-show JSON pilots were built for:

- Carrot Top
- VEGAS! The Show
- Mystère
- The Wizard of Oz at Sphere

Those individual JSON files were later deliberately deleted when the project shifted toward the master Show Database.

The old files are no longer the architecture, but the pilot taught several useful lessons:

- schedule structures must support dated phases
- schedules may contain multiple showtimes per day
- some shows genuinely have variable schedules
- structured data and visible copy need separate safe render paths
- provenance matters
- customer-visible text should not be modified with broad regex that can corrupt JSON-LD
- schema should refuse unsafe schedule representation rather than inventing one

Preserve these lessons in future database/sync work.

---

## 20. Current Notable Show Facts / Edge Cases

These are examples of why the data model needs to support more than a simple weekly schedule:

### VEGAS! The Show

Had a verified dated schedule transition in September 2026, demonstrating the need for schedule phases rather than one permanent weekly time.

### Mystère

Uses multiple showtimes on active days and dark days on others.

### Wizard of Oz at Sphere

Uses a variable schedule and has meaningful age/ticket/sensory restrictions. Do not fabricate a weekly recurring EventSchedule for a genuinely variable booking calendar.

### MJ Live

Has had venue/date transition behavior that may require dated product/venue phases rather than treating one location as simply “wrong.”

---

## 21. Customer-Facing Catalogs

The root all-shows page is:

`/shows/`

Category catalogs live beneath the show category routes.

Because catalog arrays are browser-side JavaScript, validate JavaScript syntax after automated factual propagation.

Category pages may use separate arrays from the root catalog, so one page working does **not** prove all catalogs are healthy.

---

## 22. Admin / Authentication

The existing `/admin/` system uses GitHub-backed administration / Decap-related infrastructure.

A security issue was identified in the existing OAuth worker implementation: a credential appears embedded directly in repository code.

Until fixed:

- do not extend that exact auth path for new sensitive write features
- do not assume the current Show Database can safely commit production changes from the browser
- secure authentication before wiring database edits directly to GitHub/main

---

## 23. Working Style With Kris

For meaningful repo/site work, explain the proposed approach before making broad changes unless Kris has already clearly authorized the implementation.

Clear implementation authorization includes language such as:

- “do it”
- “go for it”
- “make it live”
- “push to live”
- “build it”
- “go ahead”
- a direct explicit request to create/rebuild/update

Kris prefers quality over rushing customer-facing work and wants ideas stress-tested rather than automatically agreed with.

When reporting technical work, explain the practical effect in plain English.

---

## 24. High-Value Next Directions

Do not automatically begin these without authorization, but current strategic directions include:

- finish secure persistence for the Show Database
- make the Show Database the true operational source of show facts
- add safe reconciliation/change-review against Spotlight
- conversion audit and measurement
- Search Console opportunity engine
- venue hub strengthening
- media improvements on priority shows
- continue guide ecosystem development
- maintain Dispatch quality and freshness

For mobile heroes, prefer spot-checking unusual aspect ratios and adjusting per-show focal positions rather than redesigning the global treatment again.

---

## 25. File Roles Going Forward

### `VS_CHAT_CONTEXT.md`

This file.

Use it as the **living project memory / current-state briefing**.

Update it when a decision materially changes how Vegas Sidekick should be built or operated.

Examples worth recording:

- architecture changes
- permanent design decisions
- new source-of-truth rules
- deployment lessons
- closed-show handling
- major recurring audits
- important failure modes
- editorial rules

Do not clutter it with every commit or tiny one-off visual tweak.

### `AGENTS.md` — future

Should contain concise, execution-oriented instructions for AI coding agents:

- what to read first
- commands/audits to run
- forbidden guesses
- deployment/branch rules
- canonical templates
- safe editing practices

Keep agent instructions separate from this broader project context.

---

## 26. Final Rule

Vegas Sidekick should become **more accurate, easier to operate, and easier for a future owner to understand over time**.

When choosing between clever automation and trustworthy operations, choose trustworthy operations.

When choosing between more copy and clearer information, choose clearer information.

When data conflicts, do not guess.


---

## Show Decision Cards

The customer-facing decision aids use these labels:

- **Good fit** — who the show is genuinely a match for. This is the core fit treatment and belongs inside Quick Take as one compact callout.
- **Good to know** — optional; include only for useful, show-specific context. Omit it rather than use category filler.
- **Booking tip** — optional; use only for a concrete seat, timing, or booking action.

Do not create a second later **Who it fits best** / **Good fit** section. Do not use the old labels `Book it if…`, `Know this first`, or `Best practical angle`. Do not fill these cards with generic category filler. If there is no genuinely useful, show-specific Good to know or Booking tip, omit it.


---

## Savings / Discount System — current as of October 9, 2026

Savings are a conversion feature **only when the starting-price comparison is source-verified**. The complete chronological record of the Stage 1–5 rollout, reconciliations and Spotlight source examples is in `docs/staged-savings-rollout.md`.

### Rules and product treatment

- **Canonical data:** `data/show-database.json` owns `our_price`, nullable `regular_price`, `price_source_last_checked_on` and calculated `savings_amount`, `savings_percent`, `is_deal`. Reconcile actual source prices first; never hand-invent a list price or a verified-on date.
- **Qualifying deal:** verified `regular_price - our_price >= $5`. If the comparison is missing, unreliable or under $5, show the ordinary starting ticket price without discount marketing.
- **Compact savings ($5–$19):** show the dollar amount first, using the existing restrained amber savings styling.
- **Large verified savings ($20+):** use the approved lime-green treatment modeled by `shows/music/all-shook-up/index.html`: hero comparison, compact mobile sticky savings reminder, and large final savings banner **before** the primary Warm Amber `#FFB000` Get Tickets action. Do not replace the purchase CTA color with green.
- **Starting-price honesty:** a comparison is between listed starting ticket prices, not a guarantee for every performance, seating section or checkout.
- Do not add countdowns, fake scarcity, invented percentage claims, inflated comparisons or unverified exclusive-deal language.

### Stage 5 — self-healing category cards

- `assets/catalog-savings.js` uses live active records from the Show Database; it **no longer has a hand-maintained green-show allowlist**.
- The category cards update their visible current price, struck-through regular price and savings badge after the database loads and whenever their grid rerenders. Old badges are changed or removed if the database comparison changes.
- **Large category-card claims** require an explicit `price_source_last_checked_on` no more than **30 days** old; absent/expired checks suppress that catalog-card discount. Smaller qualifying deals retain their compact treatment.
- This does **not** rewrite the underlying static category `SHOWS` price literals, the show pages, the Deals-page HTML, or other price references. Price changes still require sitewide reconciliation.
- October 9 corrections included Atomic Saloon's Adult Shows card at **$100**, with no unsupported regular-price comparison.

### Freshness safeguards and audit coverage

- **Do not confuse client-side suppression with sitewide automatic removal.** Large show-page banners remain static and are **not** hidden automatically when the evidence expires. The freshness audit warns after **14 days** and fails after **30 days**; a failure requires source re-verification or removal/correction of the claim.
- As of October 9, 2026, after the full discount review: **22** active show pages carry large lime-green savings banners and **46** active shows appear in `/shows/deals/`. These are a dated snapshot, not permanent totals.
- Permanent checks: `scripts/audit-savings-system.py`, `scripts/audit-final-savings-banners.py`, `scripts/audit-price-reconciliation.py`, `scripts/audit-savings-freshness.py`, and `scripts/audit-category-catalog-prices.py` (all seven category catalogs; 108 card-price references at Stage 5). The existing `.github/workflows/savings-audit.yml` runs these and checks `assets/catalog-savings.js` syntax.
- Verification of a ticket price is distinct from the visible author-card `Show info confirmed Month YYYY` label; never refresh either signal without checking the relevant information.
- Existing Sidekick Index historical price snapshots retain their historical values. Booking affiliate URLs remain verified and unchanged unless the destination itself has been rechecked.

### Approved mobile ticket purchase layout — Option 1

As of September 8, 2026, show-page hero ticket purchase modules use the Option 1 treatment on mobile:

- show facts/chips remain immediately above the purchase area
- current price, struck-through regular price, and `Save $X` are grouped compactly
- the primary Warm Amber `Get Tickets →` action is a full-width **rounded pill**, not a tall rectangular block
- do not repeat the same savings math in a separate white `Sidekick deal` explanation box
- custom benchmark pages must visually match the same treatment even when their underlying hero markup differs
- the mobile sticky bottom CTA remains compact and separate from the hero purchase module

---

## Good to Know social-series reference

Vegas Sidekick's recurring **Good to Know** social series is governed by `GOOD-TO-KNOW.md`.

- It is the customer-service social layer for verified show changes that affect planning or booking: start times, venue moves, return dates, performance-day changes, meaningful added dates, closing dates and similar material updates.
- It is distinct from **Vegas Dispatch**, which is the editorial/news product.
- Use approved repo photography, artwork, show logos and Vegas Sidekick branding exactly as supplied. Do not generate replacements or lookalikes.
- Store recurring series assets under `/images/good-to-know/`.

The social series is separate from the optional **Good to know** information card used on show pages. The shared name does not change show-page rules: only use that page card when there is a genuinely useful buyer fact.



---

## Sidekick Index — Current Reference System (October 3, 2026)

The canonical Sidekick Index specification now lives in `SIDEKICK-INDEX.md`. Read that file before structural work on any `/sidekick-index/` page.

Current public system:

- `/sidekick-index/` — overview / reference hub
- `/sidekick-index/headliners-residencies/` — major headliners, residencies and notable limited engagements
- `/sidekick-index/show-price-index/` — dated advertised starting-price comparison
- `/sidekick-index/touring-shows-concerts/` — visiting concerts, touring productions and short-run events outside the major headliner calendar and regular show catalog

Shared reference-page navigation and the shared email signup placement are owned by `components/sidekick-index-shell.js`.

Current data sources include:

- `data/reference/headliners-residencies.json`
- `data/reference/touring-shows-concerts.json`
- dated files under `data/show-price-index/`

The classification boundary matters: regular recurring Vegas productions remain in the normal show catalog; major residencies/headline engagements go in Headliners & Residencies; shorter visiting events and the expanded smaller/mid-size venue calendars go in More Touring Shows & Concerts. Avoid duplicating an event across both calendars by default.

The touring index expanded to 12 venues on October 3, 2026, including House of Blues, 24 Oxford, Fremont Country Club, Backstage Bar & Billiards, Swan Dive, The Space, AREA15, Hard Rock Live, The Smith Center, Downtown Las Vegas Events Center and Notoriety Live in addition to Brooklyn Bowl.

Mobile horizontal scrolling is now a locked Sidekick Index UX rule. Overflowing pill rails must allow the final item to become fully visible, use trailing space and a subtle edge fade, and show `Swipe for more →` only when additional content actually exists. Month-jump rails follow the same principle. The Show Price Index wide table uses a visible `Swipe table →` cue on mobile.

Do not treat this section as the full spec; `SIDEKICK-INDEX.md` is the maintained source of truth.


## Location-first quick facts — approved December 2, 2026

Every active show page uses the approved Mat Franco location treatment: a solid Sidekick lime (#C6F22E) hero property pill with dark text and a decorative location pin (`chip chip-location`), followed by five quick facts (`wrap facts-grid facts-with-location`). Location comes first, then starting price, start time(s), runtime and age guidance. Use the short recognizable property name, with the actual theater/showroom as secondary text (`fact fact-location`); for standalone venues use the venue name and a verified address or useful secondary detail. Preserve all existing factual qualifications. Desktop uses five columns with a pale-lime location cell; mobile at 800px and below uses a full-width lime location row followed by a 2×2 grid. Reuse `assets/show-canonical.css?v=8` or its current successor, not per-page styles. Do not add location to the sticky purchase bar. Mat Franco is the visual reference for this component; Nathan Burton remains the overall benchmark. Closed pages are excluded.
