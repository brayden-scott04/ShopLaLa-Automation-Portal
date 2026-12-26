@AGENTS.md

# LaLaGreen Automation Portal — Developer Guide

## Project Overview

Internal automation portal for LaLaGreen. Staff log in and access automation tools — each tool has its own dedicated page with custom controls. The only shared UI is the header/sidebar.

> **Never `git push` on your own.** The user pushes every change manually, so stop at a local
> commit (or leave changes uncommitted if not asked to commit) unless they explicitly say to push
> in that request. Pushing `main` deploys to production via Vercel, so this applies here and to the
> sibling repos alike.

---

## Architecture

```
automation-portal/
├── app/
│   ├── layout.tsx                          # Root layout (fonts, metadata)
│   ├── page.tsx                            # Redirects to /dashboard
│   ├── login/page.tsx                      # Login page (username + password)
│   ├── api/auth/
│   │   ├── login/route.ts                  # POST /api/auth/login
│   │   └── logout/route.ts                 # POST /api/auth/logout
│   └── (portal)/                           # All protected pages live here
│       ├── layout.tsx                      # Sidebar + topbar shell
│       ├── dashboard/page.tsx              # Home: "Your access" grid (auto-populated)
│       ├── dashboard/<id>/                 # Dashboard group pages (e.g. profit-analytics)
│       ├── supply-chain/<id>/              # Supply Chain group pages
│       ├── market-ops/<id>/                # Market Ops pages; market-ops/automations/<id>/ for its Automations & Tools fold
│       ├── visual/<id>/                    # Visual group pages
│       ├── others/<id>/                    # Others group pages (calendar, tasks, company-inbox, …)
│       ├── team/page.tsx                   # Read-only staff directory (username + role), visible to all staff
│       ├── team/schedule/page.tsx          # Team work schedule dashboard (all staff)
│       └── admin/users/page.tsx            # Create staff accounts + manage roles (admin only)
├── components/
│   ├── ui/                                 # Base UI (Button, Input, Card, Skeleton, etc.)
│   ├── page-header.tsx                     # Shared page header for every automation
│   ├── sidebar.tsx / sidebar-content.tsx
│   ├── topbar.tsx                          # Mobile nav
│   ├── login-form.tsx
│   └── user-menu.tsx
├── lib/
│   ├── nav.ts                              # Single source of truth for sidebar groups + pages
│   ├── session.ts                          # JWT sign/verify/cookie helpers
│   ├── supabase/
│   │   ├── client.ts                       # Browser Supabase client
│   │   └── server.ts                       # Server Supabase client (Next.js cookies)
│   └── actions/
│       ├── index.ts                        # Re-exports all actions
│       └── staff.ts                        # listStaff, createStaffMember, getStaffDirectory, updateStaffMember, resetPassword, deleteStaffMember, getCurrentUser
├── middleware.ts                           # Route protection
└── .env.local                              # Secrets (see Environment Variables below)
```

---

## Auth System

### How it works

- **JWT** tokens signed with `JWT_SECRET` (via `jose`), stored as an HTTP-only cookie named `portal_session`
- Cookie is valid for **7 days**, secure in production, `sameSite=lax`
- `middleware.ts` runs on every request, redirects to `/login` if no valid session
- Staff accounts are stored in the Supabase `staff` table, identified by **username** (no email); passwords are bcrypt-hashed (cost 10)
- Roles (`lib/roles.ts`): `"admin"`, `"leader"`, `"moderator"`, `"user"` (displayed as "User"). Admins can access all of `/admin/*`; leaders and moderators only `/admin/users`, where they can create users and reset `"user"` passwords. **Leader = Moderator plus editing staff profiles and skills on `/team/<username>`** (`canManageProfiles`). Leader was called `"manager"` until `sql/staff_profiles_migration.sql` renamed it; `toRole()` still maps a legacy `"manager"` JWT claim to `"leader"`, so nobody has to log in again. Only admins change roles (user ↔ moderator ↔ leader), rename, delete and assign access. There are exactly two admins today (Brayden, Dobie)
- There is no self-service signup or email/invite flow — admins create every account directly from `/admin/users`
- **Admins can only create `"user"` accounts.** Granting `"admin"` (whether creating a new account or promoting an existing one) is blocked in `createStaffMember`/`updateStaffMember` and must be done directly in the Supabase `staff` table — this is intentional, not a bug. The UI only ever offers demoting an admin to user, never the reverse

### Page access levels (view-only vs edit)

Every gated page (each `NAV_GROUPS` item) resolves to one level per person: **none** (hidden,
URL redirects to `/dashboard`), **view** (opens read-only) or **edit**. Admins are always edit.
It is set per person only, from `/admin/users` → Manage access (No access / View / Edit); there
are no per-role rules. Stored in `staff.permissions` jsonb: the section arrays list every granted
page, exactly as before levels existed, plus an optional `viewOnly` key listing the read-only
subset, e.g. `{"marketOps": ["products"], "viewOnly": {"marketOps": ["products"]}}`. Rows without
`viewOnly` are all edit, so no data migration was needed (`resolveAccessLevel()` in `lib/roles.ts`).

How it's enforced:

- `getMyPermissions()` (`lib/permissions.ts`, React-`cache`d per request) returns `permissions`
  (every page the person can open, so the sidebar, dashboard and `isAllowed()` are unchanged) and
  `editable` (the subset they can change).
- Each page's `layout.tsx` does `const level = await assertItemAccess(section, id)` and wraps
  children in `<ItemAccessProvider level={level}>` (`components/item-access.tsx`). Client code calls
  `useCanEdit()` to hide add/edit/delete controls, and `<PageHeader>` shows a "View only" badge.
- **Every write server action calls `requireItemEdit(section, id)`** (usually via a local
  `requirePageEdit()` helper in that action file), which returns `null`, `"Forbidden"` or the
  translated `errors.viewOnly`. Hiding controls is cosmetic; this is the real gate. Reads only need
  page access. Previews that feed an edit (Excel parse, AI import, Pull from Amazon) count as writes.
  The Ads Bulk Generator's "Generate file" route stays view-allowed: it only builds a download.
- Calendar: page view-only empties `editableCalendarIds`, so every calendar is read-only and pings
  are off, whatever the calendar's own owner/editor roles say. NPL Workflow editing needs edit
  access **and** admin/leader.
- **Tasks has no view-only level** (`noViewOnly: true` on its nav item): everyone with access
  edits their own tasks, under the page's own owner/assignee rules. `resolveAll()` turns "view"
  into "edit" for such pages, and Manage access only offers No access / Edit for them. Its actions deliberately don't call `requireItemEdit`.

### Public routes (no auth required)

`/login`, `/api/auth/login`

### Login flow

1. User submits username + password → `POST /api/auth/login`
2. Server queries `staff` table by `username` (lowercased), verifies password with `bcryptjs`
3. On success: signs JWT with `{ username, role }`, sets `portal_session` cookie
4. Client redirects to `/dashboard`

### Adding a new staff member

Go to `/admin/users` → click **Create User** → enter a username and password. The account is created immediately as a `"user"` role — no email or confirmation step, and no way to make it an admin from the UI. Every staff member (any role) can see the full account list, read-only, at `/team`.

**Deleting:** the delete dialog on `/admin/users` (`getDeletionPreview`) lists every calendar event the
person created; the admin picks a new creator (any staff member, or "Delete event") for each, with a
"Transfer all to" shortcut, and a warning when the new creator can't see that calendar.
`deleteStaffMember(id, eventTransfers)` refuses if an event has no decision, applies them, then deletes
the account; their assignee rows go with it by cascade. `sql/staff_delete_cascade_migration.sql` makes
`calendar_tasks.created_by` `ON DELETE CASCADE` (it was NO ACTION, which blocked deletes) and sets
`profit_goals.created_by` / `ppc_acos_topup_settings.updated_by` (uuid FKs to `staff(id)`) to `SET NULL`.

**Renaming:** admins can change a user's or moderator's username from the pencil icon on
`/admin/users` (`renameStaffMember`). Admin usernames are DB-only. Every table that links to
`staff.username` by foreign key follows the rename via `ON UPDATE CASCADE`. The tasks tables always
had it; the calendar tables got it from `sql/staff_rename_cascade_migration.sql` (applied 2026-10-19). Free-text audit columns
(`price_change_plans.created_by`, `*_by_username`, `fba_fee_*.updated_by`) keep the old name. The
renamed person's JWT still holds the old username: `getMyPermissions()` reports
`accountExists: false` and the portal layout redirects them to `/login`.

**Export / Import access (Excel)**: admins get "Export access" and "Import access" on `/admin/users`.
The export (`GET /api/admin/users/export`, `lib/xlsx/staff-access.ts`) has one row per account: Username,
Role (reference only, never read back), then one column per gated page (`ACCESS_COLUMNS`, headed
"Market Ops: Products") holding `Edit` / `View` / blank, plus the export marker (kind `staff-access`, keys =
usernames). Import (`lib/actions/staff-access-import.ts`, `components/admin/staff-access-import-dialog.tsx`)
previews first, then re-reads the file on apply:
- Cells set levels; an unreadable cell keeps the stored level; `View` on a `noViewOnly` page counts as Edit.
  Admin rows are ignored. Rows can't create accounts or rename them; unknown usernames are skipped and listed.
- **A username removed from an exported file deletes that account** through `deleteStaffMember`, with all
  their calendar events going to one person picked in the preview (default: the importer) or deleted.
  Admins and the importer are never deleted; accounts created after the export are kept; a file without the
  marker never deletes. Apply sends the previewed delete list and refuses if it no longer matches.

### Reading the session server-side

```typescript
import { getSession } from "@/lib/session";

const session = await getSession(); // { username, role } | null
```

### Environment variables

```bash
# .env.local
JWT_SECRET=<64-character hex string>
NEXT_PUBLIC_SUPABASE_URL=https://<project-id>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
```

#### Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon")

Direct campaign upload uses the Amazon **Advertising** API, which is separate from
the SP-API credentials (`CLIENT_ID` / `CLIENT_SECRET` / `REFRESH_TOKEN`) used for
pricing/listings. The refresh token must be granted the `advertising::campaign_management`
scope; the LWA client id/secret may be the same app as SP-API or a different one.

```bash
# .env.local — Amazon Ads API (advertising scope). Only these three are required.
ADS_CLIENT_ID=<LWA client id>
ADS_CLIENT_SECRET=<LWA client secret>
ADS_REFRESH_TOKEN=<refresh token with advertising::campaign_management scope>

# Optional — pin a specific advertising profile. Omit to auto-resolve by marketplace.
# ADS_PROFILE_ID_US=3041144588979787
# ADS_PROFILE_ID_CA=<CA advertising profile id>
```

Profile ids are resolved automatically at upload time from
`GET https://advertising-api.amazon.com/v2/profiles` (matching the campaign's
marketplace by `countryCode`, preferring a seller account) — so only the three
OAuth values above are needed. Set `ADS_PROFILE_ID_US` / `ADS_PROFILE_ID_CA` only
to override that lookup. Without the OAuth creds, "Download bulk file" still works;
"Upload to Amazon" surfaces a clear error. Client logic lives in
`lib/amazon/ads-api.ts`; the route is `app/api/tools/sponsored-brands-upload/upload/route.ts`.

---

## Database (Supabase)

Project ID: `fuynizhfhfnvbdzwihgp`

### `staff` table

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | PK, auto-generated |
| `username` | `text` | Unique, lowercase, `^[a-z0-9_-]{3,32}$` |
| `password_hash` | `text` | bcrypt, cost 10 |
| `role` | `text` | `"admin"` \| `"leader"` \| `"moderator"` \| `"user"` (CHECK `staff_role_check`; added as `manager` by `sql/staff_manager_role_migration.sql`, renamed to `leader` by `sql/staff_profiles_migration.sql`) |
| `job_role` | `text \| null` | Free-text job title shown on `/team` ("Job Role" column), ≤60 chars, display only. Admins edit it inline there (`updateJobRole`); everyone else sees plain text. `sql/staff_job_role_migration.sql`, applied 2026-10-26 |
| `created_at` | `timestamptz` | Auto |

### PPC ACOS Top-Up tables

Extends the PPC Top Up automation with **per-campaign** budget top-ups, separate from the
country-level daily cap schedule (`ppc_topup_countries` / `ppc_topup_schedule` above).

> **This only ever applies to campaigns that are out of budget (OOB) at that moment.** Every 10
> minutes the external n8n/Python process lists the campaigns currently OOB, and only those are
> evaluated. A campaign comfortably within budget is never touched, whatever its ACOS. These are
> not general budget schedules.

For each OOB campaign the process computes **both** ACOS figures — today's and 14-day — matches
each to a band in `ppc_acos_topup_schedule` **at the current 10-minute slot**, and, if neither cap
in `ppc_acos_topup_band_settings` **for that matched (metric, band)** would be breached (checked
against `ppc_acos_topup_log`), raises that campaign's budget by the matched `topup_amount` via the
Ads API, then writes a row to `ppc_acos_topup_log`. The two metrics are independent: one campaign
can receive a today-ACOS top-up and a 14-day-ACOS top-up in the same tick, each gated by its own
caps. This portal only owns the configuration and the audit log view; it does not call Amazon
directly for this feature.

