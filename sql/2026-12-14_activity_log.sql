-- 2026-12-14_activity_log.sql
-- Activity log: every add, change and delete in the app's tables is written to public.activity_log,
-- with who did it, when, and what changed (old and new values). Keren asked for it (14 Dec 2026) so she can
-- see everything Glenn changes while he tests the app as admin; it covers every login, not just Glenn.
--
-- Who:  a login            -> that login's name from user_roles (e.g. 'Glenn Parris', 'Front desk')
--       customer pages     -> 'Online' (booking page, waiver, voucher request, wishlist — no login)
--       server jobs        -> 'System' (nightly jobs, edge functions using the service key)
-- 'automatic' = the change was made by another database trigger (e.g. an invoice updated because its booking changed),
-- still recorded against the person whose change set it off.
--
-- Only owners (staff.is_owner) can read it. Nobody can change or delete rows through the app (no policies for that);
-- only the trigger writes. If writing the log ever fails, the person's own save still goes through.
-- Hidden values: PIN hashes, tokens, the Control Room PIN and the front desk privacy code show as '(hidden)'.
-- Left out (written by background syncs every few minutes, or are logs themselves): staff_calendar_busy,
-- staff_calendar_busy_details, error_logs, push_subscriptions, staff_week_email_log.
-- Nothing is ever cleared out automatically.

create table if not exists public.activity_log (
  id          bigserial primary key,
  at          timestamptz not null default now(),
  user_id     uuid,
  staff_id    uuid,
  who         text not null,
  via         text not null,            -- 'login' | 'online' | 'system'
  table_name  text not null,
  row_id      text,
  action      text not null,            -- 'added' | 'changed' | 'deleted'
  changes     jsonb,                    -- changed: { column: [old, new], ... }
  row_data    jsonb,                    -- added: new row; changed: row after; deleted: row before
  automatic   boolean not null default false
);
create index if not exists activity_log_at_idx   on public.activity_log (at desc);
create index if not exists activity_log_user_idx on public.activity_log (user_id, at desc);
create index if not exists activity_log_row_idx  on public.activity_log (table_name, row_id);

alter table public.activity_log enable row level security;
drop policy if exists activity_log_owners_read on public.activity_log;
create policy activity_log_owners_read on public.activity_log for select to authenticated using (public.is_owner());
revoke all on public.activity_log from anon, authenticated;
grant select on public.activity_log to authenticated;
revoke all on sequence public.activity_log_id_seq from anon, authenticated;

create or replace function public.log_activity()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  o jsonb; n jsonb; d jsonb := '{}'::jsonb; k text;
  uid uuid; rl text; v_who text; v_staff uuid; v_via text; v_rid text;
  secret_cols text[] := array['pin_hash','token','public_token'];
  is_secret_setting boolean := false;
begin
  if tg_op <> 'INSERT' then o := to_jsonb(old); end if;
  if tg_op <> 'DELETE' then n := to_jsonb(new); end if;

  if tg_table_name = 'settings'
     and coalesce(n->>'key', o->>'key') in ('btb_control_room_pin', 'front_desk_privacy_code') then
    is_secret_setting := true;
    secret_cols := secret_cols || array['value'];
  end if;

  if tg_op = 'UPDATE' then
    for k in select jsonb_object_keys(n) loop
      if k = 'updated_at' then continue; end if;
      if (o->k) is distinct from (n->k) then
        if k = any(secret_cols) then
          d := d || jsonb_build_object(k, jsonb_build_array('(hidden)', '(hidden, changed)'));
        else
          d := d || jsonb_build_object(k, jsonb_build_array(o->k, n->k));
        end if;
      end if;
    end loop;
    if d = '{}'::jsonb then return null; end if;   -- saved with nothing different: not worth a line
  end if;

  -- hide secret values in the stored row
  foreach k in array secret_cols loop
    if o is not null and o ? k and o->k <> 'null'::jsonb then o := jsonb_set(o, array[k], '"(hidden)"'); end if;
    if n is not null and n ? k and n->k <> 'null'::jsonb then n := jsonb_set(n, array[k], '"(hidden)"'); end if;
  end loop;

  uid := auth.uid();
  rl  := coalesce(nullif(current_setting('request.jwt.claim.role', true), ''),
                  nullif(current_setting('request.jwt.claims', true), '')::jsonb->>'role');
  if uid is not null then
    v_via := 'login';
    select ur.name into v_who from public.user_roles ur where ur.id = uid;
    select s.id into v_staff from public.staff s where s.user_role_id = uid limit 1;
    v_who := coalesce(v_who, 'Unknown login');
  elsif rl = 'anon' then
    v_via := 'online'; v_who := 'Online';
  else
    v_via := 'system'; v_who := 'System';
  end if;

  v_rid := coalesce(n->>'id', o->>'id', n->>'key', o->>'key', n->>'staff_id', o->>'staff_id', n->>'document_id', o->>'document_id');

  insert into public.activity_log (user_id, staff_id, who, via, table_name, row_id, action, changes, row_data, automatic)
  values (uid, v_staff, v_who, v_via, tg_table_name, v_rid,
          case tg_op when 'INSERT' then 'added' when 'UPDATE' then 'changed' else 'deleted' end,
          case when tg_op = 'UPDATE' then d end,
          case when tg_op = 'DELETE' then o else n end,
          pg_trigger_depth() > 1);
  return null;
exception when others then
  -- never stop someone's save because the log couldn't be written
  raise warning 'activity_log: %', sqlerrm;
  return null;
end $$;

revoke all on function public.log_activity() from public, anon, authenticated;

-- attach to every app table except the noisy/background ones and the log itself
do $$
declare t text;
begin
  for t in
    select c.relname from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
    where ns.nspname = 'public' and c.relkind = 'r'
      and c.relname not in ('activity_log', 'staff_calendar_busy', 'staff_calendar_busy_details',
                            'error_logs', 'push_subscriptions', 'staff_week_email_log')
  loop
    execute format('drop trigger if exists zz_activity_log on public.%I', t);
    execute format('create trigger zz_activity_log after insert or update or delete on public.%I
                    for each row execute function public.log_activity()', t);
  end loop;
end $$;
