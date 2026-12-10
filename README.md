# ClinicFlow

**Make Waiting Worthwhile.**

Real-time patient check-in and waiting-room management for outpatient clinics, including diagnostic imaging and ultrasound clinics. Built for the **Supabase × Codex Builder Day** hackathon (Toronto).

> **Disclaimer:** ClinicFlow is a demonstration prototype using synthetic data only. It is **not** a production healthcare system and must not be used with real patient information. It provides no medical diagnosis, triage or treatment guidance.

- **Live app:** https://clinicflow-gamma-nine.vercel.app
- **Repository:** https://github.com/moaddabo/clinicflow

## Problem

Patients don't know how long they will wait, so they keep asking reception. Reception manages the queue by hand, and clinics have little visibility into waiting-room operations.

## Solution

A one-tap digital check-in that issues an anonymous ticket, a live tracker for the patient, and a real-time dashboard for staff.

## Features

| Route | Purpose |
|-------|---------|
| `/` | Landing page with an interactive growing-plant preview and the Flo mascot |
| `/check-in` | Mobile-first one-tap check-in. Anonymous ticket (A001, A002, …), saved in `localStorage`, with duplicate check-in protection. No names, DOB, health card numbers or medical data are collected |
| `/track/:id` | Live ticket tracker: status, people ahead, illustrative wait estimate (~5 min per person ahead), progress bar, live-connection indicator, "It's your turn" alert and completion message. A plant grows with real queue progress and blooms when called; while waiting, patients can try Zen Zone (breathing) or Brain Break (memory game) |
| `/dashboard` | Staff-only console (Supabase Auth + `clinic_staff` role): live stats, queue table, **Call next** (`call_next` RPC), **Complete**, **Cancel**, check-in QR, rule-based operations insights |
| `/display` | Fullscreen waiting-room TV: now serving, up next, queue length, check-in QR |

Operations insights on the dashboard are **transparent rule-based logic, not AI**.

## Architecture

```
React + Vite SPA  ──(supabase-js, publishable key)──►  Supabase
  /check-in  insert waiting ticket (anon)               ├─ Postgres: public.queue (RLS)
  /track     read + Realtime subscription               ├─ RPC: public.call_next()
  /dashboard read + Realtime + staff-only writes        ├─ Auth: email/password staff
  /display   read + Realtime                            └─ Realtime: postgres_changes on queue
```

There is no custom backend. Authorization is enforced by Postgres Row Level Security, not by the frontend.

## Tech stack

React 19, TypeScript, Vite, Tailwind CSS 3, Lucide React, `qrcode.react`, Supabase JS SDK + Realtime, React Router, Vercel.

## Supabase schema

`public.queue`

| Column | Type | Notes |
|--------|------|-------|
| `id` | bigint identity PK | ticket number (formatted `A###` in the UI) |
| `status` | text, default `waiting` | `waiting`, `in_service`, `completed`, `cancelled` |
| `created_at` | timestamptz, default `now()` | check-in time |
| `called_at` | timestamptz null | set by `call_next()` |
| `completed_at` | timestamptz null | set when staff complete a visit |

RLS policies:

- `demo_read`: anon + authenticated may `SELECT`
- `demo_checkin`: anon + authenticated may `INSERT` only a fresh `waiting` ticket
- `staff_update`: only authenticated users whose JWT `app_metadata.role = 'clinic_staff'` may `UPDATE`

`public.call_next()` (SECURITY INVOKER) atomically moves the lowest-id waiting ticket to `in_service`, sets `called_at`, and returns it. Anonymous callers are denied.

### Creating a staff account

Staff roles live in `app_metadata`, which users cannot edit themselves.

1. Supabase Dashboard → **Authentication → Users → Add user → Create new user**. Enter an email and password and tick *Auto Confirm User*.
2. Dashboard → **SQL Editor**, run:
   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"clinic_staff"}'
   where email = 'staff@example.com';
   ```
3. Sign in at `/dashboard`. If you were already signed in, sign out and in again to refresh the token.

## Local setup

```bash
git clone https://github.com/moaddabo/clinicflow.git
cd clinicflow
npm install
cp .env.example .env   # then add your publishable key
npm run dev
```

### Environment variables

| Variable | Description |
|----------|-------------|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Publishable (anon) key. Safe for browsers because RLS protects data. **Never use a `service_role` or secret key here.** |

## Deployment (Vercel)

```bash
npx vercel login
npx vercel link
npx vercel env add VITE_SUPABASE_URL production
npx vercel env add VITE_SUPABASE_PUBLISHABLE_KEY production
npx vercel --prod
```

`vercel.json` rewrites all routes to `index.html` so deep links like `/track/12` work.

## Hackathon context

Built in 90 minutes for Supabase × Codex Builder Day, Toronto, using Supabase Postgres, Auth and Realtime as the entire backend.

## Roadmap

- SMS or push "you're next" notifications
- Per-service queues and rooms (e.g. ultrasound vs. X-ray)
- Estimates learned from historical service times
- Multi-clinic tenancy and staff roles
- Real AI-generated operations summaries
