"""Susun gambar jadi satu lembar. python tools/lembar.py keluar.jpg tinggi kolom a.png b.png ... (label dari nama berkas)"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
o,h,k,*f=sys.argv[1:]; h,k=int(h),int(k); I=[]
F=ImageFont.load_default(size=max(12,h//36))
for p in f:
    a=Image.open(p).convert('RGB'); a=a.resize((round(a.width*h/a.height),h),Image.LANCZOS); d=ImageDraw.Draw(a); d.text((6,4),Path(p).stem,fill='white',stroke_width=2,stroke_fill='black',font=F); I.append(a)
b=(len(I)+k-1)//k; w=max(i.width for i in I); L=Image.new('RGB',(w*k,h*b),'white')
for i,a in enumerate(I): L.paste(a,((i%k)*w,(i//k)*h))
L.save(o,quality=90); print(o,L.size)
