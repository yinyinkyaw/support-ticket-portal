# Support Ticket Portal

A small, realistic support ticket portal where customer organisations submit and manage tickets, and an internal support team handles them across organisations.

Built as a **monorepo** with a Laravel JSON API and a Next.js frontend that consumes it over HTTP — matching the case-study requirement for a conventional Laravel backend plus a JavaScript SPA, not a server-driven UI (Livewire/Filament-style).

## Quick start

**Prerequisites:** PHP 8.3+, Composer, Node.js 20+, pnpm 10+

```bash
pnpm install

# API
cd apps/api
cp .env.example .env
composer install
php artisan key:generate
php artisan migrate
php artisan db:seed

# Website (from repo root)
pnpm dev:website
```

Or run everything in parallel:

```bash
pnpm dev
```

| App            | URL                          | Docs                    |
| -------------- | ---------------------------- | ----------------------- |
| Website        | http://localhost:3000        | [apps/website/README.md](apps/website/README.md) |
| API            | http://localhost:8000        | [apps/api/README.md](apps/api/README.md) |
| API docs (UI)  | http://localhost:8000/docs/api | Scramble OpenAPI      |

**Seed users:** Set `SEED_*` email and password values in your local `apps/api/.env` (see `.env.example` for variable names), then run `php artisan db:seed`.

## Monorepo layout

```
support_ticket_portal/
├── apps/
│   ├── api/          # Laravel 13 JSON API (Sanctum SPA auth)
│   └── website/      # Next.js 16 client + agent portal
├── packages/
│   └── ui/           # Shared UI components (shadcn-style)
├── package.json      # Turbo orchestration (dev, test, lint, api:schema)
└── pnpm-workspace.yaml
```

**Root scripts**

| Command          | Description                                      |
| ---------------- | ------------------------------------------------ |
| `pnpm dev`       | Start API + website in parallel                  |
| `pnpm dev:api`   | API only (port 8000)                             |
| `pnpm dev:website` | Website only (port 3000)                       |
| `pnpm test`      | Run tests across apps                            |
| `pnpm api:schema`| Export OpenAPI from API → regenerate TS types    |

---

## Frontend approach

**Choice:** Next.js 16 (App Router) + React 19, consuming a dedicated Laravel JSON API.

**Why**

