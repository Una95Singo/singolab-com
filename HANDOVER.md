# Singolab 2.0 engineering handover · 14 Dec 2026

## What works
The opt-in branch is a functioning walk through the house, not a production redesign. Start at `/house/`, choose **Explore**, select **Library** on the floor plan, open **Oh my agent!**, follow **Read on Substack**, and return to the Library or home. The article opens in a new tab so the reading place is retained. Featured work goes to the Gallery study and links to a real permit-test guide. The Gallery and Garden share a single specimen record and collection URL. The Library shows current and legacy public writing, with stable collection and article paths. Keyboard and touch have the same text destinations as the hotspots.

I worked from brand v1.5a and the full agent handoff v1.5: design register, source notes, catalogue fixture, 19-page decision PDF and 49-reference atlas. The locked entrance hierarchy, courtyard orientation, visible current location and independent crops are preserved. The handoff reference assets stay outside both the source branch and preview; the pictures in the actual build are labeled schematic QA assets. This is a technical handoff to the creative director, not final art review.

## Run
```sh
npm ci
npm run test:house
npm run typecheck
SINGOLAB_HOUSE_PREVIEW=1 npm run dev
# Or compile with a public archive refresh attempt (falls back to cache):
npm run build:house
# Serve the out directory as static files; open /house/.
# A plain npm run build intentionally exports no house routes.
```

Branch: `feat/singolab-house-foundation` from main `e48b0f3`. Use `git log --oneline main..HEAD` for branch history. Use the private link delivered in chat for the deployed QA copy; it lives outside singolab.com. The existing production site, DNS, host configuration and main are untouched. The branch is safe to review without a replacement public build: [Cloudflare skip prefix](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/#skipping-a-build-via-a-commit-message) plus opt-in route compilation. No manual production deploy or merge is authorized.

## Verification
- Plain production export passed: `/`, `/resume/`, commentator demo, robots, sitemap and 404 remain; house HTML routes are absent. Preview export passed with all 23 generated pages, and TypeScript check passed. Eight targeted domain/integration tests passed; the handoff's own fixture was reviewed as a separate reference.
- Desktop Chromium and a 390 CSS px viewport in Chromium: entrance → floor plan → Library → article detail → return; verified canonical external link, current-location labels, Escape and focus return on the sheet, camera variants, and persistence of manual day selection when moving rooms. Captured 390 px phone entrance and 1363 px desktop Library. This is not an iPhone, Safari or VoiceOver certification.
- Dev-only local browser sample: 160–192 ms LCP at 390 CSS px, unthrottled, with schematic SVGs. A selected phone entrance asset is 2,059 raw bytes; a second lighting state can load after hydration when neutral first paint and local time differ. Recheck the combined initial image budget with final imagery, rather than treating this as a production Core Web Vitals pass.
- From built files using gzip level 6, referenced modern entrance scripts total ~113 KB vs ~110 KB legacy home (excluding its legacy `nomodule` polyfill; counting it puts the entrance at ~153 KB). These are compressed file estimates, not network measurements. No full 3D runtime or third-party tracking loaded.
- Repo `npm run lint` still asks for initial ESLint setup and was not treated as passing. Production compilation, strict TypeScript and custom tests ran. A standalone Playwright script is included for CI; in this container standalone browser install failed, so managed Chrome provided the browser evidence. Substack live ingest returned 403 here; I verified the target link, not the served article body. Cached known public metadata remains available.

## Next decisions
1. **P0 / Art handoff:** supply cleared entrance and Library compositions for both sizes, first with one locked midday plate, then matching morning/golden/night and one Library accent mask. Verify physical continuity, bounds and rights with the contract. No placeholder is approved for release.
2. **P0 / Coverage:** review the real plates on Safari/iOS, keyboard and VoiceOver; run throttled mobile LCP and JS/image budgets, add a configured lint job, exercise 200% text, real contrast and all fallback cases. Confirm comparative final-scene behavior before committing to a 3D runtime.
3. **P0 / Private preview and content clearance:** choose what should become public in the first release, confirm the canonical route migration/redirects and staging policy. Validate public/private separation and credits on final output. Do not ship the private Cellar in the same build.
4. **P1 / Editorial:** wire a network-verified Substack refresh in an approved build environment and add one real, cleared listening link/room. Keep public build output available if feeds fail. Replace the plant fixture only after botanical source review.
5. **P1 / Portfolio:** decide the first featured project beyond the existing study guide. FloridaMan can use a clearly simulated replay with supporting evidence, but needs its own acceptance and rights pass. Consider a CMS only once active editing warrants it.

See [architecture](ARCHITECTURE.md), [asset contract](ASSET_CONTRACT.md), [tokens](DESIGN_TOKENS.md), [content model](CONTENT_MODEL.md), [integrations](INTEGRATIONS.md) and [decision register](DECISIONS.md).
