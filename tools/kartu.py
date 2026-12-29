"""Kartu misi seri Arsy (style-03): kertas sobek yang dijepit di tali, tiga tingkat genting. Tingkatnya terbaca dari bentuk, bukan hanya warna.
CAN WAIT rapi; SOON terlipat dan basah; NOW!!! sobek, bernoda, dan menetes. Capnya ditulis Arsy dan boleh salah; ikonnya petunjuk yang sebenarnya."""
import math, zlib
import cv2
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont
TINTA=(43,22,54); KREM=(251,238,210); MUSTAR=(240,178,62); KORAL=(232,105,74); TOSKA=(42,140,138); PUTIH=(255,252,244); LANGIT=(150,176,226)
W,H,S=300,392,3
TINGKAT={'wait':dict(cap='CAN WAIT',kertas=KREM,capw=TOSKA,jepit=TOSKA,sobek=1.6),'soon':dict(cap='SOON',kertas=(246,196,92),capw=(150,78,30),jepit=MUSTAR,sobek=4.2),'now':dict(cap='NOW!!!',kertas=(240,122,90),capw=(120,16,30),jepit=KORAL,sobek=8.5)}
def huruf(teks,lebar,maks):
    u=maks
    while True:
        F=ImageFont.load_default(u); b=F.getbbox(teks,stroke_width=round(u*.03))
        if b[2]-b[0]<=lebar or u<12: return F,b,round(u*.03)
        u-=2
def tulis(d,teks,cx,cy,lebar,maks,w):
    F,b,g=huruf(teks,lebar,maks); d.text((cx-(b[0]+b[2])/2,cy-(b[1]+b[3])/2),teks,font=F,fill=w,stroke_width=g,stroke_fill=w)
class Pena:
    """Koordinat ikon -1..1; garis terung tebal seperti gambar tangan."""
    def __init__(s,d,cx,cy,r): s.d,s.c,s.r=d,(cx,cy),r
    def t(s,L): return [(s.c[0]+x*s.r,s.c[1]+y*s.r) for x,y in L]
    def isi(s,L,w,g=.07): P=s.t(L); s.d.polygon(P,fill=w); s.garis(L+[L[0]],g)
    def garis(s,L,g=.07,w=TINTA):
        P=s.t(L); q=g*s.r; s.d.line(P,fill=w,width=round(q),joint='curve'); [s.d.ellipse([x-q/2,y-q/2,x+q/2,y+q/2],fill=w) for x,y in P]
    def bulat(s,x,y,a,b,w,g=.07,rot=0):
        L=[(x+a*math.cos(k)*math.cos(rot)-b*math.sin(k)*math.sin(rot),y+a*math.cos(k)*math.sin(rot)+b*math.sin(k)*math.cos(rot)) for k in np.linspace(0,2*math.pi,48)]; s.isi(L,w,g) if w else s.garis(L,g)
def ikon_pencuri(p):
    # Petunjuk: jejak kaki kucing, dan kain bayi yang jatuh. Bukan pencuri sungguhan.
    p.bulat(-.34,.02,.33,.27,TINTA,.02); [p.bulat(-.34+x,y,.115,.15,TINTA,.02,r) for x,y,r in((-.36,-.33,-.35),(-.13,-.5,-.1),(.13,-.5,.1),(.36,-.33,.35))]
    p.isi([(.2,.3),(.42,.2),(.62,.31),(.95,.2),(.9,.52),(.97,.78),(.6,.7),(.36,.8),(.16,.68),(.24,.5)],PUTIH,.055); [p.bulat(x,y,.045,.045,KORAL,.01) for x,y in((.42,.42),(.68,.5),(.5,.62),(.82,.64))]
def ikon_tidur(p):
    # Petunjuk: sepatu kecil ada, tempat sepatu besar di sebelahnya kosong.
    a=np.linspace(-.6*math.pi,.6*math.pi,30); L=[(-.6+.3*math.cos(k+2.6),-.52+.3*math.sin(k+2.6)) for k in a]; p.isi(L+[(-.6+.12+.24*math.cos(k+2.6),-.52-.06+.22*math.sin(k+2.6)) for k in a[::-1]],KREM,.05)
    sepatu=lambda x,y,k:[(x+u*k,y+v*k) for u,v in((-.3,-.42),(-.02,-.42),(.02,-.12),(.32,-.02),(.42,.16),(.4,.26),(-.3,.26))]
    p.isi(sepatu(-.66,.42,.86),(240,196,40)); p.garis([(-.92,.62),(-.32,.62)],.06)
    Q=sepatu(.36,.18,1.6); Q.append(Q[0]); 
    for (x0,y0),(x1,y1) in zip(Q,Q[1:]):
        n=max(1,round(math.hypot(x1-x0,y1-y0)/.16)); [p.garis([(x0+(x1-x0)*(i+.12)/n,y0+(y1-y0)*(i+.12)/n),(x0+(x1-x0)*(i+.62)/n,y0+(y1-y0)*(i+.62)/n)],.055) for i in range(n)]
