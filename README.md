# Soroban Starter Studio

Generate deploy-ready Soroban smart contracts from templates — a launchpad for new Soroban builders.

## About

This repo is the Soroban Starter Studio website — a place to generate a working Soroban contract fast: pick a template — token, escrow, crowdfunding or voting — adjust the settings, and download the complete deploy-ready Rust project with tests and a deploy guide.

<img src="assets/logo.jpg" alt="Solstice logo" width="200">

Built by Solstice.

## What it does

Four contract templates, each with its own settings that regenerate complete, syntax-highlighted Rust code live:

- **Token (SEP-41)** — name, symbol, decimals, supply
- **Escrow** — timeout and arbiter fee
- **Crowdfunding** — goal and deadline
- **Voting / DAO** — quorum and threshold

Each template shows tabs for `lib.rs`, `Cargo.toml`, starter tests, and a README, with a copy button and a Download .zip of the full deploy-ready project. A four-step deploy guide with template-specific Stellar CLI commands, a beginner's Soroban primer, and an FAQ round out the page.

## Deploy

This site is a single static file, so any static host works — no build step, no server.

### GitHub Pages (free)

1. On GitHub, open this repo → **Settings** → **Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Choose branch **main** and folder **/ (root)**, then **Save**.
4. After a minute or two, the site is live at `https://silver257-web.github.io/starter-studio/`.

### Vercel (free)

Import this repo at [vercel.com/new](https://vercel.com/new) — no framework preset or build command needed. Vercel gives it a live URL automatically.

### Netlify (free)

Drag the repo folder onto [app.netlify.com/drop](https://app.netlify.com/drop), or import the repo — no build command needed.

## Run it locally

Open `index.html` in any modern browser, or serve it with:

```bash
git clone https://github.com/silver257-web/starter-studio.git
cd starter-studio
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

## Part of the Stellar Soroban Hub set

- Soroban Playground
- Soroban Starter Studio (this repo)
- Stellar App Directory
- Stellar Payments Demo
