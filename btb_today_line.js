/* BtB App > Settings > Website wording > "Today's line" (v1.0.0, 29 Dec 2026)
   Where Keren turns the box at the top of the website on or off, changes its words, writes her own for one day, and sets
   store hours by hand for a day. The words are put together by btb_open_today.js, the same code the website runs, so the
   preview is what visitors see. Store hours come from the database (public_store_hours: the roster and the game bookings).
   Today's online times come from the booking page, opened out of sight in this panel, because only it knows them.
   Kept in the booking settings as openLine. Nothing is saved until Save on this panel (saveSiteText in btb_app.html). */
const btbTodayLine=(()=>{
  'use strict';
  const esc=v=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const O=()=>window.BtbOpenToday,today=()=>O().nz().date,$=id=>document.getElementById(id);
  let draft=null,days=null,daysErr='',online=null,late=false,edit=null,frame=null,timer=0;
  const clone=v=>JSON.parse(JSON.stringify(v));
  function fresh(){const o=clone(bookingConfig.openLine||{});return{on:o.on===true,words:{online:o.words?.online??O().WORDS.online,store:o.words?.store??O().WORDS.store},days:Array.isArray(o.days)?o.days:[]}}
  const setOf=k=>draft.days.find(d=>d.date===k)||{};
  function change(k,part){const d={...setOf(k),date:k,...part};Object.keys(d).forEach(x=>{if(d[x]===undefined)delete d[x]});draft.days=draft.days.filter(x=>x.date!==k);if(Object.keys(d).length>1)draft.days.push(d)}
  const realTimes=l=>l.filter(t=>O().mins(t.open)!=null&&O().mins(t.close)>O().mins(t.open)).sort((a,b)=>O().mins(a.open)-O().mins(b.open));
  /* what gets saved: days that have gone are left out, words that are the original ones too */
  function value(){
    const w={};['online','store'].forEach(k=>{const t=draft.words[k].trim();if(t!==O().WORDS[k])w[k]=t});
    return{on:draft.on,...(Object.keys(w).length?{words:w}:{}),days:draft.days.filter(d=>d.date>=today()).map(d=>{const o={date:d.date};if(d.off)o.off=true;if(typeof d.words==='string'&&d.words.trim())o.words=d.words.trim();if(Array.isArray(d.store))o.store=realTimes(d.store);return o}).filter(o=>Object.keys(o).length>1).sort((a,b)=>a.date.localeCompare(b.date))};
  }
  const dayStore=d=>{const h=setOf(d.date).store;return Array.isArray(h)?realTimes(h):d.auto||[]};
  function line(){const d=(days||[]).find(x=>x.date===today());return O().make({openLine:{...value(),on:true}},d?{date:d.date,store:dayStore(d)}:null,online)}
  const lineHtml=l=>l.lines.map(p=>`<div>${p.map(t=>t.b?`<b style="font-weight:800">${esc(t.t)}</b>`:esc(t.t)).join('')}</div>`).join('')+`<div style="text-align:right;font-size:12px;margin-top:2px">${esc(l.date)}</div>`;
  function previewHtml(){
    const waiting=(!days&&!daysErr)||(!online&&!late),l=line();
    const box=(t,dark)=>`<div style="background:${dark?'#07b4c5':'#fff'};border:2px solid ${dark?'#07b4c5':'#9ca3af'};color:#131e33;border-radius:10px;padding:10px 12px 7px;font-weight:600;font-size:14px;line-height:1.45">${t}</div>`;
    return(l?box(lineHtml(l),true):box(waiting?'Working it out…':'Nothing. There are no times left to show today.'))
      +(waiting&&l?'<div class="tl-hint">Still working out the online times…</div>':'')
      +(!online&&late?'<div class="tl-hint">The online times couldn’t be loaded here. The website works them out for itself.</div>':'')
      +(daysErr?`<div class="tl-hint" style="color:#b91c1c">${esc(daysErr)}</div>`:'')
      +(draft.on?'':'<div class="tl-hint"><b>It is off</b>, so visitors don’t see it.</div>');
  }
  const pill=(t,on,act)=>`<button type="button" class="tl-pill${on?' on':''}" aria-pressed="${on}" onclick="btbTodayLine.${act}">${t}</button>`;
  const hoursHtml=s=>s.length?esc(O().hours(s)).replace(/ and /g,' and<br>'):'Not shown';
  function rowHtml(d){
    const s=dayStore(d),hand=Array.isArray(setOf(d.date).store),name=d.date===today()?'Today':O().dayName(d.date);
    const who=d.closedDay?'On your Closed days list':d.who?esc(d.who.replace(/, ([^,]*)$/,' and $1'))+' on':'Nobody on the roster';
    const top=`<div class="tl-row"><span style="flex:1;min-width:0"><b>${esc(name)}</b><br><span class="tl-sub">${hand?'Set by you':who}</span></span><b style="text-align:right" id="tlD-${d.date}">${hoursHtml(s)}</b><button type="button" class="tl-pen" aria-label="Change ${esc(name)}" onclick="btbTodayLine.open('${d.date}')"><i class="ti ti-${edit===d.date?'chevron-up':'pencil'}"></i></button></div>`;
    if(edit!==d.date)return top;
    const list=setOf(d.date).store||clone(d.auto||[]),rows=list.length?list:[];
    return top+`<div class="tl-edit">${rows.map((t,i)=>`<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><input type="time" data-no-unsaved class="time-input" style="width:auto;font-size:14px;color:#111827;border-color:#9ca3af" value="${esc(t.open)}" aria-label="Open from" onchange="btbTodayLine.time('${d.date}',${i},'open',this.value)"><span>to</span><input type="time" data-no-unsaved class="time-input" style="width:auto;font-size:14px;color:#111827;border-color:#9ca3af" value="${esc(t.close)}" aria-label="Open until" onchange="btbTodayLine.time('${d.date}',${i},'close',this.value)">${rows.length>1?`<button type="button" class="tl-pen" aria-label="Take this time off" onclick="btbTodayLine.less('${d.date}',${i})"><i class="ti ti-x"></i></button>`:''}</div>`).join('')}
      <div style="display:flex;gap:6px;flex-wrap:wrap">${rows.length<3?pill(rows.length?'Add another time':'Add a time',false,`more('${d.date}')`):''}${rows.length?pill('Not open',false,`shut('${d.date}')`):''}${hand?pill('Back to automatic',false,`auto('${d.date}')`):''}</div></div>`;
  }
  function html(){
    const s=setOf(today()),mode=s.off?'off':typeof s.words==='string'?'own':'auto';
    return `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><span class="tl-h" style="margin:0;font-size:14px">Show it on the website</span><span style="display:flex;gap:6px">${pill('On',draft.on,'on(true)')}${pill('Off',!draft.on,'on(false)')}</span></div>
      <div class="tl-h">What it says now</div><div id="tlPreview" role="status">${previewHtml()}</div>
      <div class="tl-h" style="margin-top:16px">Words for every day</div>
      <textarea data-no-unsaved class="form-input" rows="2" aria-label="Words about booking online" style="width:100%;resize:vertical;margin-bottom:7px;color:#111827" oninput="btbTodayLine.words('online',this.value)">${esc(draft.words.online)}</textarea>
      <textarea data-no-unsaved class="form-input" rows="2" aria-label="Words about the store" style="width:100%;resize:vertical;color:#111827" oninput="btbTodayLine.words('store',this.value)">${esc(draft.words.store)}</textarea>
      <div class="tl-hint">Change any words. These fill themselves in each day: <b>{first}</b> and <b>{last}</b> from the booking page, <b>{store hours}</b> from the roster. A line without its times that day is left off. An empty box leaves that line off every day.</div>
      <div class="tl-h" style="margin-top:16px">Just for today (${esc(O().dayName(today()))})</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">${pill('Automatic',mode==='auto',"mode('auto')")}${pill('My own words',mode==='own',"mode('own')")}${pill('Say nothing',mode==='off',"mode('off')")}</div>
      ${mode==='own'?`<textarea data-no-unsaved id="tlOwn" class="form-input" rows="3" maxlength="300" aria-label="Your own words for today" style="width:100%;resize:vertical;margin-top:8px;color:#111827" oninput="btbTodayLine.own(this.value)">${esc(s.words)}</textarea>`:''}
      <div class="tl-hint">Your own words show today only. Tomorrow it goes back to automatic.</div>
      <div class="tl-h" style="margin-top:16px">Store hours, worked out from the roster</div>
      <div class="tl-list">${days?days.map(rowHtml).join(''):`<div class="tl-row">${daysErr?'Not loaded':'Working them out…'}</div>`}</div>
      <div class="tl-hint">Open while someone on shift isn’t running a game. It closes 15 minutes before a game and opens 15 minutes after, and a stretch under an hour isn’t shown. Untick “Store open when no games are on” on a shift to leave that shift out. Tap the pencil to set a day yourself.</div>`;
  }
  let isOpen=true;
  function render(){
    const el=$('todayLineBox');if(!el||!draft)return;
    el.innerHTML=`<style>.tl-h{font-size:13px;font-weight:700;color:#111827;margin-bottom:5px}.tl-hint{font-size:13px;color:#374151;margin-top:6px;line-height:1.45}.tl-pill{min-height:40px;padding:0 12px;border-radius:9px;font-weight:700;font-size:13px;font-family:inherit;border:2px solid #9ca3af;background:#fff;color:#1a1035;cursor:pointer}.tl-pill.on{background:#07b4c5;border-color:#07b4c5}.tl-list{border:1px solid #9ca3af;border-radius:9px;background:#fff;font-size:14px;color:#111827;overflow:hidden}.tl-row{display:flex;align-items:center;gap:8px;padding:8px 6px 8px 11px;line-height:1.35}.tl-list>.tl-row~.tl-row{border-top:1px solid #d1d5db}.tl-sub{font-size:13px;color:#374151}.tl-pen{width:40px;height:40px;flex:none;border:0;background:none;color:#0e6674;font-size:18px;cursor:pointer}.tl-edit{padding:4px 11px 12px;background:#f0fdff}</style>
      <div style="border:2px solid #9ca3af;border-radius:10px;margin-bottom:12px;overflow:hidden"><button type="button" aria-expanded="${isOpen}" onclick="btbTodayLine.fold()" style="width:100%;display:flex;justify-content:space-between;align-items:center;background:#e0f7fa;border:0;border-bottom:${isOpen?'2px solid #07b4c5':'0'};padding:10px 12px;font-family:inherit;font-weight:700;font-size:14px;color:#111827;cursor:pointer;text-align:left"><span>Today’s line <span style="font-weight:500;color:#374151">(top of the website, ${draft.on?'on':'off'})</span></span><i class="ti ti-chevron-${isOpen?'up':'down'}"></i></button>${isOpen?`<div style="padding:12px">${html()}</div>`:''}</div>`;
  }
  function show(){const p=$('tlPreview');if(p)p.innerHTML=previewHtml()}
  function touched(){const m=$('siteTextMsg');if(m){m.style.color='#b45309';m.textContent='Not saved yet'}}
  async function loadDays(){
    daysErr='';
    try{
      const r=await fetch(`${SB_URL}/rest/v1/rpc/public_store_hours`,{method:'POST',headers:H(),body:JSON.stringify({p_days:7})});
      if(!r.ok)throw new Error(r.status);
      days=await r.json();if(!Array.isArray(days))throw new Error('no list');
    }catch(e){days=null;daysErr='The store hours couldn’t be loaded ('+e.message+'). Close this page and open it again.'}
    if(edit)show();else render();
  }
  function heard(ev){if(!frame||ev.source!==frame.contentWindow||ev.origin!==location.origin||ev.data?.type!=='btb-today-times')return;online=ev.data;show()}
  /* called when the Website wording panel opens */
  function start(){
    stop();draft=fresh();days=null;online=null;late=false;edit=null;isOpen=true;render();loadDays();
    window.addEventListener('message',heard);
    frame=document.createElement('iframe');frame.title='Online times';frame.tabIndex=-1;frame.setAttribute('aria-hidden','true');frame.style.cssText='position:absolute;width:400px;height:10px;left:-9999px;border:0;visibility:hidden';
    frame.src='../book/booking_widget.html?embed=1';document.body.appendChild(frame);
    timer=setTimeout(()=>{late=true;show()},15000);
  }
  function stop(){window.removeEventListener('message',heard);clearTimeout(timer);if(frame){frame.remove();frame=null}}
  const go=(f,again)=>(...a)=>{f(...a);touched();if(again===false)show();else render()};
  const times=k=>{const d=(days||[]).find(x=>x.date===k);return clone(setOf(k).store||d?.auto||[])};
  return{start,stop,value,isReady:()=>!!draft,
    text:()=>draft?JSON.stringify(value()):'',put:t=>{const v=JSON.parse(t);draft={on:v.on,words:{online:v.words?.online??O().WORDS.online,store:v.words?.store??O().WORDS.store},days:v.days||[]};edit=null;render()},
    fold:()=>{isOpen=!isOpen;render()},open:k=>{edit=edit===k?null:k;render()},
    on:go(v=>{draft.on=v}),words:go((k,v)=>{draft.words[k]=v},false),own:go(v=>change(today(),{words:v}),false),
    mode:go(m=>{const l=line();change(today(),{off:m==='off'?true:undefined,words:m==='own'?(setOf(today()).words??(l?l.lines.map(p=>p.map(t=>t.t).join('')).join('\n'):'')):undefined})}),
    time:go((k,i,f,v)=>{const l=times(k);l[i][f]=v;change(k,{store:l});const e=$('tlD-'+k);if(e)e.innerHTML=hoursHtml(realTimes(l))},false),
    more:go(k=>{const l=times(k),e=l.length?O().mins(l[l.length-1].close):null,h=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');l.push(e==null||e>21*60?{open:'10:00',close:'14:00'}:{open:h(e+60),close:h(e+120)});change(k,{store:l})}),
    less:go((k,i)=>{const l=times(k);l.splice(i,1);change(k,{store:l})}),shut:go(k=>change(k,{store:[]})),auto:go(k=>change(k,{store:undefined}))};
})();
