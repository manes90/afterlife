# Steering — Structure & Style

- `app/` holds the whole product. `app/js/crypto.js` (crypto only),
  `app/js/store.js` (persistence only), `app/js/app.js` (UI only).
  Keep those boundaries: UI code never touches WebCrypto directly,
  storage code never touches the DOM.
- Functions small, named for what they do. Early returns, no nesting
  deeper than two levels where avoidable.
- CSS: one file, custom properties at the top, dark candlelight theme.
  Amber `#e8a33d` accent on near-black `#0d0b09`. Serif display
  (Georgia, 'Times New Roman', serif) for headings; system sans for body.
- Accessibility: real `<button>`s and `<label>`s, focus-visible outlines,
  `prefers-reduced-motion` respected, contrast ≥ 4.5:1 for body text.
- Every new feature updates the spec (`requirements.md` / `tasks.md`)
  first, code second. Spec-driven, not vibe-only.
