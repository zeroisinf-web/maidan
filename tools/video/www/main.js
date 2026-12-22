import {cloth,css,uri,pattern} from './site/js/cloth.js';
import {scene} from './site/js/folk.js';
import {CAT} from './site/js/core.js';
const J=async u=>(await fetch(u)).json();
const Q=await J('cues.json'),MAP=await J('site/data/map.json'),GM=(await J('site/data/games.json')).games,ST=MAP.states;
const TAP={};for(const c of['w1','w2','sug'])TAP[c]=await J(`c/${c}/taps.json`);
// ---------- औज़ार ----------
const C=(v,a=0,b=1)=>v<a?a:v>b?b:v,P=(t,a,d)=>C((t-a)/d),M=(a,b,p)=>a+(b-a)*p;
const O=t=>1-(1-t)**4,O2=t=>1-(1-t)**2,I=t=>t**3,IO=t=>t<.5?8*t**4:1-(2-2*t)**4/2,EX=t=>t>=1?1:1-2**(-11*t),BK=t=>{const c=1.9;return 1+(c+1)*(t-1)**3+c*(t-1)**2};
const SP=(t,f=2.6,d=5)=>t<=0?0:1-Math.exp(-d*t)*Math.cos(f*Math.PI*t); // स्प्रिंग, सेकंड में
const kf=(t,K)=>{if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++){const[a,x]=K[i-1],[b,y,e=IO]=K[i];if(t<b){const p=e((t-a)/(b-a));return Array.isArray(x)?x.map((v,j)=>M(v,y[j],p)):M(x,y,p)}}return K.at(-1)[1]};
const warp=(t,K)=>{if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<K[i][0])return M(K[i-1][1],K[i][1],(t-K[i-1][0])/(K[i][0]-K[i-1][0]));return K.at(-1)[1]};
let sd=11;const R=()=>(sd=sd*16807%2147483647)/2147483647;
const NS='http://www.w3.org/2000/svg',S=(h,vb,st='')=>{const d=document.createElement('div');d.innerHTML=`<svg xmlns="${NS}" viewBox="${vb}" style="${st}">${h}</svg>`;return d.firstChild};
const el=(cls,st='',h='')=>{const d=document.createElement('div');d.className=cls;d.style.cssText=st;if(typeof h==='string')d.innerHTML=h;else d.append(h);return d};
const tr=(e,x,y,s=1,r=0)=>{e.style.transform=`translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`},op=(e,o)=>{e.style.opacity=o;e.style.visibility=o<=.003?'hidden':''};
// शब्द एक-एक कर नीचे से उठते हैं
const T=(txt,x,y,sz,col,o={})=>{const d=el('tx',`left:${x}px;top:${y}px;font-size:${sz}px;color:${col};${o.css||''}`);d.ws=[];txt.split('\n').forEach(l=>{const r=el('');l.split(' ').forEach((w,i)=>{if(i)r.append(' ');const a=document.createElement('span'),b=document.createElement('i');a.className='w';b.textContent=w;a.append(b);r.append(a);d.ws.push(b)});d.append(r)});return d};
const say=(d,t,a,z=1e9,st=.07,du=.62)=>{const n=d.ws.length;d.ws.forEach((b,i)=>{const p=EX(P(t,a+i*st,du)),q=I(P(t,z+i*.03,.3));b.style.transform=`translateY(${(1-p)*150-q*150}%) rotate(${(1-p)*7}deg)`});d.style.visibility=t<a||t>z+.34+n*.03?'hidden':''};
let wait=[];const src=(im,u)=>{if(im.u===u)return;im.u=u;im.src=u;wait.push(im.decode().catch(()=>{}))};
const frame=(im,c,ct,n)=>src(im,`c/${c}/${String(Math.round(C(ct*60,0,n-1))).padStart(4,'0')}.jpg`);
const FX=[];const fx=(t,k,v=1)=>FX.push([+t.toFixed(3),k,v]);
const stage=document.getElementById('st'),SC=[];
const sc=(a,b,bg,mk,z=1)=>{const r=el('sc','background:'+bg+';z-index:'+z);stage.append(r);SC.push({a,b,r,f:mk(r,a,b)})};
const V=Q.v,W=Q.m,B=Q.b;
const V1=V[1],V2=V[2],V3=V[3],V4=V[4],V5=V[5],V6=V[6],V7=V[7],V8=V[8],V9=V[9],V10=V[10];
// दृश्यों की सीमाएँ: एक बात ख़त्म और दूसरी शुरू होने के बीच
const mid=(a,b,k=.55)=>a[1]+(b[0]-a[1])*k;
const t2=mid(V1,V2),t3=mid(V2,V3),t4=mid(V3,V4),t7=mid(V6,V7),t8=mid(V7,V8),t9=mid(V8,V9),t10=mid(V9,V10);
const MR='#8f1430',CR='#f8edd6',MU='#ffb81c',IN='#1c2c63',CL='#b4532a',WH='#fffaf0',UP=cloth('UP').deep;
// ---------- चीज़ें ----------
const TOP=(id)=>{const body='M-150-120Q-150-178 0-182Q150-178 150-120Q150-40 60 60Q22 104 10 150H-10Q-22 104-60 60Q-150-40-150-120Z';
  return`<defs><clipPath id="${id}"><path d="${body}"/></clipPath><linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="#2b0a10" stop-opacity=".5"/><stop offset=".3" stop-color="#fff" stop-opacity=".22"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2b0a10" stop-opacity=".55"/></linearGradient></defs>
  <path d="M-9 146L0 206L9 146Z" fill="#d9dde6"/><g clip-path="url(#${id})"><rect x="-160" y="-190" width="320" height="350" fill="#d93a26"/><path d="M-160-122Q0-84 160-122V-84Q0-44-160-84Z" fill="#ffb81c"/><path d="M-160-56Q0-18 160-56V-26Q0 12-160-26Z" fill="#fffaf0"/><path d="M-160-4Q0 34 160-4V32Q0 70-160 32Z" fill="#2a9a61"/><path d="M-160 62Q0 96 160 62V160H-160Z" fill="#2f6bd8"/><g class="str"></g><rect x="-160" y="-190" width="320" height="350" fill="url(#${id}g)"/></g><ellipse cx="0" cy="-176" rx="30" ry="9" fill="#7a3514"/><rect x="-13" y="-212" width="26" height="38" rx="8" fill="#7a3514"/>`};
