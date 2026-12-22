/* btb_email_blocks.js v1.1.0 — build a client email by ticking paragraphs, and fill in booking and voucher details.
   Used by clients.html and clients_mobile.html (the 'Reply by email' box). Data: email_blocks, email_presets.
   v1.1.0 (22 Dec 2026): voucher details fill themselves in too, for the gift voucher payment reminder:
     {{voucher_code}} {{voucher_amount}} {{voucher_what}} {{voucher_for}} {{voucher_date}} {{voucher_buyer}}.
     A 'Voucher details from' box picks which of this client's vouchers (not paid yet first, then paid and not used).
   v1.0.5: ticking a paragraph puts it where the cursor is in the message (or at the end), leaving the rest of the message as it is; unticking takes it out again if unchanged.
   v1.0.4: the title row is a lighter teal (#7dd8e3) so the dark text is easier to read.
   v1.0.3: Edit paragraphs: each paragraph is its own outlined box with a solid teal title row (name and order).
   v1.0.2: darker grey for the small help lines.
   v1.0.1: the paragraph tick boxes sit in columns that wrap to fewer columns on narrow screens.
   Fields: {{first_name}} {{game}} {{when}} {{time}} {{players}} {{on_day}} {{my_name}}
           {{voucher_code}} {{voucher_amount}} {{voucher_what}} {{voucher_for}} {{voucher_date}} {{voucher_buyer}} */
