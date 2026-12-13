-- 2026-12-14: paragraphs you can tick to build a client email (clients.html / clients_mobile.html).
-- email_blocks = the paragraphs; email_presets = saved sets of ticks ('ready-made' emails).
-- Staff logins can read; admins and managers can change. The public (anon) has no access.
create table if not exists public.email_blocks (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  body text not null,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);
create table if not exists public.email_presets (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  subject text not null default '',
  block_ids uuid[] not null default '{}',
  created_at timestamptz not null default now()
);
alter table public.email_blocks enable row level security;
alter table public.email_presets enable row level security;
revoke all on public.email_blocks, public.email_presets from anon;
grant select, insert, update, delete on public.email_blocks, public.email_presets to authenticated, service_role;
create policy email_blocks_read on public.email_blocks for select to authenticated using (true);
create policy email_blocks_write on public.email_blocks for all to authenticated using (public.is_admin_or_manager()) with check (public.is_admin_or_manager());
create policy email_presets_read on public.email_presets for select to authenticated using (true);
create policy email_presets_write on public.email_presets for all to authenticated using (public.is_admin_or_manager()) with check (public.is_admin_or_manager());

insert into public.email_blocks (name, sort_order, body) values
('Booking details', 10, 'Thanks so much for booking with us! You''re all set for {{game}} {{when}}, at {{time}}, for {{players}}.'),
('No deposit needed', 20, 'As you''re coming in so soon, please don''t worry about paying the deposit. You can just pay on the day.'),
('Invoice', 30, 'If you need an invoice, use the invoice link in your booking email to tell us what wording you''d like.'),
('VR afterwards', 40, $v$You might be keen to know that you have the option for VR afterwards, and we'd love to have you stay on. There's no need to head off anywhere else to keep the fun going!

Hop into our egg-shaped VR chairs, two at a time. You see the ride in your goggles and the chair moves with it! Each ride is 3 to 7 minutes, and you can choose:

• Casual: just VR, from $10 per person per ride

• VR hour: $150 for a full hour of unlimited rides. While you wait for your turn, play our board games and tuck into your food. Bring your own food and drinks, and we have cans of drink and chocolate bars for sale too.

Just let me know if you'd like the hour, or you can see how you feel after your game.$v$),
('Sign-off', 90, $s$Looking forward to seeing you all{{on_day}}!

Warm regards,
{{my_name}}
Beyond the Box
105 Market Street North, Hastings$s$);