> Caps have moved twice: flat-per-country → per-band → now **per (metric, band)**. Today's `0-10`
> band and 14-Day's `0-10` band have fully independent "max budget" and "max individual campaign
> budget" values, edited via a small settings icon in each band's column header on the Today-ACOS
> / 14-Day-ACOS schedule cards. There is no longer a standalone "ACOS Top-Up" settings card in the
> portal — the old marketplace-wide Enabled/Disabled toggle and the audit-log view were removed
> from the UI along with it (deliberate simplification, confirmed with the user; both were still
> at their defaults — `enabled=false` for every country — when removed). `ppc_acos_topup_settings`
> and `ppc_acos_topup_log` **tables still exist in the DB**, they just have no portal UI anymore.

> **Band cut-offs and the per-band on/off toggle are staff-editable**, from that same gear icon,
> per `(country_code, acos_metric, band_key)`. The four ranges are fully independent — gaps and
> overlaps are legal; a gap means no top-up, an overlap resolves to the first band in fixed order
> (`0-10` → `10-20` → `20-30` → `30-plus`). Band 1's min is pinned to 0 and band 4's max is pinned
> to unbounded (`null`); only the interior edges of all four bands, and each band's `enabled` flag,
> are editable. A disabled band's column greys out in the grid and its stored amounts are excluded
> from both totals, but are kept (not zeroed) so re-enabling it restores them. `acos_band()` /
> `bands_for_metric()` in `sp_account_budget.py` (PPC-Task repo) read these edges and the toggle
> live every run — see `formatBandLabel()` in `lib/ppc-acos-topup-constants.ts` for how a band's
> display label is derived from its bounds.

> **The two ACOS grids show 48 half-hour rows (`HALF_HOUR_SLOTS`), not the 144 ten-minute rows of
> `ppc_topup_schedule`'s daily-cap grid.** This is a portal-UI-only change — `ppc_acos_topup_schedule`
> still holds all 144 ten-minute rows per `(country, metric, band)`, and the external process still
> floors to a 10-minute slot every run (`current_slot()`, unchanged). Saving a half-hour row writes
> the entered amount into its `:00`/`:30` **head** sub-slot and `0` into the two 10-minute sub-slots
> after it (`subSlotsFor()`). The job reads the grid at the half hour's **head** slot on all three of
> its ticks and pays each `(campaign, metric)` at most once per half hour, at the **first tick the
> campaign is OOB** — so a campaign that runs out just after `:00`/`:30` is paid at `:10`/`:20` (or
> `:40`/`:50`) instead of waiting up to ~27 minutes for the next head. "Already paid" is checked
> against that product's log (`get_acos_paid_this_half_hour()` / `half_hour_catch_up()` in the
> PPC-Task repo). The half hour headed by a country's `reset_time` is excluded, since that head tick
> runs the reset instead of paying.

> **Backend status (2026-07-31): wired, running in testing mode.** The external process
> (`LaLaGreen-PPC-Task`, sibling repo) now reads these tables live on every `/budget` run —
> `classify_acos_bands()` in `sp_account_budget.py` looks up `ppc_acos_topup_schedule` at the
> current 10-minute slot and caps by `(country_code, acos_metric, band_key)` in
> `ppc_acos_topup_band_settings`, so portal edits take effect on the next tick. Two caveats:
>
> - **`TESTING_MODE = True`** in `indiv_campaign_settings.py` — it computes, logs and reports the
>   full result but makes **no Amazon call**, and the Telegram report is suffixed `(Testing)`.
>   Rows written in this mode carry `is_test = true`. Going live is `TESTING_MODE = False` plus
>   `DELETE FROM ppc_acos_topup_log WHERE is_test;` so the daily caps restart from zero.
> - **`ppc_acos_topup_settings.enabled` is not consulted.** It lost its portal toggle and the
>   backend deliberately ignores it; on/off lives in `TOP_UP_INDIV_CAMPAIGN` in
>   `indiv_campaign_settings.py`. Don't reintroduce a dependency on that column without also
>   restoring a UI for it.
>
> Requires `acos_topup_migration.sql` **and** `acos_band_ranges_migration.sql` (both in the
> PPC-Task repo's `sql/`) to have been applied.

**`ppc_acos_topup_band_settings`** — one row per `(country_code, acos_metric, band_key)`, 4 rows
per (country, metric), 8 per country:

| Column | Type | Notes |
|---|---|---|
| `country_code` | `text` | Composite PK with `acos_metric`, `band_key`; matches `ppc_topup_countries.country_code` |
| `acos_metric` | `text` | `"today"` \| `"14d"` — independent caps per metric |
| `band_key` | `text` | `"0-10"` \| `"10-20"` \| `"20-30"` \| `"30-plus"` |
| `max_daily_topup_total` | `numeric` | "Max budget" — total $ across **all** campaigns in this (metric, band), this marketplace, per day |
| `max_campaign_budget` | `numeric` | "Max individual campaign budget" — highest daily budget one campaign in this (metric, band) may be raised to |
| `enabled` | `bool` | Off = skipped entirely — no top-up for a campaign whose ACOS falls here, neighbouring bands don't widen to cover it. Default `true` |
| `min_acos` | `numeric` | Half-open range start `[min_acos, max_acos)`. Pinned to `0` on `"0-10"` |
| `max_acos` | `numeric \| null` | Half-open range end. `null` = unbounded above; only ever `null` on `"30-plus"` |
| `updated_at` | `timestamptz` | Auto |

Added by `acos_band_ranges_migration.sql` (PPC-Task repo, `sql/`) — backfilled to the original
hardcoded `0/10/20/30` edges with `enabled = true`, so nothing changes until staff edit something.

**`ppc_acos_topup_schedule`** — 144 slots × 4 bands × 2 metrics = **1152 pre-seeded rows per
`country_code`**, all seeded to `0`; only `topup_amount` is editable. Slots are the same 144
ten-minute labels as `ppc_topup_schedule` (`CANONICAL_SLOTS` in `lib/ppc-daily-cap-constants.ts`),
and the table's row count and grain are unchanged. **The portal UI itself now edits only 48
half-hour rows** (`HALF_HOUR_SLOTS`) — see the note above; a `topup_amount` you see on screen is
always a slot's `:00`/`:30` head value, and its two 10-minute sub-slots are always `0`.

| Column | Type | Notes |
|---|---|---|
| `country_code` | `text` | Composite PK with `acos_metric`, `slot_time`, `band_key` |
| `acos_metric` | `text` | `"today"` \| `"14d"` — one grid each, both active |
| `slot_time` | `text` | `"HH:MM"`, one of the 144 canonical slots |
| `band_key` | `text` | `"0-10"` \| `"10-20"` \| `"20-30"` \| `"30-plus"` |
| `topup_amount` | `numeric` | $ top-up when an OOB campaign's ACOS falls in this band at this slot |
| `updated_at` | `timestamptz` | Auto |

> 1152 rows/country exceeds PostgREST's default 1000-row cap, so `getAcosTopupConfig(countryCode)`
> fetches **per (country, metric)** — 576 rows each — and errors if a query returns anything other
> than `EXPECTED_SCHEDULE_ROWS`. A truncated grid must never render as complete: staff saving one
> would wipe the missing slots.

**`ppc_acos_topup_log`** — audit trail, written by the external process after each applied top-up,
read-only from the portal. Also the **source of truth for the `max_daily_topup_total` cap**: each
run sums today's rows per `(metric, band)` via the `acos_topup_totals_today` RPC, so a row here is
not just a record — it consumes that band's remaining daily budget. One row per
`(campaign, metric)`: a campaign topped up on both grids in the same tick writes two.

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | PK |
| `country_code` | `text` | |
| `campaign_id` | `text` | Amazon campaign id |
| `campaign_name` | `text` | Denormalized for display |
| `acos_metric` | `text` | `"today"` or `"14d"` — which of the two grids fired |
| `acos_value` | `numeric` | ACOS at the time of the check |
| `band_key` | `text` | Which band matched |
| `slot_time` | `text` | `"HH:MM"` slot the top-up fired in; `null` for pre-schedule rows |
| `topup_amount` | `numeric` | $ applied |
| `previous_budget` | `numeric` | |
| `new_budget` | `numeric` | |
| `applied_at` | `timestamptz` | |
| `marketplace_date` | `date` | Which marketplace day the cap counts this against. Written explicitly, **not** derived from `applied_at` — the US/CA day rolls over at 15:00 SGT, so grouping on `applied_at`'s calendar date would split one day in two and reset the cap early |
| `is_test` | `bool` | `true` = simulated (`TESTING_MODE`), never sent to Amazon. Still counts toward the daily cap so the limit is exercised; purge before going live |
| `is_manual` | `bool` | `true` = this payout came from a `ppc_acos_manual_topups` row, not the recurring grid |
| `manual_topup_id` | `uuid` | The `ppc_acos_manual_topups` row that scheduled it; `null` for grid payouts |
| `created_at` | `timestamptz` | Auto |

**`ppc_acos_manual_topups`** — one-off staff top-ups for the ACOS section, the grids' analogue of
the daily cap's `ppc_manual_topups`. Widget lives inside each `AcosScheduleCard` (a second
`CardContent` between the grid and the footer, one per metric); server actions in
`lib/actions/ppc-acos-manual-topups.ts` (`listAcosManualTopUps` / `createAcosManualTopUp` /
`cancelAcosManualTopUp`, mirroring `ppc-manual-topups.ts` — RLS-client reads, service-client
writes, cancel is a hard DELETE of pending+future rows). DDL:
`LaLaGreen-PPC-Task/sql/acos_manual_topups_migration.sql`.

Key semantics, different from the daily-cap widget:

- A row is **(country, metric, band, target_date, slot_time, amount)** — the band picker offers
  only **enabled** bands (create also re-checks server-side: a disabled band can never match, so
  the row would just die), and the **slot picker offers all 144 ten-minute `CANONICAL_SLOTS`**,
  not `HALF_HOUR_SLOTS` — paying between the grid's half-hour heads is the point of the feature.
- **One shot, no carry-forward.** Only the backend run landing exactly on that 10-minute slot
  (same marketplace day) consumes it, paying every OOB campaign in the band the full amount ON TOP
  of the grid's payout and **bypassing `max_campaign_budget`**. Anything else — missed tick, no
  matching campaign, band since disabled — and the backend flips it to **`expired`** (styled
  destructive in `statusBadgeClass`, distinct from cancelled): "it never paid and never will".
- Unique on `(country_code, acos_metric, band_key, target_date, slot_time)` — a duplicate insert
  surfaces as "already scheduled for this band and slot".

### Profit Analytics tables

Backs `/dashboard/profit-analytics` (Phase 1: revenue / Amazon fees / gross margin per
marketplace). **The portal only ever reads these** — every row is written by the sibling
`LaLaGreen-Daily-Report` repo's `reportlib/profit_sync.py`, on its own ~2-hourly n8n schedule
(`n8n/profit-sync.json` → `POST /sync-profit`), which is separate from that repo's unchanged
once-daily 12:00 SGT Excel workbook job. DDL:
`LaLaGreen-Daily-Report/Daily-Report/sql/profit_dashboard_migration.sql`.

> Editing `profit_sync.py` (or anything else under `LaLaGreen-Daily-Report`) does **not**
> redeploy from a git push — that repo runs as a hand-uploaded Docker container on the VPS, out
> of sync with git by design. See that repo's own `.claude/CLAUDE.md` → "Deployment (VPS)" for
> the full upload/rebuild/verify procedure and the gotchas already hit doing it (partial
> uploads leaving stale code, the container losing its n8n network attachment on every
> recreate). If a session touches that repo's `.py` files, flag the redeploy need there, not
> here — this portal's own deploy (`git push` → Vercel via GitHub Actions) is unrelated and
> automatic.

> **Settlement reports are the only source of Amazon's actual, final fees, and Amazon issues
> them roughly every 1–2 weeks per marketplace** — not on a schedule the seller controls. The
> 2-hourly cadence buys *latency* (a new settlement reaches the dashboard within ~2h of being
> finalized), not freshness: most runs correctly find nothing new. There is deliberately no
> "today's profit" figure in Phase 1 — the near-real-time estimate layer (orders-based revenue
> with modeled fees, superseded once settlement data lands) is Phase 2.

> **Amounts are stored exactly as Amazon reports them: revenue positive, fees negative.** So
> `gross_margin = revenue + total_fees`, never a subtraction, and any "fees" number shown to
> staff is negated at the display layer only. Gross margin is *before* product cost — there is
> no COGS anywhere in this system yet (Phase 3), so this is explicitly **not** net profit.

**`profit_daily_metrics`** — one row per `(metric_date, country_code, source, source_ref)`.

| Column | Type | Notes |
|---|---|---|
| `metric_date` | `date` | **SGT** calendar date, not UTC — matches the rest of the portal's marketplace-day convention |
| `country_code` | `text` | `US` \| `CA` \| `MX`. Never an `ALL` roll-up row — the Consolidated view sums across marketplaces at query time |
| `source` | `text` | `settlement` (Phase 1) \| `estimate` (Phase 2) |
| `source_ref` | `text` | The settlement `report_id`, or the literal `estimate`. Part of the unique key — see below |
| `revenue` / `total_fees` / `fba_fees` / `referral_fees` / `other_fees` / `gross_margin` | `numeric` | `other_fees` is denormalized (`total_fees − fba − referral`) so the 3-way fee tile needs no join |
| `units` / `orders` | `integer` | Gross units sold, before returns |

