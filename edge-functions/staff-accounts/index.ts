// staff-accounts
// BUILD VERSION: v1.0.1 — 2027-01-02
// Staff Portal > Staff > Logins & access: force a new password at next login, archive / bring back,
// and delete. Admins only, except set_my_password, which a signed-in staff member uses for their own.
// verify_jwt on; the login and role are also checked here.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' }
const json = (d: unknown, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } })
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405)
  try {
    const url = Deno.env.get('SUPABASE_URL')!
    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const userClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: req.headers.get('Authorization') || '' } } })
    const codeCheck = userClient.rpc('two_step_ok').then((r) => r)
    const { data: { user } } = await userClient.auth.getUser()
    if (!user) return json({ error: 'Please log in again.' }, 401)
    // an admin login that hasn't given its sign-in code is refused (sql/2027-01-02_sign_in_code.sql)
    const code = await codeCheck
    if (code.error) return json({ error: 'Could not check this login. Please try again.' }, 503)
    if (code.data !== true) return json({ error: 'This login needs its 6-number sign-in code. Reload the page and type it.', code: 'btb_sign_in_code' }, 403)
    const { data: roleRow } = await admin.from('user_roles').select('role').eq('id', user.id).maybeSingle()
    if (!roleRow?.role) return json({ error: 'Staff login required' }, 403)
    const b = await req.json().catch(() => ({}))
    const action = String(b.action || '')

    if (action === 'set_my_password') {
      const pw = String(b.password || '')
      if (pw.length < 8) return json({ error: 'Use at least 8 characters.' }, 400)
      if (/welcome|password|12345/i.test(pw)) return json({ error: 'That one is too easy to guess. Choose another.' }, 400)
      // an admin login's password can only change straight after this (two_step_my_password in the sign-in code file)
      const may = await userClient.rpc('two_step_my_password')
      if (may.error || may.data !== true) return json({ error: 'Could not check this login. Please try again.' }, 503)
      const { error } = await admin.auth.admin.updateUserById(user.id, { password: pw, app_metadata: { must_change_password: false } })
      return error ? json({ error: error.message }, 400) : json({ ok: true })
    }

    if (roleRow.role !== 'admin') return json({ error: 'Admin only' }, 403)

    if (action === 'list') {
      const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 })
      if (error) return json({ error: error.message }, 500)
      return json({ users: data.users.map((u: any) => ({ id: u.id, blocked: !!u.banned_until && new Date(u.banned_until) > new Date(), must_change: u.app_metadata?.must_change_password === true })) })
    }

    if (action === 'force_reset') {
      const id = String(b.userId || '')
      if (!UUID.test(id)) return json({ error: 'Missing login.' }, 400)
      const { data: r } = await admin.from('user_roles').select('id').eq('id', id).maybeSingle()
      if (!r) return json({ error: 'Login not found.' }, 404)
      const { error } = await admin.auth.admin.updateUserById(id, { app_metadata: { must_change_password: b.on !== false } })
      return error ? json({ error: error.message }, 500) : json({ ok: true })
    }

    // the rest work on a staff record
    const staffId = String(b.staffId || '')
    if (!UUID.test(staffId)) return json({ error: 'Missing person.' }, 400)
    const { data: person } = await admin.from('staff').select('id, name, user_role_id, is_owner').eq('id', staffId).maybeSingle()
    if (!person) return json({ error: 'Person not found.' }, 404)
    if (person.is_owner) return json({ error: 'Owners cannot be archived or deleted.' }, 403)
    if (person.user_role_id === user.id) return json({ error: 'That is your own login.' }, 403)

    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Auckland' }).format(new Date())
    const count = async (q: any) => (await q).count || 0
    const counts = async () => ({
      upcoming_shifts: await count(admin.from('assigned_shifts').select('id', { count: 'exact', head: true }).eq('staff_id', staffId).gte('shift_date', today)),
      upcoming_bookings: await count(admin.from('game_bookings').select('id', { count: 'exact', head: true }).like('assigned_staff_ids', `%"${staffId}"%`).gte('booking_date', today).neq('status', 'cancelled')),
      bookings: await count(admin.from('game_bookings').select('id', { count: 'exact', head: true }).like('assigned_staff_ids', `%"${staffId}"%`)),
      timesheets: await count(admin.from('timesheets').select('id', { count: 'exact', head: true }).eq('staff_id', staffId)),
    })

    if (action === 'check') return json(await counts())

    if (action === 'archive') {
      const archive = b.archive !== false
      if (person.user_role_id) {
        const { error } = await admin.auth.admin.updateUserById(person.user_role_id, { ban_duration: archive ? '876000h' : 'none' })
        if (error) return json({ error: error.message }, 500)
      }
      const { error } = await admin.from('staff').update({ active: !archive }).eq('id', staffId)
      if (error) return json({ error: error.message }, 500)
      return json({ ok: true, ...(await counts()) })
    }

    if (action === 'delete') {
      const { error } = await admin.rpc('delete_staff_member', { p_staff: staffId })
      if (error) return json({ error: error.message }, 409)
      let loginRemoved = true
      if (person.user_role_id) {
        await admin.from('user_roles').delete().eq('id', person.user_role_id)
        const { error: e2 } = await admin.auth.admin.deleteUser(person.user_role_id)
        if (e2) { loginRemoved = false; await admin.auth.admin.updateUserById(person.user_role_id, { ban_duration: '876000h' }) }
      }
      return json({ ok: true, login_removed: loginRemoved })
    }

    return json({ error: 'unknown action' }, 400)
  } catch (e) {
    console.error('staff-accounts error:', (e as Error).message)
    return json({ error: (e as Error).message }, 500)
  }
})
