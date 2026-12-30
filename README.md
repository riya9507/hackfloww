# HackFlow — Hackathon Registration & Team Management Platform

A full-stack hackathon platform where participants can discover hackathons, register, create teams, join teams with an invite code, and manage their team from a protected dashboard.

Built with **Next.js (React) + Node.js API routes + Supabase Auth + Supabase PostgreSQL**.

---

## 1. What is included

### Phase 1 — Frontend
- Minimal, responsive white-theme interface
- Landing page with featured hackathons
- Events explorer with search, mode filter and “open only” filter
- Event detail page with registration form
- Participant dashboard with registrations, teams, create-team and join-team forms
- Team management modal: edit team, copy/rotate invite code, remove members, transfer leadership, leave team, delete team

### Phase 2 — Backend APIs
- `GET /api/events` — list published events with registration counts
- `GET /api/events/[slug]` — event detail
- `GET /api/registrations` — current user’s registrations
- `POST /api/registrations` — register for an event
- `GET /api/teams` — current user’s teams with members
- `POST /api/teams` — create a team
- `POST /api/teams/join` — join a team by invite code
- `GET /api/teams/[id]` — team detail (members only)
- `PATCH /api/teams/[id]` — update team (leader only)
- `DELETE /api/teams/[id]` — delete team (leader only)
- `DELETE /api/teams/[id]/members/[userId]` — leave team or remove member
- `POST /api/teams/[id]/regenerate-code` — rotate invite code (leader only)
- `POST /api/teams/[id]/transfer` — transfer leadership (leader only)
- `GET /api/me` — current user + profile
- `POST /api/auth/logout` — secure server-side logout

### Phase 3 — Database
- `profiles` (Users)
- `events`
- `registrations`
- `teams`
- `team_members` (join table, one team per user per event)
- Unique constraint on `(user_id, event_id)` prevents duplicate registrations
- Unique constraint on `(user_id, event_id)` in `team_members` prevents joining multiple teams for the same event
- Seed data for 6 hackathons

### Phase 4 — Secure Authentication
- Supabase Auth email/password registration and login
- Protected `/dashboard` route via Next.js middleware
- Server-side session verification on every protected API route
- Row Level Security (RLS) enabled on all tables
- Team mutations go through `SECURITY DEFINER` PostgreSQL RPC functions that are executable only by the service role
- Service role key is used only on the server and never exposed to the browser
- Secure logout clears the Supabase session and cookies

---

## 2. Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 15 App Router, React 19, TypeScript, plain CSS |
| Backend | Next.js Route Handlers (Node.js runtime) |
| Auth | Supabase Auth (`@supabase/ssr`) |
| Database | Supabase PostgreSQL |
| Validation | Zod |
| Icons | lucide-react |
| Deployment | Vercel |

---

## 3. Project structure

```text
.
├─ app/
│  ├─ api/
│  │  ├─ auth/logout/route.ts
│  │  ├─ events/route.ts
│  │  ├─ events/[slug]/route.ts
│  │  ├─ me/route.ts
│  │  ├─ registrations/route.ts
│  │  └─ teams/
│  │     ├─ route.ts
│  │     ├─ join/route.ts
│  │     └─ [id]/
│  │        ├─ route.ts
│  │        ├─ members/[userId]/route.ts
│  │        ├─ regenerate-code/route.ts
│  │        └─ transfer/route.ts
│  ├─ auth/callback/route.ts
│  ├─ dashboard/page.tsx
│  ├─ events/page.tsx
│  ├─ events/[slug]/page.tsx
│  ├─ login/page.tsx
│  ├─ signup/page.tsx
│  ├─ error.tsx
│  ├─ globals.css
│  ├─ layout.tsx
│  ├─ not-found.tsx
│  └─ page.tsx
├─ components/
│  ├─ AuthForm.tsx
│  ├─ DashboardClient.tsx
│  ├─ EventCard.tsx
│  ├─ EventDetailClient.tsx
│  ├─ EventsExplorer.tsx
│  ├─ FeaturedEvents.tsx
│  ├─ Footer.tsx
│  ├─ Navbar.tsx
│  └─ TeamModal.tsx
├─ lib/
│  ├─ client-api.ts
│  ├─ server/
│  │  ├─ api.ts
│  │  ├─ events.ts
│  │  └─ teams.ts
│  ├─ supabase/
│  │  ├─ admin.ts
│  │  ├─ client.ts
│  │  └─ server.ts
│  ├─ types.ts
│  ├─ utils.ts
│  └─ validation.ts
├─ supabase/
│  ├─ schema.sql
│  └─ seed.sql
├─ middleware.ts
├─ .env.example
├─ next.config.ts
├─ package.json
└─ tsconfig.json
```

