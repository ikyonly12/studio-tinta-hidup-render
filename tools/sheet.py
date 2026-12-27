# python tools/sheet.py keluaran.png lebar a.png b.png ...
import sys; from PIL import Image
o,w=sys.argv[1],int(sys.argv[2]); I=[Image.open(p).convert('RGB') for p in sys.argv[3:]]; I=[i.resize((w,round(i.height*w/i.width)),Image.LANCZOS) for i in I]
S=Image.new('RGB',(sum(i.width for i in I)+12*(len(I)-1),max(i.height for i in I)),(18,18,20)); x=0
for i in I: S.paste(i,(x,0)); x+=i.width+12
S.save(o)