const spin=(g,t)=>{let h='';for(let i=0;i<7;i++){const a=(t*3.1+i/7)%1,x=Math.cos(a*Math.PI)*170;h+=`<path d="M${x}-190Q${x*.8}-60 ${x*.12} 160" stroke="#fffaf0" stroke-opacity="${(.34*Math.sin(a*Math.PI)).toFixed(3)}" stroke-width="${16*Math.sin(a*Math.PI)+2}" fill="none"/>`}g.innerHTML=h};
const MB=(id,c1,c2,r=60)=>`<defs><radialGradient id="${id}" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".22" stop-color="${c1}"/><stop offset=".75" stop-color="${c2}"/><stop offset="1" stop-color="#12060c"/></radialGradient></defs><circle r="${r}" fill="url(#${id})"/><g class="sw"><path d="M${-r*.62} ${r*.1}Q${-r*.1} ${-r*.5} ${r*.62} ${-r*.1}Q${r*.1} ${r*.5} ${-r*.62} ${r*.1}Z" fill="#fffaf0" opacity=".5"/></g><ellipse cx="${-r*.34}" cy="${-r*.42}" rx="${r*.24}" ry="${r*.15}" fill="#fff" opacity=".9" transform="rotate(-35 ${-r*.34} ${-r*.42})"/>`;
const KITE=(a,b)=>`<path d="M0-120L92 0L0 130L-92 0Z" fill="${a}"/><path d="M0-120L92 0H-92Z" fill="${b}"/><path d="M0-120V130M-92 0Q0-70 92 0" stroke="#2b1016" stroke-width="5" fill="none"/><path d="M-26 150L0 126L26 150Z" fill="${b}"/>`;
const COW=`<path d="M0-62C44-62 58-26 54 8C50 44 26 64 0 64C-26 64-50 44-54 8C-58-26-44-62 0-62Z" fill="#f4dfb4"/><path d="M0-46Q14 0 0 50Q-14 0 0-46Z" fill="#5c2a16"/>${[-30,-14,2,18,34].map(y=>`<path d="M-20 ${y}H-9M9 ${y}H20" stroke="#5c2a16" stroke-width="5" stroke-linecap="round"/>`).join('')}`;
const GIL=`<g transform="rotate(-38)"><rect x="-150" y="-13" width="300" height="26" rx="13" fill="#c98645"/><rect x="60" y="-13" width="90" height="26" rx="13" fill="#d93a26"/></g><path d="M34 70L62 50H124L152 70L124 90H62Z" fill="#ffb81c"/>`;
const DIE=`<g transform="rotate(16)"><rect x="-96" y="-34" width="192" height="68" rx="16" fill="#fffaf0"/>${[-54,-18,18,54].map(x=>`<circle cx="${x}" cy="0" r="10" fill="#8f1430"/>`).join('')}</g>`;
const TIG=`<circle r="66" fill="#ff8a1f"/><circle cx="-46" cy="-50" r="20" fill="#ff8a1f"/><circle cx="46" cy="-50" r="20" fill="#ff8a1f"/><path d="M-10-64L0-34L10-64ZM-64-10L-38-4L-62 10ZM64-10L38-4L62 10Z" fill="#2b1016"/><circle cx="-24" cy="-8" r="9" fill="#2b1016"/><circle cx="24" cy="-8" r="9" fill="#2b1016"/><ellipse cy="26" rx="28" ry="20" fill="#fffaf0"/><path d="M-9 14H9L0 25Z" fill="#2b1016"/>`;
// ===== 1. याद =====
sc(0,t2,CL,(r)=>{
  // धूल: घूमता लट्टू
  const tA=0,tB=W.कंचों-.12,tC=W.शाम-.12,tD=W.याद-.1;
  const pa=el('fl',`background:${CL}`),pb=el('fl',`background:${IN}`),pc=el('fl'),pd=el('fl',`background:${MU}`);r.append(pa,pb,pc,pd);
  pa.append(el('dd','opacity:.09'));const puff=S(Array.from({length:26},()=>'<circle r="1" fill="#f0c79b"/>').join(''),'0 0 1920 1080','position:absolute;inset:0;width:1920px;height:1080px');const PF=[...puff.querySelectorAll('circle')].map((e,i)=>({e,a:R()*.9,v:(i%2?1:-1)*(.35+R()),h:R(),k:.6+R()}));
  const sh=S('<ellipse rx="190" ry="26" fill="#2b0a10" opacity=".3"/>','0 0 1 1','position:absolute;left:1330px;top:905px;width:1px;height:1px'),top=S(TOP('tp'),'-200 -230 400 450','position:absolute;left:0;top:0;width:800px;height:900px;transform-origin:400px 872px');
  const cord=S('<path fill="none" stroke="#fffaf0" stroke-width="9" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1"/>','0 0 1920 1080','position:absolute;inset:0;width:1920px;height:1080px');
  const a1=T('गलियों की',130,250,170,WH),a2=T('धूल',120,440,340,MU);pa.append(puff,sh,cord,top,a1,a2);
  // कंचे
  const mc=[['#ff6b5a','#a3121f'],['#5fd08e','#0d5a34'],['#ffd35c','#b06a00'],['#c78bff','#4a1378'],['#5fd3e8','#0a5a74'],['#ff9d5c','#a33b06'],['#f07ab8','#8a1050']];
  const ring=S('<circle cx="700" cy="560" r="390" fill="none" stroke="#fffaf0" stroke-width="7" opacity=".55"/>','0 0 1920 1080','position:absolute;inset:0;width:1920px;height:1080px');pb.append(el('dd','opacity:.1;filter:invert(1)'),ring);
  const mk=(i,c,rd)=>{const s=S(MB('mm'+i,c[0],c[1],rd),`${-rd} ${-rd} ${2*rd} ${2*rd}`,`position:absolute;left:${-rd}px;top:${-rd}px;width:${2*rd}px;height:${2*rd}px;filter:drop-shadow(0 26px 14px #0a1236b0)`);pb.append(s);return s};
  const cl=mc.map((c,i)=>{const a=i*Math.PI/3,q=i===6?0:150;return{s:mk(i,c,74),x:720+Math.cos(a)*q,y:560+Math.sin(a)*q,a:i===6?.1:a,v:i===6?.8:.8+R()*.6}}),hit=mk('h',['#7fb0ff','#123a9e'],104);
  const b1=T('कंचों की',1180,290,150,WH),b2=T('खनक',1170,450,300,'#8fd0ff');pb.append(b1,b2);
  const tk=tB+.5;fx(tk,'clink',1);fx(tk+.09,'clink',.6);fx(tk+.2,'clink',.4);fx(tB-.1,'whoosh',.6);fx(.15,'spin',1);
  // शाम
  const sky=el('fl','background:linear-gradient(#5c1140 0%,#b3263a 38%,#f0722a 72%,#ffb23c 100%)'),sun=el('ab c','width:520px;height:520px;margin:-260px 0 0 -260px;border-radius:50%;background:#ffd35c');
  const kt=scene(GM.find(g=>g.i==='patangbazi-kite-fighting'));kt.setAttribute('style',`position:absolute;left:0;top:0;width:1920px;height:1067px;color:${WH};--hot:#ffd35c`);
  const c1=T('शाम ढलने तक का',110,110,112,WH),c2=T('खेल',104,220,250,'#ffd35c');pc.append(sky,sun,kt,c1,c2);fx(tC-.08,'whoosh',.7);
  // याद है?
  const d1=T('याद है?',0,300,430,MR,{css:'left:0;width:1920px;text-align:center'});pd.append(d1);const hole=el('fl',`background:${MR}`);pd.append(hole);fx(tD,'boom',1);
  return t=>{
    pa.style.display=t<tB+.7?'':'none';const la=t-.1,dr=O(P(t,0,.55));spin(top.querySelector('.str'),t*1.3);
    const wx=Math.sin(t*9)*3.4+Math.sin(t*4.3)*3,X=1330+Math.sin(t*3)*34;top.style.transform=`translate(${X-400}px,${M(-1000,34,dr)-872+872-14}px) rotate(${wx}deg) scale(${M(1.15,1,dr)})`;sh.style.transform=`translate(${X-1330}px,0) scale(${M(.2,1,dr)})`;
    PF.forEach(p=>{const q=((t*.8+p.a)%1),s=P(t,.3,.3);p.e.setAttribute('cx',X+p.v*q*620);p.e.setAttribute('cy',905-p.h*q*170);p.e.setAttribute('r',(16+q*76*p.k)*s);p.e.setAttribute('opacity',(.34*(1-q)*s).toFixed(3))});
    const cp=cord.firstChild;cp.setAttribute('d',`M${X} 180C${X+180} 60 ${X+360} 330 2050 ${120+Math.sin(t*12)*60}`);cp.setAttribute('stroke-dashoffset',-I(P(t,.15,.55)));
    say(a1,t,.12);say(a2,t,W.धूल-.2,1e9,.07,.7);tr(pa,0,0,1+.05*t);pa.style.transformOrigin='50% 60%';
    // कंचों का परदा लट्टू की नोक से खुलता है
    const q=EX(P(t,tB-.05,.75));pb.style.display=t<tB-.05||t>tC+.6?'none':'';pb.style.clipPath=`circle(${q*2100}px at 1330px 900px)`;
    const u=t-tk,hx=u<0?M(-300,560,O2(P(t,tB+.02,.48))):560-120*(1-Math.exp(-4*u)),hy=u<0?M(760,590,P(t,tB,.5)):590;hit.style.transform=`translate(${hx}px,${hy}px) rotate(${hx*.7}deg)`;
    cl.forEach(m=>{const d=u>0?(1-Math.exp(-3.1*u))*620*m.v:0;m.s.style.transform=`translate(${m.x+Math.cos(m.a)*d*(Math.cos(m.a)>0?.34:1)}px,${m.y+Math.sin(m.a)*d*.8}px) rotate(${d*1.1}deg)`});
    const k=u>0?Math.exp(-7*u)*16:0;tr(pb,Math.sin(u*70)*k,Math.cos(u*61)*k,1);say(b1,t,tB+.1);say(b2,t,tB+.5);
    pc.style.display=t<tC?'none':'';const s1=EX(P(t,tC,.8));pc.style.clipPath=`inset(${(1-s1)*100}% 0 0 0)`;
    const sy=M(420,760,P(t,tC,tD-tC+.3));const g=I(P(t,tD-.28,.42));tr(sun,1290,sy,1+g*9);tr(kt,0,M(120,0,O(P(t,tC,.9))),1);kt.style.transformOrigin='50% 100%';sun.style.zIndex=g>0?5:0;sun.style.background=g>.0?MU:'#ffd35c';
    say(c1,t,tC+.15);say(c2,t,tC+.45);
    pd.style.display=t<tD+.06?'none':'';d1.ws.forEach((b,i)=>{const p=SP(t-tD-.06-i*.12,2.2,6);b.style.transform=`translateY(${(1-p)*110}%) scale(${M(.7,1,p)})`});
    const z=I(P(t,t2-.42,.42));hole.style.clipPath=`circle(${z*2300}px at 1424px 690px)`;hole.style.visibility=z?'':'hidden'}
});
// ===== 2. लोगो =====
const LG=await(await fetch('site/logo.svg')).text();const LP=[...LG.matchAll(/<path fill="(#\w+)"(?: transform="rotate\((\d+) 50 50\)")? d="([^"]+)"/g)].slice(0,4),WM=LG.match(/<path fill="#2b1016" transform="([^"]+)" d="([^"]+)"/);
const logo=(id,word=WH)=>{const cells=LP.flatMap(([,f,rot,d])=>d.split('z').filter(Boolean).map(p=>`<g class="cl"><path fill="${f}" transform="rotate(${rot||0} 50 50)" d="${p}z"/></g>`)).join('');
  const g=S(`<g class="mk">${cells}<g class="ct"><rect x="30" y="30" width="40" height="40" rx="1.4" fill="#fffaf0"/><clipPath id="${id}"><rect x="30" y="30" width="40" height="40"/></clipPath><g clip-path="url(#${id})" fill="none" stroke-miterlimit="10"><path class="d1" stroke="#a9a3b8" stroke-width="3.2" d="M30 31.6H70M30 68.4H70M50 50L66.3 66.3M50 50L33.7 66.3"/><path class="d2" pathLength="1" stroke-dasharray="1 1" stroke="#1c2c63" stroke-width="7.4" d="M33.7 70V33.7L50 50L66.3 33.7V70"/></g></g></g><clipPath id="${id}w"><rect x="104" y="-6" width="160" height="112"/></clipPath><g clip-path="url(#${id}w)"><path class="wm" fill="${word}" transform="${WM[1]}" d="${WM[2]}"/></g>`,'0 0 251.61 100','position:absolute;left:0;top:0;width:251.61px;height:100px;transform-origin:0 0');
  g.cl=[...g.querySelectorAll('.cl')].map((e,i)=>{const a=R()*6.28,q=70+R()*160;return{e,x:Math.cos(a)*q,y:Math.sin(a)*q,r:(R()-.5)*540,d:(i%6)*.035+Math.floor(i/6)*.05}});g.ct=g.querySelector('.ct');g.d2=g.querySelector('.d2');g.wm=g.querySelector('.wm');
  // p: खाने जुड़ना, m: M खिंचना, w: नाम निकलना (सेकंड में बीता समय)
  g.go=(p,m,w)=>{g.cl.forEach(c=>{const k=O(P(p,c.d,.62)),bb=1-k;c.e.setAttribute('transform',`translate(${c.x*bb} ${c.y*bb}) rotate(${c.r*bb} 50 50)`);c.e.setAttribute('opacity',C(p*5-c.d*5))});const k=SP(p-.25,2.2,6);g.ct.setAttribute('transform',`translate(50 50) scale(${Math.max(0,k)}) translate(-50 -50)`);g.d2.setAttribute('stroke-dashoffset',1-IO(P(m,0,.6)));
    const z=EX(P(w,0,.7));g.wm.setAttribute('transform',`translate(${(1-z)*-150} 0) ${WM[1]}`)};return g};
