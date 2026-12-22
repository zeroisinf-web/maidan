import sys,torch,numpy as np,wave,json,time
from kokoro import KModel,KPipeline
L=json.load(open('lines.json'))
m=KModel(repo_id='hexgrad/Kokoro-82M',config='ko/config.json',model='ko/kokoro.pth').eval();p=KPipeline(lang_code='h',repo_id='hexgrad/Kokoro-82M',model=m)
for v in sys.argv[1:]:
    st=torch.load(f'ko/{v}.pt',weights_only=True)
    for k,t in L.items():
        a=np.concatenate([r.audio.numpy() for r in p(t,voice=st,speed=1.0)]);w=wave.open(f'out/{v}-{k}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(24000);w.writeframes((a.clip(-1,1)*32767).astype('<i2').tobytes());print(v,k,round(len(a)/24000,2),flush=True)
