#!/usr/bin/env python3
"""सूची (data/*.txt) से वेबसाइट का डेटा (docs/data/*.json) बनाता है.  चलाएँ: python3 tools/build.py"""
import json, math, re, glob, os, collections, sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
OUT='docs/data'; os.makedirs(OUT,exist_ok=True)
SEARCH_DATE='2026-12-22'
def rows(f):
    for l in open(f,encoding='utf-8'):
        l=l.rstrip('\n')
        if l and l[0]!='#': yield l.split('|')

# ---------- नक्शा: Albers प्रक्षेप ----------
R=6371; p1,p2,p0,l0=[math.radians(x) for x in (12.0,32.0,22.0,82.0)]
n=(math.sin(p1)+math.sin(p2))/2; C=math.cos(p1)**2+2*n*math.sin(p1); r0=math.sqrt(C-2*n*math.sin(p0))/n
def proj(lon,lat):
    r=math.sqrt(C-2*n*math.sin(math.radians(lat)))/n; t=n*(math.radians(lon)-l0)
    return r*math.sin(t), r0-r*math.cos(t)
NAME={'Andaman & Nicobar':'AN','Andaman and Nicobar':'AN','Dadra and Nagar Haveli':'DN','Andaman and Nicobar Islands':'AN','Dadra and Nagar Haveli and Daman and Diu':'DN','Jammu and Kashmir':'JK','Jammu & Kashmir':'JK','Orissa':'OD','Uttaranchal':'UK','NCT of Delhi':'DL'}
states={r[0]:dict(hi=r[1],en=r[2],famous=r[3],also=[x for x in r[4].split(';') if x],why=r[5]) for r in rows('data/states.txt')}
for k,v in states.items(): NAME.setdefault(v['en'],k)
geo=json.load(open('tools/geo/states.geojson')); polys={}
for f in geo['features']:
    g=f['geometry']; nm=f['properties']['ST_NM'].strip(); cs=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    if nm not in NAME: sys.exit('अनजान राज्य: '+nm)
    polys[NAME[nm]]=[[[proj(*c[:2]) for c in ring] for ring in poly] for poly in cs]
# मूल नक्शे में लक्षद्वीप का सिर्फ़ मिनिकॉय था और माहे था ही नहीं: सही जगह पर, दिखने लायक बड़ा टापू (असली तट-रेखा नहीं)
def isle(lat,lon,a=.035,b=.055): return [[proj(lon+a*math.cos(t*math.pi/8),lat+b*math.sin(t*math.pi/8)) for t in range(17)]]
ISLES=[(10.57,72.64),(10.81,73.67),(10.09,73.64),(11.223,72.776),(10.85,72.19),(11.123,72.724),(11.483,73.005),(11.55,72.15),(11.683,72.70),(8.28,73.05)] # कवरत्ती पहले
polys['LD']=[isle(*c) for c in ISLES]; polys['PY'].append(isle(11.701,75.537,.03,.03))
assert len(polys)==36 and set(polys)==set(states)
xs=[x for ps in polys.values() for po in ps for x,_ in po[0]]; ys=[y for ps in polys.values() for po in ps for _,y in po[0]]
W=1000; sc=W/(max(xs)-min(xs)); x0,y1=min(xs),max(ys); H=(max(ys)-min(ys))*sc
px=lambda x,y:((x-x0)*sc,(y1-y)*sc)
def P(lon,lat): return px(*proj(lon,lat))
def area(r): return sum(r[i][0]*r[i-1][1]-r[i-1][0]*r[i][1] for i in range(len(r)))/2
def inside(x,y,ring):
    c=False
    for i in range(len(ring)):
        (ax,ay),(bx,by)=ring[i],ring[i-1]
        if (ay>y)!=(by>y) and x<(bx-ax)*(y-ay)/(by-ay)+ax: c=not c
    return c
