-- All scheduled (pg_cron) jobs as they stand on 2026-12-14. Kept here because the nightly database
-- backup (btb-backups) does not include the cron schema. To rebuild a lost project: create the vault
-- secret 'service_role_key' (the project's service role key), then run this file.
-- Every job that calls a function sends the private key from the vault. (Until 14 Dec 2026 the photo
-- clean-up and calendar sync jobs sent the public key; those two functions now refuse it.)
-- Update this file whenever a cron job is added or changed.

select cron.schedule('booking-request-check', '20 * * * *', $$
  select net.http_post(
    url := 'https://dcksohetvlonijtcbjwe.supabase.co/functions/v1/booking-request',
    headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name='service_role_key')),
    body := '{"action":"check"}'::jsonb);
$$);

select cron.schedule('bookings-safety-copy', '10 * * * *', $$
  select net.http_post(
    url := 'https://dcksohetvlonijtcbjwe.supabase.co/functions/v1/bookings-safety-copy',
    headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name='service_role_key')),
    body := '{}'::jsonb,
    timeout_milliseconds := 20000
  );
$$);

select cron.schedule('cleanup-task-photos-daily', '0 3 * * *', $$
  select net.http_post(
    url := 'https://dcksohetvlonijtcbjwe.supabase.co/functions/v1/cleanup-task-photos',
    headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name='service_role_key'))
  );
$$);

select cron.schedule('sync-calendar-availability', '*/20 * * * *', $$
  select net.http_post(
    url := 'https://dcksohetvlonijtcbjwe.supabase.co/functions/v1/sync-calendar-availability',
    headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name='service_role_key'))
  );
$$);

select cron.schedule('weekly-availability-email', '5 * * * *', $$
  select net.http_post(
    url := 'https://dcksohetvlonijtcbjwe.supabase.co/functions/v1/weekly-availability-email',
    headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name='service_role_key')),
    body := '{}'::jsonb
  );
$$);

select cron.schedule('client-auto-statuses', '30 13 * * *', $$
select public.refresh_client_auto_statuses(id) from public.clients where auto_statuses <> '{}' or id in (select client_id from public.game_bookings where status='confirmed' and client_id is not null)
$$);
-- past-lock-tidy (26 Dec 2026, sql/2026-12-26_past_customer_lock.sql): 40 13 * * *  select public.past_lock_tidy()
