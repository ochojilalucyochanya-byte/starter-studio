# Soroban Starter Studio

A launchpad for new Soroban builders: pick a contract template, tweak the settings, and download a complete, deploy-ready Rust project — with tests and a deploy guide included.

## About

Starter Studio is a contract generator for people building on Soroban for the first time. You pick one of four templates — a SEP-41 token, an escrow, a crowdfunding campaign, or a voting/DAO contract — adjust its settings, and the site regenerates the complete Rust code live, with tabs for `lib.rs`, `Cargo.toml`, starter tests and a README, plus a copy button and a Download .zip of the full project. A four-step deploy guide with template-specific Stellar CLI commands, a beginner's Soroban primer, and an FAQ round it out. The four templates also exist here as real, compilable contracts under `contracts/` — one crate per template — so the generator's output is backed by code that actually builds and passes its tests. Those contracts are source only and have not been deployed; there are no contract addresses yet.

<img src="frontend/assets/logo.jpg" alt="Solstice logo" width="200">

Built by Solstice.

## What it does

Four contract templates, each with its own settings that regenerate complete, syntax-highlighted Rust code live:

- **Token (SEP-41)** — name, symbol, decimals, supply
- **Escrow** — timeout and arbiter fee
- **Crowdfunding** — goal and deadline
- **Voting / DAO** — quorum and threshold

Each template shows tabs for `lib.rs`, `Cargo.toml`, starter tests, and a README, with a copy button and a Download .zip of the full deploy-ready project. A four-step deploy guide with template-specific Stellar CLI commands, a beginner's Soroban primer, and an FAQ round out the page.

## Layout

- `frontend/` — the website: `index.html`, `css/style.css`, `js/main.js`, `assets/logo.jpg`
- `contracts/` — the four template contracts as a Cargo workspace: `token/`, `escrow/`, `crowdfunding/`, `voting/` (soroban-sdk 30.0.0)
- `.env.example` — public config template; copy it to `.env` and never commit the real one
- `README.md` — this file

## Deploy

The site is a static site — no build step, no server — and the files a host needs are all in `frontend/`:

- **GitHub Pages:** the branch picker only offers the repo root or `/docs`, so use the Static HTML workflow instead — Pages → Build and deployment → GitHub Actions → Static HTML — and set the workflow's upload path to `frontend/`. The site then lives at `https://silver257-web.github.io/starter-studio/`.
- **Vercel:** import the repo at [vercel.com/new](https://vercel.com/new) and set the Root Directory to `frontend/`. No framework preset or build command needed.
- **Netlify:** set the Publish directory to `frontend/`, or drag the `frontend/` folder onto [app.netlify.com/drop](https://app.netlify.com/drop).

## Run it locally

```bash
git clone https://github.com/silver257-web/starter-studio.git
cd starter-studio/frontend
python3 -m http.server 8000
```

Then open http://localhost:8000 in your browser. The .zip download loads JSZip from a CDN, so it needs an internet connection.

## Contracts (Rust)

The four generator templates also exist as real, compilable Soroban contracts under `contracts/` — one crate per template, in a Cargo workspace:

- `contracts/token/` (`starter-token`) — SEP-41 token: name/symbol/decimals, balance, transfer, approve/allowance, transfer_from, mint, burn, burn_from. Defaults: "Sunrise Dollar" (SUN), 7 decimals, 1,000,000 initial supply.
- `contracts/escrow/` (`starter-escrow`) — buyer/seller/arbiter escrow: deposit, release on arbiter approval (100 bps arbiter fee), refund after the 72h deadline.
- `contracts/crowdfunding/` (`starter-crowdfunding`) — goal 50,000, 30-day campaign, minimum pledge 10, claim funds if the goal is met, donor refunds if it is not.
- `contracts/voting/` (`starter-voting`) — proposals, votes, tally with 20% quorum and 51% pass threshold; one-address-one-vote by default, token-weighted voting available via `initialize_weighted`.

Each crate matches the code the site's generator outputs for that template's defaults (same function names and behaviour), built with soroban-sdk **30.0.0**. Adaptations made to compile and test cleanly under SDK 30 (also noted in each crate's `src/lib.rs` header):

- SDK version bumped from 22 (generator) to 30.0.0; the shared `[profile.release]` moved to the workspace root, with `overflow-checks = true` as `stellar contract build` requires.
- Escrow and Crowdfunding keep the generator's exact `create` / `initialize` signatures using the real XLM testnet Stellar Asset Contract, and add `create_with_token` / `initialize_with_token` variants so tests can use a test Stellar Asset Contract (the real testnet SAC does not exist in the sandbox test environment).
- Voting keeps both modes in one contract: `initialize` is the default one-address-one-vote mode, `initialize_weighted` enables token-weighted voting.
- Token: `initialize` now stores the name/symbol passed to it, and `name`/`symbol` read them back (the generator hardcoded them and ignored its own arguments).
- Tests live inline in each `src/lib.rs` instead of a separate `src/test.rs`, so `cargo test` picks them up.
- `env.events().publish` is deprecated in SDK 30 in favour of `#[contractevent]`; it is kept as-is to match the generator output (with `#[allow(deprecated)]`).

Test and build them:

```bash
cd contracts
cargo test        # 38 tests across the four crates
stellar contract build   # per crate, e.g. cd token && stellar contract build
```

These contracts are included as **source only** and are **NOT yet deployed** — there is no contract address anywhere in this repo. Deploy with the Stellar CLI (see each template's deploy guide on the site) and put the resulting contract ID in your `.env` (see below).

## Environment

Public configuration only — never a secret. Copy the template and fill in values:

```bash
cp .env.example .env
```

`.env` is gitignored and never committed. `STELLAR_NETWORK`, `HORIZON_URL` and `SOROBAN_RPC_URL` default to testnet; each of the four contracts gets its own `CONTRACT_ID` after deployment — use one `.env` per contract, or a `CONTRACT_ID_<NAME>` entry per contract, as needed.

## Part of the Stellar Soroban set

- Soroban Playground
- Soroban Starter Studio (this repo)
- Stellar App Directory
- Stellar Payments Demo
- Heirloom
- Stub
- Stronghold
- Raincover
- Encore
- Mutual