def dist(x,y,ring):
    m=1e9
    for i in range(len(ring)):
        (ax,ay),(bx,by)=ring[i],ring[i-1]; dx,dy=bx-ax,by-ay; L=dx*dx+dy*dy
        t=max(0,min(1,((x-ax)*dx+(y-ay)*dy)/L)) if L else 0; m=min(m,math.hypot(x-ax-t*dx,y-ay-t*dy))
    return m
M={}
for k,ps in polys.items():
    rings=[[px(*c) for c in po[0]] for po in ps]; holes=[[px(*c) for c in h] for po in ps for h in po[1:]]
    big=rings[0] if k=='LD' else max(rings,key=lambda r:abs(area(r))); d=''
    if k=='PY': big=max((r for r in rings if inside(*P(79.80,11.93),r)),key=lambda r:abs(area(r))) # पुदुच्चेरी शहर वाला हिस्सा
    dec=2 if k in('CH','LD','DN','PY','DL','SK','GA') else 1
    for r in rings+holes:
        d+='M'+'L'.join(f'{x:.{dec}f},{y:.{dec}f}' for x,y in r[:-1])+'Z'
    X=[x for r in rings for x,_ in r]; Y=[y for r in rings for _,y in r]
    bx=[min(X),min(Y),max(X),max(Y)]
    # भीतर का सबसे खुला बिंदु (लेबल के लिए)
    bb=[min(x for x,_ in big),min(y for _,y in big),max(x for x,_ in big),max(y for _,y in big)]; best=(-1,0,0)
    N=24
    for i in range(1,N):
        for j in range(1,N):
            x=bb[0]+(bb[2]-bb[0])*i/N; y=bb[1]+(bb[3]-bb[1])*j/N
            if inside(x,y,big):
                q=dist(x,y,big)
                if q>best[0]: best=(q,x,y)
    M[k]=dict(d=d,b=[round(v,2) for v in bx],c=[round(best[1],2),round(best[2],2)],big=big,holes=holes,rings=rings)

# ---------- हल्का नक्शा: पूरे भारत वाले दृश्य के लिए कम बिंदु। साझा सीमा दोनों राज्यों में एक जैसी रहती है ----------
own=collections.defaultdict(set)
for k in M:
    for r in M[k]['rings']+M[k]['holes']:
        for x,y in r: own[round(x,2),round(y,2)].add(k)
span={k:max(m['b'][2]-m['b'][0],m['b'][3]-m['b'][1]) for k,m in M.items()}
def thin(P,t):
    if len(P)<3: return P
    (ax,ay),(bx,by)=P[0],P[-1]; dx,dy=bx-ax,by-ay; L=math.hypot(dx,dy)
    q=[abs((x-ax)*dy-(y-ay)*dx)/L if L else math.hypot(x-ax,y-ay) for x,y in P[1:-1]]; i=max(range(len(q)),key=q.__getitem__)
    return [P[0],P[-1]] if q[i]<t else thin(P[:i+2],t)[:-1]+thin(P[i+1:],t)
def light(ring,tol):
    R=[(round(x,2),round(y,2)) for x,y in ring[:-1]]; m=len(R)
    cut=[i for i in range(m) if own[R[i]]!=own[R[i-1]] or own[R[i]]!=own[R[(i+1)%m]]]
    if len(cut)<2: a=R.index(min(R)); cut=sorted({a,max(range(m),key=lambda i:math.hypot(R[i][0]-R[a][0],R[i][1]-R[a][1]))})
    out=[]
    for a,z in zip(cut,cut[1:]+[cut[0]+m]):
        arc=[R[i%m] for i in range(a,z+1)]; ks=set.intersection(*(own[q] for q in arc)); t=min(tol(k) for k in ks); fl=arc[0]>arc[-1]
        if fl: arc=arc[::-1]
        arc=thin(arc,t); out+=(arc[::-1] if fl else arc)[:-1]
    return out
