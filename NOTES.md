# Kiroween 2026 — build log

## 2026-11-19 (day 1)

- Read official rules: https://kiroween.devpost.com/rules (crawled 2026-11-19
  06:02 UTC) + FAQ https://kiroween.devpost.com/details/faqs.
- **Eligibility check:** current official rules (updated 16 Nov 2026) do NOT
  list Indonesia among excluded countries (Quebec, Argentina, Brazil, Italy,
  Philippines, Russia, Cuba, Iran, North Korea, Syria, Belarus, Crimea,
  DNR/LNR, UAE, OFAC-sanctioned). Some secondary round-up sites still list
  Indonesia — they appear stale (2025 rules). Official rules prevail per
  §11, but VERIFY at Devpost registration: if the form blocks Indonesia,
  the entry is dead and we stop spending time.
- Deadline: Fri 4 Dec 2026 14:00 PT = Sat 5 Dec 2026 05:00 WIB.
- Concept picked: **Afterlife** — digital will, sealed on your device.
  Category: Costume Contest. Fully client-side, zero server, free hosting.
- Kiro CLI 3.5.0 installed free (`curl -fsSL https://cli.kiro.dev/install | bash`);
  `whoami` = "Not logged in" — browser OAuth needed (main agent / Yu).
- Scaffolded + built MVP in `~/workspace/hackathons/kiroween-2026/`:
  spec, steering, hook, agent, MCP note, app (crypto/store/UI/PWA), README,
  MIT LICENSE, KIRO-USAGE.md.
- Verified: `node app/js/crypto.test.mjs` 7/7; all app files serve HTTP 200
  from a local server; JS syntax checked.
- Devpost account already exists (manes99, created 13:04 WIB by main agent)
  — not yet registered for Kiroween.

## Still needed (not done, needs main agent / Yu)

1. `kiro-cli login` in a browser (Google/GitHub/AWS Builder ID, free) +
   request 4,000 free credits by 1 Dec 12:00 PT.
2. GitHub account + public repo (free) + GitHub Pages deploy for live URL.
3. Register for Kiroween on Devpost (Join Hackathon) — verify Indonesia accepted.
4. YouTube demo ≤3 min (screen record on Yu's phone or VM capture).
5. Yu's per-item go-ahead before any submission.