> **`source_ref` is in the unique key because one date can legitimately receive money from two
> different settlement reports.** Amazon can finalize concurrent settlements for the *same*
> marketplace with overlapping periods (observed on this account: a $647.56 secondary cycle
> sitting inside a $165,747 regular one). Keying on `(metric_date, country_code)` alone would
> make the second report's upsert silently overwrite the first one's money. Each report instead
> writes its own row per date and **readers SUM across `source_ref`** — additive across reports,
> idempotent within one. Nothing may assume one row per `(date, country)`.

**`profit_daily_fee_metrics`** — per-fee-type detail behind the "Amazon fees" tile's drill-down
dialog (`getFeeBreakdown()`, `lib/profit-fee-families.ts` mirrors `FEE_FAMILIES` in the
Daily-Report repo's `feetypes.py`). Keyed `(metric_date, country_code, source, source_ref,
fee_type)`; amounts keep Amazon's sign. Written by `profit_sync` alongside `profit_daily_metrics`
(DDL: `sql/profit_fee_breakdown_migration.sql`). Only reports ingested after it existed, or
re-run via `python -m reportlib.profit_sync --fee-detail` (limited to Amazon's 90-day report
window), have detail; the dialog shows the remainder as "not itemized".
**Open period:** settlement reports only exist once a period closes, so `reportlib/finances_open_period.py`
(Daily-Report repo; started in a background thread at the end of every `run_sync`) pulls the open and
just-closed Finances API event groups into `source='estimate'` rows (both tables), skipping dates that
already have settlement rows. The portal's existing settlement > finances_backfill > estimate precedence
lets the real settlement take over when it lands; the dialog flags estimate-sourced amounts.

**`profit_ingested_settlement_reports`** — `report_id` (PK) ledger, checked before any parsing
so the ~84 no-op runs/week cost one indexed lookup. Also stores `reconciliation_delta` /
`reconciled`: every settlement's rows must sum to its own `total-amount`, verified to the cent
across all cached reports, so a non-zero delta means rows were dropped or misparsed and that
period's figures are not trustworthy (surfaced as an amber banner on the page).

**`profit_sync_runs`** — append-only run log (same shape as `ppc_acos_topup_log`); powers the
"Synced Xh ago" badge. n8n alerts to Telegram **only on error/timeout** — a success ping every
2 hours saying "0 new settlements" would be pure noise.

> **Backend status (2026-08-22): Phase 1 live in production.** First sync (run by hand, before
> the n8n schedule was activated) ingested all 20 settlement reports visible on the account —
> US/CA/MX, spanning 2025-05-15 to 2026-08-21 — every one reconciled to the cent. A second
> immediate re-run ingested 0 (idempotency confirmed: same report list, all already in the
> ledger). Phase 1.5 (goals), Phase 2 (fee drill-down + orders-based estimate), and Phase 3
> (COGS) are not built yet.

> **There is a ~13-month reporting void (June 2025 – June 2026) in `profit_daily_metrics`,
> first found 2026-08-26 — recoverable, but not via the Settlement Reports path.** Amazon's
> `getReports` operation (`settlement._list_settlement_reports()` in the sibling
> `LaLaGreen-Daily-Report` repo, `reportlib/settlement.py`) hard-caps `createdSince` at 90
> days — confirmed live by passing 730 days back and getting `SellingApiBadRequestException:
> RequestedFromDate ... is more than 90 days old`. That filters on each report's own
> *creation* time, not the data period it covers, and no `max_pages`/pagination reaches past
> it — this part is a real, permanent ceiling on that one endpoint, not a bug.
>
> **However, a same-day follow-up test (2026-08-28, `test_finances_api.py` at the
> Daily-Report repo root, standalone/read-only) proved the gap itself is not permanent**: the
> Finances API v0's `listFinancialEventGroups` operation sees the same underlying
> transactions on a completely different, non-90-day-capped path. A live call with a 360-day
> lookback returned 100 groups (page-capped — more exist via `NextToken`), **76 of them
> starting before 2026-06-01**, i.e. inside the supposed gap. First bug hit while testing:
> `listFinancialEventGroups` takes `FinancialEventGroupStartedAfter` /
> `FinancialEventGroupStartedBefore` — **not** `PostedAfter`/`PostedBefore` (those belong to
> the sibling `listFinancialEvents` operation only). Passing the wrong names doesn't error,
> it silently no-ops, which is why every first attempt failed with a content-free
> `InvalidInput: Date range is not valid, startDate: null, endDate: null` regardless of what
> values were actually sent — confirmed by cross-checking Amazon's own OpenAPI spec
> (`amzn/selling-partner-api-models`, `financesV0.json`) rather than trusting memory a second
> time. `listFinancialEventsByGroupId` (for pulling one group's line items) does take
> `PostedAfter`/`PostedBefore`, but per a known upstream SDK issue
> (amzn/selling-partner-api-models#2325) **ignores them and returns the group's full data
> regardless** — treat any date filter on that call as decorative, not a guarantee.
>
> **Not yet built**: a real backfill/ingestion pipeline using this path. `test_finances_api.py`
> is a throwaway feasibility script (no Supabase writes, no pagination beyond page 1) — a
> production version needs `NextToken` pagination on `listFinancialEventGroups`, a decision on
> whether to map `ShipmentEventList`/`ItemChargeList`/`ItemFeeList` into the *same*
> `profit_daily_metrics` shape `feetypes.classify_fee()` already produces (so the two sources
> are indistinguishable downstream) or a separate `source='finances_backfill'` value, and a
> deliberate one-time-only trigger (this is filling a historical hole, not a recurring sync
> path — don't wire it into the 2-hourly `run_sync()` job).

> **Settlement date formats differ per marketplace and getting it wrong loses or misdates real
> money.** CA reports use dotted day-first (`10.07.2026` = 10 July); US/MX use ISO
> (`2025-07-24`). Parsing everything with pandas' default `dayfirst=False` drops `10.07.2026`
> entirely (caught in development: 1,082 CA rows worth $4,219.84, 77% of that settlement) and,
> worse, silently reads `05.07.2026` as **May 7** instead of 5 July. `profit_sync._parse_mixed_dates`
> detects the format per row, the same way `settlement._parse_settlement_date` does for its own
> dates. The reconciliation check above is what caught this — keep it.

### Ads Bulk Generator tables

Backs `/market-ops/automations/ads-bulk-generator` (Market Ops → Automations & Tools → "Ads Bulk Generator") (ported from the standalone `pdp-bulk-generator` app). It
**shares** `bulk_campaign_brands` / `_video_assets` / `_keyword_themes` with Sponsored Brands
Upload (the Library cards for those live in `components/bulk-campaign/library-sections.tsx`,
used by both pages) and adds three tables of its own — DDL in
`sql/pdp_bulk_generator_migration.sql`, run by hand:

- `bulk_campaign_brand_logos` / `bulk_campaign_store_urls` — several logos / Store URLs per brand
  (`brand_id` FK, cascade delete). The migration backfills each brand's legacy single
  `brand_logo_asset_id` / `store_page_url` into them.
- `bulk_campaign_pdp_presets` — saved product boxes by SKU. Deliberately **not**
  `bulk_campaign_presets`: the config shapes differ, so loading one tool's preset into the other
  would half-fill the form.

Server actions: `lib/actions/pdp-bulk-generator.ts`. Workbooks are built with `exceljs` by
`lib/xlsx/pdp/buildVideoBulk.ts` (32-col "Sponsored Brands campaigns" sheet, PDP video) and
`buildBrandBulk.ts` (75-col "SB Multi Ad Group Campaigns" sheet, Store video + Product
Collection); one file can hold both sheets. Route: `app/api/tools/ads-bulk-generator/generate`.

### Tasks tables

Backs `/others/tasks` (Others → "Tasks"), which replaced the old Boards and Dashboards features
(dropped by `sql/tasks_migration.sql`, run by hand). Fixed fields only — no user-defined columns.

- **`tasks`**: `title`, `notes`, `task_date` (Date), `due_date`, `priority` (1-5, **1 = highest**; was 5 = highest until `sql/tasks_priority_flip_migration.sql` remapped rows with `6 - priority`), `done`, `owner_username` (the creator).
- **`task_assignees`**: `(task_id, username)`, cascade on delete.

A task is visible **only to its owner and assignees** — admins included, for privacy (no admin override), enforced in `lib/actions/tasks.ts`
(not RLS — policies are permissive and writes use the service client). The one exception is `listProfileTasks()`, which gives
admins and leaders (`canManageProfiles`) a read-only list of a person's tasks for their `/team/<username>` profile.

- **Personal tasks** (`tasks.is_personal`, DDL `sql/task_personal_migration.sql`): the owner-only "Personal task" switch in the
  dialog. A personal task is visible to its owner alone, keeps no assignees but the owner (`assigneesFor()` drops them on save,
  and `toTask()` ignores stray rows), and is excluded from `listProfileTasks()`. Only the owner can switch it. **Seeing is not editing**: the owner
always edits, assignees only if `task_assignees.can_edit` (set per person by the owner in the dialog's
"Who can edit" row; only the owner changes it, and people a non-owner editor adds start view-only).
View-only assignees can still post updates and acknowledge. Only the owner can tick done (`canMarkDone`,
enforced in `setTaskDone`) or delete.

- **Updates** (`task_updates`) are posted by the dialog's Save (`input.update` on
  `updateTrackedTask`; view-only people go through `addTaskUpdate`). There is also a **Post update**
  button under the draft box, which calls `addTaskUpdate` straight away, clears the draft and keeps the
  dialog open, without saving any other unsaved field changes. Authors can edit their own
  (`editTaskUpdate`), which sets `edited_at`.
- **Two separate read buttons.** "Acknowledge task" (amber, assignees only, `setTaskAcknowledged` →
  `task_assignees.acknowledged_at`) is set once and isn't reset by updates. "Mark updates read" (blue,
  owner and assignees, `setTaskUpdatesRead` → `task_assignees.updates_read_at` / `tasks.owner_read_at`):
  any update by someone else posted or edited after that time is "new" (`unreadUpdateIds`, highlighted
  blue). `needsAttention` = either outstanding, and drives the amber row tint and page banner.
  DDL: `sql/task_editors_and_reads_migration.sql`. Actions are named `createTrackedTask` /
`updateTrackedTask` / `deleteTrackedTask` because `lib/actions/calendar.ts` already exports
`createTask` etc. through the `lib/actions/index.ts` barrel.

### Feedback (`feedback`, `feedback_events`)

Backs the **Feedback** button fixed at the bottom right of every portal page (`components/feedback/feedback-widget.tsx`,
mounted in `app/(portal)/layout.tsx`) and the `/others/feedback` page that lists what was sent. DDL:
`sql/feedback_migration.sql`, run by hand. Both tables have RLS on with **no policies**; all access is the service client
in `lib/actions/feedback.ts` after its checks.

- **Submitting** (`submitFeedback`) needs only a session: category (`general` | `technical` | `data_accuracy` |
  `suggestion` | `other`, `FEEDBACK_CATEGORIES` in `lib/feedback-constants.ts`, must match the CHECK), an optional comment, and the
  page path + query it was sent from. The page name is derived from the path at display time (`usePageLabel()`).
- **Hiding**: the small x on the button sets `feedback-widget-hidden` in localStorage; a thin tab at the right edge
  brings it back. Per browser, not per account.
- **Reading** needs access to Others → Feedback (`listFeedback`). It is a normal gated nav item, so nobody but admins sees
  it until granted from Manage access.
- **Notes, Mark resolved / Reopen and Delete** need edit access (`requireItemEdit`). Each note / resolve / reopen is a
  `feedback_events` row labelled with the actor (`kind` = `note` | `resolved` | `reopened`, with an optional `body`);
  `feedback.status` / `resolved_by` / `resolved_at` hold the current state. Delete is a hard delete (cascades to events)
  behind a confirmation dialog.

### Company Inbox blocklist (`mail_blocked_senders`)

Backs the **Blocked senders** dialog on `/others/company-inbox` (`blocked-senders-dialog.tsx`). DDL:
`sql/mail_blocked_senders_migration.sql`, run by hand. RLS on with **no policies**; the store is
`lib/mail-blocklist.ts` (plain server module), the dialog's actions are `lib/actions/mail-blocklist.ts`
(view = page access, writes = `requireItemEdit("others", "company-inbox")`). One list covers both mailboxes.

- **Delete blocks the sender** (`trashMailImpl` → `autoBlockSender`, `source='auto_delete'`). The address is the reply
  target (Reply-To, the Shopify form's customer, else From), via `blockTargetOf()`. Our own mailboxes (`OWN_MAILBOXES`) and
  relays (`RELAY_SENDER_RE`, `*@shopify.com`) are never auto-blocked, since one relay address carries every customer.
- **Enforcement happens on inbox load, not on a schedule**: `listMailEmailsImpl` matches the newest `LIST_LIMIT`
  envelopes' From/Reply-To against the list and MOVEs hits to Trash. Only mail whose IMAP **internal date** is after the
  entry's `blocked_since` counts, so blocking never sweeps up older conversations. Mail that arrives while nobody opens the
  page sits in webmail's inbox until the next load. Editing an address resets `blocked_since` and its counts.
- **Restore unblocks**: Trash-view Restore removes the message's From/Reply-To from the list (else the next load would move it
  straight back). Undo after a delete only unblocks when that delete created the entry (`blocked.added`).
- A missing table or DB error degrades to "no blocklist": nothing is hidden or moved.

### Calendar recurrence (`/others/calendar`)

A task is one `calendar_tasks` row; recurring ones are expanded client-side by `expandTask()` in
`lib/calendar-recurrence.ts` (no stored occurrences). DDL for the columns below:
`sql/calendar_recurrence_migration.sql` and `sql/calendar_recurrence_v2_migration.sql`, run by hand.

- **Monthly "nth weekday"**: `repeat_month_week` (1-4, `-1` = last) + `repeat_month_weekday`
  (0=Mon..6=Sun). Both null = repeat on the anchor's day-of-month (the original behaviour).
- **`calendar_task_exceptions`**: one row per edited/removed occurrence, PK `(task_id, occurrence_date)`.
  `is_deleted` hides that day. Null `title`/`notes` inherit from the series (`notes = ''` clears them);
  `start_time`/`end_time` only apply when `time_overridden` is true, so null can mean all-day.
  `updateOccurrence` / `resetOccurrence` / `deleteOccurrences` in `lib/actions/calendar.ts` own the writes.
- **Uninvolved = view-only**: an event with assignees is greyed out for anyone who is neither an
  assignee nor its creator (`isUninvolved()` in `lib/calendar-constants.ts`), and for them it is
  read-only even on a calendar they edit: clicking it opens the day list with no pencil/trash, and
  `requireTaskEditAccess()` refuses `updateTask` / `deleteTask` / the occurrence actions. Events with
  no assignees stay editable by every calendar editor.
- **Edit scope**: opening an occurrence of a repeating task defaults to "this day only" (title, notes and
  times); ticking "Apply to all occurrences" edits the series row via `updateTask`.
- **Delete scope**: every delete goes through `DeleteScopeDialog`. Repeating tasks offer this occurrence
  (exception row), this and following (sets `repeat_until` to the day before; deletes the whole row if
  nothing would remain), or all (`deleteTask`).
- **Moving a task**: the edit form's Calendar picker passes `calendarId` to `updateTask`, which needs
  editor access on both calendars and re-checks assignees/shares against the destination.
- **Per-task sharing** (`calendar_task_shares`, DDL `sql/calendar_task_shares_migration.sql`): a task
  can be shared with staff outside its calendar ("Also share with"). They get it read-only under a
  virtual "Shared with me" calendar (`SHARED_CALENDAR_ID`, no `calendars` row, only listed when they
  have at least one share) and can't see who else it's shared with. Shares for people who already
  see the calendar are dropped by `resolveShares()`.
- **Search** (toolbar box): `searchCalendarTasks()` matches title, notes or an assignee across **all
  dates** in the ticked calendars (International Calendar: a year either side of today), filtered in JS
  like the Tasks page search. Results list each task once (a repeating one at its next occurrence) in
  "Coming up" then "Past"; clicking one jumps the calendar to that date and opens it.
- **International Calendar** (`HOLIDAYS_CALENDAR_ID`): a second virtual, read-only calendar that every
  staff member always has. Its events are public holidays computed on the server by `lib/holidays.ts`
  from the `date-holidays` package (offline, no DB rows) for US, CA, MX, SG, CN, PH, MY, and "EU" =
  DE/FR/IT/ES/NL. A holiday shared by several countries on one day is one entry ("Christmas Day (US,
  CA, …)"); consecutive days merge into one multi-day entry. It is deliberately **not** shown in the Upcoming panel. Bump
  `date-holidays` now and then for newly announced dates; lunar/Islamic dates are calculated and can be
  a day off the official announcement.

### FBA Fee Tracker tables

These back `/market-ops/automations/fba-fee-tracker`, which catches Amazon re-measuring a SKU into a bigger size tier (e.g. large standard at about $5/unit becoming bulky at about $20/unit). It also compares Amazon's fee with the fee our own dimensions should cost. US only. The DDL is in `sql/fba_fee_tracker_migration.sql` and is run by hand.

**The daily data comes from the sibling `LaLaGreen-Daily-Report` repo.**
- `reportlib/fba_fee_sync.py` pulls `GET_FBA_ESTIMATED_FBA_FEES_TXT_DATA`.
- It runs from n8n (`n8n/fba-fee-sync.json`) at 04:30 SGT via `POST /sync-fba-fees`.
- It sends Telegram messages only for new alerts, errors and timeouts.
- That repo is deployed to the VPS by hand, not by git push; see its `.claude/CLAUDE.md`.
- **Sync now** (page button, edit access): `startFbaFeeSync()` POSTs the same n8n workflow's "Portal: Sync now" webhook
  (`N8N_FBA_FEE_SYNC_WEBHOOK_URL`, header `X-Portal-Secret` = `N8N_WEBHOOK_SECRET`). The webhook answers at once and runs the
  usual chain with `trigger=manual`. The page polls `getFbaFeeSyncResult(startedAt)` every 15s for the first
  `fba_fee_sync_runs` row after that time, and gives up after 25 min. The pending start time is kept in localStorage, so a
  refresh keeps waiting rather than allowing a second run.

The portal writes to these tables in only two ways, both in `lib/actions/fba-fee-tracker.ts`: true dimensions and alert status.

- **`fba_fee_snapshots`**: one row per `(snapshot_date SGT, country_code, sku)`.
  - Holds Amazon's dimensions, normalized to inches/lb, plus `size_tier`, `fee_per_unit` and price.
  - Pruned after 400 days.
- **`fba_fee_true_dims`**: our own package dimensions, one row per SKU.
  - The worker seeds each row from the first Amazon reading for that SKU (`source='amazon_first_seen'`) and **never overwrites it**.
  - Staff edits and Excel uploads set `source='manual'`.
- **`fba_fee_alerts`**: raised when two consecutive snapshots differ in size tier, or when the fee moves ±15% or more.
  - `cause` is `dims_changed` when Amazon's dimensions or weight moved, meaning a re-measure you can dispute. Otherwise it is `rate_change`: peak season, the annual rate card, or the fuel surcharge.
  - Staff move alerts from `open` to `case_raised` (a case ID is required), `resolved` or `dismissed`.
  - Unique on `(country_code, sku, detected_date, kind)`.
- **`fba_fee_sync_runs`**: append-only run log.

> **Expected fees are computed in the browser by `lib/fba-fee-calculator.ts`, which is our own copy of Amazon's rate card.** Revcal has no API, and the Product Fees API only uses Amazon's own dimensions.
> - The rate card (`US_RATE_CARD`) is 2026 US non-apparel, verified number-for-number against Amazon's official Seller Central fee page (2026-10-01). It has non-peak tables plus a `peak` card (Oct 15, 2026 – Jan 14, 2027) picked by date, with the 3.5% fuel surcharge added on top from 2026-04-17. **Update the non-peak card by hand every January 15, and replace `peak` each autumn.**
> - The page self-checks by running the calculator on *Amazon's* dimensions and comparing the result with Amazon's fee.
> - If that match rate falls below 80%, the page shows a warning. That usually means the rate card or peak card is stale.
> - **Disposal fee** (`US_DISPOSAL_RATE_CARD`, `expectedDisposalFee()`): per unit, by standard vs bulky/XL and shipping weight (rounded up to 0.1 lb for standard ≤ 1 lb, else the whole lb). No peak card, no fuel surcharge. Removal orders cost the same. Pasted from Seller Central 2026-12-18; check it every January 15 too. The table's sortable **Disposal** column bills on *Amazon's* dimensions and reported tier (what Amazon would actually charge) and turns amber when it exceeds the FBA fee. `FeeResult.disposalFee` gives the same fee for our true dimensions (detail panel and CSV). These are estimates only: actual disposal charges (Removal Order Detail report) are not pulled yet.

### Trends (Best Sellers Rank) tables

These back `/market-ops/automations/trends`. It records each ASIN's daily Best Sellers Rank,
both the top-level rank ("#156,251 in Patio, Lawn & Garden") and every subcategory rank
("#47 in Rail Planters"), and alerts when Amazon silently moves a product between categories.
US only. The DDL is in `sql/bsr_trends_migration.sql` and is run by hand.

**The daily data comes from the sibling `LaLaGreen-Daily-Report` repo.**
- `reportlib/bsr_sync.py` calls Catalog Items 2022-04-01 (`includedData=salesRanks`) once per ASIN.
- The ASIN list is the latest US `fba_fee_snapshots`, so it runs at 05:00 SGT, after the FBA fee
  sync, from n8n (`n8n/bsr-sync.json`) via `POST /sync-bsr`.
- It sends Telegram messages only for new alerts, errors and timeouts. Deployed to the VPS by hand.

The portal writes only alert status (`updateBsrAlertStatus` in `lib/actions/trends.ts`).

- **`bsr_snapshots`**: one row per `(snapshot_date SGT, country_code, asin, classification_id)`.
  `rank_type` is `display_group` (top-level), `classification` (subcategory, keyed by browse-node
  id) or `none`: a single sentinel row (`classification_id = ''`) for an ASIN that fetched fine but
  has no rank. An ASIN whose API call failed has **no rows** that day, so it is never compared.
  Pruned after 400 days.
- **`bsr_alerts`**: `category_removed`, `category_added`, `ranks_lost`, or `rank_drop` (at least
  `RANK_DROP_PCT` = 50% **and** `RANK_DROP_MIN_POSITIONS` = 20 places worse in the same category;
  `lib/trends-constants.ts` must match `bsr_sync.py`). Same statuses as FBA alerts. Unique on
  `(country_code, asin, detected_date, kind, classification_id)`. Every alert also carries rank
  context, `top_title`/`top_old_rank`/`top_new_rank` and `sub_title`/`sub_old_rank`/`sub_new_rank`
  (the alert's own subcategory, else the product's best-ranked one), which feeds the alert table's
  "Top-level rank" / "Subcategory rank" columns (`sql/bsr_alert_rank_context_migration.sql`,
  applied 2026-10-24 with a backfill).
- **`bsr_sync_runs`**: append-only run log, with `asins_failed` for per-ASIN call failures.

### Top-Up Validation (`ppc_topup_validation`, `ppc_topup_validation_runs`)

Backs `/market-ops/automations/top-up-validation`: an independent check on every **live** ACOS
top-up in `ppc_acos_topup_log` / `ppc_acos_sb_topup_log`. **The portal only reads.** Every row is
written by the sibling **`LaLaGreen-Validation-Bot`** repo (its own Docker service on the VPS,
`validation-bot`, triggered by n8n at :05, :15, … and read-only against Amazon). DDL:
`LaLaGreen-Validation-Bot/sql/topup_validation_migration.sql`, run by hand. RLS on with **no
policies**; `getTopupValidations(from, to)` in `lib/actions/topup-validation.ts` reads with the
service client after `getItemAccess("marketOps", "top-up-validation")`. Types/labels:
`lib/topup-validation-constants.ts`.

- One row per log row, unique on `(ad_product, log_id)`. Columns copy the log row, plus `status`
  (`pass` | `warn` | `fail` | `pending`), `checks` jsonb (`applied` / `amount` / `oob` / `acos` /
  `rules`, each `{status, detail}`), what Amazon's change history says (`amazon_previous` /
  `amazon_new` / `amazon_changed_at`), and the bot's own ACOS (`validator_acos`).
- **Went through, Amount and Out of budget come from Amazon's History API** (`POST /history`,
  `BUDGET_AMOUNT` and `IN_BUDGET` events), not from campaign reads.
- **ACOS** comes from the validator's own reports. Amazon's reports take 10+ minutes, so the
  check shows `pending` until a report requested after the top-up has finished.
- **Rules** uses the portal config as it is now, so a later edit can make an older row look wrong.
- Rules for each check: the bot repo's `CLAUDE.md` and `rules.py`.

### Search Terms (`ads_search_terms`, `ads_targeted_terms`, `ads_search_term_sync_runs`)

These back `/market-ops/automations/search-terms`: customer search terms that led to orders in
Sponsored Products and Sponsored Brands, in every marketplace with a seller Ads profile (16 as of
2026-12), and whether each one is already targeted. Used for search-term harvesting.
**Read-only both ways**: the page never writes, and the sync never changes anything in Amazon.
DDL: `sql/ads_search_terms_migration.sql`, run by hand. RLS on with **no policies**; the portal
reads through the service client after `getItemAccess("marketOps", "search-terms")`
(`lib/actions/search-terms.ts`).

**The data comes from the sibling `LaLaGreen-PPC-Task` repo**, not Daily-Report, because that
repo already authenticates against all three Ads regions (NA/EU/FE).
- `search_terms_sync.py`, `POST /sync-search-terms` (`?days=N`, max 90, for a one-off backfill).
- n8n `n8n/search-terms-sync.json`: daily at 18:00 SGT, when every marketplace's previous day has
  closed. Telegram on error/timeout only. Deployed to the VPS by hand, like the rest of that repo.
- Each run re-pulls the last **14 days** (per profile's own time zone, ending yesterday), because
  Amazon keeps attributing late orders. SP uses 7-day orders/sales, SB 14-day.

- **`ads_search_terms`**: one row per `(report_date, country_code, ad_product, campaign_id,
  ad_group_id, keyword_id, search_term)`, from the `spSearchTerm` / `sbSearchTerm` DAILY reports.
  Money is in the marketplace's own currency. `search_term` is lowercased and single-spaced.
  - **Retention**: rows with no orders are pruned after 95 days (about what Amazon keeps), rows with
    orders after 400. Spend/ACOS older than 95 days is therefore understated; the page says so.
- **`ads_targeted_terms`**: what each marketplace already targets, **aggregated** by
  `(country_code, ad_product, term, match_type)`, from Amazon's Exports API (`POST
  /targets/export`, enabled + paused): keywords as EXACT/PHRASE/BROAD, SP product targets as
  `ASIN`, negative keywords as `NEG_EXACT`/`NEG_PHRASE` (shown, never counted as targeted). Not
  one row per ad group: US alone has ~450k SB targets, which the export returns in ~3 minutes
  where paging `/sb/keywords` would take over an hour. Replaced per (country, ad product) only
  when that export completed.
- **`ads_search_term_sync_runs`**: one row per run; `countries` jsonb holds each marketplace's
  currency, time zone, window and row counts, and is where the page gets its marketplace list.
- **`ads_converted_search_terms(country, from, to)`** RPC: one jsonb array of converted terms per
  (ad product, term) with totals and `targeted`, so the 1000-row cap doesn't apply.
- **Status** (`termStatus()` in `lib/search-terms-constants.ts`): `new` = not targeted anywhere in
  the marketplace; `partial` = phrase/broad only, or exact only in the other ad type; `exact` =
  already exact (or an ASIN target) in this ad type. ASIN-looking terms (`b0` + 8) only check ASIN targets.

### Notifications (`notifications`) and pings

Backs the Dashboard's top section: **Upcoming** on the left (open Tasks I'm on, split into "Due soon" ≤7 days/overdue and "Tasks to do", plus my calendar for the next 7 days via `getUpcomingTasks`), **Notifications** on the right. DDL: `sql/notifications_migration.sql`, run by hand. RLS on with **no policies**: all access is the service client in `lib/actions/notifications.ts`, filtered to the caller.

- **Writers** are the existing actions, through `notify()` in `lib/notify.ts` (a plain server module, deliberately not `"use server"`). It never notifies the actor, and a failed insert is logged and swallowed so it can't fail the save.
  - Calendar (`lib/actions/calendar.ts`): create / copy (`cal_assigned`), `updateTask` (diffs before vs after; added → `cal_assigned`, removed → `cal_unassigned`, everyone else incl. the creator → `cal_updated` with `changes[]`), `updateOccurrence` / `resetOccurrence` (`cal_updated`, `scope: "occurrence"`), deletes (`cal_deleted`, scope `all|this|following`). Recipients = assignees + shares + creator.
  - Tasks (`lib/actions/tasks.ts`): assigned/unassigned/updated/progress/done/ack/deleted. `setAssignees` returns `{ error, added, removed }`.
- **`data` jsonb is structured, not text**: messages are rendered client-side in the reader's language by `components/notifications/notification-text.tsx`.
- **Pings**: `pingCalendarTask(taskId, occurrenceDate, usernames|null)` and `pingTrackedTask(id, usernames|null)`, from the bell (`PingButton`) next to the pencil in the calendar day dialog / edit form and on Tasks rows. Not offered on Leave (`isPingableCalendarName`), International Calendar or Shared with me. Anyone who can see the event/task may ping. One ping per recipient per event-day per minute (`PING_COOLDOWN_MS`).
- **Broadcasts**: leaders and admins (`canManageProfiles`) get a "Broadcast message" button on the Dashboard (`components/notifications/broadcast-button.tsx`). `sendBroadcast(message, usernames|null)` in `lib/actions/broadcast.ts` re-reads the sender's role from `staff` (not the JWT), then writes one `kind='broadcast'`, `source_type='broadcast'` row per recipient (`null` = everyone but the sender), all sharing one random `source_id`, with the text in `data.body` (≤ `MAX_BROADCAST_LENGTH` = 2000). `link` is null: clicking one in the panel expands the full message. No DDL was needed (`kind` / `source_type` are unconstrained text).
- **Polling**: `GET /api/notifications` (`?count=1` for the sidebar Dashboard badge) every 30s while visible (`use-notifications.ts`), a route rather than a server action so polls don't queue behind page actions.
- **Retention**: read notifications older than 60 days are deleted on each `listNotifications()`.
- Links: `/others/calendar?date=YYYY-MM-DD` opens that day's list; `/others/tasks?task=<id>` opens that task.

### Staff profiles (Reporting & Responsibility)

`/team/<username>` is the per-person drilldown opened by clicking a name on `/team`. It has two tabs: **Profile** (the default) and **Skills** (`?tab=skills`). `components/team/staff-drilldown.tsx` owns the header and the tabs. The Profile tab replaces the "Reporting & Responsibility" sheet of the same workbook. The DDL and a seed of Stewie's sheet are in `sql/staff_profiles_migration.sql`, which is run by hand **before** deploying (it also renames the `manager` role to `leader`).

- **People Manager**: `staff.people_manager`, one per person. Covers salary, performance review, attendance, leave and career development.
- **Functional Managers**: `staff_functional_managers`, any number. Covers main work, priorities, targets, projects and daily direction.
- **Teams**: `teams` and `team_members`. A person can be in several teams. Removing a team's last member deletes the team (`removeTeamMember`).
- **Current tasks & projects** shows the person's real **Tasks** (`/others/tasks`), not a separate list: every non-personal task
  they own or are assigned to, from `listProfileTasks()` in `lib/actions/tasks.ts`. Sorted by priority (1 = highest), done last
  and greyed. **Only admins and leaders get the section** (`StaffProfile.tasks` is `null` for everyone else, so the card isn't
  rendered). It is read-only; tasks are changed on the Tasks page.
  - It replaced the hand-kept `responsibilities` / `responsibility_assignees` / `responsibility_priorities` list (6 seeded
    rows). Those tables are still in the DB but nothing in the portal reads or writes them any more.
- **Last reviewed**: `staff.profile_reviewed_on`.
- Every staff reference is a FK on `staff(username)` with `ON UPDATE CASCADE`, so only portal accounts can be picked.
- Everyone can view. Only **admins and leaders** (`canManageProfiles`) can edit. Actions are in `lib/actions/staff-profile.ts` and constants in `lib/staff-profile-constants.ts`.

### Organization Chart (`org_chart_*`)

Backs `/org-chart`, linked in the sidebar's fixed block below Team. Every staff member can view it; only **admins and leaders** (`canManageProfiles`) see "Edit chart" and can change it. Server actions are in `lib/actions/org-chart.ts` (RLS-client reads, service-client writes after the role check); types and the stats/locations helpers are in `lib/org-chart-constants.ts`; UI in `components/org-chart/`. DDL and the seed (the chart as of 1 Nov 2026) are in `sql/org_chart_migration.sql`, run by hand.

- **`org_chart_departments`**: the dark column headers, ordered by `position`.
- **`org_chart_people`**: name (unique, case-insensitive), `location`, `part_time`. Independent of `staff`: most people on the chart have no portal account. A person can sit in several columns; location and part-time live here, so they show the same everywhere.
- **`org_chart_nodes`**: one box per `(department, person)`, with `kind` = `pic` | `member` | `supporting` | `new` | `open` and `position` within the column. `open` boxes have a `title` and no person. `note` shows under the name for members ("Images") and in brackets after it otherwise ("Shaelmy (Store)").
- **`org_chart_meta`**: one row, the last edit time, shown as "As of <date>". Also holds:
  - `top_person_id`: the box above every department (the CEO / Director box, seeded with Dobie). It counts toward headcount and locations. Set it with `saveOrgTop`.
  - `labels` jsonb: staff overrides for all fixed chart text (title, stat labels, legend, box subtitles, top-box title). The keys and their i18n defaults are in `ORG_LABEL_DEFAULTS`. A blank override falls back to the default, and an override shows in both languages. Set them with `saveOrgLabels` from the "Chart text" dialog.
- **`org_chart_people.username`**: the portal account the person links to (FK `staff(username)`, `ON UPDATE CASCADE`, `ON DELETE SET NULL`). Outside edit mode their name links to `/team/<username>`. Editors choose the account in the box editor, the top-box editor and People. A new name is pre-matched with `guessUsername()` ("Sook Teng" → `sookteng`).
- These were added by `sql/org_chart_top_and_labels_migration.sql`, applied 2026-11-27.
- The counts and the Team locations panel are **computed**, not stored (`orgStats` / `orgLocations`): headcount = distinct people on the chart, part-time from the person flag, open = `open` boxes. People with no location (e.g. Dobie) are counted but not listed under a location.
- In the box editor, typing a different name **switches the box to that person** (creating them if new). Renaming someone everywhere is done in the People dialog.

### New Product Launch Workflow (`npl_workflow`, `npl_workflow_files`)

Backs `/market-ops/new-product-launch-workflow` (Market Ops, below Master List), ported from the standalone "New Product Launch Workflow Draft" HTML. It shows a swim-lane diagram of 13 steps across Supply Chain / Market Ops / Visual, a step detail panel, a team filter and each team's full SOP. It has its own English / 中文 switch, which defaults to the portal language. DDL: `sql/npl_workflow_migration.sql`, run by hand.

- **`npl_workflow`**: one row (`id = 1`) holding the whole bilingual document as `content` jsonb: steps `en`/`zh`, `sharedActions` (team-specific actions per step), `extras` (each team SOP's closing sections) and `labelTemplateUrl`. Its shape is `workflowContentSchema` in `lib/npl-workflow/constants.ts`.
  - **No row = nothing saved yet**: the page shows `lib/npl-workflow/default-content.json` (the draft's content) with revision 0, and the first save inserts the row.
  - `revision` is bumped on every save. A save carrying a stale revision is refused (`errors.nplConflict`), so two editors can't overwrite each other.
- **`npl_workflow_files`**: attachments, base64 in `data`, pinned to a step (`scope_type='step'`, `scope_id` `1`–`13`) or a team SOP (`'team'`, `supply|ops|visual`). Uploads go through `POST /api/npl-workflow/files`, not a server action, because server action bodies cap at 1 MB. Files are capped at 4 MB (Vercel's body limit). Downloads go through `GET /api/npl-workflow/files/<id>`.
- The diagram's geometry (card positions, arrows, phases, lanes) is code in `lib/npl-workflow/constants.ts`, not data. Only the text is editable.
- **Who can edit:** viewing needs page access (`assertItemAccess`). Editing needs that **plus** admin or leader (`canManageProfiles`), checked in `lib/actions/npl-workflow.ts` and the API routes. Both tables have RLS on with **no policies**, so all reads and writes use the service client after those checks.
- Viewer labels follow the page's own language switch, so they live in `VIEW_LABELS` (constants file), not `lib/i18n`. Editor chrome uses `t("nplWorkflow.…")`.

### Staff skills (`skills`, `staff_skills`)

These back the **Skills** tab of `/team/<username>`. They replace the `# Skills` sheet of the "Performance and Development" workbook. The DDL and seed are in `sql/staff_skills_migration.sql`, which is run by hand.

