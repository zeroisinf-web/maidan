import sys,json,time,torch,wave,numpy as np
from pathlib import Path
from safetensors.torch import load_file
from chatterbox.mtl_tts import *
import chatterbox.mtl_tts as M
torch.set_num_threads(int(sys.argv[4]) if len(sys.argv)>4 else 4)
d=Path('cb');ve=VoiceEncoder();ve.load_state_dict(load_file(d/'ve.safetensors'));ve.eval()
t3=T3(T3Config.multilingual());st=load_file(d/'t3_hi.safetensors');t3.load_state_dict(st);t3.eval()
g=S3Gen();print('s3gen',g.load_state_dict(load_file(d/'s3gen_v3.safetensors'),strict=False));g.eval()
tk=MTLTokenizer(str(d/'grapheme_mtl_merged_expanded_v1.json'))
m=ChatterboxMultilingualTTS(t3,g,ve,tk,'cpu',conds=None)
ref,seeds,keys=sys.argv[1],[int(x) for x in sys.argv[2].split(',')],sys.argv[3].split(',')
L=json.load(open('lines.json'));m.prepare_conditionals(f'ref/{ref}.wav',exaggeration=.55)
for s in seeds:
    for k in (L if keys==['all'] else keys):
        t0=time.time();torch.manual_seed(s);x=m.generate(L[k],language_id='hi',exaggeration=.55,cfg_weight=.5,temperature=.7).squeeze().numpy()
        w=wave.open(f'out/cb_{ref}_{s}-{k}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(m.sr);w.writeframes((x.clip(-1,1)*32767).astype('<i2').tobytes());w.close();print(ref,s,k,round(len(x)/m.sr,2),'सेकंड, लगा',round(time.time()-t0,1),flush=True)
