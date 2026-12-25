"""Teks ucapan di kertas sobek (gaya style-03): urutan PNG selebar layar, kata muncul mengikuti ucapan. Dipanggil teks.py bila timeline bergaya style-03.
Letaknya dari teks-tata.json (tools/tata_teks.mjs), yang dipilih supaya tidak menutupi muka, tangan, atau benda."""
import json, math, os, shutil, zlib
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont
KERTAS={'narator':(255,243,214),'tokoh':(255,236,190)}; TINTA=(43,22,54); TEPI=(240,86,63)
def ukuran(teks,W):
    u=round(W*.07)
    while True:
        F=ImageFont.load_default(u); g=max(1,round(u*.03)); b=ImageDraw.Draw(Image.new('L',(1,1))).textbbox((0,0),teks,font=F,stroke_width=g)
        if b[2]-b[0]<=W*.76 or u<=8: return u,F,g,b
        u-=1
def tepi(r,n,k):
    a=np.convolve(r.standard_normal(n+16),np.ones(5)/5,'same')[8:8+n]*k+r.standard_normal(n)*k*.22; return a
def lembar(teks,suara,W):
    """Kertas kosong + topeng tiap kata. Mengembalikan (kertas RGBA, [topeng kata], tinggi)."""
    r=np.random.default_rng(zlib.crc32(teks.encode())); u,F,g,b=ukuran(teks,W); tw,th=b[2]-b[0],round(u*1.0); px,py=round(u*.62),round(u*.42); w,h=tw+2*px,th+2*py; S=3; P=round(u*.4); LB,TG=w+2*P,h+2*P
    def poli(k,o=0):
        n=max(24,w//7); m=max(8,h//7); A=tepi(r,n,k); B=tepi(r,n,k); C=tepi(r,m,k*.8); D=tepi(r,m,k*.8); mir=u*.05
        t=[(P-o+(w+2*o)*i/(n-1),P-o+A[i]+mir*math.sin(i*.2)) for i in range(n)]+[(P+w+o+C[i],P-o+(h+2*o)*i/(m-1)) for i in range(m)]+[(P-o+(w+2*o)*(1-i/(n-1)),P+h+o+B[i]) for i in range(n)]+[(P-o+D[i],P-o+(h+2*o)*(1-i/(m-1))) for i in range(m)]
        z=Image.new('L',(LB*S,TG*S)); ImageDraw.Draw(z).polygon([(x*S,y*S) for x,y in t],fill=255); return z.resize((LB,TG),Image.LANCZOS)
    dalam=poli(u*.075); luar=ImageChops.lighter(poli(u*.10,u*.075),dalam); o=Image.new('RGBA',(LB,TG),(0,0,0,0)); by=Image.new('RGBA',(LB,TG),TINTA+(0,)); by.putalpha(ImageChops.offset(luar,round(u*.09),round(u*.11)).point(lambda v:int(v*.9))); o.alpha_composite(by)
    s=Image.new('RGBA',(LB,TG),(255,252,244,0)); s.putalpha(luar); o.alpha_composite(s); c=np.array(KERTAS[suara],float)[None,None]*(1+.035*r.standard_normal((TG,LB,1))); s=Image.fromarray(np.dstack([np.clip(c,0,255),np.asarray(dalam)]).astype('uint8'),'RGBA'); o.alpha_composite(s); d=ImageDraw.Draw(o); d.line([(P+px*.32,P+h*.24),(P+px*.32,P+h*.76)],fill=TEPI+(255,) if suara=='tokoh' else TINTA+(255,),width=max(2,round(u*.09)))
    # Huruf digambar empat kali lebih besar lalu dikecilkan; bila tidak, garis tebalnya dibulatkan ke satu piksel dan huruf jadi gembung
    K=teks.split(' '); kata=[]; Z=4; F4=ImageFont.load_default(u*Z); x=P+px-b[0]; ft=ImageDraw.Draw(Image.new('L',(1,1)))
    for i,q in enumerate(K): z=Image.new('L',(LB*Z,TG*Z)); mx=x*Z+ft.textlength(' '.join(K[:i])+(' ' if i else ''),font=F4); ImageDraw.Draw(z).text((mx,(P+py-b[1]+(th-(b[3]-b[1]))/2)*Z),q,font=F4,fill=255,stroke_width=max(1,round(u*Z*.017))); kata.append(z.resize((LB,TG),Image.LANCZOS))
    return o,kata,(LB,TG),r.uniform(-2.2,2.2)
def buat(T,keluar,W,H,tata):
    k=Path(keluar); k.mkdir(parents=True,exist_ok=True); [z.unlink() for z in k.glob('[ft]*.png')]; kosong=k/'kosong.png'; Image.new('RGBA',(W,H)).save(kosong); isi=[kosong]*T['totalFrames']
    for n,t in enumerate(T.get('teks') or []):
        o,kata,(w,h),mir=lembar(t['text'],t['suara'],W); lama=t['out']-t['in']; berat=np.cumsum([0]+[len(q)+1 for q in t['text'].split(' ')]); mulai=[t['in']+math.floor(lama*.82*b/berat[-1]) for b in berat[:-1]]; pos=tata.get(str(n),{}); y=pos.get('y',T.get('teksY',.7)); cx=pos.get('x',.5); simpan={}
        for f in range(t['in'],min(t['out'],T['totalFrames'])):
            m=sum(f>=a for a in mulai); u=f-t['in']; kunci=(m,min(u,2))
            if kunci not in simpan:
                q=o.copy()
                for z in kata[:m]: q.paste(Image.new('RGBA',q.size,TINTA+(255,)),(0,0),z)
                s=(.86,1.05,1)[min(u,2)]; q=q.resize((round(w*s),round(h*s)),Image.LANCZOS).rotate(mir+(3-1.5*u if u<2 else 0),Image.BICUBIC,expand=True); L=Image.new('RGBA',(W,H)); L.alpha_composite(q,(int(np.clip(W*cx-q.width/2,W*.02,max(W*.02,W*.98-q.width))),int(np.clip(H*y-q.height/2,0,H-q.height)))); p=k/f't{n:03d}-{m}-{min(u,2)}.png'; L.save(p); simpan[kunci]=p
            isi[f]=simpan[kunci]
    for f,p in enumerate(isi):
        z=k/f'f{f:05d}.png'
        try: os.link(p,z)
        except OSError: shutil.copyfile(p,z)
    return {'y':0,'n':len(isi)}
