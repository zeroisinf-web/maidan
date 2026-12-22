"""मैदान का लोगो बनाता है: docs/icon.svg, docs/logo.svg और docs/index.html के भीतर का चिह्न.
म की सिरे की रेखा और खंभे चूने की लकीरें हैं, उनके बीच का ख़ाली खाना मैदान है, और गाँठ की जगह गेंद है.
बाक़ी अक्षर Mukta ExtraBold (SIL OFL) के हैं.  चलाएँ: pip install fonttools brotli; python3 tools/logo.py"""
import re,os
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import math
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
f=TTFont('docs/fonts/mukta-devanagari-800-normal.woff2');cm=f.getBestCmap();gs=f.getGlyphSet()
def gl(ch,dx):
    p=SVGPathPen(gs,ntos=lambda v:str(round(v)));gs[cm[ord(ch)]].draw(TransformPen(p,(1,0,0,-1,dx,642)));return p.getCommands(),gs[cm[ord(ch)]].width
r=lambda v:('%.0f'%v)
def ma(w=60,cx=146,cy=266,R=112,g=34,hb=104,sv=138,sx=82,left=-10):
    """म: सिरे की रेखा, बायाँ खंभा, आड़ी रेखा, दायाँ खंभा; गाँठ की जगह गेंद. y नीचे की ओर"""
    Y=lambda y:642-y;K=R+g;x2=sx+sv;d0=366+w;d1=d0+sv;adv=d1+70
    a=lambda x:cy+math.sqrt(K*K-(x-cx)**2);b=lambda y:cx+math.sqrt(K*K-(y-cy)**2)
    H=[(left,642),(adv+10,642),(adv+10,538),(d1,538),(d1,0),(d0,0),(d0,238),(b(238),238)]
    p='M'+'L'.join(f'{r(x)} {r(Y(y))}' for x,y in H)
    # गेंद के चारों ओर बराबर ख़ाली जगह
    p+=f'A{K} {K} 0 0 0 {r(b(342))} {r(Y(342))}H{r(d0)}V{r(Y(538))}H{r(x2)}V{r(Y(a(x2)))}A{K} {K} 0 0 0 {r(sx)} {r(Y(a(sx)))}V{r(Y(538))}H{r(left)}Z'
    return p,(cx,Y(cy),R),adv
def word(**k):
    p,c,x=ma(**k);P=[p]
    m,_=gl('ै',x);P.append(m)
    for ch in'दान':
        q,wd=gl(ch,x);P.append(q);x+=wd
    return ''.join(P),c,x
CH,YL,CLAY='#fffaf0','#ffc72c','#a84a26'
def dot(c,col=YL): return f'<circle cx="{c[0]}" cy="{r(c[1])}" r="{c[2]}" fill="{col}"/>'
if __name__=='__main__':
    p,c,adv=ma(w=100); W,wc,wx=word()
    s=1010; vx=(adv-s)/2-6; vy=321-s/2
    open('docs/icon.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{r(vx)} {r(vy)} {s} {s}"><path fill="{CLAY}" d="M{r(vx)} {r(vy)}h{s}v{s}h-{s}z"/><path fill="{CH}" d="{p}"/>{dot(c)}</svg>\n')
    box=f'-10 -315 {wx+20} 1040'
    open('docs/logo.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}"><title>मैदान</title><path fill="#2b1016" d="{W}"/>{dot(wc,"#d9480f")}</svg>\n')
    t=open('docs/index.html',encoding='utf-8').read()
    a=f'<a class="logo" href="#/" aria-label="मैदान, पहला पन्ना"><svg class="wm" viewBox="{box}" aria-hidden="true"><path fill="currentColor" d="{W}"/>{dot(wc)}</svg><svg class="mk1" viewBox="-10 0 {adv+20} 642" aria-hidden="true"><path fill="currentColor" d="{p}"/>{dot(c)}</svg></a>'
    t,n=re.subn(r'<a class="logo".*?</a>',lambda m:a,t,flags=re.S); assert n==1
    open('docs/index.html','w',encoding='utf-8').write(t)
