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
4. After a minute or two, the site is live at `https://silver257-web.github.io/soroban-starter-studio/`.

### Vercel (free)

Import this repo at [vercel.com/new](https://vercel.com/new) — no framework preset or build command needed. Vercel gives it a live URL automatically.

### Netlify (free)

Drag the repo folder onto [app.netlify.com/drop](https://app.netlify.com/drop), or import the repo — no build command needed.

## Run it locally

Open `index.html` in any modern browser, or serve it with:

```bash
git clone https://github.com/silver257-web/soroban-starter-studio.git
cd soroban-starter-studio
python3 -m http.server 8000
```

Then open http://localhost:8000 in your browser. The .zip download loads JSZip from a CDN, so it needs an internet connection.

## Part of the Stellar Soroban Hub set

- Soroban Playground
- Soroban Starter Studio (this repo)
- Stellar App Directory
- Stellar Payments Demo
