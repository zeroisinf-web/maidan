#!/usr/bin/env python3
"""docs/ की कोई भी फ़ाइल बदले तो sw.js की मुहर बदलो, ताकि लौटने वालों को नया रूप मिले. चलाएँ: python3 tools/stamp.py (build.py और pigsfield.sh ख़ुद चलाते हैं)"""
import hashlib, os, re
D=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'docs'); h=hashlib.sha256()
for r,ds,fs in sorted(os.walk(D)):
    ds.sort()
    for f in sorted(fs):
        if f!='sw.js': p=os.path.join(r,f); h.update(os.path.relpath(p,D).encode()+open(p,'rb').read())
p=os.path.join(D,'sw.js'); s=open(p,encoding='utf-8').read(); n=re.sub(r"const C='maidan-[^']*'",f"const C='maidan-{h.hexdigest()[:10]}'",s)
if n!=s: open(p,'w',encoding='utf-8').write(n)
print('मुहर',h.hexdigest()[:10])
