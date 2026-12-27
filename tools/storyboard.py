"""Dipanggil tools/animatic.mjs: lembar storyboard dan pita label untuk video. mode "sambungan" (tools/uji_sambungan.mjs): dua gambar sebelum dan sesudah tiap potongan. mode "papan" (tools/papan_gerak.mjs): label tiap frame."""
import json,os,shutil,sys,textwrap
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
def sambungan(d,keluar):
    F=ImageFont.load_default; W=190; h=round(W*16/9); X=4*(W+8)+28; K=Image.new('RGB',(X+470,60+len(d['baris'])*(h+34)),'#14181f'); D=ImageDraw.Draw(K); D.text((12,10),f"Lembar sambungan  |  {d['judul']}",font=F(20),fill='#ffd48a'); D.text((12,36),'dua gambar terakhir sebelum potongan, lalu dua gambar pertama sesudahnya',font=F(13),fill='#aab4c4')
    for r,b in enumerate(d['baris']):
        y=60+r*(h+34); x=12
        for i,g in enumerate(b['gambar']):
            if i==2: D.rectangle((x+2,y,x+5,y+h),fill='#ffd48a'); x+=12
            if g['berkas']: K.paste(Image.open(g['berkas']).convert('RGB').resize((W,h),Image.LANCZOS),(x,y))
            else: D.rectangle((x,y,x+W,y+h),outline='#3a4454'); D.text((x+12,y+h//2),'belum digambar',font=F(13),fill='#7d8899')
            D.text((x,y+h+4),g['label'],font=F(13),fill='#ffffff'); x+=W+8
        D.text((X,y),f"{b['judul']}   {b['putusan']}",font=F(18),fill='#8fe0a0' if b['putusan']=='LULUS' else '#ff8f80'); z='\n'.join(textwrap.fill(('- ' if t[0] else '  ')+t[1],58,subsequent_indent='  ') for t in b['isi']); D.multiline_text((X,y+30),z,font=F(14),fill='#d5dbe6',spacing=5)
    K.save(keluar)
def papan(d,keluar):
    """Label transparan per frame: nama shot, maksudnya, detik, transisi, dan ucapan. Gambar yang sama ditautkan, bukan digambar ulang."""
    W,H=d['ukuran']; k=Path(keluar); k.mkdir(parents=True,exist_ok=True); F=ImageFont.load_default; u=max(11,W//26); jadi={}
    for f in range(d['total']):
        s=next(x for x in d['shots'] if x['in']<=f<x['out']); l=next((x for x in d['lines'] if x['in']<=f<x['out']),None); m=next((x for x in d['transisi'] if x['dari']<=f<x['sampai']),None); kunci=(s['id'],l and l['id'],m and m['shot'])
        if kunci not in jadi:
            K=Image.new('RGBA',(W,H),(0,0,0,0)); D=ImageDraw.Draw(K); lebar=max(10,int(W*0.94/(u*0.52))); T=[('KASAR, bukan hasil jadi',(255,143,128)),(f"{s['id']}  {s['in']/d['fps']:.1f} sampai {s['out']/d['fps']:.1f} dtk  {s['tampilan']}",(255,212,138))]+[(t,(255,255,255)) for t in textwrap.wrap(s['intent'],lebar)[:3]]+([(f"transisi {m['jenis']}",(150,220,255))] if m else [])
            D.rectangle((0,0,W,len(T)*(u+4)+8),fill=(0,0,0,165)); [D.text((8,4+i*(u+4)),t,font=F(u),fill=(*c,255)) for i,(t,c) in enumerate(T)]
            if l: L=textwrap.wrap(f"{l['speaker']}: {l['text']}",lebar)[:3]; y=H-len(L)*(u+4)-10; D.rectangle((0,y-4,W,H),fill=(0,0,0,165)); [D.text((8,y+i*(u+4)),t,font=F(u),fill=(255,241,214,255)) for i,t in enumerate(L)]
            jadi[kunci]=k/f'l{len(jadi):03d}.png'; K.save(jadi[kunci])
        z=k/f'f{f:05d}.png'
        try: os.link(jadi[kunci],z)
        except OSError: shutil.copyfile(jadi[kunci],z)
d=json.load(open(sys.argv[1],encoding='utf8'))
if d.get('mode'): {'sambungan':sambungan,'papan':papan}[d['mode']](d,sys.argv[2]); sys.exit(0)
F=lambda n:ImageFont.load_default(n); W=250; G=[Image.open(p['berkas']).convert('RGB') for p in d['papan']]; h=round(W*G[0].height/G[0].width); shot=list(dict.fromkeys(p['shot'] for p in d['papan'])); kol=3; T=64; J=54
K=Image.new('RGB',(kol*(W+12)+12+230,J+len(shot)*(h+T)+12),'#14181f'); D=ImageDraw.Draw(K); D.text((12,10),f"{d['episode']}  |  {d['label']}",font=F(20),fill='#ffd48a'); D.text((12,34),f"{d['total']} frame, {d['total']/d['fps']:.2f} dtk, {len(shot)} shot",font=F(13),fill='#aab4c4')
for i,(p,g) in enumerate(zip(d['papan'],G)):
    r,c=shot.index(p['shot']),i%kol; x,y=12+c*(W+12),J+r*(h+T); K.paste(g.resize((W,h),Image.LANCZOS),(x,y)); D.text((x,y+h+4),f"{p['shot']} {p['peran']}  f{p['frame']}  {p['detik']:.2f} dtk",font=F(13),fill='#ffffff')
    if c==0: D.multiline_text((12+kol*(W+12),y+4),p['shot']+'\n'+textwrap.fill(p['tampilan'].replace('/','/ '),28).replace('/ ','/')+'\n\n'+textwrap.fill(p['intent'],28),font=F(14),fill='#d5dbe6',spacing=5)
K.save(sys.argv[2]); w,hh=G[0].size; L=Image.new('RGBA',(w,hh),(0,0,0,0)); D=ImageDraw.Draw(L); n=max(10,w//24); D.rectangle((0,0,w,n+10),fill=(0,0,0,150)); D.text((6,4),f"ANIMATIC  {d['label']}",font=F(n),fill=(255,212,138,255)); L.save(sys.argv[3])
