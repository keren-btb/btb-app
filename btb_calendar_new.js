// btb_calendar_new.js v1.2.4 (3 Jan 2027): opens quicker: its styles come from the address btb_app.html asked for early (btbLookCss).
// v1.2.3 (1 Jan 2027, Keren): 'Mark as not set up' reopens the set-up that made the game show as set up.
// v1.2.2 (29 Dec 2026): Cancel booking starts its deposit choice afresh each time (btb_deposits.js).
// v1.2.1 (29 Dec 2026): search finds a client by their second email address too.
// btb_calendar_new.js v1.1.5 (29 Dec 2026, Keren): Rooms today says when a room is really free for another game. A room that
// needs a reset with a game coming up before there's room for another reads 'Free after 12' (that game's end plus its reset),
// counted from opening time when it's before opening, not 'Free after reset'. Nothing removed.
// btb_calendar_new.js v1.1.4 (28 Dec 2026): Quick book lists the moved times for a game whose start times slide to fit (The Cube; btb_slide_times.js).
// btb_calendar_new.js v1.1.3 (27 Dec 2026): the note about customers who may be in twice (btb_duplicates.js) shows at the top of this look too.
// btb_calendar_new.js v1.1.2 (27 Dec 2026): the calendar isn't shown until its styles are in. On a slow connection it showed for a moment as a page of plain boxes.
// v1.1.1 (26 Dec 2026): Email opens the client page's email box (btb_email_box.js) and sends from the app, not the device's mail program.
// v1.1.0 (26 Dec 2026): smaller all over, after Keren saw it on her phone, with Small, Medium or Big in My view; the green $ says
// how a booking was paid ("Paid by voucher"); a week across two months shows both names.
// v1.0.0 (26 Dec 2026): the new calendar look, on the real bookings.
// Keren built this look as a mockup on 26 Dec 2026 (looks D to G mixed) and asked for it live: "I want to make this page live
// so that I can work it on real data. I presume we can come back to the look I have now if needed".
//
// HOW IT FITS IN
// - The old calendar in btb_app.html is not changed. This file draws a second screen on top of it, from the same bookings,
//   and every save goes through the same functions the old calendar uses (toggleGM, saveNote, confirmReschedule and so on).
// - Each person switches for themselves on each device: "New look" on the old calendar, "Old look" in the profile menu here.
//   Saved as localStorage btb_look = 'new' or 'old'. Nobody is moved over by themselves: with nothing saved it's the old look.
// - To turn the new look off for everyone: take the btb_calendar_new.js line out of btb_app.html.
// - It lives in its own box (a shadow root), so its styles (btb_calendar_new.css) can't touch the old look or other pages.
//   The New booking, Package and Meeting forms, the timer strip and the past-customer bar are the old ones, borrowed while
//   the new look is open (slot="form", "timer" and "past") and put back when you leave.
// - My view, the chosen buttons and which new bookings you've seen are kept per login on the device.
(function(){
if(window.__btbNew)return;window.__btbNew=true;
const VERSION='1.2.4',LOOK='btb_look';
let root=null,host=null,live=false;
const $=i=>root.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
/* ---- icons ---- */
const P={
 help:'<path d="M9 9a3 3 0 1 1 4.4 2.6c-.9.5-1.4 1.1-1.4 2.1v.5M12 18v.4"/>',
 find:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
 left:'<path d="M15 18l-6-6 6-6"/>',right:'<path d="M9 18l6-6-6-6"/>',down:'<path d="M6 9l6 6 6-6"/>',up:'<path d="M6 15l6-6 6 6"/>',
 dots:'<circle cx="12" cy="5" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="19" r="1.6" fill="currentColor"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>',plus:'<path d="M12 5v14M5 12h14"/>',play:'<path d="M7 4l13 8-13 8z" fill="currentColor"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
 bell:'<path d="M4 17h16M6 17a6 6 0 0 1 12 0M12 9V7M3 20h18"/>',
 card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
 tick:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 12l3 3 5-6"/>',ok:'<path d="M5 12l5 5 9-11"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 pen:'<path d="M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3"/>',
 pad:'<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10.5v4M5 12.5h4M16 11.5v.1M18.5 14v.1"/>',
 phone:'<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
 bill:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5"/>',msg:'<path d="M4 5h16v11H10l-5 4v-4H4z"/>',
 heart:'<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1.5A4 4 0 0 1 20 9c0 6-8 11-8 11z"/>',
 cake:'<path d="M4 20v-7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7M2.5 20.5h19M4 15.5c1.3 1.4 2.7 1.4 4 0s2.7-1.4 4 0 2.7 1.4 4 0 2.7-1.4 4 0M12 11V7.5"/><path d="M12 2.300c1.3 1.5 1.3 2.7 0 3.3-1.3-.6-1.3-1.8 0-3.300z" fill="currentColor" stroke-width="1"/>',
 rings:'<circle cx="8.3" cy="15" r="5.5"/><circle cx="15.7" cy="15" r="5.5"/><path d="M6 5.500L7.2 3.500h2.200l1.2 2-2.3 2.800z" fill="currentColor" stroke-width="1.2"/>',
 house:'<path d="M3 11.500L12 4l9 7.500M5.5 10v10h13V10"/><path d="M12 17.500c-2-1.3-2.6-2.2-2.6-3a1.4 1.4 0 0 1 2.6-.7 1.4 1.4 0 0 1 2.6.7c0 .8-.6 1.7-2.6 3z" fill="currentColor" stroke-width="1"/>',
 grad:'<path d="M2 9l10-5 10 5-10 5zM6 11.500V16c2 2.3 10 2.3 12 0v-4.500M21.5 9.500V15"/>',
 brief:'<rect x="3" y="7.5" width="18" height="12.5" rx="2"/><path d="M8.5 7.500V4.500h7v3M3 13h18M12 12v2.5"/>',
 party:'<path d="M3 21l5-13 8 8zM14 7c0-2 1-3.5 3-3.500M17 11c1.5-1 3-1 4 0M19.5 6.500v.1M12 3.500v.1M20.5 16v.1"/>',
 star:'<path d="M12 3.500l2.6 5.5 6 .8-4.4 4.2 1.1 6L12 17l-5.3 3 1.1-6-4.4-4.2 6-.8z"/>',
 lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7.500a4 4 0 0 1 8 0V11"/>',
 aup:'<path d="M12 20V4.5M5 11l7-7 7 7"/>',adown:'<path d="M12 4v15.5M5 13l7 7 7-7"/>',
 undo:'<path d="M4 4v5h5"/><path d="M4.6 9A8.5 8.5 0 1 1 3.6 13.5"/>',undone:'<path d="M4 4v5h5"/><path d="M4.6 9A8.5 8.5 0 1 1 3.6 13.5"/><path d="M8.6 12.8l2.6 2.6 4.4-5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',swap:'<path d="M4 8h15l-4-4M20 16H5l4 4"/>',
 people:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M19 8v6M16 11h6"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 box:'<path d="M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9"/>',gift:'<path d="M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9S7 9 7 6s4-2 5 3c1-5 5-6 5-3s-5 3-5 3z"/>',
 list:'<path d="M9 6h11M9 12h11M9 18h11M4.5 6v.1M4.5 12v.1M4.5 18v.1"/>',fresh:'<path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
 chart:'<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/>',cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 plug:'<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>',web:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>',
 moon:'<path d="M20 14A8.5 8.5 0 0 1 10 4a8.5 8.5 0 1 0 10 10z"/>',exit:'<path d="M14 4H5v16h9M10 12h11M17 8l4 4-4 4"/>'
};
const ic=(n,s=20)=>`<svg class="i" style="--w:${s}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

/* ---- time and dates: today and now come from the clock in New Zealand ---- */
let NOW=0,TODAY=nzToday();
const DN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
const dt=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const add=(k,n)=>{const d=dt(k);d.setDate(d.getDate()+n);return key(d)};
const long=k=>{const d=dt(k);return`${DN[d.getDay()]} ${d.getDate()} ${MN[d.getMonth()]}`};
const ord=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
const short=k=>{const d=dt(k);return`${DN[d.getDay()].slice(0,3)} ${ord(d.getDate())}`};
const mon=k=>add(k,-((dt(k).getDay()+6)%7));
const hm=m=>`${(Math.floor(m/60)+11)%12+1}:${String(m%60).padStart(2,'0')}`, ap=m=>m<720?'AM':'PM', t12=m=>hm(m)+' '+ap(m), tm=m=>hm(m).replace(':00','')+ap(m).toLowerCase();
const money=n=>{n=Math.round(n*100)/100;return'$'+(Number.isInteger(n)?n:n.toFixed(2))};
const mins=t=>{const[h,m]=String(t||'0:0').split(':').map(Number);return(h||0)*60+(m||0)};

/* ---- who is signed in, and what their login can open (same rules as the old menu and the tab bar) ---- */
const uid=()=>currentUser?.staffId||currentUser?.id;
const own=()=>currentUser?.role==='gamemaster_own';
const mgr=()=>['admin','manager'].includes(currentUser?.role);
const admin=()=>currentUser?.role==='admin';
const tab=t=>admin()||(currentUser?.allowedTabs||[]).includes(t);
const myName=()=>String(currentUser?.name||'').trim().split(/\s+/)[0]||'there';

/* ---- rooms: every active game that has a room or goes out. The cafe and casual VR rides get no box (Keren, 26 Dec 2026) ---- */
const SN={'Saving Christmas':'Christmas','Gregg in the Box':'Gregg','Mini Escape Room':'Mini','The Cube':'Cube','Pirate Chest':'Pirate',"Pirate's Cove":'Pirate','Spies Are Us':'Spies','Sandfly Saloon':'Saloon','Mystery Travellers':'Mystery T'};
const ORD=['Saving Christmas','Gregg in the Box','Sherlock','VR Hour','Mini Escape Room','Overload','The Cube','Pirate Chest',"Pirate's Cove",'Spies Are Us','Sandfly Saloon','Mystery Travellers','VR Trailer'];
const KIND={'Saving Christmas':'whole','Sherlock':'whole','Spies Are Us':'whole','Sandfly Saloon':'whole','Gregg in the Box':'box','The Cube':'box','Pirate Chest':'box',"Pirate's Cove":'box','Mini Escape Room':'mini','VR Hour':'on','Overload':'box off','Mystery Travellers':'box off','VR Trailer':'off'};
const sname=n=>SN[n]||n||'Game';
const isRoom=g=>g.active!==false&&(g.category==='escape'||g.category==='vr'&&(g.bookable!==false||g.hireable===true));
const kindOf=g=>KIND[g.name]||(/\bmini\b/i.test(g.name)?'mini':g.category==='vr'?(g.hireable?'off':'on'):g.hireable?'box off':'whole');
const asRoom=g=>({id:g.id,name:g.name,sn:sname(g.name),len:g.duration||60,buf:g.bufferMinutes??30,type:kindOf(g),so:g.sortOrder??0});
let ROOMS=[];
const R=id=>ROOMS.find(r=>r.id===id)||(g=>g?asRoom(g):{id,name:'Game',sn:'Game',len:60,buf:30,type:''})(games.find(g=>g.id===id));
const staffName=id=>{const p=staff.find(x=>x.id===id);if(!p)return'?';const[f,...z]=String(p.name||'?').trim().split(/\s+/);return z.length&&staff.some(x=>x.id!==id&&String(x.name||'').trim().split(/\s+/)[0]===f)?f+' '+z.at(-1)[0]:f};

/* ---- the real bookings, turned into tickets ---- */
let IDX=null,DL={},FD={},DR={};
function flush(){
  TODAY=nzToday();const n=nzNow();NOW=n.getHours()*60+n.getMinutes();IDX=null;DL={};FD={};DR={};
  const o=r=>{const i=ORD.indexOf(r.name);return i<0?100+r.so:i};ROOMS=games.filter(isRoom).map(asRoom).sort((a,b)=>o(a)-o(b));
}
function idx(){if(!IDX){IDX=new Map();for(const b of bookings){if(b.isEnquiry||b.status==='cancelled'||own()&&!(b.gms||[]).includes(uid()))continue;const k=ymd(b.year,b.month,b.date);if(!IDX.has(k))IDX.set(k,[]);IDX.get(k).push(b)}}return IDX}
const dayList=k=>DL[k]||(DL[k]=makeDay(k));
function makeDay(k){
  const raw=[...(idx().get(k)||[])].sort((a,b)=>(a.time||'').localeCompare(b.time||'')),out=[],H={},P={},n={},[y,m,d]=k.split('-').map(Number);
  raw.forEach(b=>{if(b.groupId&&b.playLocation!=='hire')n[b.groupId]=(n[b.groupId]||0)+1});
  raw.forEach(b=>{if(b.playLocation==='hire'){const g=b.groupId||b.id;(H[g]||(H[g]=[])).push(b)}else if(n[b.groupId]>1)(P[b.groupId]||(P[b.groupId]=[])).push(b);else out.push(conv(b))});
  for(const g in H)out.push(hireOf(g,H[g]));
  for(const g in P)out.push(pkgOf(g,P[g]));
  meetingsOn(d,m,y).filter(x=>!own()||(x.attendee_staff_ids||[]).includes(uid())).forEach(x=>out.push(meetOf(x)));
  groupReqsOn(d,m,y).forEach(g=>out.push(greqOf(g)));
  return out.sort((a,b)=>a.t-b.t);
}
const EXL=()=>typeof WALKIN_EXP_LEVELS!=='undefined'?WALKIN_EXP_LEVELS:[];
const occT=b=>b.occasion?b.occasion+(b.name_of_special_person?', for '+b.name_of_special_person+(b.age_of_special_person?` (turning ${b.age_of_special_person})`:''):''):'';
/* money: the same sums as the old card. An invoice that has been sent is paid there, so nothing is owing at the door for it */
function moneyOf(ms){
  let paid=0,left=0,total=0;ms.forEach(m=>{const p=getPaymentStatus(m);if(!p)return;paid+=p.paid;left+=p.owing;total+=p.owing>0?p.owing+p.paid:m.total_amount!=null&&m.total_amount!==''?+m.total_amount:p.paid});
  const inv=left>0.004?invOf(ms):null;
  const parts=partsOf(ms),v=parts.filter(p=>p.m==='voucher'&&p.k==='pay').reduce((a,p)=>a+p.a,0),pl=ms.some(m=>listOf(m.payments).some(p=>p.method==='voucher'))?0:v; // a voucher was taken off the saved total, so it's added back here
  return{total:total+pl,paid:paid+pl,left,owe:inv?inv.door:left,inv,parts,pays:parts.map(partW).join(', ')};
}
function invOf(ms){
  const L={},on=new Set();ms.forEach(m=>(bookingInvoices[m.id]||[]).filter(i=>i.kind!=='deposit').forEach(i=>{L[i.invoice_number]=i;on.add(m.id)}));
  const l=Object.values(L);if(!l.length)return null;let late=false,done=true;
  const t=l.map(i=>{const n=i.invoice_number||'',lf=Math.max(0,(+i.total||0)-(+i.paid_amount||0));if(i.status==='paid'||lf<.005)return`Paid on invoice ${n}`;done=false;const o=!!(i.due_date&&i.due_date<TODAY);late=late||o;
    return(o?`Invoice ${n} overdue, was due ${fmtDueDay(i.due_date)}`:`Invoiced ${n}${i.due_date?', due '+fmtDueDay(i.due_date):''}`)+((+i.paid_amount||0)>0?`, ${money(lf)} still to pay on it`:'')});
  return{t:t.join('. '),late,done,door:ms.filter(m=>!on.has(m.id)).reduce((a,m)=>a+(getPaymentStatus(m)?.owing||0),0)};
}
/* what's been paid and how, one entry for each way: deposit or not, method, amount. A voucher is saved as money off the total, so it's read from there */
const PM={cash:'in cash',eftpos:'by Eftpos',stripe:'by Stripe',bank_transfer:'by bank transfer',poli:'by PoLi',voucher:'by voucher',invoice:'by invoice'};
const how=m=>m?PM[m]||'by '+String(m).replace(/_/g,' '):'';
const listOf=l=>{if(typeof l==='string'){try{l=JSON.parse(l)}catch(e){l=[]}}return Array.isArray(l)?l:[]};
function partsOf(ms){
  const M=new Map(),put=(k,m,a)=>{if(!(a>0.004))return;const o=M.get(k+'|'+m)||{k,m,a:0};o.a+=a;M.set(k+'|'+m,o)};
  ms.forEach(m=>{
    if(m.deposit_paid)put('dep',m.deposit_method||'',m.deposit_amount!=null?+m.deposit_amount:+(bookingConfig.depositAmount??35));
    listOf(m.payments).filter(p=>!(p.method==='invoice'&&p.status==='pending')).forEach(p=>put('pay',p.method||'',+p.amount||0));
    listOf(m.addons).filter(a=>+a.amount<0).forEach(a=>put(a.voucher||a.voucherId||/^voucher/i.test(a.label||'')?'pay':/^refund/i.test(a.label||'')?'ref':'off',/^(discount|refund)/i.test(a.label||'')||!(a.voucher||a.voucherId||/^voucher/i.test(a.label||''))?'':'voucher',a.applied!=null?+a.applied:-a.amount));
  });
  return[...M.values()];
}
const partW=p=>`${money(p.a)}${p.k==='dep'?' deposit':p.k==='off'?' money off':p.k==='ref'?' refunded':''}${how(p.m)?' '+how(p.m):''}`;
/* "Paid by voucher" when it was all paid one way, or each part when it wasn't */
function paidW(b){
  const l=(b.parts||[]).filter(p=>p.k==='dep'||p.k==='pay'),m=uniq(l.map(p=>p.m));
  if(!l.length)return b.total>0||!(b.parts||[]).length?'Paid':'Nothing to pay';
  return m.length===1&&l.every(p=>p.m)?'Paid '+how(m[0]):l.length===1&&l[0].k==='pay'?'Paid':'Paid: '+l.map(partW).join(', ');
}
const partPaid=b=>(b.parts||[]).filter(p=>p.k==='dep'||p.k==='pay').map(p=>`<span class="chip ok">${esc(p.k==='dep'?money(p.a)+' deposit paid'+(how(p.m)?' '+how(p.m):''):money(p.a)+' paid'+(how(p.m)?' '+how(p.m):''))}</span>`).join('');
function conv(b){
  const h=playedBefore[b.id],lock=!!(window.btbPast&&b.customer===btbPast.LABEL),L=EXL(),ex=L.map((l,i)=>String(b.experience||'').includes(l[1])||String(b.experience||'')===l[0]?i:-1).filter(i=>i>=0),notes=(b.notes||[]).map(String);
  const kind=b.isRequest?'request':b.isTimeReq?'timereq':b.isWaitlist?'waitlist':'booking';
  return{raw:b,id:b.id,kind,t:mins(b.time),len:bkLen(b),room:b.game_id,sn:sname(b.name),gname:b.name||'Game',cust:lock?'Past customer':(b.customer||'').trim()||'No name',lock,ph:b.customerPhone||'',em:b.customerEmail||'',
    pl:b.players_booked||0,sids:b.gms||[],staff:(b.gms||[]).map(staffName),pr:gmPartsOf(b),occ:occT(b),ex,exT:ex.length?'':b.experience||'',cnote:b.customerNote||'',notes,nref:notes.map((_,i)=>[b.id,i]),
    tids:b.tags||[],tags:(b.tags||[]).map(t=>tags.find(x=>x.id===t)?.label).filter(Boolean),...moneyOf([b]),done:b.status==='completed',noshow:!!b.no_show,isnew:isNew(b.id),
    hist:h?.games?.length?h.games.map(g=>[g.game||'A game',g.date?new Date(g.date+'T12:00').toLocaleDateString('en-NZ',{day:'numeric',month:'short',year:'numeric'}):'',g.time_taken,g.clues,g.notes||'']):null,times:h?.times||0,grp:h?.client_notes||''};
}
const uniq=l=>[...new Set(l.filter(x=>x!=null&&String(x).trim()!==''))];
const best=(gs,f)=>uniq(gs.map(f)).join(' / ');
function pkgOf(g,ms){
  const gs=ms.map(conv),a=gs[0],shared=a.tids.filter(t=>gs.every(x=>x.tids.includes(t))),at={},h=gs.find(x=>x.hist||x.grp)||a;
  gs.forEach(x=>{x.pid='pkg-'+g;x.tags=x.tids.filter(t=>!shared.includes(t)).map(t=>tags.find(z=>z.id===t)?.label).filter(Boolean);at[x.t]=(at[x.t]||0)+x.pl});
  return{...a,pr:null,raw:ms[0],ms,id:'pkg-'+g,kind:'package',games:gs,pl:Math.max(...Object.values(at)),staff:uniq(gs.flatMap(x=>x.staff)),sids:uniq(gs.flatMap(x=>x.sids)),occ:best(gs,x=>x.occ),ex:uniq(gs.flatMap(x=>x.ex)).sort(),exT:best(gs,x=>x.exT),
    cnote:best(gs,x=>x.cnote),notes:[],nref:[],tids:shared,tags:shared.map(t=>tags.find(z=>z.id===t)?.label).filter(Boolean),...moneyOf(ms),done:false,noshow:false,isnew:gs.some(x=>x.isnew),hist:h.hist,times:h.times,grp:h.grp};
}
function hireOf(g,ms){
  const a=conv(ms[0]),m=ms[0],w=gameWindow(m.game_id,m.time||'00:00',{dropoff:m.dropoffTime,pickup:m.pickupTime}),tm1=t=>t?' at '+tm(mins(t)):'';
  const cs=ms.map(conv),nx=[],nr=[];cs.forEach(c=>c.notes.forEach((n,i)=>{if(!nx.includes(n)){nx.push(n);nr.push([c.id,i])}}));
  const ex=ms.flatMap(x=>x.hireExtras||[]),fee=ms.reduce((s,x)=>s+(x.gmFee||0),0),tr=ms.reduce((s,x)=>s+(x.travelFee||0),0),own1=x=>(parseFloat(x.total_amount)||0)+partsOf([x]).filter(p=>p.m==='voucher').reduce((q,p)=>q+p.a,0)-(x.gmFee||0)-(x.travelFee||0)-(x.hireExtras||[]).reduce((q,e)=>q+(+e.amount||0),0);
  return{...a,ms,id:'hire-'+g,kind:'hire',t:w[0],len:Math.max(30,w[1]-w[0]-R(m.game_id).buf),game:ms.map(x=>sname(x.name)).join(' + '),tbc:!!m.timeTbc,out:mins(m.time),selfrun:m.gmAttends===false,
    staff:uniq(cs.flatMap(c=>c.staff)),sids:uniq(cs.flatMap(c=>c.sids)),notes:nx,nref:nr,venue:m.venueAddress,vph:m.venuePhone,
    drop:m.dropoffMethod==='we_drop_off'?'Drop off'+tm1(m.dropoffTime):m.dropoffMethod?'They collect'+tm1(m.dropoffTime):'',pick:m.pickupMethod==='we_pick_up'?'Pick up'+tm1(m.pickupTime):m.pickupMethod?'They return it'+tm1(m.pickupTime):'',
    lines:[...ms.map(x=>[x.name,own1(x)]),fee&&['Game master fee',fee],tr&&['Travel',tr],...ex.map(x=>[x.label||'Extra',+x.amount||0])].filter(Boolean),...moneyOf(ms),isnew:cs.some(c=>c.isnew)};
}
const plain={staff:[],sids:[],notes:[],nref:[],tags:[],tids:[],ex:[],occ:'',cnote:'',pl:0,ph:'',em:'',total:0,paid:0,owe:0,left:0,inv:null};
const meetOf=m=>({...plain,m,id:'meet-'+m.id,kind:'meet',t:mins(m.start_time),len:Math.max(5,mins(m.end_time)-mins(m.start_time)),cust:m.title||'Meeting',sn:'Meeting',gname:'Meeting',sids:m.attendee_staff_ids||[],staff:(m.attendee_staff_ids||[]).map(staffName).filter(x=>x!=='?'),
  where:m.area_id?(taskAreas.find(a=>a.id===m.area_id)?.name||''):(m.location_text||'')});
const greqOf=g=>({...plain,g,id:'greq-'+g.gid,kind:'greq',t:mins(g.time),len:60,cust:g.customer||'Customer',sn:'Group request',gname:'Group request',ph:g.phone,em:g.email,pl:g.players,occ:g.occasion+(g.special?', for '+g.special:'')});
const flat=k=>FD[k]||(FD[k]=dayList(k).flatMap(b=>b.kind==='package'?b.games.map(x=>({...x,cust:b.cust})):b.kind==='hire'?b.ms.map(m=>({...b,room:m.game_id,gname:m.name})):b.kind==='meet'||b.kind==='greq'?[]:[b]));
const isReal=b=>['booking','package','hire'].includes(b.kind);
const count=k=>dayList(k).filter(isReal).length;

/* ---- months load as you get to them ---- */
const loaded=new Set(),busyM={};
const have=k=>loaded.has(k.slice(0,7));
function ensure(k,wait){ // wait: the games, when they're still on their way
  const m=k.slice(0,7);if(loaded.has(m))return Promise.resolve();if(busyM[m])return busyM[m];const[y,mo]=m.split('-').map(Number);
  return busyM[m]=loadBookings(mo,y,wait).then(()=>{loaded.add(m)}).catch(e=>console.error('New look, month load:',e)).finally(()=>{delete busyM[m];redraw()});
}
// v1.2.4: when the week on screen runs into another month, that month is asked for with the first one, not after it
function early(wait){if(look()!=='new'||isFrontDeskLogin())return;const k=ymd(viewYear,viewMonth,selectedDate);[mon(k),add(mon(k),6)].forEach(x=>{if(x.slice(0,7)!==k.slice(0,7))ensure(x,wait)})}
/* closed days: Settings > Closed days, and weekdays with no opening hours unless an owner has free time that day (same rule as the booking page) */
let FREE=null;
async function loadFree(){
  try{const g=p=>fetch(`${SB_URL}/rest/v1/${p}`,{headers:H()}).then(r=>r.ok?r.json():Promise.reject(new Error(String(r.status))));
    const[t,o,w]=await Promise.all([g('public_staff_free_times?select=staff_id,scope,day_of_week,free_date,start_time,end_time'),g('public_staff_free_day_overrides?select=staff_id,free_date'),g('public_staff_owners?select=staff_id')]);
    const own=new Set(w.map(x=>x.staff_id));FREE={t:t.filter(x=>own.has(x.staff_id)),o:o.filter(x=>own.has(x.staff_id)),own:[...own]};redraw()}catch(e){console.warn('New look, owners\' free time:',e.message)}
}
const shutDate=k=>(bookingConfig.closedDates||[]).some(c=>String(typeof c==='string'?c:c?.date||'').slice(0,10)===k);
const dowOpen=w=>!!(bookingConfig.openingHours||[]).find(o=>+o.day===w)?.open;
const dowSlots=(w,id)=>{const c=(bookingConfig.slotTimes||{})[w]||{};return Array.isArray(c)?c:c[id]||c.default||[]};
const closedW=k=>{const w=dt(k).getDay();return!dowOpen(w)&&!dowSlots(w).length};
function freeW(k){if(!FREE)return[];const w=dt(k).getDay()||7;return FREE.own.flatMap(s=>(FREE.o.some(o=>o.staff_id===s&&o.free_date===k)?FREE.t.filter(r=>r.scope==='date'&&r.staff_id===s&&r.free_date===k):FREE.t.filter(r=>r.scope==='usual'&&r.staff_id===s&&r.day_of_week===w)).map(r=>[mins(r.start_time),mins(r.end_time)]))}
function slots(k,id){ // the usual start times that day, in minutes
  if(shutDate(k))return[];const w=dt(k).getDay(),fit=l=>slideTo(k,id,l);if(!closedW(k))return fit(dowSlots(w,id)).map(mins).sort((a,b)=>a-b);
  const f=freeW(k);if(!f.length)return[];const b=(w===0||w===6?[6,5,4,3,2]:[w+1,w-1,w+2,w-2,w+3,6]).find(x=>x>=0&&x<7&&dowOpen(x)&&dowSlots(x).length);
  const len=id?R(id).len:60;return b==null?[]:fit(dowSlots(b,id)).map(mins).filter(t=>f.some(([s,e])=>s<=t&&t+len<=e)).sort((a,b)=>a-b);
}
/* a game whose times slide to fit (The Cube): its times that day, moved beside its other bookings, the same as the booking page lists */
const MV={}; // day + game + moved time: the usual time it came from
function slideTo(k,id,l){
  const g=id&&window.btbSlide&&games.find(x=>x.id===id);if(!g||!btbSlide.on(bookingConfig,g))return l;
  return btbSlide.fit(g,l,(idx().get(k)||[]).filter(b=>b.game_id===id&&['confirmed','completed','requested'].includes(b.status))).map(x=>{if(x.moved)MV[k+id+mins(x.t)]=mins(x.from);else delete MV[k+id+mins(x.t)];return x.t});
}
const isShut=k=>shutDate(k)||closedW(k)&&!slots(k).length;

/* ---- reset, set up and shut down: read from the same rules as the old card, so both looks always agree ---- */
const chip=h=>{if(!h)return null;const d=document.createElement('div');d.innerHTML=h;const e=d.firstElementChild;return{ok:/✓/.test(e.textContent),press:()=>e.click()}};
const once=(b,k,f)=>b[k]!==undefined?b[k]:(b[k]=b.kind==='booking'?chip(f(b.raw)):null);
const rc=b=>once(b,'_r',resetChipHtml),uc=b=>once(b,'_u',setupChipHtml),dc=b=>once(b,'_d',shutdownBtnHtml);
const backNote=id=>String((resetInfo.sentBackByGame||{})[id]?.note||'').replace(/^Sent back by [^:]*: /,'');
function roomReset(id){ // null: no reset checklist, or nothing to reset
  if(id in DR)return DR[id];let c=null;
  if(resetInfo.templateByGame[id]){
    const sb=(resetInfo.sentBackByGame||{})[id],l=flat(TODAY).filter(b=>b.room===id&&b.kind==='booking').sort((a,b)=>a.t-b.t),over=l.filter(b=>gameOverBk(b.raw)).at(-1),on=l.some(b=>b.t<=NOW&&!gameOverBk(b.raw));
    if(on)c=null;else if(over)c=chip(resetAfterChipHtml(over.raw));
    else if(sb)c={ok:false,press:()=>window.open('task_hub.html?run='+sb.id,'_blank')};
    else{const[y,m,d]=TODAY.split('-').map(Number);c=chip(resetChipHtml({id:'now',game_id:id,year:y,month:m,date:d,time:hhmm(Math.min(NOW+1,1439)),duration:60,playLocation:'in_house',status:'confirmed'}))}
  }
  return DR[id]=c;
}
const dirtyR=id=>{const c=roomReset(id);return!!c&&!c.ok};
const resetToday=id=>((resetInfo.doneByGame||{})[id]||[]).some(r=>nzKeyOf(r.completed_at).slice(0,10)===TODAY);

/* ---- something new: requests waiting for an answer, and bookings customers made that this person hasn't looked at yet ---- */
let NW=[],seen={since:'',ids:[]};
const seenK=()=>'btb_nc_seen_'+currentUser?.id;
const isNew=id=>NW.some(n=>!n.q&&n.ids.includes(id));
function loadSeen(){try{seen=JSON.parse(localStorage.getItem(seenK())||'null')||seen}catch(e){}if(!seen.since){seen={since:new Date().toISOString(),ids:[]};saveSeen()}const m=new Date(Date.now()-14*864e5).toISOString();if(seen.since<m)seen.since=m}
const saveSeen=()=>{try{localStorage.setItem(seenK(),JSON.stringify(seen))}catch(e){}};
async function poll(){
  if(!currentUser)return;
  try{
    const q=`game_bookings?booking_date=gte.${nzToday()}&status=in.(confirmed,waitlist,requested,time_request,group_request)&or=(status.in.(requested,time_request,group_request),created_at.gt.${encodeURIComponent(seen.since.replace('Z',''))})&select=id,booking_date,slot_time,status,source,created_by_staff,group_booking_id,assigned_staff_ids&order=booking_date,slot_time&limit=300`;
    const r=await fetch(`${SB_URL}/rest/v1/${q}`,{headers:H()});if(!r.ok)return;let l=await r.json();if(!Array.isArray(l))return;
    if(own())l=l.filter(x=>x.status!=='group_request'&&parseList(x.assigned_staff_ids).includes(uid()));
    const m=new Map();l.forEach(x=>{const q=['requested','time_request','group_request'].includes(x.status);if(!q&&(x.created_by_staff||['walkin','staff'].includes(x.source)||seen.ids.includes(x.id)))return;
      const id=x.status==='group_request'?'greq-'+(x.group_booking_id||x.id):x.id,o=m.get(id)||{k:x.booking_date,id,t:mins(x.slot_time),q,ids:[]};o.ids.push(x.id);m.set(id,o)});
    seen.ids=seen.ids.filter(i=>l.some(x=>x.id===i));
    const was=NW.map(n=>n.id).join(),nw=[...m.values()];NW=nw;
    // a new booking in a month that's already on the screen: fetch that month again, so its ticket shows
    const miss=new Set(nw.filter(n=>have(n.k)&&(n.id.startsWith('greq-')?!groupRequests.some(g=>'greq-'+g.gid===n.id):!bookings.some(b=>b.id===n.id))).map(n=>n.k.slice(0,7)));
    for(const x of miss){loaded.delete(x);await ensure(x+'-01')}
    if(live&&was!==nw.map(n=>n.id).join()){redraw();const f=nw.filter(n=>!was.includes(n.id));if(f.length&&was!==''||f.length===1)$('live').textContent=f[0].q?'New request':'New booking'}
  }catch(e){console.warn('New look, new bookings check:',e.message)}
}
const news=()=>NW;
function sawIt(b){const ids=[b.id,...(b.ms||[]).map(m=>m.id)];NW=NW.filter(n=>n.q||!n.ids.some(i=>ids.includes(i)));ids.forEach(i=>{if(!seen.ids.includes(i))seen.ids.push(i)});saveSeen()}
const NB=()=>{const n=news().length;return n?`<span class="nb">${n}</span>`:''};
const ND='<span class="nd"></span>';
const calLab=()=>{const n=news(),q=n.filter(x=>x.q).length,c=n.length-q;return'Calendar'+(n.length?`. ${[c&&`${c} new booking${c>1?'s':''}`,q&&`${q} request${q>1?'s':''} waiting`].filter(Boolean).join(' and ')}. Press to go there`:'')};
const cmsgs=()=>{const e=document.getElementById('clientsBadge');return e&&e.style.display!=='none'?e.textContent.trim():''}; // customer messages waiting, counted by the old page
function mark(){
  const D=new Set(news().map(x=>x.k)),c=$('nav').firstElementChild;c.setAttribute('aria-label',calLab());c.querySelector('.nb')?.remove();c.querySelector('em').insertAdjacentHTML('beforeend',NB());
  qa('.day[data-v]').forEach(e=>{const h=D.has(e.dataset.v),o=e.querySelector('.nd');e.setAttribute('aria-label',e.getAttribute('aria-label').replace(', something new','')+(h?', something new':''));if(h&&!o)e.insertAdjacentHTML('beforeend',ND);else if(!h)o?.remove()});
  const n=cmsgs();qa('.nb.cl').forEach(e=>e.remove());if(n){const e=root.querySelector('#nav [data-v=clients] em')||root.querySelector('#nav [data-a=nav] em');e?.insertAdjacentHTML('beforeend',`<span class="nb cl" title="Customer messages waiting">${esc(n)}</span>`)}
}
const qa=s=>[...root.querySelectorAll(s)];
async function jump(k,id){
  if(k!==S.day)leave();Object.assign(S,{menu:false,mode:'cal'});setDay(k);await ensure(k);flush();
  const has=b=>b.id===id||b.raw?.id===id||(b.ms||[]).some(m=>m.id===id),b=dayList(k).find(has);if(b){if(!root.querySelector(`[data-t="${b.id}"]`))S.pastOpen=true;if(past(b))S.open[b.id]=true}
  draw();const e=b&&root.querySelector(`[data-t="${b.id}"]`);if(!e)return;
  e.scrollIntoView({block:e.offsetHeight>$('scroll').clientHeight*.8?'start':'center'});e.classList.add('hit');setTimeout(()=>e.classList.remove('hit'),1800);
}
const leave=()=>{S.kept={}};
let io;function watch(){io?.disconnect();io=new IntersectionObserver(l=>l.forEach(x=>{const e=x.target;clearTimeout(e._t);if(x.isIntersecting)e._t=setTimeout(()=>{if(!e.isConnected||sheet)return;const{b}=find(e.dataset.t);if(b?.isnew){sawIt(b);mark()}},1200)}),{root:$('scroll'),threshold:.6});qa('[data-new]').forEach(e=>io.observe(e))}

/* ---- state ---- */
const fresh=()=>({kept:{},uw:'',bar:BAR0(),mode:'cal',rc:false,sf:'all',span:14,v:{...VIEWS.full},show:{},went:[],pastOpen:false,time:null,day:TODAY,view:TODAY,open:{},pg:'',month:false,filter:'next',menu:false,size:'m'});
/* my view: what each person chooses to see. It only hides; everything stays one tap away */
const VIEWS={full:{pills:1,line2:1,tiles:6,staff:1,cust:1,tags:1,who:1,ok:1,words:1,past:1},compact:{pills:0,line2:0,tiles:6,staff:0,cust:0,tags:0,who:1,ok:1,words:0,past:0}};
const VL=[['pills','Top buttons','When hidden, they move into More.'],['line2','Finishing times on rooms','Like "Ends 3:15pm". The game times always show.'],['staff','Staff comments','When hidden, a yellow mark shows there is one.'],['cust','Customer notes','When hidden, a white mark shows there is one.'],['tags','Tags','Like Birthday or Corporate.'],['who','Occasion and experience','Like a cake for a birthday, and a padlock that fills up with experience.'],['words','Money, reset and set up in words','When off, small icons. Green is done, red or orange still needs doing.'],['ok','Paid and done marks','The green ones. When hidden, no mark means all is well.'],['past','Finished games',"Today's finished games, one line each."]];
/* each person's own buttons: 3 at the top, 3 at the bottom between Calendar and More, the rest in More. Name, icon, short name for the bottom, can this login open it, where it goes */
const go1=u=>()=>{location.href=u},tab1=u=>()=>{window.open(u,'_blank')};
const BT={pos:['POS','card',,()=>tab('pos')||mgr(),go1('pos.html')],waiver:['Waiver','tick',,()=>tab('waiver'),tab1('../book/waiver.html')],control:['Control Room','pad','Control',()=>tab('control_room')||mgr(),go1('control_room.html')],desk:['Front desk','bell',,()=>mgr()||currentUser?.role==='gamemaster'||tab('front_desk'),go1('front_desk.html')],
 new:['New','plus',,()=>true,()=>open('new')],tasks:['Task Hub','tick','Tasks',()=>tab('task_hub')||mgr(),go1('task_hub.html')],clients:['Clients','user',,()=>tab('leads')||mgr(),go1('clients.html')],staff:['Staff Portal','people','Staff',()=>tab('staff_portal')||mgr(),go1('staff_portal.html')],reports:['Reports','chart',,()=>tab('reports')||mgr(),go1('reports.html')],
 invoices:['Invoices','bill',,mgr,go1('invoices.html')],receipts:['Receipts','cam',,mgr,go1('receipt_capture.html')],plugs:['Plugs and cameras','plug','Plugs',mgr,go1('smart_devices.html')],web:['Website','web',,mgr,go1('site_rooms.html')],log:['Activity log','list','Activity',admin,go1('activity_log.html')],settings:['Settings','gear',,()=>(currentUser?.allowedTabs||[]).includes('settings'),()=>settings()],
 help:['Help','help',,()=>window.BTB_HELP_OWNERS_ONLY===false||window.__btbOwner===true,go1('help.html')]};
const can=k=>{try{return!!BT[k][3]()}catch(e){return false}};
const BAR0=()=>({top:['pos','waiver','control'],bot:['desk','new','tasks']}),HOLD=3;
const bTop=()=>S.v.pills?S.bar.top.filter(can):[],bBot=()=>S.bar.bot.filter(can),bMore=()=>Object.keys(BT).filter(k=>can(k)&&!bTop().includes(k)&&!bBot().includes(k));
const bAct=k=>`data-a="page" data-v="${k}"`;
const vmode=()=>Object.keys(VIEWS).find(m=>Object.keys(VIEWS[m]).every(k=>VIEWS[m][k]===S.v[k]));
let S={v:{},bar:{top:[],bot:[]}};
const SK=()=>'btb_nc_view_'+currentUser?.id;
function prefs(){ // Joolz starts on the shorter view with the room boxes closed, as Keren set up on the mockup
  if(/^joolz$/i.test(myName())){S.v={...VIEWS.compact};S.rc=true}
  try{const o=JSON.parse(localStorage.getItem(SK())||'{}');for(const k in S.v)if(k in(o.v||{}))S.v[k]=o.v[k];if('rc'in o)S.rc=!!o.rc;if(o.bar){const s=new Set(),ok=a=>(Array.isArray(a)?a:[]).filter(k=>BT[k]&&!s.has(k)&&s.add(k)).slice(0,HOLD);S.bar={bot:ok(o.bar.bot),top:ok(o.bar.top)}}if(SZ[o.size])S.size=o.size}catch(e){}
}
/* size: each person picks Small, Medium or Big. Phones set to show bigger words made this look a quarter bigger than it was drawn, so that is
   measured and taken off, and the person's own choice here decides instead. The forms from the old page keep the phone's setting. */
const SZ={s:['Small',.9],m:['Medium',1],b:['Big',1.2]};
function phoneText(){const e=document.createElement('span');e.className='probe';e.textContent='MMMMMMMMMM';root.appendChild(e);let k=1;
  try{const c=document.createElement('canvas').getContext('2d');c.font='100px Arial,sans-serif';const w=c.measureText(e.textContent).width,a=w?e.getBoundingClientRect().width/w:1,h=e.offsetHeight/100;k=Math.abs(a-1)>Math.abs(h-1)?a:h}catch(x){}e.remove();return k>1.03&&k<3||k<.97&&k>.5?k:1}
function setSize(){
  if(!root)return;const w=$('app').clientWidth,k=phoneText(),phone=w>372&&w<800; // the narrowest phones already have their own smaller sizes
  const u=(phone?.9:1)*(w<=372?Math.min(1.08,SZ[S.size][1]):SZ[S.size][1]);
  host.style.setProperty('--u',u.toFixed(3));host.style.setProperty('--f',(u/k).toFixed(4));host.style.setProperty('--m',((S.size==='s'?11:12)/k).toFixed(2)+'px');
}
const keep=()=>{try{localStorage.setItem(SK(),JSON.stringify({v:S.v,rc:S.rc,bar:S.bar,size:S.size}))}catch(e){}};
function find(id){for(const k of new Set([S.day,TODAY,...idx().keys()]))for(const b of dayList(k)){if(b.id===id)return{b,k};const x=b.games?.find(y=>y.id===id);if(x)return{b:x,pkg:b,k}}return{}}
function setDay(k){ // the old page's chosen day moves too, because its forms book onto that day
  S.day=S.view=k;const[y,m,d]=k.split('-').map(Number);viewYear=y;viewMonth=m;selectedDate=d;
  try{localStorage.setItem('btb_cal_day',JSON.stringify({d:k,t:Date.now()}))}catch(e){}ensure(k);
}

/* ---- rooms right now ---- */
/* what stops a game starting in this room at time t. Nothing back means it's free. Quick book and the time filter both use it */
function block(r,t){
  const l=flat(S.day).filter(b=>b.room===r.id&&t<b.t+b.len+r.buf&&b.t<t+r.len+r.buf).sort((a,b)=>a.t-b.t);
  return l.find(b=>b.t<=t&&t<b.t+b.len)||l[0]||(S.day===TODAY&&dirtyR(r.id)&&t<NOW+r.buf?{reset:1}:null);
}
const noDay=t=>isShut(S.day)?'BtB is closed that day.':S.day<TODAY?'That day has passed.':t!=null&&S.day===TODAY&&t<=NOW?`${tm(t)} has passed today.`:'';
const hhmm=t=>`${String(Math.floor(t/60)).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`;
function whyNot(b,t){
  if(b.reset)return'Needs a reset first';const e=b.t+b.len,z=R(b.room).buf;
  return b.kind==='waitlist'?'Waitlist '+tm(b.t):b.kind==='request'||b.kind==='timereq'?'Request '+tm(b.t):b.kind==='hire'?(t<e?'Hired out until '+tm(e):'Reset until '+tm(e+z)):b.t>t?'Starts '+tm(b.t):t<e?'On until '+tm(e):'Reset until '+tm(e+z);
}
function timeHtml(all){
  const T=S.time,no=noDay(T),rows=no?[]:all.map(o=>({o,b:block(o.r,T)})),free=rows.filter(x=>!x.b&&x.o.r.type!=='off').map(x=>x.o),busy=rows.filter(x=>x.b).sort((a,b)=>(a.b.t??0)-(b.b.t??0));
  return{n:free.length,html:`<div class="when"><span>Free at ${tm(T)}</span><button class="tb" data-a="notime">Clear time ${ic('x',16)}</button></div>
   ${free.length?`<div class="rooms">${free.map(o=>{const nx=flat(S.day).filter(b=>b.room===o.r.id&&b.t>T&&b.kind!=='waitlist').sort((a,b)=>a.t-b.t)[0];return tile(o.r,o.c==='fix'?'fix':'free',o.c==='fix'?'Free after reset':'Free',nx?'Next '+tm(nx.t):'')}).join('')}</div>`:`<div class="empty">${no||'Nothing is free then. Try another time.'}</div>`}
   ${busy.length?`<div class="busy"><h3>Not free at ${tm(T)}</h3><ul>${busy.map(({o,b})=>`<li><b>${esc(o.r.sn)}${b.reset||b.kind==='waitlist'?'':' - '+(b.staff.join(', ')||'no GM yet')}</b><span>${whyNot(b,T)}</span></li>`).join('')}</ul></div>`:''}`};
}
const tile=(r,c,s,x,e='')=>{if(!S.v.line2&&c==='ready'&&x){s=x;x=''}const all=[e,x].filter(Boolean).join(', '),l=[S.v.line2?e:'',x].filter(Boolean).join(', '),ln=l&&l[0].toUpperCase()+l.slice(1);return`<div class="room ${c}"><button class="face" data-a="room" data-v="${r.id}" aria-label="${esc(r.name)}. ${s}. ${all}"><span class="n">${esc(r.sn)}</span><span class="s">${s}</span>${ln?`<span class="x">${ln}</span>`:''}</button>${own()?'':`<button class="qb" data-a="quick" data-v="${r.id}" aria-label="Quick book ${esc(r.name)}"><i>${ic('plus',16)}</i></button>`}</div>`};
/* v1.1.5: the first time today another game could start in this room: from now (or opening time, if it's earlier), after a
   reset if the room needs one, then after each booked game here plus its reset. 'start' is that time if nothing is in the way */
function freeFrom(r,list){
  // the day starts at opening time, or at the day's first game if one is booked earlier (e.g. holiday mornings); nobody plays before
  const oh=(bookingConfig.openingHours||[]).find(o=>+o.day===dt(TODAY).getDay()),first=Math.min(...flat(TODAY).filter(b=>b.kind==='booking'||b.kind==='hire').map(b=>b.t));
  const op=Math.min(oh&&oh.open?mins(oh.open):Infinity,first);
  const start=Math.max(NOW,isFinite(op)?op:0)+(dirtyR(r.id)?r.buf:0);let t=start;
  for(const b of list.slice().sort((a,b)=>a.t-b.t))if(b.t+b.len+r.buf>t&&b.t<t+r.len+r.buf)t=b.t+b.len+r.buf;
  return{t,start};
}
function roomNow(r){
  const td=S.day===TODAY,list=flat(S.day).filter(b=>b.room===r.id&&b.kind!=='waitlist').sort((a,b)=>a.t-b.t),isQ=b=>b.kind==='request'||b.kind==='timereq';
  const on=td&&list.find(b=>b.t<=NOW&&NOW<b.t+b.len&&!b.done&&!isQ(b)),next=list.find(b=>td?b.t>NOW:true),need=list.filter(b=>isQ(b)&&b.t>NOW),RESET=r.buf,shut=isShut(S.day);
  const ts=l=>l.map(b=>tm(b.t)).join(', '),up=td?list.filter(b=>b.t>NOW):list,pre=(w,l)=>l.length?w+'\u00a0'+ts(l):'',nx=pre('Next',up);let e='';
  let c='free',s=shut?'Closed':'Free all day',x='',k=2000;
  const out=list.find(b=>b.kind==='hire'),ask=q=>q.kind==='timereq'?'Needs an answer':'Needs a GM';
  if(td&&out&&out.t<=NOW&&NOW<out.t+out.len){c='out';s='Hired out';e=`Back ${tm(out.t+out.len)}`;x=pre('then',up.filter(b=>b!==out));k=out.t+out.len}
  else if(!td){if(list.length){c=S.day<TODAY?'done':'ready';s=list.length+(list.length>1?' games':' game');x=ts(list);k=list[0].t}else s=shut?'Closed':S.day<TODAY?'No games':'Free all day'}
  else if(on){c='on';s='Game on now';e='Ends '+tm(on.t+on.len);x=pre('then',up);k=on.t}
  else if(dirtyR(r.id)){const ff=freeFrom(r,list),tight=ff.t>ff.start; // no room for another game before the next one, so don't call it free
    // v1.1.5 (Keren): say when it IS free, e.g. 'Free after 12' for a 10:30 game and its reset (was 'Free after reset' or 'Reset by 10:30')
    c='fix';s=own()?'Needs a reset':tight?'Free after '+tm(ff.t):'Free after reset';x=tight&&next?['Reset by '+tm(next.t),isQ(next)?ask(next):'',pre('also',up.slice(1))].filter(Boolean).join(', '):nx;k=next?next.t:list.length?NOW:1900}
  else if(need.length){c='gm';s=`${ts(need)} need${need.length>1?'':'s'} ${need.every(b=>b.kind==='timereq')?'an answer':'a GM'}`;x=pre('also',up.filter(b=>!isQ(b)));k=need[0].t}
  else if(next){c='ready';s='Ready';x=nx;k=next.t}
  else if(list.length){s=own()?'All done':'Free now';k=1500}
  return{r,list,c,s,x,e,k,att:c==='fix'||c==='gm',free:(c==='free'||c==='ready'||c==='done')&&(!td||!next||next.t-NOW>=r.len+RESET),mine:list.some(b=>b.sids.includes(uid()))};
}
const FL=[['next','Main rooms'],['att','Need attention',o=>o.att],['booked','Booked',o=>o.list.length],['mine','My games',o=>o.mine],['free','Free right now',o=>o.free],['all','All rooms',()=>1]];
const TY=[['whole','Whole room'],['box','Box'],['mini','Mini'],['on','Onsite activities'],['off','Offsite']].map(([id,l])=>[id,l,o=>o.r.type.split(' ').includes(id)]);
/* a login that only sees its own games can't tell when a room is free, so it gets just the rooms it is running, and no free times */
function myRooms(){
  const l=ROOMS.map(roomNow).filter(o=>o.list.length);if(!l.length)return'';
  return`<section aria-label="My rooms"><div class="rhead"><h2 class="hd"><button class="rt" data-a="rc" aria-expanded="${!S.rc}">My rooms ${S.day===TODAY?'today ':''}${short(S.day)}${ic(S.rc?'down':'up',18)}</button></h2></div>${S.rc?'':`<div class="rooms">${l.map(o=>tile(o.r,o.c,o.s,o.x,o.e)).join('')}</div>`}</section>`;
}
function roomsHtml(){
  if(own())return myRooms();
  const td=S.day===TODAY,all=ROOMS.map(roomNow),used=o=>o.list.length||td&&resetToday(o.r.id);
  const pick={next:(l=>all.filter(o=>l.includes(o)))([...all.filter(used),...all.filter(o=>!used(o))].slice(0,S.v.tiles))};for(const[id,,f]of[...FL.slice(1),...TY])pick[id]=all.filter(f);
  if(!td)pick.free=all.filter(o=>!o.list.length&&!isShut(S.day));
  const show=pick[S.filter],nm=id=>id==='free'&&!td?'Free all day':[...FL,...TY].find(f=>f[0]===id)[1];
  const opts=(h,l)=>`<div class="mg" role="group" aria-label="${h}"><b>${h}</b>${l.map(([id])=>`<button role="menuitemradio" aria-checked="${S.time==null&&id===S.filter}" data-a="filter" data-v="${id}"><span>${nm(id)}</span><i>${pick[id].length}</i></button>`).join('')}</div>`;
  const T=S.time!=null&&timeHtml(all),usual=noDay()?[]:slots(S.day).filter(t=>!td||t>NOW);
  const times=`<div class="mt" role="group" aria-label="Free at a time"><b>Free at a time</b><div class="tms">${noDay()?`<span class="oth">${noDay()}</span>`:(usual.length?usual.map(t=>`<button data-a="time" data-v="${t}" aria-pressed="${t===S.time}">${tm(t)}</button>`).join(''):`<span class="oth">No usual times are left${td?' today':''}.</span>`)+`<label class="oth">Other <input type="time" id="fT" value="${hhmm(S.time??1035)}" aria-label="Any other time"><button data-a="time" data-v="any">Show</button></label>`}</div></div>`;
  if(S.rc){const w=all.filter(o=>o.att).length; // boxes closed: one line, but anything needing attention is still counted
    return`<section aria-label="Rooms"><div class="rhead shutr"><h2 class="hd"><button class="rt" data-a="rc" aria-expanded="false">Rooms ${td?'today ':''}${short(S.day)}${ic('down',18)}</button></h2>${w?`<button class="tb need" data-a="need">${w} <span class="lg">need${w===1?'s':''} attention</span><span class="sm">to check</span></button>`:''}</div></section>`}
  return`<section aria-label="Rooms"><div class="rhead"><h2 class="hd"><button class="rt" data-a="rc" aria-expanded="true">Rooms ${td?'today ':''}${short(S.day)}${ic('up',18)}</button></h2>
   <button class="tb" id="fBtn" data-a="fmenu" aria-expanded="${S.menu}" aria-haspopup="true">${T?`${tm(S.time)}, ${T.n}`:`${S.filter==='next'?'Main':nm(S.filter)}, ${show.length}`} ${ic('down',18)}</button>
   ${S.menu?`<div class="menu" role="menu">${times}${opts('Right now',FL)}${opts('Type of game',TY)}</div>`:''}</div>
   ${T?T.html:(show.length?`<div class="rooms">${show.map(o=>tile(o.r,o.c,o.s,o.x,o.e)).join('')}</div>`:`<div class="empty">No rooms fit this filter.</div>`)+(show.length<all.length?`<button class="tb more" data-a="filter" data-v="all">Show all ${all.length} rooms${(w=>w&&S.filter==='next'?`, ${w} need${w>1?'':'s'} attention`:'')(all.filter(o=>o.att&&!show.includes(o)).length)}</button>`:all.length>S.v.tiles&&S.filter==='all'?`<button class="tb more" data-a="filter" data-v="next">Show the main rooms only</button>`:'')}</section>`;
}
/* ---- dates ---- */
const wkName=k=>{const a=dt(mon(k)),b=dt(add(mon(k),6)),n=d=>MN[d.getMonth()].slice(0,3);return a.getMonth()===b.getMonth()?n(a)+' '+a.getFullYear():n(a)+' - '+n(b)};
function datesHtml(){
  const v=dt(S.view),y=v.getFullYear(),m=v.getMonth();
  const nw=new Set(news().map(x=>x.k));const cell=(k,dow)=>{if(!have(k))ensure(k);const n=count(k),sh=isShut(k),L=have(k),w=!L?'...':sh&&!n?'shut':n+' on';return`<button class="day${sh&&!n?' shut':''}${k===TODAY?' today':''}${k===S.day?' sel':''}" data-a="day" data-v="${k}" aria-pressed="${k===S.day}" aria-label="${long(k)}, ${!L?'loading':sh&&!n?'shut':n+' bookings'}${nw.has(k)?', something new':''}">${dow?`<span>${DN[dt(k).getDay()].slice(0,3)}</span>`:''}<span class="big">${dt(k).getDate()}</span><span>${w}</span>${nw.has(k)?ND:''}</button>`};
  let grid;
  if(S.month){
    const first=key(new Date(y,m,1)),pad=(dt(first).getDay()+6)%7,len=new Date(y,m+1,0).getDate();
    grid=`<div class="dwrap"><div class="days month">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<div class="dow">${d}</div>`).join('')}${'<span class="day none"></span>'.repeat(pad)}${Array.from({length:len},(_,i)=>cell(add(first,i),0)).join('')}</div></div>`;
  }else{const w=mon(S.view);grid=`<div class="dwrap"><div class="days">${Array.from({length:7},(_,i)=>cell(add(w,i),1)).join('')}</div></div>`}
  return`<section aria-label="Dates"><div class="mrow"><button class="ib" data-a="step" data-v="-1" aria-label="${S.month?'Month':'Week'} before">${ic('left')}</button><div class="mname">${S.month?MN[m].slice(0,3)+' '+y:wkName(S.view)}</div><button class="ib" data-a="step" data-v="1" aria-label="Next ${S.month?'month':'week'}">${ic('right')}</button><span class="gap"></span>${S.day!==TODAY||(S.month?S.view.slice(0,7)!==TODAY.slice(0,7):mon(S.view)!==mon(TODAY))?'<button class="tb" data-a="today">Today</button>':''}<button class="tb" data-a="month" aria-expanded="${S.month}">${S.month?'One week':'Whole month'} ${ic(S.month?'up':'down',18)}</button></div>${grid}</section>`;
}
/* ---- tickets ---- */
const owing=b=>b.owe>0.004?b.owe:0;
// small icons for Compact: red still needs doing, green is done, blue is invoiced
// pressing an icon shows its words on a row underneath, so the icon never moves; pressing it again hides them.
// The red words then open POS or the room, as they do in Full.
const stIc=(c,x,l,k)=>`<button class="stc ${c}" data-a="show" data-v="${k}" aria-expanded="${!!S.show[k]}" aria-label="${esc(l)}" title="${esc(l)}">${x}</button>`;
const oweW=b=>`<button class="chip owe" data-a="do" data-v="pay|${(b.raw||{}).id}">${money(owing(b))} owing${b.inv?', not on the invoice':''}</button>`;
const owe=b=>S.v.words?oweW(b):stIc('no','$',money(owing(b))+' owing',b.id+'|$');
const invC=b=>b.inv.done?'ok':b.inv.late?'late':'info',invI=b=>b.inv.done?'yes':b.inv.late?'late':'inv';
/* reset: the whole room is one thing, so only the room's latest game or its next one can be sent back as not done */
const lastOn=b=>{const l=S.day===TODAY?flat(TODAY).filter(x=>x.room===b.room&&x.kind==='booking').sort((x,y)=>x.t-y.t):[],o=l.filter(x=>gameOverBk(x.raw)).at(-1),n=l.find(x=>!gameOverBk(x.raw)),on=l.some(x=>x.t<=NOW&&!gameOverBk(x.raw));return!on&&!dirtyR(b.room)&&(o?.id===b.id||n?.id===b.id)};
const rstW=b=>{const c=rc(b);return c.ok?lastOn(b)?`<button class="chip ok" data-a="undo" data-v="r|${b.room}" aria-label="Reset done. Press to mark ${esc(R(b.room).sn)} as not reset">Reset done</button>`:'<span class="chip ok">Reset done</span>':`<button class="chip bad" data-a="press" data-v="r|${b.id}">Not reset</button>${backNote(b.room)?`<span class="chip">${esc(backNote(b.room))}</span>`:''}`};
const rst=b=>{const ok=rc(b).ok;return S.v.words?rstW(b):stIc(ok?'yes':'no',ic(ok?'undone':'undo',19),ok?'Reset done':'Not reset',b.id+'|r')};
const invW=b=>b.inv?`<span class="chip ${invC(b)}">${esc(b.inv.t)}</span>`:'';
const payChip=b=>{const p=b.total>0||b.raw&&getPaymentStatus(b.raw);if(!S.v.words)return b.inv?(owing(b)?owe(b):b.inv.done&&!S.v.ok?'':stIc(invI(b),'$',b.inv.t,b.id+'|$')):owing(b)?owe(b):p&&S.v.ok?stIc('yes','$',paidW(b),b.id+'|$'):'';
  return invW(b)+(owing(b)?owe(b):'')+(b.inv?'':owing(b)?(b.paid>0&&S.v.ok?`<span class="chip ok">${money(b.paid)} paid</span>`:''):p&&S.v.ok?`<span class="chip ok">${esc(paidW(b))}</span>`:'')};
const openW=b=>{if(S.v.words)return'';const h=(S.v.who&&S.show[b.id+'|o']&&occI(b)?ocW(b):'')+(S.v.who&&S.show[b.id+'|x']&&hasX(b)?xpW(b):'')+(S.show[b.id+'|$']?invW(b)+(owing(b)?oweW(b)+partPaid(b):b.inv?'':`<span class="chip ok">${esc(paidW(b))}</span>`):'')+(S.show[b.id+'|r']&&rc(b)?rstW(b):'')+(S.show[b.id+'|u']&&uc(b)?setW(b):'');return h?`<div class="chips rw">${h}</div>`:''};
// Full keeps the words with the tags; Compact puts the icons at the right of the name
const inl=h=>S.v.words?h:'';
const notes=b=>!S.v.staff&&!S.show[b.id+'|s']?'':b.notes.map(n=>`<div class="say staff"><b>Staff:</b> ${esc(n)}</div>`).join('');
// hidden comments: one small icon each after the name, yellow for staff, white for the customer
const icb=(k,c,l,x='')=>`<button class="cic${c}" data-a="show" data-v="${k}" aria-expanded="${!!S.show[k]}" aria-label="${l}" title="${l}">${ic('msg',17)}${x}</button>`;
const cicon=b=>{const n=b.notes.length;return[!S.v.staff&&n?icb(b.id+'|s','',`${n} staff comment${n>1?'s':''}`,n>1?`<b>${n}</b>`:''):'',!S.v.cust&&b.cnote?icb(b.id,' w','Customer note'):''].filter(Boolean).join('')};
// opened from the icon, the comment sits straight under the name; always-on comments stay where they were
const nTop=b=>(S.v.staff?'':notes(b))+(S.v.cust?'':cnote(b)),nLow=b=>(S.v.cust?cnote(b):'')+(S.v.staff?notes(b):'');
const nogm=b=>b.kind==='booking'&&!b.staff.length&&!past(b)||b.kind==='hire'&&!b.staff.length&&!b.selfrun&&S.day>=TODAY?`<button class="chip pur" data-a="more" data-v="${b.pid||b.id}"${b.pid?` data-g="${b.id}"`:''} data-to="staffH-${b.id}">Needs a GM</button>`:'';
const newm=b=>b.isnew?' <span class="newm">New</span>':'';
const cnote=b=>b.cnote&&(S.v.cust||S.show[b.id])?`<div class="say cust"><b>Customer says:</b> ${esc(b.cnote)}</div>`:'';
const dots=(b,l)=>`<button class="dots" data-a="more" data-v="${b.id}" aria-label="All details and actions for ${esc(l)}">${ic('dots',20)}</button>`;
const run=b=>b.raw&&b.kind==='booking'&&runGameBtnHtml(b.raw)?`<button class="run" data-a="do" data-v="control|${b.id}">${ic('play',16)}Run game</button>`:'';
/* shut down: from 15 minutes before the end, for the rooms and games that need one (Task Hub's rule) */
const shutB=b=>{const c=dc(b);return c&&!c.ok?`<button class="run shutb" data-a="press" data-v="d|${b.id}">${ic('moon',17)}Shut down room</button>`:''},shutC=b=>dc(b)?.ok&&S.v.ok&&S.v.words?'<span class="chip ok">Shut down</span>':'';
const past=b=>b.kind==='booking'?b.done||S.day<TODAY||S.day===TODAY&&b.t+b.len<=NOW:b.kind==='package'?b.games.every(past):b.kind==='meet'?S.day<TODAY||S.day===TODAY&&b.t+b.len<=NOW:false;
const first=b=>['package','meet','greq'].includes(b.kind)||b.lock?b.cust:b.cust.split(' ')[0];
/* first name only; a surname letter is added when two customers that day share a first name */
const who=b=>{if(b.lock)return b.cust;const[f,...z]=b.cust.split(' '),l=z.join(' '),same=dayList(S.day).filter(x=>(x.kind==='booking'||x.kind==='request'||x.kind==='waitlist')&&x.id!==b.id&&x.cust.split(' ')[0]===f);return!same.length||!l?f:same.some(x=>(x.cust.split(' ')[1]||'')[0]===l[0])?f+' '+l:f+' '+l[0]};
/* every game reads the same way everywhere: game - customer - number of players - game master */
const gtop=b=>`<strong>${esc(b.kind==='package'?'Package deal':b.kind==='hire'?b.game:b.kind==='meet'||b.kind==='greq'?b.cust:b.sn)}</strong>`;
const gsub=(b,inPkg,noGm)=>{const pk=b.kind==='package';if(b.kind==='meet')return[b.m.with_name&&'With '+esc(b.m.with_name),esc(b.where),esc(b.staff.join(', '))].filter(Boolean).join('&nbsp;- ');if(b.kind==='greq')return`${b.g.rooms} rooms&nbsp;- ${b.pl} players`;
  return[inPkg?'':esc(pk||b.kind==='hire'?b.cust:who(b)),`${b.pl}<span class="sr"> players</span>`,pk||noGm?'':b.staff.length?esc(b.staff.join(', ')):b.selfrun?'they&nbsp;run&nbsp;it':'no&nbsp;GM'].filter(Boolean).join('&nbsp;- ')};
const gline=(b,inPkg)=>gtop(b)+'&nbsp;- '+gsub(b,inPkg);
const gtwo=(b,inPkg,x='',y='')=>`${gtop(b)}${x}<span class="gd">&nbsp;- </span><span class="gs">${gsub(b,inPkg)}${y}</span>`;
/* who's coming: an icon for the occasion, and a padlock that fills up with escape room experience and springs open for experts */
const OCC=[['Birthday','cake'],['Hen/Stag','rings'],['Date night','heart'],['Family','house'],['School','grad'],['Company team','brief'],['Company fun','party'],['Other','star']];
const occI=b=>(OCC.find(([k])=>(b.occ||'').startsWith(k))||[])[1];
const LV=[['First time','never done an escape room'],['Beginner','done one or two'],['Intermediate','a few under their belt'],['Experienced','pretty experienced'],['Expert','escape room enthusiasts']];
const hasX=b=>!!(!b.lock&&b.ex&&b.ex.length);
const xpT=b=>!hasX(b)?'':b.ex.length>1?'Mixed: '+b.ex.map(i=>LV[i][0].toLowerCase()).join(' and '):LV[b.ex[0]].join(': ');
const xpI=(b,z=24)=>{const lo=Math.min(...b.ex),hi=Math.max(...b.ex);return`<svg class="i" style="--w:${z}" width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="1.500" y="10" width="21" height="12" rx="2.500"/><path d="${lo===4?'M7.500 10V6a4.300 4.300 0 0 1 8.300-1.500':'M7.500 10V6.500a4.500 4.500 0 0 1 9 0V10'}"/>${[0,1,2,3,4].map(i=>i>hi?'':`<rect x="${4.2+i*3.24}" y="12.800" width="2.640" height="6.400" rx=".6" fill="currentColor" stroke="none"${i>lo?' opacity=".4"':''}/>`).join('')}</svg>`};
const whoB=b=>!S.v.who||S.v.words?'':[occI(b)&&['oc',ic(occI(b),20),b.occ,'o'],hasX(b)&&['xp',xpI(b),'Experience, '+xpT(b),'x']].filter(Boolean).map(([c,x,l,k])=>`<button class="cic ${c}" data-a="show" data-v="${b.id}|${k}" aria-expanded="${!!S.show[b.id+'|'+k]}" aria-label="${esc(l)}" title="${esc(l)}">${x}</button>`).join('');
const ocW=b=>`<span class="chip oc">${ic(occI(b),17)}${esc(b.occ)}</span>`,xpW=b=>`<span class="chip xp">${xpI(b,19)}${esc(xpT(b))}</span>`;
const whoW=b=>{const h=S.v.who&&S.v.words?(occI(b)?ocW(b):'')+(hasX(b)?xpW(b):''):'';return h?`<div class="chips">${h}</div>`:''};
const whoS=b=>{const o=occI(b),x=hasX(b);return S.v.who&&(o||x)?` <span class="wi" title="${esc([o&&b.occ,x&&xpT(b)].filter(Boolean).join('. '))}">${o?ic(o,17):''}${x?xpI(b,18):''}</span>`:''}; // Schedule: small, beside the name
/* a shared game: who does the welcome, the room and the debrief, in three boxes. Your own parts are blue */
const partB=b=>b.pr?btbParts.boxes(b.pr,b.sids,b.t,uid(),(id,mid)=>id===uid()?mid?'you':'You':staffName(id),esc):'';
const hd=(b,o={})=>{const i1=cicon(b)+(S.v.words?'':o.ic||''),i2=o.inPkg?'':whoB(b),i=i1+i2,cnt=(i.match(/<button/g)||[]).length+(newm(b)?1:0);return`<div class="tt two">${o.kind?`<div class="kind">${o.kind}</div>`:''}${i?`<div class="ics${newm(b)?' nw':''}${i1&&i2&&cnt>3?' many':''}"><span>${i1}</span><span>${i2}</span></div>`:''}<h3>${gtop(b)}${newm(b)}</h3><p class="who">${gsub(b,o.inPkg,!!b.pr)}</p>${partB(b)}${o.after||''}</div>${openW(b)}${o.inPkg?'':whoW(b)}${nTop(b)}`};
const tm12=t=>hm(t)+ap(t).toLowerCase();
/* a finished game: time, room, first name - game master. inPkg leaves the name to the package's own heading */
const dirty=b=>b.kind==='booking'&&!!rc(b)&&!rc(b).ok;
function line(b,inPkg){
  const nm=b.kind==='package'?'Package deal':b.sn;
  const fl=(!inPkg&&owing(b)?owe(b):'')+(b.kind==='booking'&&dirty(b)?rst(b):'')+(b.noshow||b.games?.some(x=>x.noshow)?'<span class="chip bad">No show</span>':'');
  return`<div class="ln${fl&&!S.v.words?' two':''}">${inPkg?'':dots(b,first(b)+', '+nm)}<button class="lnb${inPkg?' in':''}" data-a="fold" data-v="${b.id}" aria-expanded="false" title="Open the full ticket"><b>${tm12(b.t)}</b> ${gtwo(b,inPkg)}</button>${fl?`<div class="chips${S.v.words?'':' st'}">${fl}</div>`:''}${openW(b)}</div>${shutB(b)?`<div class="lnsh">${shutB(b)}</div>`:''}`;
}
const loud=b=>owing(b)>0||b.noshow||[b,...(b.games||[])].some(x=>x.noshow||dirty(x)||!!shutB(x));
const fold=b=>past(b)?`<button class="ufold" data-a="fold" data-v="${b.id}" aria-expanded="true" aria-label="Close, back to one line" title="Back to one line">Close</button>`:'';
const setW=b=>uc(b).ok?`<button class="chip ok" data-a="undo" data-v="u|${b.room}" aria-label="Set up done. Press to mark ${esc(R(b.room).sn)} as not set up">Set up done</button>`:`<button class="chip nset" data-a="press" data-v="u|${b.id}">Not set up</button>`;
const setI=b=>{const d=uc(b).ok;return S.v.words?setW(b):stIc(d?'yes':'nset',ic(d?'aup':'adown',19),d?'Set up done':'Not set up',b.id+'|u')};
function state(b){ // reset, then set up. Which tickets show them is the old card's rule
  if(b.kind!=='booking')return'';const r=rc(b),u=uc(b);
  return(r&&(!r.ok||S.v.ok)?rst(b):'')+(u&&(!u.ok||S.v.ok)?setI(b):'');
}
const by=b=>b.staff.length?'run by '+b.staff.map((s,i)=>b.sids[i]===uid()?'you':s).join(' and '):'no game master yet';
const tagc=b=>!S.v.tags?'':b.tags.filter(t=>!(S.v.who&&S.v.words&&(b.occ||'').startsWith(t))).map(t=>`<span class="chip">${esc(t)}</span>`).join('');
const wrapc=c=>c?`<div class="chips">${c}</div>`:'';
const doB=(a,l,c='')=>`<button class="chip ${c}" data-a="do" data-v="${a}">${l}</button>`;
/* requests and the waitlist: what each one needs, on the ticket itself */
const ask=b=>b.kind==='request'?`<button class="chip pur" data-a="more" data-v="${b.pid||b.id}"${b.pid?` data-g="${b.id}"`:''} data-to="staffH-${b.id}">Tick a game master to accept</button>${doB('can|'+b.id,'Turn down')}`:
  b.kind==='timereq'?doB('tacc|'+b.id,'Accept','ok')+doB('tsug|'+b.id,'Suggest a time')+doB('tdec|'+b.id,'Decline'):b.kind==='waitlist'?doB('wyes|'+b.id,'Confirm')+doB('wno|'+b.id,'Remove'):'';
const KL={request:'Request, needs a game master',waitlist:'Waitlist',timereq:'Time request, needs an answer'};
function ticket(b){
  if(past(b)&&!S.open[b.id]&&b.kind!=='meet')return`<article data-t="${b.id}" class="tk line${b.kind==='package'?' pkg':''}">${line(b)}</article>`;
  if(b.kind==='meet')return`<article data-t="${b.id}" class="tk meet"><div class="tr"><div class="stub"><span class="big">${hm(b.t)}</span>${ap(b.t)}${dots(b,b.cust)}</div><div class="body"><div class="tt two"><div class="kind">Meeting, ${tm(b.t)} to ${tm(b.t+b.len)}</div><h3>${gtop(b)}</h3><p class="who">${gsub(b)}</p></div>${b.m.notes&&(S.v.staff||S.show[b.id])?`<div class="say staff pre">${esc(b.m.notes)}</div>`:b.m.notes?`<div class="chips">${icb(b.id,'','Meeting notes')}</div>`:''}</div></div></article>`;
  if(b.kind==='greq')return`<article data-t="${b.id}" class="tk greq"><div class="tr"><div class="stub"><span class="big">${hm(b.t)}</span>${ap(b.t)}${dots(b,b.cust)}</div><div class="body"><div class="tt two"><div class="kind">Group request, not booked yet</div><h3>${gtop(b)}</h3><p class="who">${gsub(b)}</p></div><div class="chips">${doB('gbook|'+b.g.gid,'Book the rooms','pur')}${doB('gclose|'+b.g.gid,'Close request')}</div></div></div></article>`;
  if(b.kind==='package'){
    const e=Math.max(...b.games.map(x=>x.t+x.len));
    return`<article data-t="${b.id}"${b.isnew?' data-new':''} class="tk pkg"><div class="tr"><div class="stub">${fold(b)}<span class="big">${b.games.length}</span>games${dots(b,b.cust+' package')}</div><div class="body">${hd(b,{ic:payChip(b),after:`<p>${tm(b.t)} to ${tm(e)}</p>`})}
     ${wrapc(tagc(b)+inl(payChip(b)))}${nLow(b)}</div></div>
     ${b.games.map(x=>{const gone=past(x);if(gone&&!S.open[x.id])return`<div class="game">${line({...x,cust:b.cust},1)}</div>`;const on=S.day===TODAY&&x.t<=NOW&&!gone&&x.kind==='booking',c=inl(state(x))+shutC(x)+nogm(x)+ask(x)+tagc(x)+(x.noshow?'<span class="chip bad">No show</span>':'');return`<div class="tr game"><div class="stub">${fold(x)}<span class="big">${hm(x.t)}</span>${ap(x.t)}${on?'<span>Now</span>':''}</div><div class="body">${hd({...x,cnote:''},{inPkg:1,kind:KL[x.kind],ic:state(x)})}${c?`<div class="chips">${c}</div>`:''}${nLow({...x,cnote:''})}${run(x)}${shutB(x)}</div></div>`}).join('')}</article>`;
  }
  if(b.kind==='hire')return`<article data-t="${b.id}"${b.isnew?' data-new':''} class="tk hire"><div class="tr"><div class="stub">${b.tbc?'<span class="big">?</span>time':`<span class="big">${hm(b.out)}</span>${ap(b.out)}`}${dots(b,b.cust)}</div><div class="body">${hd(b,{kind:'Hired out',ic:payChip(b)})}<div class="chips">${b.tbc?`<button class="chip nset" data-a="do" data-v="hedit|${b.raw.id}">Confirm time with customer</button>`:''}${b.drop?`<span class="chip">${esc(b.drop)}</span>`:''}${b.pick?`<span class="chip">${esc(b.pick)}</span>`:''}${tagc(b)}${inl(payChip(b))}${nogm(b)}</div>${nLow(b)}</div></div></article>`;
  const on=S.day===TODAY&&b.kind==='booking'&&b.t<=NOW&&NOW<b.t+b.len&&!b.done;
  return`<article data-t="${b.id}" ${b.isnew?'data-new':''} class="tk ${on?'now':{request:'req',waitlist:'wait',timereq:'treq'}[b.kind]||''}"><div class="tr"><div class="stub">${fold(b)}<span class="big">${hm(b.t)}</span>${ap(b.t)}${on?'<span>Now</span>':''}${dots(b,b.cust)}</div><div class="body">${hd(b,{kind:KL[b.kind],ic:b.kind==='booking'?payChip(b)+state(b):''})}
   ${wrapc(`${ask(b)||tagc(b)+inl(payChip(b)+state(b))+shutC(b)+nogm(b)+(past(b)&&S.v.ok&&S.v.words?'<span class="chip ok">Done</span>':'')}${b.kind==='booking'&&b.noshow?'<span class="chip bad">No show</span>':''}`)}${nLow(b)}${run(b)}${shutB(b)}</div></div></article>`;
}
function tixHtml(){
  const td=S.day===TODAY,l=dayList(S.day),hid=td&&!S.v.past?l.filter(b=>past(b)&&!S.open[b.id]&&!loud(b)&&!S.kept[b.id]):[];l.forEach(b=>{if(td&&past(b)&&loud(b))S.kept[b.id]=1}); // money owing, not reset and no-shows always stay in sight
  const none=!have(S.day)?'<p class="wait1">Loading bookings...</p>':`<div class="empty">${isShut(S.day)?'BtB is closed, and there are no bookings.':'No bookings yet.'}<br><button class="tb" data-a="page" data-v="new">${ic('plus',18)}New booking</button></div>`;
  return`<div class="thead"><h2 class="hd">${td?"Today's tickets":'Tickets '+short(S.day)}</h2><button class="tb" data-a="sched">${ic('list',18)}Schedule</button><button class="ib" data-a="refresh" aria-label="Refresh bookings">${ic('fresh')}</button></div>
  <div class="tix">${hid.length?`<button class="tb more pastb" data-a="pastb" aria-expanded="${S.pastOpen}">${S.pastOpen?'Hide':'Show'} ${hid.length} finished game${hid.length>1?'s':''} ${ic(S.pastOpen?'up':'down',18)}</button>`:''}${l.filter(b=>S.pastOpen||!hid.includes(b)).map(ticket).join('')||(hid.length?'':none)}</div>`;
}

/* ---- schedule ---- */
const at=(k,f)=>{const o=S.day;S.day=k;try{return f()}finally{S.day=o}}; // work something out as if that day were chosen
const mdate=k=>{const d=dt(k);return`${DN[d.getDay()].slice(0,3)} ${d.getDate()} ${MN[d.getMonth()].slice(0,3)}`};
const whole=b=>[b,...(b.games||[])];
const SF=[['all','All',()=>1],['att','Need attention',b=>['request','timereq','waitlist','greq'].includes(b.kind)||b.kind==='hire'&&b.tbc||whole(b).some(x=>x.kind==='booking'&&!x.staff.length&&!past(x)||['request','timereq','waitlist'].includes(x.kind)||dirty(x)&&past(x))],['mine','My games',b=>whole(b).some(x=>x.sids.includes(uid()))]];
const TF=()=>tags.map(t=>['t:'+t.id,esc(t.label),b=>whole(b).some(x=>x.tids.includes(t.id))]);
/* hidden comments and notes: small marks here, to keep each game to one line */
const smarks=b=>{const m=(on,c,l,k=b.id+(c==='nstaff'?'|s':''))=>on?`<button class="chip ${c}" data-a="show" data-v="${k}" aria-expanded="${!!S.show[k]}" aria-label="${l}" title="${l}">${ic('msg',16)}</button>`:'';const n=b.notes.length;return m(!S.v.staff&&n,'nstaff',`${n} staff comment${n>1?'s':''}`)+m(!S.v.cust&&b.cnote,'ncust','Customer note')};
function sline(b,k,p){ // p: the package this game belongs to
  const gone=past(b),on=k===TODAY&&b.kind==='booking'&&b.t<=NOW&&!gone,pk=b.kind==='package',nm=pk?'Package deal':b.kind==='hire'?b.game:b.sn,id=`data-v="${p?p.id:b.id}" data-k="${k}"${p?` data-g="${b.id}"`:''}`;
  const up=(l)=>`<button class="chip pur" data-a="sopen" ${id} data-to="staffH-${b.id}">${l}</button>`;
  const what=b.kind==='request'?up('Request'):b.kind==='timereq'?`<button class="chip pur" data-a="sopen" ${id}>Time request</button>`:b.kind==='greq'?`<button class="chip pur" data-a="sopen" ${id}>Group request</button>`:b.kind==='meet'?'<span class="chip">Meeting</span>':b.kind==='waitlist'?'<span class="chip">Waitlist</span>':b.kind==='hire'?'<span class="chip">Hired out</span>'+(b.tbc?'<span class="chip nset">Time to confirm</span>':''):!pk&&!b.staff.length&&!gone?up('Needs a GM'):'';
  const more=b.kind==='hire'&&(b.drop||b.pick)?`<small>${esc([b.drop,b.pick].filter(Boolean).join(', '))}</small>`:'';
  const quiet=f=>{const o=S.v.ok;if(gone)S.v.ok=0;const x=f();S.v.ok=o;return x}; // a finished game shows only what still needs doing
  const chips=(on?'<span class="chip onn">On now</span>':'')+what+(gone?'':tagc(b))+(b.noshow?'<span class="chip bad">No show</span>':'')+(h=>S.v.words||!h?h:`<span class="rg">${h}</span>`)((p||!['booking','package','hire'].includes(b.kind)?'':quiet(()=>payChip(b)))+(b.kind==='booking'?quiet(()=>state(b)):'')+(gone?'':smarks(b)));
  return`<div class="sl ${pk||p?'pkg':on?'now':{request:'req',timereq:'treq',waitlist:'wait',hire:'hire',meet:'meet',greq:'greq'}[b.kind]||''}${gone?' past':''}${p?' sub':''}${S.v.words?'':' two'}" data-t="${b.id}"${b.isnew&&!p?' data-new':''}>${p?'':`<button class="dots" data-a="sopen" ${id} aria-label="All details and actions for ${esc(first(b))}, ${esc(nm)}">${ic('dots',20)}</button>`}<div class="slm"><button class="slb" data-a="sopen" ${id}><b>${b.kind==='hire'?b.tbc?'Time?':tm(b.out):tm(b.t)}</b><span>${S.v.words?gline(b,p)+(p?'':whoS(b))+newm(b):gtwo(b,p,newm(b),p?'':whoS(b))}${more}</span></button>${wrapc(chips)}${openW(b)}${gone?'':cnote(b)+notes(b)}</div></div>${pk?b.games.map(x=>sline({...x,cust:b.cust,cnote:'',isnew:false},k,b)).join(''):''}`;
}
function schedHtml(){
  const f=[...SF,...TF()],cur=f.find(x=>x[0]===S.sf)||f[0],days=Array.from({length:S.span},(_,i)=>add(TODAY,i));days.forEach(k=>{if(!have(k))ensure(k)});const wait=days.some(k=>!have(k));
  const L=days.map(k=>[k,dayList(k)]),n=x=>L.reduce((t,[k,l])=>t+at(k,()=>l.filter(x[2]).length),0);
  const opts=(h,l)=>`<div class="mg" role="group" aria-label="${h}"><b>${h}</b>${l.map(x=>`<button role="menuitemradio" aria-checked="${x[0]===cur[0]}" data-a="sf" data-v="${esc(x[0])}"><span>${x[1]}</span><i>${n(x)}</i></button>`).join('')}</div>`;
  const body=L.map(([k,l])=>at(k,()=>{
    const show=l.filter(cur[2]);if(!show.length)return'';
    const hid=k===TODAY&&!S.v.past&&cur[0]==='all'?show.filter(b=>past(b)&&!loud(b)):[];
    return`<section class="sday" aria-label="${long(k)}"><div class="dh"><h3>${k===TODAY?'Today, ':''}${mdate(k)}</h3><span>${count(k)} on</span>${k===TODAY?'':'<button data-a="totop">Today</button>'}</div>${hid.length?`<div class="sl past"><button class="slb" style="justify-content:center;padding-left:6px" data-a="pastb" aria-expanded="${S.pastOpen}">${S.pastOpen?'Hide':'Show'} ${hid.length} finished game${hid.length>1?'s':''} ${ic(S.pastOpen?'up':'down',18)}</button></div>`:''}${show.filter(b=>S.pastOpen||!hid.includes(b)).map(b=>sline(b,k)).join('')}</section>`})).join('');
  return`<div class="shead"><button class="tb" data-a="cal">${ic('left',18)}Calendar</button><h2 class="hd">Schedule</h2><button class="tb" id="fBtn" data-a="fmenu" aria-expanded="${S.menu}" aria-haspopup="true">${cur[1]}, ${n(cur)} ${ic('down',18)}</button>${S.menu?`<div class="menu" role="menu">${opts('Show',SF)}${opts('Tag',TF())}</div>`:''}</div>
  ${wait?'<p class="wait1">Loading more bookings...</p>':''}${body||(wait?'':'<div class="empty">Nothing to show in these days.</div>')}<button class="tb more" data-a="span">Show 2 more weeks</button>`;
}
/* ---- sheets ---- */
let sheet=null,back=null;
const act=(i,l,a,c='')=>`<button class="${c}" data-a="do" data-v="${esc(a)}">${ic(i)}${l}</button>`;
const wrap=(t,sub,body)=>`<div class="veil" data-a="veil"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(t)}"><div class="sh"><div><h2>${esc(t)}</h2>${sub?`<p>${esc(sub)}</p>`:''}</div><button class="ib" data-a="close" id="xBtn" aria-label="Close">${ic('x')}</button></div><div class="sb" id="sb">${body}</div></div></div>`;
const facts=a=>`<dl class="facts">${a.filter(x=>x&&x[1]).map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
const contact=c=>c.lock?act('lock','Unlock past customers','unlock|'):(c.ph?act('phone','Call','call|'+c.raw.id)+act('msg','Text','text|'+c.raw.id):'')+(c.em?act('mail','Email','email|'+c.raw.id):'');
const bills=b=>act('card','Go to POS','pos|'+b.raw.id)+act('bill','Invoice','inv|'+b.raw.id)+(b.ph?act('bill','Text invoice form','tinv|'+b.raw.id):'')+act('mail','Confirmation email','conf|'+b.raw.id);
function noteBox(b,h='Staff comments'){return`<h3>${h}</h3>${b.notes.map((n,i)=>`<div class="nt"><span>${esc(n)}</span><button data-a="delnote" data-v="${b.nref[i].join('|')}" aria-label="Delete this comment">${ic('x',18)}</button></div>`).join('')}<div class="addn"><input id="noteIn-${b.raw.id}" class="noteIn" data-g="${b.raw.id}" aria-label="New staff comment" placeholder="Add a comment" autocomplete="off"><button class="tb pri" data-a="addnote" data-g="${b.raw.id}">Save</button></div>`}
const staffBox=b=>`<h3 id="staffH-${b.id}">Game master</h3>${b.kind==='request'?'<p class="hint">Ticking a name accepts the request. It asks you first, then books it and emails the customer.</p>':''}<div class="tog">${staff.map(s=>`<button data-a="staff" data-v="${s.id}" data-g="${b.raw.id}" data-k="${b.kind}" aria-pressed="${b.sids.includes(s.id)}">${esc(staffName(s.id))}</button>`).join('')}</div>${partF(b)}`;
const partF=b=>b.kind!=='hire'&&b.kind!=='request'&&canShare(b.raw)?btbParts.form(b.pr,b.sids,b.t,b.len,staffName,esc,{btn:(w,id,on,l)=>`<button data-a="part" data-k="${w}" data-v="${id}" data-g="${b.raw.id}" aria-pressed="${on}">${l}</button>`,
  sel:(w,o,l)=>`<select id="gmt-${w}" data-part="${w}" data-g="${b.raw.id}" aria-label="${l}">${o.map(([v,t,c])=>`<option value="${v}"${c?' selected':''}>${esc(t)}</option>`).join('')}</select>`,note:(k,id)=>gmPartNote(b.raw,k,id)}):'';
const tagBox=b=>`<h3>Tags</h3><div class="tog">${tags.map(t=>`<button data-a="tag" data-v="${esc(t.id)}" data-g="${b.raw.id}" aria-pressed="${(b.raw.tags||[]).includes(t.id)}">${esc(t.label)}</button>`).join('')}</div>`;
const afterBox=b=>['request','timereq','waitlist'].includes(b.kind)?'':`<h3>After the game</h3><div class="tog"><button data-a="flag" data-v="done" data-g="${b.raw.id}" aria-pressed="${b.raw.status==='completed'}">${b.raw.status==='completed'?'Done':'Mark done'}</button><button data-a="flag" data-v="noshow" data-g="${b.raw.id}" aria-pressed="${!!b.raw.no_show}">${b.raw.no_show?'No show':'Mark as no-show'}</button></div><p class="fine">The Control Room normally marks a game done, and that's where the clues, time and notes go.</p>`;
const group=b=>act('people','Add to this group','group|'+b.raw.id)+act('heart','Add to game wishlist','wish|'+b.raw.id);
const moves=b=>act('pad','Control Room','control|'+b.raw.id)+act('clock','Reschedule','res|'+b.raw.id)+act('swap','Change game or split rooms','chg|'+b.raw.id)+act('tick','Open waiver','waiver|'+b.raw.id);
const answer=b=>b.kind==='request'?`<button class="danger" data-a="do" data-v="can|${b.raw.id}">${ic('x')}Turn down request</button>`:b.kind==='timereq'?act('ok','Accept','tacc|'+b.raw.id)+act('clock','Suggest a time','tsug|'+b.raw.id)+act('x','Decline','tdec|'+b.raw.id,'danger'):b.kind==='waitlist'?act('ok','Confirm booking','wyes|'+b.raw.id)+act('x','Remove from waitlist','wno|'+b.raw.id,'danger'):act('x','Cancel booking','can|'+b.raw.id,'danger');
/* one game of a package: opens in place, with its own actions */
function gameBox(x){
  const n=x.gname,o=S.pg===x.id;
  return`<section class="gb${o?' op':''}"><button class="gbh" data-a="pgame" data-v="${x.id}" aria-expanded="${o}"><span><b>${esc(n)}, ${t12(x.t)}</b>${x.pl} players, ${esc(by(x))}${past(x)?', finished':''}</span>${ic(o?'up':'down',22)}</button>${o?`<div class="gbb"><div class="acts">${moves(x)}${answer(x).replace('Cancel booking',`Cancel ${esc(n)} only`)}</div>${noteBox(x,`Staff comments for ${esc(n)}`)}${staffBox(x)}${tagBox(x)}${afterBox(x)}</div>`:''}</section>`;
}
/* when and how it was booked: asked for when a ticket is opened */
const X={};
async function extra(id){if(X[id]||!id)return;X[id]={};try{const r=await fetch(`${SB_URL}/rest/v1/game_bookings?id=eq.${encodeURIComponent(id)}&select=created_at,created_by_staff`,{headers:H()});const x=r.ok&&(await r.json())[0];if(x){X[id]=x;if(live&&sheet?.[0]==='more')drawSheet()}}catch(e){}}
const SRC={walkin:'Added by staff',staff:'Added by staff',online:'Booked online','cal.com':'Booked online (cal.com)'};
function bookedF(b){const x=X[b.raw.id]||{};extra(b.raw.id);const at=x.created_at&&new Date(String(x.created_at)+(/[zZ]|[+-]\d\d:?\d\d$/.test(String(x.created_at))?'':'Z'));
  return[['How',(SRC[b.raw.source]||b.raw.source||'')+(x.created_by_staff&&staff.some(s=>s.id===x.created_by_staff)?` (${staffName(x.created_by_staff)})`:'')],['Booked on',at?at.toLocaleString('en-NZ',{timeZone:'Pacific/Auckland',weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):''],['Confirmation',b.raw.confirmationSentAt?'Emailed '+new Date(b.raw.confirmationSentAt).toLocaleString('en-NZ',{timeZone:'Pacific/Auckland',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):'']]}
function bookingSheet(id){
  const{b,k}=find(id);if(!b)return'';if(k!==S.day)return at(k,()=>bookingSheet(id));
  if(b.kind==='meet')return wrap(b.cust,`Meeting, ${long(k)}`,`<div class="acts">${act('pen','Edit meeting','medit|'+b.m.id)}${act('x','Cancel meeting','mcan|'+b.m.id,'danger')}</div><h3>Meeting</h3>${facts([['Time',`${t12(b.t)} to ${t12(b.t+b.len)}`],['With',b.m.with_name],['Where',b.where],['Going',b.staff.join(', ')],['Notes',b.m.notes]])}`);
  if(b.kind==='greq'){const pt=String(b.g.notes||'').split(' · ').slice(1).filter(x=>x.trim()),at1=b.g.createdAt&&new Date(String(b.g.createdAt)+(/[zZ]|[+-]\d\d:?\d\d$/.test(String(b.g.createdAt))?'':'Z'));
    return wrap(b.cust,`Group request, ${t12(b.t)}, ${long(k)}`,`<div class="acts">${b.ph?act('phone','Call','gcall|'+b.g.gid):''}${b.em?act('mail','Email','gmail|'+b.g.gid):''}${act('box','Book the rooms','gbook|'+b.g.gid)}${b.g.clientId?act('user','Open client','client|'+b.g.clientId):''}${act('x','Close request','gclose|'+b.g.gid,'danger')}</div><h3>What they asked for</h3>${facts([['Name',b.cust],['Phone',b.ph],['Email',b.em],['Rooms',String(b.g.rooms)],['Players',String(b.pl)],['Occasion',b.occ]])}<div class="pg pre">${pt.map(x=>esc(x.replace(/^Group request:\s*/,'Rooms: '))).join('<br>')||'No notes'}</div>${at1?`<p class="fine">Sent in ${esc(at1.toLocaleString('en-NZ',{weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit',timeZone:'Pacific/Auckland'}))}</p>`:''}`)}
  const ptxt=b.hist?'':b.raw.played_before?(b.raw.previous_game?'They say they\'ve played '+b.raw.previous_game:'They say they\'ve played with us before'):b.raw.played_before===false?'First time with us':'No past games found';
  const cust=b.lock?`<h3>Customer</h3><p class="hint">This is a past customer with no booking in the last 30 days, so their name, phone, email and notes are locked.</p>`:`<h3>Customer</h3>`+facts([['Name',b.cust],['Phone',b.ph],['Email',b.em],['Occasion',b.occ||'Not asked'],['Experience',xpT(b)||b.exT||'Not asked'],['Their note',b.cnote||'None']])+
    `<h3>${b.hist?`Played before, ${b.times||b.hist.length} game${(b.times||b.hist.length)>1?'s':''}`:'Played before'}</h3>`+(b.hist?b.hist.map(([g,d,m,c,t])=>`<div class="pg"><b>${esc(g)}</b> ${esc([d,m&&m+' min',c!=null&&`${c} clue${+c===1?'':'s'}`].filter(Boolean).join(', '))}${t?`<span>${esc(t)}</span>`:''}</div>`).join(''):`<div class="pg">${esc(ptxt)}</div>`)+
    `<h3>About this group</h3><div class="pg">${b.grp?esc(b.grp):'No notes yet'}</div>`+
    (b.raw.clientId&&can('clients')?`<button class="tb more" data-a="do" data-v="client|${b.raw.clientId}">${ic('user',18)}Open client profile</button>`:'');
  const pay='<h3>Payment</h3>'+facts([...(b.lines||(b.games?b.games.map(x=>[x.gname,x.total]):[])).map(([k,v])=>[k,money(v)]),['Total',money(b.total)],['Paid',b.pays||(b.paid>0?money(b.paid):'Nothing yet')],b.inv&&['Invoice',b.inv.t],['Owing',owing(b)?money(owing(b)):b.inv&&!b.inv.done?money(b.left)+' on the invoice':'Nothing']])+(owing(b)?`<button class="tb more" data-a="do" data-v="pay|${b.raw.id}">${ic('card',18)}Take payment</button>`:'');
  if(b.kind==='package')return wrap(b.cust,`Package deal, ${b.pl} players, ${long(k)}`,`<h3>Whole package</h3><div class="acts">${contact(b)}${bills(b)}${group(b)}</div><h3>Just one game</h3><p class="hint">Open a game to move, change or cancel it on its own.</p>${b.games.map(gameBox).join('')}${cust}${pay}<h3>Booking</h3>${facts([...bookedF(b),['Tags',b.tags.join(', ')]])}`);
  if(b.kind==='hire')return wrap(b.game,`Hired out to ${b.cust}`,`<div class="acts">${contact(b)}${bills(b)}${act('pen','Edit details and prices','hedit|'+b.raw.id)}${act('x','Cancel this hire','hcan|'+b.raw.id,'danger')}</div>${noteBox(b)}${b.selfrun?'':staffBox(b)}${cust}<h3>Hire</h3>${facts([['Time out',b.tbc?'To be confirmed':t12(b.out)],['Venue',b.venue],['Venue phone',b.vph],['Getting there',b.drop],['Getting back',b.pick],['Who runs it',b.selfrun?'They run it themselves':b.staff.join(', ')||'No game master yet']])}${pay}<h3>Booking</h3>${facts(bookedF(b))}`);
  return wrap(b.gname,`${b.cust}, ${t12(b.t)}, ${long(k)}`,`<div class="acts">${contact(b)}${bills(b)}${moves(b)}${b.kind==='waitlist'?act('heart','Add to game wishlist','wish|'+b.raw.id):group(b)}${answer(b)}</div>
   ${noteBox(b)}${staffBox(b)}${cust}
   <h3>Booking</h3>${facts([['Time',`${t12(b.t)} to ${t12(b.t+b.len)}`],['Players',String(b.pl)],...bookedF(b)])}
   ${pay}${tagBox(b)}${afterBox(b)}`);
}
function freeTimes(r){return slots(S.day,r.id).filter(t=>(S.day!==TODAY||t>NOW)&&!block(r,t))}
function quickSheet(id){
  const r=R(id),hire=`<button class="tb pri more" data-a="hire" data-v="${id}">Open the hire form</button>`;
  if(r.type==='off')return wrap('Hire out '+r.name,long(S.day),`<p class="hint">This one goes out to the customer, so it needs the hire form: venue, drop off, pick up and price.</p>${hire}`);
  const f=S.day<TODAY?[]:freeTimes(r).filter(t=>t!==S.time),pk=S.time!=null&&!noDay(S.time)&&!block(r,S.time),none=slots(S.day,r.id).length;
  const row=(l,v,lab)=>`<div class="slot">${l}<button class="tb pri" data-a="walk" data-v="${v}" data-r="${id}" aria-label="Book ${lab}">Book</button><button class="tb" data-a="send" data-v="${v}" data-r="${id}" aria-label="Send a link for ${lab}">Send link</button></div>`;
  return wrap('Quick book '+r.name,'Free times '+(S.day===TODAY?'today':'on '+long(S.day)),`${pk?`<h3>The time you picked</h3>${row(`<span class="big">${hm(S.time)} ${ap(S.time)}</span>`,S.time,t12(S.time))}<h3>Other free times</h3>`:''}${f.length?f.map(t=>row(`<span class="big">${hm(t)} ${ap(t)}${MV[S.day+id+t]!=null?`<small style="display:block;font-size:.62em;font-weight:600">moved from ${tm(MV[S.day+id+t])}</small>`:''}</span>`,t,t12(t))).join(''):`<div class="empty">${isShut(S.day)?'BtB is closed that day.':S.day<TODAY?'That day has passed.':pk?'No other usual times are free.':none?'No usual times are free.':'No usual times are set for this day.'}</div>`}<h3>Any other time</h3>${row('<input type="time" id="anyT" aria-label="Any other time">','any','another time')}${r.type.includes('off')?`<h3>Hire it out instead</h3>${hire}`:''}`);
}
function roomSheet(id){
  const o=roomNow(R(id)),r=o.r,all=flat(S.day).filter(b=>b.room===id).sort((a,b)=>a.t-b.t),td=S.day===TODAY,rs=roomReset(id),n=td&&all.find(b=>uc(b)),u=n&&uc(n),sd=td&&all.map(b=>[b,dc(b)]).filter(x=>x[1]).at(-1),B=(a,v,i,l)=>`<button data-a="${a}" data-v="${v}">${ic(i)}${l}</button>`;
  return wrap(r.name,[o.s,...[o.e,o.x].filter(Boolean).map(t=>t[0].toLowerCase()+t.slice(1))].join(', '),`<div class="acts">${own()?'':B('quick',id,'plus','Quick book')}${rs?rs.ok?td?B('undo','r|'+id,'undo','Mark as not reset'):'':B('pressR',id,'fresh','Reset checklist'):''}${u?u.ok?B('undo','u|'+id,'adown','Mark as not set up'):B('press','u|'+n.id,'tick','Set up checklist'):''}${sd&&!sd[1].ok?B('press','d|'+sd[0].id,'moon','Shut down room'):''}${B('page','control','pad','Control Room')}${B('page','tasks','list','Task Hub')}</div>${rs&&!rs.ok&&backNote(id)?`<div class="say staff"><b>Not reset, sent back:</b> ${esc(backNote(id))}</div>`:''}<h3>${td?"Today's games":'Games that day'}</h3>${all.length?facts(all.map(b=>[t12(b.t),`${b.cust}, ${b.pl} players, ${b.kind==='waitlist'?'on the waitlist':by(b)}`])):'<p>No games booked.</p>'}`);
}
/* send a room back: the same two questions Task Hub asks */
function undoSheet(v){
  const[k,id]=v.split('|'),nm=R(id).sn,w=k==='r'?'not reset':'not set up';
  return wrap(`${nm}: ${w}`,'Puts it back on the list to be done.',`<h3>What's wrong?</h3><div class="addn"><input class="noteIn" id="undoWhy" data-g="${v}" placeholder="Like: padlock left open" aria-label="What's wrong?" autocomplete="off"></div>
   <div class="tog qk">${['Something was missed','Marked done by mistake'].map(t=>`<button data-a="uwhy" data-v="${t}">${t}</button>`).join('')}</div>
   <h3>Who should fix it?</h3><div class="tog">${[{id:''},...staff].map(s=>`<button data-a="uwho" data-v="${s.id}" aria-pressed="${S.uw===s.id}">${s.id?esc(staffName(s.id)):'Anyone'}</button>`).join('')}</div>${S.uw&&S.uw!==uid()?`<p class="fine">${esc(staffName(S.uw))} gets a notification on their phone.</p>`:''}
   <button class="tb pri more" data-a="undoGo" data-v="${v}">Mark as ${w}</button>`);
}
async function sendBack(k,id,why,to){
  const me=currentUser?.staffId||null,note=`Sent back by ${staff.find(s=>s.id===me)?.name||'staff'}: ${why}`,J=async r=>{if(!r.ok)throw new Error(await r.text());const x=await r.json();if(!x.length)throw new Error('your login can\'t change that one');return x};
  if(k==='r'){const t=resetInfo.templateByGame[id];if(!t)throw new Error('this room has no reset checklist');
    await J(await fetch(`${SB_URL}/rest/v1/cl_runs`,{method:'POST',headers:{...H(),'Prefer':'return=representation'},body:JSON.stringify({template_id:t.id,template_name:t.name,kind:'reset',owners_only:false,area_id:t.area_id,game_id:id,run_date:nzToday(),auto:false,assigned_staff_id:to||null,created_by:me,note})}));
  }else for(let i=0;i<6;i++){ // the set up is opened again, the way Task Hub's "Edit answers" does it
    flush();const n=flat(TODAY).filter(b=>b.room===id).find(b=>uc(b)),c=n&&uc(n);if(!c||!c.ok)break;
    const run=setupDoneFor(n.raw);if(!run)break;
    await J(await fetch(`${SB_URL}/rest/v1/cl_runs?id=eq.${run.id}`,{method:'PATCH',headers:{...H(),'Prefer':'return=representation'},body:JSON.stringify({status:'in_progress',completed_by:null,completed_at:null,assigned_staff_id:to||null,note})}));
    await loadResetInfo();
  }
  if(to&&to!==me)fetch(`${SB_URL}/functions/v1/btb-notify`,{method:'POST',headers:H(),body:JSON.stringify({staffIds:[to],title:k==='r'?'Room not reset':'Room not set up',body:`${R(id).name}: ${why}`,url:'task_hub.html'})}).catch(()=>{});
  await loadResetInfo();
}
/* search: every page in the app, things to do, bookings and customers. Name, where it lives, icon, other words people might type, where it opens, who can see it */
const u1=(u,ok)=>[()=>window.open(u,'_blank'),ok],bt=k=>[()=>BT[k][4](),()=>can(k)],st=(p,ok)=>[()=>settings(p),()=>can('settings')&&(!ok||ok())];
const PG=[
 ['Check booking slots','Website','cal','slot checker times available availability free online what customers see',...u1('../book/booking_widget.html?check=1',mgr)],
 ...[['Staff Portal','','people','team roster'],['My week','Staff Portal','people','days off shifts'],['My hours','Staff Portal','clock','timesheet clock pay'],['Roster','Staff Portal','people','shifts staff week'],['Timesheets','Staff Portal','clock','hours pay wages approve'],['Staff','Staff Portal','people','team gm game masters'],['My profile','Staff Portal','user','pin password'],['My documents','Staff Portal','bill','contract'],['Game wishlist','Staff Portal','heart','']].map(x=>[...x,...bt('staff')]),
 ['Logins and roles','Staff Portal','user','password access permissions',()=>{location.href='staff_portal.html#logins'},admin],
 ['Receipts','','cam','snap photo expense purchase',...bt('receipts')],['Invoices','','bill','bill owing',...bt('invoices')],['Clients','','user','customers people',...bt('clients')],['Client inbox','','mail','messages email',...u1('clients_mobile.html',()=>can('clients'))],
 ...[['Reports','','chart','money sales'],['Revenue','Reports','chart','sales money takings'],['Outstanding balances','Reports','chart','owing unpaid money'],['Voucher summary','Reports','gift','gift vouchers'],['Payment methods','Reports','chart','cash eftpos'],['Products sold','Reports','chart','shop sales'],['Bookings list','Reports','chart','all bookings'],['Bookings by day','Reports','chart','week busiest'],['Bookings by time slot','Reports','chart','slots times busiest'],['Occasions','Reports','chart','birthday hen stag'],['No-shows','Reports','chart','cancelled'],['Customer list','Reports','chart','clients'],['Booking sources','Reports','chart','where from online phone'],['Bookings per GM','Reports','chart','staff game master']].map(x=>[...x,...bt('reports')]),
 ...[['POS','','card','till sale shop payment pay eftpos'],['Vouchers','POS','gift','gift check use redeem'],['Refund','POS','card','money back'],['Quick sale','POS','card','shop till']].map(x=>[...x,...bt('pos')]),
 ['Waiver','','tick','sign form',...bt('waiver')],['Control Room','','pad','clues timer run game',...bt('control')],['Front desk','','bell','reception',...bt('desk')],['Cash-up','Front desk','card','end of day till count money',...bt('desk')],
 ...[['Task Hub','','tick','jobs tasks'],['To-dos','Task Hub','tick','jobs tasks list'],['Checklists','Task Hub','list','set up reset shut down'],['Issues','Task Hub','tick','broken repair fix'],['Health and safety','Task Hub','tick','incident accident first aid'],['History','Task Hub','list','done past']].map(x=>[...x,...bt('tasks')]),
 ['Plugs and cameras','','plug','smart devices lights',...bt('plugs')],['Booking page','','cal','online website widget',...u1('../book/booking_widget.html')],['Gift voucher page','Public pages','gift','request buy online gift card',...u1('/book/gift_voucher_request.html')],['Game wishlist page','Public pages','heart','request',...u1('../book/game_wishlist_form.html')],['Escape Room Portable','Public pages','web','portable website',...u1('https://escaperoomportable.co.nz/__version-1/home/')],
 ['Activity log','','list','history who changed',...bt('log')],['Help','','help','guide manual how',...bt('help')],
 ['My view','','gear','compact full look screen',()=>open('view'),()=>true],['Your buttons','My view','pen','top bottom bar more menu',()=>open('bars'),()=>true],['Old look','','undo','back calendar before previous switch',()=>oldLook(),()=>true],
 ['Settings','','gear','options',...bt('settings')],['Games','Settings','gear','rooms prices',...st('pGames')],['Products','Settings','card','prices stock shop',...st('pProducts')],['POS categories','Settings','card','home screen buttons',...st('pPOSCat')],['Card surcharge','Settings','card','fee eftpos',...st('pSurcharge')],['Tags','Settings','gear','labels',...st('pTags')],['Statuses','Settings','gear','enquiry stages',...st('pStatuses')],['Shift times','Settings','clock','staff hours routine roster',...st('pShiftTimes')],['Training levels','Settings','people','skills',...st('pTraining')],
 ['Booking config','Settings','gear','settings slots times opening hours closed days rules',...st('pConfig',admin)],['Pricing presets','Settings','gear','prices',...st('pPricingPresets',admin)],['Page text','Settings','web','booking page words wording',...st('pPageText',admin)],['Personalised','Settings','gift','occasion add ons extras birthday',...st('pPersonalised',admin)],['Email templates','Settings','mail','wording',...u1('clients.html?templates=1',admin)],['Errors','Settings','gear','app problems bugs',...st('pErrors',mgr)],['About','Settings','help','version',...st('pAbout')],
 ['Reviews','Website','web','',...u1('site_reviews.html',mgr)],['Room pages','Website','web','',...u1('site_rooms.html',mgr)],['FAQs','Website','web','questions',...u1('site_faqs.html',mgr)],['Business details','Website','web','address phone hours',...st('pBusiness',mgr)],['Website photos','Website','web','pictures images',...st('pSitePhotos',mgr)],['Website wording','Website','web','text',...st('pSiteText',mgr)]];
const pgOk=x=>{try{return!x[5]||!!x[5]()}catch(e){return false}};
const DO=[['New booking','cal','add book game','w'],['New package deal','box','add book','p'],['New meeting','people','add appointment','m'],['New gift voucher','gift','add sell','g']];
let q='',DB={q:'',cl:[],bk:[]},qt;
const low=t=>String(t??'').toLowerCase();
const rank=(name,extra,w)=>{const a=low(name),b=low(extra),ws=(a+' '+b).split(/[^a-z0-9@.]+/);if(!w.every(x=>ws.some(y=>y.startsWith(x))||x.length>2&&a.includes(x)))return 0;return a.startsWith(w.join(' '))?4:w.every(x=>a.split(/[ -]+/).some(y=>y.startsWith(x)))?3:w.every(x=>a.includes(x))?2:1};
const sRow=(a,v,i,t,d,x='')=>`<button class="fr" data-a="${a}" data-v="${esc(v)}" ${x}>${ic(i,21)}<span><b>${esc(t)}</b>${d?` ${esc(d)}`:''}</span></button>`;
const words=()=>low(q).trim().split(/[\s-]+/).filter(Boolean).map(x=>x.length>3?x.replace(/s$/,''):x);
/* customers and their bookings on any date come from the database, a moment after you stop typing */
function ask1(){clearTimeout(qt);const at=q;if(low(q).trim().length<2)return;qt=setTimeout(async()=>{
  try{const w=words(),num=csPhone(q),l=await csLoad(),hit=l.filter(c=>num.length>4&&csPhone(c.phone).includes(num)||w.length&&w.every(x=>low([c.first_name,c.last_name,c.company,c.email,c.email2].filter(Boolean).join(' ')).split(/[^a-z0-9@.]+/).some(y=>y.startsWith(x)))).slice(0,5);let bk=[];
    if(hit.length){const r=await fetch(`${SB_URL}/rest/v1/game_bookings?client_id=in.(${hit.map(c=>c.id).join(',')})&status=not.in.(cancelled,abandoned,group_request,enquiry)&select=id,client_id,booking_date,slot_time,game_name&order=booking_date.desc&limit=12`,{headers:H()});if(r.ok)bk=await r.json()}
    if(at!==q||sheet?.[0]!=='find')return;DB={q,cl:hit,bk:bk.map(b=>[b.booking_date,b.id,sname(b.game_name),csFullName(hit.find(c=>c.id===b.client_id)||{}).split(' ')[0],mins(b.slot_time)])};const y=$('sb').scrollTop;$('sb').innerHTML=results();$('sb').scrollTop=y}catch(e){console.warn('Search:',e.message)}},250)}
function results(){
  const w=words();
  if(!w.length)return`<h3>Go straight to</h3><div class="acts">${['staff','receipts','clients','invoices','tasks','settings'].filter(can).map(k=>`<button data-a="page" data-v="${k}">${ic(BT[k][1])}${BT[k][0]}</button>`).join('')}</div>`;
  const top=(l,f)=>l.map(x=>[f(x),x]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]),grp=(h,l)=>l.length?`<h3>${h}</h3>${l.join('')}`:'';
  const pages=top(PG.filter(pgOk),x=>rank(x[0],x[1]+' '+x[3],w)).slice(0,8).map(x=>sRow('goto',String(PG.indexOf(x)),x[2],x[0],x[1]&&'in '+x[1]));
  const dos=[...top(DO,x=>rank(x[0],x[2],w)).map(([l,i,,a])=>sRow('newf',a,i,l,'')),...top(ROOMS.filter(o=>!own()&&o.type!=='off'),o=>rank(o.sn,o.name,w)>1).slice(0,2).map(o=>sRow('quick',o.id,'plus','Quick book '+o.sn,'on '+long(S.day)))];
  const num=q.replace(/\D/g,''),bk=new Map(),mine=DB.q===q?DB:{cl:[],bk:[]};
  for(const k of idx().keys())for(const b of dayList(k)){if(b.lock||b.kind==='meet')continue;
    const gn=b.kind==='package'?'Package deal':b.kind==='hire'?b.game:b.sn,all=b.games?gn+' '+b.games.map(x=>x.sn).join(' '):gn,ppl=[b.cust,b.em].filter(Boolean).join(' '),hit=num.length>2&&String(b.ph||'').replace(/\D/g,'').includes(num)||rank(ppl,'',w);
    if(hit||rank(ppl+' '+all,(b.occ||'')+' '+b.staff.join(' ')+' '+({request:'request',timereq:'request',greq:'request',waitlist:'waitlist'}[b.kind]||''),w))bk.set((b.raw||{}).id||b.id,[k,b.raw?b.raw.id:b.id,gn,first(b),b.t])}
  mine.bk.forEach(x=>{if(![...idx().values()].some(l=>l.some(b=>b.id===x[1]&&bk.has((b.groupId&&find(b.id).pkg?.raw.id)||b.id))))bk.set(x[1],x)});
  const bl=[...bk.values()].sort((a,b)=>(a[0]<TODAY)-(b[0]<TODAY)||(a[0]<TODAY?b[0].localeCompare(a[0]):a[0].localeCompare(b[0]))||a[4]-b[4]).slice(0,6);
  const books=bl.map(([k,id,gn,c,t])=>sRow('gob',k+'|'+id,'cal',gn,`${c}, ${mdate(k)}${dt(k).getFullYear()===dt(TODAY).getFullYear()?'':' '+dt(k).getFullYear()}, ${tm(t)}`)),cl=mine.cl.map(c=>sRow('do','client|'+c.id,'user',csFullName(c)||'No name',c.phone||c.email||''));
  const g=[[pages,'Pages'],[dos,'Do something'],[cl,'Customers'],[books,'Bookings']];if(cl.length&&!pages.length)g.unshift(...g.splice(2,2));
  return g.map(([l,h])=>grp(h,l)).join('')||`<p class="none">${mine===DB||low(q).trim().length<2?`Nothing found for "${esc(q.trim())}". Try a page, a room, a name or a phone number.`:'Looking...'}</p>`;
}
const FT={walkinForm:'New booking',pkgForm:'New package deal',meetForm:'Meeting'},BXT={res:'Reschedule',can:'Cancel booking',chg:'Change game or split rooms',hire:'Edit hire'};
const inForm=()=>['walkinForm','pkgForm','meetForm'].find(i=>document.getElementById(i).style.display!=='none');
const formWrap=(t,sub)=>wrap(t,sub,'<slot name="form"></slot>').replace('class="sheet"','class="sheet formsheet"');
const SH={
 more:([id])=>bookingSheet(id),quick:([id])=>quickSheet(id),room:([id])=>roomSheet(id),
 undo:([v])=>undoSheet(v),form:([f])=>formWrap(FT[f],f==='meetForm'?'':long(S.day)),box:([k,id])=>{const b=bookings.find(x=>x.id===id)||{};return formWrap(k==='can'&&b.isRequest?'Turn down request':BXT[k],[sname(b.name),b.customer,b.time&&t12(mins(b.time))].filter(Boolean).join(', '))},
 find:()=>`<div class="veil fv" data-a="veil"><div class="sheet fs" role="dialog" aria-modal="true" aria-label="Search"><div class="sh">${ic('find',22)}<input id="findIn" type="search" enterkeyhint="go" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Page, room or name" aria-label="Search pages, bookings and customers" value="${esc(q)}"><button class="ib" data-a="close" id="xBtn" aria-label="Close">${ic('x')}</button></div><div class="sb" id="sb">${results()}</div></div></div>`,
 view:()=>{const m=vmode();return wrap('My view',"Only changes what you see. Nothing is lost.",`<div class="vw">${[['full','Full','Every detail on the screen'],['compact','Compact','Just what you need, tap for the rest']].map(([v,l,d])=>`<button data-a="vmode" data-v="${v}" aria-pressed="${m===v}"><b>${l}</b>${d}</button>`).join('')}</div>
  <h3>Size</h3><div class="vw sz">${Object.entries(SZ).map(([k,[l]])=>`<button data-a="size" data-v="${k}" aria-pressed="${S.size===k}"><b>${l}</b></button>`).join('')}</div>
  <h3>${m?'Or choose each part':'Your own mix'}</h3>${VL.map(([k,l,d])=>`<button class="sw" role="switch" aria-checked="${!!S.v[k]}" data-a="vset" data-v="${k}"><span><b>${l}</b>${d}</span><i></i></button>`).join('')}
  <h3>Your buttons</h3><button class="tb more" data-a="bars">${ic('pen',18)}Choose top, bottom or More</button>
  <h3>Rooms</h3><button class="sw" role="switch" aria-checked="${!S.rc}" data-a="rc"><span><b>Room boxes</b>Or press "Rooms today" on the calendar to open and close them.</span><i></i></button><h3>Boxes to show first</h3><div class="tog">${[[4,'4'],[6,'6'],[99,'All']].map(([v,l])=>`<button data-a="vtiles" data-v="${v}" aria-pressed="${S.v.tiles===v}">${l}</button>`).join('')}</div>
  <p class="always"><b>These always show:</b> a room that's not reset, money owing, a game with no game master, and anything new.</p>`)},
 new:()=>wrap('Add something new',long(S.day),`<div class="acts">${[['cal','Booking','w'],['box','Package deal','p'],['people','Meeting','m'],['gift','Gift voucher','g']].map(([i,l,v])=>`<button data-a="newf" data-v="${v}">${ic(i)}${l}</button>`).join('')}</div>`),
 nav:()=>wrap('More pages','',`<div class="acts">${bMore().map(k=>`<button ${bAct(k)}>${ic(BT[k][1])}${BT[k][0]}${k==='clients'&&cmsgs()?` (${esc(cmsgs())})`:''}</button>`).join('')}</div><button class="tb more" data-a="bars">${ic('pen',18)}Choose your buttons</button><button class="tb more" data-a="oldlook">${ic('undo',18)}Back to the old look</button>`),
 bars:()=>{const row=(k,at,i)=>`<div class="bt"><b>${ic(BT[k][1],19)}${BT[k][0]}</b>${i>0?`<button class="mv" data-a="bup" data-v="${k}" aria-label="Move ${BT[k][0]} earlier">${ic('up',18)}</button>`:''}<div class="sg" role="group" aria-label="Where ${BT[k][0]} goes">${[['top','Top'],['bot','Bottom'],['more','More']].map(([v,l])=>`<button data-a="bset" data-v="${k}|${v}" aria-pressed="${at===v}">${l}</button>`).join('')}</div></div>`,
  sec=(h,l,at)=>`<h3>${h}</h3>${l.map((k,i)=>row(k,at,at==='more'?0:i)).join('')||'<p class="hint">Nothing here at the moment.</p>'}`;
  return wrap('Your buttons','Only changes your own screen.',sec(`Top bar, ${bTop().length} of ${HOLD}`,bTop(),'top')+sec(`Bottom bar, ${bBot().length} of ${HOLD}`,bBot(),'bot')+`<p class="always"><b>Calendar and More</b> always stay in the bottom bar, so you can always get back.</p>`+sec('In More',bMore(),'more')+`<button class="tb more" data-a="breset">${ic('undo',18)}Back to the usual buttons</button>`)},
 help:()=>{const on=flat(TODAY).filter(b=>b.kind==='booking'&&b.t<=NOW+10&&NOW<b.t+b.len+10).map(b=>b.gname),l=uniq([...on,...ROOMS.map(r=>r.name)]);return wrap('Ask for help','Pick where you are. Everyone at work gets an alert.',`<div class="acts">${l.map(n=>`<button class="${on.includes(n)?'danger':''}" data-a="helpgo" data-v="${esc(n)}">${ic('bell')}${esc(sname(n))}</button>`).join('')}<button data-a="helpgo" data-v="Front desk">${ic('bell')}Front desk</button></div>`)},
 me:()=>wrap(currentUser?.name||'You','',`<div class="acts"><button data-a="view">${ic('gear')}My view</button><button data-a="oldlook">${ic('undo')}Old look</button>${['staff','control','desk','plugs'].filter(can).map(k=>`<button ${bAct(k)}>${ic(BT[k][1])}${BT[k][0]}</button>`).join('')}${act('cal','Booking page','bpage|')}${act('gift','Gift voucher','gpage|')}${act('exit','Sign out','out|')}</div><p class="fine">BtB App v${esc(typeof BUILD_VERSION!=='undefined'?BUILD_VERSION:'')}, new look v${VERSION}</p>`)
};
function open(name,...a){if(!sheet)back=root.activeElement?.dataset?.a?{a:root.activeElement.dataset.a,v:root.activeElement.dataset.v}:null;sheet=[name,a];S.menu=false;$('toast').innerHTML='';draw();drawSheet(0,{});$('over').querySelector('.sheet')?.classList.add('go');if(!['form','box'].includes(name))$('xBtn')?.focus()}
const typed=()=>Object.fromEntries(qa('.noteIn,#anyT').filter(i=>i.value).map(i=>[i.id,i.value]));
function drawSheet(top,keepT=typed()){flush();const y=top??$('sb')?.scrollTop??0,fe=root.activeElement,f=top==null&&fe?.id,fd=top==null&&fe?.closest?.('#over')&&fe.dataset?.a?{...fe.dataset}:null,h=sheet?SH[sheet[0]](sheet[1]):'';if(sheet&&!h)sheet=null;$('over').innerHTML=h;$('col').inert=!!sheet;$('toast').style.bottom=sheet?'14px':'';for(const i in keepT)if($(i))$(i).value=keepT[i];if($('sb'))$('sb').scrollTop=y;if(f&&$(f)&&/^(INPUT|SELECT)$/.test($(f).tagName))$(f).focus();else if(fd)[...$('over').querySelectorAll('[data-a]')].find(x=>['a','v','g','k'].every(k=>x.dataset[k]===fd[k]))?.focus({preventScroll:true})}
function close(){
  if(sheet?.[0]==='form'){const f=inForm();if(f==='walkinForm')toggleWalkin();else if(f==='pkgForm')togglePkg();else if(f)closeMeetForm()}
  if(sheet?.[0]==='box'){[rescheduleOpenIds,cancelOpenIds,changeGameOpenIds].forEach(s=>s.clear());if(sheet[1][0]==='hire'){hireEditId=null;hireDraft=null}boxEl().innerHTML=''}
  sheet=null;drawSheet();const b=back;back=null;if(b)qa(`#app [data-a="${b.a}"]`).find(e=>e.dataset.v===b.v)?.focus({preventScroll:true});
}
let tt;const toast=m=>{$('toast').innerHTML=`<div>${esc(m)}</div>`;clearTimeout(tt);tt=setTimeout(()=>{if(root)$('toast').innerHTML=''},4200)};

/* ---- the old page's own forms, shown inside this look ---- */
const boxEl=()=>document.getElementById('ncBox');
const BX={res:()=>rescheduleOpenIds,can:()=>cancelOpenIds,chg:()=>changeGameOpenIds};
function box(k,id){const b=bookings.find(x=>x.id===id);if(!b)return;Object.values(BX).forEach(f=>f().clear());BX[k]().add(id);if(k==='can'&&window.btbDeposits)btbDeposits.forget(id);
  const el=buildCard(b).querySelector('#'+CSS.escape({res:'rescheduleBox-',can:'cancelBox-',chg:'changeGameBox-'}[k]+id));if(!el)return;boxEl().innerHTML='';boxEl().appendChild(el);open('box',k,id)}
function hireBox(){const f=bookings.find(x=>x.id===hireEditId);if(!f)return;boxEl().innerHTML='';boxEl().appendChild(buildHireEditor(hireMembersOf(f)));if(sheet?.[0]!=='box')open('box','hire',f.id)}
function forms(){const f=inForm();if(!live)return;if(f){if(sheet?.[0]!=='form'||sheet[1][0]!==f)open('form',f)}else if(sheet?.[0]==='form'){sheet=null;drawSheet()}}

/* ---- draw ---- */
function draw(){
  flush();
  $('hiName').textContent='Hi '+myName();$('meBtn').textContent=(myName()[0]||'?').toUpperCase();$('hiL').textContent=long(TODAY);$('hiS').textContent=mdate(TODAY);
  $('pills').hidden=!bTop().length;$('pills').innerHTML=bTop().map(k=>`<button type="button" ${bAct(k)}>${BT[k][0]}</button>`).join('');
  $('main').className=S.mode==='sched'?'sch':'';
  $('main').innerHTML=S.mode==='sched'?schedHtml():`<div class="left">${datesHtml()}${roomsHtml()}</div><div class="right">${tixHtml()}</div>`;
  $('nav').innerHTML=`<button aria-current="page" data-a="home"><em>${ic('cal',22)}</em>Calendar</button>`+bBot().map(k=>`<button ${bAct(k)} class="${k==='new'?'plus':''}"><em>${ic(BT[k][1],22)}</em>${BT[k][2]||BT[k][0]}</button>`).join('')+`<button data-a="nav"><em>${ic('menu',22)}</em>More</button>`;
  mark();watch();stick();
}
/* something changed underneath (a save, another device, the clock): draw again without losing your place or what you're typing */
let rq;function redraw(){if(!live||rq)return;rq=requestAnimationFrame(()=>{rq=0;if(!live)return;const a=root.activeElement;if(!(a&&a.id==='fT')&&!sw?.on)draw();if(sheet&&['more','room','quick'].includes(sheet[0]))drawSheet()})}
let ly=0;
function hdr(up){$('top').classList.toggle('up',up);$('scroll').style.setProperty('--hh',(up?0:$('top').offsetHeight)+'px')}
/* the day name at the top of the list also gets a Today button */
function stick(){if(S.mode!=='sched')return;const y=$('scroll').getBoundingClientRect().top+($('top').classList.contains('up')?0:$('top').offsetHeight)+2;let c=null;const H=qa('.dh');for(const h of H)if(h.parentElement.getBoundingClientRect().top<=y)c=h;H.forEach(h=>h.classList.toggle('stuck',h===c))}
function build(){
  host=document.createElement('div');host.id='ncHost';host.innerHTML='<div slot="past" id="ncPast"></div><div slot="form" id="ncForms"><div id="ncBox"></div></div>';root=host.attachShadow({mode:'open'});
  root.innerHTML=`<link rel="stylesheet" href="${window.btbLookCss||'btb_calendar_new.css?v='+VERSION}"><div class="app" id="app"><div class="col" id="col"><div class="scroll" id="scroll">
    <header class="top" id="top"><div class="logo" aria-hidden="true">BtB</div><div class="hi"><b id="hiName"></b><span class="dl" id="hiL"></span><span class="ds" id="hiS"></span></div>
    <button class="srch" id="srchBtn" type="button" data-a="find" aria-label="Search pages, bookings and customers" aria-haspopup="dialog">${ic('find',22)}<span>Search pages, bookings, customers</span></button>
    <button class="round help" type="button" data-a="help" aria-label="Ask for help">${ic('help',28)}</button><button class="round" id="meBtn" type="button" data-a="me" aria-label="Your profile menu"></button></header>
    <slot name="past"></slot><slot name="timer"></slot><div class="pills" id="pills"></div><main id="main"></main></div>
    <nav class="nav" aria-label="Go to"><div id="nav"></div></nav></div><div id="over"></div><div class="sr" id="live" role="status" aria-live="polite"></div><div class="toast" id="toast" role="status" aria-live="polite"></div></div>`;
  // v1.1.2: until the styles are in, an 'Opening your calendar' note covers it. If they can't be loaded, or take over 5 seconds, it shows anyway
  const cover=document.createElement('div');cover.id='ncOpening';cover.setAttribute('role','status');cover.style.cssText='position:fixed;inset:0;z-index:301;background:#f4f6f8;color:#111827;font-family:inherit';
  cover.innerHTML='<div style="background:#1a1035;color:#fff;font-size:22px;font-weight:800;letter-spacing:2px;text-align:center;padding:16px">BtB APP</div><div style="padding:48px 20px;text-align:center;font-size:17px;font-weight:700">Opening your calendar…</div>';
  const uncover=()=>{clearTimeout(coverT);cover.remove();host.style.visibility='';if(live){setSize();hdr(false)}},coverT=setTimeout(uncover,5000);
  host.style.visibility='hidden';document.body.append(host,cover);wire();const css=root.querySelector('link');css.addEventListener('load',uncover);css.addEventListener('error',uncover);
}

/* ---- what each button does. Saves all go through the old calendar's own functions ---- */
const bk=id=>bookings.find(b=>b.id===id);
const GO={
 call:id=>callCustomer(id),text:id=>{const b=bk(id);if(b?.customerPhone)location.href='sms:'+String(b.customerPhone).replace(/[^\d+]/g,'')},email:id=>emailCustomer(id),
 pos:id=>openInPOS(id),pay:id=>openInPOS(id,true),inv:id=>window.open('invoices.html?booking='+encodeURIComponent(id),'_blank'),tinv:id=>textInvoiceForm(id),conf:id=>openConfirmEmail(id),
 control:id=>openInControlRoom(id),waiver:id=>window.open('../book/waiver.html?booking_id='+encodeURIComponent(id),'_blank'),wish:id=>openWishlistForm(id),client:id=>{location.href='clients.html?client='+encodeURIComponent(id)},
 res:id=>box('res',id),chg:id=>box('chg',id),can:id=>box('can',id),group:id=>{if(sheet)close();startAddToGroup(id)},
 tacc:id=>answerTimeRequest(id,'accept'),tsug:id=>answerTimeRequest(id,'suggest'),tdec:id=>answerTimeRequest(id,'decline'),wyes:id=>confirmWaitlistBooking(id),wno:id=>removeWaitlist(id),
 hedit:id=>startHireEdit(id),hcan:id=>cancelHire(id),gbook:id=>{if(sheet)close();bookGroupRequest(id)},gclose:id=>closeGroupRequest(id),
 gcall:id=>{const g=groupRequests.find(x=>x.gid===id);if(g)location.href='tel:'+g.phone.replace(/[^\d+]/g,'')},gmail:id=>emailGroupRequest(id),
 medit:id=>{if(sheet)close();openMeetForm(id)},mcan:id=>cancelMeeting(id),unlock:()=>window.btbPast&&btbPast.open(),
 bpage:()=>window.open('../book/booking_widget.html','_blank'),gpage:()=>window.open('/book/gift_voucher_request.html','_blank'),out:()=>doLogout()
};
const A={
 do(v){const i=v.indexOf('|');GO[v.slice(0,i)](v.slice(i+1))},
 page(k){if(k!=='new'&&sheet)close();BT[k][4]()},
 press(v){const[k,id]=v.split('|'),{b,k:day}=find(id),c=b&&at(day,()=>({r:rc,u:uc,d:dc}[k](b)));if(c)c.press()},pressR(id){const c=roomReset(id);if(c)c.press()},
 undo(v){S.uw='';if(sheet){sheet=['undo',[v]];drawSheet(0,{});$('xBtn').focus()}else open('undo',v)},
 uwhy(v){$('undoWhy').value=v},uwho(v){S.uw=v;drawSheet()},
 async undoGo(v,e){const[k,id]=v.split('|'),n=$('undoWhy'),t=n.value.trim();if(!t){toast("Say what's wrong first, so they know what to fix.");n.focus();return}
  if(S.busy)return;S.busy=1;try{await sendBack(k,id,t,S.uw);close();redraw();toast(`${R(id).sn} is marked as ${k==='r'?'not reset':'not set up'}.`)}catch(x){toast('Not saved: '+x.message)}finally{S.busy=0}},
 bars(){if(sheet){sheet=['bars',[]];drawSheet(0);$('xBtn').focus()}else open('bars')},
 bset(v){const[k,to]=v.split('|'),was=bTop().includes(k)?'top':bBot().includes(k)?'bot':'more';if(was===to)return;
  if(to==='top'&&!S.v.pills){S.v.pills=1;S.bar.top=[]}
  if(to!=='more'&&S.bar[to].length>=HOLD){toast(`The ${to==='top'?'top':'bottom'} bar holds ${HOLD}. Move one out of it first.`);return}
  S.bar.top=S.bar.top.filter(x=>x!==k);S.bar.bot=S.bar.bot.filter(x=>x!==k);if(to!=='more')S.bar[to].push(k);
  if(!S.bar.top.length)S.v.pills=0;keep();draw();drawSheet();hdr(false)},
 bup(v){for(const l of[S.bar.top,S.bar.bot]){const i=l.indexOf(v);if(i>0)[l[i-1],l[i]]=[l[i],l[i-1]]}keep();draw();drawSheet()},
 breset(){S.bar=BAR0();S.v.pills=S.v.words?1:0;keep();draw();drawSheet();toast('Back to the usual buttons.')},
 find(){q='';DB={q:'',cl:[],bk:[]};open('find');$('findIn').focus()},goto(v){close();PG[+v][4]()},gob(v){const i=v.indexOf('|');close();jump(v.slice(0,i),v.slice(i+1))},
 home(){const n=news().find(x=>!S.went.includes(x.id));if(n){S.went.push(n.id);jump(n.k,n.id);return}S.went=[];leave();S.mode='cal';setDay(TODAY);draw();$('scroll').scrollTo({top:0})},
 day(v){if(v!==S.day)leave();setDay(v);draw()},today(){leave();setDay(TODAY);draw()},
 month(){S.month=!S.month;draw()},
 step(v){if(S.month){const d=dt(S.view);S.view=key(new Date(d.getFullYear(),d.getMonth()+ +v,1))}else S.view=add(S.view,7*v);draw();root.querySelector('.days').classList.add(v>0?'fromR':'fromL')},
 fmenu(){S.menu=!S.menu;draw()},filter(v){S.filter=v;S.time=null;S.menu=false;draw()},
 time(v){if(v==='any'){const m=/^(\d+):(\d+)/.exec($('fT').value);if(!m){$('fT').focus();return}v=m[1]*60+ +m[2]}S.time=+v;S.menu=false;draw()},notime(){S.time=null;draw()},
 size(v){S.size=v;keep();setSize();draw();hdr(false);drawSheet()},
 sched(){S.mode='sched';S.menu=false;draw();$('scroll').scrollTop=0;hdr(false)},cal(){S.mode='cal';S.menu=false;S.view=S.day;draw();$('scroll').scrollTop=0;hdr(false)},
 sf(v){S.sf=v;S.menu=false;draw()},span(){S.span+=14;draw()},totop(){$('scroll').scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})},
 sopen(v,e){const{k,g,to}=e.dataset;if(k!==S.day){leave();setDay(k)}S.pg=g||'';open('more',v);const h=to&&$(to);if(h)h.scrollIntoView({block:'start'})},
 rc(){S.rc=!S.rc;S.menu=false;S.time=null;keep();draw();if(sheet)drawSheet()},need(){S.rc=false;S.filter='att';S.time=null;keep();draw()},
 show(v){S.show[v]=!S.show[v];draw()},pastb(){S.pastOpen=!S.pastOpen;draw()},
 view(){open('view')},vmode(v){S.v={...VIEWS[v]};keep();draw();drawSheet()},vset(v){S.v[v]=S.v[v]?0:1;if(v==='pills'&&S.v.pills&&!S.bar.top.length){S.bar.top=BAR0().top.filter(k=>!S.bar.bot.includes(k));if(!S.bar.top.length){S.v.pills=0;open('bars');return}}keep();draw();drawSheet()},vtiles(v){S.v.tiles=+v;keep();draw();drawSheet()},
 async refresh(){toast('Checking for changes...');for(const m of new Set([S.day,S.view,TODAY].map(x=>x.slice(0,7))))loaded.delete(m);await Promise.all([ensure(S.day),ensure(S.view),ensure(TODAY)]);await poll();if(live)toast('Bookings are up to date.')},
 fold(v){S.open[v]=!S.open[v];draw()},
 more(v,e){S.pg=e.dataset.g||'';open('more',v);const h=e.dataset.to&&$(e.dataset.to);if(h){h.scrollIntoView({block:'start'})}},
 quick(v){open('quick',v)},room(v){open('room',v)},nav(){open('nav')},me(){open('me')},help(){open('help')},close(){close()},
 helpgo(v){close();triggerHelp(v)},oldlook(){oldLook()},
 veil(v,e,ev){if(ev.target===e&&!['form','box'].includes(sheet?.[0]))close()},
 newf(v){if(v==='g'){close();window.open('/book/gift_voucher_request.html','_blank')}else if(v==='w'){if(!walkinOpen)toggleWalkin()}else if(v==='p'){if(!pkOpen)togglePkg()}else openMeetForm(null)},
 hire(id){if(!pkOpen)togglePkg();setPkType('hire');const c=document.getElementById('pkChk_'+id);if(c){c.checked=true;updatePkgTotal()}},
 walk(v,e){const t=v==='any'?anyT():+v;if(t!=null)quickWalkin(e.dataset.r,hhmm(t))},
 send(v,e){const t=v==='any'?anyT():+v;if(t!=null)openEmailBookingLinkModal(e.dataset.r,hhmm(t))},
 pgame(v){S.pg=S.pg===v?'':v;drawSheet()},
 staff(v,e){e.dataset.k==='hire'?toggleHireGM(e.dataset.g,v):toggleGM(e.dataset.g,v)},part(v,e){setGmPart(e.dataset.g,e.dataset.k,v)},tag(v,e){toggleTag(e.dataset.g,v)},flag(v,e){v==='done'?toggleDone(e.dataset.g):togglePost(e.dataset.g,'no_show')},
 addnote(v,e){const id=e.dataset.g,n=$('noteIn-'+id),t=n.value.trim();if(!t){n.focus();return}n.value='';saveNote(id,{previousElementSibling:{value:t}})},
 delnote(v){const[id,i]=v.split('|');deleteNote(id,+i)}
};
const anyT=()=>{const v=$('anyT').value;if(!v){toast('Pick a time first.');$('anyT').focus();return null}return mins(v)};

/* ---- fingers, mouse and keys ---- */
let sw=null,swiped=false,wx=0,wt=0,wDone=false;
const drop=()=>{const d=sw?.el.firstElementChild;if(d){d.classList.add('back');d.style.transform=''}sw?.el.classList.remove('drag');sw=null};
function wire(){
 $('scroll').addEventListener('scroll',()=>{const y=$('scroll').scrollTop,wide=$('app').clientWidth>=800;if(wide||y<50||y<ly-6){hdr(false);ly=y}else if(y>ly+6){hdr(true);ly=y}stick()},{passive:true});
 addEventListener('resize',()=>{if(live){setSize();hdr($('top').classList.contains('up'));stick()}});
 $('top').addEventListener('focusin',()=>hdr(false));
 /* swipe the dates: finger, mouse drag or sideways scroll. Up and down still scrolls the page */
 $('main').addEventListener('pointerdown',ev=>{const el=ev.target.closest('.dwrap');if(!el||ev.button||!ev.isPrimary)return;swiped=false;sw={el,x:ev.clientX,y:ev.clientY,id:ev.pointerId,on:false}});
 addEventListener('pointermove',ev=>{if(!sw||ev.pointerId!==sw.id)return;const dx=ev.clientX-sw.x,dy=ev.clientY-sw.y;
  if(!sw.on){if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy)*1.2)return;sw.on=true;sw.el.classList.add('drag')}
  sw.el.firstElementChild.style.transform=`translateX(${dx*.7}px)`});
 addEventListener('pointerup',ev=>{if(!sw||ev.pointerId!==sw.id)return;const dx=ev.clientX-sw.x,on=sw.on;drop();if(!on)return;swiped=true;setTimeout(()=>swiped=false,80);if(Math.abs(dx)>40)A.step(dx<0?1:-1)});
 addEventListener('pointercancel',ev=>{if(sw&&ev.pointerId===sw.id)drop()});
 $('main').addEventListener('wheel',ev=>{if(!ev.target.closest('.dwrap')||Math.abs(ev.deltaX)<=Math.abs(ev.deltaY))return;ev.preventDefault();
  if(ev.timeStamp-wt>220){wx=0;wDone=false}wt=ev.timeStamp;wx+=ev.deltaX;if(!wDone&&Math.abs(wx)>50){wDone=true;A.step(wx>0?1:-1)}},{passive:false});
 $('app').addEventListener('click',ev=>{if(swiped){swiped=false;ev.preventDefault();return}const e=ev.target.closest('[data-a]');if(!e){if(ev.target.closest('.menu'))return;if(S.menu){S.menu=false;draw()}return}
  const a=e.dataset.a,v=e.dataset.v;if(S.menu&&!['fmenu','filter','time','sf'].includes(a)){S.menu=false}
  A[a](v,e,ev);if(!live)return;
  if(!sheet&&!e.isConnected&&!root.activeElement?.dataset?.a){const n=['filter','time','notime','sf'].includes(a)?$('fBtn'):qa(`#app [data-a="${a}"]`).find(x=>x.dataset.v===v);n?.focus({preventScroll:true})}
  if(sheet&&!e.isConnected){[...$('over').querySelectorAll(`[data-a="${a}"]`)].find(x=>x.dataset.v===v&&x.dataset.g===e.dataset.g&&x.dataset.k===e.dataset.k)?.focus({preventScroll:true})}
 });
 $('over').addEventListener('change',ev=>{const d=ev.target.dataset;if(!d?.part)return;setGmPart(d.g,d.part,ev.target.value)}); // who takes over the room, and when
 $('over').addEventListener('input',ev=>{if(ev.target.id!=='findIn')return;q=ev.target.value;$('sb').innerHTML=results();$('sb').scrollTop=0;ask1()});
 root.addEventListener('keydown',ev=>{const id=ev.target.id;
  if(sheet?.[0]==='find'){const f=[...$('sb').querySelectorAll('button')],i=f.indexOf(root.activeElement);if(ev.key==='Enter'&&id==='findIn'){ev.preventDefault();if(q.trim())f[0]?.click()}if(ev.key==='ArrowDown'&&f[i+1]){ev.preventDefault();f[i+1].focus()}if(ev.key==='ArrowUp'&&i>=0){ev.preventDefault();(f[i-1]||$('findIn')).focus()}}
  if(ev.key==='Escape'){if(sheet){if(!['form','box'].includes(sheet[0]))close()}else if(S.menu){S.menu=false;draw();$('fBtn').focus()}}
  if(ev.key==='Enter'&&id==='undoWhy')A.undoGo(ev.target.dataset.g);else if(ev.key==='Enter'&&ev.target.classList?.contains('noteIn'))A.addnote('',ev.target);
  if(ev.key==='Enter'&&id==='fT')A.time('any');
  if(ev.key==='Tab'&&sheet&&!['form','box'].includes(sheet[0])){const f=[...$('over').querySelectorAll('button,input,select')],i=f.indexOf(root.activeElement);if(ev.shiftKey&&i<=0){ev.preventDefault();f.at(-1).focus()}else if(!ev.shiftKey&&i===f.length-1){ev.preventDefault();f[0].focus()}}
 });
 new MutationObserver(()=>{if(live)forms()}).observe($f('walkinForm'),{attributes:true,attributeFilter:['style']});
 ['pkgForm','meetForm'].forEach(i=>new MutationObserver(()=>{if(live)forms()}).observe($f(i),{attributes:true,attributeFilter:['style']}));
}
const $f=i=>document.getElementById(i);

/* ---- going between the two looks ---- */
const LENT=['walkinForm','pkgForm','meetForm','timerBanner'],home={};
const pageCss=document.createElement('style');pageCss.textContent=`#ncHost{position:fixed;inset:0;z-index:300;display:none}
body.nc-on #ncHost{display:block}body.nc-on #mainApp,html.nc-on #btbNav,html.nc-on #btbHelpBtn{display:none!important}
body.nc-on{overflow:hidden;padding:0!important;display:block}
#ncForms{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;font-weight:400;font-size:14px;color:#111827;text-align:left}
#ncForms .form-wrap{margin:0;border:0;padding:0;background:none;box-shadow:none}#ncForms #ncBox>div{margin:0!important}
#ncForms .form-input,#ncForms .form-select{font-size:16px}#ncForms .form-submit[style*="dc2626"],#ncForms .form-submit[style*="7c3aed"],#ncForms .form-submit[style*="4f46e5"]{color:#fff}
#calendar .toggle-row{flex-wrap:wrap}#ncTry{margin-left:auto;border:2px solid #1a1035;background:#1a1035;color:#fff;border-radius:99px;padding:7px 14px;font:inherit;font-size:13px;font-weight:800;cursor:pointer;white-space:nowrap}`;
document.head.appendChild(pageCss);
const look=()=>{try{return localStorage.getItem(LOOK)}catch(e){return null}};
function setLook(v){try{localStorage.setItem(LOOK,v)}catch(e){}}
function lend(){ // the old page's forms, timer strip and past-customer bar move in here
  LENT.forEach(i=>{const e=$f(i);if(!e||home[i])return;home[i]=document.createComment(i);e.before(home[i]);if(i==='timerBanner'){e.slot='timer';host.appendChild(e)}else $f('ncForms').appendChild(e)});
  $f('ncPast').innerHTML='<div id="btbPastBar"></div>';['bplBar','bduBar'].forEach(i=>{const b=$f(i);if(b)$f('btbPastBar').appendChild(b)}); // bduBar: the note about customers in twice
}
function giveBack(){
  LENT.forEach(i=>{const e=$f(i);if(!e||!home[i])return;e.removeAttribute('slot');home[i].replaceWith(e);delete home[i]});
  ['bplBar','bduBar'].forEach(i=>{const b=$f(i);if(b)document.querySelector('#mainApp div.header')?.insertAdjacentElement('afterend',b)});$f('ncPast').innerHTML='';
}
// v1.2.4: the look's two fonts come from our own website (font-*.woff2), not Google's. One file holds every weight.
// The -latin-ext files have letters like ā and are only fetched when one is shown
const FONTS=[['Big Shoulders Display','700','big-shoulders'],['Big Shoulders Display','900','big-shoulders'],['Nunito','600 900','nunito']].map(([f,w,n])=>[['-latin-ext','U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF'],['','U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD']]
  .map(([x,r])=>`@font-face{font-family:'${f}';font-style:normal;font-weight:${w};font-display:swap;src:url(font-${n}${x}.woff2) format('woff2');unicode-range:${r}}`).join('')).join('');
function enter(){
  if(live||!currentUser||isFrontDeskLogin())return;
  if(!document.getElementById('ncFont')){const l=document.createElement('style');l.id='ncFont';l.textContent=FONTS;document.head.appendChild(l)}
  if(!host)build();lend();live=true;document.body.classList.add('nc-on');document.documentElement.classList.add('nc-on');
  flush();const sc=calView==='sched';if(sc){calView='cal'}
  if(S.day===undefined){S=fresh();prefs();loadSeen();loaded.add(`${viewYear}-${String(viewMonth).padStart(2,'0')}`);loadTaskAreas().then(redraw);loadFree()}
  if(sc)S.mode='sched';setDay(ymd(viewYear,viewMonth,selectedDate));setSize();draw();hdr(false);if(inForm())forms();poll();
}
function away(){if(!live)return;$f('ncOpening')?.remove();if(sheet)close();live=false;giveBack();document.body.classList.remove('nc-on');document.documentElement.classList.remove('nc-on')}
function oldLook(){setLook('old');away();O.setView('cal');buildCalendar();updateHeader();showTab('calendar',document.querySelector('.nav-btn[data-tab="calendar"]'))}
function newLook(){setLook('new');enter()}
/* Settings keeps the look it has now: it opens on the old page, and Calendar there brings you back here */
function settings(p){away();O.showTab('settings',document.querySelector('.nav-btn[data-tab="settings"]'));window.scrollTo(0,0);if(p)openPanel(p)}
function tryBtn(){const r=document.querySelector('#calendar .toggle-row');if(!r||$f('ncTry')||isFrontDeskLogin())return;const b=document.createElement('button');b.id='ncTry';b.type='button';b.textContent='New look';b.title='Try the new calendar look. You can come back any time.';b.onclick=newLook;r.appendChild(b)}

/* the old page asks for a redraw after every save, load and message: while the new look is open, draw this one instead */
const O={renderEvents,renderSchedule,setView,scrollDetailsIntoView,showApp,showTab};
function sync(){
  const k=ymd(viewYear,viewMonth,selectedDate);if(k!==S.day){leave();S.mode='cal';setDay(k)}
  if(sheet?.[0]==='box'){const[x,id]=sheet[1];if(x==='hire'){if(hireDraft)hireBox();else close()}else if(!BX[x]().has(id))close()}else if(hireDraft)hireBox();
  if(sheet?.[0]==='more'){flush();if(!find(sheet[1][0]).b)close()} // it was cancelled or moved
  redraw();
}
window.renderEvents=function(){return live?sync():O.renderEvents()};
window.renderSchedule=function(){return live?sync():O.renderSchedule()};
window.setView=function(v){if(!live)return O.setView(v);calView='cal';if(v==='sched'){S.mode='sched';redraw()}else sync()};
window.scrollDetailsIntoView=function(id){if(!live)return O.scrollDetailsIntoView(id);const b=bk(id);if(b)jump(ymd(b.year,b.month,b.date),id).then(()=>{const t=find(id);if(t.b&&!sheet){S.pg=t.pkg?id:'';open('more',t.pkg?t.pkg.id:t.b.id)}})};
window.showApp=function(){O.showApp();tryBtn();if(look()==='new'){if(live)redraw();else if(!document.querySelector('#settings.active'))enter()}};
window.showTab=function(id,btn){O.showTab(id,btn);if(id==='calendar'&&look()==='new')enter()};

/* keep it fresh: the clock and games ending every half minute, new bookings every minute and when you come back to the page */
let n30=0;setInterval(()=>{if(!live||document.hidden)return;refreshTodayIfChanged();redraw();if(++n30%2===0)poll()},30000);
document.addEventListener('visibilitychange',()=>{if(live&&!document.hidden){poll();redraw()}});
window.btbNewLook={on:newLook,off:oldLook,early,version:VERSION};
})();
