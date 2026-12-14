# Engineering decision register

| Date | State | Decision | Reason / tradeoff |
|---|---|---|---|
| 2026-12-14 | Implemented | Additive preview-only route group, default build excludes it | No replacement of the current site. Both branch push and app compilation have release guards, separate from preview access control. |
| 2026-12-14 | Implemented | Typed local content and shareable static URLs | Reuse one collection/item across rooms; no account/server/manual data-migration overhead now. |
| 2026-12-14 | Implemented | HTML and CSS first; dynamic lighting and map are optional | Direct links, keyboard and slow-network visitors should still get the work. Native dialog also preserves Escape/focus. |
| 2026-12-14 | Prototype | Visitor-local clock (no geolocation), native landscape/phone art direction, deterministic midday fallback | Follows the handoff proposal. One shared clock; fixed fictional-house time is an alternative if Una wants all visitors to see the same state. Scene calibration and time cutoffs stay provisional. |
| 2026-12-14 | Implemented | Room accents, motion and data survive reload; manual time lives only in the browsing session | Visitors can visit adjacent rooms under the same manual preview without a permanent override. |
| 2026-12-14 | Implemented | Public post links and sanitized metadata, cache on failure | Existing essay URLs are the source of truth; site still builds with failed feed. |
| 2026-12-14 | Deferred | Sanity, Three.js, GSAP, live activity, full record room | No current need for CMS/backend or animation framework. Reassess with the first approved content and use cases. |
| 2026-12-14 | Intentional gap | FloridaMan does not headline this slice | The direct overnight brief prioritizes the Library journey. Gallery demonstrates a real project; the eventual FloridaMan experience must use separately approved simulated data and evidence. |

Source precedence: Una's overnight scope, then working brand guide v1.5a, consolidated handoff v1.5 and atlas, then the design decision PDF v1.4 for history. Existing repo design files apply to the untouched older site. Phone/desktop SVG studies are test instruments, not a change of visual direction or approval of final art.
