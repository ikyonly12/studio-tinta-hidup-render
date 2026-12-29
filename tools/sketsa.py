"""Panel sketsa rencana (bentuk sederhana) dari tools/sketsa.mjs: lembar PNG dan MP4 dengan rekaman yang sudah ada."""
import json,subprocess,sys,tempfile,textwrap,wave,zlib
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFont
F=ImageFont.load_default; W,H=360,640; TINTA=(43,22,54); WARNA=[(232,105,74),(42,140,138),(240,178,62),(150,176,226),(170,120,190),(120,170,90)]
def warna(n): return WARNA[0] if 'arsy' in n.lower() else WARNA[1+zlib.crc32(n.lower().encode())%5]
def panel(p,u):
    """u = 0..1 dalam panel; hanya arah gerak yang bergeser."""
    s=p['sketsa']; K=Image.new('RGB',(W,H),(236,232,222)); D=ImageDraw.Draw(K); z={'dekat':2.1,'sedang':1.25,'luas':.72}[s.get('ukuran','sedang')]; lantai=round(H*(.98 if z>2 else .74)); D.rectangle((0,lantai,W,H),fill=(214,206,190)); D.line((0,lantai,W,lantai),fill=TINTA,width=2)
    dx,dy={'kiri':(-1,0),'kanan':(1,0),'naik':(0,-1),'turun':(0,1)}.get(s.get('gerak'),(0,0)); gx,gy=(u-.5)*50*dx,(u-.5)*50*dy
    for i,t in enumerate(s.get('tokoh',[])):
        c=warna(t['siapa']); x=t['x']*W+(gx if i==0 else 0); r=34*z; pose=t.get('pose','berdiri'); tb={'berdiri':2.9,'lari':2.8,'duduk':2.1,'jongkok':1.7,'jatuh':1.0}[pose]*r; y0=(H*.46+tb+r*.55 if z>2 else lantai)+(gy if i==0 else 0); ky=y0-tb-r*.55; h={'kiri':-1,'kanan':1}.get(t.get('hadap'),0)
        if pose=='jatuh': D.rounded_rectangle((x-r*1.6,y0-r*.9,x+r*.8,y0),r*.4,fill=c,outline=TINTA,width=3); kx=x+r*1.3; ky=y0-r*.75
        else:
            kx=x+(r*.35*h if pose=='lari' else 0); D.polygon([(kx-r*.35,ky+r*.8),(kx+r*.35,ky+r*.8),(x+r*.8,y0-r*.7),(x-r*.8,y0-r*.7)],fill=c,outline=TINTA)
            for q in(-1,1): D.line((x+q*r*.35,y0-r*.7,x+q*r*(1.0 if pose=='lari' else .4),y0),fill=TINTA,width=max(3,round(r*.13)))
        D.ellipse((kx-r,ky-r,kx+r,ky+r),fill=(248,214,184),outline=TINTA,width=3); m=t.get('muka','datar'); e=r*(.17 if m=='kaget' else .09)
        for q in(-.38,.38): X=kx+(q+h*.35)*r; D.ellipse((X-e,ky-r*.1-e,X+e,ky-r*.1+e),fill=TINTA)
        X=kx+h*.35*r; Y=ky+r*.42; q=r*.28
        if m=='senang': D.arc((X-q,Y-q,X+q,Y+q*.6),10,170,fill=TINTA,width=3)
        elif m=='sedih': D.arc((X-q,Y-q*.2,X+q,Y+q*1.4),190,350,fill=TINTA,width=3)
        elif m=='kaget': D.ellipse((X-q*.5,Y-q*.6,X+q*.5,Y+q*.6),fill=TINTA)
        else: D.line((X-q,Y,X+q,Y),fill=TINTA,width=3)
        D.text((kx,max(74,ky-r-16)),t['siapa'],font=F(14),fill=TINTA,anchor='mm')
    for b in s.get('benda',[]):
        q=max(8,b.get('besar',.12)*W/2); x,y=b['x']*W,b['y']*H; D.rounded_rectangle((x-q,y-q*.8,x+q,y+q*.8),5,fill=(255,250,235),outline=TINTA,width=3); D.text((x,y),b['nama'],font=F(13),fill=TINTA,anchor='mm')
    if dx or dy: X,Y=W/2,H*.2; D.line((X-dx*40,Y-dy*30,X+dx*40,Y+dy*30),fill=(200,60,50),width=5); D.polygon([(X+dx*58,Y+dy*48),(X+dx*36-dy*12,Y+dy*26-dx*12),(X+dx*36+dy*12,Y+dy*26+dx*12)],fill=(200,60,50))
    if not s: D.text((W/2,H*.4),'sketsa belum diisi',font=F(20),fill=(200,60,50),anchor='mm')
    D.rectangle((0,0,W,44),fill=TINTA); D.text((8,6),f"SKETSA RENCANA  {p['id']} {p['shot']}  {s.get('ukuran','')}",font=F(14),fill=(255,212,138)); D.text((8,25),f"{p['detik']:.1f} dtk{' perkiraan' if p['perkiraan'] else ''}",font=F(12),fill=(220,214,230))
    T=textwrap.wrap(p['teks'],44)[:3]; D.rectangle((0,H-20-len(T)*18,W,H),fill=TINTA); [D.text((8,H-12-(len(T)-i)*18),t,font=F(14),fill=(255,243,214)) for i,t in enumerate(T)]; return K
