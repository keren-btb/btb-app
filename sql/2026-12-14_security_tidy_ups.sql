-- Security review fix E (Keren's yes, 14 Dec 2026).

-- 1. The public (anon) role still had full table rights on cl_todos (Task Hub to-dos) and
--    staff_calendar_feeds (staff calendar link codes). The row rules already blocked it from every
--    row, but the rights themselves are now taken away. Logged-in staff are unchanged.
revoke all on table public.cl_todos from anon;
revoke all on table public.staff_calendar_feeds from anon;

-- 2. The booking page reads staff's regular "away" times (staff_recurring_blocks) to know when they
--    can't run a game. It only needs who, which day and the times; the public could also read each
--    block's label. The label is now staff-only.
revoke select on table public.staff_recurring_blocks from anon;
grant select (staff_id, day_of_week, start_time, end_time) on public.staff_recurring_blocks to anon;

-- 3. The two background jobs (calendar sync every 20 minutes, Task Hub photo clean-up at 3am) were
--    started with the public key, so anyone could start them. They now send the private key from
--    the vault, like the other background jobs, and the two functions refuse any other caller
--    (sync-calendar-availability v6, cleanup-task-photos v2.1.0).
select cron.alter_job(
  (select jobid from cron.job where jobname = 'sync-calendar-availability'),
  command := $cmd$
  select net.http_post(
    url := 'https://dcksohetvlonijtcbjwe.supabase.co/functions/v1/sync-calendar-availability',
    headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name='service_role_key'))
  );
$cmd$);

select cron.alter_job(
  (select jobid from cron.job where jobname = 'cleanup-task-photos-daily'),
  command := $cmd$
  select net.http_post(
    url := 'https://dcksohetvlonijtcbjwe.supabase.co/functions/v1/cleanup-task-photos',
    headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name='service_role_key'))
  );
$cmd$);
