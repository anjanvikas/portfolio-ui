# portfolio-ui

Next.js frontend for [anjanvikas.dev](https://anjanvikas.dev). Talks to the
Go API in [portfolio-api](https://github.com/anjanvikas/portfolio-api).

## Prerequisites

- Node 20+ (project uses Node 24 LTS via nvm)
- The Go API running locally on `http://localhost:8080` (see portfolio-api README)

## Quick start

```bash
# 1. Copy env file
cp .env.local.example .env.local

# 2. Install deps
npm install

# 3. Start dev server
make dev   # or: npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

Copy `.env.local.example` to `.env.local` and fill in:

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_API_URL` | yes | Base URL of the Go API (e.g. `http://localhost:8080`) |
| `INTERNAL_API_URL` | no | Server-side API URL (Cloud Run in production); defaults to `NEXT_PUBLIC_API_URL` |
| `NEXT_PUBLIC_SITE_URL` | prod | Canonical origin, no trailing slash. Drives `metadataBase` and absolute `og:image` URLs. Inlined at build time. Falls back to `VERCEL_PROJECT_PRODUCTION_URL`, then `http://localhost:3000` |
| `NEXT_PUBLIC_HOMEPAGE_OG_URL` | no | Public URL of the notebook home OG card (printed by `make og-homepage`). Unset: `${SITE_URL}/og-home.png` |

`.env.local` is git-ignored. Production values are configured in Vercel.

## Available commands

```bash
make dev     # next dev
make build   # next build
make lint    # next lint
make help    # list all targets
```
