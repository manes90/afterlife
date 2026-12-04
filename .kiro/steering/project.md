# Steering — Afterlife

## Project rules (always apply)

- FREE ONLY. No paid service, API, dependency, or hosting. Static site on
  GitHub Pages. Zero third-party network requests at runtime.
- Privacy is the product. Vault plaintext NEVER leaves the browser.
  Never log, console-print, or transmit a passphrase, key, or vault
  content. No analytics, no fonts, no CDNs.
- No build step, no framework, no npm dependencies for the app itself.
  Plain HTML/CSS/JS so the app runs anywhere, including offline.
- Every user-facing string in English. Plain, human language. No AI-cliché
  phrasing ("delve", "seamless", "empower").
- Honesty in the UI: say clearly that a forgotten passphrase means the
  vault is unrecoverable, and that the legacy letter is an information
  sheet, not a legal will.
- Never record seed phrases or private keys. If the user tries, warn them
  to record only where the backup is kept.
- Security: PBKDF2 600k iterations, AES-256-GCM, fresh random IV per
  encryption, fresh random salt per vault. No crypto shortcuts.
