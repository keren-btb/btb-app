-- 2026-12-27_casual_bookings_and_merge.sql
-- Keren, 27 Dec 2026: casual game masters can add a booking with all the details, and the app doesn't look for the
-- customer in Clients for them. Owners are told when the same person may be in Clients twice, and can merge the two.
-- Undo: sql/2026-12-27_casual_bookings_and_merge_undo.sql
--
-- Part 1: a casual login's booking gets a new customer record, or one that login can already see.
-- Part 2: owners only: possible duplicates, "not the same person", merge, and undo a merge.

-- ---------- Part 1 ----------
create or replace function public.staff_find_client_id(p_email text, p_phone text)
 returns uuid language plpgsql security definer set search_path to 'public'
as $function$
declare e text := nullif(lower(btrim(coalesce(p_email,''))), ''); ph text := public.past_phone(p_phone); cid uuid; past boolean; n int;
begin
  if public.current_user_role() is null then raise exception 'Staff login required' using errcode = '42501'; end if;
  if e is null and (ph is null or length(ph) < 7) then return null; end if;
  -- 27 Dec 2026: casual logins only get a customer they can already see. Anyone else is added as a new customer.
  if not public.sees_all_bookings() then
    select c.id into cid from public.clients c
     where case when e is not null then lower(btrim(c.email)) = e else public.past_phone(c.phone) = ph end
       and public.my_client(c.id, c.created_by_staff)
     order by c.created_at limit 1;
    return cid;
  end if;
  select c.id into cid from public.clients c
   where case when e is not null then lower(btrim(c.email)) = e else public.past_phone(c.phone) = ph end
   order by (c.id in (select public.past_open_client_ids())) desc, c.created_at limit 1;
  if cid is null then return null; end if;
  past := public.past_lock_on() and not public.past_unlocked() and not exists (select 1 from public.past_open_client_ids() x where x = cid);
  if past then
    select count(*) into n from public.past_lock_lookups where user_id = auth.uid() and at > now() - interval '1 hour' and client_id <> cid;
    if n >= 20 then raise exception 'Too many past customers looked up in the last hour. Please try again later, or ask Keren or Joolz.' using errcode = 'P0001'; end if;
    insert into public.past_lock_lookups (user_id, client_id) values (auth.uid(), cid)
      on conflict (user_id, client_id) do update set at = now();
    delete from public.past_lock_lookups where at < now() - interval '30 days';
  end if;
  return cid;
end $function$;

create or replace function public.guard_own_client_booking()
 returns trigger language plpgsql security definer set search_path to 'public'
as $function$
begin
  if coalesce(auth.role(), '') <> 'authenticated' or new.client_id is null then return new; end if;
  if tg_op = 'UPDATE' and new.client_id is not distinct from old.client_id then return new; end if;
  if public.sees_all_bookings() then return new; end if;
  if exists (select 1 from public.clients c where c.id = new.client_id and public.my_client(c.id, c.created_by_staff)) then return new; end if;
  -- another game on the same day for a customer already on one of their bookings that day
  if exists (select 1 from public.game_bookings b where b.client_id = new.client_id and b.booking_date = new.booking_date
              and public.my_booking(b.id, b.assigned_staff_ids, b.created_by_staff)) then return new; end if;
  raise exception 'This booking was not saved. Please type the customer''s name, phone and email on the booking, so they are added as a new customer.' using errcode = 'P0001';
end $function$;
revoke all on function public.guard_own_client_booking() from public, anon, authenticated;
drop trigger if exists before_own_client_guard on public.game_bookings;
create trigger before_own_client_guard before insert or update of client_id on public.game_bookings
  for each row execute function public.guard_own_client_booking();

-- ---------- Part 2 ----------
-- Both tables are only reached through the functions below (row security on, no policies, no grants).
create table if not exists public.client_not_same (
  a uuid not null references public.clients(id) on delete cascade,
  b uuid not null references public.clients(id) on delete cascade,
  by_name text, at timestamptz not null default now(),
  primary key (a, b), check (a < b));
create table if not exists public.client_merges (
  id uuid primary key default gen_random_uuid(),
  kept_id uuid not null, gone_id uuid not null,
  gone jsonb not null, kept_before jsonb not null, kept_after jsonb not null, moved jsonb not null,
  by_user uuid, by_name text, at timestamptz not null default now(), undone_at timestamptz, undone_by text);
alter table public.client_not_same enable row level security;
alter table public.client_merges enable row level security;
revoke all on public.client_not_same, public.client_merges from public, anon, authenticated;

-- an undone merge puts the record back with the staff member who first added it
create or replace function public.set_created_by_staff()
 returns trigger language plpgsql security definer set search_path to 'public'