def ikon_sup(p):
    # Petunjuk: tiga tempat garam, semuanya sudah kosong dan terguling.
    [p.garis([(-.42+i*.26+.05*math.sin(v*7),-.28-v*.4) for v in np.linspace(0,1,12)],.05) for i in range(3)]
    m=[(-.86+.0,-.1)]+[(-.16+.7*math.cos(k),-.1+.72*math.sin(k)) for k in np.linspace(math.pi,0,30)]; p.isi(m[1:],TOSKA); p.bulat(-.16,-.1,.7,.14,(240,130,60))
    for x,y,r in((.62,.62,.12),(.72,.28,-.35),(.5,-.42,.5)):
        c,s_=math.cos(r),math.sin(r); R=lambda L:[(x+u*c-v*s_,y+u*s_+v*c) for u,v in L]; p.isi(R([(-.2,-.11),(.1,-.11),(.1,.11),(-.2,.11)]),PUTIH,.045); p.isi(R([(.1,-.12),(.22,-.08),(.22,.08),(.1,.12)]),TINTA,.02)
IKON={'pencuri':ikon_pencuri,'tidur':ikon_tidur,'sup':ikon_sup}
WARNA={'ink':TINTA,'cream':KREM,'mustard':MUSTAR,'coral':KORAL,'teal':TOSKA,'white':PUTIH,'sky':LANGIT}
def ikon_data(p,bentuk):
    """Ikon yang ditulis di episode.json: daftar bentuk dengan garis terung yang sama seperti ikon bawaan."""
    for b in bentuk:
        if b[0]=='fill': p.isi([tuple(q) for q in b[1]],WARNA[b[2]],.06)
        elif b[0]=='line': p.garis([tuple(q) for q in b[1]],.07,WARNA[b[2]] if len(b)>2 else TINTA)
        else: p.bulat(*b[1:5],WARNA[b[5]],.05)
