# Afterlife — your digital will, sealed on your device

A free, zero-server web app for Kiroween 2026 (Costume Contest category).
Record your digital accounts, trusted people, and final messages — encrypted
in your browser, on your own device. No account, no server, no tracking,
nothing to pay.

## The problem

When you die, someone you trust needs to know about your accounts,
subscriptions, files, and final messages. Existing "digital legacy" products
are cloud services: you hand your secrets to a company, pay a subscription,
and trust it to still exist when you die.

## How Afterlife is different

- **Client-side encryption.** AES-256-GCM, key derived from your passphrase
  with PBKDF2 (600,000 iterations). A fresh random IV per encryption.
- **Zero server.** Static files only. The app makes no network requests
  beyond loading itself, works fully offline (PWA), and stores only
  encrypted blobs in IndexedDB.
- **Honest limits, stated in the app.** A forgotten passphrase means the
  vault is unrecoverable — nobody can open it, not even us. The legacy
  letter is an information sheet, not a legal will. Never store seed
  phrases or private keys; record only where the backup is kept.

## Run it

No build step, no dependencies. Serve the `app/` folder with any static
server:

```sh
cd app
python3 -m http.server 8000
# open http://localhost:8000
```

Or deploy `app/` to GitHub Pages (free).

## How it works

1. **Write it down** — accounts, subscriptions, files, trusted people,
   final messages.
2. **Seal it** — everything is encrypted with your passphrase on this device.
3. **Hand it over** — give a trusted person the encrypted `.afterlife`
   backup file and the printed legacy letter. Tell them the passphrase
   separately.

## Kiro usage

See [KIRO-USAGE.md](KIRO-USAGE.md) and the spec in
`.kiro/specs/afterlife/` (requirements, design, tasks), steering docs in
`.kiro/steering/`, the agent hook in `.kiro/hooks/`, and the review agent
in `.kiro/agents/`.

## Tests

```sh
node app/js/crypto.test.mjs   # crypto envelope smoke test, 7 checks
```

## License

MIT — see [LICENSE](LICENSE).