- **`skills`**: the shared catalogue. Columns are `team` (one of `SKILL_TEAMS`), `task`, `market` (free text such as `US/CA/MX`, nullable), `description` and `position`.
  - The same task repeats per market, and under Others per description, so it is unique on all four columns.
- **`staff_skills`**: one row per `(username, skill_id)`. `level` is `in_charge`, `can_do` or `learning`.
  - **No row means not applicable.**
  - "Total skills" is in charge + can do, matching the sheet's count of 1s.
  - `username` follows staff renames via `ON UPDATE CASCADE`.
- **Seed:** the sheet's font colour carried the level (red 1 = in charge, black 1 = can do, blue 0 = learning).
  - Sheet columns for people without a portal account (Jimmy, Rita, Sunny, Le Qi, Shaelmy) are dropped by the join on `staff`.
  - Their levels are still listed in the seed, so they can be re-run by hand once those accounts exist.
- **Who can edit:** everyone can view. Only **admins and leaders** (`canManageProfiles` in `lib/roles.ts`, which excludes moderators) can change levels or add catalogue skills.
  - Server actions are in `lib/actions/skills.ts`. Constants and types are in `lib/skills-constants.ts`.
- **Skill history** (`staff_skill_history`, DDL `sql/staff_skill_history_migration.sql`, run by hand): an
  `AFTER INSERT/UPDATE/DELETE` trigger on `staff_skills` logs every real level change (`old_level` → `new_level`,
  null = not applicable, `changed_by` from `updated_by`). `setStaffSkillLevel` stamps `updated_by` before a delete so
  the trigger sees who cleared it. The migration writes one `is_baseline` row per existing level, marking where
  tracking started; baseline rows never count as improvements. Changes before the migration are not recoverable.
  Until it is applied, every read treats the missing table as empty history (`historyOrEmpty()`).