---

## 4. Local setup

### Prerequisites
- Node.js 20.9+ (Node 24 recommended)
- npm
- A free Supabase account

### Step 1 — Install dependencies

```bash
npm install
```

### Step 2 — Create a Supabase project

1. Go to https://supabase.com/dashboard and create a new project.
2. Wait for the database to finish provisioning.
3. Open **SQL Editor → New query**.
4. Paste the entire contents of `supabase/schema.sql` and click **Run**.
5. Create another query, paste `supabase/seed.sql` and click **Run**.

This creates the tables, RLS policies, triggers and secure RPC functions, and inserts 6 demo events.

### Step 3 — Configure Supabase Auth

In Supabase Dashboard → **Authentication → URL Configuration**:

- **Site URL**: `http://localhost:3000`
- **Redirect URLs**: add `http://localhost:3000/auth/callback`

For local testing, you can either:
- **Option A (fastest):** Authentication → Providers → Email → disable **Confirm email**. Signup logs you in immediately.
- **Option B:** Keep email confirmation enabled and click the link sent to your inbox. The link redirects to `/auth/callback` and then to `/dashboard`.

### Step 4 — Add environment variables

Copy `.env.example` to `.env.local` and fill in the values from Supabase Dashboard → **Project Settings → API**:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> `SUPABASE_SERVICE_ROLE_KEY` is a server secret. Never prefix it with `NEXT_PUBLIC_` and never commit `.env.local`.

### Step 5 — Run the app

```bash
npm run dev
```

Open http://localhost:3000.

### Step 6 — Test the full flow

1. Click **Sign up free** and create an account.
2. Open **Explore events** and choose a hackathon.
3. Complete the registration form.
4. Go to **Dashboard**.
5. Create a team for the event you registered for.
6. Copy the invite code.
7. Sign up with a second account, register for the same event, then join the team using the invite code.
8. As the leader, open **Manage team** and test:
   - edit team details
   - regenerate invite code
   - remove a member
   - transfer leadership
   - delete team
9. As a member, test **Leave team**.
10. Log out and confirm `/dashboard` redirects to `/login`.

---

## 5. Push to GitHub

```bash
git init
git add .
git commit -m "feat: HackFlow hackathon registration and team platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/hackflow.git
git push -u origin main
```

If you use GitHub CLI:

```bash
gh repo create hackflow --public --source=. --remote=origin --push
```

Make sure `.env.local` is **not** committed. It is already listed in `.gitignore`.

---

## 6. Deploy to Vercel

### Step 1 — Import the repository

1. Go to https://vercel.com/new.
2. Import your GitHub repository.
3. Framework preset should auto-detect **Next.js**.
4. Build command: `npm run build`
5. Output directory: `.next` (default)
6. Install command: `npm install`

### Step 2 — Add environment variables

In the Vercel project → **Settings → Environment Variables**, add these for **Production**, **Preview** and **Development**:

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://your-project-ref.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your Supabase anon public key |
| `SUPABASE_SERVICE_ROLE_KEY` | your Supabase service role key |
| `NEXT_PUBLIC_SITE_URL` | `https://your-project.vercel.app` |

### Step 3 — Deploy

Click **Deploy**. Vercel will build and publish the app.

### Step 4 — Update Supabase redirect URLs

After you know your Vercel URL, go to Supabase Dashboard → **Authentication → URL Configuration**:

- **Site URL**: `https://your-project.vercel.app`
- **Redirect URLs**: add `https://your-project.vercel.app/auth/callback`

If you use a custom domain, add its `/auth/callback` URL too.

### Step 5 — Redeploy if needed

If you changed environment variables after the first deploy, go to **Deployments → … → Redeploy** so the new values are picked up.

### Step 6 — Verify production

