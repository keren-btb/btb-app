// btb_room_screen.js v1.7.0 (1 Jan 2027, Keren: "i want to be able to upload a new font"): addFonts, fonts staff uploaded | v1.6.0 (1 Jan 2027, Keren: "diff colour, diff font"): some words of a message can have their own colour or font, by the names in CO and FT | v1.5.0 (1 Jan 2027, Keren: "can i also align highlighted text"): [left], [centre] and [right] line up some lines of a message | v1.4.0 (1 Jan 2027, Keren: "i want little spaces inbetween each paragraph"): para, an empty line shows as half a line, and [small]words[/small] are smaller; plain takes those marks off | v1.3.0 (1 Jan 2027: play, hush, soundOn: the sounds that go with a message, made by the browser, so there are no files to load) | v1.2.0 (1 Jan 2027: leftText, the time left message, which keeps itself right; look.w.a, the area the words sit in, and wide, one message that uses the whole screen instead; pic.z, a picture clue that fills the screen) | v1.1.0 (31 Dec 2026: a small copy of the background, and the choice to leave it off on other devices) | v1.0.0 (30 Dec 2026): draws the players' screen. Used by room_screen.html (the screen itself)
// and game_guide.html (the small copy the game master sees), so both always look the same.
window.BTBScreen=(()=>{
const SB='https://dcksohetvlonijtcbjwe.supabase.co';
const st=document.createElement('style');st.textContent=`
.tv{position:relative;aspect-ratio:16/9;background:#120a26;color:#fff;border:8px solid #2b2b33;border-radius:12px;overflow:hidden;container-type:inline-size;margin-block:10px}
.tv .bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.tv .cell{position:absolute;inset:3cqw;display:flex;pointer-events:none}
.tv .cell.pc{flex-direction:column;align-items:center;gap:1.2cqw}
.tv .pc>img,.tv .pc>svg{flex:1 1 0;min-height:0;width:100%;object-fit:contain}
.tv p,.tv time{font-weight:800;line-height:1.2;overflow-wrap:anywhere;white-space:pre-wrap;max-width:100%}
.tv time{font-variant-numeric:tabular-nums;white-space:nowrap}
.gap{display:block;height:.6em}.smw{font-size:.6em}.bl{display:block}.al.l{text-align:left}.al.c{text-align:center}.al.r{text-align:right}.fw{width:100%}
.tv .dark,.tv .lite{padding:.12em .4em;border-radius:.2em}
.tv .fp{position:absolute;inset:0;background:#000;overflow:hidden}.tv .fp img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}.tv .fp img.bl{object-fit:cover;filter:blur(1.5cqw) brightness(.5);transform:scale(1.08)}.tv .fp img.fi{object-fit:cover}
.tv .wd{position:absolute;inset:0;background:#000b}.tv .wd.li{background:#ffffffd9}
.tv .dark{background:#0009}.tv .lite{background:#fffd}
`;document.head.append(st);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const FT={plain:['Plain',"Manrope,sans-serif"],type:['Typewriter',"'Special Elite',monospace"],hand:['Handwriting',"Caveat,cursive"],old:['Carved',"Cinzel,serif"],poster:['Poster',"'Bebas Neue',sans-serif"],digi:['Digital',"Orbitron,sans-serif"]};
const SZ={w:[['Small',4.5],['Medium',6],['Large',7.5],['Huge',10]],t:[['Small',4],['Medium',5.5],['Large',9],['Huge',15]]};
const CO=[['White','#ffffff'],['Yellow','#ffe14d'],['Orange','#ffa94d'],['Teal','#7fe3ee'],['Green','#7cf29a'],['Red','#ff6b6b'],['Black','#111827']];
// words as they show, line by line. An empty line is half a line high. Marks in the words, which players never see: [small]these[/small] are smaller,
// [red]these[/red] have a colour (the names in CO), [handwriting]these[/handwriting] a font (the names in FT), and lines between [left], [centre] or [right]
// and its end mark are lined up that way. A mark holds until it is ended, so marks can overlap
const MC=Object.fromEntries(CO.map(([n,c])=>[n.toLowerCase(),c])),MF=Object.fromEntries(Object.entries(FT).map(([k,[n]])=>[n.toLowerCase(),k]));
const BM=['small','left','centre','center','right'],isMk=n=>BM.includes(n)||Object.hasOwn(MC,n)||Object.hasOwn(MF,n),MR=/\[(\/?)([\p{L}0-9][\p{L}0-9 -]{0,29})\]/giu;
const marks=s=>[...String(s).matchAll(MR)].filter(m=>isMk(m[2].toLowerCase())),plain=s=>String(s).replace(MR,(m,e,n)=>isMk(n.toLowerCase())?'':m);
// fonts staff uploaded: {key: [name, link]}. The name works as a mark too. It can be given without its link first, and a link loads the font once
const FL={},okFn=n=>typeof n==='string'&&/^[\p{L}0-9][\p{L}0-9 -]{0,29}$/u.test(n);
function addFonts(l){for(const[k,v]of Object.entries(l&&typeof l==='object'?l:{})){if(!/^u[a-z0-9]{6,16}$/.test(k)||!Array.isArray(v)||!okFn(v[0]))continue;const n=v[0].toLowerCase();if(!Object.hasOwn(FT,k)){if(isMk(n))continue;FT[k]=[v[0],`${k},Manrope,sans-serif`];MF[n]=k}
 if(!FL[k]&&okUrl(v[1])&&!/["\\\s]/.test(v[1])&&window.FontFace){FL[k]=1;const f=new FontFace(k,`url("${v[1]}")`);f.load().then(()=>{document.fonts.add(f);document.querySelectorAll('.tv').forEach(fit)}).catch(()=>{FL[k]=0})}}}
const para=s=>{let sm=false,al='',co='',fo='',o='',was=null;for(const l of String(s).replace(/\r\n?/g,'\n').split('\n')){const runs=[];let at=0,mk=false,la='';
  const put=t=>{if(!t)return;la=la||al;const r=runs.at(-1),y=(co?`color:${co};`:'')+(fo?`font-family:${esc(FT[fo][1])};`:'');if(r&&r[1]===sm&&r[2]===y)r[0]+=t;else runs.push([t,sm,y])};
  for(const m of marks(l)){put(l.slice(at,m.index));at=m.index+m[0].length;mk=true;const k=m[2].toLowerCase(),on=!m[1];if(k==='small')sm=on;else if(Object.hasOwn(MC,k))co=on?MC[k]:'';else if(Object.hasOwn(MF,k))fo=on?MF[k]:'';else al=on?k[0]:''}put(l.slice(at));
  if(!runs.some(r=>r[0].trim())){if(!mk){o+='<span class="gap"></span>';was='b'}continue} // a line with only marks on it isn't a line
  const all=runs.every(r=>r[1]||!r[0].trim()),b=all||la,h=runs.map(r=>{const c=r[1]&&!all?' class="smw"':'',y=r[2]?` style="${r[2]}"`:'';return c||y?`<span${c}${y}>${esc(r[0])}</span>`:esc(r[0])}).join('');
  o+=(was==='t'&&!b?'\n':'')+(b?`<span class="${all?'smw ':''}bl${la?' al '+la:''}">${h}</span>`:h);was=b?'b':'t'}return o};
const PO=['Top left','Top centre','Top right','Middle left','Middle','Middle right','Bottom left','Bottom centre','Bottom right'],FX=['flex-start','center','flex-end'];
const look0=()=>({bg:'',sm:'',ob:'pic',vid:false,w:{f:'plain',s:2,c:'#ffffff',p:4,b:'none'},t:{f:'plain',s:1,c:'#7fe3ee',p:2,b:'none',up:false}});
const okId=x=>typeof x==='string'&&/^[\w-]+\/[\w.-]{3,120}$/.test(x)&&!x.includes('..');
function cleanLook(d){const o=look0();if(!d||typeof d!=='object')return o;if(okId(d.bg)){o.bg=d.bg;o.vid=!!d.vid;if(!o.vid&&okId(d.sm))o.sm=d.sm}if(d.ob==='off')o.ob='off';for(const k of['w','t']){const a=d[k]||{},b=o[k];if(Object.hasOwn(FT,a.f))b.f=a.f;if([0,1,2,3].includes(a.s))b.s=a.s;if(/^#[0-9a-f]{6}$/i.test(a.c))b.c=a.c;if(Number.isInteger(a.p)&&a.p>=0&&a.p<9)b.p=a.p;if(['none','dark','lite'].includes(a.b))b.b=a.b;if(k==='t')b.up=!!a.up;else if(okArea(a.a))b.a=a.a.map(z=>Math.round(z*10)/10)}return o}
// the area the words sit in: [left, top, width, height] in % of the screen
function okArea(a){return Array.isArray(a)&&a.length===4&&a.every(z=>typeof z==='number'&&Number.isFinite(z)&&z>=0&&z<=100)&&a[2]>=10&&a[3]>=8&&a[0]+a[2]<=100.5&&a[1]+a[3]<=100.5}
// is a colour light? Then what goes behind it is dark, and the other way round
const light=c=>{const n=parseInt(c.slice(1),16);return .299*(n>>16)+.587*(n>>8&255)+.114*(n&255)>140}
const okUrl=u=>typeof u==='string'&&(u.startsWith(SB+'/storage/v1/object/sign/game-guides/')||u.startsWith('blob:'));
const big=p=>!!p&&!p.r&&(p.z==='full'||p.z==='fill'); // it fills the screen: whole, or edge to edge with its sides cut
function picH(p){if(big(p))return `<div class="fp">${p.z==='full'?`<img class="bl" src="${esc(p.url)}" alt="">`:''}<img${p.z==='fill'?' class="fi"':''} src="${esc(p.url)}" alt="Picture clue"></div>`;if(!p.r)return `<img src="${esc(p.url)}" alt="Picture clue">`;const n=(p.ar||[]).map(Number),q=p.r.map(Number);if([...n,...q].some(z=>!Number.isFinite(z)))return '';const W=n[0],H=n[1],x=q[0]*W/100,y=q[1]*H/100,w=q[2]*W/100,h=q[3]*H/100,m=W*.012;
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Where to look"><image href="${esc(p.url)}" width="${W}" height="${H}"/><path fill-rule="evenodd" fill="#000" fill-opacity=".62" d="M0 0H${W}V${H}H0ZM${x-m} ${y-m}h${w+2*m}v${h+2*m}h${-w-2*m}Z"/><rect x="${x-m}" y="${y-m}" width="${w+2*m}" height="${h+2*m}" rx="${m}" fill="none" stroke="#ffd84a" stroke-width="${W*.011}"/></svg>`}
const sty=(look,k,s)=>`color:${look[k].c};font-family:${esc(FT[look[k].f][1])};font-size:${s}cqw`;
function paint(r,o,t){const look=o.look,bg=okUrl(o.bg)?o.bg:'',pic=o.pic&&okUrl(o.pic.url)?o.pic:null,bk=bg?(look.vid?'v':'i')+bg.split('?')[0]:'';r._look=look;
 if(r.dataset.bg!==bk){r.dataset.bg=bk;r.querySelector('.bg')?.remove();if(bk){const b=document.createElement(look.vid?'video':'img');b.className='bg';if(look.vid){b.muted=b.loop=b.autoplay=b.playsInline=true;b.setAttribute('muted','')}else b.alt='';b.src=bg;r.prepend(b);if(look.vid)b.play?.()?.catch?.(()=>{})}}
 let g=r.querySelector('.fg');if(!g){g=document.createElement('div');g.className='fg';r.append(g)}
 const w=look.w,c=look.t,ts=SZ.t[c.s][1],row=c.p/3|0,full=big(pic),ar=!pic&&!o.wide&&w.a,cover=!pic&&o.wide&&w.a,wr=pic?(w.p<3?0:2):w.p/3|0;
 const pad=!o.ck||ar?'':(pic&&!full?row!==1:row===wr)?row===2?`padding-bottom:${ts*1.35}cqw`:`padding-top:${ts*(row?2.9:1.35)}cqw`:'';
 const bk1=(k,on)=>look[k].b==='none'&&on?light(look[k].c)?'dark':'lite':look[k].b; // over a picture or a covered background the words always get something behind them
 const mh=o.m?para(o.m):'',p=o.m?`<p class="${bk1('w',full)}${mh.includes(' al ')?' fw':''}" style="text-align:${pic?'center':['left','center','right'][w.p%3]};${sty(look,'w',SZ.w[w.s][1]*(pic?.6:1))}">${mh}</p>`:'';
 const at=ar?`inset:auto;left:${ar[0]}%;top:${ar[1]}%;width:${ar[2]}%;height:${ar[3]}%;`:'';
 const h=(full?picH(pic)+(p?`<div class="cell pt" style="align-items:${FX[wr]};justify-content:center;${pad}">${p}</div>`:''):pic?`<div class="cell pc" style="${pad}">${wr===0?p:''}${picH(pic)}${wr===0?'':p}</div>`:p?(cover?`<div class="wd${light(w.c)?'':' li'}"></div>`:'')+`<div class="cell" style="${at}align-items:${FX[wr]};justify-content:${FX[w.p%3]};${pad}">${p}</div>`:'')+(o.ck?`<div class="cell" style="align-items:${FX[row]};justify-content:${FX[c.p%3]}"><time class="${bk1('t',full)}" style="${sty(look,'t',ts)}"></time></div>`:'');
 if(g._h!==h){g._h=h;g.innerHTML=h;fit(r)}
 const e=g.querySelector('time');if(e&&e.textContent!==t)e.textContent=t}
function fit(r){const look=r._look;if(!look)return;const p=r.querySelector('.fg p');if(!p)return;const c=p.parentElement,sm=/\bp[ct]\b/.test(c.className),q=getComputedStyle(c),mx=(c.clientHeight-parseFloat(q.paddingTop||0)-parseFloat(q.paddingBottom||0))*(sm?.35:1);let z=SZ.w[look.w.s][1]*(sm?.6:1);p.style.fontSize=z+'cqw';while(mx>0&&p.offsetHeight>mx&&z>1){z*=.93;p.style.fontSize=z+'cqw'}}
// seconds as 5:03 or 1:05:03
const f=s=>{s=Math.max(0,Math.round(s));const h=s/3600|0,m=(s/60|0)%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0')};
// what the players' timer says: time left (stops at 0:00), or time so far
const clock=(look,sec,dur)=>f(look.t.up?sec:dur*60-sec);
// the time left hint. The screen works it out from the timer each time, so it's never out of date
const leftText=(sec,dur)=>{const l=dur*60-sec;if(l<=0)return 'Your time is up';if(l<59.5)return 'Less than a minute left';const m=Math.floor(Math.round(l)/60);return `You have ${m} minute${m>1?'s':''} left`};
// ---- sounds. Only one plays at a time: a new one cuts the last one off. A browser lets a page make sound only after a click on it (soundOn)
const SN={yes:'Correct',no:'Wrong',well:'Well done',bell:'Bell',siren:'Siren'};let ac=null,last=null;
const soundOn=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume?.()?.catch?.(()=>{})}catch(e){}return !!ac&&ac.state==='running'};
const hush=()=>{if(!last)return;try{const t=ac.currentTime;last.gain.cancelScheduledValues(t);last.gain.setTargetAtTime(0,t,.02);const l=last;setTimeout(()=>l.disconnect(),200)}catch(e){}last=null};
function play(k){if(!Object.hasOwn(SN,k))return;soundOn();if(!ac)return;hush();const out=last=ac.createGain(),t0=ac.currentTime+.02;out.gain.value=.5;out.connect(ac.destination);
 const note=(f,at,len,type='sine',v=1)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t0+at);g.gain.linearRampToValueAtTime(v,t0+at+.01);g.gain.setValueAtTime(v,t0+at+len*.4);g.gain.exponentialRampToValueAtTime(.001,t0+at+len);o.connect(g);g.connect(out);o.start(t0+at);o.stop(t0+at+len+.05);return o};
 if(k==='yes'){note(784,0,.16);note(1175,.13,.4)}
 else if(k==='no'){note(165,0,.22,'square',.5);note(117,.24,.5,'square',.5)}
 else if(k==='well')[523,659,784,1047].forEach((f,i)=>note(f,i*.13,i>2?.7:.2,'triangle'));
 else if(k==='bell'){note(988,0,1.4);note(1976,0,.7,'sine',.35)}
 else{const o=note(600,0,3.6,'sawtooth',.6);for(let i=0;i<6;i++){o.frequency.linearRampToValueAtTime(1250,t0+i*.6+.3);o.frequency.linearRampToValueAtTime(600,t0+i*.6+.6)}}}
return {para,plain,marks,isMk,addFonts,okFn,MC,MF,SN,play,hush,soundOn,okArea,leftText,FT,SZ,CO,PO,look0,cleanLook,okId,okUrl,paint,fit,esc,f,clock};
})();