- **Skill dashboards.** Shared logic lives in `lib/skills-analytics.ts`: improvement = level rank goes up; coverage =
  in charge + can do ÷ the skill team's *relevant* people (anyone holding any skill in that team); gaps = under 50%.
  - The Skills tab has a **Progress** card (`components/team/skill-progress.tsx`), and each skill name links to its dashboard.
  - **`/team/skills/<id>`** (`getSkillDetail`, `components/team/skill-detail-view.tsx`) is visible to everyone.
    `?from=<username>` adds that person's level and history and the back link.
  - **`/team/skills`** (`getSkillsOverview`, `components/team/skills-overview.tsx`) is **admins and leaders only**
    (`canManageProfiles`): the server page redirects everyone else to `/team`, and the action re-checks. It is not in
    `NAV_GROUPS`; the entry point is a button on `/team`. `skills` is a reserved username (`RESERVED_USERNAMES` in
    `lib/actions/staff.ts`), since the static route would shadow `/team/skills`.
  - All three views refetch every 30s while visible (`useVisiblePolling`, `lib/use-visible-polling.ts`). Skills added in
    the last `NEW_SKILL_DAYS` (14) get a "New" badge.

### Work schedules (`staff_work_schedules`)

Each person's usual weekly hours. Entered by the person themselves on **Profile settings** (`/settings`, right-hand
"Work schedule" card, `components/team/work-schedule-editor.tsx`), shown on the **Work Schedule** tab of
`/team/<username>` (`?tab=schedule`, `staff-schedule-view.tsx`) and on **`/team/schedule`**
(`team-schedule-dashboard.tsx`, the "Team work schedule" button on `/team`). DDL: `sql/staff_work_schedule_migration.sql`,
run by hand; until then every schedule reads as "not set" and saving returns `errors.workScheduleNotReady`.

