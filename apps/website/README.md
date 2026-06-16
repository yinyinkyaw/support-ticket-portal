# Support Ticket Portal (Website)

Next.js client and agent portal for the Support Ticket Portal monorepo. It talks to the Laravel API (`apps/api`) over cookie-based Sanctum sessions.

## Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- [openapi-fetch](https://openapi-ts.dev/openapi-fetch/) + [openapi-typescript](https://openapi-ts.dev/) (types from API OpenAPI spec)
- React `useActionState` for form mutations
- [nuqs](https://nuqs.dev/) for URL-driven ticket list filters
- Tailwind CSS 4 + shared UI (`@workspace/ui`)

## Getting started

Prerequisites: the API running on port 8000 with migrations and seed data (see `apps/api/README.md`).

From the monorepo root:

```bash
pnpm install
pnpm dev:website
```

Or from this app:

```bash
cd apps/website
# create .env — see Environment
pnpm dev
```

`pnpm dev` regenerates TypeScript types from `openapi/api.json`, then starts Next.js at **http://localhost:3000**.

To run API and website together from the repo root:

```bash
pnpm dev
```

## Environment

| Variable                 | Purpose                                      | Default                 |
| ------------------------ | -------------------------------------------- | ----------------------- |
| `NEXT_PUBLIC_API_URL`    | Laravel API base URL (no `/api` suffix)      | `http://localhost:8000` |
| `NEXT_PUBLIC_WEBSITE_URL`| This app's origin (Sanctum / CORS alignment) | `http://localhost:3000` |

Example `.env`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WEBSITE_URL=http://localhost:3000
```

Ensure `WEBSITE_URL` and `SANCTUM_STATEFUL_DOMAINS` in `apps/api/.env` include this origin.

## Scripts

| Command           | Description                                              |
| ----------------- | -------------------------------------------------------- |
| `pnpm dev`        | Regenerate API types, then start dev server on port 3000 |
| `pnpm build`      | Production build                                         |
| `pnpm start`      | Start production server on port 3000                     |
| `pnpm lint`       | Run ESLint                                               |
| `pnpm typecheck`  | Run `tsc --noEmit`                                       |
| `pnpm api:generate` | Generate `src/lib/api/schema.d.ts` from OpenAPI      |
| `pnpm api:schema` | Export OpenAPI from API + regenerate types               |

After backend route or schema changes, refresh types from the monorepo root:

```bash
pnpm api:schema
```

## API integration

Types and paths come from the exported OpenAPI spec at `openapi/api.json`.

```
openapi/api.json          ← exported by apps/api (pnpm docs:website)
src/lib/api/schema.d.ts   ← generated (pnpm api:generate)
src/lib/api/browser-client.ts   ← openapi-fetch client (credentials: include)
src/lib/api/middleware.ts       ← CSRF + error handling
```

- **Read requests** — `browserApiClient.GET(...)` from client components or action modules
- **Mutations** — server/client actions in `src/app/actions/` wired to forms via `useActionState`
- **Auth** — `fetchCsrfCookie()` before login; session cookie sent on subsequent requests

Action functions may return **sync or async**; the return value must match the state type passed to `useActionState`. Client-side validation (e.g. required comment) can return immediately; API calls are naturally `async`.

## Routes

| Path                 | Auth        | Description                                      |
| -------------------- | ----------- | ------------------------------------------------ |
| `/auth/login`        | Public      | Login form                                       |
| `/`                  | Required    | Ticket list (search + agent filters in URL)      |
| `/tickets/create`    | Client      | Create ticket                                    |
| `/tickets/[id]`      | Required    | Ticket details, conversation, add comment        |

Role-based UI:

- **Clients** — create tickets, edit title, view public comments, reply
- **Agents** — filter by organisation/status/priority, update status/priority/assignee, view internal comments

## Authentication flow

1. User submits login form → `loginClientAction` (`useActionState`)
2. Client fetches CSRF cookie, posts to `/api/login`
3. On success, fetches `/api/me` and stores user in `UserProvider`
4. `AuthGuard` redirects unauthenticated users to `/auth/login`
5. Logout calls `/api/logout` and clears session

## Project structure

```
src/
  app/
    actions/           # ticket, auth, agent, organisation actions + types
    auth/login/        # login page
    (authenticated)/   # protected routes (ticket list, detail, create)
    components/        # tables, badges, selects, auth guard, header
  lib/
    api/               # openapi-fetch client, schema, CSRF middleware
    auth/              # browser auth helpers
    permission/        # role checks (canCreateTicket, canManageTicketFields)
openapi/
  api.json             # OpenAPI spec (generated from Laravel API)
```

## Testing locally

1. Start API: `pnpm dev:api` (migrate + seed if first run)
2. Start website: `pnpm dev:website`
3. Log in with seed credentials (see `apps/api/README.md`)
4. As a client: create a ticket, open it, add a comment
5. As an agent: filter tickets, assign/update status, add internal notes

## Related apps

| App        | Port | Role              |
| ---------- | ---- | ----------------- |
| `apps/api` | 8000 | Laravel JSON API  |

See `apps/api/README.md` for endpoints, authorization, and seed users.
