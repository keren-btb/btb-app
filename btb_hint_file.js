// btb_hint_file.js v1.0.3 (1 Jan 2027: help for colours and fonts) | v1.0.2 (1 Jan 2027: help for lining up) | v1.0.1 (1 Jan 2027: help for smaller words) | v1.0.0 (1 Jan 2027, Keren: "Is it possible to have the hints downloaded to excel/sheets and edited like my checklists?")
// Game guide > Hint slides: one game's hints in one Excel file, edited there (or in Google Sheets) and brought back in.
//   build(ExcelJS, live, when) -> workbook    read(XLSX, workbook) -> what the file holds    compare(file, live) -> what would change
// live = {game, name, parts: [{k, title, note, fixed: [{o, t, n, n0}], own: [{t, n}]}]}. k: puzzle, or 'all' for the quick messages.
//   fixed = the guide's own hints (o: first words, t: words now, n: title now, n0: first title). They can be changed but not taken out.
//   own = the ones staff added. t: what the players see, n: the title only staff see.
// The hidden sheet 'App copy' keeps each hint as it was at download, so a change made in the app since then isn't undone by an older file.
// Nothing is saved here: the page does that with plan.parts.
(function (root) {
  const VERSION = '1.0.0', HELP = 'How to use', COPY = 'App copy', MAIN = 'Hints', PART = 'PART ', MAXT = 1000, MAXN = 40;
  const COLS = [['text', 'What the players see', 70], ['name', 'Title (only staff see it)', 34], ['id', 'ID (do not change)', 16]];
  const L1 = v => String(v ?? '').replace(/[\s\u00a0]+/g, ' ').trim();
  const T = v => String(v ?? '').replace(/\r\n?/g, '\n').replace(/\u00a0/g, ' ').split('\n').map(x => x.trimEnd()).join('\n').trim();
  const rowsOf = p => [...p.fixed.map((x, i) => ({ id: p.k + '|f' + i, k: p.k, f: i, t: T(x.t), n: L1(x.n) })), ...p.own.map((x, i) => ({ id: p.k + '|o' + i, k: p.k, f: -1, t: T(x.t), n: L1(x.n) }))];

  function build(ExcelJS, live, when) {
    const wb = new ExcelJS.Workbook(); wb.creator = 'BtB game guide';
    const NAVY = 'FF1A1035', TEAL = 'FF07B4C5', INK = 'FF111827', fill = c => ({ type: 'pattern', pattern: 'solid', fgColor: { argb: c } });
    const font = o => ({ name: 'Arial', size: 12, color: { argb: INK }, ...(o || {}) }), line = { style: 'thin', color: { argb: 'FF9CA3AF' } }, box = { top: line, left: line, bottom: line, right: line };
    const page = { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, paperSize: 9 };
    const h = wb.addWorksheet(HELP, { properties: { tabColor: { argb: NAVY } }, views: [{ showGridLines: false }], pageSetup: page }); h.columns = [{ width: 110 }];
    const say = (text, head, big) => { const r = h.addRow([text]), c = r.getCell(1); c.font = font({ bold: !!(head || big), size: big ? 16 : 12, color: { argb: head || big ? NAVY : INK } }); c.alignment = { wrapText: true, vertical: 'middle' }; if (head) c.fill = fill(TEAL); r.height = big ? 26 : Math.max(20, Math.ceil(text.length / 105) * 17 + 4) };
    say(`${live.name}: hints`, false, true); say(`Downloaded ${when}. The hints are on the next tab, under a teal bar for each puzzle. They show in the guide in the same order.`);
    [['Change a hint or its title', 'Type over it. For a new line inside a box, press Alt and Enter (Ctrl and Enter in Google Sheets).'],
     ['Smaller words', 'Type [small] before them and [/small] after them. The players don’t see those two marks.'],
     ['A colour or font for some words', 'The same way, with white, yellow, orange, teal, green, red or black, or plain, typewriter, handwriting, carved, poster or digital. For example [red]Stop[/red].'],
     ['Line up some lines', 'Type [left], [centre] or [right] before them, and [/left], [/centre] or [/right] after them.'],
     ['Add a hint', 'Type it in an empty row under the right teal bar, or insert a row there. Leave the ID empty. The title can be empty too.'],
     ['Move a hint', 'Cut the whole row, then insert it where you want it. It can go under a different teal bar.'],
     ['Take a hint out', 'Delete its row. You will be asked about it before anything is taken out. The first three for each puzzle, and the first quick messages, come with the guide: they can be changed but not taken out. Empty their words to go back to how they came.'],
     ['Google Sheets', 'Open the file there, edit it, then choose File, Download, Microsoft Excel. Upload that file in the guide.'],
     ['Leave these alone', 'The teal bars, the headings in the top row and the ID column. Please don’t sort the rows.'],
     ['Keep it private', 'These hints give the answers away, so be careful who you send this file to.']].forEach(([a, b]) => { say(a, true); say(b) });
    const ws = wb.addWorksheet(MAIN, { properties: { tabColor: { argb: TEAL } }, views: [{ state: 'frozen', ySplit: 1 }], pageSetup: { ...page, printTitlesRow: '1:1' } }); ws.columns = COLS.map(c => ({ width: c[2] }));
    const hd = ws.addRow(COLS.map(c => c[1])); hd.height = 30; hd.eachCell(c => { c.font = font({ bold: true, color: { argb: NAVY } }); c.fill = fill('FFD9F3F6'); c.border = box; c.alignment = { wrapText: true, vertical: 'middle' } });
    const body = (a, tint) => { const r = ws.addRow(a.map(x => x === '' ? null : x)); for (let i = 1; i <= 3; i++) { const c = r.getCell(i); c.font = font(i === 3 ? { size: 9 } : {}); c.border = box; c.numFmt = '@'; c.alignment = i === 3 ? { vertical: 'top', horizontal: 'fill' } : { wrapText: true, vertical: 'top' }; if (tint) c.fill = fill('FFFFF7D6') }
      const t = String(a[0] || ''); r.height = Math.max(20, t.split('\n').reduce((n, x) => n + Math.max(1, Math.ceil(x.length / 66)), 0) * 16 + 5) };
    live.parts.forEach(p => { const r = ws.addRow([p.title, p.note || '', PART + p.k]); r.height = 28; for (let i = 1; i <= 3; i++) { const c = r.getCell(i); c.fill = fill(TEAL); c.font = font({ bold: true, size: i === 1 ? 13 : 11, color: { argb: NAVY } }); c.alignment = i === 3 ? { vertical: 'middle', horizontal: 'fill' } : { vertical: 'middle', wrapText: true } }
      rowsOf(p).forEach(x => body([x.t, x.n, x.id], x.f >= 0)); for (let i = 0; i < 3; i++) body(['', '', '']) });
    const o = wb.addWorksheet(COPY, { state: 'hidden' }); o.addRow(['BTB-HINTS', VERSION, when, live.game, live.name]);
    live.parts.forEach(p => rowsOf(p).forEach(x => o.addRow(['hint', x.id, x.k, x.t, x.n])));
    o.eachRow(r => r.eachCell(c => { c.numFmt = '@' }));
    return wb;
  }

  function read(XLSX, wb) {
    const out = { parts: [], original: null, game: '', name: '', when: '', problems: [] }, seen = {};
    const R = n => XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, defval: '', raw: false, blankrows: true });
    if (wb.SheetNames.includes(COPY)) { const c = R(COPY); if (L1(c[0] && c[0][0]) === 'BTB-HINTS') { out.when = L1(c[0][2]); out.game = L1(c[0][3]); out.name = L1(c[0][4]); out.original = {}; c.slice(1).forEach(r => { if (r[0] === 'hint') out.original[r[1]] = { k: r[2], t: T(r[3]), n: L1(r[4]) } }) } }
    wb.SheetNames.filter(n => n !== COPY && n !== HELP).forEach(n => {
      const rows = R(n), hr = rows.findIndex(r => COLS.every(([, name]) => (r || []).some(c => L1(c).toLowerCase() === name.toLowerCase())));
      if (hr < 0) { if (rows.some(r => (r || []).some(c => L1(c)))) out.problems.push({ where: n, text: 'The headings in the top row are missing or changed, so this tab can’t be read.', stop: true }); return }
      const col = Object.fromEntries(COLS.map(([k, name]) => [k, rows[hr].findIndex(c => L1(c).toLowerCase() === name.toLowerCase())])); let cur = null;
      rows.slice(hr + 1).forEach((r, i) => { const id = L1(r[col.id]), t = T(r[col.text]), name = L1(r[col.name]), where = `${n}, row ${hr + 2 + i}`;
        if (id.startsWith(PART)) { const k = id.slice(PART.length); cur = seen[k]; if (!cur) out.parts.push(cur = seen[k] = { k, title: t, where, rows: [] }); return }
        if (!t && !name && !id) return;
        if (!cur) { out.problems.push({ where, text: `“${t || name}” isn’t under a teal bar, so it’s not clear which puzzle it belongs to.`, stop: true }); return }
        if (!t && !id) { out.problems.push({ where, text: `The title “${name}” has no hint beside it, so it was skipped.` }); return }
        if (t.length > MAXT) out.problems.push({ where, text: `This hint is too long for the players’ screen (over ${MAXT} letters).`, stop: true });
        cur.rows.push({ id, t, n: name, where }) }) });
    if (!out.parts.length && !out.problems.length) out.problems.push({ where: 'This file', text: 'No hints were found in it. Use the file from Download to Excel.', stop: true });
    return out;
  }

  // missing: hints of the team's own that are in the app but not in the file. Each stays unless .off is ticked
  function compare(file, live) {
    const P = { added: [], changed: [], moved: [], missing: [], notes: [], problems: [...file.problems], parts: {} };
    if (file.game && file.game !== live.game) { P.problems = [{ where: 'This file', text: `It has the hints for ${file.name || 'another game'}, not ${live.name}.`, stop: true }]; P.stop = true; P.count = () => 0; return P }
    const now = {}, by = {}; live.parts.forEach(p => { by[p.k] = p; rowsOf(p).forEach(x => now[x.id] = x) });
    const orig = file.original || now, owner = {}, used = {}, title = k => by[k] ? by[k].title : '';
    const liveOwn = (k, t) => by[k] && by[k].own.findIndex(x => T(x.t) === t);
    // a copied row carries the same ID twice: the one still like the first keeps it, the other is a new hint
    file.parts.forEach(p => p.rows.forEach(r => { if (r.id && orig[r.id]) (owner[r.id] = owner[r.id] || []).push([p.k, r]); else if (r.id) P.notes.push(`${r.where}: that ID isn’t known, so “${r.t}” is treated as a new hint.`) }));
    for (const id in owner) { const L = owner[id], o = orig[id]; owner[id] = (L.find(([k, r]) => k === o.k && r.t === o.t) || L.find(([k]) => k === o.k) || L[0])[1] }
    const mine = r => r.id && orig[r.id] && owner[r.id] === r;
    const short = n => { if (n.length > MAXN) { P.notes.push(`The title “${n}” is cut to ${MAXN} letters.`); return n.slice(0, MAXN).trim() } return n };
    const next = {}; live.parts.forEach(p => next[p.k] = { fixed: p.fixed.map(x => ({ t: T(x.t), n: L1(x.n) })), own: [], put: new Set() });
    file.parts.forEach(p => { const N = next[p.k]; if (!N) { P.problems.push({ where: p.where, text: `“${p.title}” isn’t in this guide any more, so its hints were skipped.` }); return }
      const add = (t, n, at) => { if (N.put.has(t)) { P.notes.push(`${at}: “${t}” is there twice, so it’s only kept once.`); return false } N.put.add(t); N.own.push({ t, n }); return true };
      p.rows.forEach(r => { const o = mine(r) ? orig[r.id] : null, m = o && /\|f(\d+)$/.exec(r.id), n = short(r.n);
        if (m) { const i = +m[1], L = by[o.k].fixed[i]; if (!L) return; used[r.id] = 1;
          if (p.k !== o.k) P.notes.push(`${r.where}: “${o.t}” came with the guide, so it stays under ${title(o.k)}.`);
          const X = next[o.k].fixed[i], d = [], t = r.t || T(L.o), nn = n || L1(L.n0);
          if (t !== o.t && t !== T(L.t)) { d.push({ name: 'Words', from: T(L.t), to: t, app: T(L.t) !== o.t }); X.t = t }
          if (nn !== o.n && nn !== L1(L.n)) { d.push({ name: 'Title', from: L1(L.n), to: nn, app: L1(L.n) !== o.n }); X.n = nn }
          if (d.length) P.changed.push({ name: X.n || X.t, list: title(o.k), diffs: d }); return }
        if (!r.t) return; // its words are gone: asked about below, like a missing row
        if (o) { used[r.id] = 1; const at = liveOwn(o.k, o.t), L = at > -1 ? by[o.k].own[at] : null, same = p.k === o.k;
          if (!L) { const j = liveOwn(p.k, r.t); if (j > -1) return void add(r.t, n !== o.n ? n : L1(by[p.k].own[j].n), r.where); // already brought in
            if (r.t === o.t && same) return void P.notes.push(`“${o.t}” was taken out or changed in the app after you downloaded, so it stays that way.`);
            if (add(r.t, n, r.where)) P.added.push({ name: r.t, title: n, list: title(p.k) }); return }
          L._seen = 1; const nn = n !== o.n ? n : L1(L.n); if (!add(r.t, nn, r.where)) return;
          const d = []; if (r.t !== o.t) d.push({ name: 'Words', from: o.t, to: r.t }); if (nn !== L1(L.n)) d.push({ name: 'Title', from: L1(L.n), to: nn, app: L1(L.n) !== o.n });
          if (!same) P.moved.push({ name: r.t, list: title(p.k), from: title(o.k) }); if (d.length) P.changed.push({ name: nn || r.t, list: title(p.k), diffs: d }); return }
        const j = liveOwn(p.k, r.t); if (add(r.t, n || (j > -1 ? L1(by[p.k].own[j].n) : ''), r.where) && j < 0) P.added.push({ name: r.t, title: n, list: title(p.k) }) }) });
    // what the app has and the file doesn't: new since the download (kept), or taken out of the file (asked about, kept unless ticked)
    const inFile = new Set(file.parts.map(p => p.k)), wasHere = (k, t) => Object.values(orig).some(o => o.k === k && o.t === t);
    live.parts.forEach(p => { const N = next[p.k]; if (!inFile.has(p.k)) { p.own.forEach(x => { if (!x._seen) N.own.push({ t: T(x.t), n: L1(x.n) }) }); return }
      p.own.forEach((x, i) => { const t = T(x.t); if (x._seen || N.put.has(t)) return; const e = { t, n: L1(x.n) }; if (wasHere(p.k, t)) { e.miss = { name: t, list: title(p.k), off: false }; P.missing.push(e.miss) }
        let at = 0; for (let j = i - 1; j >= 0; j--) { const b = N.own.findIndex(y => y.t === T(p.own[j].t)); if (b > -1) { at = b + 1; break } } N.own.splice(at, 0, e); N.put.add(t) }) });
    live.parts.forEach(p => p.own.forEach(x => delete x._seen));
    const list = k => next[k].own.filter(e => !(e.miss && e.miss.off)).map(e => ({ t: e.t, n: e.n }));
    // the order, when nothing else says it already
    live.parts.forEach(p => { const a = p.own.map(x => T(x.t)), b = list(p.k).map(x => x.t).filter(t => a.includes(t)), c = a.filter(t => b.includes(t)); if (b.join('\u0001') !== c.join('\u0001')) P.moved.push({ name: 'The order of your own hints', list: p.title, order: true }) });
    P.stop = P.problems.some(x => x.stop);
    P.count = () => P.added.length + P.changed.length + P.moved.length + P.missing.filter(m => m.off).length;
    // what to save: only the puzzles that differ from the app
    P.out = () => { const o = {}; live.parts.forEach(p => { const f = next[p.k].fixed, l = list(p.k), e = {}; if (f.some((x, i) => x.t !== T(p.fixed[i].t) || x.n !== L1(p.fixed[i].n))) e.fixed = f; if (JSON.stringify(l) !== JSON.stringify(p.own.map(x => ({ t: T(x.t), n: L1(x.n) })))) e.own = l; if (Object.keys(e).length) o[p.k] = e }); return o };
    return P;
  }
  const sign = P => JSON.stringify([P.added, P.changed, P.moved, P.missing.map(m => [m.name, m.list])]);
  root.BtbHintFile = { VERSION, build, read, compare, sign, T, L1 };
})(typeof window !== 'undefined' ? window : globalThis);
