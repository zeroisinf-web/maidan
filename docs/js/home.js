import {h,s,L,D,CAT,cat,marble,nm,sn,short,item,nf,calm,LANG,stat} from './core.js';
// लेबल की जगह: जहाँ राज्य छोटा है वहाँ रेखा खींचकर बाहर
const OFF={DL:[118,-46],CH:[-150,-44],GA:[-74,30],DN:[-92,22],PY:[74,8],LD:[-46,44],SK:[-26,-56],TR:[-9,96],MZ:[26,84],MN:[108,28],NL:[108,2],ML:[-58,62],AN:[-84,0],KL:[-84,-6],HR:[-134,34],PB:[-138,-4],UK:[100,-14],HP:[112,-28],JK:[-96,6],AS:[-52,-62],WB:[56,46],AR:[-30,-62]};
const FILL=['var(--clay)','var(--clay2)','var(--clay3)','var(--clay4)'];
const TONE={JK:0,LA:3,HP:2,PB:3,CH:1,HR:1,DL:0,UK:0,UP:3,RJ:2,GJ:3,MP:1,BR:0,JH:2,WB:1,SK:3,AS:2,AR:0,NL:3,MN:1,MZ:3,TR:0,ML:3,OD:3,CG:0,MH:0,GA:1,KA:3,TG:2,AP:1,TN:2,KL:0,PY:3,LD:0,AN:2,DN:1};
export default function home(root,k,q){
  const {map}=D, st=map.states, W=map.w, H=map.h; let sel=null, zoom=!!k, flt=0, only=false, box, pins=[], raf, goal;
  const svg=s('svg',{class:'map',role:'group','aria-label':L('भारत का नक्शा','Map of India'),preserveAspectRatio:zoom||innerWidth<=900?'xMidYMid meet':'xMaxYMid meet'});
  const defs=s('defs'); CAT.forEach((c,i)=>c&&defs.append(s('radialGradient',{id:'m'+i,cx:.34,cy:.28,r:.85},s('stop',{offset:0,'stop-color':'#fff'}),s('stop',{offset:.24,'stop-color':c[2]}),s('stop',{offset:1,'stop-color':c[2]})))); svg.append(defs);
  const gS=s('g'),gL=s('g'),gP=s('g'); svg.append(gS,gL,gP); const el={};
  for(const c in st){const p=s('path',{class:'st',d:st[c].d,fill:FILL[TONE[c]],tabindex:zoom?-1:0,role:'button','aria-label':sn(c),'data-k':c}); p.append(s('title',null,sn(c)+': '+nm(D.games[st[c].f]))); el[c]=p; gS.append(p)}
  if(!zoom) for(const c in st){const o=OFF[c],[x,y]=st[c].c,g=D.games[st[c].f];
    gL.append(s('circle',{class:'mk'+(['CH','DL','DN','PY','LD','GA','SK','TR'].includes(c)?'':' sm'),cx:x,cy:y,r:7,fill:`url(#m${g.c})`,stroke:'#fffaf0','stroke-width':1.6,'pointer-events':'none'}));
    const t=short(nm(g)), lx=x+(o?o[0]:0), ly=y+(o?o[1]:0);
    if(o)gL.append(s('path',{class:'ld lb s',style:'stroke:var(--chalk);stroke-width:1.2',d:`M${x},${y}L${lx},${ly-6}`}));
    gL.append(s('text',{class:'lb s',x:lx,y:ly+(o?4:5),'font-size':t.length>13?16.5:19},t))}
  const field=h('div',{class:'field'+(zoom?' zoomed':'')}), side=h('aside',{class:'side','aria-label':L('राज्य और खेल','States and games')});
  const head=h('div',{class:'head'}); field.append(svg,head); const wrap=h('div',{class:'home'},field,side); root.replaceChildren(wrap);
  const playN=D.games.filter(g=>g.g).length;
  // ---- दृश्य-खिड़की
  const full=()=>{const r=field.clientWidth/field.clientHeight; return innerWidth>900&&!zoom?[-90,-40,W+185,H+60]:[-10,-14,W+20,H+24]};
  const fit=c=>{const [a,b,d,e]=st[c].b,p=Math.max(d-a,e-b)*.09+.4;return[a-p,b-p*1.6,d-a+2*p,e-b+2.6*p]};
  const setBox=b=>{box=b;svg.setAttribute('viewBox',b.map(v=>+v.toFixed(3)).join(' '))};
  function go(b,ms=520){goal=b;cancelAnimationFrame(raf); if(!box||calm.matches||!ms)return setBox(b); const a=box,t0=performance.now();
    (function f(t){const p=Math.min(1,(t-t0)/ms),e=1-(1-p)**3; setBox(a.map((v,i)=>v+(b[i]-v)*e)); if(p<1)raf=requestAnimationFrame(f)})(t0)}
  const base=()=>zoom?fit(k):full();
  if(zoom){setBox(full());go(fit(k))}else setBox(full());
  // खींचना, चुटकी, पहिया
  const pt=new Map(); let moved=0,last;
  const unit=(b=box)=>{const r=svg.getBoundingClientRect();return Math.max(b[2]/r.width,b[3]/r.height)};
  const at=(cx,cy)=>{const m=svg.getScreenCTM().inverse();return[cx*m.a+m.e,cy*m.d+m.f]};
  const scale=(f,cx,cy)=>{const B=base(),w=box[2]*f; if(w>B[2]*1.05||w<B[2]/14)return; const [x,y]=at(cx,cy); goal=[x-(x-box[0])*f,y-(y-box[1])*f,w,box[3]*f];setBox(goal);size()};
  svg.addEventListener('pointerdown',e=>{pt.set(e.pointerId,[e.clientX,e.clientY]);moved=0;last=null;cancelAnimationFrame(raf)});
  svg.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];
    if(pt.size===1){moved+=Math.abs(dx)+Math.abs(dy);if(moved>7){svg.setPointerCapture(e.pointerId);const u=unit(),B=base(),c=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));setBox([c(box[0]-dx*u,B[0]-box[2]*.5,B[0]+B[2]-box[2]*.5),c(box[1]-dy*u,B[1]-box[3]*.5,B[1]+B[3]-box[3]*.5),box[2],box[3]])}}
    pt.set(e.pointerId,[e.clientX,e.clientY]);
    if(pt.size===2){moved=99;const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(last)scale(last/d,(a[0]+b[0])/2,(a[1]+b[1])/2);last=d}});
  const up=e=>{pt.delete(e.pointerId);last=null}; svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
  svg.addEventListener('wheel',e=>{if(!zoom&&!e.ctrlKey&&innerWidth<=900)return;e.preventDefault();scale(e.deltaY>0?1.16:.86,e.clientX,e.clientY)},{passive:false});
  svg.addEventListener('click',e=>{if(moved>7)return; if(zoom){const[x,y]=at(e.clientX,e.clientY),r=26*unit();let b=null,bd=r*r;for(const p of pins){if(p.off)continue;const d=(p.X-x)**2+(p.Y-y)**2;if(d<bd){bd=d;b=p}} if(b)return choose(b)}
    const c=e.target.dataset?.k; if(c){if(!zoom)pick(c);else if(c!==k)location.hash='#/s/'+c}});
  svg.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.dataset?.k){e.preventDefault();pick(e.target.dataset.k)}});
  // ---- भारत
  const stRow=c=>{const x=st[c],g=D.games[x.f];return h('li',null,h('button',{class:'it',onclick:()=>pick(c)},marble(g.c),h('span',null,h('b',null,sn(c)),h('small',null,nm(g))),h('span',{class:'go'},nf(x.pins.length))))};
  const famous=(c,more)=>{const x=st[c],g=D.games[x.f];return h('div',{class:'fam'},h('p',{class:'k'},sn(c)+': '+L('सबसे मशहूर खेल','most famous game')),h('h2',null,nm(g)),LANG.v==='hi'?h('p',null,x.why+'।'):null,
    h('div',{class:'row'},h('a',{class:'cta',href:'#/g/'+g.i},L('इतिहास और खेल','History and play')),more?h('a',{class:'line',href:'#/s/'+c},L(`और देखें (${x.pins.length})`,`Explore more (${x.pins.length})`)):null),
    x.also.length?h('p',{style:'margin:14px 0 0;font-size:16px'},L('ये भी मशहूर: ','Also famous: '),x.also.map((i,j)=>[j?', ':'',h('a',{href:'#/g/'+D.games[i].i},nm(D.games[i]))])):null)};
  function pick(c){sel=c;for(const j in el)el[j].classList.toggle('on',j===c);india();if(innerWidth<=900)side.scrollIntoView({behavior:calm.matches?'auto':'smooth',block:'start'});else side.scrollTop=0}
  function india(){head.classList.add('in');
    head.replaceChildren(h('h1',null,L('भारत का हर खेल, अपनी मिट्टी पर','Every Indian game, on its own soil')),h('p',null,L(`${nf(D.games.length)} खेल, 36 राज्य और केंद्रशासित प्रदेश, ${nf(playN)} यहीं खेलने लायक`,`${nf(D.games.length)} games, 36 states and territories, ${nf(playN)} playable here`)));
    const all=D.games.filter(g=>g.s[0]==='IN'&&g.g), day=all[Math.floor(Date.now()/864e5)%all.length];
    side.replaceChildren(...[sel?famous(sel,true):h('div',{class:'fam'},h('p',{class:'k'},L('आज का खेल','Game of the day')),h('h2',null,nm(day)),h('p',null,L('नक्शे पर कोई राज्य छुएँ, या यहीं से शुरू करें।','Tap a state on the map, or start here.')),h('a',{class:'cta',href:'#/g/'+day.i},L('इतिहास और खेल','History and play'))),
      h('div',{class:'ttl'},h('h2',null,L('राज्य चुनें','Choose a state')),h('span',null,L('खेलों की संख्या','number of games'))),
      h('ul',{class:'ls'},Object.keys(st).sort((a,b)=>sn(a).localeCompare(sn(b),LANG.v)).map(stRow)),foot()])}
  const foot=()=>h('div',{class:'foot'},h('a',{href:'#/all'},L('सारे खेल','All games')),h('a',{href:'#/coverage'},L('क्या-क्या बाक़ी है','What is still missing')),h('a',{href:'#/suggestions'},L('सबके सुझाव','Everyone’s suggestions')),h('a',{href:'#/about'},L('स्रोत और नक्शे के बारे में','Sources and map')));
  // ---- राज्य
  let pickBox;
  function choose(p){pins.forEach(q=>q.el.classList.toggle('sel',q===p)); const g=p.g; gP.append(p.el); pickBox?.remove();
    pickBox=h('div',{class:'pick',role:'status'},marble(g.c),h('span',null,h('b',null,nm(g)),h('small',null,(p.ex&&g.pl?L(g.pl[0],g.pl[1]):L('ठीक जगह दर्ज नहीं, राज्य-स्तर पर','exact place not recorded, state level'))+(g.s[0]!==k&&g.s[0]!=='IN'?L(' · पहला ठिकाना: ',' · first home: ')+sn(g.s[0]):''))),h('a',{class:'cta',href:'#/g/'+g.i},g.g?L('खेलें','Play'):L('देखें','Open'))); field.append(pickBox);
    const [bx,by,bw,bh]=box; if(p.X<bx+bw*.08||p.X>bx+bw*.92||p.Y<by+bh*.08||p.Y>by+bh*.8)go([p.X-bw/2,p.Y-bh/2,bw,bh],300)}
  function size(){if(!zoom||!pins.length)return; const u=unit(goal||box), // ज़ूम चलते समय भी अंतिम दृश्य का नाप
     R=st[k].r,few=pins.length<=40,lo=few?(R*.52<6.5*u?8.5:6.5):3.4; if(!(u>0))return;
    for(const p of pins){p.r=Math.max(Math.min(R*.52,12*u),lo*u)*(p.g.x===st[k].f?1.5:1);p.X=p.x;p.Y=p.y}
    // एक-दूसरे पर चढ़े कंचों को ज़रा-ज़रा सरकाओ, ताकि हर एक दिखे और छुआ जा सके
    for(let n=0,go=1;go&&n<60;n++){go=0;for(let i=0;i<pins.length;i++)for(let j=i+1;j<pins.length;j++){const p=pins[i],q=pins[j],D=(p.r+q.r)*1.02;let dx=q.X-p.X,dy=q.Y-p.Y,d=Math.hypot(dx,dy);if(d>=D-.05*u)continue;if(d<1e-6){const a=j*2.4;dx=Math.cos(a);dy=Math.sin(a);d=1}const m=(D-Math.hypot(q.X-p.X,q.Y-p.Y))/2/d;p.X-=dx*m;p.Y-=dy*m;q.X+=dx*m;q.Y+=dy*m;go=1}}
    for(const p of pins){const c=p.c;c.setAttribute('cx',p.X);c.setAttribute('cy',p.Y);c.setAttribute('r',p.r);c.setAttribute('stroke-width',(p.ex?1.6:.7)*u);if(p.t){p.t.setAttribute('font-size',15*u);p.t.style.strokeWidth=4*u+'px';p.t.setAttribute('x',p.X);let y=p.Y-p.r-5*u;const w=p.t.textContent.length*4*u;if(few)for(let n=0;n<8;n++){const q=pins.find(q=>q!==p&&Math.abs(q.X-p.X)<w+q.r&&q.Y-q.r<y+3*u&&q.Y+q.r>y-13*u);if(!q)break;y=q.Y-q.r-5*u}p.t.setAttribute('y',y)}}}
  function state(){
    const x=st[k]; el[k].classList.add('on'); field.append(h('div',{class:'zb'},[['+',.7,L('बड़ा करें','Zoom in')],['−',1.4,L('छोटा करें','Zoom out')]].map(([t,f,a])=>h('button',{'aria-label':a,onclick:()=>{const r=svg.getBoundingClientRect();scale(f,r.x+r.width/2,r.y+r.height/2)}},t))));
    head.classList.remove('in');head.replaceChildren(h('a',{class:'back',href:'#/'},'← ',L('पूरा भारत','All India')),h('h1',null,sn(k)),h('p',null,L(`${x.pins.length} खेल। कोई कंचा छुएँ।`,`${x.pins.length} games. Tap a marble.`)));
    pins=x.pins.map(([i,px,py,ex])=>{const g=D.games[i],c=s('circle',{cx:px,cy:py,fill:`url(#m${g.c})`}),e=s('g',{class:'pin'},c);const p={g,x:px,y:py,ex,c,el:e};if(i===x.f){p.t=s('text',{class:'lb',x:px,y:py},short(nm(g)));e.append(p.t)}return p});
    pins.sort((a,b)=>(a.g.x===x.f)-(b.g.x===x.f)); gP.append(...pins.map(p=>p.el)); size();
    const cnt={};pins.forEach(p=>cnt[p.g.c]=(cnt[p.g.c]||0)+1);
    const list=h('ul',{class:'ls'}), chips=h('div',{class:'chips',role:'group','aria-label':L('किस्म','Kind')});
    const draw=()=>{chips.replaceChildren(h('button',{class:'t','aria-pressed':String(only),onclick:()=>{only=!only;draw()}},L('सिर्फ़ खेलने लायक','Playable only')),...Object.keys(cnt).map(c=>h('button',{'aria-pressed':String(flt==c),onclick:()=>{flt=flt==c?0:+c;draw()}},marble(c),cat(c)+' '+cnt[c])));
      pins.forEach(p=>{p.off=(flt&&p.g.c!==flt)||(only&&!p.g.g);p.el.classList.toggle('dim',!!p.off)});
      list.replaceChildren(...pins.filter(p=>!p.off).map(p=>p.g).sort((a,b)=>(b.x===x.f)-(a.x===x.f)||(b.s[0]===k)-(a.s[0]===k)||(!!b.g)-(!!a.g)||nm(a).localeCompare(nm(b),LANG.v)).map(g=>h('li',null,item(g))))};
    side.replaceChildren(famous(k,false),h('div',{class:'ttl'},h('h2',null,L('और खेल','More games')),h('span',null,L('चमकीला घेरा: ठीक जगह','thick rim: exact place'))),chips,list,foot()); draw()}
  zoom?state():india();
  const ro=new ResizeObserver(()=>{if(!zoom)setBox(full());size()}); ro.observe(field);
  return ()=>{ro.disconnect();cancelAnimationFrame(raf)}}
