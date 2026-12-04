# Afterlife — Tasks

Spec: `.kiro/specs/afterlife/`. Status: in progress, 2026-11-19.

- [x] 1. Scaffold repo: `app/` static shell, `.kiro/` spec + steering,
      MIT LICENSE, README, `.gitignore` (must NOT ignore `.kiro`).
- [x] 2. Crypto envelope (`js/crypto.js`): PBKDF2 + AES-256-GCM,
      vault verifier, base64 helpers. Node smoke test passes.
- [x] 3. Storage (`js/store.js`): IndexedDB, encrypted vault document only.
- [x] 4. UI shell (`index.html` + `css/styles.css`): welcome / unlock /
      vault dashboard / forms / export / printable letter; candlelight theme.
- [x] 5. App logic (`js/app.js`): state machine, CRUD, check-in,
      export/import, print.
- [x] 6. PWA: `manifest.json` + `sw.js` offline cache.
- [x] 7. Verify locally: serve with `python3 -m http.server`, curl pages,
      run Node crypto smoke test.
- [ ] 8. Authenticate Kiro CLI (`kiro-cli login`, needs browser OAuth —
      blocked for this agent, needs Yu/main agent) and run a real Kiro
      session against this spec to review + harden the code.
- [ ] 9. Kiro property-based tests for the crypto envelope invariants.
- [ ] 10. Kiro agent hook: auto-run crypto smoke test on save of `js/*.js`.
- [ ] 11. Polish pass: accessibility audit, reduced-motion, print layout.
- [ ] 12. Deploy to GitHub Pages (needs GitHub account + repo, free) and
      record the live URL.
- [ ] 13. Record ≤3 min YouTube demo (needs Yu's phone / screen record).
- [ ] 14. Write `KIRO-USAGE.md` from real Kiro sessions + submit on
      Devpost (needs Yu's per-item go-ahead; Devpost account manes99
      already exists).
