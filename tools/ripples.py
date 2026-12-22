#!/usr/bin/env python3
"""भारत के चारों ओर कांथा के टाँकों की लहरें: नक्शे की सीमा से बराबर दूरी वाली रेखाएँ. चलाएँ: python3 tools/ripples.py (नक्शा बदले तभी)"""
import json, math, re, os
from PIL import Image, ImageDraw
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
m=json.load(open('docs/data/map.json')); PAD=230; S=.5; W=int((m['w']+2*PAD)*S); H=int((m['h']+2*PAD)*S)
im=Image.new('1',(W,H)); d=ImageDraw.Draw(im)
for k,s in m['states'].items():
    for ring in s['d'].split('Z'):
        P=[tuple((float(v)+PAD)*S for v in q.split(',')) for q in re.findall(r'-?[\d.]+,-?[\d.]+',ring)]
        if len(P)>2: d.polygon(P,fill=1,outline=1)
px=im.load(); INF=1e9
# ठीक दूरी (Felzenszwalb): पहले स्तंभ, फिर पंक्ति
def edt(f):
    n=len(f); v=[0]*n; z=[0]*(n+1); k=0; z[0]=-INF; z[1]=INF; o=[0]*n
    for q in range(1,n):
        s=((f[q]+q*q)-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k])
        while s<=z[k]:
            k-=1; s=((f[q]+q*q)-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k])
        k+=1; v[k]=q; z[k]=s; z[k+1]=INF
    k=0
    for q in range(n):
        while z[k+1]<q: k+=1
        o[q]=(q-v[k])**2+f[v[k]]
    return o
cols=[edt([0 if px[x,y] else 1e7 for y in range(H)]) for x in range(W)]
D=[[math.sqrt(v) for v in edt([cols[x][y] for x in range(W)])] for y in range(H)]
def contour(lv):
    seg={}
    def e(ax,ay,bx,by):
        a,b=D[ay][ax],D[by][bx]; t=(lv-a)/(b-a); return (round(ax+(bx-ax)*t,3),round(ay+(by-ay)*t,3))
    for y in range(H-1):
        for x in range(W-1):
            a,b,c,f=D[y][x]>lv,D[y][x+1]>lv,D[y+1][x+1]>lv,D[y+1][x]>lv
            if a==b==c==f: continue
            p=[]
            if a!=b:p.append(e(x,y,x+1,y))
            if b!=c:p.append(e(x+1,y,x+1,y+1))
            if c!=f:p.append(e(x,y+1,x+1,y+1))
            if f!=a:p.append(e(x,y,x,y+1))
            for i in range(0,len(p)-1,2): seg.setdefault(p[i],[]).append(p[i+1]); seg.setdefault(p[i+1],[]).append(p[i])
    out=[]
    while seg:
        ends=[k for k,v in seg.items() if len(v)==1]; s=ends[0] if ends else next(iter(seg)); L=[s]
        while True:
            n=seg.get(L[-1])
            if not n: seg.pop(L[-1],None); break
            q=n.pop(); 
            if not n: seg.pop(L[-1],None)
            r=seg.get(q)
            if r and L[-1] in r: r.remove(L[-1])
            L.append(q)
        if len(L)>12: out.append(L)
    return out
def dp(P,t):
    if len(P)<3: return P
    (ax,ay),(bx,by)=P[0],P[-1]; L=math.hypot(bx-ax,by-ay) or 1e-9; mi,md=0,0
    for i in range(1,len(P)-1):
        q=abs((bx-ax)*(ay-P[i][1])-(ax-P[i][0])*(by-ay))/L if L>1e-6 else math.hypot(P[i][0]-ax,P[i][1]-ay)
        if q>md: mi,md=i,q
    return dp(P[:mi+1],t)[:-1]+dp(P[mi:],t) if md>t else [P[0],P[-1]]
rip=[]
for dist in (13,27,43,61,81,103,127,153,181,211):
    o=''
    for L in contour(dist*S):
        L=[tuple(sum(L[max(0,min(len(L)-1,i+j))][a] for j in range(-3,4))/7 for a in (0,1)) for i in range(len(L))]+[L[0]]
        h=len(L)//2; P=dp(L[:h+1],.35)[:-1]+dp(L[h:],.35)
        o+='M'+'L'.join(f'{x/S-PAD:.0f},{y/S-PAD:.0f}' for x,y in P)
    rip.append(o)
json.dump(rip,open('tools/geo/ripples.json','w'),separators=(',',':')); print([len(r) for r in rip])