if __name__=='__main__':
    R=json.loads(Path(sys.argv[1]).read_text('utf8')); out=Path(sys.argv[2]); P=R['panel']; fps=R['fps']; SR=48000
    for p in P: p['detik']=p['frame']/fps
    kol=5; w,h=216,384; L=Image.new('RGB',(kol*(w+10)+10,46+((len(P)-1)//kol+1)*(h+70)),(24,20,30)); D=ImageDraw.Draw(L); D.text((10,10),f"SKETSA RENCANA, bukan gambar gaya  |  {R['judul']}"[:120],font=F(17),fill=(255,212,138))
    for i,p in enumerate(P): x,y=10+(i%kol)*(w+10),46+(i//kol)*(h+70); L.paste(panel(p,.5).resize((w,h),Image.LANCZOS),(x,y)); D.multiline_text((x,y+h+4),'\n'.join(textwrap.wrap(p['tampak'],34)[:4]),font=F(12),fill=(220,214,230),spacing=2)
    L.save(out/'sketsa.png'); total=sum(p['frame'] for p in P); y=np.zeros(round(total/fps*SR)); a=0
    for p in P:
        if p['rekaman']:
            import soundfile as sf; v,sr=sf.read(p['rekaman'],always_2d=True); v=v.mean(1); v=np.interp(np.arange(int(len(v)*SR/sr))*sr/SR,np.arange(len(v)),v); i=round(a/fps*SR); n=min(len(v),len(y)-i); y[i:i+n]+=v[:n]
        a+=p['frame']
    with tempfile.TemporaryDirectory() as d:
        s=f'{d}/s.wav'; z=wave.open(s,'wb'); z.setnchannels(1); z.setsampwidth(2); z.setframerate(SR); z.writeframes((np.clip(y,-1,1)*32767).astype('<i2').tobytes()); z.close()
        q=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(fps),'-i','-','-i',s,'-c:v','libx264','-preset','veryfast','-crf','24','-pix_fmt','yuv420p','-c:a','aac','-shortest',str(out/'sketsa.mp4')],stdin=subprocess.PIPE)
        for p in P:
            tetap=not p['sketsa'].get('gerak'); b=panel(p,.5).tobytes() if tetap else None
            for f in range(p['frame']): q.stdin.write(b or panel(p,f/max(1,p['frame']-1)).tobytes())
        q.stdin.close(); sys.exit(q.wait())
