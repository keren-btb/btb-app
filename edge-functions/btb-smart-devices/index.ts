// btb-smart-devices
// BUILD VERSION: v1.0.1 — 2027-01-02
// Lets the BtB App see and switch the Grid Connect smart plugs and watch the Grid Connect cameras,
// instead of using the Grid Connect phone app. Grid Connect devices run on Tuya's platform, so this
// talks to Tuya's cloud API (Tuya Developer Platform cloud project, "Smart Home" method).
//
// Used by smart_devices.html. Owners, admins and managers only (cameras show the inside of the building).
// The Tuya keys live ONLY here, as Supabase Edge Function secrets — never in the web pages:
//   TUYA_ACCESS_ID      Access ID / Client ID from the Tuya cloud project's Overview page
//   TUYA_ACCESS_SECRET  Access Secret / Client Secret from the same page
//   TUYA_UID            the linked app account's UID (Tuya cloud project > Devices > Link App Account)
//   TUYA_ENDPOINT       the project's data centre: us, us-e, eu, eu-w, in or cn (or the full https API address)
// Until all four are set, every action answers { configured: false } and the page shows the set-up steps.
//
// Actions (POST { action, ... } with the staff login's token):
//   status                      → { configured, missing: [names of secrets not set yet] }
//   list                        → { devices: [{ id, name, kind: plug|camera|other, online, product, switches:[{code,value}] }] }
//   switch { deviceId, code, value }  → turns one socket on/off (code switch or switch_1 … switch_9)
//   stream { deviceId }         → { url } a short-lived HLS live-view address for one camera

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const BUILD_VERSION = 'v1.0.1'
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' }
const json = (d: unknown, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } })

const ENDPOINTS: Record<string, string> = {
  'us': 'https://openapi.tuyaus.com',
  'us-e': 'https://openapi-ueaz.tuyaus.com',
  'eu': 'https://openapi.tuyaeu.com',
  'eu-w': 'https://openapi-weaz.tuyaeu.com',
  'in': 'https://openapi.tuyain.com',
  'cn': 'https://openapi.tuyacn.com',
}

function tuyaConfig() {
  const id = Deno.env.get('TUYA_ACCESS_ID') || ''
  const secret = Deno.env.get('TUYA_ACCESS_SECRET') || ''
  const uid = Deno.env.get('TUYA_UID') || ''
  const ep = (Deno.env.get('TUYA_ENDPOINT') || '').trim()
  let base = ENDPOINTS[ep.toLowerCase()] || ''
  // A full address is only accepted on Tuya's own API hosts.
  if (!base && /^https:\/\/openapi(-[a-z]+)?\.tuya(us|eu|in|cn)\.com\/?$/i.test(ep)) base = ep.replace(/\/$/, '')
  const missing: string[] = []
  if (!id) missing.push('TUYA_ACCESS_ID')
  if (!secret) missing.push('TUYA_ACCESS_SECRET')
  if (!uid) missing.push('TUYA_UID')
  if (!base) missing.push('TUYA_ENDPOINT')
  return { id, secret, uid, base, missing }
}

// ── Tuya request signing (HMAC-SHA256, upper-case hex) ──
const enc = new TextEncoder()
async function sha256Hex(s: string) {
  const h = await crypto.subtle.digest('SHA-256', enc.encode(s))
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('')
}
async function hmacUpper(key: string, msg: string) {
  const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', k, enc.encode(msg))
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase()
}

let cachedToken: { token: string; expires: number } | null = null

async function tuyaRaw(cfg: ReturnType<typeof tuyaConfig>, method: string, path: string, query: Record<string, string> = {}, body: unknown = null, token = '') {
  const keys = Object.keys(query).sort()
  const qs = keys.map((k) => `${k}=${query[k]}`).join('&')
  const url = path + (qs ? '?' + qs : '')
  const bodyStr = body == null ? '' : JSON.stringify(body)
  const t = String(Date.now())
  const stringToSign = [method, await sha256Hex(bodyStr), '', url].join('\n')
  const sign = await hmacUpper(cfg.secret, cfg.id + token + t + stringToSign)
  const headers: Record<string, string> = { client_id: cfg.id, sign, t, sign_method: 'HMAC-SHA256', lang: 'en' }
  if (token) headers.access_token = token
  if (bodyStr) headers['Content-Type'] = 'application/json'
  const r = await fetch(cfg.base + url, { method, headers, body: bodyStr || undefined })
  const d = await r.json().catch(() => ({}))
  return d as { success?: boolean; result?: any; code?: number; msg?: string }
}

async function tuyaToken(cfg: ReturnType<typeof tuyaConfig>) {
  if (cachedToken && cachedToken.expires > Date.now() + 60000) return cachedToken.token
  const d = await tuyaRaw(cfg, 'GET', '/v1.0/token', { grant_type: '1' })
  if (!d.success || !d.result?.access_token) throw new Error(tuyaError(d, 'Tuya would not give a token'))
  cachedToken = { token: d.result.access_token, expires: Date.now() + (Number(d.result.expire_time) || 3600) * 1000 }
  return cachedToken.token
}

