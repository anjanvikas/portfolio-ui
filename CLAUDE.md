@AGENTS.md

# portfolio-ui — frontend conventions

Next.js 16 App Router · React 19 · TypeScript · Tailwind v4 · shadcn/ui (base-ui).
Structure: `../docs/architecture/frontend.md`. API contract: `../docs/architecture/api.md`. Tokens: `../docs/design-tokens.md`.

- `proxy.ts` (not `middleware.ts`) guards `/admin/*`. Read `node_modules/next/dist/docs/` before using any Next API.
- Public routes live in `app/(marketing)/` and admin in `app/admin/`. Route handlers in `app/api/admin/*` proxy to Go and own the `admin_token` cookie.
- API types: `lib/api.ts` (public) and `lib/admin-*.ts` (admin). They must mirror the Go DTOs field-for-field.
- Server components by default; `"use client"` only for interactivity. Public data uses `serverAPIBase()` with `revalidate`.
- Components: `components/site/` (public), `components/admin/`, `components/ui/` (primitives). Reuse before adding.
- Styling: notebook tokens only (`bg-paper|sheet`, `text-ink|pencil`, `bg-highlight-*`, `paper-dots|ruled|graph|cork`, `shadow-paper|lift|pill`, `ease-spring`, `duration-hop|lift|pop|wobble`, `font-display|body|mono|hand`). No raw hex or `dark:` variants (dark mode is force-off). Motion transforms use `motion-safe:`. Brut tokens (`shadow-brut*`, `accent`, `accent-2`, `paper-2`, `muted-brut`, `-fixed`, `band`) are deprecated aliases, deleted in phase 9; don't use them in new code.
- `../docs/design/notebook-redesign.md` and the concept canvas (`../docs/design/canvas/`) are canonical for F19. Figma and `../docs/figma/` are retired.
- Done means `npx tsc --noEmit && npm run lint` pass. Edits are eslint --fix'd by a hook.
