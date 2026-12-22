# संगीत और ध्वनियाँ: सब गणित से बनी हैं, कोई बाहरी नमूना नहीं
import numpy as np,json,sys,wave,os
from scipy.signal import lfilter,butter,sosfilt,fftconvolve
SR=48000;rng=np.random.default_rng(4)
Q=json.load(open('www/cues.json'));ev=json.load(open('ev.json'));END=Q['end'];N=int(SR*(END+.5));V=Q['v'];B=ev['bnd']
buf={k:np.zeros((2,N)) for k in('drum','mel','pad','fx','vo')}
def add(b,t,x,g=1,pan=0):
    i=int(round(t*SR));
    if i<0: x=x[-i:];i=0
    n=min(len(x),N-i)
    if n<=0:return
    l,r=np.cos((pan+1)*np.pi/4)*1.414,np.sin((pan+1)*np.pi/4)*1.414
    buf[b][0,i:i+n]+=x[:n]*g*l;buf[b][1,i:i+n]+=x[:n]*g*r
T=lambda d:np.arange(int(d*SR))/SR
nz=lambda d:rng.standard_normal(int(d*SR))
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,min(hi,SR*.49)],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
# ---- ढोलक ----
def ge(v=1,f=74,bend=1.0):
    t=T(.55);ph=2*np.pi*np.cumsum(f*(1+1.1*np.exp(-t*34)+.16*bend*np.exp(-((t-.11)/.06)**2)))/SR
    return v*(np.sin(ph)*np.exp(-t*7.5)+.28*np.sin(2*ph)*np.exp(-t*13)+np.pad(lp(nz(.02),900)*np.exp(-T(.02)*190)*.5,(0,len(t)-int(.02*SR))))
def na(v=1,f=392):
    t=T(.3);x=sum(a*np.sin(2*np.pi*f*k*t+p)*np.exp(-t*d) for k,a,d,p in[(1,.55,17,0),(2.0,.8,20,.4),(3.01,.42,28,1.),(4.05,.22,38,.2),(5.1,.12,48,2)])
    return v*(x*.6+np.pad(bp(nz(.012),1800,7000)*np.exp(-T(.012)*320)*.8,(0,len(t)-int(.012*SR))))
def ka(v=1): return v*bp(nz(.07),900,3800)*np.exp(-T(.07)*85)*1.1
def ghu(v=1):
    t=T(.12);return v*(hp(nz(.12),6500)*np.exp(-t*44)*.5+sum(np.sin(2*np.pi*f*t+rng.random()*6)*np.exp(-t*36) for f in(5230,6120,7340,8110))*.07)
def clap(v=1):
    x=np.zeros(int(.22*SR))
    for d,g in((0,.7),(.011,.6),(.023,1)): 
        y=bp(nz(.16),900,4200)*np.exp(-T(.16)*34)*g;i=int(d*SR);x[i:i+len(y)]+=y
    return v*x*.6
# ---- तार: कार्प्लस-स्ट्रॉन्ग ----
def pluck(f,d=1.4,br=.5,damp=.996,v=1):
    n=int(d*SR);p=SR/f;Np=int(p);fr=p-Np;e=np.zeros(n);m=min(n,Np);e[:m]=lp(nz(m/SR+.001)[:m],1500+7500*br,1)
    e[:m]-=e[:m].mean();a=np.zeros(Np+3);a[0]=1;g=damp;a[Np]-=g*.5*(1-fr);a[Np+1]-=g*.5;a[Np+2]-=g*.5*fr
    y=lfilter([1],a,e);y/=np.abs(y).max()+1e-9;return v*y*np.minimum(1,(n-np.arange(n))/(SR*.06))
_c={}
def santoor(f,v=1):
    if f not in _c:
        a=pluck(f,1.5,.75,.9965);b=pluck(f*1.0035,1.5,.6,.9965);c=pluck(f*2,.8,.8,.992)*.25;x=a+.7*b;x[:len(c)]+=c;_c[f]=x*.5
    return _c[f]*v