(function(){
  let cfg=null, blocks=null, presets=[], loadError='', editing=false, note='';
  const bookings={}; // clientId -> list (or null while loading)
  const vouchers={}; // clientId -> list of vouchers not used yet (or null while loading)
  const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const canEdit=()=>['admin','manager'].includes(cfg.role());

  async function rest(path,opts){
    const o=opts||{};
    const r=await fetch(cfg.url+'/rest/v1/'+path,{method:o.method||'GET',headers:Object.assign({},cfg.headers(),o.method?{Prefer:'return=representation'}:{}),body:o.body?JSON.stringify(o.body):undefined});
    if(!r.ok)throw new Error(await r.text());
    const rows=await r.json();
    if(o.method&&!rows.length)throw new Error('Not saved — only owners and managers can change these.');
    return rows;
  }
  async function loadBlocks(){
    try{
      [blocks,presets]=await Promise.all([rest('email_blocks?select=*&order=sort_order,name'),rest('email_presets?select=*&order=name')]);
      loadError='';
    }catch(e){console.error('Email paragraphs load:',e);blocks=[];loadError='Could not load the paragraphs.'}
    render();
  }

  // ── Bookings ──
  const nzDay=d=>new Intl.DateTimeFormat('en-CA',{timeZone:'Pacific/Auckland'}).format(d||new Date());
  async function loadBookings(clientId){
    bookings[clientId]=null;
    try{
      const rows=await rest(`game_bookings?client_id=eq.${encodeURIComponent(clientId)}&booking_date=gte.${nzDay()}&status=in.(confirmed,enquiry)&select=id,game_name,booking_date,slot_time,time_tbc,players_booked,group_booking_id&order=booking_date,slot_time`);
      const map=new Map();
      rows.forEach(b=>{
        const key=b.group_booking_id?b.group_booking_id+'|'+b.booking_date:b.id;
        const have=map.get(key);
        if(!have){map.set(key,{key,date:b.booking_date,time:b.time_tbc?null:b.slot_time,games:[b.game_name],players:b.players_booked||0});return}
        if(b.game_name&&!have.games.includes(b.game_name))have.games.push(b.game_name);
        have.players+=b.players_booked||0;
      });
      bookings[clientId]=[...map.values()];
    }catch(e){console.error('Client bookings load:',e);bookings[clientId]=[]}
  }
  // v1.1.0: this client's vouchers that aren't used or cancelled — not paid yet first, newest first
  async function loadVouchers(clientId){
    vouchers[clientId]=null;
    try{
      const rows=await rest(`vouchers?client_id=eq.${encodeURIComponent(clientId)}&status=in.(requested,active)&select=id,code,status,type,value,players,game_name,recipient,purchased_by,created_at&order=created_at.desc`);
      vouchers[clientId]=rows.filter(v=>v.status==='requested').concat(rows.filter(v=>v.status!=='requested'));
    }catch(e){console.error('Client vouchers load:',e);vouchers[clientId]=[]}
  }
  function currentVoucher(){
    const list=vouchers[cfg.clientId()]||[];
    const key=cfg.state().voucherKey;
    if(key==='none')return null;
    return list.find(v=>v.id===key)||list[0]||null;
  }
  function currentBooking(){
    const list=bookings[cfg.clientId()]||[];
    const key=cfg.state().bookingKey;
    if(key==='none')return null;
    return list.find(b=>b.key===key)||list[0]||null;
  }
  const dateOf=iso=>new Date(iso+'T00:00:00Z');
  const fmtDate=(iso,o)=>dateOf(iso).toLocaleDateString('en-NZ',Object.assign({timeZone:'UTC'},o));
  const daysAway=iso=>Math.round((dateOf(iso)-dateOf(nzDay()))/864e5);
  const longDate=iso=>fmtDate(iso,{weekday:'long'})+', '+fmtDate(iso,{day:'numeric',month:'long'});
  function fmtTime(t){
    const [h,m]=String(t).split(':').map(Number);
    return ((h%12)||12)+':'+String(m).padStart(2,'0')+(h<12?'am':'pm');
  }
  const money=n=>{const x=parseFloat(n||0);return '$'+(Math.round(x)===x?x.toFixed(0):x.toFixed(2))};
  function fill(text){
    const b=currentBooking();
    const away=b?daysAway(b.date):null;
    const vc=currentVoucher();
    const v={
      first_name:cfg.first(),
      my_name:cfg.myName(),
      game:b&&b.games.filter(Boolean).join(' and ')||'[GAME]',
      when:!b?'[DAY AND DATE]':away===0?'today':away===1?'tomorrow, '+longDate(b.date):(away<7?'this ':'on ')+longDate(b.date),
      time:b&&b.time?fmtTime(b.time):'[TIME]',
      players:b&&b.players?b.players+(b.players===1?' player':' players'):'[NUMBER] players',
      on_day:!b?'':away===0?' today':away===1?' tomorrow':away<7?' on '+fmtDate(b.date,{weekday:'long'}):' on '+fmtDate(b.date,{day:'numeric',month:'long'}),
      // v1.1.0: voucher details
      voucher_code:vc?vc.code:'[VOUCHER CODE]',
      voucher_amount:vc?money(vc.value):'[AMOUNT]',
      voucher_what:!vc?'[VOUCHER]':vc.type==='players'&&vc.players?`${vc.players}-player gift voucher`+(vc.game_name&&vc.game_name!=='Any game'?' for '+vc.game_name:''):money(vc.value)+' gift voucher',
      voucher_for:vc&&vc.recipient?' for '+vc.recipient:'',
      voucher_date:vc?longDate(nzDay(new Date(vc.created_at))):'[DATE ASKED]',
      voucher_buyer:vc&&vc.purchased_by?String(vc.purchased_by).trim().split(/\s+/)[0]:cfg.first(),
    };
    return String(text||'').replace(/\{\{(\w+)\}\}/g,(m,k)=>k in v?v[k]:m);
  }
  // Anything still waiting to be filled in — the send button refuses while there is any
  const unfilled=text=>[...new Set(String(text||'').match(/\{\{\w+\}\}|\[(?:GAME|DAY AND DATE|TIME|NUMBER|DAY|VOUCHER CODE|AMOUNT|VOUCHER|DATE ASKED)\]/g)||[])];

  // ── Building the email ──
  const edited=()=>{const s=cfg.state();return !!(s.body&&s.body!==s.genBody)};
  const okToReplace=()=>!edited()||confirm('Replace what is in the message box? Your typed changes will be lost.');
  function build(ids,subject){
    const picked=(blocks||[]).filter(b=>ids.includes(b.id));
    const s=cfg.state();
    const body=picked.length?fill(['Hi {{first_name}},',...picked.map(b=>b.body)].join('\n\n')):'';
    cfg.apply({templateId:'',blockIds:picked.map(b=>b.id),bookingKey:s.bookingKey,voucherKey:s.voucherKey,subject:subject||s.subject||'Your booking with Beyond the Box',body,genBody:body});
  }
  // v1.0.5: ticking a paragraph puts it where the cursor is in the message (or at the end if you
  // haven't clicked in the message since it was last filled), as its own paragraph. Nothing else in
  // the message changes, so a template or typed text stays. Unticking takes that paragraph out again
  // if it's still word for word as it went in; if it has been changed it is left in the message.
  let caretFor=null; // the message text at the moment you last clicked or typed in it
  const bodyEl=()=>cfg.bodyEl&&cfg.bodyEl();
  function setBody(text,caret){
    const s=cfg.state(), el=bodyEl(), wasEdited=edited();
    s.body=text; if(!wasEdited)s.genBody=text;
    if(el){el.value=text;if(caret!=null){try{el.setSelectionRange(caret,caret)}catch(e){}caretFor=text}}
  }
  function insertText(text){
    const el=bodyEl();
    let body=el?el.value:(cfg.state().body||'');
    let pos;
    if(!body.trim()){body=fill('Hi {{first_name}},');pos=body.length}
    else pos=el&&caretFor===body?el.selectionEnd:body.length;
    const before=body.slice(0,pos).replace(/[ \t]+$/,''), after=body.slice(pos).replace(/^[ \t]+/,'');
    const pre=!before||/\n\n$/.test(before)?'':/\n$/.test(before)?'\n':'\n\n';
    const post=!after||/^\n\n/.test(after)?'':/^\n/.test(after)?'\n':'\n\n';
    const head=before+pre+text;
    setBody(head+post+after,head.length);
  }
  function removeText(text){
    const body=bodyEl()?bodyEl().value:(cfg.state().body||'');
    const i=body.indexOf(text);
    if(i<0)return false;
    let a=body.slice(0,i).replace(/\s+$/,''), b=body.slice(i+text.length).replace(/^\s+/,'');
    setBody(a&&b?a+'\n\n'+b:a+b,null);
    return true;
  }
  function toggle(id,on){
    const s=cfg.state(), blk=(blocks||[]).find(b=>b.id===id);
    const ids=new Set(s.blockIds||[]);
    note='';
    if(blk&&on){insertText(fill(blk.body));ids.add(id)}
    else if(blk){
      if(!removeText(fill(blk.body)))note=`"${blk.name}" has been changed in the message, so it's been left there.`;
      ids.delete(id);
    }
    s.blockIds=[...ids];
    if(!s.subject){s.subject='Your booking with Beyond the Box';if(cfg.subjectEl&&cfg.subjectEl())cfg.subjectEl().value=s.subject}
    render();
  }
  function usePreset(id){
    const p=presets.find(x=>x.id===id);
    if(p&&okToReplace())build(p.block_ids,p.subject);
    render();
  }
  function chooseBooking(key){chooseDetails('bookingKey',key)}
  function chooseVoucher(key){chooseDetails('voucherKey',key)}
  function chooseDetails(field,key){
    const s=cfg.state(), oldKey=s[field];
    s[field]=key;
    // Untouched text is redone with the new booking or voucher; typed changes are left alone
    const ticked=(blocks||[]).filter(b=>(s.blockIds||[]).includes(b.id));
    if(ticked.length){
      // v1.0.5: ticked paragraphs are swapped for the new booking's details where they sit, if unchanged
      s[field]=oldKey;const was=ticked.map(b=>fill(b.body));
      s[field]=key;const now=ticked.map(b=>fill(b.body));
      let body=bodyEl()?bodyEl().value:(s.body||'');
      was.forEach((w,i)=>{body=body.replace(w,()=>now[i])});
      setBody(body,null);
    }else if(!edited()&&s.templateId)cfg.applyTemplate(s.templateId);
    render();
  }

  // ── Ready-made sets and paragraph editing (owners and managers) ──
  async function act(fn){try{await fn();await loadBlocks()}catch(e){alert(e.message)}}
  function savePreset(){
    const s=cfg.state();
    if(!s.blockIds||!s.blockIds.length){alert('Tick some paragraphs first.');return}
    const name=(prompt('Name for this ready-made email:')||'').trim();
    if(!name)return;
    act(()=>rest('email_presets',{method:'POST',body:{name,subject:s.subject||'',block_ids:s.blockIds}}));
  }
  function deletePreset(id){
    const p=presets.find(x=>x.id===id);
    if(p&&confirm(`Delete the ready-made email "${p.name}"? The paragraphs stay.`))act(()=>rest('email_presets?id=eq.'+id,{method:'DELETE'}));
  }
  function saveBlock(id){
    const row=cfg.el.querySelector(`[data-edit="${id}"]`);
    const val=k=>row.querySelector(`[data-k="${k}"]`).value;
    const data={name:val('name').trim(),body:val('body').trim(),sort_order:parseInt(val('sort_order'),10)||0,updated_at:new Date().toISOString()};
    if(!data.name||!data.body){alert('A paragraph needs a name and some words.');return}
    act(()=>id==='new'?rest('email_blocks',{method:'POST',body:data}):rest('email_blocks?id=eq.'+id,{method:'PATCH',body:data}));
  }
  function deleteBlock(id){
    const b=blocks.find(x=>x.id===id);
    if(b&&confirm(`Delete the paragraph "${b.name}"? This can't be undone.`))act(()=>rest('email_blocks?id=eq.'+id,{method:'DELETE'}));
  }

  // ── Screen ──
  const BTN='font:inherit;font-size:12px;padding:4px 10px;border:1px solid #d1d5db;border-radius:8px;background:#fff;color:#111827;cursor:pointer';
  const FIELD='font:inherit;font-size:13px;box-sizing:border-box;width:100%;padding:6px 8px;border:1px solid #d1d5db;border-radius:8px;margin-bottom:4px';
  function editorHtml(){
    // v1.0.3: each paragraph sits in its own box with a solid teal title row, so one paragraph is clearly apart from the next
    const HEAD='font:inherit;font-size:14px;font-weight:700;box-sizing:border-box;padding:6px 8px;border:1px solid rgba(26,16,53,.3);border-radius:7px;background:rgba(255,255,255,.35);color:#1a1035';
    const row=(b,id)=>`<div data-edit="${id}" style="border:2px solid #07b4c5;border-radius:10px;overflow:hidden;margin-top:12px;background:#fff">
      <div style="display:flex;gap:6px;align-items:center;background:#7dd8e3;padding:7px 8px">
        <input data-k="name" style="${HEAD};flex:1;min-width:0" placeholder="${id==='new'?'New paragraph: give it a name':'Name of paragraph'}" value="${esc(b.name)}">
        <label style="display:flex;align-items:center;gap:4px;font-size:12px;font-weight:700;color:#1a1035;white-space:nowrap">Order<input data-k="sort_order" type="number" title="Order in the email" style="${HEAD};width:64px" value="${esc(b.sort_order)}"></label>
      </div>
      <div style="padding:8px">
        <textarea data-k="body" rows="4" style="${FIELD};color:#111827" placeholder="Words">${esc(b.body)}</textarea>
        <button type="button" style="${BTN}" data-do="saveBlock" data-id="${id}">${id==='new'?'Add paragraph':'Save'}</button>
        ${id==='new'?'':`<button type="button" style="${BTN};color:#dc2626" data-do="deleteBlock" data-id="${id}">Delete</button>`}
      </div>
    </div>`;
    return `<div style="font-size:11px;color:#4b5563;margin-top:8px">These fill themselves in: {{first_name}} {{game}} {{when}} {{time}} {{players}} {{on_day}} {{my_name}}, and for a voucher {{voucher_code}} {{voucher_amount}} {{voucher_what}} {{voucher_for}} {{voucher_date}} {{voucher_buyer}}. The number sets the order.</div>`
      +blocks.map(b=>row(b,b.id)).join('')+row({name:'',body:'',sort_order:50},'new');
  }
  function render(){
    if(!cfg||!cfg.el)return;
    const clientId=cfg.clientId();
    if(!clientId){cfg.el.innerHTML='';return}
    if(bookings[clientId]===undefined)loadBookings(clientId).then(render);
    if(vouchers[clientId]===undefined)loadVouchers(clientId).then(render);
    if(blocks===null){cfg.el.innerHTML='';return}
    const s=cfg.state(), list=bookings[clientId], cur=list?currentBooking():null, ticked=s.blockIds||[];
    const label=b=>`${fmtDate(b.date,{weekday:'short',day:'numeric',month:'short'})} ${b.time?fmtTime(b.time):'time TBC'} · ${b.games.filter(Boolean).join(' + ')} · ${b.players||'?'}`;
    const bookingHtml=list&&list.length
      ?`<div class="form-row"><div class="form-label">Booking details from</div><select class="form-select" data-change="booking">${list.map(b=>`<option value="${esc(b.key)}" ${cur&&cur.key===b.key?'selected':''}>${esc(label(b))}</option>`).join('')}<option value="none" ${s.bookingKey==='none'?'selected':''}>No booking</option></select></div>`
      :(list?'<div style="font-size:11px;color:#4b5563;margin-bottom:6px">No upcoming booking, so booking details show as [GAME] etc.</div>':'');
    // v1.1.0: only shown when this client has a voucher that isn't used yet
    const vlist=vouchers[clientId], vcur=vlist?currentVoucher():null;
    const vlabel=v=>`${v.code} · ${money(v.value)}${v.type==='players'&&v.players?' ('+v.players+' players)':''} · ${v.status==='requested'?'not paid yet':'paid'} · asked ${fmtDate(nzDay(new Date(v.created_at)),{day:'numeric',month:'short'})}`;
    const voucherHtml=vlist&&vlist.length
      ?`<div class="form-row"><div class="form-label">Voucher details from</div><select class="form-select" data-change="voucher">${vlist.map(v=>`<option value="${esc(v.id)}" ${vcur&&vcur.id===v.id?'selected':''}>${esc(vlabel(v))}</option>`).join('')}<option value="none" ${s.voucherKey==='none'?'selected':''}>No voucher</option></select></div>`:'';
    const chosen=presets.find(p=>p.block_ids.length===ticked.length&&p.block_ids.every(i=>ticked.includes(i)));
    cfg.el.innerHTML=bookingHtml+voucherHtml+`<div style="border:1px solid #e5e7eb;border-radius:10px;padding:10px;margin-bottom:8px">
      <div style="font-size:12px;font-weight:600;margin-bottom:6px">Build from paragraphs</div>
      <div style="font-size:12px;color:#374151;margin-bottom:6px">Ticking a paragraph puts it where your cursor is in the message, or at the end.</div>
      ${loadError?`<div style="font-size:12px;color:#dc2626">${esc(loadError)}</div>`:''}
      ${note?`<div style="font-size:12px;color:#b45309;margin-bottom:6px">${esc(note)}</div>`:''}
      ${presets.length?`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">${presets.map(p=>`<button type="button" style="${BTN}" data-do="usePreset" data-id="${p.id}">${esc(p.name)}</button>`).join('')}</div>`:''}
      <div data-grid style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:2px 16px">${blocks.map(b=>`<label style="display:flex;gap:8px;align-items:flex-start;font-size:13px;padding:3px 0;cursor:pointer;min-width:0"><input type="checkbox" data-change="block" value="${b.id}" ${ticked.includes(b.id)?'checked':''} style="margin-top:2px;flex:none"> <span style="overflow-wrap:anywhere">${esc(b.name)}</span></label>`).join('')}</div>
      ${canEdit()?`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">
        <button type="button" style="${BTN}" data-do="savePreset">Save ticks as ready-made</button>
        ${chosen?`<button type="button" style="${BTN};color:#dc2626" data-do="deletePreset" data-id="${chosen.id}">Delete "${esc(chosen.name)}"</button>`:''}
        <button type="button" style="${BTN}" data-do="edit">${editing?'Close editing':'Edit paragraphs'}</button></div>
        ${editing?editorHtml():''}`:''}
    </div>`;
  }
  function attach(options){
    cfg=options;
    const el=bodyEl();
    if(el)['click','keyup','select','input','focus'].forEach(ev=>el.addEventListener(ev,()=>{caretFor=el.value}));
    cfg.el.addEventListener('click',e=>{
      const t=e.target.closest('[data-do]');
      if(!t)return;
      const id=t.dataset.id;
      ({usePreset:()=>usePreset(id),savePreset,deletePreset:()=>deletePreset(id),saveBlock:()=>saveBlock(id),deleteBlock:()=>deleteBlock(id),edit:()=>{editing=!editing;render()}})[t.dataset.do]();
    });
    cfg.el.addEventListener('change',e=>{
      const t=e.target;
      if(t.dataset.change==='block')toggle(t.value,t.checked);
      else if(t.dataset.change==='booking')chooseBooking(t.value);
      else if(t.dataset.change==='voucher')chooseVoucher(t.value);
    });
  }
  window.BTBMail={
    attach,render,fill,unfilled,
    // Called on opening a client: fetch fresh bookings (and the paragraphs the first time)
    refresh(){const id=cfg&&cfg.clientId();if(!id)return;delete bookings[id];delete vouchers[id];if(blocks===null)loadBlocks();else render()},
    ready(){const id=cfg&&cfg.clientId();if(!id)return Promise.resolve();return Promise.all([bookings[id]===undefined?loadBookings(id):null,vouchers[id]===undefined?loadVouchers(id):null])},
  };
})();