def path(rings,dec): # छोटे अक्षर वाले पथ: हर बिंदु पिछले से दूरी में, इसलिए आधा वज़न
    f=10**dec; g=lambda v:('%g'%(v/f)); d=''
    for r in rings:
        q=[(round(x*f),round(y*f)) for x,y in r]; q=[c for i,c in enumerate(q) if c!=q[i-1]]
        if len(q)<3: continue
        d+=f'M{g(q[0][0])} {g(q[0][1])}l'+' '.join(f'{g(c[0]-a[0])} {g(c[1]-a[1])}' for a,c in zip(q,q[1:]))+'z'
    return d
small={'CH','LD','DN','PY','DL','SK','GA'}; shapes={}
for k,m in M.items():
    al=m['rings']+m['holes']; shapes[k]=path([r[:-1] for r in al],2 if k in small else 1)
    keep=[r for r in al if k in ('AN','LD','PY','DN') or abs(area(r))>.25 or r is m['big']]
    m['lite']=path([light(r,lambda k:min(.5,span[k]/250)) for r in keep],1)
boot=''.join(path([light(r,lambda k:3) for r in m['rings'] if abs(area(r))>40],0) for m in M.values())

# ---------- खेल ----------
places={r[0]:dict(hi=r[1] or r[0],en=r[2] or r[0],ll=(float(r[3]),float(r[4])) if r[3] else None,lv=r[5]) for r in rows('data/places.txt')}
srcs={r[0]:dict(t=r[1],y=int(r[2]) if r[2] else 0,k=r[3],u=r[4]) for r in rows('data/sources.txt')}
play={}
for l in open('data/play-map.txt',encoding='utf-8'):
    if l[0]=='#' or ' = ' not in l: continue
    k,v=l.rstrip('\n').split(' = ',1)
    for nm in v.split(' ; '):
        if nm in play: sys.exit('दो बार: '+nm)
        play[nm.strip()]=k
hist={}
for f in sorted(glob.glob('data/history/*.txt')):
    for r in rows(f):
        if len(r)<3: sys.exit(f'{f}: {r}')
        hist[r[0]]=[r[1],r[2]]
games=[]; seen={}; slugs=set()
for f in sorted(glob.glob('data/games/*.txt')):
    for r in rows(f):
        if len(r)!=10: sys.exit(f'{f}: {r}')
        hi,en,al,st,cat,conf,sr,pl,pc,note=r
        if en in seen: sys.exit('दोहरा नाम '+en)
        st=st.split(','); sr=sr.split(',')
        for s in st:
            if s!='IN' and s not in states: sys.exit(f'{en}: राज्य? {s}')
        for s in sr:
            if s not in srcs: sys.exit(f'{en}: स्रोत? {s}')
        slug=re.sub(r'[^a-z0-9]+','-',en.lower()).strip('-'); 
        while slug in slugs: slug+='-2'
        slugs.add(slug)
        g=dict(i=slug,h=hi,e=en,s=st,c=int(cat),k=conf,r=sr,p=pl)
        A=[]; low={hi.lower(),en.lower()}
        for a in al.split(';'):
            a=a.strip()
            if a and a.lower() not in low: A.append(a); low.add(a.lower())
        if A: g['a']=A
        if note: g['n']=note
        if en in play:
            if pl in 'HRQ': sys.exit(f'{en}: {pl} पर इंजन')
            g['g']=play[en]
        if en in hist: g['t']=hist[en]
        if pc:
            nm,_,ll=pc.partition('@'); q=places.get(nm)
            if not q: sys.exit(f'{en}: जगह? {nm}')
            pos=tuple(map(float,ll.split(','))) if ll else q['ll']
            if q['lv']!='s' and pos: g['pl']=[q['hi'],q['en'],q['lv']]; g['_ll']=pos
        seen[en]=len(games); games.append(g)
for nm in list(play)+list(hist):
    if nm not in seen: sys.exit('सूची में नहीं: '+nm)

