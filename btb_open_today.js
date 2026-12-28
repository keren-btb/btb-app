/* BtB "Today's line" (v1.0.0, 29 Dec 2026)
   Puts together the box at the top of the public website: "Book escape rooms online 10:30am–5pm today / Store and
   walk-ins open 10am–2pm". Used in two places that must always agree: BtB App > Settings > Website wording > Today's line
   (this file) and the website, which holds a copy of the code below inside live-site/assets/routes-*.js. Change both together.
   It only puts words around times worked out elsewhere:
     store hours  = the database function public_store_hours() (roster, game bookings and hours set by hand)
     online times = the booking page itself, which tells the website and the app today's first and last time (btb-today-times)
   What Keren chooses is in the btb_booking_config settings row, as openLine:
     { on, words: { online, store }, days: [{ date, off, words, store: [{ open, close }] }] }
   No openLine, or on not true, means no box at all. */
const BtbOpenToday=(()=>{
  const WORDS={online:'Book escape rooms online {first}–{last} today',store:'Store and walk-ins open {store hours}'};
  const mins=t=>{const p=/^(\d{1,2}):(\d{2})/.exec(String(t||''));return p?+p[1]*60+ +p[2]:null};
  const clock=t=>{const m=mins(t);if(m==null)return'';const h=Math.floor(m/60),n=m%60;return(h%12||12)+(n?':'+String(n).padStart(2,'0'):'')+(h>=12?'pm':'am')};
  const span=x=>clock(x.open)+'–'+clock(x.close);
  const hours=list=>list.map(span).join(' and ');
  function nz(at){
    const p={};new Intl.DateTimeFormat('en-GB',{timeZone:'Pacific/Auckland',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(at||new Date()).forEach(x=>p[x.type]=x.value);
    return{date:p.year+'-'+p.month+'-'+p.day,mins:+p.hour*60+ +p.minute};
  }
  const dayName=k=>{const t=new Date(k+'T00:00:00Z');return['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][t.getUTCDay()]+' '+t.getUTCDate()+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][t.getUTCMonth()]};
  /* one line of words with its times filled in: [{t, b}] (b = bold), or null when a time it needs isn't there */
  function fill(words,vals){
    let w=String(words||'').trim();if(!w)return null;
    if(vals.first&&vals.first===vals.last)w=w.replace(/\{first\}\s*(–|-|to)\s*\{last\}/gi,'{last}');
    const out=[];let miss=false;
    /* times and the dash or "to" between them stay together, in bold */
    w.split(/(\{(?:first|last|store hours)\}(?:\s*(?:–|-|to)\s*\{(?:first|last|store hours)\})*)/i).forEach((t,i)=>{
      if(!t)return;
      if(i%2){t=t.replace(/\{([^}]+)\}/g,(m,k)=>{const v=vals[k.toLowerCase()];if(!v)miss=true;return v||''});out.push({t,b:true})}
      else out.push({t,b:false});
    });
    return miss?null:out;
  }
  /* cfg = the settings row, store = one day from public_store_hours(), online = {date, first, last} from the booking page.
     Gives {date, lines: [[{t, b}]]}, or null for no box. */
  function make(cfg,store,online,at){
    const ol=cfg&&cfg.openLine;if(!ol||ol.on!==true)return null;
    const n=nz(at),set=(ol.days||[]).find(d=>d&&d.date===n.date)||{},w=ol.words||{};
    if(set.off===true)return null;
    let lines;
    if(typeof set.words==='string'&&set.words.trim())lines=set.words.split('\n').map(t=>t.trim()).filter(Boolean).map(t=>[{t,b:false}]);
    else{
      const vals={};
      if(online&&online.date===n.date&&online.last){vals.first=clock(online.first||online.last);vals.last=clock(online.last)}
      const left=((store&&store.date===n.date&&store.store)||[]).filter(x=>x&&mins(x.open)!=null&&mins(x.close)>n.mins);
      if(left.length)vals['store hours']=hours(left);
      lines=[fill(w.online==null?WORDS.online:w.online,vals),fill(w.store==null?WORDS.store:w.store,vals)].filter(Boolean);
    }
    return lines.length?{date:dayName(n.date),lines}:null;
  }
  return{WORDS,make,hours,clock,mins,nz,dayName};
})();
if(typeof window!=='undefined')window.BtbOpenToday=BtbOpenToday;
