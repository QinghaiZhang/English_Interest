# Supabase Setup

## 1. Install env values

Copy `.env.example` to `.env` and fill:

```bash
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_FAMILY_SPACE_CODE=your-family-code
```

`VITE_FAMILY_SPACE_CODE` is the shared family space identifier.
Members using the same deployed site and same family code will share one family dataset.

## 2. Create table

Run this SQL in Supabase:

```sql
create table if not exists public.family_spaces (
  code text primary key,
  state_json jsonb not null,
  updated_at timestamptz not null default now()
);
```

Or directly use `sql/family_space.sql` from this repo.

## 3. Enable Auth

In Supabase Auth:

- enable Email provider
- use email/password sign in
- if you enable email confirmation, new users may need to confirm before first login

## 4. Role Binding

Current app flow:

- users sign up or sign in with Supabase Auth email/password
- a parent binds that email to a family member role in the parent admin
- after binding, that email can enter the corresponding role homepage

Recommended binding examples:

- `dad@example.com` -> 爸爸 David
- `mom@example.com` -> 妈妈 Emma
- `baby@example.com` -> 宝宝 Leo

## 5. RLS note

This prototype uses the public anon key and a shared family code.
For a real production family product, the next step is:

- add Supabase Auth
- create `families`, `profiles`, `logs`, `rewards` normalized tables
- enable Row Level Security
- bind each member to a real account instead of a shared code

## 6. Current behavior

- If Supabase env vars are present, the app loads and saves state to `family_spaces`
- If env vars are missing or sync fails, the app falls back to local browser storage
- The UI shows whether it is in cloud mode or local mode
- If cloud mode is enabled, the UI also supports Supabase email/password auth

## 7. Self-hosted deployment

This repo now includes:

- `deploy/self-hosted-supabase.sh`
- `deploy/app.env.production.example`
- `sql/family_space.sql`

For a fresh Linux server with Docker installed, the rough flow is:

1. upload this repo or just the `deploy/` and `sql/` files
2. run `bash deploy/self-hosted-supabase.sh`
3. edit Supabase docker `.env`
4. start or restart stack
5. create `family_spaces` table with `sql/family_space.sql`
6. copy anon key and API URL into the app `.env`