# ---------- असली खेल से फ़र्क़ ----------
by={g['i']:g for g in games}
for l in open('data/fit.txt',encoding='utf-8'):
    l=l.strip()
    if not l or l[0]=='#': continue
    f=l.split(' | ')
    if len(f)!=3 or not by.get(f[0],{}).get('g'): sys.exit('फ़र्क़: '+l[:80])
    by[f[0]]['f']=f[1:]

# ---------- हर राज्य में पिन ----------
def spread(k,need,avoid):
    m=M[k]; big=m['big']; rings=m['rings'] if k in('AN','LD','PY','DN') else [big]
    if k=='LD': # हर खेल अलग द्वीप पर, जहाँ पहले से कोई न हो
        free=[c for c in (P(b,a) for a,b in ISLES) if all(math.hypot(c[0]-a,c[1]-b)>4 for a,b in avoid)]
        return [free[i%len(free)] for i in range(need)]
    if k in ('PY','DN','CH'):   # बहुत छोटे: केंद्र के चारों ओर घुमाव में
        cx,cy=m['c']; s={'PY':1.0,'DN':.55,'CH':.32}[k]
        return [(cx+s*math.sqrt(i+.5)*math.cos(i*2.39996),cy+s*math.sqrt(i+.5)*math.sin(i*2.39996)) for i in range(need)]
    A=sum(abs(area(r)) for r in rings); step=math.sqrt(A/max(need,1))*1.05
    for _ in range(60):
        pts=[]
        for ring in rings:
            X=[x for x,_ in ring]; Y=[y for _,y in ring]; j=0; y=min(Y)+step/2
            while y<max(Y):
                x=min(X)+(step/2 if j%2 else step)
                while x<max(X):
                    if inside(x,y,ring) and dist(x,y,ring)>step*.3 and all(math.hypot(x-a,y-b)>step*.62 for a,b in avoid) and not any(inside(x,y,h) for h in m['holes']): pts.append((x,y))
                    x+=step
                y+=step*.87; j+=1
        if len(pts)>=need: break
        step*=.94
    # बराबर फैलाव: केंद्र के पास से शुरू
    keep=[pts[int(i*len(pts)/need)] for i in range(need)]
    return keep
TINY={'LD','AN','DN','PY','CH','DL'}
def land(k,x,y): return any(inside(x,y,r) for r in M[k]['rings'])
def snap(k,x,y): # नक्शे की रेखा सरल है: ज़रा बाहर पड़ी जगह को सीमा के भीतर लाओ
    if k in TINY or land(k,x,y): return x,y
    best=None
    for r in M[k]['rings']:
        for i in range(len(r)):
            (ax,ay),(bx,by)=r[i],r[i-1]; dx,dy=bx-ax,by-ay; L=dx*dx+dy*dy
            u=max(0,min(1,((x-ax)*dx+(y-ay)*dy)/L)) if L else 0; a,c=ax+u*dx,ay+u*dy; e=math.hypot(x-a,y-c)
            if best is None or e<best[0]: best=(e,a,c)
    e,a,c=best
    for f in (1,.6,.3):
        n=e or 1; p,q=a+(a-x)/n*f,c+(c-y)/n*f
        if land(k,p,q): return p,q
    return x,y