1. Open the Vercel URL.
2. Sign up with a real email.
3. Confirm the email link redirects to your Vercel domain.
4. Register for an event.
5. Create a team and verify the invite code works with a second account.
6. Log out and confirm the dashboard is protected.

---

## 7. API reference

All protected routes require a valid Supabase session cookie. Unauthenticated requests receive `401`.

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/events` | Public | List published events |
| `GET` | `/api/events/[slug]` | Public | Event detail |
| `GET` | `/api/me` | Required | Current user + profile |
| `GET` | `/api/registrations` | Required | Current user’s registrations |
| `POST` | `/api/registrations` | Required | Register for an event |
| `GET` | `/api/teams` | Required | Current user’s teams |
| `POST` | `/api/teams` | Required | Create a team |
| `POST` | `/api/teams/join` | Required | Join a team by invite code |
| `GET` | `/api/teams/[id]` | Member | Team detail |
| `PATCH` | `/api/teams/[id]` | Leader | Update team |
| `DELETE` | `/api/teams/[id]` | Leader | Delete team |
| `DELETE` | `/api/teams/[id]/members/[userId]` | Leader / self | Remove member or leave |
| `POST` | `/api/teams/[id]/regenerate-code` | Leader | Rotate invite code |
| `POST` | `/api/teams/[id]/transfer` | Leader | Transfer leadership |
| `POST` | `/api/auth/logout` | Required | Sign out |

### Example registration request

```bash
curl -X POST http://localhost:3000/api/registrations \
  -H "Content-Type: application/json" \
  -H "Cookie: <supabase-session-cookie>" \
  -d '{
    "event_id": "EVENT_UUID",
    "full_name": "Aarav Sharma",
    "email": "aarav@example.com",
    "phone": "+91 98765 43210",
    "college": "Example Institute of Technology",
    "year_of_study": "3rd Year",
    "experience_level": "intermediate",
    "skills": ["React", "Node.js", "PostgreSQL"]
  }'
```

---

## 8. Security model

- **Authentication:** Supabase Auth with cookie-based sessions via `@supabase/ssr`.
- **Route protection:** `middleware.ts` redirects unauthenticated users away from `/dashboard` and signed-in users away from `/login` and `/signup`.
- **API authorization:** every protected route calls `requireUser()` and verifies the session with Supabase before touching data.
- **Team authorization:** all team mutations are performed by PostgreSQL RPC functions that check `leader_id` / membership before changing anything.
- **RLS:** enabled on `profiles`, `events`, `registrations`, `teams` and `team_members`. Direct client access is limited to the user’s own records and their teams.
- **Service role:** used only in server-side route handlers. It is never sent to the browser.
- **Duplicate prevention:** database unique constraint on `registrations(user_id, event_id)` plus an API pre-check.
- **One team per event:** database unique constraint on `team_members(user_id, event_id)`.
- **Open redirect protection:** `sanitizeNextPath()` only allows internal paths starting with a single `/`.

---

## 9. Troubleshooting

| Problem | Fix |
| --- | --- |
| “Server is not configured” | Add all four variables to `.env.local` and restart `npm run dev`. |
| “Database function not found” | Re-run `supabase/schema.sql` in the Supabase SQL editor. |
| Signup succeeds but login says “Email not confirmed” | Confirm the email, or disable email confirmation in Supabase Auth → Providers → Email for local testing. |
| Confirmation link goes to localhost in production | Update Supabase **Site URL** and **Redirect URLs** to your Vercel domain, and set `NEXT_PUBLIC_SITE_URL` in Vercel. |
| Events list is empty | Run `supabase/seed.sql` in the Supabase SQL editor. |
| Team creation says “register first” | Register for the event before creating or joining a team. |
| `npm run build` fails on Vercel | Check that all environment variables are set for the Production environment, then redeploy. |

---

## 10. Acceptance criteria checklist

- [x] Users can sign up and log in
- [x] Users can view published events
- [x] Users can register for an event
- [x] Duplicate registrations are prevented
- [x] Users can create a team for an event they registered for
- [x] Users can join a team with an invite code
- [x] Team leaders can edit, remove members, rotate codes, transfer leadership and delete
- [x] Members can leave a team
- [x] Participant dashboard is protected
- [x] Users can only access their own registrations and teams
- [x] Secure logout clears the session
- [x] Responsive white-theme UI
- [x] Ready for Vercel deployment