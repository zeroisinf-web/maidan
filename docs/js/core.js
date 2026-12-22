// साझा चीज़ें: भाषा, DOM बनाना, डेटा
export const LANG={v:(()=>{try{return localStorage.maidanLang}catch{}})()||'hi'};
export const L=(hi,en)=>LANG.v==='en'?en:hi;
export const setLang=v=>{LANG.v=v;try{localStorage.maidanLang=v}catch{};document.documentElement.lang=v};
export function h(tag,props,...kids){
  const e=document.createElement(tag);
  for(const k in props||{}){const v=props[k]; if(v==null||v===false)continue;
    if(k==='class')e.className=v; else if(k==='style')e.style.cssText=v; else if(k.startsWith('on'))e.addEventListener(k.slice(2),v); else e.setAttribute(k,v===true?'':v)}
  for(const c of kids.flat(9)) if(c!=null&&c!==false) e.append(c.nodeType?c:document.createTextNode(c));
  return e}
export function s(tag,props,...kids){
  const e=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const k in props||{}){const v=props[k]; if(v==null||v===false)continue; if(k.startsWith('on'))e.addEventListener(k.slice(2),v); else e.setAttribute(k,v)}
  for(const c of kids.flat(9)) if(c!=null&&c!==false) e.append(c.nodeType?c:document.createTextNode(c));
  return e}
export const $=(q,r=document)=>r.querySelector(q);
export const nf=n=>n.toLocaleString(LANG.v==='en'?'en-IN':'en-IN');
let tt;export function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2800)}
export const calm=matchMedia('(prefers-reduced-motion: reduce)');
export const CAT=[null,['बोर्ड','Board'],['पासा-दौड़','Race and dice'],['गड्ढे-बीज','Sowing'],['ताश-गंजीफ़ा','Cards'],['पकड़म-पकड़ाई और दल','Tag and team'],['गेंद, डंडा, निशाना','Ball, stick, aim'],['कंचे, लट्टू, पतंग','Marbles, tops, kites'],['कुश्ती-युद्धकला','Wrestling, martial'],['जल, पशु, त्योहार','Water, animal, festival'],['गीत और हाथ के खेल','Songs and hand games']];
export const cat=(c)=>L(CAT[c][0],CAT[c][1]);
export const D={};           // games, map, src
export const bySlug=new Map();
export async function load(){
  const [g,m]=await Promise.all(['data/games.json','data/map.json'].map(u=>fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.json()})));
  Object.assign(D,g,{map:m,st:m.states}); D.games.forEach((x,i)=>{x.x=i;bySlug.set(x.i,x)});
}
export const nm=g=>L(g.h,g.e);
export const sn=k=>k==='IN'?L('अखिल भारतीय','All India'):L(D.st[k].hi,D.st[k].en);
export const short=t=>t.split(/ [\/(:]/)[0];
export const STAT={D:['यहीं खेलें','Play here'],S:['खेलें','Play'],Q:['नियम चाहिए','Rules wanted'],R:['नियम खो गए','Rules lost'],H:['सिर्फ़ इतिहास','History only']};
export const stat=g=>g.g?L('खेलें','Play'):g.p==='S'||g.p==='D'?L('मैदान में','Outdoors'):L(...STAT[g.p]);
export function item(g,sub){
  return h('a',{class:'it',href:'#/g/'+g.i},h('span',null,h('b',null,nm(g)),h('small',null,sub||(g.n&&LANG.v==='hi'?g.n:g.s.slice(0,4).map(sn).join(', ')+(g.s.length>4?'…':'')))),g.g?h('i',{class:'tri',role:'img','aria-label':stat(g)}):h('span',{class:'go'},stat(g)))}
// खोज: नाम, दूसरे नाम, टिप्पणी
const fold=t=>t.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f़्ंँ\s\-'’.]/g,'').replace(/aa/g,'a').replace(/ee/g,'i').replace(/oo/g,'u').replace(/(.)\1/g,'$1');
export function find(q,max=60){
  const f=fold(q.trim()); if(!f)return[]; const out=[];
  for(const g of D.games){ g._f??=[g.h,g.e,...(g.a||[])].map(fold); let b=0;
    for(const n of g._f){ if(n===f)b=Math.max(b,100); else if(n.startsWith(f))b=Math.max(b,70); else if(n.includes(f))b=Math.max(b,40)}
    if(!b&&g.n&&f.length>2&&fold(g.n).includes(f))b=12;
    if(b)out.push([b+(g.g?3:0)-g.h.length/40,g])}
  return out.sort((a,b)=>b[0]-a[0]).slice(0,max).map(x=>x[1])}
