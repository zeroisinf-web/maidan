# चुनी हुई आवाज़ों से समय-सूची: python cues.py (tts/pick.json: पंक्ति → फ़ाइल)
import json,wave,sys,re,numpy as np,os,difflib
T=os.path.dirname(os.path.abspath(__file__))+'/tts/';pick=json.load(open(T+'pick.json'));os.makedirs('voice',exist_ok=True)
GAP={'1':1.15,'2':1.75,'3':1.5,'4':.55,'5':.6,'6':1.7,'7':1.35,'8':1.5,'9':.95} # किसके बाद कितनी साँस (अनुपात)
D={}
for k,f in pick.items():
    w=wave.open(T+'out/'+f+'.wav');sr=w.getframerate();x=np.frombuffer(w.readframes(10**8),np.int16).astype(float)
    n=int(.02*sr);e=np.sqrt(np.convolve(x**2,np.ones(n)/n,'same'));i=np.where(e>.03*np.percentile(e,97))[0];a,b=max(0,i[0]-int(.03*sr)),min(len(x),i[-1]+int(.09*sr));y=x[a:b].copy();m=int(.02*sr);y[:m]*=np.linspace(0,1,m);y[-m:]*=np.linspace(1,0,m)
    o=wave.open(f'voice/{k}.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes(y.astype('<i2').tobytes());o.close();D[k]=len(y)/sr
S=sum(D.values());END=60;tail=3.9;free=END-tail-.35-S;q=free/sum(GAP.values());print('बोल',round(S,2),'साँस का गुणक',round(q,2))
t=.35;V={}
for k in map(str,range(1,11)): V[k]=[round(t,3),round(t+D[k],3)];t+=D[k]+GAP.get(k,0)*q
json.dump(D,open('voice/d.json','w'))
from faster_whisper import WhisperModel
m=WhisperModel(T+'wh',device='cpu',compute_type='int8',cpu_threads=4)
W={};need={'1':['धूल','कंचों','शाम','याद'],'2':['यह','मैदान'],'6':['कहानी','शुरू'],'7':['दोस्त','इंटरनेट'],'8':['सुझाइए'],'9':['लॉगिन','विज्ञापन','मुफ़्त']}
nz=lambda s:re.sub('[़।,!?.ँं ]','',s)
L=json.load(open(T+'lines.json'))
for k,ws in need.items():
    seg,_=m.transcribe(f'voice/{k}.wav',language='hi',beam_size=5,word_timestamps=True,initial_prompt=L[k]);A=[w for s in seg for w in s.words];lo=0;full=L[k].split()
    for w in ws:
        c=[(difflib.SequenceMatcher(None,nz(w),nz(a.word)).ratio(),-i,a) for i,a in enumerate(A) if a.start>=lo];best=max(c,key=lambda z:(z[0],z[1])) if c else (0,0,None)
        i=next(j for j,x in enumerate(full) if nz(x).startswith(nz(w)[:4]));est=len(' '.join(full[:i]))/len(' '.join(full))*D[k]
        at=best[2].start if best[0]>.55 else est;lo=at;W[w]=round(V[k][0]+at,2);print(k,w,'सुना' if best[0]>.55 else 'अनुमान',best[2].word if best[2] else '',round(at,2),'अनुमान',round(est,2))
q=json.load(open('www/cues.json'));q.update(end=END,v=V,m=W);json.dump(q,open('www/cues.json','w'),ensure_ascii=False);print(V)
