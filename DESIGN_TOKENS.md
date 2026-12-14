# Design tokens

Working v1.5a, pending calibrated art and typography; public source design documents are not embedded.
In `app/house/house.css`: limestone #F5EFE3, espresso #2E2019, linen #FFFAF1, walnut #68412C, saffron #CC842A, tanzanite #6046A5, garden #42543B. Text sits on opaque neutral surface and location uses a visible label as well as violet. Decorative scene light is local, not a UI theme swap.

Georgia and system sans are temporary and avoid initial font downloads for the house itself (the inherited production root still loads its build-hosted font family). 48–83 px responsive room/owner titles, roughly 17 px reading/control type and 48 px control targets. Focus rings visibly contrast. Keep spacing and switchable variables scoped to the house; don't modify the old site. The plain lowercase maker mark has a violet full stop; the creative lead supplies the final vector and licensed fonts. No tracing.

The entrance retains exactly the agreed name, sentence and two actions. Scene photos have their own compositional space so titles remain readable and order is stable across time states. Preserve the guest/owner's view/observer sequence and direct no-motion path. Actual imagery, scene switches and timings remain provisional. Test text at 200%, minimum width 320 CSS px and safe areas before launch.