sc(t2,t3,MR,(r)=>{
  r.append(el('dd','opacity:.07;filter:invert(1)'));const pt=T('वही खेल,\nएक ही जगह',0,330,132,CR,{css:'left:0;width:1920px;text-align:center'});
  const it=[[KITE('#ffb81c','#d93a26'),'-130 -150 260 330',330],[TOP('t2'),'-200 -230 400 450',330],[MB('q1','#5fd3e8','#0a5a74'),'-60 -60 120 120',150],[GIL,'-170 -170 340 340',380],[COW,'-64 -70 128 140',150],[DIE,'-120 -80 240 160',260],[TIG,'-72 -76 144 148',190],[MB('q2','#ff6b5a','#a3121f'),'-60 -60 120 120',170],[COW,'-64 -70 128 140',130],[KITE('#2a9a61','#fffaf0'),'-130 -150 260 330',240],[MB('q3','#ffd35c','#b06a00'),'-60 -60 120 120',120]].map(([h,vb,w],i,A)=>{const[, ,a,b]=vb.split(' ').map(Number),H=w*b/a,s=S(h,vb,`position:absolute;left:${-w/2}px;top:${-H/2}px;width:${w}px;height:${H}px`);r.append(s);return{s,a:i/A.length*6.283+.3,q:500+R()*90,v:(R()-.5)*80,d:i*.05}});
  const flash=el('fl',`background:${MU}`),L1=logo('l1'),by=T('भारत के खेल, अपनी मिट्टी पर',0,770,72,MU,{css:'left:0;width:1920px;text-align:center'});r.append(flash,L1,pt,by);
  const tI=W.यह-.55,tw=W.मैदान-.12;fx(tI-.5,'rise',1);fx(tI+.02,'boom',1);fx(tw,'whoosh',.6);
  return t=>{
    const g=I(P(t,tI-.55,.55));it.forEach((o,i)=>{const e=SP(t-t2+.12-o.d,1.6,5),a=o.a+(t-t2)*.55+g*3.4,q=M(1150,o.q,Math.min(1.08,e))*(1-g);o.s.style.transform=`translate(${960+Math.cos(a)*q*1.35}px,${500+Math.sin(a)*q*.74}px) rotate(${o.v*(t-t2)+g*300}deg) scale(${1-g*.75})`;o.s.style.visibility=t>tI?'hidden':'';const st=o.s.querySelector('.str');if(st)spin(st,t*1.2)});
    say(pt,t,V2[0]+.05,tI-.62);const f=t-tI;flash.style.visibility=f<0||f>.5?'hidden':'';flash.style.clipPath=`circle(${EX(P(f,0,.4))*1300}px at 960px 470px)`;op(flash,f<0?0:1-P(f,.12,.3));
    L1.style.visibility=f<0?'hidden':'';L1.go(f,t-tI-.45,t-tw);const w=IO(P(t,tw-.2,.55)),k=M(5.4,5.2,w)+.12*(t-tI);const X=M(960-50*k,960-126*k,w),Y=430-50*k;L1.style.transform=`translate(${X}px,${Y}px) scale(${k})`;say(by,t,tw+.5)}
});
// ===== 3. नक्शा =====
function borders(){const Rr=Object.values(ST).flatMap(x=>x.d.split('M').slice(1).map(r=>{const n=r.match(/-?\d*\.?\d+/g),o=[];let x=0,y=0;for(let i=0;i<n.length;i+=2){x+=+n[i];y+=+n[i+1];o.push(Math.round(x*10)/10+' '+Math.round(y*10)/10)}return o})),N=new Map(),key=(a,b)=>a<b?a+','+b:b+','+a;for(const r of Rr)r.forEach((p,i)=>{const k=key(p,r[(i+1)%r.length]);N.set(k,(N.get(k)||0)+1)});let out='';for(const r of Rr){let was=0;for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length],k=key(a,b);if(!(N.get(k)>1)){was=0;continue}N.set(k,-1);out+=(was?'L':'M'+a+'L')+b;was=1}}return out}
const Z={GA:.2,SK:.26,TR:.28,DL:.12,CH:.05,DN:.14,PY:.1,LD:.08,AN:.2,NL:.34,MN:.34,MZ:.34,ML:.36,PB:.4,HR:.4,HP:.4,UK:.42,KL:.4};
const mapSvg=()=>{const s=S('<defs></defs><g class="g"></g><path class="sm" fill="none" stroke="#fffaf0" stroke-width="2.6" stroke-linejoin="round"/><g class="mb"></g>',`0 0 ${MAP.w} ${MAP.h}`,`position:absolute;left:0;top:0;width:${MAP.w}px;height:${MAP.h}px;transform-origin:0 0`);const D=s.querySelector('defs'),G=s.querySelector('.g'),Mb=s.querySelector('.mb');
  CAT.forEach((c,i)=>{if(c)D.insertAdjacentHTML('beforeend',`<radialGradient id="cm${i}" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="${c[2]}"/><stop offset="1" stop-color="#1a070c"/></radialGradient>`)});
  s.st=Object.keys(ST).map(k=>{const x=ST[k];D.append(pattern(k,'vp'+k,Z[k]||.46,x.b[0],x.b[1]));const g=document.createElementNS(NS,'g');g.innerHTML=`<path d="${x.d}" fill="url(#vp${k})" stroke="#8f1430" stroke-width="1.3" stroke-linejoin="round"/>`;G.append(g);const m=document.createElementNS(NS,'g');m.innerHTML=`<circle r="11" fill="url(#cm${x.fg.c})" stroke="#fffaf0" stroke-width="2.4"/>`;Mb.append(m);
    const cx=(x.b[0]+x.b[2])/2,cy=(x.b[1]+x.b[3])/2,a=Math.atan2(cy-560,cx-480)+(R()-.5)*.7,q=Math.hypot(cx-480,cy-560);return{k,g,m,cx,cy,x:x.c[0],y:x.c[1],dx:Math.cos(a)*(1500+R()*500),dy:Math.sin(a)*(1300+R()*400),r:(R()-.5)*260,d:q/900*.62+R()*.18}});
  s.sm=s.querySelector('.sm');s.sm.setAttribute('d',borders());
  s.go=(p,q)=>{s.st.forEach(o=>{const e=O(P(p,o.d,.75)),b=1-e;o.g.setAttribute('transform',`translate(${o.dx*b} ${o.dy*b}) rotate(${o.r*b} ${o.cx} ${o.cy}) translate(${o.cx} ${o.cy}) scale(${1+b*.9}) translate(${-o.cx} ${-o.cy})`);const u=q-o.d*.9,h=u<0?0:u<.28?1:0,y=u<0?-400:u<.28?-260*(1-(u/.28)**2):-34*Math.abs(Math.sin((u-.28)*10))*Math.exp(-7*(u-.28));o.m.setAttribute('transform',`translate(${o.x} ${o.y+y})`);o.m.setAttribute('opacity',u<0?0:Math.min(1,u*12))});s.sm.setAttribute('opacity',P(p,1.25,.3))};return s};
