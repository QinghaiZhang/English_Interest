create table if not exists public.family_spaces (
  code text primary key,
  state_json jsonb not null,
  updated_at timestamptz not null default now()
);

comment on table public.family_spaces is 'Prototype shared family state for English Interest app';

create index if not exists idx_family_spaces_updated_at
  on public.family_spaces(updated_at desc);
