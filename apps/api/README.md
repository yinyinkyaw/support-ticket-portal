# Support Ticket API

Laravel JSON API for the Support Ticket Portal monorepo. It powers the Next.js client portal (`apps/website`) with cookie-based SPA authentication via Sanctum.

## Stack

- PHP 8.3+
- Laravel 13
- Laravel Sanctum (stateful SPA sessions)
- [Scramble](https://scramble.dedoc.co/) (OpenAPI docs + export)

## Getting started

From the monorepo root:

```bash
cd apps/api
cp .env.example .env
composer install
php artisan key:generate
php artisan migrate
php artisan db:seed
```

Or from the repo root:

```bash
pnpm dev:api
```

The API runs at **http://127.0.0.1:8000** by default.

### Seed users

After `db:seed`, credentials come from your local `.env` file. Copy `.env.example` and set the `SEED_*` variables before seeding — do not commit real credentials.

| Variable prefix | Role   |
| --------------- | ------ |
| `SEED_CLIENT_*` | Client users (3 seeded) |
| `SEED_AGENT_*`  | Support agents (3 seeded) |

Clients belong to **Acme Inc** or **Yin Org**; agents have no organisation and can see tickets across organisations.

## Environment

| Variable                   | Purpose                                                          |
| -------------------------- | ---------------------------------------------------------------- |
| `APP_URL`                  | Base URL of this API (e.g. `http://localhost:8000`)              |
| `DB_*`                     | Database connection (SQLite by default in `.env.example`)        |
| `WEBSITE_URL`              | Allowed CORS origin for the client app (`http://localhost:3000`) |
| `SANCTUM_STATEFUL_DOMAINS` | Comma-separated hosts that receive session cookies               |
| `SEED_*`                   | Email/password pairs used by `DatabaseSeeder`                    |

CORS is configured in `config/cors.php` with `supports_credentials: true` so frontends can send cookies cross-origin during local development.

## Scripts

| Command             | Description                                            |
| ------------------- | ------------------------------------------------------ |
| `pnpm dev`          | Start the PHP development server on port 8000          |
| `pnpm test`         | Run PHPUnit tests                                      |
| `pnpm lint`         | Run Laravel Pint (check only)                          |
| `pnpm format`       | Run Laravel Pint (fix)                                 |
| `pnpm docs`         | Export OpenAPI JSON to `api.json`                      |
| `pnpm docs:website` | Export OpenAPI JSON to `apps/website/openapi/api.json` |

From the monorepo root, regenerate the website TypeScript client types after API changes:

```bash
pnpm api:schema
```

`docs` and `docs:website` use an in-memory SQLite database so OpenAPI export works without a live database connection.

## API documentation

Interactive docs (Scramble UI):

**http://127.0.0.1:8000/docs/api**

Exported OpenAPI spec:

- `apps/api/api.json` — local export (`pnpm docs`)
- `apps/website/openapi/api.json` — consumed by the website (`pnpm docs:website`)

## Authentication

This API uses **Sanctum stateful authentication** for SPAs (not bearer tokens for browser clients).

Typical browser flow:

1. `GET /sanctum/csrf-cookie` — obtain CSRF cookie
2. `POST /api/login` — `{ "email", "password" }` with `X-XSRF-TOKEN` header and `credentials: include`
3. Authenticated requests send the session cookie automatically
4. `POST /api/logout` — end session

Protected routes use the `auth:sanctum` middleware.

## Endpoints

All JSON routes are prefixed with `/api`.

| Method        | Path                          | Auth     | Description                              |
| ------------- | ----------------------------- | -------- | ---------------------------------------- |
| `GET`         | `/health`                     | Public   | Health check                             |
| `POST`        | `/login`                      | Public   | Start session                            |
| `GET`         | `/me`                         | Required | Current user + organisation              |
| `POST`        | `/logout`                     | Required | End session                              |
| `GET`         | `/tickets`                    | Required | List tickets (cursor pagination)         |
| `POST`        | `/tickets`                    | Required | Create ticket (clients only)             |
| `GET`         | `/tickets/{ticket}`           | Required | Show ticket (with comments)              |
| `PATCH`/`PUT` | `/tickets/{ticket}`           | Required | Update ticket (role-based fields)        |
| `POST`        | `/tickets/{ticket}/comment`   | Required | Add comment; returns updated ticket      |
| `GET`         | `/organisations`              | Agent    | List organisations (for ticket filters)  |
| `GET`         | `/agents`                     | Agent    | List agents (for assignee picker)        |

### Cursor pagination

`GET /api/tickets` uses Laravel cursor pagination. The `cursor` query parameter is read automatically:

- First page: `GET /api/tickets`
- Next page: `GET /api/tickets?cursor={next_cursor}`

The response includes `next_cursor`, `prev_cursor`, `next_page_url`, and `prev_page_url` when applicable.

**Clients** see only tickets for their organisation. **Agents** see tickets across all organisations.

### List filters

| Query              | Clients | Agents | Description                    |
| ------------------ | ------- | ------ | ------------------------------ |
| `search`           | Yes     | Yes    | Match ticket `id` or `title`   |
| `organisation_id`  | —       | Yes    | Filter by organisation         |
| `status`           | —       | Yes    | Filter by status enum          |
| `priority`         | —       | Yes    | Filter by priority enum        |

## Authorization

Two mechanisms work together:

### Gates (`AppServiceProvider`)

| Ability                     | Who     |
| --------------------------- | ------- |
| `create-ticket`             | Clients |
| `view-organisations`        | Agents  |
| `view-agents`               | Agents  |
| `update-ticket-controls`    | Agents  |
| `manage-comment-visibility` | Agents  |

Used in form requests and route middleware.

### Policies (`TicketPolicy`)

`$user->can('update', $ticket)` calls `TicketPolicy::update` to ensure the user belongs to the same organisation as the ticket (clients) or is an agent. Used in `UpdateTicketRequest`, `StoreTicketCommentRequest`, and ticket `show`.

## Tickets

### Create (`POST /api/tickets`)

- **Clients only** (`create-ticket` gate)
- Body: `{ "title": "..." }`
- `status` defaults to `open`; `priority` is set by agents later

### Show (`GET /api/tickets/{ticket}`)

Returns the ticket with `organisation`, `assignee`, and `comments`. Comment visibility depends on role:

- **Clients** — only public comments (`visibility: true`)
- **Agents** — all comments, including internal notes

### Update (`PATCH /api/tickets/{ticket}`)

One endpoint, different allowed fields per role (`UpdateTicketRequest`):

| Role   | Can update                              | Forbidden            |
| ------ | --------------------------------------- | -------------------- |
| Client | `title`                                 | `status`, `priority`, `assignee_id` |
| Agent  | `status`, `priority`, `assignee_id`     | `title`              |

Forbidden fields return **422** (`prohibited` validation rule).

### Comments (`POST /api/tickets/{ticket}/comment`)

- Body: `{ "comment": "..." }`
- Optional `visibility` (boolean) — **agents only**; defaults to `true` (public). Clients cannot set visibility; the field is stripped server-side.
- Returns the full updated ticket (same shape as `show`), including the new comment in the conversation.

### Enums

**Status:** `open`, `in-progress`, `resolved`, `closed`

**Priority:** `low`, `normal`, `high`

**User role:** `client`, `agent`

## Project structure

```
app/
  Enums/              # Status, priority, user role
  Http/
    Controllers/      # Ticket, auth, health, organisation, user
    Requests/         # Store/Update/Filter ticket, StoreTicketComment
    Resources/        # Ticket, Comment, User, Organisation
  Models/             # User, Organisation, Ticket, Comment
  Policies/           # TicketPolicy
config/
  cors.php            # SPA origins
  scramble.php        # OpenAPI export settings
  sanctum.php         # Stateful domains
routes/
  api.php             # API routes
database/
  seeders/            # DatabaseSeeder (organisations, clients, agents)
```

## Testing

```bash
pnpm test
# or
php artisan test
```

## Related apps

| App            | Port | Role                                      |
| -------------- | ---- | ----------------------------------------- |
| `apps/website` | 3000 | Client and agent portal (Next.js)         |
| `apps/api`     | 8000 | This API                                  |

The website uses `openapi-fetch` with types generated from this API's OpenAPI schema (`pnpm api:schema` from the monorepo root).
