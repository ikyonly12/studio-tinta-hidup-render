"""Tempel kartu misi yang bergerak dan bunyi kertasnya di atas urutan gambar panggung.
python tools/kartu_klip.py <pilih|balas> <folder gambar> <awalan> <keluar.mp4> [--frame 20,40 folder]"""
import json, math, subprocess, sys, wave
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
A=Path(__file__).resolve().parent; sys.path[:0]=[str(A),str(A.parent/'engine/audio')]; import kartu, kertas
R=json.loads((A.parent/'scenes/kota-tangga/pilih.json').read_text(encoding='utf8')); FPS=R['fps']
# Kartu menempel dan dicap tepat pada sebuah frame, supaya gambar dan bunyinya kena bersamaan
for _m in('pilih','balas'):
    for _c in R[_m]['kartu']: _c.update({k:round(_c[k]*FPS)/FPS for k in('t','tCoret') if k in _c})
class Klip:
    def __init__(s,nama,W): s.P=R[nama]; s.k=W/720; s.W=W; s.L=[(kartu.kartu(c['judul'],c['tingkat'],c['ikon']),kartu.kartu(c['judul'],c['tingkat'],c['ikon'],c['coret']) if 'coret' in c else None) for c in s.P['kartu']]; s.teks=None
    def tali(s,x,t):
        """Tali melendut, ikut bergetar tiap kartu menempel, dan terus sedikit gemetar karena kartu NOW!!!"""
        T=s.P['tali']; u=x/720; y=T['y']+T['lengkung']*4*u*(1-u)
        for c in s.P['kartu']:
            d=t-c['t']
            if d>=0: b=math.exp(-((x-c['x'])/210)**2); y+=b*(6*(1-math.exp(-d*9))+13*math.exp(-d*4.5)*math.sin(d*24)); y+=b*.9*kartu.getar(round(t*FPS),31) if c['tingkat']=='now' and not('tCoret' in c and t>=c['tCoret']) else 0
        return y
    def gambar(s,dasar,t):
        c=dasar.convert('RGBA'); k=s.k; ImageDraw.Draw(c).line([(x*k,s.tali(x,t)*k) for x in range(0,721,8)],fill=kartu.TINTA+(255,),width=max(2,round(6*k)),joint='curve')
        for C,(o,cap) in zip(s.P['kartu'],s.L):
            d=t-C['t']; G=kartu.gerak(C['tingkat'],d,FPS); pakai=o
            if not G: continue
            if cap and t>=C['tCoret']-1e-9: G=kartu.lemas(t-C['tCoret']); pakai=cap
            im,j=pakai; q=C['skala']*k; m=G['besar']; x,y=(C['x']+G['geser'][0])*k,(s.tali(C['x'],t)+G['geser'][1])*k
            if G['kibar']: im=kartu.lengkungkan(im,j,G['kibar'],d)
            kartu.tempel(c,(im,j),x,y,q*m,G['putar'])
            if C['tingkat']=='now' and pakai is o: kartu.tetes(c,x,y,q*m,G['putar'],d,(C['x']*k,(s.P['tali']['y']+s.P['tali']['lengkung']*4*C['x']/720*(1-C['x']/720)+6)*k,3))
        z=s.P['teks']; f=round((t-z['in'])*FPS)
        if f>=0:
            if s.teks is None: s.teks=kertas.lembar(z['isi'],'tokoh',s.W)
            o,kata,_,mir=s.teks; q=o.copy(); n=min(len(kata),1+f//5); [q.paste(Image.new('RGBA',q.size,kertas.TINTA+(255,)),(0,0),w) for w in kata[:n]]; b=(.86,1.05,1)[min(f,2)]; q=q.resize((round(q.width*b),round(q.height*b)),Image.LANCZOS).rotate(mir*.6,Image.BICUBIC,expand=True); c.alpha_composite(q,(int(c.width/2-q.width/2),int(c.height*z['y']-q.height/2)))
        return c.convert('RGB')
    def bunyi(s,berkas):
        import sintesis as S; n=round(s.P['lama']*S.SR); y=np.zeros((n,2))
        def taruh(nama,t,g,pan,benih):
            a=S.SEKALI[nama](benih); i=round(t*S.SR); e=min(n-i,len(a)); p=(pan+1)*math.pi/4
            if e>0: y[i:i+e]+=(a[:e,None] if a.ndim==1 else a[:e])*g*np.array([math.cos(p),math.sin(p)])
        for i,c in enumerate(s.P['kartu']):
            p=(c['x']/360-1)*.6; taruh('tangkap',c['t'],.5,p,31+i); t=c['t']
            if c['tingkat']=='soon': [taruh('kertas-kibar',t+.25+q,.13,p,50+j) for j,q in enumerate(np.arange(0,s.P['lama']-t-.6,1.35))]
            if c['tingkat']=='now': [taruh('kertas-kibar',t+q,.24,p,70+j) for j,q in enumerate(np.arange(0,(c.get('tCoret') or s.P['lama'])-t-.4,1.15))]
            if 'tCoret' in c: taruh('bruk' if 'bruk' in S.SEKALI else 'tangkap',c['tCoret'],.5,p,90)
        y*=.7/max(.7,np.abs(y).max()); w=wave.open(str(berkas),'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(S.SR); w.writeframes((y*32767).astype('<i2').tobytes()); w.close()
_K=None
def _mulai(nama,W):
    global _K; _K=Klip(nama,W)
def _satu(a): return _K.gambar(Image.open(a[0]),a[1]/FPS).tobytes()
if __name__=='__main__':
    nama,folder,awal,keluar=sys.argv[1:5]; n=round(R[nama]['lama']*FPS); ada=lambda f:Path(folder)/f'{awal}-f{f}.png'; K=Klip(nama,Image.open(ada(0)).width)
    if len(sys.argv)>5: o=Path(sys.argv[7]); o.mkdir(parents=True,exist_ok=True); [K.gambar(Image.open(ada(f) if ada(f).exists() else ada(0)),f/FPS).save(o/f'{nama}-f{f}.png') for f in map(int,sys.argv[6].split(','))]; sys.exit()
    w,h=Image.open(ada(0)).size; wav=Path(folder)/f'{awal}.wav'; K.bunyi(wav)
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{h}','-r',str(FPS),'-i','-','-i',str(wav),'-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',keluar],stdin=subprocess.PIPE)
    from multiprocessing import Pool
    with Pool(3,_mulai,(nama,w)) as P:
        for b in P.imap(_satu,[(str(ada(f)),f) for f in range(n)],4): p.stdin.write(b)
    p.stdin.close(); sys.exit(p.wait())
