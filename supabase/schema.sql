-- Proyecto aislado: no modificar tablas de UjiStandar.
create table if not exists public.pfc_ballots (
  event_id text not null,
  voter_hash text not null check (voter_hash ~ '^[a-f0-9]{64}$'),
  alias text not null check (char_length(alias) between 2 and 24),
  picks jsonb not null check (jsonb_typeof(picks) = 'object'),
  updated_at timestamptz not null default now(),
  primary key (event_id, voter_hash)
);
alter table public.pfc_ballots enable row level security;
revoke all on public.pfc_ballots from anon, authenticated;
grant select, insert, update on public.pfc_ballots to service_role;
-- La API valida los cinco enfrentamientos y solo publica resultados agregados.
-- No se crean políticas para acceso directo desde el navegador.