- One row per `username` (FK, `ON UPDATE CASCADE`, `ON DELETE CASCADE`): `timezone` (IANA) and `days` jsonb, always 7
  entries Monday first: `{ working, start, end, breaks: [{ start, end, label }] }`, times `"HH:MM"` in that timezone.
  `end <= start` = the shift runs past midnight. Off days keep their times so switching them back on restores them.
  `hasHours: false` ("Set hours" switch off) = working that day with no set hours: it counts as a working day
  (dashed green bar, "Working today" status) but adds no hours, isn't "available at" any time, and is left out of
  per-day averages. Matched by calendar date, not converted between zones. Missing key (older rows) = `true`.
- Validation is `workScheduleSchema` + `dayIssue()` in `lib/work-schedule.ts` (breaks inside the shift, no overlaps), run
  in the editor and again in `saveMyWorkSchedule`. **Only your own row can be written**; anyone signed in can read all.
  RLS on with no policies, service client in `lib/actions/work-schedule.ts`.
- **All hours are computed, nothing is stored**: `lib/work-schedule.ts` places a weekly template on real dates via
  `intervalsBetween()` / `hoursOnDate()` (Intl-based zone conversion, DST-safe), so the dashboard can show everyone in one
  viewing time zone and a shift can land on a different day there. Week = Monday–Sunday. It is the usual pattern, not
  attendance: leave and holidays are not subtracted.
- `/team/schedule` is visible to every staff member (not a `NAV_GROUPS` page). `schedule` is a reserved username, like
  `skills`, since the static route would shadow `/team/schedule`.

### Supply Partners tables

These back `/supply-chain/partners`, which has two views: **Factories** and **Forwarders**. Large colour-coded tiles switch between them (`?view=forwarders`).
Each view is a spreadsheet-style grid that mirrors the original Excel sheets: field labels down the left, one column per partner, and every cell editable inline by anyone with access to the page.
The DDL and seed are in `sql/supply_partners_migration.sql`, which is run by hand.

- **`supply_partners`**: `kind` (`factory` | `forwarder`), `short_name` (unique per kind, case-insensitive) and `sort_order`.
- **`supply_partner_fields`**: one row per cell, `(partner_id, field_key, value)`. Clearing a cell deletes its row.
- **Field keys live in code** (`lib/partners-constants.ts`), so adding a row needs no migration.
  - Forwarder lane rows are stored as `<lane>.<field>` (e.g. `us.ref_price_ss`), and the UI shows one lane at a time.
  - `setPartnerField` rejects any key that is not in the registry.
- **PIC rows** (`pic_sc`, `pic_sc_2`, `pic_mo` = Supply Chain PIC 1/2, Market Ops PIC; `PIC_FIELD_KEYS`) hold portal usernames, several separated by commas (`splitPicNames`). The grid links each name that matches a `staff.username` (case-insensitive) to `/team/<username>`; unmatched names stay plain text. Seeded from the Factory tab of `20261214 Factory and Logistics.xlsx` on 2026-12-18.
- Server actions are in `lib/actions/partners.ts`. Reads use the RLS client and writes use the service client, gated by `isAllowed(…, "supplyChain", "partners")`.

### Sourcing (`sourcing_*`)