as $function$
begin
  if tg_op = 'INSERT' then
    if current_setting('btb.undo_merge', true) = '1' then return new; end if; -- 27 Dec 2026: undo_client_merge
    if auth.uid() is not null then new.created_by_staff := public.my_staff_id(); else new.created_by_staff := null; end if;
  else
    new.created_by_staff := old.created_by_staff;
  end if;
  return new;
end $function$;

create or replace function public._client_pairs()
 returns table (a uuid, b uuid, same_email boolean, same_phone boolean, same_name boolean)
 language sql stable security definer set search_path to 'public'
as $function$
  with c as (
    select id, created_at, nullif(lower(btrim(email)), '') e,
           case when length(public.past_phone(phone)) >= 7 then public.past_phone(phone) end p,
           case when btrim(coalesce(first_name,'')) <> '' and btrim(coalesce(last_name,'')) <> ''
                then lower(regexp_replace(btrim(first_name) || ' ' || btrim(last_name), '\s+', ' ', 'g')) end n
      from public.clients),
  hit as (
    select x.id xi, y.id yi from c x join c y on x.e = y.e and x.id < y.id
    union select x.id, y.id from c x join c y on x.p = y.p and x.id < y.id
    union select x.id, y.id from c x join c y on x.n = y.n and x.id < y.id)
  select h.xi, h.yi, coalesce(x.e = y.e, false), coalesce(x.p = y.p, false), coalesce(x.n = y.n, false)
    from hit h join c x on x.id = h.xi join c y on y.id = h.yi
   where not exists (select 1 from public.client_not_same s where s.a = h.xi and s.b = h.yi)
$function$;

create or replace function public._client_open(p uuid)
 returns boolean language sql stable security definer set search_path to 'public'
as $function$
  select not public.past_lock_on() or public.past_unlocked() or exists (select 1 from public.past_open_client_ids() x where x = p)
$function$;

create or replace function public._client_card(p uuid)
 returns jsonb language sql stable security definer set search_path to 'public'
as $function$
  select case when not public._client_open(p) then jsonb_build_object('id', c.id, 'locked', true) else jsonb_build_object(
    'id', c.id, 'first_name', c.first_name, 'last_name', c.last_name, 'email', c.email, 'phone', c.phone, 'company', c.company,
    'notes', c.notes, 'created_at', c.created_at, 'source', c.source,
    'added_by', (select s.name from public.staff s where s.id = c.created_by_staff),
    'games', (select count(*) from public.game_bookings b where b.client_id = c.id),
    'bookings', (select coalesce(jsonb_agg(jsonb_build_object('date', z.booking_date, 'game', z.game_name, 'status', z.status) order by z.booking_date desc), '[]')
                   from (select b.booking_date, b.game_name, b.status from public.game_bookings b where b.client_id = c.id order by b.booking_date desc limit 5) z),
    'messages', (select count(*) from public.client_interactions i where i.client_id = c.id),
    'vouchers', (select count(*) from public.vouchers v where v.client_id = c.id),
    'invoices', (select count(*) from public.invoices v where v.client_id = c.id),
    'wishlist', (select count(*) from public.game_wishlist w where w.client_id = c.id)) end
  from public.clients c where c.id = p
$function$;
revoke all on function public._client_pairs(), public._client_open(uuid), public._client_card(uuid) from public, anon, authenticated;

-- how many, for the notice at the top. Anyone who isn't an owner gets nothing back.
create or replace function public.client_duplicate_count()
 returns jsonb language plpgsql stable security definer set search_path to 'public'
as $function$
begin
  if not public.is_owner() then return null; end if;
  return jsonb_build_object('pairs', (select count(*) from public._client_pairs()),
    'merges', (select count(*) from public.client_merges where undone_at is null and at > now() - interval '30 days'));
end $function$;

create or replace function public.client_duplicates()
 returns jsonb language plpgsql stable security definer set search_path to 'public'
as $function$
begin
  if not public.is_owner() then raise exception 'Only owners can see this' using errcode = '42501'; end if;
  return jsonb_build_object(
    'pairs', (select coalesce(jsonb_agg(jsonb_build_object('same_email', p.same_email, 'same_phone', p.same_phone, 'same_name', p.same_name,
                 -- the older record first
                 'one', public._client_card(case when x.created_at <= y.created_at then x.id else y.id end),
                 'two', public._client_card(case when x.created_at <= y.created_at then y.id else x.id end))
                 order by p.same_email desc, greatest(x.created_at, y.created_at) desc), '[]')
                from (select * from public._client_pairs() limit 200) p join public.clients x on x.id = p.a join public.clients y on y.id = p.b),
    'merges', (select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'at', m.at, 'by', m.by_name,
                 'name', case when public._client_open(m.kept_id) then btrim(coalesce(k.first_name,'') || ' ' || coalesce(k.last_name,'')) else 'Past customer' end) order by m.at desc), '[]')
                from public.client_merges m join public.clients k on k.id = m.kept_id
               where m.undone_at is null and m.at > now() - interval '30 days'));
