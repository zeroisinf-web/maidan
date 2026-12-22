// असली साइट को नकली घड़ी से फ़्रेम-दर-फ़्रेम उतारना: rec.js नाम → vid/c/नाम/0001.jpg
const {chromium}=require('playwright'),fs=require('fs');const FPS=+process.env.FPS||30,DT=1000/FPS,DPR=+process.env.DPR||2.4;
const CL=require('./clips.js');
(async()=>{const b=await chromium.launch();await Promise.all(process.argv.slice(2).map(async name=>{const clip=CL[name],dir=`${__dirname}/c/${name}`;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
const c=await b.newContext({viewport:{width:390,height:clip.h||844},deviceScaleFactor:clip.dpr||DPR,isMobile:true,hasTouch:true,serviceWorkers:'block',colorScheme:'light'});const p=await c.newPage();p.on('pageerror',e=>console.log(name,'गड़बड़',e.message));
await p.route('**/config.js',r=>r.fulfill({contentType:'text/javascript',body:"export default {projectId:'x',apiKey:'x'}"}));let doc=null;await p.route('https://firestore.googleapis.com/**',r=>{const q=r.request();if(q.url().includes(':commit')){const w=JSON.parse(q.postData()).writes[0];doc={document:{name:w.update.name,createTime:'2026-12-22T10:00:00Z',fields:{...w.update.fields,at:{timestampValue:'2026-12-22T10:00:00Z'}}}}}return r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(doc?[doc]:[{}])})});
await p.addInitScript(()=>{delete Document.prototype.startViewTransition;let s=7;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};window.__A=new WeakMap();window.__step=ms=>{for(const a of document.getAnimations()){let t=__A.get(a);if(t===undefined){t=0;a.pause()}else t+=ms;__A.set(a,t);const e=a.effect.getComputedTiming().endTime;try{if(t>=e)a.finish();else a.currentTime=t}catch{}}}});
await p.clock.install({time:new Date('2026-12-22T10:00:00')});await p.goto('http://localhost:8123/'+(clip.at||''));
const run=async ms=>{for(let i=0;i<ms/50;i++){await p.clock.runFor(50);await p.evaluate(()=>__step(50));await new Promise(r=>setTimeout(r,8))}};
await p.waitForTimeout(500);await run(400);await p.waitForTimeout(400);await run(2500);if(clip.pre)await clip.pre(p,run);
let n=0;const T=clip.touch||{};const log=[];const tap=async(x,y)=>{log.push({f:n,x,y});await p.touchscreen.tap(x,y)};
const sess=await c.newCDPSession(p);const total=Math.round(clip.sec*FPS),acts=(clip.acts||[]).map(([t,f])=>[Math.round(t*FPS),f]).sort((a,b)=>a[0]-b[0]);
for(;n<total;n++){while(acts.length&&acts[0][0]<=n){const f=acts.shift()[1];try{await f(p,tap)}catch(e){console.log(name,n,'चाल नहीं हुई',e.message.slice(0,120))}}
if(clip.each)await clip.each(p,n/FPS,tap);await p.clock.runFor(DT);await p.evaluate(ms=>__step(ms),DT);const{data}=await sess.send('Page.captureScreenshot',{format:'jpeg',quality:93,optimizeForSpeed:true});fs.writeFileSync(`${dir}/${String(n).padStart(4,'0')}.jpg`,Buffer.from(data,'base64'))}
fs.writeFileSync(`${dir}/taps.json`,JSON.stringify({n:total,fps:FPS,taps:log}));console.log(name,total);await c.close()}));await b.close()})()
