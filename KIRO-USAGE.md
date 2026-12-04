# How Kiro was used — Afterlife (Kiroween 2026)

> Status 2026-12-04 22:56 WIB: Kiro CLI logged in and the first real
> `kiro-cli` agent session ran, reviewed the vault code, found two real
> blocking issues, and the fixes were applied, tested, and pushed.
> This file records only things that actually happened — nothing here
> is claimed before it runs.

## What exists today (verified)

- **Spec-driven development (Kiro format):** `.kiro/specs/afterlife/` —
  `requirements.md` (R1–R7), `design.md` (crypto envelope, data model, views),
  `tasks.md` (checked-off build steps). Written first, code second.
- **Steering docs:** `.kiro/steering/project.md` (free-only, privacy rules,
  crypto parameters) and `structure.md` (module boundaries, theme, a11y).
- **Agent hook:** `.kiro/hooks/run-crypto-tests.json` — runs the Node crypto
  smoke test whenever a file under `app/js/` is saved.
- **Custom agent:** `.kiro/agents/vault-reviewer.md` — reviews vault-code
  changes against R2 and the security rules, blocking on any plaintext/key
  leak. (Fixed 4 Dec 2026: the file needed YAML front matter — `kiro-cli`
  refused it with "No front matter found" until `name` + `description`
  were added.)
- **MCP:** `.kiro/settings/mcp.json` — filesystem server recorded but
  disabled; the app itself needs no MCP server to run.
- **Kiro CLI installed and verified:** `kiro-cli 3.5.0` (installed
  2026-11-19 via `curl -fsSL https://cli.kiro.dev/install | bash`, free).
  `kiro-cli --version` and `kiro-cli diagnostic` run clean on Ubuntu 24.04.

## Login — done 2026-12-04

`kiro-cli whoami` now returns **"Logged in with Builder ID"**,
email **muhamadanez@gmail.com**. Login completed via device flow
(`kiro-cli login --use-device-flow`, code confirmed by Yu on his phone).
Kiro user ID: `d-9067c98495.2468e4b8-e0c1-709a-0e65-2fa8babcaff3`.
Kiro Web itself is a paid plan (Pro/Pro+/Power) — not used, free only.

## Real agent sessions

### 1. vault-reviewer code review — 2026-12-04 ~22:52 WIB

Ran `kiro-cli chat --agent vault-reviewer --no-interactive
--trust-all-tools --trust-workspace` in this repo. The headless v3
engine had no filesystem tools in this environment, so the spec and
the code (requirements, design, steering, crypto.js, store.js, app.js
— 29,907 chars) were pasted into the prompt. Review only, no edits
by the agent.

Findings (all spec checks passed: PBKDF2 600k, AES-256-GCM, fresh
12-byte IV, fresh 16-byte salt, verifier checked on unlock, key
memory-only, no plaintext stored, no network, no console logging of
keys/plaintext, crypto.js touches no DOM/storage, store.js touches
no DOM/crypto):

- **Blocking 1 — import passphrase via `prompt()`:** the passphrase
  was shown in plaintext on screen. Fixed: an inline password
  `<input>` form (importView) matching the unlock view.
- **Blocking 2 — import saved the envelope before validating the
  decrypted document:** a correctly-authenticated but malformed
  backup could silently overwrite the vault on the device. Fixed:
  validate `d.version === 1` and `assets`/`contacts`/`messages`
  arrays before `saveEnvelope`, and confirm before replacing an
  existing vault.
- Non-blocking, noted only: verifier compared with `!==` instead of
  a constant-time check (not exploitable in a browser-only app);
  `uid()` uses `Math.random()` instead of `crypto.randomUUID()`
  (record IDs are not secret); the lock action does not clear the
  passphrase field (harmless — the view re-renders).

Verification after the fixes: `node app/js/crypto.test.mjs` 7/7
passed; a Playwright smoke test of the real import flow passed 8/8
(malformed backup rejected with an inline error and nothing saved;
valid backup imports and persists; zero JS errors). Fixes committed
locally (`a67f2c8`) and pushed to GitHub main
(`cfd4e0d6e2ca631992164800fae14056d02312ad`).

## Kiro surfaces used

- Kiro CLI 3.5.0, logged in (Builder ID), one real agent session run.
  Kiro IDE / Web / Crew: not used — no PC on Yu's side, and the VM
  build stays CLI-only. That is stated plainly rather than claimed
  otherwise.

## Not done

- The 4,000 free Kiroween credits were never requested (form deadline
  1 Dec 2026 12:00 PT passed; credits are not a submit requirement).
- Property-based tests for the crypto envelope invariants (planned,
  not run — the smoke test + review cover the submission).