def tumbi(f,v=1):
    k=('t',f)
    if k not in _c:_c[k]=np.tanh(pluck(f,.5,1,.985)*2.2)*.6
    return _c[k]*v
SA=146.832*2 # सा = D
R=[0,2,4,7,9] # भूपाली: सा रे ग प ध
def deg(n): return SA*2**((R[n%5]+12*(n//5))/12)
# ---- ध्वनियाँ ----
def whoosh(v,d=.62,lo=350,hi=5200):
    n=int(d*SR);t=np.linspace(0,1,n);x=nz(d);o=np.zeros(n);K=14
    for i in range(K):
        a,b=i/K,(i+1)/K;c=lo*(hi/lo)**np.sin(np.pi*min(1,(i+.5)/K*1.05));y=bp(x,c*.6,c*1.7,1);w=np.clip(1-np.abs(t-(a+b)/2)*K*.98,0,1);o+=y*w
    return v*o*np.sin(np.pi*t**.8)**1.6*.42
def boom(v):
    t=T(1.5);ph=2*np.pi*np.cumsum(44+95*np.exp(-t*20))/SR;x=np.sin(ph)*np.exp(-t*3.4);y=lp(nz(1.5),700)*np.exp(-t*9)*.55;return v*np.tanh((x+y)*1.5)*.85
def thud(v): t=T(.35);return v*np.sin(2*np.pi*np.cumsum(70+90*np.exp(-t*40))/SR)*np.exp(-t*14)*.8
def clink(v):
    t=T(.55);f=rng.uniform(.96,1.05);return v*(sum(a*np.sin(2*np.pi*q*f*t)*np.exp(-t*d) for q,a,d in((2950,.5,16),(4730,.42,22),(6890,.34,30),(9100,.2,44)))*.42+np.pad(hp(nz(.006),3000)*.5,(0,len(t)-int(.006*SR))))
def pop(v): t=T(.14);f=rng.uniform(.94,1.1);return v*np.sin(2*np.pi*np.cumsum(f*(420+620*np.minimum(1,t*16)))/SR)*np.exp(-t*30)*.6
def tap(v): t=T(.09);return v*(np.sin(2*np.pi*1150*t)*np.exp(-t*75)*.5+np.sin(2*np.pi*330*t)*np.exp(-t*60)*.6+hp(nz(.09),4000)*np.exp(-t*260)*.4)
def key(v): t=T(.03);return v*bp(nz(.03),1800,6500)*np.exp(-t*170)*.5
def spin(v):
    t=T(2.0);am=.55+.45*np.sin(2*np.pi*np.cumsum(17-3*t/2)/SR);return v*(bp(nz(2.0),260,1100)*am*.22+np.sin(2*np.pi*(148+3*np.sin(2*np.pi*8*t))*t)*am*.07)*np.minimum(1,t*7)*np.minimum(1,(2-t)*2.4)
def rise(v): n=int(.55*SR);t=np.linspace(0,1,n);x=nz(.55);return v*sum(bp(x,500*2**k,900*2**k,1)*np.clip(1-abs(t*4-k-.4),0,1) for k in range(4))*t**2*.8
def cloth(v):
    d=.9;n=int(d*SR);t=np.linspace(0,1,n);x=hp(nz(d),1200);e=np.zeros(n)
    for a in np.linspace(.02,.42,6): e+=np.exp(-((t-a)/.045)**2)
    for a in np.linspace(.5,.9,6): e+=.6*np.exp(-((t-a)/.05)**2)
    return v*lp(x,6500)*e*.2+whoosh(v*.55,d)[:n]
F=dict(whoosh=whoosh,boom=boom,thud=thud,clink=clink,pop=pop,tap=tap,key=key,spin=spin,rise=rise,cloth=cloth)
G=dict(whoosh=.5,boom=.8,thud=.5,clink=.42,pop=.34,tap=.62,key=.32,spin=.8,rise=.6,cloth=.7)
for t,k,v in ev['fx']: add('fx',t,F[k](v),G[k],rng.uniform(-.25,.25))
# ---- ताल: पहला सम लोगो बनते ही, आख़िरी सम पते पर ----
t0=[t for t,k,v in ev['fx'] if k=='boom'][1];tE=[t for t,k,v in ev['fx'] if k=='boom'][-1]
bars=round((tE-t0)/2.0);bar=(tE-t0)/bars;s16=bar/16
def swing(i): return s16*.10*(i%2)
D={0:('g',1),3:('n',.55),4:('n',.9),6:('g',.7),7:('k',.4),10:('g',.85),11:('n',.5),12:('n',.95),14:('n',.5),15:('k',.45)}
D2={0:('g',1),2:('n',.4),4:('n',.9),6:('g',.75),8:('g',.6),9:('k',.4),10:('n',.6),12:('n',1),13:('n',.5),14:('g',.7),15:('n',.6)}
def groove(t,i,v,full):
    P=D2 if i%4==3 else D
    for q,(k,a) in P.items():
        a*=v*rng.uniform(.9,1.05);tt=t+q*s16+swing(q)+rng.uniform(-.003,.003);add('drum',tt,dict(g=ge,n=na,k=ka)[k](a),.62 if k=='g' else .3,-.12 if k=='g' else .2)
    for q in range(0,16,2): add('drum',t+q*s16+swing(q),ghu(v*(.9 if q%4==2 else .5)),.2,.35)
    if full:
        for q in(4,12): add('drum',t+q*s16,clap(v*.8),.24,-.2)
M1=[[0,0,2,3],[3,0,4,2],[6,0,3,2],[8,0,2,2],[10,0,1,2],[12,0,2,3]]
RF=[[(0,5),(2,7),(3,8),(6,7),(8,6),(10,5),(12,7)],[(0,8),(3,7),(4,6),(6,5),(8,6),(10,3),(12,5)],[(0,5),(2,7),(3,8),(6,9),(8,10),(11,9),(12,8)],[(0,9),(2,8),(4,7),(6,6),(8,7),(10,6),(12,5),(14,5)]]
quiet=[(B['t4'],B['t7'])] # सिखाते समय संगीत हल्का
for i in range(bars):
    t=t0+i*bar;full=not any(a-.6<t<b-.4 for a,b in quiet);sug=B['t8']-.6<t<B['t9']-.4;v=1 if full and not sug else .72
    groove(t,i,v,full and not sug)
    for q,n in RF[i%4]: add('mel',t+q*s16+swing(q),santoor(deg(n)),.27 if full and not sug else .15,.25 if q%4 else -.1)
    if full and not sug:
        for q in(0,3,6,8,11,14): add('mel',t+q*s16+swing(q),tumbi(deg(5 if q in(0,6,8) else 8 if q==3 else 7)),.075,-.35)
    root=[0,0,3,0][i%4];
    for q in(0,10): add('pad',t+q*s16,pluck(deg(root)/4,1.6,.18,.9975),.42)
# शुरुआत: अकेला संतूर और तानपुरा, जैसे कोई याद
for t in np.arange(0.05,t0-.3,1.05):
    for j,(f,p) in enumerate(((SA*.75,-.4),(SA,.3),(SA,-.2),(SA/2,0))): add('pad',t+j*.26,pluck(f,2.6,.35,.9985),.16,p)
for t,n in((.12,5),(.5,7),(.9,8),(1.45,7),(1.9,10),(2.35,8),(2.9,7),(3.3,8),(3.75,9),(4.2,8),(4.6,7),(B['t2']+.3,5),(B['t2']+.7,7),(B['t2']+1.1,8),(B['t2']+1.5,9),(B['t2']+1.9,10),(B['t2']+2.3,12)): 
    if t<t0-.25: add('mel',t,santoor(deg(n)),.26,rng.uniform(-.3,.3))
for i in range(12): 
    x=t0-12*s16+i*s16
    if i>3: add('drum',x,na(.35+.05*i),.26,.2)
    if i%4==0 and i: add('drum',x,ge(.6),.5)
# अंत: दो आवर्तन, फिर तिहाई, और सम
k=int((END-3.4-tE)//bar);k=max(1,k)
for i in range(k):
    groove(tE+i*bar,i,1,True)
    for q,n in RF[i%4]: add('mel',tE+(i*16+q)*s16+swing(q),santoor(deg(n)),.27,.2)
    for q in(0,10): add('pad',tE+(i*16+q)*s16,pluck(deg(0)/4,1.6,.18,.9975),.42)
tt=tE+k*bar;ph=[(0,'g',8),(1,'n',7),(2,'n',8),(3,'g',9)]
for r in range(3):
    for j,(q,d,n) in enumerate(ph):
        x=tt+(r*5+q)*s16;add('drum',x,ge(1) if d=='g' else na(1),.6 if d=='g' else .34);add('mel',x,santoor(deg(n+(r if q==3 else 0))),.34,.1)
sam=tt+15*s16;add('drum',sam,ge(1.1),.75);add('drum',sam,clap(1),.3);add('fx',sam,boom(.7),.5)
for n,g in((0,.4),(3,.3),(5,.42),(7,.26),(10,.36)): add('mel',sam+.012*n/3,santoor(deg(n)),g,(n-5)/12)
print('ताल',round(60/(bar/4),1),'BPM, सम',round(t0,2),round(tE,2),'आख़िरी',round(sam,2))
# ---- कमरे की गूँज ----
def verb(x,d=1.6,mix=.16):
    t=T(d);out=x.copy()
    for c in(0,1): ir=lp(hp(rng.standard_normal(len(t)),300),5200)*np.exp(-t*4.6);ir/=np.sqrt((ir**2).sum());out[c]+=mix*fftconvolve(x[c],ir)[:x.shape[1]]
    return out
# ---- आवाज़ ----
vf='voice/%s.wav'
for k,(a,b) in V.items():
    if not os.path.exists(vf%k): continue
    w=wave.open(vf%k);x=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768;sr=w.getframerate()
    from scipy.signal import resample_poly
    from math import gcd
    g=gcd(sr,SR);x=resample_poly(x,SR//g,sr//g);x=hp(x,85)
    x+=.22*hp(x,3200,1) # थोड़ी चमक
    e=np.sqrt(lp(x**2,14,1).clip(1e-9));m=np.percentile(e,90);x=x*(np.maximum(e,m*.12)/m)**-.32;x/=np.sqrt((x[e>m*.25]**2).mean());add('vo',a,x,.115)
vo=buf['vo'];env=np.sqrt(lp((vo**2).mean(0),7,1).clip(0));env=np.clip(env/.06,0,1)
k=int(.09*SR);env=np.convolve(env,np.ones(k)/k,'same');duck=1-.62*env
mus=verb(buf['mel'],1.8,.30)*1.0+verb(buf['drum'],.9,.10)*.95+buf['pad']*.8
fxb=verb(buf['fx'],1.0,.12)*(1-.35*env)
vr=verb(vo,.5,.05)
mus*=duck
fade=np.ones(N);f=int(.9*SR);e=int(END*SR);fade[e-f:e]=np.linspace(1,0,f)**1.5;fade[e:]=0
mix=(mus*.62+fxb*.62+vr*1.5)*fade;mix=mix[:,:e];mix=np.tanh(mix/ max(.9,np.percentile(np.abs(mix),99.97))*1.15)*.86
o=wave.open('mix.wav','wb');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((mix.T*32767).clip(-32767,32767).astype('<i2').tobytes());o.close()
for n,x in(('संगीत',mus*.62),('ध्वनि',fxb*.62),('आवाज़',vr*1.5)): print(n,round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1),'dB')