async function tuya(cfg: ReturnType<typeof tuyaConfig>, method: string, path: string, query: Record<string, string> = {}, body: unknown = null) {
  let token = await tuyaToken(cfg)
  let d = await tuyaRaw(cfg, method, path, query, body, token)
  if (!d.success && (d.code === 1010 || d.code === 1011)) { // token expired or invalid: get a new one once
    cachedToken = null
    token = await tuyaToken(cfg)
    d = await tuyaRaw(cfg, method, path, query, body, token)
  }
  if (!d.success) throw new Error(tuyaError(d, 'Tuya said no'))
  return d.result
}

function tuyaError(d: { code?: number; msg?: string }, fallback: string) {
  const code = d.code ? ` (Tuya code ${d.code})` : ''
  // 28841002 = the cloud project's free IoT Core plan has run out and needs extending.
  if (d.code === 28841002) return 'The Tuya cloud project\'s free trial has run out. Extend it on the Tuya Developer site (Cloud > Cloud Services > IoT Core).' + code
  return (d.msg || fallback) + code
}

const SWITCH_CODE = /^switch(_[1-9])?$/
const DEVICE_ID = /^[A-Za-z0-9]{6,40}$/

function shapeDevice(d: any) {
  const status: any[] = Array.isArray(d.status) ? d.status : []
  const switches = status.filter((s) => SWITCH_CODE.test(String(s.code)) && typeof s.value === 'boolean')
    .map((s) => ({ code: String(s.code), value: !!s.value }))
  const cat = String(d.category || '')
  const kind = cat === 'sp' ? 'camera' : (switches.length ? 'plug' : 'other')
  return {
    id: String(d.id || ''), name: String(d.name || d.product_name || 'Device'), kind, category: cat,
    online: !!d.online, product: String(d.product_name || ''), switches,
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return json({ error: 'Unauthorized' }, 401)
    const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authHeader } } })
    const codeCheck = userClient.rpc('two_step_ok').then((r) => r)
    const { data: { user }, error: authError } = await userClient.auth.getUser()
    if (authError || !user) return json({ error: 'Invalid token' }, 401)
    // an admin login that hasn't given its sign-in code is refused (sql/2027-01-02_sign_in_code.sql)
    const code = await codeCheck
    if (code.error) return json({ error: 'Could not check this login. Please try again.' }, 503)
    if (code.data !== true) return json({ error: 'This login needs its 6-number sign-in code. Reload the page and type it.', code: 'btb_sign_in_code' }, 403)

    // Owners, admins and managers only.
    const admin = createClient(supabaseUrl, serviceKey)
    const [{ data: roleRow }, { data: staffRow }] = await Promise.all([
      admin.from('user_roles').select('role').eq('id', user.id).maybeSingle(),
      admin.from('staff').select('is_owner').eq('user_role_id', user.id).eq('active', true).maybeSingle(),
    ])
    const role = roleRow?.role || ''
    if (!(role === 'admin' || role === 'manager' || staffRow?.is_owner)) return json({ error: 'Owners and managers only' }, 403)

    const body = await req.json().catch(() => ({}))
    const action = String(body.action || '')
    const cfg = tuyaConfig()

    if (action === 'status') return json({ configured: cfg.missing.length === 0, missing: cfg.missing, version: BUILD_VERSION })
    if (cfg.missing.length) return json({ configured: false, missing: cfg.missing })

    if (action === 'list') {
      const result = await tuya(cfg, 'GET', `/v1.0/users/${encodeURIComponent(cfg.uid)}/devices`)
      const list = (Array.isArray(result) ? result : (result?.devices || result?.list || [])).map(shapeDevice)
      list.sort((a: any, b: any) => (a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind.localeCompare(b.kind)))
      return json({ configured: true, devices: list })
    }

    if (action === 'switch') {
      const deviceId = String(body.deviceId || ''), code = String(body.code || '')
      if (!DEVICE_ID.test(deviceId) || !SWITCH_CODE.test(code) || typeof body.value !== 'boolean') return json({ error: 'Bad request' }, 400)
      await tuya(cfg, 'POST', `/v1.0/devices/${deviceId}/commands`, {}, { commands: [{ code, value: body.value }] })
      return json({ ok: true })
    }

    if (action === 'stream') {
      const deviceId = String(body.deviceId || '')
      if (!DEVICE_ID.test(deviceId)) return json({ error: 'Bad request' }, 400)
      const result = await tuya(cfg, 'POST', `/v1.0/devices/${deviceId}/stream/actions/allocate`, {}, { type: 'hls' })
      if (!result?.url) return json({ error: 'Tuya gave no live view for this camera' }, 502)
      return json({ url: String(result.url) })
    }

    return json({ error: 'Unknown action' }, 400)
  } catch (e) {
    return json({ error: (e as Error).message || 'Something went wrong' }, 500)
  }
})
