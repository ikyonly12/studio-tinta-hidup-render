"""Dipanggil tools/pratinjau.mjs: lembar pratinjau beserta motivasinya, dan ukuran terang muka."""
import json,sys,textwrap
import numpy as np
from PIL import Image,ImageDraw,ImageFont
d=json.load(open(sys.argv[1],encoding='utf8')); F=lambda n:ImageFont.load_default(n); W=170; TX=430; o={}; n=len(d['shots']); kol=1 if n<4 else 2; G=[]
for s in d['shots']:
    I=[Image.open(g['berkas']).convert('RGB') for g in s['gambar']]; A=[np.asarray(i,float)/255 for i in I]; muka={}
    for g,a in zip(s['gambar'],A):
        H,Wd=a.shape[:2]
        for r,m in g['muka'].items():
            v=None
            if m['tampak']>=.5:
                cx,cy=m['pusat'][0]*Wd,m['pusat'][1]*H; h=m['tinggi']*H; x0,x1,y0,y1=int(max(0,cx-h*.2)),int(min(Wd,cx+h*.2)),int(max(0,cy-h*.2)),int(min(H,cy+h*.35)); p=a[y0:y1,x0:x1]
                if p.size: v=round(float((p@[.2126,.7152,.0722]).mean()),3)
            muka.setdefault(r,[]).append(v)
    o[s['id']]=dict(muka=muka,terang=[round(float(a.mean()),3) for a in A],beda=round(float(np.mean([np.abs(a-b).mean() for a,b in zip(A,A[1:])])),4)); G.append((s,I))
h=round(W*G[0][1][0].height/G[0][1][0].width); B=h+14; C=4*(W+6)+TX+10; K=Image.new('RGB',(kol*C+10,44+((n+kol-1)//kol)*B),'#14181f'); D=ImageDraw.Draw(K); D.text((12,10),f"PRATINJAU  {d['judul']}",font=F(20),fill='#ffd48a')
for i,(s,I) in enumerate(G):
    x0,y=10+(i%kol)*C,44+(i//kol)*B; m=s['motivasi']; c=m['camera']
    for j,(im,g) in enumerate(zip(I,s['gambar'])): K.paste(im.resize((W,h),Image.LANCZOS),(x0+j*(W+6),y)); D.text((x0+j*(W+6)+5,y+4),f"{g['frame']/d['fps']:.1f}",font=F(12),fill='#fff',stroke_width=1,stroke_fill='#000')
    t=x0+4*(W+6)+6; yy=y; w=lambda a,b,col: (a,b,col)
    for a,b,col in [w('',f"{s['id']}  {s['sebutan']}",'#ffd48a'),w('Baru: ',s['intent'],'#fff'),w('Sebab: ',m['because'],'#9fd0ff'),w('Aksi: ',m['action'],'#d5dbe6'),w(f"Kamera ({c['reason']}, {c['on']}): ",c['why'],'#d5dbe6'),w('Gerak: ',c.get('move') or 'diam','#aab4c4')]+[w(f"{a}: ",b,'#8f9bb0') for a,b in m['elements'].items()]:
        q=textwrap.fill(a+b,62); 
        if yy+15*(q.count('\n')+1)>y+h: break
        D.multiline_text((t,yy),q,font=F(12),fill=col,spacing=2); yy+=15*(q.count('\n')+1)+3
K.save(sys.argv[2]); print(json.dumps(o))
