# Afterlife — Requirements

> Spec-driven development with Kiro. App: "Afterlife — your digital will,
> sealed on your device." Category: Costume Contest (Kiroween 2026).
> Created 2026-11-19, during the Kiroween 2026 Submission Period.

## Problem

Most people have no plan for what happens to their online accounts,
subscriptions, files and final messages after they die. Existing "digital
legacy" products are cloud services: you must hand your secrets to a
company, pay a subscription, and trust it to still exist when you die.

## Solution

A free, zero-server web app. Everything happens in the browser:

- The user creates a vault protected by a passphrase.
- Vault contents are encrypted in the browser with AES-256-GCM; the key is
  derived from the passphrase with PBKDF2 (600,000 iterations, SHA-256).
- Data lives in IndexedDB on the user's own device. Nothing is uploaded,
  ever. There is no account, no server, no tracking.
- The user records digital assets (accounts, subscriptions, files,
  crypto/wallet locations — names and instructions only, NEVER seed phrases
  or private keys), trusted contacts, and final messages.
- The app exports an encrypted backup file and a printable legacy letter
  the user can give to a trusted person. The trusted person needs the
  backup file + the passphrase, nothing else.
- A "proof of life" check-in reminder: the user sets a check-in interval;
  the app shows how long since the last check-in.

## Requirements

### R1 — Vault creation and unlock
- WHEN the user opens the app with no vault, THEN they are offered vault
  creation with a passphrase (min 12 chars, strength meter) and a
  check-in interval.
- WHEN the user enters the correct passphrase, THEN the vault unlocks and
  the dashboard shows.
- WHEN the passphrase is wrong, THEN the app shows a generic error and
  never reveals whether a vault exists beyond the local device.

### R2 — Client-side encryption
- WHEN data is saved, THEN it is encrypted with AES-256-GCM before it
  touches storage, with a fresh random IV per record and a random salt
  per vault.
- WHEN the app runs, THEN no vault content, passphrase, or key is ever
  sent over the network (the app makes zero network requests except
  loading its own static files).

### R3 — Assets, contacts, messages
- WHEN unlocked, THEN the user can add/edit/delete: digital assets
  (name, type, holder, notes, what should happen to it), trusted contacts
  (name, relation, what they should receive), and final messages.
- WHEN an asset is a crypto wallet or seed phrase, THEN the app warns the
  user to record only the location of the backup, never the phrase itself.

### R4 — Export, import, print
- WHEN the user exports, THEN they download one encrypted `.afterlife`
  backup file containing the whole vault.
- WHEN the user imports a backup with the right passphrase, THEN the
  vault is restored.
- WHEN the user prints, THEN they get a clean legacy letter (instructions
  + contact list + asset inventory without secrets) via a print stylesheet.

### R5 — Proof-of-life check-in
- WHEN the user checks in, THEN the last-check-in date updates.
- WHEN the check-in interval has passed, THEN the dashboard shows a
  visible "overdue" state.

### R6 — Offline PWA
- WHEN the app is loaded once, THEN a service worker caches it so it
  works fully offline and is installable (manifest + icons).

### R7 — Accessibility and language
- WHEN rendered, THEN all UI text is in English, works with keyboard
  navigation, and meets basic contrast minimums.
- WHEN the user has no vault, THEN the landing page explains in plain
  language what the app does and does not do (no server, no recovery:
  a forgotten passphrase means the vault is unrecoverable — stated
  honestly on the creation screen).

## Non-goals

- No server, no account, no cloud sync, no email/SMS notifications.
- No automatic release of secrets to contacts (impossible without a
  server; the legacy letter + backup file is the honest mechanism).
- No legal advice; the legacy letter is an information sheet, not a will.
