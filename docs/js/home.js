import {h,s,L,D,cat,nm,sn,short,item,nf,calm,LANG} from './core.js';
import {pattern,cloth,css,wear} from './cloth.js';
import {scene} from './folk.js';
import {thap,drum} from './thap.js';
import {mine} from './quilt.js';
// नक्शा मैदान पर चूने से खिंची रेखाओं जैसा है। रंग तभी आता है जब कोई राज्य छुआ जाए।
// इन बड़े राज्यों में मशहूर खेल का नाम सीधे नक्शे पर लिखा है; बाक़ी का छूने पर
const BIG={RJ:0,GJ:[6,6],MH:[-14,0],MP:0,UP:0,BR:0,CG:[0,10],OD:0,TG:0,AP:[-14,20,70],KA:0,TN:[-6,0],LA:0,JH:0};
const Z={GA:.2,SK:.26,TR:.28,DL:.12,CH:.05,DN:.14,PY:.1,LD:.08,AN:.2,NL:.34,MN:.34,MZ:.34,ML:.36,PB:.4,HR:.4,HP:.4,UK:.42,KL:.4};
// राज्य का नाम उसकी अपनी लिपि में
const SCRIPT={PB:'ਪੰਜਾਬ',CH:'ਚੰਡੀਗੜ੍ਹ',GJ:'ગુજરાત',TN:'தமிழ்நாடு',PY:'புதுச்சேரி',KL:'കേരളം',LD:'ലക്ഷദ്വീപ്',KA:'ಕರ್ನಾಟಕ',AP:'ఆంధ్ర ప్రదేశ్',TG:'తెలంగాణ',OD:'ଓଡ଼ିଶା',WB:'পশ্চিমবঙ্গ',TR:'ত্রিপুরা',AS:'অসম',MN:'ꯃꯅꯤꯄꯨꯔ',GA:'गोंय',JK:'جموں و کشمیر',DL:'دہلی',LA:'ལ་དྭགས།',MZ:'Mizoram',NL:'Nagaland',ML:'Meghalaya',AR:'Arunachal Pradesh'};
// पूरा कार्ड ही दरवाज़ा है: छूते ही खेल का पन्ना खुलता है
export const card=(c,g,...kids)=>h('a',{class:'fam',href:'#/g/'+g.i,style:`--deep:${cloth(c).deep};--band:${css(c,.5)}`},scene(g),h('span',{class:'in'},kids));
export const by=()=>h('a',{class:'by',href:'https://pigsfield.com'},'Pigsfield Originals',h('b',null,'pigsfield.com'));
export default function home(root,k,q){
  const {map}=D, st=map.states, W=map.w, H=map.h; let sel=null, zoom=!!k, flt=0, only=false, box, pins=[], raf, goal, tour;const hush=()=>{clearTimeout(tour);tour=0};
  const svg=s('svg',{class:'map',role:'group','aria-label':L('भारत का नक्शा','Map of India'),preserveAspectRatio:zoom||innerWidth<=900?'xMidYMid meet':'xMaxYMid meet'});
  const defs=s('defs'),gS=s('g'),gT=s('g',{class:'lift','pointer-events':'none'}),gL=s('g',{class:'names','pointer-events':'none'}),gP=s('g'),el={},ALL=Object.values(st).map(x=>x.d).join('');
  wear(zoom?k:'IN');
  for(const c in st){const p=s('path',{class:'st',d:st[c].d,tabindex:zoom?-1:0,role:'button','aria-label':sn(c)+': '+nm(D.games[st[c].f]),'data-k':c}); if(zoom)p.append(s('title',null,sn(c))); el[c]=p; gS.append(p)}
  svg.append(defs,gS,s('path',{class:'chalk',d:ALL,pathLength:zoom?null:1}),gL,gT,gP);
  if(!zoom)for(const c in BIG){const[x,y]=st[c].c,o=BIG[c]||[0,0],t=short(nm(D.games[st[c].f]));gL.append(s('text',{class:'lb s',x:x+o[0],y:y+o[1]+5,},t))}
  // छुआ हुआ राज्य: अपना कपड़ा पहन लेता है और ऊपर उसके मशहूर खेल का नाम आता है
  const lift=c=>{if(!c||zoom)return gT.replaceChildren();const d=st[c].d,[a,b,x2,y2]=st[c].b,u=unit(),t=cloth(c),id='c'+c;if(!defs.querySelector('#'+id))defs.append(pattern(c,id,Z[c]||.46,a,b));
    const T=s('text',{class:'lb',x:0,y:0,'font-size':19*u},short(nm(D.games[st[c].f]))),S=s('text',{class:'lb o',x:0,y:19*u,'font-size':14*u},sn(c)),R=s('rect',{rx:9*u,fill:t.deep,stroke:'#fffaf0','stroke-width':1.5*u}),G=s('g',{class:'call'},R,T,S);
    gT.replaceChildren(s('path',{d,fill:`url(#${id})`,class:'worn'}),G);const m=T.getBBox(),n=S.getBBox(),w=Math.max(m.width,n.width)+24*u,hh=50*u;R.setAttribute('x',-w/2);R.setAttribute('y',-22*u);R.setAttribute('width',w);R.setAttribute('height',hh);
    const[bx,by,bw]=box,X=Math.max(bx+w/2+6*u,Math.min(bx+bw-w/2-6*u,(a+x2)/2)),up=b-hh-by>12*u;G.setAttribute('transform',`translate(${X} ${up?b-36*u:y2+30*u})`)};
  const field=h('div',{class:'field'+(zoom?' zoomed':'')}), side=h('aside',{class:'side','aria-label':L('राज्य और खेल','States and games')});
  const head=h('div',{class:'head'}); field.append(svg,head); const wrap=h('div',{class:'home'},field,side); root.replaceChildren(wrap);
  const playN=D.games.filter(g=>g.g).length;
  // ---- दृश्य-खिड़की
  const full=()=>{const r=field.clientWidth/field.clientHeight; return innerWidth>900&&!zoom?[-90,-40,W+185,H+60]:[-10,-14,W+20,H+24]};
  const unit=(b=box)=>{const r=svg.getBoundingClientRect();return Math.max(b[2]/r.width,b[3]/r.height)};
  // बड़े परदे पर शीर्षक राज्य के ऊपर न चढ़े: जब तक कोई सीमा-बिंदु उसके नीचे है, राज्य को दाएँ सरकाओ
  const fit=c=>{const [a,b,d,e]=st[c].b,p=Math.max(d-a,e-b)*.09+.4;let B=[a-p,b-p*1.6,d-a+2*p,e-b+2.6*p];
    if(innerWidth>900){const r=svg.getBoundingClientRect(),P=[...st[c].d.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map(m=>[+m[1],+m[2]]);for(let n=0;n<12;n++){const u=unit(B);if(!P.some(([x,y])=>(x-B[0]-B[2]/2)/u+r.width/2<238&&(y-B[1]-B[3]/2)/u+r.height/2<158))break;B=[B[0]-B[2]*.04,B[1],B[2]*1.04,B[3]]}}return B};
  const setBox=b=>{box=b;svg.setAttribute('viewBox',b.map(v=>+v.toFixed(3)).join(' '))};
  function go(b,ms=520){goal=b;cancelAnimationFrame(raf); if(!box||calm.matches||!ms)return setBox(b); const a=box,t0=performance.now();
    (function f(t){const p=Math.min(1,(t-t0)/ms),e=1-(1-p)**3; setBox(a.map((v,i)=>v+(b[i]-v)*e)); if(p<1)raf=requestAnimationFrame(f)})(t0)}
  const names=()=>{const u=unit();gL.setAttribute('font-size',13.5*u);[...gL.children].forEach((t,i)=>{const c=Object.keys(BIG)[i],b=st[c].b;t.style.display='';if(t.getBBox().width>(BIG[c][2]||(b[2]-b[0])*.74))t.style.display='none'})};
  const base=()=>zoom?goal0:full();
  let goal0; if(zoom){setBox(full());go(goal0=fit(k))}else{setBox(full());names();sew()}
  // पहली बार खुलने पर चूने की रेखा खिंचती है। फिर, जब तक कोई छुए नहीं, एक-एक राज्य अपना खेल बताता है
  function sew(){let first=true;try{first=!sessionStorage.drawn;sessionStorage.drawn=1}catch{}
    if(calm.matches)return;if(first){svg.classList.add('draw');setTimeout(()=>svg.classList.remove('draw'),2600)}
    const seq=Object.keys(st).sort(()=>Math.random()-.5).slice(0,9);let i=0;const next=()=>{if(sel||!svg.isConnected)return;if(document.hidden)return void(tour=setTimeout(next,2000));lift(seq[i++]);if(i<=seq.length)tour=setTimeout(next,2900)};tour=setTimeout(next,first?3000:1600)}
  // खींचना, चुटकी, पहिया
  const pt=new Map(); let moved=0,last;
  const at=(cx,cy)=>{const m=svg.getScreenCTM().inverse();return[cx*m.a+m.e,cy*m.d+m.f]};
  const near=e=>{const[x,y]=at(e.clientX,e.clientY),r=26*unit();let b=null,bd=r*r;for(const p of pins){if(p.off)continue;const d=(p.X-x)**2+(p.Y-y)**2;if(d<bd){bd=d;b=p}}return b};
  const scale=(f,cx,cy)=>{const B=base(),w=box[2]*f; if(w>B[2]*1.05||w<B[2]/14)return; const [x,y]=at(cx,cy); goal=[x-(x-box[0])*f,y-(y-box[1])*f,w,box[3]*f];setBox(goal);size()};
  svg.addEventListener('pointerdown',e=>{hush();pt.set(e.pointerId,[e.clientX,e.clientY]);moved=0;last=null;cancelAnimationFrame(raf)});
  svg.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];
    if(pt.size===1){moved+=Math.abs(dx)+Math.abs(dy);if(moved>7){svg.setPointerCapture(e.pointerId);const u=unit(),B=base(),c=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));setBox([c(box[0]-dx*u,B[0]-box[2]*.5,B[0]+B[2]-box[2]*.5),c(box[1]-dy*u,B[1]-box[3]*.5,B[1]+B[3]-box[3]*.5),box[2],box[3]])}}
    pt.set(e.pointerId,[e.clientX,e.clientY]);
    if(pt.size===2){moved=99;const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(last)scale(last/d,(a[0]+b[0])/2,(a[1]+b[1])/2);last=d}});
  const up=e=>{pt.delete(e.pointerId);last=null}; svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
  svg.addEventListener('wheel',e=>{if(!zoom&&!e.ctrlKey&&innerWidth<=900)return;e.preventDefault();scale(e.deltaY>0?1.16:.86,e.clientX,e.clientY)},{passive:false});
  svg.addEventListener('click',e=>{if(moved>7)return; if(zoom){const b=near(e);if(b)return choose(b)}
    const c=e.target.dataset?.k; if(c){if(!zoom)pick(c);else if(c!==k)location.hash='#/s/'+c}});
  if(!zoom){let hv;const on=c=>{hush();if(c===hv)return;hv=c;lift(c||sel)};svg.addEventListener('pointerover',e=>{if(e.pointerType!=='touch')on(e.target.dataset?.k)});svg.addEventListener('pointerleave',()=>on(null));svg.addEventListener('focusin',e=>on(e.target.dataset?.k))}
  svg.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.dataset?.k){e.preventDefault();pick(e.target.dataset.k)}});
  // ---- भारत
  const stRow=c=>{const x=st[c];return h('li',null,h('button',{class:'it',onclick:()=>pick(c)},h('span',null,h('b',null,sn(c)),h('small',null,nm(D.games[x.f]))),h('span',{class:'go'},nf(x.pins.length))))};
  const famous=c=>{const x=st[c],g=D.games[x.f];return card(c,g,h('small',null,sn(c)+L(' का सबसे मशहूर खेल',': most famous game')),h('h2',null,nm(g)),LANG.v==='hi'?h('span',null,x.why+'।'):null)};
  const about=c=>{const t=cloth(c),b=h('button',{class:'line thap',onclick:()=>{const s=thap(c);b.classList.add('on');clearTimeout(b.t);b.t=setTimeout(()=>b.classList.remove('on'),s*1000)}},h('i',{'aria-hidden':'true'}),L(`थाप: ${drum(c)}`,`Beat: ${drum(c)}`));return h('details',{class:'clo'},h('summary',null,h('span',{class:'sw',style:`background-image:${css(c,.42)}`,'aria-hidden':'true'}),L('कपड़ा और थाप: ','Cloth and beat: ')+L(...t.n)),h('p',null,L(...t.t)),b)};
  function pick(c){hush();sel=c;lift(c);india();if(innerWidth<=900)side.scrollIntoView({behavior:calm.matches?'auto':'smooth',block:'start'});else side.scrollTop=0}
  function india(){head.classList.add('in');
    head.replaceChildren(h('h1',null,L('भारत के खेल, अपनी मिट्टी पर','The games of India, on their own soil')),h('p',null,L(`${nf(D.games.length)} खेल, ${nf(playN)} यहीं खेलने लायक`,`${nf(D.games.length)} games, ${nf(playN)} playable here`)));
    const all=D.games.filter(g=>g.s[0]==='IN'&&g.g), day=all[Math.floor(Date.now()/864e5)%all.length];
    side.replaceChildren(sel?famous(sel):card('IN',day,h('small',null,L('आज का खेल','Game of the day')),h('h2',null,nm(day))),
      sel?h('a',{class:'more',href:'#/s/'+sel},L(`और खेल (${st[sel].pins.length})`,`More games (${st[sel].pins.length})`)):h('a',{class:'more',href:'#/all'},L('और खेल','More games')),
      h('div',{class:'ttl'},h('h2',null,L('राज्य','States')),h('span',null,L('कितने खेल','games'))),
      h('ul',{class:'ls'},Object.keys(st).sort((a,b)=>sn(a).localeCompare(sn(b),LANG.v)).map(stRow)),foot())}
  const foot=()=>h('div',{class:'foot'},mine(),h('a',{href:'#/all'},L('सारे खेल','All games')),h('a',{href:'#/coverage'},L('क्या-क्या बाक़ी है','What is still missing')),h('a',{href:'#/suggestions'},L('सबके सुझाव','Everyone’s suggestions')),h('a',{href:'#/about'},L('स्रोत और नक्शे के बारे में','Sources and map')),by());
  // ---- राज्य
  let pickBox;
  function choose(p){pins.forEach(q=>q.el.classList.toggle('sel',q===p)); const g=p.g; gP.append(p.el); pickBox?.remove();
    pickBox=h('a',{class:'pick',href:'#/g/'+g.i},h('span',null,h('b',null,nm(g)),h('small',{role:'status'},(p.ex&&g.pl?L(g.pl[0],g.pl[1]):L('ठीक जगह दर्ज नहीं, राज्य-स्तर पर','exact place not recorded, state level'))+(g.s[0]!==k&&g.s[0]!=='IN'?L(' · पहला ठिकाना: ',' · first home: ')+sn(g.s[0]):''))),h('i',{class:g.g?'tri':'tri no','aria-hidden':'true'})); field.append(pickBox);
    const [bx,by,bw,bh]=box; if(p.X<bx+bw*.08||p.X>bx+bw*.92||p.Y<by+bh*.08||p.Y>by+bh*.8)go([p.X-bw/2,p.Y-bh/2,bw,bh],300)}
  function size(){if(!zoom||!pins.length)return; const u=unit(goal||box), // ज़ूम चलते समय भी अंतिम दृश्य का नाप
     R=st[k].r,few=pins.length<=40,lo=few?(R*.52<6.5*u?8.5:6.5):3.4; if(!(u>0))return;
    for(const p of pins){p.r=Math.max(Math.min(R*.52,12*u),lo*u)*(p.g.x===st[k].f?1.5:1);p.X=p.x;p.Y=p.y}
    // एक-दूसरे पर चढ़े कंचों को ज़रा-ज़रा सरकाओ, ताकि हर एक दिखे और छुआ जा सके
    for(let n=0,go=1;go&&n<60;n++){go=0;for(let i=0;i<pins.length;i++)for(let j=i+1;j<pins.length;j++){const p=pins[i],q=pins[j],D=(p.r+q.r)*1.02;let dx=q.X-p.X,dy=q.Y-p.Y,d=Math.hypot(dx,dy);if(d>=D-.05*u)continue;if(d<1e-6){const a=j*2.4;dx=Math.cos(a);dy=Math.sin(a);d=1}const m=(D-Math.hypot(q.X-p.X,q.Y-p.Y))/2/d;p.X-=dx*m;p.Y-=dy*m;q.X+=dx*m;q.Y+=dy*m;go=1}}
    for(const p of pins){const c=p.c;c.setAttribute('cx',p.X);c.setAttribute('cy',p.Y);c.setAttribute('r',p.r*(p.t?.8:p.ex?.62:.5));c.setAttribute('stroke-width',1.5*u);if(p.t){p.t.setAttribute('font-size',15*u);p.t.style.strokeWidth=4*u+'px';p.t.setAttribute('x',p.X);let y=p.Y-p.r-5*u;const w=p.t.textContent.length*4*u;if(few)for(let n=0;n<8;n++){const q=pins.find(q=>q!==p&&Math.abs(q.X-p.X)<w+q.r&&q.Y-q.r<y+3*u&&q.Y+q.r>y-13*u);if(!q)break;y=q.Y-q.r-5*u}p.t.setAttribute('y',y)}}}
  // राज्य का टुकड़ा: गहरा रंग, किनारे पर उसके कपड़े की पतली किनारी
  function dress(){const d=st[k].d,u=unit(goal||box),z=u*.4,t=cloth(k),[bx,by,x2,y2]=st[k].b,w=6;defs.append(pattern(k,'cz',z,bx,by),s('clipPath',{id:'cp'},s('path',{d})));
    gT.replaceChildren(s('path',{d,fill:t.deep}),s('g',{'clip-path':'url(#cp)',fill:'none'},s('path',{d,stroke:'#fffaf0','stroke-width':(w*2+3)*u}),s('path',{d,stroke:'url(#cz)','stroke-width':w*2*u})),s('path',{d,class:'big1'}))}
  function state(){
    const x=st[k]; dress(); field.append(h('div',{class:'zb'},[['+',.7,L('बड़ा करें','Zoom in')],['−',1.4,L('छोटा करें','Zoom out')]].map(([t,f,a])=>h('button',{'aria-label':a,onclick:()=>{const r=svg.getBoundingClientRect();scale(f,r.x+r.width/2,r.y+r.height/2)}},t))));
    head.classList.remove('in');head.replaceChildren(...[h('a',{class:'back',href:'#/'},'← ',L('पूरा भारत','All India')),h('h1',null,sn(k)),SCRIPT[k]&&SCRIPT[k]!==sn(k)?h('p',{class:'own'},SCRIPT[k]):null,h('p',null,L(`${x.pins.length} खेल`,`${x.pins.length} games`))].filter(Boolean));
    pins=x.pins.map(([i,px,py,ex])=>{const g=D.games[i],c=s('circle',{cx:px,cy:py}),e=s('g',{class:'pin'+(g.g?'':' no')+(i===x.f?' top':'')},c);const p={g,x:px,y:py,ex,c,el:e};if(i===x.f){p.t=s('text',{class:'lb',x:px,y:py},short(nm(g)));e.append(p.t)}return p});
    pins.sort((a,b)=>(a.g.x===x.f)-(b.g.x===x.f)); gP.append(...pins.map(p=>p.el)); size();
    const cnt={};pins.forEach(p=>cnt[p.g.c]=(cnt[p.g.c]||0)+1);
    const list=h('ul',{class:'ls'}), chips=h('div',{class:'chips',role:'group','aria-label':L('किस्म','Kind')});
    const draw=()=>{chips.replaceChildren(h('button',{class:'t','aria-pressed':String(only),onclick:()=>{only=!only;draw()}},L('सिर्फ़ खेलने लायक','Playable only')),...Object.keys(cnt).map(c=>h('button',{'aria-pressed':String(flt==c),onclick:()=>{flt=flt==c?0:+c;draw()}},cat(c)+' '+cnt[c])));
      pins.forEach(p=>{p.off=(flt&&p.g.c!==flt)||(only&&!p.g.g);p.el.classList.toggle('dim',!!p.off)});
      list.replaceChildren(...pins.filter(p=>!p.off).map(p=>p.g).sort((a,b)=>(b.x===x.f)-(a.x===x.f)||(b.s[0]===k)-(a.s[0]===k)||(!!b.g)-(!!a.g)||nm(a).localeCompare(nm(b),LANG.v)).map(g=>h('li',null,item(g))))};
    side.replaceChildren(famous(k),x.also.length?h('p',{class:'also'},L('ये भी मशहूर: ','Also famous: '),x.also.map((i,j)=>[j?', ':'',h('a',{href:'#/g/'+D.games[i].i},nm(D.games[i]))])):'',about(k),h('div',{class:'ttl'},h('h2',null,L('और खेल','More games')),h('span',null,L('भरा गोला: यहीं खेलें','solid dot: playable here'))),chips,list,foot()); draw();
    // माउस ले जाते ही नाम दिखे
    const tip=s('text',{class:'lb tip'});let hot;svg.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||pt.size)return;const p=near(e);if(p===hot)return;hot=p;svg.style.cursor=p?'pointer':'';if(!p||p.t)return tip.remove();const u=unit();tip.textContent=short(nm(p.g));tip.setAttribute('font-size',15*u);tip.style.strokeWidth=4*u+'px';tip.setAttribute('x',p.X);tip.setAttribute('y',p.Y-p.r-5*u);gP.append(tip)})}
  zoom?state():india();
  const ro=new ResizeObserver(()=>{if(!zoom){setBox(full());names()}else{const g=fit(k);if(g.some((v,i)=>Math.abs(v-goal0[i])>.5)){goal0=g;go(g,0)}}size()}); ro.observe(field);
  return ()=>{hush();ro.disconnect();cancelAnimationFrame(raf)}}