Backs `/supply-chain/sourcing`, rebuilt on 2026-12-10 from the **"新品寻源" prototype** (`assets/采购寻源.html` +
`新品寻源_空白报价模板_含合并填写示例.xlsx`, outside the repo). DDL: `sql/sourcing_migration.sql` (applied 2026-12-03) **plus
`sql/sourcing_v2_migration.sql`, which must be run before deploying the v2 code** (additive; old columns kept, drop block at
the end). All four tables have RLS on with **no policies**; reads and writes use the service client in
`lib/actions/sourcing.ts` after the page check (view = `isAllowed`, writes = `requireItemEdit("supplyChain", "sourcing")`).
**Fully i18n-converted** (`sourcing.*` keys; the zh text is the prototype's own wording).

- **Two views**: 新品 (stages `pending` + `found`, found rows get an 已找到 badge) and 历史记录 (`history`). Rows expand
  in place (`?id=` deep-links one open, `?view=history`). 归档 archives; 移回新品 restores to `found` if `imported_at` is set,
  else `pending`. History is read-only: every factory/quote/file write refuses it.
- **`sourcing_products`**: only the name is required. `imported_at` = last successful Excel import.
- **`sourcing_suppliers`** (工厂, cascade) → **`sourcing_quotes`** (one flat line each, cascade). Field lists and DB column
  maps are `SUPPLIER_FIELD_COLUMNS` / `QUOTE_FIELD_COLUMNS` in `lib/sourcing-constants.ts` (`config` = column
  `accessories`). Quote `status` is a `QUOTE_STATUSES` key (9 sample states) **or free text kept as typed in the Excel**,
  so there's no CHECK; `statusFromText()` maps the Chinese labels back to keys.
- **上传 Excel** parses the quote template **in the browser** (`lib/sourcing-workbook.ts`, ported from the prototype;
  DOMParser + DecompressionStream, never import server-side), because a workbook with photos can exceed Vercel's ~4.5 MB
  body limit. Any issue (cell-addressed, translated) blocks the import. Otherwise `importSourcingWorkbook()` **replaces**
  all factories, quotes and quote photos and sets `found` + `imported_at`; the browser then uploads each picture once (a
  merged photo cell is shared via `alsoQuoteIds`) and the workbook itself if ≤ 4 MB (else it isn't kept, and the user is told).
  Merged photo/colour/accessory cells are stored in `sourcing_quotes.merged` and shown as tall cells.
- **Quote photos can be shared** by several quotes: deletes go through `deleteUnusedPhotos()` / the upload route's
  still-referenced check, never a blind delete.
- **`sourcing_files`**: base64, uploaded through `POST /api/sourcing/files` (4 MB per file), served by
  `GET /api/sourcing/files/<id>`. 查看 Excel re-downloads the workbook and renders it client-side (`excel-viewer.tsx`).
- The quote template is a static file, `public/sourcing/quote-template.xlsx`. The parser matches its Chinese headers
  literally, so changing the template means changing `COLUMNS_V2` / the block offsets in `readFactoryQuotes()`.
- **Import products from Excel** (`previewSourcingImport` → `importSourcingRequests`) is the separate bulk *new-product*
  list (`lib/sourcing-import.ts`, template `GET /api/sourcing/template`). Rows without a Portal ID are new requests;
  rows with one (from **Export**) update that product and need only a name; products removed from an exported file
  are deleted. Its per-column notes and per-row parser messages are still English.

### Price List (`sku_price_ranges`)

Backs `/market-ops/price-list` (Market Ops, below Products). For every US SKU it shows the current Amazon price against a staff-set **Low / Ideal / High** range, with profit at each price. It replaces the "Portal HOME PAGE" pricing columns of `ShopLaLa Pricing (US).xlsx`. DDL is in `sql/sku_price_ranges_migration.sql`, and the sheet import is in `sql/sku_price_ranges_seed.sql` (897 rows, `on conflict do nothing`). Both are run by hand.

- **Rows**: NA-region `sku_master_list` SKUs in Master List order, plus any SKU that has only a range row.
- **`sku_price_ranges`** is one row per SKU and holds only what no other table has:
  - `ideal_price`, `low_price`, `high_price` and `flexibility`.
  - `pcs_per_set`, for "Ideal $/PC".
  - `storage_usd` and `sheet_fixed_cost_usd`, both from the sheet.
  - `range_updated_at` / `range_updated_by`. These are stamped by `savePriceRange` only when one of the three prices changes. A null `by` means the value was imported from the sheet.
  - There is **no** `low ≤ ideal ≤ high` CHECK, because 8 sheet rows break that order. `savePriceRange` enforces the order on edit, and the page flags those rows.
- **Joined live in `getPriceList()`** (`lib/actions/price-list.ts`):
  - **Current price and FBA fee**: the latest US `fba_fee_snapshots` (`sales_price`, then `your_price`).
  - **Landing cost and factory**: `product_prices`.
  - **Active plan**: `price_change_plans`.
- **Price history** has no table of its own. It reads the daily `your_price` / `sales_price` in US `fba_fee_snapshots` (kept 400 days; data starts 2026-10-01).
  - The table's "Now" cell shows the move since the oldest snapshot within `PRICE_TREND_DAYS` (30) (`trendFromPrice`, `trendDate`).
  - The expanded row's **Price history** panel (`components/price-list/price-history.tsx`, `getSkuPriceHistory`) charts both prices against Low / Ideal / High and break-even, and lists every change. `priceChanges()` in `lib/price-list.ts` merges a same-day identical Your/Sales move into one "Both prices" row.
  - It is the price Amazon reported each day, not a log of who changed it. Range (Low/Ideal/High) edits still keep only the latest `range_updated_at` / `by`.
- **Adding SKUs** (edit access; all writes go to `sku_price_ranges` only, never the Master List):
  - **Add SKU** dialog → `addPriceListSku`. It refuses a SKU that already has a range row.
  - **Import from Excel** → `previewPriceListImport` → `importPriceList`. The import **re-uploads and re-parses the file** rather than trusting preview rows from the browser. It upserts by SKU. A blank cell keeps the stored value and `clear` empties it. A file from **Export** is the new truth instead: blank clears, and SKUs removed from it lose their range row (see "Export → edit → import"). A row with a bad value, or one that would break Low ≤ Ideal ≤ High, is skipped and the rest import.
  - **Download template** → `GET /api/price-list/template` (view access), built by `lib/xlsx/price-list-template.ts`.
  - The columns, header aliases and per-cell validation live in one place, `lib/price-list-import.ts` (`IMPORT_COLUMNS`, `parseRowCells`), shared by the template, the parser and the Add SKU dialog. Add a column there, not in three places.
  - A SKU added here that isn't on the Master List still shows, at the end of the list (ranges-only rows).
  - The template's "Price List" sheet has a legend beside the table (columns I–K: every column, each Flexibility option, the upload rules), plus a hint on each cell. The parser only reads the columns it knows, so the legend is ignored on upload.
  - **What each Flexibility tag means** is `FLEXIBILITY_HELP` in `lib/price-list.ts`. The pricing sheet only had the words; these are the portal's working definitions, shown in the template and next to every Flexibility picker (`FlexibilityHint`).
- **Profit model** (`lib/price-list.ts`, which matches the sheet): profit = price × (1 − 39.5%) − fixed cost.
  - The 39.5% is 15% referral, 10% PPC, 8.5% returns and 6% misc.
  - Fixed cost = landing (RMB ÷ the page's exchange rate) + FBA fee + storage.
  - The exchange rate is staff-editable from the page toolbar. It lives in **`price_list_settings`**, a one-row table (`id = 1`) with `rmb_per_usd`, `updated_at` and `updated_by`, written by `saveExchangeRate` (edit access to `price-list`, rate between 3 and 15). DDL and the 6.9 seed are in `sql/price_list_settings_migration.sql`. With no row, the page uses `DEFAULT_RMB_PER_USD` (6.9). The page falls back to `sheet_fixed_cost_usd` when the landing cost or the FBA fee is missing.
  - Break-even is the price where profit is $0.
- **Who can do what:**
  - Range edits need edit access to `price-list`.
  - Starting a plan from the expanded row calls `createPricePlan` (US marketplace), so it needs edit access to **Price Change Plans**. The page passes `canCreatePlans` so the button is hidden from everyone else.
  - Reads use the RLS client. Writes use the service client.

### Excel upload templates ("Download template")

Every page with an Excel upload offers a template: a "Download template" button in its toolbar and/or a
"Don't have the file yet?" box in its upload panel (`DownloadTemplateButton` / `TemplateHint` in
`components/download-template-button.tsx`). Price List and Sourcing build theirs from the same column list as
their parsers (`lib/xlsx/price-list-template.ts`, `lib/xlsx/sourcing-template.ts`). The rest (Products, FBA Fee
Tracker true dims, Listing Score bulk notes, Master List, Price Change Plans bulk, PPC Top Up daily cap) are
specs in `lib/xlsx/import-templates.ts`, laid out by `lib/xlsx/import-template.ts` and served by
`GET /api/import-templates/<kind>` (view access to the page). **Their headers must match what each page's
parser recognises (named on each spec), so change the two together.**

- Row 1 is the exact header only (no `*`: some parsers match header text exactly); a guide sits beside the
  table from row 2, so no parser ever reads it.
- Master List, Price Change Plans and PPC parse **every sheet**, so their templates are a single sheet with the
  example in the guide. The others read only the first sheet and also get "Example" and "Instructions" tabs.
- PPC's template pre-fills all 144 slots, plus the marketplace from `?country=`.

### Export → edit → import ("Export" buttons)

Every page with an Excel import also has an **Export** button (`ExportButton` in
`components/import-export/export-button.tsx`, view access): `GET /api/exports/<kind>` (`lib/xlsx/exports.ts`)
writes the page's current data into the same layout as its template, so staff can edit the file and upload it
through the page's usual import. Kinds: `products`, `price-list`, `master-list`, `sourcing`, `fba-true-dims`,
`price-change-plans`. Listing Score's own Excel export and PPC's daily cap export (now with a Marketplace column
and a blank row above Total) already re-import, so they have no entry.

- **The export marker** (`lib/xlsx/export-marker.ts`): a `veryHidden` sheet `_portal_export` holding the kind,
  who exported it, when, and the key of every exported row (SKU; Sourcing uses the product id, written to a
  "Portal ID" column). Parsers that read every sheet must use `dataSheetNames()` to skip it.
- **Only an exported file deletes** (`planDeletes()` in `lib/import-sync.ts`): rows that were in the export, are
  gone from the file, and still exist are deleted. Rows added on the page after the export aren't in the key list,
  so they're kept; a row skipped for a bad value still counts as present. A file without the marker (the blank
  template, or any other sheet) only adds and updates, as before. The preview shows it with `<SyncNotice>`.
- **Deletes apply on Products, Price List (the range row), Master List and Sourcing** (product + factories,
  quotes, photos; History never). FBA true dims, Listing Score notes, Price Change Plans and PPC never delete:
  the user chose to leave rows missing from the file alone there.
- In an exported Price List file a blank cell **clears** (the file holds every value); elsewhere blank keeps.
  Products writes `Unassigned` (`UNASSIGNED_FACTORY`) for a SKU with no factory, so it doesn't inherit the row above.
- Master List: an export is read exactly (SKU + Regions, `parseRegionsCell`) instead of by column detection, and
  `applyMasterListSync` sets the file's order and regions (SKUs added since the export go after it).
- Price Change Plans: **Import changes** (`plan-sync-sheet.tsx` → `lib/actions/price-plan-sync.ts`) updates
  target/step of active plans and starts plans for new rows via `createBulkPricePlans`. It never cancels.
- FBA true dims and Listing Score notes now **preview first** (`dryRun`), and rows equal to what's stored are
  skipped, so an untouched export changes nothing (FBA's source doesn't flip to Manual). FBA exports cm/kg at full
  precision so values convert back exactly.
- Every import that changes data still re-reads the uploaded file on apply rather than trusting the preview.

### Central Library (`library_requests`, `library_documents`, storage bucket `library`)

Backs `/library` (sidebar fixed block, below Org chart, with an amber pending badge for approvers; not in
`NAV_GROUPS`, everyone can view). DDL + private bucket: `sql/central_library_migration.sql`, run by hand.
Both tables have RLS on with **no policies**; all access is the service client in `lib/actions/library.ts`.

- **Departments** = `marketOps` | `supplyChain` | `visual` (`lib/library/constants.ts`). Yours come from
  Teams on profiles: a team named the department or starting with it ("Market Ops EU") counts
  (`departmentsForTeams`). Admins get all three. You upload only to your own departments.
- **Approvers** = `canManageProfiles` (leaders + admins), any department, including their own requests. The
  role is re-read from `staff`, not the JWT.
- **Data updates** go to one of the targets in `lib/library/targets.ts` (Products, Price List, Master List,
  Price Change Plans, FBA true dims, PPC daily cap, Sourcing products, Listing Score notes). Each has an
  adapter in `lib/library/adapters/` (`plan` → a row-level `ChangeSet` from `lib/library/changeset.ts`,
  `apply`, `snapshot`). Adapters call the pages' own preview/import actions.
- **Every page's Excel import now ends in the Library.** Its apply button opens `SubmitForApprovalDialog`
  (`components/library/submit-for-approval.tsx`), which uploads the file and calls `submitLibraryRequest`;
  approvers also get **Apply now** (same approve path, logged and backed up). The pages' apply actions
  (`importProductPrices`, `importPriceList`, `applyMasterListSync`, `applyPlanSync`, `importSourcingRequests`,
  non-dryRun `bulkUpdateTrueDims` / `bulkImportListingNotes`) call `requireLibraryApply()`
  (`lib/library/guard.ts`) and refuse outside the Library (`errors.useLibrary`). `replaceSkus` / `addSkus` /
  `updateScheduleSlots` stay ungated: they back the Add SKUs dialog and single-cell PPC edits. Master List
  plain files and PPC store the detected SKUs / slot changes in `options` at submit, so approval doesn't re-run AI.
- **Library context** (`lib/library/context.ts`, AsyncLocalStorage): while an adapter runs, `getSession()`
  returns the actor as admin and `getMyPermissions()` grants everything, so the pages' gated actions work for an
  approver without Edit access to that page. `purpose: "apply"` is what `requireLibraryApply()` checks.
- **Approve** claims the row atomically (`pending` → `applying`), snapshots the page to
  `backups/<id>/` (reverts to pending if the backup fails), applies, then sets `approved` or `failed`. The
  reviewer's preview is a **live re-plan** against today's data, with a warning when it differs from the one
  stored at submit.
- **Backups**: the last `BACKUPS_KEPT` (3) approved/failed uploads per target keep their files; older ones are
  removed from storage and get `files_pruned_at`. Denied/cancelled files go after 30 days (on overview load).
  **Restore** re-applies a snapshot as a new `kind='restore'` request, approved at once and backed up itself.
- **Documents** (PDF, Word, PowerPoint, Excel, CSV; 50 MB, data files 5 MB) need approval too. Approved ones go
  into `library_documents` and show under **Resources** in `<PageHeader>` for their linked `page_path`
  (`getPageResources`, which returns `[]` if the table is missing).
- **Files** never pass through a server action: the browser uploads to a signed upload URL
  (`startLibraryUpload`, path `uploads/<username>/…`), and downloads redirect to signed URLs via
  `GET /api/library/files/<id>` (`?which=snapshot`, `?inline=1`) and `/api/library/documents/<id>`.
- **Notifications**: `library_request` (to approvers), `library_approved` / `library_denied` (with reason) /
  `library_failed` (to the submitter), linking to `/library?request=<id>`.

### Launch Checklist (`launch_products`, `launch_steps`)

Backs `/supply-chain/launch-checklist`: one checklist per new SKU, built from the Supply Chain columns of the
"Dobie Full version" tab of `New Launch Checklist by Dobie 20261208.xlsx` (outside the repo). Market Ops and
Visual will get their own pages over the same SKUs later. DDL: `sql/launch_checklist_migration.sql`, run by hand.
RLS on with **no policies**; service client in `lib/actions/launch-checklist.ts` after the page check (writes:
`requireItemEdit("supplyChain", "launch-checklist")`). Fully i18n'd (`launchChecklist.*`).

- **The 24 steps live in code** (`LAUNCH_STEPS` in `lib/launch-checklist.ts`): phase, whether it can be N/A, and
  what its duration counts from (`from`, the sheet's row 14; "SKU created" = the New SKU Form step).
  `launch_steps` holds one row per touched step (`done_on`, `note`, `not_applicable`); no row = not started, and
  saving a step with no date, note or N/A deletes the row.
- **`launch_products.started_on`** is the "first entry" every duration starts from.
- **Derived, not stored** (`stepStatus()`): Supplier briefing takes the Packaging details date when
  `new_supplier` is false, unless set by hand (counts as done). ETA shows ETD + `ETA_DAYS_AFTER_ETD` (30) as
  "expected" only; it is done when someone enters it.
- **PICs**: `pic_sc` / `pic_mo` null = the factory's `pic_sc` / `pic_mo` fields in Partners (matched by
  `short_name`, case-insensitive; added to `FACTORY_FIELDS`, no migration). `pic_visual` is free text.
- **ASIN**: latest US `fba_fee_snapshots` row for the SKU in the last 14 days. Listing status and image (also in
  the sheet) aren't built yet.
- **Bulk update**: edit-access staff tick SKUs in the list (header box = select all on that tab), then
  "Update steps" opens `bulk-dialog.tsx` → `bulkSaveLaunchSteps()`: mark the ticked steps done (one date),
  N/A (optional steps only) or clear, for every selected SKU. Finished steps are skipped unless
  "also change" is ticked; notes are always kept. Same box-check Task rule, one per SKU.
- Ticking **Box design created** for the first time creates a Task (via `createTrackedTask`) assigned to
  `BOX_CHECK_USERNAME` (`dobie`) for the final check.
- **Performance** tab: per-step days per SKU plus averages, supply chain cycle (first entry → ETD) and first
  entry → ETA. "Actual arrival at Amazon" from the API (the sheet's last column) is not built yet.

### Product prices (`product_prices`)

Backs `/market-ops/products`: the factory price list, in RMB, grouped by factory. DDL is in `sql/product_prices_migration.sql`.

- Columns: `sku` (UNIQUE, case-sensitive), `partner_id` → `supply_partners(id)`, `price_rmb numeric(12,2)` (nullable), and `position` (sheet order).
- Detail columns (`sql/product_price_details_migration.sql`, applied 2026-10-30), all editable inline and all nullable:
  - `tier` (`SS`/`OS`, unit per pack size), `term` (`EXW`/`FOB`), `material` (the sheet's "Type": `Wood`/`Coco`/`Other`).
  - `local_delivery_rmb` (factory to our Guangzhou warehouse) and `shipping_fee_rmb` (Guangzhou to US Amazon FBA) are per unit, `numeric(12,4)`. In the source sheet local delivery is blank exactly on FOB rows, because the supplier pays; the UI shows a grey "Supplier" and counts it as 0. Staff can type `Supplier` in that cell on any row: it saves `0`, and a `0` always shows as the grey word.
  - `commission_rate` (sheet's "Com", `0.03` = 3%). The commission amount is never stored: `commissionRmb()` derives it from the price, like the sheet's formula, so the sheet's "Commission" column isn't imported.
  - `price_updated` is text, the sheet's "Up date": `2026-07-09`, or `2026-07` when only a month was given.
  - The Total column is `landedCostRmb()`: price + local delivery + shipping + commission. Blank until a row has a shipping fee.
- `partner_id` uses `on delete set null`. Deleting a factory in Partners keeps its prices, which then show under "Unassigned".
- This table is independent of `sku_master_list`. A SKU can be in one without the other.
- Server actions are in `lib/actions/product-prices.ts`. Shared types, `formatRmb` and the sheet parser (`parsePriceMatrix`) are in `lib/product-prices.ts`.
- Writes need `isAllowed(…, "marketOps", "products")`. `getPriceForSku` only needs a session, because the Master List SKU dialog shows the price to everyone.
- **Excel import** (`parsePriceExcel` → preview → `importProductPrices(formData)`, which re-parses the file):
  - It upserts by SKU. It only deletes SKUs removed from a file made by **Export** (see "Export → edit → import").
  - Detail columns are written only if the sheet has that header, so an older Factory/SKU/Price file leaves them alone. A blank cell under a header that is present clears the value.
  - A blank factory cell inherits the factory above it.
  - Factories that aren't in Partners are **created there automatically**, matched to `short_name` case-insensitively.
- **Deep links:**
  - `?factory=<short_name>` (or `unassigned`). Partners' factory column headers link here.
  - `?sku=<sku>` highlights that row. The Master List dialog's "Go to price list" links here. A SKU with no price shows an "Add it" banner.

### Master List (`sku_master_list`)

Backs `/market-ops/master-list`: `id`, `sku` (UNIQUE, case-sensitive), `position` (hand order, drag to reorder), `regions`. Actions in `lib/actions/sku-list.ts`.

**`regions text[]`** holds `na` (US/CA/MX) and/or `apac_eu` (AU/EU/UK). Both are allowed; `{}` means Uncategorised. Keys, labels and `regionForMarketplace()` live in `lib/sku-regions.ts`, and must match the CHECK in `sql/sku_regions_migration.sql` (applied 2026-10-26, which backfilled every existing SKU to `{na}`).
- **Filter:** the page's region tabs filter the base list only. The SKU detail dialog's marketplace picker is unaffected.
- **Drag:** dragging inside a tab reorders that subset within the slots it already holds, so hidden SKUs never move.
- **Adding SKUs:**
  - + Add SKUs and Pull from Amazon tag new SKUs with the ticked regions, and only ever *add* regions to SKUs that are already listed.
  - Excel import adds SKUs as Uncategorised, except a file from **Export**, whose Regions column is applied.
- **Changing a SKU's regions:** use the row tag (`setSkuRegions`).
- `replaceSkus` and `reorderSkus` never write `regions`.

**Pull from Amazon** (`fetchAmazonMissingSkus` → preview → `addSkusGrouped`) is additive only. It never deletes anything, and existing rows keep their relative order.
- `listSellerSkus()` in `lib/amazon/sp-api.ts` uses searchListingsItems with `withStatus=BUYABLE`. That search stops after 1000 items, and US alone has more than that, so it walks `createdDate` windows.
- `amzn.gr.*` SKUs (Amazon Grade & Resell, 500+ on US) are skipped.
- Each new SKU goes directly below the last row of its prefix group, meaning its leading capital letters (`skuPrefix` / `planInsertions` in `lib/sku-grouping.ts`). With no exact group, it goes with the longest shared prefix of 2+ letters; otherwise at the end.

### Supabase clients

```typescript
// Server components / actions / API routes
import { createClient } from "@/lib/supabase/server";
const supabase = await createClient();

// Client components (browser)
import { createClient } from "@/lib/supabase/client";
const supabase = createClient();
```

---

## Internationalization (English / 中文)

Each person picks a language on **Profile settings** (`/settings`). The choice is saved to `staff.language` and to the `portal_lang` cookie. Login copies `staff.language` into the cookie, so the choice follows them to other devices. DDL: `sql/staff_language_migration.sql`, run by hand. There is no locale in the URL and no i18n library; it's a small in-house layer in `lib/i18n/`:

- **`messages/en.ts`** is the source of truth for every key. **`messages/zh.ts`** is typed `Messages`, so a missing or extra Chinese key is a `tsc` error.
- **Server code** (server components, actions, route handlers) uses `const t = await getT()` from `lib/i18n/server.ts`.
- **Client components** use `const t = useT()` from `lib/i18n/client.tsx`. The root layout passes the dictionary down, so client code never imports the dictionaries.
- Placeholders use `{name}`: `t("dashboard.welcome", { name })`. Keys built at runtime use `t.dynamic(key, fallback)`.
- **Nav text** stays English in `lib/nav.ts` and is translated by id via `useLocalizedNav()` and `localizeNavItem()` in `lib/i18n/nav.tsx`. `<PageHeader title={item.name}>` translates nav names automatically through `<NavText>`.
- **Dates and numbers** go through `formatDate()` and `formatNumber()` in `lib/i18n/format.ts`.
- **Errors from server actions** are translated on the server with `tr("errors.…")`. `"Not found"`, `"Unauthorized"` and `"Forbidden"` stay as untranslated sentinels, because the UI compares against them.

> **Never hard-code UI text in a converted file.** Add the key to both `en.ts` and `zh.ts`.
> - `eslint.config.mjs` lists the converted files in `I18N_ENFORCED`. A `no-restricted-syntax` rule there fails on English JSX text and on English `placeholder`, `title`, `aria-label`, `alt` and `label` strings.
> - When you convert a page, add it to that list.
> - **Phase 1 (done):** the shell (sidebar, topbar, user menu, page header), Login, Settings, Dashboard, Team (Profile and Skills tabs), and Admin → Users.
> - **Not yet converted:** Supply Chain, Market Ops and the Automations & Tools pages. In 中文 mode they still show English.

**What is not translated:** staff-entered data (task names, partner notes, SKUs, priority-level labels) and generated Excel or Telegram output. The one exception is the skills catalogue: `skills.task_zh` and `skills.description_zh` are optional Chinese text, shown in 中文 mode with the English as fallback. They're seeded as drafts for staff to review.

### Default page (`staff.default_page`)

Each person picks where they land after signing in, on **Profile settings** (`/settings`, "Default
page" card). DDL: `sql/staff_default_page_migration.sql`, run by hand; until then everyone keeps
landing on the Dashboard.

- Stores a page path (`/others/tasks`); `null` = Dashboard. Choices are the sidebar's fixed pages
  (`FIXED_LANDING_PAGES` in `lib/default-page.ts`: Dashboard, Team, Org chart) plus every
  `NAV_GROUPS` page the person can open (`getDefaultPageSettings` / `setDefaultPage` in
  `lib/actions/staff.ts`).
- **Resolved at use time, not trusted:** `resolveLandingPath()` sends them to the Dashboard if the
  stored path no longer exists (a moved URL) or they've since lost access. The login route returns
  it as `redirect` (`landingPathFor()` in `lib/permissions.ts`, since the new cookie can't be read
  back in the same request); `/` uses `getMyLandingPath()`.

## Server Actions

All server actions live in `lib/actions/` and follow the `{ data, error }` return shape.

```typescript
import { listStaff, createStaffMember, getCurrentUser } from "@/lib/actions/staff";

const { data, error } = await listStaff();
```

Admin-only actions (`listStaff`, `createStaffMember`, `updateStaffMember`, `renameStaffMember`, `resetPassword`, `deleteStaffMember`) call `requireAdmin()` internally and return `{ data: null, error: "Unauthorized" }` if the session role isn't `"admin"`. `getStaffDirectory` (backs `/team`) and `getCurrentUser` only require a valid session — any authenticated staff member, not just admins.

> **Never export a plain constant (or a re-exported type) from a `"use server"` file for a
> client component to import.** Every export of a `"use server"` module is rewritten into a
> server-action reference by Turbopack's per-file transform, which works from syntax, not full
> type information. Hit this twice building Profit Analytics: exporting `PROFIT_COUNTRIES`
> (a plain array) directly from `lib/actions/profit-analytics.ts` rendered as `undefined`
> client-side (`.map is not a function`) — `tsc`/`eslint`/`next build` all passed anyway, since
> nothing about this is a compile error, only a runtime one a browser actually evaluating the
> bundle exposes. The fix (moving `PROFIT_COUNTRIES` to a plain sibling module,
> `lib/profit-analytics-constants.ts`) then tripped a second variant: re-exporting an *imported*
> type via `export type { X }` (as opposed to a type declared locally in the same file) produced
> a `ReferenceError: X is not defined` inside the compiled server-actions module. Locally
> declared types/interfaces (`export interface Foo {}`) are always safe to export from a
> `"use server"` file — they emit no JS at all — but constants and re-exported imported types
> are not. Put those in a separate, non-`"use server"` module and have every consumer (action
> file included) import from there directly, never through the action file.

---

## Navigation & Adding a Page

The sidebar has a fixed top block (Dashboard, Chat, Team — Chat is currently switched off by
`CHAT_ENABLED` in `lib/features.ts`, which hides the link, 404s `/chat` and blocks its server
action; the code is kept), then five **Layer-1 groups**, each
with its **Layer-2 pages**. Everything comes from one registry, `lib/nav.ts` (`NAV_GROUPS`), which
also feeds the dashboard's "Your access" grid, the Manage Users access editor, the AI chat's
`list_portal_pages` tool, and the permission universe (`ALL_ITEM_IDS` in `lib/permissions.ts`).

| Layer 1 (permission `Section` / route prefix) | Layer 2 pages |
|---|---|
| Dashboard (`dashboard` / `/dashboard`) | Goal vs Performance\*, Profit Analytics |
| Supply Chain (`supplyChain` / `/supply-chain`) | Partners, Sourcing\*, Launch Checklist, Orders\*, Shipments\*, Automations\* |
| Market Ops (`marketOps` / `/market-ops`) | Products, Price List, Inventory\*, Advertisements\*, Master List, New Product Launch Workflow, and an **Automations & Tools** fold (`subgroup: "automations"`, routes `/market-ops/automations/<id>`; only the label was renamed on 2026-10-21, the key and URLs stayed): PPC Top Up, Top-Up Validation, Price Change Plans, Ads Bulk Generator, FBA Fee Tracker, Trends, Search Terms (Sponsored Brands Upload is retired: hidden by `SPONSORED_BRANDS_UPLOAD_ENABLED = false` in `lib/features.ts`, which drops it from `NAV_GROUPS` (so from the sidebar, dashboard, access editor and permission universe), 404s the page and refuses its `/api/tools/sponsored-brands-upload/*` routes. The code is kept. Ads Bulk Generator still uses its Library tables.) |
| Visual (`visual` / `/visual`) | Listing Score\* |
| Others (`others` / `/others`) | Calendar, Finance\*, Tasks, Company Inbox, Feedback |

\* = placeholder page (`components/placeholder-page.tsx`), still grantable per user like any other.

The sidebar renders **no icons** for Layer 1/2. Each group header is a coloured "pin" whose
colour is a CSS var (`--nav-dashboard`, `--nav-supply-chain`, `--nav-market-ops`, `--nav-visual`,
`--nav-others` in `app/globals.css`, with dark-mode variants), referenced by `NavGroup.colorVar`.
Groups and the Automations & Tools fold are collapsible, open by default, with fold state in
`localStorage` (`sidebar-folded`). Items still carry an `icon` — it's used by `<PageHeader>` and
the dashboard cards.

> **URLs moved on 2026-10-19** (was `/sales/*`, `/automations/*`, `/tools/*`, `/configuration/*`,
> `/communications/*`). `next.config.ts` `redirects()` keeps the old paths working. API routes
> (`/api/tools/...`) did **not** move. Permission sections were renamed the same day;
> `toPermissionSet()` in `lib/roles.ts` folds legacy keys (`sales→dashboard`,
> `automations|tools|configuration→marketOps`, `communications→others`) on every read, and
> `sql/nav_restructure_migration.sql` optionally rewrites stored rows. Item ids didn't change.

### Adding a page to an existing group

1. In `lib/nav.ts`, add a `defineNavItem({ name, description, icon, section, subgroup? })` export
   and put it in its group's `items`. `id` is slugified from the name; `href` is
   `<group prefix>[/<subgroup>]/<id>`.
2. Create `app/(portal)/<prefix>/[<subgroup>/]<id>/page.tsx` — `<PageHeader>` then whatever custom
   content (or `<PlaceholderPage item={…} />` for now).
3. Create a sibling `layout.tsx` that does `const level = await assertItemAccess("<section>", "<id>")`
   and returns `<ItemAccessProvider level={level}>{children}</ItemAccessProvider>`. That guard is
   what stops a direct URL visit, not the hidden sidebar link. Every server action / API route that
   **changes** data must call `requireItemEdit("<section>", "<id>")` (view-only staff are refused);
   read-only ones check `isAllowed(role, permissions, "<section>", "<id>")`. In the page's client
   components, hide edit controls with `useCanEdit()`. See "Page access levels" above.

That's it — sidebar, dashboard, access editor and permission sanitising all pick it up.

### Adding a Layer-1 group

Add the key to `Section` / `SECTIONS` / `EMPTY_PERMISSIONS` and the empty result in
`toPermissionSet()` (`lib/roles.ts`), its route prefix to `BASE_PATHS` and a `NavGroup` to
`NAV_GROUPS` (`lib/nav.ts`), and a `--nav-<name>` colour in both `:root` and `.dark` in
`app/globals.css`. No DB migration is needed: `staff.permissions` is untyped jsonb and missing keys
default to `[]`.

### Adding an API route

```typescript
import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // your logic here
  return NextResponse.json({ data: [] });
}
```

---

## Page Header Component

Every automation page uses `<PageHeader>` at the top:

```typescript
import { PageHeader } from "@/components/page-header";

<PageHeader
  icon={project.icon}               // LucideIcon component
  title={project.name}              // string
  description={project.description} // string
/>
```

Below `<PageHeader>`, each page is entirely custom — there are no shared layout constraints.

**Page guides (SOPs).** `<PageHeader>` puts a "Page guide" button next to the title (`components/page-guide.tsx`). It opens that page's Markdown guide from `page_guides`, which is keyed by URL path and has `body_en` plus an optional `body_zh` (English is shown when there is no Chinese). Everyone can read the guides. Admins and leaders (`canManageProfiles`) edit them in place, through `lib/actions/page-guides.ts`. Pages whose URL changes per record pass a shared key instead, e.g. `guidePath="/team/profile"`. The Dashboard home has its own header and renders `<PageGuideButton />` directly. DDL is in `sql/page_guides_migration.sql`, and the first drafts are in `sql/page_guides_seed.sql`. **When you build a new page, add its guide** (in the seed file or from the UI).

---

## Key Conventions

| Pattern | Detail |
|---|---|
| Server components | Default for pages and layouts |
| Client components | Add `"use client"` at top when using hooks/state/events |
| Server actions | `"use server"` in `lib/actions/`; return `{ data, error }` |
| Icons | Always from `lucide-react` |
| Styling | Tailwind CSS utilities; `cn()` from `@/lib/utils` to merge classes |
| Path aliases | `@/` maps to project root |
| UI primitives | `components/ui/` (Button, Input, Card, Skeleton, Badge, etc.) |

---

## Key File Reference

| File | Purpose |
|---|---|
| `lib/nav.ts` | Add/edit sidebar groups and pages (`NAV_GROUPS`) |
| `components/placeholder-page.tsx` | "Coming soon" body for not-yet-built pages |
| `lib/session.ts` | JWT sign/verify/cookie helpers |
| `lib/supabase/server.ts` | Supabase client for server-side code |
| `lib/supabase/client.ts` | Supabase client for browser code |
| `lib/actions/staff.ts` | Staff CRUD, `createStaffMember`, `getStaffDirectory`, `getCurrentUser` |
| `proxy.ts` | Route protection + role-based redirects (Next 16's renamed middleware) |
| `lib/permissions.ts` | `getMyPermissions`, `assertItemAccess`, `requireItemEdit` |
| `components/item-access.tsx` | `ItemAccessProvider`, `useCanEdit`, the "View only" badge |
| `app/(portal)/layout.tsx` | Sidebar + topbar shell |
| `app/(portal)/admin/users/page.tsx` | Create staff accounts and manage roles |
| `app/(portal)/team/page.tsx` | Read-only staff directory (visible to all staff) |
| `components/page-header.tsx` | Shared header for every page |
| `.env.local` | All secrets and env config |

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
