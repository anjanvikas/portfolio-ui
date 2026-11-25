@AGENTS.md

# portfolio-ui — frontend conventions

Next.js 16 App Router · React 19 · TypeScript · Tailwind v4 · shadcn/ui (base-ui).
Structure: `../docs/architecture/frontend.md`. API contract: `../docs/architecture/api.md`. Tokens: `../docs/design-tokens.md`.

- `proxy.ts` (not `middleware.ts`) guards `/admin/*`. Read `node_modules/next/dist/docs/` before using any Next API.
- Public routes live in `app/(marketing)/` and admin in `app/admin/`. Route handlers in `app/api/admin/*` proxy to Go and own the `admin_token` cookie.
- API types: `lib/api.ts` (public) and `lib/admin-*.ts` (admin). They must mirror the Go DTOs field-for-field.
- Server components by default; `"use client"` only for interactivity. Public data uses `serverAPIBase()` with `revalidate`.
- Components: `components/site/` (public), `components/admin/`, `components/ui/` (primitives). Reuse before adding.
- Styling: tokens only (`bg-ink`, `text-paper`, `bg-accent`, `shadow-brut*`, `font-display|body|mono`). No raw hex or `dark:` variants (dark mode is force-off). Accent and band islands use `-fixed` tokens and `bg-band`.
- Figma (`ATZOjmOolQSGfU9XcosExq`) is canonical. Local exports are in `../docs/figma/<Page>/<Desktop|Mobile>/`.
- Done means `npx tsc --noEmit && npm run lint` pass. Edits are eslint --fix'd by a hook.
