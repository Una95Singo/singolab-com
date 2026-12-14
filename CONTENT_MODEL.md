# Content model and extension

- **Room**: stable ID, location in schematic, name, purpose, status, scene reference, accent defaults, collections and placements. A graph records connections. Directional routing, venue tiers and release-ready floor geometry can come later.
- **Scene**: camera perspective per mobile/desktop composition, image ratio/focal point, sparse daylight variants, optional ambient/foreground/mask/depth/model, transition capability and approval status.
- **Item**: one ID and URL for an article, project or physical object. Keep title, explanatory summary, source, publication status and media credit in the item. Project delivery stage and personal role are explicit rather than implied by a room label.
- **Collection**: ordered item references, independent of hosting room, with a direct URL. Attach to one or more rooms. Empty collections have no rendered row or static detail path.
- **Placement**: independent hotspot that references an item and has its own label and positions from the actual crop. Adding a shelf entry need not move a scene, and an item record does not set pixel geometry.

`courtyard-specimen` is one preview-only object referenced by Gallery and Garden. Editing its caption changes both. It claims no species, planting history or private location. Status `preview` is for non-sensitive fixtures in the separately gated engineering experience, not cleared content. Never put confidential data in these typed files. Before public release, project a cleared-only collection graph into the build and run a second output scan including thumbnails, sitemaps and JS/RSC.

Paths when opted in: `/house/`, `/house/explore/`, `/house/room/<id>/`, `/house/collection/<id>/`, `/house/item/<id>/`. Add to the manifest and typecheck/test; a redesigned architectural layout still needs creative art and placement approval. Existing public site URLs stay independent.
