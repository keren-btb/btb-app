-- Task Hub v2.4.0 — To-dos get their own table (Keren runs this in Supabase > SQL Editor)
-- 1) new table  2) moves the owners' to-dos, renewals and one-off maintenance jobs across
-- 3) switches the old copies off (nothing is deleted; old checklist records stay in History)

-- 1) TABLE ---------------------------------------------------------------
create table if not exists public.cl_todos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  notes text,
  due_date date,                       -- empty = no due date
  repeat_every int,                    -- empty = one-off; e.g. 12 + 'month' = every year
  repeat_unit text check (repeat_unit in ('day','week','month')),
  remind_days int not null default 0,  -- shows on Today this many days before it's due
  owners_only boolean not null default true,
  area_id uuid references public.cl_areas(id),
  assigned_staff_id uuid references public.staff(id),
  status text not null default 'open' check (status in ('open','done','cancelled')),
  done_at timestamptz,
  done_by uuid references public.staff(id),
  done_note text,
  reminded_for date,                   -- due date the phone reminder was last sent for
  source_template_id uuid references public.cl_templates(id),
  created_by uuid references public.staff(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists cl_todos_open_idx on public.cl_todos (status, due_date);

alter table public.cl_todos enable row level security;
-- owners see everything; everyone else sees to-dos that aren't owners-only
create policy cl_todos_read on public.cl_todos for select to authenticated
  using ((not owners_only) or is_owner());
create policy cl_todos_insert on public.cl_todos for insert to authenticated
  with check ((not owners_only) or is_owner());
create policy cl_todos_update on public.cl_todos for update to authenticated
  using ((not owners_only) or is_owner()) with check ((not owners_only) or is_owner());
-- no delete policy: to-dos are cancelled, never deleted

grant select, insert, update on public.cl_todos to authenticated;
grant select, insert, update, delete on public.cl_todos to service_role;

-- 2) MOVE ACROSS ---------------------------------------------------------
-- owners' to-dos and renewals (kind = owners) + one-off maintenance jobs
insert into public.cl_todos (title, notes, due_date, repeat_every, repeat_unit, remind_days, owners_only, area_id, assigned_staff_id,
                             status, done_at, done_by, done_note, source_template_id, created_by, created_at)
select t.name,
       t.description,
       case when t.trigger='schedule' then coalesce(lr.next_due, t.schedule_start) else t.due_date end,
       case when t.trigger='schedule' then t.schedule_every end,
       case when t.trigger='schedule' then t.schedule_unit end,
       coalesce(t.remind_days,0),
       t.kind='owners',
       t.area_id,
       case when t.assign_mode='staff' then t.assign_staff_id end,
       case when not t.active then 'cancelled'
            when t.trigger<>'schedule' and lr.status='done' then 'done'
            else 'open' end,
       case when t.trigger<>'schedule' and lr.status='done' then lr.completed_at end,
       case when t.trigger<>'schedule' and lr.status='done' then lr.completed_by end,
       case when t.trigger<>'schedule' and lr.status='done' then lr.note end,
       t.id, t.created_by, t.created_at
from public.cl_templates t
left join lateral (
  select r.status, r.completed_at, r.completed_by, r.note,
         case when t.trigger='schedule' and r.status='done'
              then (r.run_date + make_interval(days  => case when t.schedule_unit='day'   then coalesce(t.schedule_every,1) else 0 end,
                                               weeks => case when t.schedule_unit='week'  then coalesce(t.schedule_every,1) else 0 end,
                                               months=> case when coalesce(t.schedule_unit,'month')='month' then coalesce(t.schedule_every,1) else 0 end))::date
         end as next_due
  from public.cl_runs r where r.template_id=t.id order by r.created_at desc limit 1
) lr on true
where (t.kind='owners' or (t.kind='maintenance' and t.trigger='once'))
  and not exists (select 1 from public.cl_todos x where x.source_template_id=t.id);

-- 3) SWITCH OFF THE OLD COPIES ------------------------------------------
update public.cl_runs set status='skipped', note=coalesce(note||' — ','')||'Moved to To-dos'
where template_id in (select source_template_id from public.cl_todos)
  and status in ('todo','in_progress');
update public.cl_templates set active=false, updated_at=now()
where id in (select source_template_id from public.cl_todos);

-- check: how many moved
select status, owners_only, count(*) from public.cl_todos group by 1,2 order by 1,2;
