// btb_guide_edits.js v1.1.0 (1 Jan 2027: a reset step can have more than one photo, ps) | v1.0.0 (31 Dec 2026, Keren: Joolz can edit the guides in the app): puts a game's reset list together from its
// guide (guide.R) and what an owner, admin or manager has changed (game_guide_edits). Used by game_guide.html and task_hub.html,
// so both always show the same list. Each step has an id that never changes, so ticks stay with their step when the list moves.
// The puzzles' order (N.order) and what each one needs first (need) are worked out here too, so the list always makes sense:
// a step never comes before one it needs, steps done as a set stay together, and the last step stays last.
window.BTBGuideEdits=(()=>{
const txt=v=>typeof v==='string'?v:'',list=v=>Array.isArray(v)?v.filter(x=>typeof x==='string'&&x.trim()):[],has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
// the photo's file name: 'left' is left.jpg, one added in the app already has its ending
const photo=p=>typeof p==='string'&&/^[\w-]+(\.[a-z]+)?$/i.test(p)?(p.includes('.')?p:p+'.jpg'):'';
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
// the list as the guide file has it: [title, photo, [jobs], [still to check], id]. With no id, its place in the file is its id
const first=R=>(R&&R.s||[]).map((s,i)=>({id:String(s[4]??i),t:txt(s[0]),p:txt(s[1]),l:list(s[2]),c:list(s[3])}));
// the saved order. A step a newer guide file brought goes after the one before it in the file
const place=(saved,ids,ok)=>{const o=[...new Set(list(saved))].filter(ok);ids.forEach((id,i)=>{if(!o.includes(id))o.splice(i?o.indexOf(ids[i-1])+1:0,0,id)});return o};
// N: the guide's own steps ({id, need, g, end}). Gives {order, need}, or the guide's own needs if the changed ones go round in a circle
function play(N,E){E=obj(E);const ids=N.map(x=>x.id),of=Object.fromEntries(N.map(x=>[x.id,x])),un=id=>of[id].g||id,want=place(E['N.order'],ids,id=>has(of,id));
 const go=need=>{const units=[...new Set(want.map(un))],end=N.filter(x=>x.end).map(x=>un(x.id)),mem=u=>ids.filter(i=>un(i)===u),out=[],done=new Set();
  while(units.length){const i=units.findIndex(u=>(!end.includes(u)||units.length===end.length)&&mem(u).every(m=>need[m].every(n=>done.has(n))));if(i<0)return null;const u=units.splice(i,1)[0];for(const m of mem(u)){out.push(m);done.add(m)}}return out};
 const own=Object.fromEntries(N.map(x=>[x.id,[...x.need]])),ch={...own};for(const x of N){const e=obj(E['N.'+x.id]);if(Array.isArray(e.need))ch[x.id]=[...new Set(list(e.need))].filter(i=>has(of,i))}
 const o=go(ch);return o?{order:o,need:ch}:{order:go(own)||ids,need:own}}
function steps(R,E){E=obj(E);const base=first(R),by={};
 for(const s of base)by[s.id]=s;
 for(const k of Object.keys(E))if(/^R\.n\w+$/.test(k)&&!has(by,k.slice(2))&&Object.keys(obj(E[k])).length)by[k.slice(2)]={id:k.slice(2),t:'',p:'',l:[],c:[],added:true};
 for(const id in by){const e=obj(E['R.'+id]),s=by[id]={...by[id]};if(txt(e.t).trim())s.t=e.t;if(has(e,'p'))s.p=txt(e.p);if(has(e,'l'))s.l=list(e.l);if(has(e,'c'))s.c=list(e.c);s.ps=list(e.ps).filter(photo);s.off=e.off===true}
 const o=place(E['R.order'],base.map(s=>s.id),id=>has(by,id)); // an added one with no place goes last
 for(const id in by)if(!o.includes(id))o.push(id);
 return o.map(id=>by[id])}
const top=(R,E)=>{const e=obj(obj(E)['R.w']);return has(e,'w')?txt(e.w):txt(R&&R.w)};
const map=rows=>Object.fromEntries((rows||[]).map(r=>[r.key,r.value]));
// every photo of a step, the first one first
const pics=s=>[s.p,...(s.ps||[])].map(photo).filter(Boolean);
return{steps,play,place,first,top,photo,pics,map}})();