def kartu(judul,tingkat,ikon,coret=None):
    G=TINGKAT[tingkat]; r=np.random.default_rng(zlib.crc32((judul+tingkat).encode())); M=60; LB,TG=(W+2*M)*S,(H+2*M+40)*S; k=G['sobek']
    def poli(o,amp):
        t=[]; n=46; mm=lambda:np.convolve(r.standard_normal(n+8),np.ones(3)/3,'same')[4:4+n]*amp; A,B,C,D=mm(),mm(),mm(),mm(); u=np.linspace(0,1,n)
        t+=[(M-o+(W+2*o)*x,M-o+a*.5) for x,a in zip(u,A)]; t+=[(M+W+o+a,M-o+(H+2*o)*x) for x,a in zip(u,C)]; t+=[(M-o+(W+2*o)*(1-x),M+H+o+a*1.5) for x,a in zip(u,B)]; t+=[(M-o+a,M-o+(H+2*o)*(1-x)) for x,a in zip(u,D)]
        z=Image.new('L',(LB,TG)); ImageDraw.Draw(z).polygon([(x*S,y*S) for x,y in t],fill=255); return z
    dalam=poli(0,k); luar=ImageChops.lighter(poli(3+k*.35,k),dalam); d_=ImageDraw.Draw
    if tingkat=='now':
        tetes=Image.new('L',(LB,TG)); q=d_(tetes)
        for x,p,g in((.2,44,9),(.27,20,6),(.71,30,7)): X=(M+W*x)*S; Y=(M+H-6)*S; q.rectangle([X-g*S*.5,Y-16*S,X+g*S*.5,Y+p*S],fill=255); q.ellipse([X-g*S*.8,Y+(p-g*.8)*S,X+g*S*.8,Y+(p+g*1.2)*S],fill=255)
    o=Image.new('RGBA',(LB,TG)); by=Image.new('RGBA',(LB,TG),TINTA+(0,)); by.putalpha(ImageChops.offset(luar,7*S,9*S)); o.alpha_composite(by); z=Image.new('RGBA',(LB,TG),PUTIH+(0,)); z.putalpha(luar); o.alpha_composite(z)
    serat=np.asarray(Image.fromarray((r.random((TG//S,LB//S))*255).astype('uint8')).resize((LB,TG),Image.BICUBIC),float)/255-.5; c=np.array(G['kertas'],float)*(1+.07*serat[...,None])
    if tingkat=='soon': y=np.linspace(0,1,TG)[:,None]; x=np.linspace(0,1,LB)[None]; basah=(y+.05*np.sin(x*17)+.03*np.sin(x*41+1)>.72); c=c*np.where(basah,.86,1)[...,None]
    z=Image.fromarray(np.dstack([np.clip(c,0,255),np.asarray(dalam)]).astype('uint8'),'RGBA'); o.alpha_composite(z)
    if tingkat=='soon': q=d_(o); X,Y=(M+W+6)*S,(M+H+8)*S; q.polygon([(X-78*S,Y),(X,Y-78*S),(X,Y)],fill=(0,0,0,0)); q.polygon([(X-78*S,Y-6*S),(X-6*S,Y-78*S),(X-70*S,Y-68*S)],fill=PUTIH+(255,)); q.line([(X-78*S,Y-6*S),(X-6*S,Y-78*S),(X-70*S,Y-68*S),(X-78*S,Y-6*S)],fill=TINTA+(255,),width=3*S,joint='curve')
    # cap urgensi, miring seperti stempel yang ditekan buru-buru
    c_=Image.new('RGBA',(W*S,84*S)); q=d_(c_); q.rounded_rectangle([24*S,9*S,(W-24)*S,75*S],9*S,fill=G['capw']+(255,)); tulis(q,G['cap'],W*S/2,42*S,(W-76)*S,50*S,PUTIH+(255,)); gores=Image.fromarray(((np.asarray(Image.fromarray((r.random((28,100))*255).astype('uint8')).resize(c_.size,Image.BICUBIC))>26)*255).astype('uint8')); c_.putalpha(ImageChops.multiply(c_.getchannel('A'),gores)); c_=c_.rotate({'wait':0,'soon':3,'now':-5}[tingkat],Image.BICUBIC,expand=True); o.alpha_composite(c_,(int(M*S+W*S/2-c_.width/2),int((M+26)*S)))
    q=d_(o); P_=Pena(q,(M+W/2)*S,(M+194)*S,96*S); IKON[ikon](P_) if isinstance(ikon,str) else ikon_data(P_,ikon); A=judul.split('\n'); [tulis(q,a,(M+W/2-(10 if tingkat=='soon' else 0))*S,(M+(303 if len(A)>1 else 325)+i*44)*S,(W-(70 if tingkat=='soon' else 44))*S,44*S,TINTA+(255,)) for i,a in enumerate(A)]
    if tingkat=='now':
        z=Image.new('RGBA',(LB,TG),TINTA+(0,)); m=Image.new('L',(LB,TG)); q=d_(m); X,Y=(M+W*.97)*S,(M+H*.6)*S
        for i in range(26): a=r.uniform(0,6.28); g=(30 if i<7 else r.uniform(2,8))*S; e=(r.uniform(0,16) if i<7 else r.uniform(34,66))*S; q.ellipse([X+e*math.cos(a)-g,Y+e*math.sin(a)-g,X+e*math.cos(a)+g,Y+e*math.sin(a)+g],fill=255)
        z.putalpha(ImageChops.lighter(ImageChops.multiply(m,luar),tetes)); o.alpha_composite(z)
    if coret:
        q=d_(o); a=[(M+20)*S,(M+H*.62)*S,(M+W-14)*S,(M+H*.36)*S]; c_=Image.new('RGBA',(330*S,74*S)); q=d_(c_); q.rounded_rectangle([4*S,4*S,326*S,70*S],8*S,fill=TINTA+(255,)); tulis(q,coret,165*S,37*S,290*S,46*S,PUTIH+(255,)); c_=c_.rotate(12,Image.BICUBIC,expand=True); o.alpha_composite(c_,(int(M*S+W*S/2-c_.width/2),int((M+H*.42)*S)))
    q=d_(o); X=(M+W/2)*S; q.rounded_rectangle([X-13*S,(M-34)*S,X+13*S,(M+26)*S],6*S,fill=G['jepit']+(255,),outline=TINTA+(255,),width=4*S); q.line([X-13*S,(M-8)*S,X+13*S,(M-8)*S],fill=TINTA+(255,),width=4*S)
    z=o.resize((LB//S,TG//S),Image.LANCZOS); z.tetap=True; return z,(LB/S/2,M-8)
_KECIL={}
def kecil(o,u):
    """Kartu yang tidak berkibar diperkecil ke ukuran yang sama berkali-kali; hasilnya disimpan per ukuran."""
    if not getattr(o,'tetap',False): return o.resize(u,Image.LANCZOS).convert('RGBa')
    k=(id(o),u)
    if k not in _KECIL:
        if len(_KECIL)>24: _KECIL.pop(next(iter(_KECIL)))
        _KECIL[k]=(o,o.resize(u,Image.LANCZOS).convert('RGBa'))
    return _KECIL[k][1]
def tempel(kanvas,k,x,y,skala,putar):
    """Letakkan kartu supaya titik jepitnya tepat di (x, y). Hanya kotak di sekitar kartu yang dihitung, jadi cepat."""
    o,(jx,jy)=k; a=math.radians(putar); c,s=math.cos(a),math.sin(a); L=[((u-jx)*skala,(v-jy)*skala) for u in(0,o.width) for v in(0,o.height)]; P=[(u*c+v*s,-u*s+v*c) for u,v in L]
    x0,y0=max(0,math.floor(x+min(p[0] for p in P))-1),max(0,math.floor(y+min(p[1] for p in P))-1); x1,y1=min(kanvas.width,math.ceil(x+max(p[0] for p in P))+1),min(kanvas.height,math.ceil(y+max(p[1] for p in P))+1)
    if x1<=x0 or y1<=y0: return
    # Diperkecil dulu agar huruf tetap halus, lalu diputar tepat pada pecahan piksel
    z=kecil(o,(max(1,round(o.width*skala*2)),max(1,round(o.height*skala*2)))); m=z.width/o.width; q=m/skala; X,Y=x0-x,y0-y
    z=z.transform((x1-x0,y1-y0),Image.AFFINE,(c*q,-s*q,(c*X-s*Y)*q+jx*m,s*q,c*q,(s*X+c*Y)*q+jy*m),Image.BICUBIC).convert('RGBA'); kanvas.alpha_composite(z,(x0,y0))
# ---- Gerak: fungsi murni dari waktu, jadi frame yang sama selalu sama ----
def lengkungkan(o,jepit,kuat,t):
    """Kibaran: gelombang merambat dari jepit ke bawah. Titik jepit tidak pernah bergeser; sisi yang miring menggelap."""
    f4=np.float32
    if o.info.get('awal') is None: A=np.asarray(o).astype(f4); A[...,:3]*=A[...,3:]/255; h,w=A.shape[:2]; Y,X=np.mgrid[0:h,0:w].astype(f4); v=np.clip((Y-jepit[1])/(h-jepit[1]),0,1); o.info['awal']=(A,Y,X,v,(X-jepit[0])/w,v**f4(1.3))
    A,Y,X,v,u,f=o.info['awal']; h,w=A.shape[:2]; p=v*f4(5.2)-f4(t*8.4)+u*f4(1.5); kuat=f4(kuat)
    dx=kuat*f4(w*.10)*f*np.sin(p); dy=kuat*f4(h*.055)*(f*np.sin(p*f4(.9)+f4(1.1))*(1+f4(1.6)*u))
    q=cv2.remap(A,X-dx,Y-dy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=(0,0,0,0)); al=q[...,3:]; q[...,:3]*=f4(255)/np.maximum(al,f4(1e-3))*(1+kuat*f4(.34)*f*np.cos(p))[...,None]; return Image.fromarray(np.clip(q,0,255).astype('uint8'),'RGBA')
def getar(f,benih=7):
    """Getaran per frame: arahnya selalu berbalik, besarnya berbeda. -1..1"""
    return (1 if f%2 else -1)*(.55+.45*np.random.default_rng([benih,int(f)+1000]).random())
def gerak(tingkat,dt,fps=24):
    """dt = detik sejak kartu menempel. Keluar: putar (derajat), geser (piksel di lebar 300), kibar 0..1, besar, tampak."""
    if dt<-3/fps-1e-9: return None
    masuk=max(0,-dt)*fps; besar=1+.16*masuk if masuk>0 else 1-.07*math.exp(-dt*13)*math.cos(dt*30); d=max(0,dt); reda=math.exp(-d*2.6)*math.sin(d*9.5); f=round(dt*fps)
    if tingkat=='wait': return dict(putar=9*reda+3.4*math.sin(2*math.pi*.42*d),geser=(0,0),kibar=0,besar=besar)
    if tingkat=='soon': h=.72+.28*math.sin(2*math.pi*.37*d+.6); return dict(putar=-7*reda-2-3.2*h*math.sin(2*math.pi*1.05*d),geser=(0,0),kibar=min(1,d*5)*h,besar=besar)
    s=d%1.15; e=min(1,d*8)*(.22+.78*(math.exp(-s*1.9) if s<.9 else (s-.9)/.25*.6)); a,b,c=getar(f),getar(f,11),getar(f,23); return dict(putar=3+6*reda+3.1*e*a,geser=(4.6*e*b,2.4*e*abs(c)),kibar=0,besar=besar*(1+.012*e))
def lemas(dt): return dict(putar=-5*math.exp(-dt*1.6)*math.sin(dt*6.5)-3,geser=(0,0),kibar=0,besar=1+.10*math.exp(-dt*12)*math.cos(dt*26))
def tetes(kanvas,x,y,skala,putar,dt,diam=None):
    """Setetes tinta memanjang di ujung kartu NOW!!!, lepas, lalu jatuh; berulang tiap 1,3 detik."""
    if dt<.35: return
    s=(dt-.35)%1.3; d=ImageDraw.Draw(kanvas); a=math.radians(putar); lx,ly=(W*.27-W/2)*skala,(H+30)*skala; px=x+lx*math.cos(a)+ly*math.sin(a); py=y-lx*math.sin(a)+ly*math.cos(a); r=8.5*skala; T4=TINTA+(255,); K4=(240,122,90,255); e=max(1,2.4*skala)
    if s<.7: q=(s/.7)**2; d.ellipse([px-r*(.5+.5*q)-e,py+q*26*skala-r-e,px+r*(.5+.5*q)+e,py+q*26*skala+r*1.2+e],fill=K4); d.rectangle([px-r*.42,py-6*skala,px+r*.42,py+q*26*skala],fill=T4); d.ellipse([px-r*(.5+.5*q),py+q*26*skala-r,px+r*(.5+.5*q),py+q*26*skala+r*1.2],fill=T4)
    else:
        # Sudah lepas: jatuh lurus dari titik diam kartu, tidak ikut bergetar. Hilang sebelum sampai ke tokoh, karena setetes di atas rambut terbaca sebagai noda
        j=s-.7; x,y,putar=diam or (x,y,putar); a=math.radians(putar); px=x+lx*math.cos(a)+ly*math.sin(a); yy=y-lx*math.sin(a)+ly*math.cos(a)+26*skala+1500*skala*j*j; g=min(1.9,1+j*4)
        if yy>kanvas.height*.45: return
        d.ellipse([px-r*.85-e,yy-r*g-e,px+r*.85+e,yy+r*g+e],fill=K4); d.ellipse([px-r*.85,yy-r*g,px+r*.85,yy+r*g],fill=T4)

# ---- Tali dan semua kartunya pada satu waktu. P: { tali:{y,lengkung}, kartu:[{t,x,skala,tingkat,tCoret?}] }, L: [(gambar kartu, gambar bercap)] ----
def tali(P,x,t,fps):
    """Tali melendut, ikut bergetar tiap kartu menempel, dan terus sedikit gemetar karena kartu NOW!!!"""
    T=P['tali']; u=x/720; y=T['y']+T['lengkung']*4*u*(1-u)
    for c in P['kartu']:
        d=t-c['t']
        if d>=0: b=math.exp(-((x-c['x'])/210)**2); y+=b*(6*(1-math.exp(-d*9))+13*math.exp(-d*4.5)*math.sin(d*24)); y+=b*.9*getar(round(t*fps),31) if c['tingkat']=='now' and not('tCoret' in c and t>=c['tCoret']) else 0
    return y
def papan(c,P,L,t,k,fps):
    ImageDraw.Draw(c).line([(x*k,tali(P,x,t,fps)*k) for x in range(0,721,8)],fill=TINTA+(255,),width=max(2,round(6*k)),joint='curve')
    for C,(o,cap) in zip(P['kartu'],L):
        d=t-C['t']; G=gerak(C['tingkat'],d,fps); pakai=o
        if not G: continue
        if cap and t>=C['tCoret']-1e-9: G=lemas(t-C['tCoret']); pakai=cap
        im,j=pakai; q=C['skala']*k; m=G['besar']; x,y=(C['x']+G['geser'][0])*k,(tali(P,C['x'],t,fps)+G['geser'][1])*k
        if G['kibar']: im=lengkungkan(im,j,G['kibar'],d)
        tempel(c,(im,j),x,y,q*m,G['putar'])
        if C['tingkat']=='now' and pakai is o: tetes(c,x,y,q*m,G['putar'],d,(C['x']*k,(P['tali']['y']+P['tali']['lengkung']*4*C['x']/720*(1-C['x']/720)+6)*k,3))
    return c
