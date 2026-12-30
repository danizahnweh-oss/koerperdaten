-- Abgleich der Körperdaten-App zwischen Geräten. Läuft im Supabase-Projekt "Kompass".
-- Ein Datensatz je Messung, Einheit, Plan und Einstellung. Die neuere Änderung gewinnt,
-- Löschungen bleiben als Markierung stehen, damit sie auf andere Geräte mitwandern.

create table public.body_records (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind       text not null check (kind in ('entry','session','plan','setting')),
  id         text not null check (length(id) between 1 and 100),
  data       jsonb,
  deleted    boolean not null default false,
  changed_at timestamptz not null,                             -- Zeitpunkt der Änderung am Gerät
  server_at  timestamptz not null default clock_timestamp(),   -- Zeitpunkt der Speicherung
  primary key (user_id, kind, id),
  check (deleted = (data is null)),
  check (data is null or (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 300000))
);
create index body_records_pull on public.body_records (user_id, server_at);

alter table public.body_records enable row level security;
create policy own_records on public.body_records for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.body_records from public, anon, authenticated;
grant select, insert, update on public.body_records to authenticated;

-- Ein Aufruf erledigt beides: eigene Änderungen hochladen, fremde abholen.
-- p_since = null: alles abholen. p_pull = false: nur die hochgeladenen Schlüssel zurückgeben.
-- Hochgeladene Schlüssel kommen immer mit dem gültigen Stand zurück; so erfährt das Gerät,
-- wenn seine Änderung gegen eine neuere verloren hat.
create function public.body_sync(p_records jsonb, p_since timestamptz default null, p_pull boolean default true)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_now  timestamptz := clock_timestamp();
  v_rows jsonb;
begin
  if v_user is null then raise exception 'Authentication required' using errcode = '28000'; end if;
  if jsonb_typeof(p_records) is distinct from 'array' then raise exception 'Invalid records'; end if;
  if jsonb_array_length(p_records) > 500 then raise exception 'Too many records'; end if;

  insert into public.body_records as b (user_id, kind, id, data, deleted, changed_at, server_at)
  select v_user, r->>'kind', r->>'id',
         case when coalesce((r->>'deleted')::boolean, false) then null else r->'data' end,
         coalesce((r->>'deleted')::boolean, false),
         least((r->>'changed_at')::timestamptz, v_now),   -- vorgehende Geräteuhr darf nicht dauerhaft gewinnen
         clock_timestamp()
  from jsonb_array_elements(p_records) r
  on conflict (user_id, kind, id) do update
    set data = excluded.data, deleted = excluded.deleted,
        changed_at = excluded.changed_at, server_at = excluded.server_at
    where excluded.changed_at > b.changed_at;

  select coalesce(jsonb_agg(jsonb_build_object(
           'kind', b.kind, 'id', b.id, 'data', b.data, 'deleted', b.deleted,
           'changed_at', b.changed_at)), '[]'::jsonb)
    into v_rows
  from public.body_records b
  where b.user_id = v_user
    and ((p_pull and (p_since is null or b.server_at > p_since))
      or (b.kind, b.id) in (select r->>'kind', r->>'id' from jsonb_array_elements(p_records) r));

  -- Zwei Minuten Überlappung: gleichzeitig laufende Aufrufe anderer Geräte gehen nicht verloren.
  return jsonb_build_object('rows', v_rows, 'cursor', v_now - interval '2 minutes');
end;
$$;
revoke execute on function public.body_sync(jsonb, timestamptz, boolean) from public, anon;
grant execute on function public.body_sync(jsonb, timestamptz, boolean) to authenticated;
