"""मैदान का लोगो बनाता है: docs/icon.svg, docs/logo.svg और docs/index.html के भीतर का चिह्न.
चौपड़ की बिसात ऊपर से: चार हाथ, चार रंग. बीच का घर एक चौकोर है जिसमें कोने से कोने तक तिरछी रेखाएँ हैं;
दोनों खड़ी भुजाएँ और तिरछी रेखाओं का ऊपर वाला आधा मिलकर M बनाते हैं.
शब्द Mukta ExtraBold (SIL OFL) में है.  चलाएँ: pip install fonttools brotli; python3 tools/logo.py; फिर node tools/og.js"""
import re,os
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CH,IND='#fffaf0','#1c2c63'
# हाथों के रंग और बीच की हल्की रेखाओं का रंग: गहरे नीले, मैरून और उजले काग़ज़ पर
ON={'ind':('#ffc72c','#2fa56a','#e2412e','#3f7be0','#8795cb',CH),'red':('#ffc72c','#3cc27f','#ff6b3d','#5b9bff','#dc93a0',CH),'paper':('#f2ab00','#2a9a61','#d93a26','#2f6bd8','#a9a3b8',IND)}
G=2.4;Q=20;W=(2*Q-2*G)/3;L=50-Q-G-2*W-G
n=lambda v:('%.2f'%v).rstrip('0').rstrip('.')
def cell(x,y,c):
    a,b,d,e=c;return f'M{n(x)} {n(y+a)}a{a} {a} 0 0 1 {a}-{a}H{n(x+W-b)}a{b} {b} 0 0 1 {b} {b}V{n(y+W-d)}a{d} {d} 0 0 1-{d} {d}H{n(x+e)}a{e} {e} 0 0 1-{e}-{e}z'
ARM=''.join(cell(50-Q+i*(W+G),L+j*(W+G),(5 if (i,j)==(0,0) else 1.7,5 if (i,j)==(2,0) else 1.7,1.7,1.7)) for i in range(3) for j in range(2))
def mark(k,uid,w=7.4,f=3.2):
    y,g,r,b,mu,m=ON[k];a,z=50-Q,50+Q;i,j=a+w/2,z-w/2
    arms=''.join(f'<path fill="{c}"'+(f' transform="rotate({t} 50 50)"' if t else '')+f' d="{ARM}"/>' for t,c in((0,y),(90,g),(180,r),(270,b)))
    return f'''{arms}<clipPath id="{uid}"><path d="M{a} {a}H{z}V{z}H{a}z"/></clipPath><g clip-path="url(#{uid})" fill="none" stroke-miterlimit="10"><path stroke="{mu}" stroke-width="{f}" d="M{a} {n(a+f/2)}H{z}M{a} {n(z-f/2)}H{z}M50 50L{n(j)} {n(j)}M50 50L{n(i)} {n(j)}"/><path stroke="{m}" stroke-width="{w}" d="M{n(i)} {z}V{n(i)}L50 50L{n(j)} {n(i)}V{z}"/></g>'''
def word():
    from fontTools.ttLib import TTFont
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.transformPen import TransformPen
    f=TTFont('docs/fonts/mukta-devanagari-800-normal.woff2');cm=f.getBestCmap();gs=f.getGlyphSet();x=0;P=''
    for ch in'मैदान':
        p=SVGPathPen(gs,ntos=lambda v:str(round(v)));g=gs[cm[ord(ch)]];g.draw(TransformPen(p,(1,0,0,-1,x,0)));P+=p.getCommands();x+=g.width
    return P,x
if __name__=='__main__':
    P,adv=word();s=.072;box=lambda:f'0 0 {n(112+adv*s)} 100'
    wd=lambda col:f'<path fill="{col}" transform="translate(112 75) scale({s})" d="{P}"/>'
    p=17;open('docs/icon.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-p} {-p} {100+2*p} {100+2*p}"><path fill="{IND}" d="M{-p} {-p}H{100+p}V{100+p}H{-p}z"/>{mark("ind","m")}</svg>\n')
    open('docs/logo.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box()}"><title>मैदान</title>{mark("paper","ml")}{wd("#2b1016")}</svg>\n')
    t=open('docs/index.html',encoding='utf-8').read()
    a=f'<a class="logo" href="#/" aria-label="मैदान, पहला पन्ना"><svg viewBox="0 0 100 100" aria-hidden="true">{mark("red","mh")}</svg><svg class="wm" viewBox="112 0 {n(adv*s)} 100" aria-hidden="true">{wd("currentColor")}</svg></a>'
    t,k=re.subn(r'<a class="logo".*?</a>',lambda m:a,t,flags=re.S); assert k==1
    open('docs/index.html','w',encoding='utf-8').write(t)