- Clear separation between backend and frontend, as required by the brief — the UI is a JavaScript app that talks to Laravel over HTTP, not server-rendered forms with Livewire.
- **API-first:** Laravel exposes REST endpoints; [Scramble](https://scramble.dedoc.co/) generates OpenAPI; the website uses [openapi-fetch](https://openapi-ts.dev/openapi-fetch/) with generated TypeScript types. Contract changes stay type-safe end-to-end.
- **Single portal, two roles:** Clients and agents share one Next.js app. Role-based UI (filters, ticket controls, internal notes) avoids maintaining two frontends within the timebox.
- **Modern form UX:** React `useActionState` for mutations (login, create ticket, add comment, update fields) with sync client validation where appropriate and async API calls when needed.

See [apps/website/README.md](apps/website/README.md) for routes, env vars, and client architecture.

---

## Architecture overview

```
┌─────────────────┐     cookie session      ┌─────────────────┐
│  Next.js SPA    │ ◄──────────────────────►│  Laravel API    │
│  (apps/website) │   Sanctum + CSRF        │  (apps/api)     │
└────────┬────────┘                         └────────┬────────┘
         │ openapi-fetch                           │ Eloquent
         │ types from OpenAPI                      │ Policies + Gates
         ▼                                           ▼
  useActionState actions                      SQLite (local dev)
  nuqs URL filters                            MySQL-ready config
```

**Backend (Laravel MVC)**

- **Controllers** — thin HTTP layer (`TicketController`, auth, organisations, agents).
- **Form requests** — validation and authorization (`StoreTicketRequest`, `UpdateTicketRequest`, `StoreTicketCommentRequest`, `FilterTicketRequest`).
- **Policies & gates** — organisation scoping and role abilities (`TicketPolicy`, `AppServiceProvider` gates).
- **API resources** — stable JSON shape (`TicketResource`, `CommentResource`, `UserResource`).
- **Models** — domain logic such as SLA calculation on `Ticket`.

**Frontend**

- **Server/client actions** in `apps/website/src/app/actions/` call the API.
- **Permission helpers** (`canCreateTicket`, `canManageTicketFields`) mirror backend rules for UI affordances.
- **Comment visibility** enforced on the API (`loadCommentsForUser`, `Comment::scopePublic`); clients never receive internal notes in any response.

**Auth:** Laravel Sanctum stateful SPA sessions — CSRF cookie, session cookie, no bearer tokens in the browser.

---

## Data model

| Entity        | Purpose |
| ------------- | ------- |
| `Organisation` | Customer company; tickets belong to one organisation |
| `User`        | `client` (one organisation) or `agent` (cross-org access) |
| `Ticket`      | String ID (`TCK-XXXX`), title, status, priority, assignee, organisation |
| `Comment`     | Text on a ticket; `visibility` boolean — `true` = public, `false` = internal note |

**Ticket lifecycle**

| Status        | Meaning        |
| ------------- | -------------- |
| `open`        | New / awaiting work |
| `in-progress` | Being handled  |
| `resolved`    | Fix delivered  |
| `closed`      | Closed out     |

**Priority**

| Priority | SLA window (hours from creation) |
| -------- | -------------------------------- |
| `low`    | 72                               |
| `normal` | 24 (default on create)           |
| `high`   | 8                                |

---

## SLA rules

SLA is **derived at read time** from `created_at` and current `priority` (not stored as a separate deadline column).

1. **Deadline** = `created_at` + threshold hours for the ticket’s priority (see table above).
2. **Elapsed time** = whole hours from `created_at` to now (`Ticket::slaHours()`).
3. **SLA state** (`Ticket::slaStatus()`), exposed as `sla_status` in the API:

| State       | Rule |
| ----------- | ---- |
| **On Track** | elapsed hours &lt; threshold |
| **Due Soon** | elapsed hours = threshold (exactly at the deadline hour) |
| **Overdue**  | elapsed hours &gt; threshold |

The website shows `sla_status` badges on the ticket list and detail pages, and computes a human-readable deadline via `getSlaDeadline()` using the same thresholds.

**Design note:** “Due soon” is a single-hour window at the threshold rather than a multi-hour buffer (e.g. “within 4 hours”). A production system might persist `sla_due_at`, pause SLA on `resolved`, or use business hours — see [Next steps](#next-steps).

---

## Roles & permissions

### Client user

- Belongs to exactly one organisation.
- Can sign in, create tickets, list/view tickets for their organisation, add public comments.
- Cannot see internal notes, change status/priority/assignee, or filter other organisations.

### Support agent

- Can sign in, list tickets across all organisations, search/filter by organisation/status/priority.
- Can view full conversations including internal notes.
- Can update status, priority, and assignee; can post public comments or internal notes (`visibility: false`).

### Enforcement

| Mechanism | Examples |
| --------- | -------- |
| **Gates** | `create-ticket` (clients), `view-organisations`, `view-agents`, `update-ticket-controls`, `manage-comment-visibility` (agents) |
| **TicketPolicy** | `update` — clients only for same-org tickets; agents for all |
| **Query scoping** | Client ticket list filtered by `organisation_id`; comments loaded with `public()` scope for clients |
| **Request stripping** | Non-agents cannot submit `visibility` on comments (`StoreTicketCommentRequest::prepareForValidation`) |

---

## Requirements coverage

Aligned with the case study brief:

### Must-have (implemented)

| Requirement | Implementation |
| ----------- | -------------- |
| Client vs agent roles | `UserRoleEnum`, gates, policies, scoped queries |
| Organisations, users, tickets, comments | Eloquent models + migrations + seeders |
| Ticket status & priority | Enums; agents update via `PATCH /api/tickets/{ticket}` |
| SLA indication in UI | `sla_status` + badges on list and detail |
| Client ticket list & detail | `/`, `/tickets/[id]` — org-scoped, public comments only |
| Agent list & detail | Same routes — filters in URL, controls sidebar, internal notes |
| Assign tickets | `assignee_id` on update; agent picker from `GET /api/agents` |
| Representative tests | Feature test for ticket show + comments (`TicketDetailsTest`) |

### Nice-to-have (partially or fully implemented)

| Item | Status |
| ---- | ------ |
| Search & filters | ✅ Agents: search, organisation, status, priority (`nuqs` + API) |
| Polished UI | ✅ Shared `@workspace/ui`, badges, responsive layout |
| API-first + modern frontend | ✅ OpenAPI → TypeScript → openapi-fetch |
| Notifications / queues | ❌ Not implemented |
| Dashboards / audit trails | ❌ Not implemented |

### Deliberately left out (within timebox)

- Email or in-app notifications on ticket updates
- Background jobs / event-driven workflows
- Reporting dashboards and audit log
- Separate admin portal app (agents use the same website)
- Full test matrix for every visibility and SLA edge case
- Production MySQL setup (local dev uses **SQLite**; Laravel config supports MySQL/MariaDB as specified in the brief)

---

## Timebox & scope

**Suggested timebox:** ~8 hours of effective work.

**Time spent:** _[Fill in your actual hours before submission]_

**How work was prioritised**

1. Domain model, auth, and ticket CRUD on the API
2. Role-based authorization and comment visibility (security-critical)
3. Client and agent flows in one Next.js app
4. SLA display and agent filters
5. OpenAPI pipeline and polish
6. Tests where they add the most signal (ticket detail + comments)

---

## Next steps

If this were moving toward production:

1. **Tests** — Feature tests for client vs agent comment visibility, forbidden internal-note fields for clients, SLA state boundaries, and update authorization.
2. **SLA model** — Persist `sla_due_at`, recalculate on priority change, optionally pause when status is `resolved`/`closed`; support business hours.
3. **Internal notes UX** — Ensure checkbox values map correctly to `visibility: false` (HTML checkboxes send `"on"` by default).
4. **Database** — Run against MySQL/MariaDB in CI and document production `.env`; keep SQLite for fast local dev only.
5. **OpenAPI export** — Run migrations before Scramble export so model casts (e.g. `visibility: boolean`) appear correctly in the schema.
6. **Notifications** — Queue mail or webhook events on ticket assignment, status change, and new client comments.
7. **Audit trail** — Log who changed status, priority, assignee, and visibility.
8. **Pagination UX** — Wire cursor pagination on the ticket list (API supports it; UI can add “load more”).

### Known limitations & shortcuts

- SLA is computed from elapsed hours, not calendar-aware deadlines; no SLA pause on resolve.
- Test coverage is minimal beyond one ticket-detail feature test.
- `assignee` in `TicketResource` uses a simplified shape; assignee relationship loading could be tightened.
- OpenAPI types may show `visibility` as `string` until export runs against a migrated database.
- Dev uses SQLite instead of MySQL/MariaDB from the brief (straightforward to switch via `DB_*` env).

---

## Development

```bash
# Regenerate website types after API changes
pnpm api:schema

# Lint / test / format
pnpm lint
pnpm test
pnpm format
```

App-specific setup, endpoints, and env vars:

- [apps/api/README.md](apps/api/README.md)
- [apps/website/README.md](apps/website/README.md)
