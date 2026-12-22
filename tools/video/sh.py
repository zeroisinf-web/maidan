import sys,glob
from PIL import Image
f=sorted(glob.glob('s/*.jpg'));c=int(sys.argv[1]) if len(sys.argv)>1 else 4;W=2000//c;H=W*9//16
im=Image.new('RGB',(W*c,(H+4)*((len(f)+c-1)//c)),'white')
for i,x in enumerate(f): im.paste(Image.open(x).convert('RGB').resize((W-4,H),Image.LANCZOS),((i%c)*W,(i//c)*(H+4)))
im.save('s.png')
