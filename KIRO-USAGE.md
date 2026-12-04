# How Kiro was used — Afterlife (Kiroween 2026)

> Status 2026-11-19: scaffold + spec written, app built and verified locally.
> Real `kiro-cli` agent sessions are PENDING login (see blocker below).
> This file is updated only with things that actually happened — nothing here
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
  leak.
- **MCP:** `.kiro/settings/mcp.json` — filesystem server recorded but
  disabled until login; the app itself needs no MCP server to run.
- **Kiro CLI installed and verified:** `kiro-cli 3.5.0` (installed
  2026-11-19 via `curl -fsSL https://cli.kiro.dev/install | bash`, free).
  `kiro-cli --version` and `kiro-cli diagnostic` run clean on Ubuntu 24.04.

## Blocker — honest status

`kiro-cli whoami` returns **"Not logged in"**. The free plan requires
browser OAuth (GitHub, Google, or AWS Builder ID) or device flow; there is
no API key on the free plan. This agent has no live browser, so login must
be done by Yu (or the main agent with a browser): run `kiro-cli login` and
complete the sign-in. After that, the plan is:

1. Run a real `kiro-cli` session in this repo against the spec to review
   and harden the code (vault-reviewer agent).
2. Add Kiro property-based tests for the crypto envelope invariants.
3. Request the 4,000 free Kiroween credits (form, deadline 1 Dec 2026
   12:00 PT) using the Kiro user ID from the logged-in account.
4. Record the real sessions here, with dates and what changed.

## Kiro surfaces used

- Kiro CLI (installed, awaiting login). Kiro IDE / Web / Crew: not used —
  no PC on Yu's side, and the VM build stays CLI-only. That is stated
  plainly rather than claimed otherwise.