view={}
for k in states:
    here=[i for i,g in enumerate(games) if k in g['s']]
    def home(g): # पहला राज्य = सबसे पुराना दर्ज ठिकाना
        s=[x for x in g['s'] if x!='IN']; return s[0] if s and 'IN' not in g['s'][:1] or '_ll' in g and s else None
    exact=[]; rest=[]
    for i in here:
        g=games[i]
        if '_ll' in g:
            x,y=P(g['_ll'][1],g['_ll'][0]); b=M[k]['b']
            if land(k,x,y) or (g['s'][0]==k and b[0]-6<x<b[2]+6 and b[1]-6<y<b[3]+6): exact.append((i,*snap(k,x,y))); continue
        rest.append(i)
    # एक ही जगह के खेल: घुमाव में फैलाओ
    size=math.sqrt(sum(abs(area(r)) for r in M[k]['rings'])/max(len(here),12))*.42
    by=collections.defaultdict(list)
    for i,x,y in exact: by[(round(x,1),round(y,1))].append(i)
    pins=[]
    for (x,y),L in by.items():
        j=0
        for i in L:
            for q in range(j,j+80): # सीमा के बाहर पड़ने वाली जगह छोड़ो
                rr=size*1.15*math.sqrt(q); a,c=x+rr*math.cos(q*2.39996),y+rr*math.sin(q*2.39996)
                if k in TINY or land(k,a,c): break
            else: a,c=x+size*1.15*math.sqrt(j)*math.cos(j*2.39996),y+size*1.15*math.sqrt(j)*math.sin(j*2.39996); q=j
            j=q+1; pins.append([i,round(a,2),round(c,2),1])
    if rest:
        rest.sort(key=lambda i:(games[i]['c'],games[i]['e']))
        for i,(x,y) in zip(rest,spread(k,len(rest),[(a[1],a[2]) for a in pins])): pins.append([i,round(x,2),round(y,2),0])
    if len(pins)!=len(here): sys.exit(f'{k}: पिन {len(pins)} खेल {len(here)}')
    view[k]=dict(pins=pins,r=round(size,3)); out=[games[p[0]]['h'] for p in pins if k not in TINY and not land(k,p[1],p[2])]
    if out: print(k,'सीमा से बाहर:',' ; '.join(out))
for g in games: g.pop('_ll',None)
for k,s in states.items():
    for nm in [s['famous']]+s['also']:
        if nm not in seen: sys.exit(f'{k}: मशहूर खेल सूची में नहीं {nm}')
    s['f']=seen[s.pop('famous')]; s['also']=[seen[x] for x in s['also']]
    m=M[k]; view[k].update(f=s.pop('f'),also=s.pop('also')); g=games[view[k]['f']]
    s.update(d=m['lite'],b=m['b'],c=m['c'],np=len(view[k]['pins']),fg={x:g[x] for x in 'ihecg' if x in g})
# तीन किस्तें: पहले सिर्फ़ नक्शा (तुरंत दिखे), फिर खेल और राज्यों की बारीक सीमाएँ, फिर इतिहास
def put(f,o): json.dump(o,open(f'{OUT}/{f}.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
put('map',dict(w=W,h=round(H,1),n=len(games),pl=sum('g' in g for g in games),states=states,day=[{x:g[x] for x in 'ihecg'} for g in games if g['s'][0]=='IN' and 'g' in g]))
put('shapes',shapes)
put('story',{g['i']:{x:g.pop(x) for x in 'tf' if x in g} for g in games if 't' in g or 'f' in g})
put('games',dict(games=games,st=view,src=srcs,date=SEARCH_DATE,excluded=[r[:2] for r in rows('data/excluded.txt')]))
# खुलते ही दिखने वाली ख़ाली गुदड़ी, सीधे पन्ने में
q=open('docs/index.html',encoding='utf-8').read(); q2=re.sub(r'(<path id="ind" d=")[^"]*',lambda m:m.group(1)+boot,q)
if q2!=q: open('docs/index.html','w',encoding='utf-8').write(q2)

# ---------- रिपोर्ट ----------
mx=collections.Counter((s,g['c']) for g in games for s in g['s'])
empty=[(s,c) for s in states for c in range(1,11) if not mx[s,c]]
print('खेल',len(games),'| खेलने लायक',sum('g' in g for g in games),'| इतिहास लिखा',len(hist),'| खाली खाने',len(empty),'/ 360')
import gzip
print('आकार KB (दबाकर):',{f:len(gzip.compress(open(f'{OUT}/{f}.json','rb').read(),9))//1024 for f in('map','games','shapes','story')},'खाका',len(boot))
import subprocess; subprocess.run([sys.executable,'tools/stamp.py'],check=True)
