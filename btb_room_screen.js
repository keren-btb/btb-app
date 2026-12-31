// btb_room_screen.js v1.1.0 (31 Dec 2026: a small copy of the background, and the choice to leave it off on other devices) | v1.0.0 (30 Dec 2026): draws the players' screen. Used by room_screen.html (the screen itself)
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
.tv .dark,.tv .lite{padding:.12em .4em;border-radius:.2em}
.tv .dark{background:#0009}.tv .lite{background:#fffd}
`;document.head.append(st);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const FT={plain:['Plain',"Manrope,sans-serif"],type:['Typewriter',"'Special Elite',monospace"],hand:['Handwriting',"Caveat,cursive"],old:['Carved',"Cinzel,serif"],poster:['Poster',"'Bebas Neue',sans-serif"],digi:['Digital',"Orbitron,sans-serif"]};
const SZ={w:[['Small',4.5],['Medium',6],['Large',7.5],['Huge',10]],t:[['Small',4],['Medium',5.5],['Large',9],['Huge',15]]};
const CO=[['White','#ffffff'],['Yellow','#ffe14d'],['Orange','#ffa94d'],['Teal','#7fe3ee'],['Green','#7cf29a'],['Red','#ff6b6b'],['Black','#111827']];
const PO=['Top left','Top centre','Top right','Middle left','Middle','Middle right','Bottom left','Bottom centre','Bottom right'],FX=['flex-start','center','flex-end'];
const look0=()=>({bg:'',sm:'',ob:'pic',vid:false,w:{f:'plain',s:2,c:'#ffffff',p:4,b:'none'},t:{f:'plain',s:1,c:'#7fe3ee',p:2,b:'none',up:false}});
const okId=x=>typeof x==='string'&&/^[\w-]+\/[\w.-]{3,120}$/.test(x)&&!x.includes('..');
function cleanLook(d){const o=look0();if(!d||typeof d!=='object')return o;if(okId(d.bg)){o.bg=d.bg;o.vid=!!d.vid;if(!o.vid&&okId(d.sm))o.sm=d.sm}if(d.ob==='off')o.ob='off';for(const k of['w','t']){const a=d[k]||{},b=o[k];if(Object.hasOwn(FT,a.f))b.f=a.f;if([0,1,2,3].includes(a.s))b.s=a.s;if(/^#[0-9a-f]{6}$/i.test(a.c))b.c=a.c;if(Number.isInteger(a.p)&&a.p>=0&&a.p<9)b.p=a.p;if(['none','dark','lite'].includes(a.b))b.b=a.b;if(k==='t')b.up=!!a.up}return o}
const okUrl=u=>typeof u==='string'&&(u.startsWith(SB+'/storage/v1/object/sign/game-guides/')||u.startsWith('blob:'));
function picH(p){if(!p.r)return `<img src="${esc(p.url)}" alt="Picture clue">`;const n=(p.ar||[]).map(Number),q=p.r.map(Number);if([...n,...q].some(z=>!Number.isFinite(z)))return '';const W=n[0],H=n[1],x=q[0]*W/100,y=q[1]*H/100,w=q[2]*W/100,h=q[3]*H/100,m=W*.012;
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Where to look"><image href="${esc(p.url)}" width="${W}" height="${H}"/><path fill-rule="evenodd" fill="#000" fill-opacity=".62" d="M0 0H${W}V${H}H0ZM${x-m} ${y-m}h${w+2*m}v${h+2*m}h${-w-2*m}Z"/><rect x="${x-m}" y="${y-m}" width="${w+2*m}" height="${h+2*m}" rx="${m}" fill="none" stroke="#ffd84a" stroke-width="${W*.011}"/></svg>`}
const sty=(look,k,s)=>`color:${look[k].c};font-family:${esc(FT[look[k].f][1])};font-size:${s}cqw`;
function paint(r,o,t){const look=o.look,bg=okUrl(o.bg)?o.bg:'',pic=o.pic&&okUrl(o.pic.url)?o.pic:null,bk=bg?(look.vid?'v':'i')+bg.split('?')[0]:'';r._look=look;
 if(r.dataset.bg!==bk){r.dataset.bg=bk;r.querySelector('.bg')?.remove();if(bk){const b=document.createElement(look.vid?'video':'img');b.className='bg';if(look.vid){b.muted=b.loop=b.autoplay=b.playsInline=true;b.setAttribute('muted','')}else b.alt='';b.src=bg;r.prepend(b);if(look.vid)b.play?.()?.catch?.(()=>{})}}
 let g=r.querySelector('.fg');if(!g){g=document.createElement('div');g.className='fg';r.append(g)}
 const w=look.w,c=look.t,ts=SZ.t[c.s][1],row=c.p/3|0,wr=w.p/3|0,pad=!o.ck?'':(pic?row!==1:row===wr)?row===2?`padding-bottom:${ts*1.35}cqw`:`padding-top:${ts*(row?2.9:1.35)}cqw`:'';
 const p=o.m?`<p class="${w.b}" style="text-align:${pic?'center':['left','center','right'][w.p%3]};${sty(look,'w',SZ.w[w.s][1]*(pic?.6:1))}">${esc(o.m)}</p>`:'';
 const h=(pic?`<div class="cell pc" style="${pad}">${wr===0?p:''}${picH(pic)}${wr===0?'':p}</div>`:p?`<div class="cell" style="align-items:${FX[wr]};justify-content:${FX[w.p%3]};${pad}">${p}</div>`:'')+(o.ck?`<div class="cell" style="align-items:${FX[row]};justify-content:${FX[c.p%3]}"><time class="${c.b}" style="${sty(look,'t',ts)}"></time></div>`:'');
 if(g._h!==h){g._h=h;g.innerHTML=h;fit(r)}
 const e=g.querySelector('time');if(e&&e.textContent!==t)e.textContent=t}
function fit(r){const look=r._look;if(!look)return;const p=r.querySelector('.fg p');if(!p)return;const c=p.parentElement,q=getComputedStyle(c),mx=(c.clientHeight-parseFloat(q.paddingTop||0)-parseFloat(q.paddingBottom||0))*(c.classList.contains('pc')?.35:1);let z=SZ.w[look.w.s][1]*(c.classList.contains('pc')?.6:1);p.style.fontSize=z+'cqw';while(mx>0&&p.offsetHeight>mx&&z>1.8){z*=.93;p.style.fontSize=z+'cqw'}}
// seconds as 5:03 or 1:05:03
const f=s=>{s=Math.max(0,Math.round(s));const h=s/3600|0,m=(s/60|0)%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0')};
// what the players' timer says: time left (stops at 0:00), or time so far
const clock=(look,sec,dur)=>f(look.t.up?sec:dur*60-sec);
return {FT,SZ,CO,PO,look0,cleanLook,okId,okUrl,paint,fit,esc,f,clock};
})();