end $function$;

create or replace function public.client_not_same_person(p_one uuid, p_two uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $function$
begin
  if not public.is_owner() then raise exception 'Only owners can do this' using errcode = '42501'; end if;
  insert into public.client_not_same (a, b, by_name)
    values (least(p_one, p_two), greatest(p_one, p_two), (select name from public.staff where user_role_id = auth.uid() limit 1))
    on conflict do nothing;
end $function$;

-- p_take: which details come from the other record, e.g. {"email","phone"}. Everything else stays as on the kept one.
-- Blank details are filled in from the other record, and any email, phone, name or company not kept goes in the notes.
create or replace function public.merge_clients(p_keep uuid, p_gone uuid, p_take text[] default '{}')
 returns uuid language plpgsql security definer set search_path to 'public'
as $function$
declare k public.clients; g public.clients; before jsonb; moved jsonb := '{}'; ids jsonb; r record; f text; kv text; gv text; chosen text; other text;
        extra text[] := '{}'; mid uuid; who text;
begin
  if not public.is_owner() then raise exception 'Only owners can merge customers' using errcode = '42501'; end if;
  if p_keep is null or p_gone is null or p_keep = p_gone then raise exception 'Two different customers are needed' using errcode = 'P0001'; end if;
  perform 1 from public.clients where id in (p_keep, p_gone) order by id for update;
  select * into k from public.clients where id = p_keep;
  select * into g from public.clients where id = p_gone;
  if k.id is null or g.id is null then raise exception 'One of these customers is no longer in Clients. Close this and open it again.' using errcode = 'P0001'; end if;
  if not public._client_open(p_keep) or not public._client_open(p_gone) then
    raise exception 'One of these is a past customer and is locked. Unlock past customers first.' using errcode = 'P0001'; end if;
  before := to_jsonb(k);
  select name into who from public.staff where user_role_id = auth.uid() limit 1;

  -- everything that points at the other record moves to the kept one
  for r in select n.nspname sch, t.relname tbl, a.attname col from pg_constraint c
             join pg_class t on t.oid = c.conrelid join pg_namespace n on n.oid = t.relnamespace
             join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
            where c.contype = 'f' and c.confrelid = 'public.clients'::regclass
              and t.relname not in ('client_not_same', 'past_lock_lookups') order by t.relname loop
    if r.tbl = 'public_client_tokens' then
      update public.public_client_tokens set client_id = p_keep where client_id = p_gone; continue;
    end if;
    execute format('with u as (update %I.%I set %I = $1 where %I = $2 returning id) select coalesce(jsonb_agg(id), ''[]'') from u', r.sch, r.tbl, r.col, r.col)
      into ids using p_keep, p_gone;
    if jsonb_array_length(ids) > 0 then moved := moved || jsonb_build_object(r.tbl || '.' || r.col, ids); end if;
  end loop;

  -- the details
  foreach f in array array['first_name','last_name','email','phone','company'] loop
    kv := nullif(btrim(coalesce(to_jsonb(k)->>f, '')), ''); gv := nullif(btrim(coalesce(to_jsonb(g)->>f, '')), '');
    if gv is not null and (kv is null or f = any(coalesce(p_take, '{}'))) then chosen := gv; other := kv; else chosen := kv; other := gv; end if;
    if f in ('email','phone','company') and other is not null
       and (case f when 'phone' then public.past_phone(other) is distinct from public.past_phone(chosen) else lower(other) <> lower(chosen) end) then
      extra := extra || (f || ' ' || other); end if;
    if f = 'first_name' then k.first_name := coalesce(chosen, k.first_name);
    elsif f = 'last_name' then k.last_name := chosen;
    elsif f = 'email' then k.email := chosen;
    elsif f = 'phone' then k.phone := chosen;
    else k.company := chosen; end if;
  end loop;
  -- the name that wasn't kept
  if lower(btrim(concat_ws(' ', nullif(btrim(g.first_name),''), nullif(btrim(g.last_name),'')))) <> lower(btrim(concat_ws(' ', nullif(btrim(k.first_name),''), nullif(btrim(k.last_name),'')))) then
    extra := extra || ('name ' || concat_ws(' ', nullif(btrim(g.first_name),''), nullif(btrim(g.last_name),'')));
  elsif lower(btrim(concat_ws(' ', nullif(btrim(before->>'first_name'),''), nullif(btrim(before->>'last_name'),'')))) <> lower(btrim(concat_ws(' ', nullif(btrim(k.first_name),''), nullif(btrim(k.last_name),'')))) then
    extra := extra || ('name ' || concat_ws(' ', nullif(btrim(before->>'first_name'),''), nullif(btrim(before->>'last_name'),'')));
  end if;
  if nullif(btrim(coalesce(g.notes,'')), '') is not null and btrim(g.notes) is distinct from btrim(coalesce(k.notes,'')) then
    k.notes := concat_ws(E'\n', nullif(btrim(coalesce(k.notes,'')), ''), btrim(g.notes)); end if;
  if array_length(extra, 1) > 0 then
    k.notes := concat_ws(E'\n', nullif(btrim(coalesce(k.notes,'')), ''), 'Also had (merged ' || to_char(public.nz_today(), 'FMDD Mon YYYY') || '): ' || array_to_string(extra, ', ')); end if;

  update public.clients c set first_name = k.first_name, last_name = k.last_name, email = k.email, phone = k.phone, company = k.company, notes = k.notes,
         created_at = least(k.created_at, g.created_at),
         statuses = public.sort_client_status_ids(array(select distinct s from unnest(c.statuses || array(select s2 from unnest(g.statuses) s2 where not s2 = any(g.auto_statuses))) s))
   where c.id = p_keep;
  delete from public.clients where id = p_gone;
  perform public.refresh_client_auto_statuses(p_keep);

  insert into public.client_merges (kept_id, gone_id, gone, kept_before, kept_after, moved, by_user, by_name)
    select p_keep, p_gone, to_jsonb(g), before, to_jsonb(c), moved, auth.uid(), who from public.clients c where c.id = p_keep
    returning id into mid;
  return mid;
end $function$;

-- Puts the other record back, with everything that came from it. Details changed since the merge are left as they are.
create or replace function public.undo_client_merge(p_id uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $function$
declare m public.client_merges; c public.clients; j jsonb; x record; f text;
begin
  if not public.is_owner() then raise exception 'Only owners can do this' using errcode = '42501'; end if;
  select * into m from public.client_merges where id = p_id for update;
  if m.id is null or m.undone_at is not null then raise exception 'This merge has already been undone.' using errcode = 'P0001'; end if;
  if exists (select 1 from public.client_merges l where l.undone_at is null and l.at > m.at and (l.kept_id = m.kept_id or l.gone_id = m.kept_id)) then
    raise exception 'This customer was merged again after this. Undo the newer merge first.' using errcode = 'P0001'; end if;
  select * into c from public.clients where id = m.kept_id for update;
  if c.id is null then raise exception 'The merged customer is no longer in Clients.' using errcode = 'P0001'; end if;
  if not public._client_open(m.kept_id) then raise exception 'This is a past customer and is locked. Unlock past customers first.' using errcode = 'P0001'; end if;
  perform set_config('btb.undo_merge', '1', true);
  insert into public.clients select (jsonb_populate_record(null::public.clients, m.gone)).*;
  perform set_config('btb.undo_merge', '', true);
  for x in select key, value from jsonb_each(m.moved) loop
    execute format('update public.%I set %I = $1 where %I = $2 and id in (select (jsonb_array_elements_text($3))::uuid)', split_part(x.key,'.',1), split_part(x.key,'.',2), split_part(x.key,'.',2))
      using m.gone_id, m.kept_id, x.value;
  end loop;
  j := to_jsonb(c);
  foreach f in array array['first_name','last_name','email','phone','company','notes','created_at','statuses'] loop
    if j->f is not distinct from m.kept_after->f then j := jsonb_set(j, array[f], coalesce(m.kept_before->f, 'null'::jsonb)); end if;
  end loop;
  c := jsonb_populate_record(c, j);
  update public.clients set first_name = c.first_name, last_name = c.last_name, email = c.email, phone = c.phone, company = c.company,
         notes = c.notes, created_at = c.created_at, statuses = c.statuses where id = m.kept_id;
  perform public.refresh_client_auto_statuses(m.kept_id);
  perform public.refresh_client_auto_statuses(m.gone_id);
  update public.client_merges set undone_at = now(), undone_by = (select name from public.staff where user_role_id = auth.uid() limit 1) where id = p_id;
end $function$;

revoke all on function public.client_duplicate_count(), public.client_duplicates(), public.client_not_same_person(uuid, uuid),
  public.merge_clients(uuid, uuid, text[]), public.undo_client_merge(uuid) from public, anon;
grant execute on function public.client_duplicate_count(), public.client_duplicates(), public.client_not_same_person(uuid, uuid),
  public.merge_clients(uuid, uuid, text[]), public.undo_client_merge(uuid) to authenticated;