const MAPPH=Q.mapph; // फ़ोन के परदे पर नक्शे की जगह: [x,y,गुणक]
const PH0=[1400,540,1.17]; // फ़ोन का बीच और नाप
const mapAt=t=>{const z=IO(P(t,t4-.3,.85)),k0=.86+.012*(t-t3),X0=985-10*(t-t3),Y0=40-6*(t-t3);const[mx,my,mk]=MAPPH,[px,py,ps]=PH0,X1=px+(mx-195)*ps,Y1=py+(my-422)*ps,k=M(k0,mk*ps,z);return[M(X0,X1,z),M(Y0,Y1,z),k,z]};
sc(t3,t4+.6,CR,(r)=>{
  const dd=el('dd','opacity:.13');r.append(dd);const m=mapSvg(),n=T('0',120,300,330,MR,{css:'font-variant-numeric:tabular-nums;letter-spacing:-.03em'}),a=T('खेल, एक नक्शे पर',130,640,104,'#2b1016'),b=T('28 राज्य · 8 केंद्र शासित प्रदेश',134,790,54,'#77505a');r.append(m,n,a,b);
  const t0=t3+.12;fx(t3+.1,'whoosh',.8);fx(t0+.7,'thud',.7);fx(t0+.95,'thud',.8);for(let i=0;i<9;i++)fx(t0+1.55+i*.075,'pop',.5+.05*i);
  return t=>{m.go(t-t0,t-t0-1.3);const[X,Y,k]=mapAt(t);m.style.transform=`translate(${X}px,${Y}px) scale(${k})`;op(m,1-P(t,t4+.45,.1));r.style.background=t>=t4-.3?'none':CR;dd.style.display=t>=t4-.3?'none':'';
    const c=O(P(t,V3[0]+.2,1.7));n.ws[0].textContent=Math.round(MAP.n*c).toLocaleString('en-IN');say(n,t,V3[0]+.05,t4-.45);say(a,t,V3[0]+.7,t4-.42);say(b,t,V3[0]+1.3,t4-.4)}
},3);
// ===== 4. चार कदम: फ़ोन =====
const phone=(clips)=>{const p=el('ph','','<div class="bz"></div><div class="sr"></div>');p.im=clips.map(c=>{const i=new Image();p.children[1].append(i);return i});p.dot=el('dot');p.children[1].append(p.dot);
  p.at=(x,y,s,rz=0,ry=0)=>{p.style.transform=`translate(${x}px,${y}px) perspective(2200px) rotateY(${ry}deg) rotate(${rz}deg) scale(${s}) translate(-195px,-422px)`};
  // उँगली: छूने से ज़रा पहले आती है, दबती है, जाती है
  p.tap=(L,ct)=>{let o=0;for(const[f,x,y]of L){const u=ct-f/60;if(u>-.42&&u<.3){o=Math.min(P(u,-.42,.2),1-P(u,.07,.13));const k=u<-.1?M(1.5,1,P(u,-.42,.3)):u<.02?M(1,.68,P(u,-.1,.1)):M(.68,1.35,P(u,.02,.26));p.dot.style.transform=`translate(${x+(1-O(P(u,-.42,.34)))*46}px,${y+(1-O(P(u,-.42,.34)))*70}px) scale(${k})`}}op(p.dot,o)};return p};
