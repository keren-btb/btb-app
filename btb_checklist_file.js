// btb_checklist_file.js v1.1.0 (29 Dec 2026; 1.1.0: several answers can raise an issue, with commas between; 1.0.1: a switched-off step no longer makes the upload say a change didn't go in)
// Task Hub > Checklists: every checklist in one Excel file, edited there and brought back in.
//   build(ExcelJS, data)  -> workbook (one tab per room, then opening & closing, safety, maintenance, switched off)
//   read(XLSX, workbook)  -> what the file holds
//   compare(file, live)   -> what would be added, changed, moved, turned off or on, and what is missing from the file
//   save(plan, live, fn)  -> writes only that, all at once. Nothing is ever deleted: a step that goes is switched off, as in the checklist editor.
// The hidden sheet 'App copy' keeps each step as it was at download, so a change made in the app since then isn't undone by an older file.
(function (root) {
  const VERSION = '1.1.0';
  const TYPES = { tick: 'Tick box', okno: 'OK / Not OK', dropdown: 'Dropdown', number: 'Number', text: 'Note', photo: 'Photo', heading: 'Heading' };
  const TYPE_WORDS = [[/^(tick|check)/, 'tick'], [/^(ok|pass)/, 'okno'], [/^(drop|choice|select|list)/, 'dropdown'], [/^(num|reading|battery)/, 'number'], [/^(note|text|comment)/, 'text'], [/^(photo|pic|image)/, 'photo'], [/^(head|title|section)/, 'heading']];
  const KINDS = { reset: 'Room reset', setup: 'Room set-up', shutdown: 'Room shut down', opening: 'Opening', closing: 'Closing', maintenance: 'Maintenance', owners: 'Owners only', safety: 'Health & safety', other: 'Other' };
  const HELP = 'How to use', COPY = 'App copy', LIST = 'LIST ';
  const COLS = [ // key, heading, width
    ['label', 'Item', 58], ['type', 'Type', 14], ['options', 'Choices', 24], ['help', 'Instructions', 42], ['required', 'Must answer', 10], ['quick', 'Quick reset', 10],
    ['show', 'Follow-up: show when the answer above is', 20], ['raise', 'Raise an issue when the answer is', 18], ['unit', 'Unit', 8], ['low', 'Warn if below', 10], ['on', 'Switched on', 11], ['id', 'ID (do not change)', 14]];
  const FIELD_NAMES = { label: 'Item', item_type: 'Type', options: 'Choices', help: 'Instructions', required: 'Must answer', in_quick: 'Quick reset', show_when: 'Follow-up: show when', raises_issue_when: 'Raise an issue when', unit: 'Unit', low_below: 'Warn if below' };
  const FIELDS = Object.keys(FIELD_NAMES);
  const S = v => String(v ?? '').replace(/[\s\u00a0]+/g, ' ').trim();
  const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
  const yes = v => /^(y|yes|true|1|x|✓|on|ticked)$/i.test(S(v)), no = v => /^(n|no|false|0|off)$/i.test(S(v));

  // ── one step, tidied so two copies can be compared ──
  function vals(i) {
    const t = i.item_type;
    return { label: S(i.label), item_type: t, options: t === 'dropdown' ? (i.options || []).map(S) : [], help: t === 'heading' ? null : S(i.help) || null, required: t !== 'heading' && !!i.required, in_quick: !!i.in_quick,
      show_when: i.parent_item_id ? i.show_when || null : null, raises_issue_when: ['okno', 'dropdown'].includes(t) ? i.raises_issue_when || null : null, unit: t === 'number' ? S(i.unit) || null : null, low_below: t === 'number' && i.low_below != null ? Number(i.low_below) : null };
  }
  const ansOut = v => v === 'not_ok' ? 'Not OK' : v === 'ok' ? 'OK' : v === 'yes' ? 'Ticked' : v || '';
  // steps of one checklist in file order: switched on first, then switched off; each follow-up straight after its step
  function ordered(items, tid) {
    const L = items.filter(i => i.template_id === tid).sort((a, b) => a.sort_order - b.sort_order || String(a.created_at || '').localeCompare(String(b.created_at || '')) || (a.id < b.id ? -1 : 1));
    const ids = new Set(L.map(i => i.id)), kids = p => L.filter(i => i.parent_item_id === p.id).sort((a, b) => (b.active ? 1 : 0) - (a.active ? 1 : 0));
    const tops = L.filter(i => !i.parent_item_id || !ids.has(i.parent_item_id));
    return [...tops.filter(i => i.active), ...tops.filter(i => !i.active)].flatMap(p => [p, ...kids(p)]);
  }
  // which tab each checklist goes on
  function tabs(templates, areas) {
    const areaOf = id => areas.find(a => a.id === id), room = t => ['setup', 'reset', 'shutdown'].includes(t.kind) && areaOf(t.area_id);
    const out = [], put = (name, t, rank) => { let g = out.find(x => x.name === name); if (!g) out.push(g = { name, rank, lists: [] }); g.lists.push(t) };
    const kindRank = ['setup', 'reset', 'shutdown', 'opening', 'closing', 'safety', 'maintenance', 'other', 'owners'];
    const clean = n => S(n).replace(/[\\\/?*\[\]:]/g, ' ').slice(0, 28);
    [...templates].sort((a, b) => kindRank.indexOf(a.kind) - kindRank.indexOf(b.kind) || (a.sort_order || 0) - (b.sort_order || 0) || a.name.localeCompare(b.name)).forEach(t => {
      if (!t.active) put('Switched off lists', t, 9999);
      else if (room(t)) put(clean(areaOf(t.area_id).name), t, areaOf(t.area_id).sort_order || 0);
      else if (['opening', 'closing'].includes(t.kind)) put('Opening & closing', t, 1000);
      else if (t.kind === 'safety') put('Health & safety', t, 1001);
      else put(t.kind === 'maintenance' ? 'Maintenance' : t.kind === 'owners' ? 'Owners only' : 'Other lists', t, 1002 + kindRank.indexOf(t.kind));
    });
    return out.sort((a, b) => a.rank - b.rank);
  }

  // ── make the file ── data: {templates, items, areas, when: text, describe(t): when it's due}
  function build(ExcelJS, data) {
    const wb = new ExcelJS.Workbook(); wb.creator = 'BtB Task Hub';
    const NAVY = 'FF1A1035', TEAL = 'FF07B4C5', INK = 'FF111827', fill = c => ({ type: 'pattern', pattern: 'solid', fgColor: { argb: c } });
    const font = (o) => ({ name: 'Arial', size: 11, color: { argb: INK }, ...(o || {}) }), line = { style: 'thin', color: { argb: 'FF9CA3AF' } }, box = { top: line, left: line, bottom: line, right: line };
    const T = tabs(data.templates, data.areas), last = COLS.length;
    // How to use
    const h = wb.addWorksheet(HELP, { properties: { tabColor: { argb: NAVY } }, views: [{ showGridLines: false }], pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, paperSize: 9 } });
    h.columns = [{ width: 26 }, { width: 16 }, { width: 18 }, { width: 24 }, { width: 14 }, { width: 24 }, { width: 14 }];
    const say = (text, o = {}) => { const r = h.addRow([text]); h.mergeCells(r.number, 1, r.number, 7); const c = r.getCell(1); c.font = font({ bold: !!o.bold, size: o.size || 11, color: { argb: o.head ? NAVY : INK } }); c.alignment = { wrapText: true, vertical: 'middle' }; if (o.head) c.fill = fill(TEAL); r.height = o.h || Math.max(18, Math.ceil(text.length / 125) * 16 + 3); return r };
    const n = data.templates.length, steps = data.items.filter(i => data.templates.some(t => t.id === i.template_id));
    say('BtB checklists', { bold: true, size: 16, h: 26 });
    say(`Downloaded ${data.when}. ${n} checklists, ${steps.length} items${steps.some(i => !i.active) ? ` (${steps.filter(i => !i.active).length} of them switched off)` : ''}.`);
    say('Each room has its own tab, with its set-up, reset and shut down lists under teal bars. The order of the rows is the order staff see.');
    h.addRow([]);
    [['Change an item', ['Type over it. In Must answer and Quick reset, Yes means yes and empty means no.']],
     ['Add an item', ['Type it in an empty row under the right teal bar, or insert a row where you want it. Leave the ID empty. If you leave Type empty, it will be a tick box.']],
     ['Move an item', ['Cut the whole row, then use Insert Cut Cells where you want it. It can go under a different teal bar or on another tab. Move its follow-ups with it.']],
     ['Take an item out', ['Choose No in Switched on. The item stops showing to staff, and its past answers are kept. If a row is missing from the file, you will be asked about it before anything happens.']],
     ['Follow-up questions', ['A follow-up only shows after a certain answer. It sits straight under its question, in a pale yellow row, and the Follow-up column says which answer brings it up. For a Dropdown use one of its choices, for OK / Not OK use Not OK, and for a Tick box use Ticked.']],
     ['Raise an issue', ['For a Dropdown, put the answer that should raise an issue in that column. For more than one, put a comma between them, like: Reprint clue, Something else.']],
     ['Leave these alone', ['The teal bars, the headings in the top row and the ID column. The IDs match each row to its item in the app. Do not sort the rows. Names of lists, and when they are due, are changed in Task Hub, not here.']]
    ].forEach(([a, b]) => { say(a, { bold: true, head: true, h: 20 }); b.forEach(x => say(x)) });
    h.addRow([]);
    say('Example (nothing on this page goes into the app)', { bold: true, head: true, h: 20 });
    [['Item', 'Type', 'Choices', 'Instructions', 'Must answer', 'Follow-up: show when the answer above is', 'Switched on'], ['Is the torch working?', 'Dropdown', 'Yes, No', 'It lives in the top drawer', 'Yes', '', 'Yes'], ['What is wrong with it?', 'Note', '', '', 'Yes', 'No', 'Yes']].forEach((r, k) => { const row = h.addRow(r); row.eachCell({ includeEmpty: true }, c => { c.font = font({ bold: !k }); c.border = box; c.alignment = { wrapText: true, vertical: 'top' }; if (k === 2) c.fill = fill('FFFFF7D6'); if (!k) c.fill = fill('FFD9F3F6') }); if (!k) row.height = 46 });
    // lists
    T.forEach(tab => {
      const ws = wb.addWorksheet(tab.name, { properties: { tabColor: { argb: TEAL } }, views: [{ state: 'frozen', ySplit: 1, xSplit: 1 }], pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, paperSize: 9, printTitlesRow: '1:1' } });
      ws.columns = COLS.map(c => ({ width: c[2] }));
      const head = ws.addRow(COLS.map(c => c[1])); head.height = 48;
      head.eachCell(c => { c.font = font({ bold: true, color: { argb: NAVY } }); c.fill = fill('FFD9F3F6'); c.border = box; c.alignment = { wrapText: true, vertical: 'middle' } });
      const body = (arr, kid) => { const r = ws.addRow(arr); for (let k = 1; k <= last; k++) { const c = r.getCell(k); c.font = font(); c.border = box; c.numFmt = '@'; c.alignment = k === last ? { vertical: 'top', horizontal: 'fill' } : { wrapText: true, vertical: 'top', indent: k === 1 && kid ? 3 : 0 } }
        const dv = (k, list) => { r.getCell(k).dataValidation = { type: 'list', allowBlank: true, formulae: [`"${list}"`], showErrorMessage: true, errorTitle: 'Pick from the list', error: 'Please choose one from the list, or leave it empty.' } };
        dv(2, Object.values(TYPES).join(',')); dv(5, 'Yes,No'); dv(6, 'Yes,No'); dv(11, 'Yes,No'); return r };
      tab.lists.forEach(t => {
        const L = ordered(data.items, t.id), r = ws.addRow([t.name, KINDS[t.kind] || t.kind, '', S(data.describe ? data.describe(t) : ''), '', '', L.length ? '' : 'No items yet. Type them in the rows below.', '', '', '', t.active ? 'List is on' : 'List is OFF', LIST + t.id]);
        r.height = 34; for (let k = 1; k <= last; k++) { const c = r.getCell(k); c.fill = fill(TEAL); c.font = font({ bold: true, size: k === 1 ? 13 : 11, color: { argb: NAVY } }); c.alignment = k === last ? { vertical: 'middle', horizontal: 'fill' } : { vertical: 'middle', wrapText: [1, 2, 4, 11].includes(k) } }
        L.forEach(i => { const v = vals(i), kid = !!i.parent_item_id;
          body([v.label, TYPES[v.item_type], v.options.join(', '), v.help || '', v.required ? 'Yes' : '', v.in_quick ? 'Yes' : '', kid ? ansOut(v.show_when) : '', ansOut(v.raises_issue_when), v.unit || '', v.low_below == null ? '' : String(v.low_below), i.active ? 'Yes' : 'No', i.id].map(x => x === '' ? null : x), kid) });
        for (let k = 0; k < (L.length ? 4 : 12); k++) body([], false);
      });
      const end = ws.rowCount, ref = `A2:L${end + 200}`, rule = (f, style, p) => ({ type: 'expression', formulae: [f], style, priority: p });
      const cf = c => ({ type: 'pattern', pattern: 'solid', bgColor: { argb: c } });
      ws.addConditionalFormatting({ ref, rules: [rule('AND($K2="No",LEFT($L2,5)<>"LIST ")', { fill: cf('FFE5E7EB'), font: { strike: true, color: { argb: INK } } }, 1), rule('$B2="Heading"', { fill: cf('FFD9F3F6'), font: { bold: true, color: { argb: NAVY } } }, 2), rule('AND($G2<>"",LEFT($L2,5)<>"LIST ")', { fill: cf('FFFFF7D6') }, 3)] });
    });
    // hidden: each step as it was at download
    const o = wb.addWorksheet(COPY, { state: 'hidden' }); o.addRow(['BTB-CHECKLISTS', VERSION, data.when, data.iso || '']);
    data.templates.forEach(t => o.addRow(['list', t.id, S(t.name)]));
    data.templates.forEach(t => ordered(data.items, t.id).forEach((i, k) => o.addRow(['item', i.id, t.id, i.parent_item_id || '', k, i.active ? 1 : 0, JSON.stringify(vals(i))])));
    return wb;
  }

  // ── read a file back ──
  function read(XLSX, wb) {
    const out = { lists: [], original: null, problems: [], when: '' }, seen = {};
    const rowsOf = n => XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, defval: '', raw: false, blankrows: true });
    if (wb.SheetNames.includes(COPY)) {
      const R = rowsOf(COPY);
      if (S(R[0] && R[0][0]) === 'BTB-CHECKLISTS') { out.when = S(R[0][2]); out.original = { lists: {}, items: {} }; R.slice(1).forEach(r => { if (r[0] === 'list') out.original.lists[r[1]] = r[2]; if (r[0] === 'item') out.original.items[r[1]] = { tid: r[2], parent: r[3] || null, ord: Number(r[4]), active: String(r[5]) === '1', v: JSON.parse(r[6]) } }) }
    }
    wb.SheetNames.filter(n => n !== COPY && n !== HELP).forEach(n => {
      const R = rowsOf(n), hr = R.findIndex(r => (r || []).some(c => /^ID\b/i.test(S(c))) && (r || []).some(c => /^item$/i.test(S(c)))); if (hr < 0) { if (R.some(r => (r || []).some(c => S(c)))) out.problems.push({ where: n, text: 'This tab has no headings row, so it was not read.' }); return }
      const head = R[hr].map(S), col = {}; COLS.forEach(([k, name]) => col[k] = head.findIndex(x => x.toLowerCase() === name.toLowerCase()));
      const gone = COLS.filter(([k]) => col[k] < 0); if (gone.length) { out.problems.push({ where: n, text: 'Column heading missing or changed: ' + gone.map(g => g[1]).join(', ') + '. This tab was not read.', stop: true }); return }
      let cur = null;
      R.slice(hr + 1).forEach((r, k) => {
        const g = key => S(r[col[key]]), id = g('id'), where = `${n}, row ${hr + 2 + k}`;
        if (id.startsWith(LIST)) { const tid = id.slice(LIST.length); if (seen[tid]) { cur = seen[tid]; return } cur = seen[tid] = { id: tid, name: g('label'), where, rows: [] }; out.lists.push(cur); return }
        const label = g('label');
        if (!label) { if (['type', 'options', 'help', 'show', 'raise', 'unit', 'low'].some(g) && !id) out.problems.push({ where, text: 'This row has no text in the Item column, so it was skipped.' }); return }
        if (!cur) { out.problems.push({ where, text: `"${label}" is not under a teal bar, so I can't tell which checklist it belongs to.`, stop: true }); return }
        cur.rows.push({ id, where, label, type: g('type'), options: g('options'), help: g('help'), required: g('required'), quick: g('quick'), show: g('show'), raise: g('raise'), unit: g('unit'), low: g('low'), on: g('on') });
      });
    });
    if (!out.lists.length) out.problems.push({ where: 'This file', text: 'No checklists were found in it. Use the file from Download to Excel.', stop: true });
    return out;
  }

  // longest run already in order, so only the steps that really moved are named
  function movedIds(ids, ord) {
    const best = ids.map(() => 1), prev = ids.map(() => -1); let top = -1;
    ids.forEach((id, i) => { for (let j = 0; j < i; j++) if (ord(ids[j]) < ord(id) && best[j] + 1 > best[i]) { best[i] = best[j] + 1; prev[i] = j } if (top < 0 || best[i] > best[top]) top = i });
    const keep = new Set(); for (let i = top; i >= 0; i = prev[i]) keep.add(ids[i]); return new Set(ids.filter(i => !keep.has(i)));
  }

  // ── compare ── live: {templates, items}. missing: each has .off=false until someone ticks it.
  function compare(file, live) {
    file = copy(file);
    const P = { added: [], changed: [], moved: [], off: [], on: [], missing: [], already: [], listsMissing: [], notes: [], problems: [...file.problems], rows: [] };
    const items = Object.fromEntries(live.items.map(i => [i.id, i])), tpl = Object.fromEntries(live.templates.map(t => [t.id, t]));
    const orig = file.original ? file.original.items : null, liveOrd = {}; live.templates.forEach(t => ordered(live.items, t.id).forEach((i, k) => liveOrd[i.id] = k));
    const base = id => { if (orig && orig[id]) return orig[id]; const i = items[id]; return i ? { tid: i.template_id, parent: i.parent_item_id || null, ord: liveOrd[id], active: !!i.active, v: vals(i) } : null };
    const bad = (r, text) => P.problems.push({ where: r.where, text, stop: true });
    // a copied row carries the same ID twice: the one with the unchanged text keeps it, the other is a new step
    const byId = {}; file.lists.forEach(l => l.rows.forEach(r => { if (r.id) (byId[r.id] = byId[r.id] || []).push(r) }));
    Object.entries(byId).forEach(([id, rs]) => { if (rs.length > 1) { const b = base(id), keep = (b && rs.find(r => r.label === b.v.label)) || rs[0]; rs.forEach(r => { if (r !== keep) r.id = '' }) } if (!items[id]) rs.forEach(r => { if (r.id) { r.id = ''; P.notes.push(`${r.where}: the ID isn't one the app knows, so "${r.label}" is treated as a new item.`) } }) });
    const used = new Set(Object.keys(byId));
    file.lists.forEach(l => {
      const t = tpl[l.id]; if (!t) { P.problems.push({ where: l.where, text: `The checklist "${l.name}" isn't in the app any more, or you can't edit it, so it was skipped.` }); return }
      if (l.name !== S(t.name) && !(file.original && l.name === file.original.lists[l.id])) P.notes.push(`${l.where}: the list name "${l.name}" is not changed from here. In the app it is still "${t.name}".`);
      let top = null;
      l.rows.forEach(r => {
        const isKid = !!r.show; let type = null; const w = r.type.toLowerCase();
        if (w) { type = (TYPE_WORDS.find(([re]) => re.test(w)) || [])[1]; if (!type) return bad(r, `"${r.type}" isn't one of the types: ${Object.values(TYPES).join(', ')}.`) }
        let label = r.label; if (!r.id && !w && /^#+\s*/.test(label)) { label = label.replace(/^#+\s*/, ''); type = 'heading' } type = type || 'tick';
        const v = { label, item_type: type, options: type === 'dropdown' ? r.options.split(/[,;]/).map(S).filter(Boolean) : [], help: type === 'heading' ? null : r.help || null, required: type !== 'heading' && yes(r.required), in_quick: yes(r.quick), show_when: null, raises_issue_when: null, unit: type === 'number' ? r.unit || null : null, low_below: null };
        for (const [k, name] of [['required', 'Must answer'], ['quick', 'Quick reset'], ['on', 'Switched on']]) if (r[k] && !yes(r[k]) && !no(r[k])) bad(r, `${name} says "${r[k]}". It needs to be Yes or No.`);
        if (type === 'dropdown' && v.options.length < 2) bad(r, `"${label}" is a Dropdown, so it needs at least 2 choices with a comma between them.`);
        if (type === 'number' && r.low) { if (isNaN(Number(r.low))) bad(r, `Warn if below says "${r.low}". It needs to be a number.`); else v.low_below = Number(r.low) }
        const answer = (text, ty, opts) => { const x = text.toLowerCase().replace(/[’']/g, "'"); if (ty === 'okno') return /^not/.test(x) ? 'not_ok' : x === 'ok' ? 'ok' : null; if (ty === 'tick') return /^(ticked|yes|tick)$/.test(x) ? 'yes' : null; if (ty === 'dropdown') return opts.find(o => o.toLowerCase().replace(/[’']/g, "'") === x) || null; return null };
        if (r.raise && ['okno', 'dropdown'].includes(type)) { const one = answer(r.raise, type, v.options); // one answer, or several with commas between
          if (one && one !== 'ok') v.raises_issue_when = one;
          else {
            const said = r.raise.split(/[,;]/).map(S).filter(Boolean), got = said.map(x => answer(x, type, v.options)), wrong = said.filter((x, k) => !got[k] || got[k] === 'ok');
            if (wrong.length || !said.length) bad(r, `Raise an issue says "${wrong.join(', ') || r.raise}", which isn't one of the answers to "${label}"${type === 'dropdown' ? ` (${v.options.join(', ')})` : ''}.`);
            else v.raises_issue_when = type === 'okno' ? 'not_ok' : v.options.filter(o => got.includes(o)).join(', ');
          } }
        const node = { row: r, id: r.id || null, tid: l.id, v, kids: [], parent: null, active: null }, b0 = r.id ? base(r.id) : null;
        node.active = no(r.on) ? false : yes(r.on) || !b0 ? true : b0.active;
        if (isKid) {
          if (!top) return bad(r, `"${label}" is a follow-up, but there is no question above it.`);
          const a = answer(r.show, top.v.item_type, top.v.options); if (!a) return bad(r, `"${label}" is set to show when the answer is "${r.show}", but that isn't an answer to "${top.v.label}" above it.`);
          v.show_when = a; v.in_quick = top.v.in_quick; node.parent = top; top.kids.push(node);
        } else top = node;
        if (!node.id) { // the same new step may already be in the app, from an earlier upload of this file
          const twin = live.items.find(i => i.active && i.template_id === l.id && !used.has(i.id) && !(orig && orig[i.id]) && S(i.label) === v.label && !!i.parent_item_id === isKid && (!isKid || i.parent_item_id === (top && top.id)));
          if (twin) { node.id = twin.id; node.adopted = true; used.add(twin.id) }
        }
        P.rows.push(node);
      });
    });
    const inFile = new Set(file.lists.filter(l => tpl[l.id]).map(l => l.id)), nodes = P.rows, have = new Map(nodes.filter(x => x.id).map(x => [x.id, x]));
    nodes.forEach(x => { if (x.parent && !x.parent.active && x.active) { x.active = false; x.withParent = true } });
    const listName = tid => (tpl[tid] || {}).name || '', label = id => (have.get(id) || {}).v?.label || S((items[id] || {}).label);
    nodes.forEach(x => {
      x.name = x.v.label; x.list = listName(x.tid);
      if (!x.id) { if (x.active) P.added.push(x); return }
      const b = base(x.id), i = items[x.id], lv = vals(i); x.patch = {}; x.diffs = [];
      if (x.adopted) P.already.push(x);
      const kidNow = !!x.parent, kidWas = !!b.parent;
      FIELDS.forEach(f => {
        if (same(x.v[f], b.v[f]) || same(x.v[f], lv[f])) return;
        x.patch[f] = x.v[f]; if (f === 'in_quick' && kidNow) return; if (f === 'show_when' && kidNow !== kidWas) return;
        x.diffs.push({ field: f, name: FIELD_NAMES[f], from: show(f, b.v[f]), to: show(f, x.v[f]), app: same(lv[f], b.v[f]) ? null : show(f, lv[f]) });
      });
      if (x.diffs.length) P.changed.push(x);
      if (x.active !== b.active && x.active !== !!i.active) { x.patch.active = x.active; (x.active ? P.on : P.off).push(x) }
      x.place = (x.parent ? x.parent.id !== b.parent : kidWas) || x.tid !== b.tid;
      if (x.place && x.tid === i.template_id && (x.parent ? x.parent.id : null) === (i.parent_item_id || null)) { x.place = false; x.there = true } // already moved by an earlier upload
      if (x.place) { x.from = listName(b.tid); x.fromParent = b.parent ? label(b.parent) : null; if (!(x.parent && b.parent && x.parent.id === b.parent)) P.moved.push(x) }
    });
    // order: only groups of steps whose order, or members, changed in the file are numbered again
    const groups = new Map(); nodes.forEach(x => { const k = x.parent || x.tid; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(x) });
    P.order = [];
    groups.forEach((g, k) => {
      const ids = g.filter(x => x.id && !x.place && !x.there && !x.adopted).map(x => x.id), mv = movedIds(ids, id => base(id).ord);
      if (!mv.size && !g.some(x => !x.id || x.place || x.there || x.adopted)) return;
      const tid = g[0].tid, pid = g[0].parent ? g[0].parent.id : null, inG = new Set(g.map(x => x.id).filter(Boolean));
      const seq = g.filter(x => x.id || x.active).map(x => ({ node: x }));
      if (!g[0].parent || pid) ordered(live.items, tid).filter(i => (i.parent_item_id || null) === pid).forEach((i, k2, A) => { if (inG.has(i.id) || (have.has(i.id) && have.get(i.id).place)) return; const before = A.slice(0, k2).reverse().find(a => seq.some(s => (s.node ? s.node.id : s.id) === a.id)); const at = before ? seq.findIndex(s => (s.node ? s.node.id : s.id) === before.id) + 1 : 0; seq.splice(at, 0, { id: i.id }) });
      seq.forEach((s, k2) => { const i = items[s.node ? s.node.id : s.id]; if (s.node) s.node.sort = k2 + 1; if (i && i.sort_order !== k2 + 1) P.order.push({ id: i.id, sort_order: k2 + 1 }) });
      // named as moved: only steps staff can see, and only if the app doesn't already have them in this order (a switched-off step sorts last in the app wherever its row is, so it can't count)
      const seen = g.filter(x => x.active && x.id && items[x.id] && items[x.id].active && items[x.id].template_id === tid && !x.place), late = movedIds(seen.map(x => x.id), id => liveOrd[id]);
      seen.forEach(x => { if (late.has(x.id)) P.moved.push(x) });
    });
    // in the app when this file was made, but not in the file now: asked about, never assumed
    const known = orig || Object.fromEntries(live.items.map(i => [i.id, 1])), gone = {};
    live.items.filter(i => i.active && known[i.id] && !have.has(i.id) && !(byId[i.id]) && tpl[i.template_id]).forEach(i => { if (inFile.has(i.template_id)) (gone[i.id] = { id: i.id, name: S(i.label), list: listName(i.template_id), parentId: i.parent_item_id || null, off: false }) });
    P.missing = Object.values(gone).filter(m => !gone[m.parentId]); P.missing.forEach(m => m.kids = live.items.filter(i => i.active && i.parent_item_id === m.id && !have.has(i.id)).map(i => i.id));
    P.listsMissing = live.templates.filter(t => !inFile.has(t.id) && (!file.original || file.original.lists[t.id]) && live.items.some(i => i.active && i.template_id === t.id)).map(t => t.name);
    P.stop = P.problems.some(p => p.stop);
    P.count = () => P.added.length + P.changed.length + P.moved.length + P.off.length + P.on.length + P.missing.filter(m => m.off).length;
    return P;
  }
  function show(f, v) { if (f === 'item_type') return TYPES[v] || v; if (f === 'options') return (v || []).join(', ') || 'none'; if (typeof v === 'boolean') return v ? 'Yes' : 'No'; if (['show_when', 'raises_issue_when'].includes(f)) return ansOut(v) || 'never'; return v == null || v === '' ? 'empty' : String(v) }

  // ── save ── everything goes in as one request, so it is all saved or none of it is.
  // upsert(rows): full rows of cl_items, matched on id (new ids are made here). Answers with the saved rows.
  const KEEP = ['id', 'template_id', 'parent_item_id', 'show_when', 'sort_order', 'label', 'help', 'item_type', 'options', 'required', 'in_quick', 'low_below', 'unit', 'raises_issue_when', 'ref_photo_path', 'active'];
  function rows(P, live) {
    if (P.stop) throw new Error('Some rows need fixing in the file first.');
    const all = {}, items = Object.fromEntries(live.items.map(i => [i.id, i]));
    const add = (id, f) => { all[id] = all[id] || Object.fromEntries(KEEP.map(k => [k, items[id] ? items[id][k] : null])); Object.assign(all[id], f, { id }) };
    P.added.forEach(x => x.id = x.id || root.crypto.randomUUID());
    P.added.forEach(x => add(x.id, { ...x.v, template_id: x.tid, parent_item_id: x.parent ? x.parent.id : null, sort_order: x.sort || 1, active: true }));
    P.rows.filter(x => x.patch).forEach(x => { if (Object.keys(x.patch).length) add(x.id, x.patch); if (x.place) add(x.id, { template_id: x.tid, parent_item_id: x.parent ? x.parent.id : null, show_when: x.v.show_when }) });
    P.order.forEach(o => add(o.id, { sort_order: o.sort_order }));
    P.missing.filter(m => m.off).forEach(m => [m.id, ...m.kids].forEach(id => add(id, { active: false })));
    return Object.values(all);
  }
  async function save(P, live, upsert) {
    const R = rows(P, live); if (!R.length) return 0;
    const got = await upsert(R); if (!got || got.length !== R.length) throw new Error('the app did not confirm every item.');
    return R.length;
  }
  const copy = file => JSON.parse(JSON.stringify(file)); // compare() clears IDs on copied rows, so a second look starts from a clean copy
  root.BtbChecklistFile = { VERSION, build, read, compare, rows, save, copy, ordered, tabs, vals, KINDS };
})(typeof window !== 'undefined' ? window : globalThis);
