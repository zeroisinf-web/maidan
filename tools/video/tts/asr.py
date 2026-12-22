# हर आवाज़ को सुनकर वापस लिखवाना और मूल लेख से मिलाना
import sys,json,re,difflib,glob,time
from faster_whisper import WhisperModel
m=WhisperModel('wh',device='cpu',compute_type='int8',cpu_threads=int(sys.argv[1]));L=json.load(open('lines.json'))
n=lambda s:re.sub(r'[\s।,!?.\-:"]+','',s.replace('ज़','ज').replace('फ़','फ').replace('क़','क').replace('ग़','ग').replace('ँ','ं').replace('ख़','ख').replace('ज़','ज').replace('फ़','फ').replace('क़','क'))
for pat in sys.argv[2:]:
    for f in sorted(glob.glob(f'out/{pat}.wav')):
        k=f.rsplit('-',1)[1][:-4];s,_=m.transcribe(f,language='hi',beam_size=5,condition_on_previous_text=False,word_timestamps=False);t=' '.join(x.text.strip() for x in s);print(f'{difflib.SequenceMatcher(None,n(L[k]),n(t)).ratio():.2f}',f[4:-4],'|',t,flush=True)