const step=(n,col,a,b,sub)=>{const g=el('fl');const c=el('cell ab',`width:150px;height:150px;font-size:112px;line-height:1;background:${col};transform-origin:75px 75px`,`<span style="transform:translateY(${/\d/.test(n)?'2px':'-3px'})">${n}</span>`);const x=T(a,130,440,b,'inherit'),y=T(sub,136,0,54,'inherit',{css:'opacity:.82;font-weight:600'});y.style.top=440+b*1.2*a.split('\n').length+18+'px';g.append(c,x,y);
  g.go=(t,s,e)=>{g.style.visibility=t<s||t>e+.5?'hidden':'';if(t<s||t>e+.5)return;const k=SP(t-s,2.1,6),z=I(P(t,e,.3));tr(c,130,240-z*60,Math.max(0,k)*(1-z),(1-k)*-90);say(x,t,s+.1,e);say(y,t,s+.45,e)};return g};
const t5=mid(V4,V5,.4),t6=mid(V5,V6,.4),tk=W.कहानी-.45,ts=W.शुरू-.45;
sc(t4-.3,t7,CR,(r)=>{
  const bg=[[UP,0],[MR,0]].map(([c])=>{const d=el('fl',`background:${c}`);return d});const dd=el('dd','opacity:.12'),dd2=el('dd','opacity:.08;filter:invert(1)');r.append(dd,...bg,dd2);
  const s1=step('1','#f2ab00','राज्य छुइए',150,'उसका सबसे मशहूर खेल सामने'),s2=step('2','#2a9a61','और खेल\nखोलिए',150,'उत्तर प्रदेश के 64 खेल'),s3=step('3','#d93a26','खेल चुनिए',150,'पहले उसकी कहानी पढ़िए'),s4=step('4','#2f6bd8','खेल शुरू\nकीजिए',160,'यहीं, इसी पन्ने पर');r.append(s1,s2,s3,s4);
  const ph=phone([1,2]);r.append(ph);
  // असली समय → क्लिप का समय
  const a1=V4[0]+.75,a2=V5[0]+.45,a3=V6[0]+.25,W1=[[t4,.3],[a1-.55,.45],[a1,1],[a1+1.1,2.1],[a2-.55,2.45],[a2,3],[a2+1.2,4.2],[a3-.5,5.1],[a3,5.6],[a3+.62,6.4],[a3+1.0,7],[a3+1.35,7.5]],tz=a3+1.36;
  const W2=[[tz,.1],[tk+.35,.72],[tk+1.45,1.9],[ts-.55,3],[ts-.1,3.75],[ts+.35,4.2],[t7,4.2+(t7-ts-.35)]];
  const L1=TAP.w1.taps.map(o=>[o.f,o.x,o.y]),L2=TAP.w2.taps.slice(0,1).map(o=>[o.f,o.x,o.y]).concat(TAP.w2.taps.slice(1).map(o=>[o.f,o.x,o.y]));
  const inv=(K,c)=>{for(let i=1;i<K.length;i++)if(c<=K[i][1])return M(K[i-1][0],K[i][0],(c-K[i-1][1])/(K[i][1]-K[i-1][1]));return 1e9};for(const o of L1){const q=inv(W1,o[0]/60);if(q<t7)fx(q,'tap')}for(const o of L2){const q=inv(W2,o[0]/60);if(q<t7)fx(q,'tap',.8)}fx(t4-.1,'whoosh',.6);fx(a2+.05,'whoosh',.7);fx(tz,'whoosh',.5);
  const cam=[[t4+.55,[1400,540,1.17,0,0]],[a1-.2,[1400,560,1.26,0,0]],[a1+.25,[1400,560,1.26,0,0]],[a1+.95,[1400,640,1.5,0,-7]],[a2,[1396,664,1.58,0,3]],[a2+.9,[1390,560,1.62,0,0]],[a3-.2,[1390,560,1.62,0,5]],[tz-.1,[1390,600,1.62,0,5]],[tz+.7,[1400,680,1.5,0,-6]],[tk,[1400,660,1.5,0,-6]],[tk+1.1,[1400,850,1.94,0,3]],[ts-.95,[1400,830,1.98,0,3]],[ts-.1,[1400,660,1.45,0,0]],[ts+.8,[1400,540,1.2,0,-5]],[t7,[1400,520,1.24,0,-8]]];
  return t=>{const c=kf(t,cam);if(t<t4+.55){const[X,Y,k]=mapAt(t),q=k/MAPPH[2];ph.at(X-(MAPPH[0]-195)*q,Y-(MAPPH[1]-422)*q,q)}else ph.at(c[0],c[1]-I(P(t,t7-.38,.38))*1500,c[2],c[3],c[4]);op(ph,P(t,t4-.2,.3));
    const two=t>=tz;frame(ph.im[0],'w1',warp(t,W1),TAP.w1.n);if(t>tz-.4)frame(ph.im[1],'w2',warp(t,W2),TAP.w2.n);ph.im[1].style.visibility=two?'':'hidden';two?ph.tap(L2,warp(t,W2)):ph.tap(L1,warp(t,W1));
    // पीछे का रंग उँगली की जगह से फैलता है
    bg[0].style.clipPath=`circle(${EX(P(t,a2+.12,1))*2300}px at 1400px 760px)`;bg[0].style.visibility=t<a2+.12?'hidden':'';bg[1].style.clipPath=`circle(${EX(P(t,tz,1))*2300}px at 1300px 800px)`;bg[1].style.visibility=t<tz?'hidden':'';dd2.style.visibility=t<a2+.3?'hidden':'';
    r.style.color=t>a2+.3?WH:'#2b1016';s1.go(t,V4[0]+.1,t5);s2.go(t,V5[0]+.25,V6[0]-.32);s3.go(t,V6[0]+.02,ts-.28);s4.go(t,ts+.12,t7-.3)}
});
// ===== 5. खेलों की दीवार =====
const strip=(k,h,z=1)=>el('',`position:absolute;left:-200px;width:2320px;height:${h}px;background-image:${css(k,z)}`);
sc(t7,t8,MR,(r)=>{
  r.append(el('dd','opacity:.07;filter:invert(1)'));const wall=el('ab c','width:1500px;height:1700px;left:900px;top:-300px');r.append(wall);
  // [क्लिप, x, y, चौड़ाई, ऊँचाई, क्लिप में ऊपर से कितना छोड़ें, शुरू, रफ़्तार]
  const TL=[['bagh',0,150,440,718,150,.3,.75],['kanche',0,900,440,330,196,.45,.8],['lattu',470,20,470,352,196,.05,.36],['w2',470,402,470,500,196,6.2,.8],['pal',470,932,470,176,196,.35,.8],['patang',970,240,440,310,196,.2,.7],['bagh',970,600,440,718,150,2.2,.6],['pal',0,-60,440,180,196,2.3,.8],['patang',470,1140,470,330,196,2.5,.7]].map((x,i)=>{const[c,X,Y,w,h,top]=x,d=el('tile ab c',`width:${w}px;height:${h}px`),im=new Image(),k=w/390;im.style.cssText=`width:${390*k}px;height:${844*k}px;left:0;top:${-top*k}px`;if(c==='pal')d.style.background='#0f5132';d.append(im);wall.append(d);return{x,d,im,dl:[.02,.12,0,.08,.16,.06,.18,.1,.24][i]-.1}});
  const shade=el('fl','background:linear-gradient(90deg,#8f1430 34%,#8f143000 56%)'),n=T(MAP.pl.toLocaleString('en-IN'),120,120,250,MU,{css:'letter-spacing:-.03em'}),a=T('खेल यहीं खेलिए',130,370,96,WH);r.append(shade,n,a);
  const ic={c:'<rect x="8" y="12" width="48" height="32" rx="6" fill="none" stroke="#8f1430" stroke-width="6"/><path d="M22 56H42M32 44V56" stroke="#8f1430" stroke-width="6" stroke-linecap="round"/>',d:'<circle cx="21" cy="20" r="11" fill="#2a9a61"/><path d="M2 54Q2 34 21 34T40 54Z" fill="#2a9a61"/><circle cx="45" cy="24" r="9" fill="#f2ab00"/><path d="M34 54Q42 36 48 36Q62 38 62 54Z" fill="#f2ab00"/>',n:'<path d="M6 26Q32 4 58 26M16 38Q32 24 48 38" fill="none" stroke="#2f6bd8" stroke-width="6.5" stroke-linecap="round"/><circle cx="32" cy="50" r="6" fill="#2f6bd8"/><path d="M10 58L54 6" stroke="#fffaf0" stroke-width="12"/><path d="M10 58L54 6" stroke="#d93a26" stroke-width="6.5" stroke-linecap="round"/>'};
  const ch=[['c','कंप्यूटर से',V7[0]+.15],['d','दोस्त के साथ',W.दोस्त-.15],['n','बिना इंटरनेट भी',W.इंटरनेट-.3]].map(([k,x,at],i)=>{const d=el('chip ab',`left:0;top:0;transform-origin:0 50%`,`<svg viewBox="0 0 64 64">${ic[k]}</svg>${x}`);r.append(d);fx(at,'pop',1);return{d,at,y:560+i*132}});
  fx(t7-.1,'whoosh',.9);
  return t=>{const u=t-t7;TL.forEach(o=>{const[c,X,Y,,,,s,v]=o.x,p=EX(P(u,o.dl,.9));tr(o.d,X+(1-p)*160,Y+(1-p)*1250,M(.8,1,p),(1-p)*14);frame(o.im,c,s+u*v,TAP[c]?.n||300)});
    wall.style.transform=`perspective(2400px) rotateY(${-13+u*.7}deg) rotateZ(5deg) translate(-70px,${20-u*32}px) scale(${.93+u*.008})`;
    say(n,t,t7+.15);say(a,t,t7+.4);ch.forEach(o=>{const k=SP(t-o.at,2,6.5);tr(o.d,130-(1-k)*300,o.y,Math.max(.01,k));op(o.d,P(t,o.at,.08))})}
});
// ===== 6. सुझाव =====
sc(t8,W.मुफ़्त+.3,'#14593f',(r)=>{
  r.append(el('dd','opacity:.08;filter:invert(1)'));const q=T('खेल छूट गया?',130,330,150,WH),s=step('+','#f2ab00','सुझाइए',210,'सबको दिखेगा');s.style.color=WH;const ph=phone([1]);r.append(q,s,ph);
  const te=V8[1]+.2,ta=V8[0]+.05,ws=W.सुझाइए;const K=[[t8,.2],[ta+.3,.8],[ta+.9,1.7],[ws-1.1,3.3],[ws-.75,4.4],[ws+.05,7.5],[ws+.5,8.2],[t9,8.2+(t9-ws-.5)]],L=TAP.sug.taps.map(o=>[o.f,o.x,o.y]);
  fx(t8-.1,'whoosh',.8);fx(ta+.3,'tap');fx(ws+.5,'tap');fx(ws+.75,'pop',1);for(let i=0;i<7;i++)fx(ta+1+i*.12,'key',.5);for(let i=0;i<8;i++)fx(ws-.7+i*.1,'key',.5);
  const cam=[[t8,[1400,700,1.4,0,-14]],[ta+.4,[1400,690,1.4,0,-4]],[ws-1.1,[1400,620,1.5,0,4]],[ws+.4,[1400,470,1.5,0,4]],[ws+1.5,[1400,250,1.72,0,-3]],[t9,[1400,240,1.76,0,-4]]];
  return t=>{const c=kf(t,cam),u=EX(P(t,t8,.8));ph.at(c[0]+(1-u)*900,c[1],c[2],(1-u)*14,c[4]);const ct=warp(t,K);frame(ph.im[0],'sug',ct,TAP.sug.n);ph.tap(L,ct);say(q,t,t8+.2,ws-.4);s.go(t,ws-.05,1e9)}
});
// ===== 7. तीन वादे, फिर पता =====
sc(W.लॉगिन-.2,Q.end,'none',(r)=>{
  const pn=[['TN','न लॉगिन',W.लॉगिन-.18,WH],['RJ','न विज्ञापन',W.विज्ञापन-.18,WH],['UP','बिल्कुल मुफ़्त',W.मुफ़्त-.55,MU]].map(([k,x,at,c],i)=>{const d=el('ab',`width:642px;height:1080px;left:${i*640}px;overflow:hidden;background:${[cloth('TN').deep,'#a80f52',UP][i]}`),h=el('','position:absolute;left:0;top:0;width:100%;height:190px;background-image:'+css(k,1.5)),f=el('','position:absolute;left:0;bottom:0;width:100%;height:190px;background-image:'+css(k,1.5)),w=T(x.replace(' ','\n'),0,i===2?400:400,i===2?128:138,c,{css:'left:0;width:642px;text-align:center'});d.append(h,f,w);r.append(d);fx(at,'boom',.8);return{d,w,h,f,at,i}});
  const end=el('fl',`background:${CR}`);r.append(end);end.append(el('dd','opacity:.13'));const s1=strip('IN',84,1.25),s2=strip('IN',84,1.25);s1.style.top='0';s2.style.bottom='0';
  const L2=logo('l2','#2b1016'),a=T('आइए, मैदान में!',0,470,140,MR,{css:'left:0;width:1920px;text-align:center'}),pill=el('ab c',`left:0;top:0;width:900px;height:128px;border-radius:64px;background:${MR};color:${WH};font-size:74px;line-height:128px;text-align:center;letter-spacing:0`,'pigsfield.com/<span style="color:#ffb81c">maidan</span>');
  const fk=['kho-kho','lagori-pitthu','gilli-danda','kabaddi'].map((g,i)=>{const e=scene(GM.find(x=>x.i===g));e.setAttribute('style',`position:absolute;left:0;top:0;width:560px;height:311px;color:${MR};--hot:#e8590c`);end.append(e);return e});end.append(s1,s2,L2,a,pill);
  const tE=V10[0]-.35;fx(tE,'whoosh',.8);fx(tE+.5,'boom',.9);fx(tE+1.7,'pop',1);
  return t=>{pn.forEach(o=>{const k=EX(P(t,o.at,.5));tr(o.d,0,(1-k)*(o.i%2?-1100:1100));o.h.style.backgroundPositionX=(t-t9)*60+'px';o.f.style.backgroundPositionX=-(t-t9)*60+'px';o.d.style.visibility=t<o.at?'hidden':'';say(o.w,t,o.at+.14,1e9,.1,.5)});
    const u=t-tE,k=EX(P(u,0,.8));end.style.visibility=u<0?'hidden':'';end.style.clipPath=`circle(${k*1250}px at 960px 540px)`;s1.style.transform=`translateX(${(t%20)*8}px)`;s2.style.transform=`translateX(${-(t%20)*8}px)`;
    L2.go(u-.1,u-.55,u-.75);const z=2.7;L2.style.transform=`translate(${960-126*z}px,${150}px) scale(${z})`;say(a,t,V10[0]+.3);const q=SP(u-1.7,1.9,6);tr(pill,510,672,Math.max(.001,q));fk.forEach((e,i)=>{const p=O(P(u,.5+i*.1,.8));e.style.transform=`translate(${-110+i*500}px,${M(1080,712,p)}px)`});}
});
// ===== दृश्यों के बीच राज्यों के कपड़ों का परदा =====
const wipe=(at,K)=>sc(at-.46,at+.5,'none',(r)=>{const N=K.length,w=1920/N,D=K.map((k,i)=>{const d=el('ab',`left:${i*w-1}px;width:${w+2}px;height:1180px;top:-50px;background-image:${css(k,1.5)};box-shadow:0 0 40px #14050a80`);r.append(d);return d});fx(at-.4,'cloth',.9);
  return t=>D.forEach((d,i)=>{const o=(i%3)*.05+(i>2?.03:0),a=O2(P(t,at-.46+o,.34)),b=I(P(t,at+.02+o,.36)),s=i%2?1:-1;d.style.transform=`translateY(${s*(1-a)*1190-s*b*1190}px)`})},9);
wipe(t3,['TN','PB','BR','RJ','UP','AS']);wipe(t8,['KL','GJ','NL','MH','OD','TG']);
// ---------- चलाना ----------
const doneFonts=document.fonts.ready;await Promise.all(['800 40px Mukta','600 40px Mukta','400 40px Mukta'].map(f=>document.fonts.load(f,'मaक1')));await doneFonts;
window.seek=async t=>{wait=[];for(const s of SC){const on=t>=s.a&&t<s.b;s.r.style.display=on?'block':'none';if(on)s.f(t)}for(const a of document.getAnimations()){a.pause();a.currentTime=t*1000}await Promise.all(wait)};
window.FX=FX.sort((a,b)=>a[0]-b[0]);window.END=Q.end;window.BND={t2,t3,t4,t5,t6,tk,ts,t7,t8,t9,t10};document.title='ok';
