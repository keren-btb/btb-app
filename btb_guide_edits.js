// btb_guide_edits.js v1.0.0 (31 Dec 2026, Keren: Joolz can edit the guides in the app): puts a game's reset list together from its
// guide (guide.R) and what an owner, admin or manager has changed (game_guide_edits). Used by game_guide.html and task_hub.html,
// so both always show the same list. Each step has an id that never changes, so ticks stay with their step when the list moves.
window.BTBGuideEdits=(()=>{
const txt=v=>typeof v==='string'?v:'',list=v=>Array.isArray(v)?v.filter(x=>typeof x==='string'&&x.trim()):[],has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
// the photo's file name: 'left' is left.jpg, one added in the app already has its ending
const photo=p=>typeof p==='string'&&/^[\w-]+(\.[a-z]+)?$/i.test(p)?(p.includes('.')?p:p+'.jpg'):'';
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
// the list as the guide file has it: [title, photo, [jobs], [still to check], id]. With no id, its place in the file is its id
const first=R=>(R&&R.s||[]).map((s,i)=>({id:String(s[4]??i),t:txt(s[0]),p:txt(s[1]),l:list(s[2]),c:list(s[3])}));
function steps(R,E){E=obj(E);const base=first(R),by={};
 for(const s of base)by[s.id]=s;
 for(const k of Object.keys(E))if(/^R\.n\w+$/.test(k)&&!has(by,k.slice(2))&&Object.keys(obj(E[k])).length)by[k.slice(2)]={id:k.slice(2),t:'',p:'',l:[],c:[],added:true};
 for(const id in by){const e=obj(E['R.'+id]),s=by[id]={...by[id]};if(txt(e.t).trim())s.t=e.t;if(has(e,'p'))s.p=txt(e.p);if(has(e,'l'))s.l=list(e.l);if(has(e,'c'))s.c=list(e.c);s.off=e.off===true}
 const o=[...new Set(list(E['R.order']))].filter(id=>has(by,id));
 // a step a newer guide file brought goes after the one before it in the file; an added one with no place goes last
 base.forEach((s,i)=>{if(!o.includes(s.id))o.splice(i?o.indexOf(base[i-1].id)+1:0,0,s.id)});
 for(const id in by)if(!o.includes(id))o.push(id);
 return o.map(id=>by[id])}
const top=(R,E)=>{const e=obj(obj(E)['R.w']);return has(e,'w')?txt(e.w):txt(R&&R.w)};
const map=rows=>Object.fromEntries((rows||[]).map(r=>[r.key,r.value]));
return{steps,first,top,photo,map}})();
