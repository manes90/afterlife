# Afterlife — Design

## Architecture

Static, dependency-free web app. No build step, no framework, no backend,
no third-party requests. Deploy target: GitHub Pages (free).

```
app/
  index.html        # single-page shell, all views
  css/styles.css    # candlelight dark theme ("Costume Contest" haunting UI)
  js/crypto.js      # WebCrypto: PBKDF2 + AES-256-GCM envelope
  js/store.js       # IndexedDB persistence (encrypted blobs only)
  js/app.js         # UI state machine + rendering
  manifest.json     # PWA manifest
  sw.js             # offline cache service worker
  icons/            # PWA icons (SVG)
```

## Crypto envelope

- Vault key: `PBKDF2(passphrase, salt 16B random, 600k iterations, SHA-256)`
  → AES-GCM 256-bit key.
- Every record: `AES-GCM(key, iv 12B random, plaintext JSON)`.
- Stored record: `{ iv, ciphertext }` base64. Plaintext never touches disk.
- Salt + a verifier (encryption of the fixed string `"afterlife-vault-v1"`)
  stored in IndexedDB so a wrong passphrase fails fast without leaking
  whether any particular record exists.
- Passphrase strength: length + character-class meter, client-side only.

## Data model

```json
Vault {
  "version": 1,
  "createdAt": "ISO date",
  "checkInDays": 90,
  "lastCheckIn": "ISO date",
  "assets":   [ { "id", "name", "type", "holder", "action", "notes" } ],
  "contacts": [ { "id", "name", "relation", "receives", "howToReach" } ],
  "messages": [ { "id", "to", "title", "body" } ]
}
```

The whole vault is one encrypted document (simpler, fewer failure modes
than per-record encryption for v1). Export = that document as a file.

## UI views (single page, hash-routed, no framework)

1. `#/welcome` — what the app is / is not; Create vault / Import backup.
2. `#/unlock` — passphrase entry.
3. `#/vault` — dashboard: check-in status, counts, asset/contact/message lists.
4. `#/asset`, `#/contact`, `#/message` — add/edit forms (one shared form view).
5. `#/export` — download backup, print legacy letter, danger zone (delete vault).
6. `#/letter` — printable legacy letter (print stylesheet, no secrets).

## Visual design (Costume Contest)

"Candlelight in a quiet chapel": near-black background, warm amber accent,
serif display type for headings, generous spacing, calm — never gory.
A single candle-flame mark. The haunting element serves the function: this
is a serious, final document, and the design says so without shouting.
Respects `prefers-reduced-motion`.

## Testing

- Node smoke test for the crypto envelope (WebCrypto in Node 24):
  encrypt → decrypt round-trip, wrong passphrase fails, tampered
  ciphertext fails, verifier rejects wrong passphrase.
- Manual checklist: create → lock → unlock → add asset → export →
  delete → import → print. Verified in the VM with a local HTTP server.
- Property-based tests (Kiro PBT) planned once `kiro-cli` is authenticated:
  round-trip invariants over random vaults and random passphrases.
