// Perender gaya gambar bervolume. Tidak dipakai style-03.
// Isi gambar: satu bahan `cat` (dua nada + arsiran + tepi cahaya + lampu cerita). Garis: lambung terbalik `garis`, tebalnya dihitung di vertex shader.
// Warna dihitung di ruang tampilan (bukan linear), seperti cat poster: hex yang ditulis = hex yang terlihat di sisi terang.
import * as THREE from 'three';
export const warna = (h) => new THREE.Color().setHex(parseInt(h.slice(1), 16), THREE.LinearSRGBColorSpace);
const BISING = `float H(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float bis(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(H(i),H(i+vec3(1,0,0)),f.x),mix(H(i+vec3(0,1,0)),H(i+vec3(1,1,0)),f.x),f.y),mix(mix(H(i+vec3(0,0,1)),H(i+vec3(1,0,1)),f.x),mix(H(i+vec3(0,1,1)),H(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// Bising yang sama dari tabel 64x64x64: satu pembacaan, bukan delapan hitungan. Di mesin tanpa kartu grafis ini bagian termahal dari pola bahan. Tabelnya dihitung dari kode, jadi sama di setiap mesin.
const TABEL = `precision highp sampler3D;uniform sampler3D uBis;float bis(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return textureLod(uBis,(i+f+.5)/64.,0.).r;}`;
const tabelBising = () => { const n = 64, d = new Uint16Array(n * n * n); let s = 0x9e3779b9; for (let i = 0; i < d.length; i++) { s = (s + 0x6d2b79f5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; d[i] = THREE.DataUtils.toHalfFloat(((x ^ (x >>> 14)) >>> 0) / 4294967296); }
  const q = new THREE.Data3DTexture(d, n, n, n); q.format = THREE.RedFormat; q.type = THREE.HalfFloatType; q.minFilter = q.magFilter = THREE.LinearFilter; q.wrapS = q.wrapT = q.wrapR = THREE.RepeatWrapping; q.needsUpdate = true; return q; };
// uTarik: coreng gerak. Sisi belakang tokoh ditarik berlawanan arah laju dalam garis-garis kuas; nol = tidak ada satu titik pun yang bergeser.
const TARIK = `if(dot(uTarik,uTarik)>1e-8){vec3 tr=normalize(uTarik);float tn=max(0.,-dot(normalize(mat3(modelMatrix)*halus),tr));w.xyz-=uTarik*tn*(.62+.38*sin(dot(w.xyz,vec3(31.,83.,47.))));}`;
// RUPA 2: angin daun, bayangan jauh, permukaan bahan, dan daun tembus cahaya. Hanya menyala bila G.rupa.versi >= 2, jadi adegan lama tidak berubah.
// uAng: arah dan kuat angin (xyz), waktu (w). Daun bergeser menurut letaknya di dunia: hembusan lewat dari satu arah, ranting terluar terlambat sedikit.
const ANGIN = `
#ifdef RUPA
if(jenis>4.5&&jenis<5.5){float kA=length(uAng.xyz),hb=sin(uAng.w*1.7-dot(w.xyz,normalize(uAng.xyz+vec3(1e-4)))*.9);float gA=sin(uAng.w*(3.1+2.*kA)+dot(w.xyz,vec3(5.3,3.1,4.7)))*.6+sin(uAng.w*5.7+dot(w.xyz,vec3(11.,7.,9.)))*.4;w.xyz+=(uAng.xyz*(.10+.10*hb)+vec3(gA,.35*gA,-.6*gA)*(.006+.05*kA))*smoothstep(.0,.8,w.y);}
#endif
`;
const VERT = `uniform vec4 uAng;attribute vec3 warna,warna2,halus;uniform vec3 uTarik;attribute float jenis;varying vec3 vL,vW,vN,vC,vC2;varying float vD,vJ;void main(){vL=position;vC=warna;vC2=warna2;vJ=jenis;vec4 w=modelMatrix*vec4(position,1.);${TARIK}${ANGIN}vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vec4 m=viewMatrix*w;vD=-m.z;gl_Position=projectionMatrix*m;}`;
const FRAG = `precision highp float;varying vec3 vL,vW,vN,vC,vC2;varying float vD,vJ;
uniform vec3 uK,uKw,uT,uTepi,uTepiW,uKab,uTk,uP,uPw;uniform float uKi,uKabD,uPi,uPx,uRaster,uArsir,uKilau,uKulit,uDua,uMalam,uKi2,uKar,uAngkat,uJenis,uDalam,uTopeng;uniform vec3 uKw2,uT2,uTepiW2,uKab2,uLantai,uDinding,uDindingA;uniform vec2 uUk;uniform vec4 uL[5];uniform vec3 uLw[5];uniform sampler2D uB;uniform mat4 uBm;uniform float uBt;
#ifdef RUPA
${TABEL}
#else
${BISING}
#endif
#ifdef RUPA
uniform sampler2D uBj;uniform mat4 uBmj;
float bayangJauh(vec3 w,vec3 n){vec4 q=uBmj*vec4(w+n*.07,1.);vec3 p=q.xyz*.5+.5;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.||p.z>1.)return 1.;float s=0.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-.5:.5,(i==0||i==2)?-.5:.5)*.00068;s+=step(p.z-.0012,texture2D(uBj,p.xy+o).r);}return s*.25;}
// Cahaya matahari yang disaring celah daun sudah berasal dari bayangan daunnya sendiri; tidak ada titik cahaya tempelan.
vec2 lereng(vec3 N){vec3 a=normalize(vec3(-N.z,0.,N.x)+vec3(1e-4,0.,0.)),b=cross(N,a);return vec2(dot(vW,a),dot(vW,b));}
float acak(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
#endif
float bayang(vec3 w,vec3 n){vec4 q=uBm*vec4(w+n*.018,1.);vec3 p=q.xyz*.5+.5;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.||p.z>1.)
#ifdef RUPA
 return bayangJauh(w,n);
#else
 return 1.;
#endif
float s=0.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-.5:.5,(i==0||i==2)?-.5:.5)*uBt;s+=step(p.z-.0009,texture2D(uB,p.xy+o).r);}return s*.25;}
#ifdef MUKA
uniform vec4 uMata,uMata2,uAlis,uMulut;uniform vec3 uIris,uTinta,uPipi;uniform vec4 uTata;uniform float uSenyum;uniform vec4 uMuka2,uMulut2,uTanda;
float aa(float d,float w){return 1.-smoothstep(-w,w,d);}
vec3 muka(vec3 c,vec3 terang,float sh){ if(vL.z<0.)return c; vec2 p=vec2(atan(vL.x,vL.z)*uTata.w,vL.y);float w=max(length(vec2(dFdx(p.y),dFdy(p.y))),1e-5)*.75;float sisi=sign(p.x);vec2 q=vec2(abs(p.x),p.y);
 float a=uMata.x,b0=uMata.y,buka=uMata.z*(sisi>0.?uMuka2.x:1.),ir=uMata.w;
 // pipi: tiga sapuan kuas miring, bukan bulatan
 vec2 pp=q-vec2(uTata.x+a*.75,uTata.y-b0*1.55);float g=pp.x*.8+pp.y*.6,l=-pp.x*.6+pp.y*.8;float st=abs(fract(g/.017+.5)-.5)*.017;float pj=.017*(1.-pow(abs(g)/.03,2.));c=mix(c,c*uPipi,(1.-smoothstep(.0028-w,.0028+w,st+max(abs(l)-pj,0.)))*step(abs(g),.0255)*(.8+.35*uTanda.z)*(1.-uTanda.w));
 if(uTanda.z>.01){float gr=pp.x*.9+pp.y*.44,lr=-pp.x*.44+pp.y*.9,sr=abs(fract(gr/.0105+.5)-.5)*.0105,rr=length(vec2(gr/.047,lr/.026));c=mix(c,c*vec3(1.05,.60,.56),(1.-smoothstep(.0024-w,.0024+w,sr))*(1.-smoothstep(.75,1.,rr))*uTanda.z*.85);}
 if(uTanda.w>.01){float y0=uTata.y+b0*1.9,gp=smoothstep(y0-.05,y0+.03,p.y);c=mix(c,mix(c,vec3(.66,.72,.86),.62),uTanda.w*max(gp,.25));float gl=abs(fract(p.x/.0125)-.5)*.0125,pn_=smoothstep(uTata.y+b0*1.15,y0,p.y+.012*sin(p.x*190.));c=mix(c,uTinta,(1.-smoothstep(.0009-w,.0009+w,gl))*pn_*uTanda.w*.42);}
 // mata
 vec2 e=q-vec2(uTata.x,uTata.y);float bk=b0*max(buka,.0),tutup=1.-clamp(buka/.55,0.,1.);float xx=clamp(abs(e.x)/a,0.,1.);float bus=pow(max(1.-pow(xx,2.3),0.),1./2.3);
 float lengk=(uSenyum>0.?mix(-1.,1.,uSenyum):-1.)*b0*.34*tutup*(1.-xx*xx);float yt=-b0*.28*tutup+lengk+bk*bus*(1.-.10*e.x/a),yb=-b0*.28*tutup+lengk-bk*.92*bus*(1.-uMuka2.y);
 float dl=max(abs(e.x)-a,max(e.y-yt,yb-e.y));float isi=aa(dl,w);
 vec3 sk=mix(vec3(1.,.965,.88),vec3(.80,.72,.86),max(1.-sh,smoothstep(yt-b0*.55,yt,e.y)*.55));
 vec2 gz=vec2(uMata2.x*sisi,uMata2.y);vec2 ic=e-gz*vec2(a*.42,b0*.40);float ri=ir*b0;float di=length(ic*vec2(1.12,1.))-ri;
 vec3 iw=mix(uIris*1.25,uIris*.62,smoothstep(-ri*.7,ri*.6,ic.y));iw=mix(iw,uTinta,aa(length(ic*vec2(1.12,1.))-ri*.52,w));iw=mix(uTinta,iw,aa(di+ri*.13,w));
 vec2 hk=vec2(ic.x*sisi,ic.y)-vec2(-ri*.36,ri*.40);float ht=max(abs(hk.x*.8+hk.y*.6)/.42,abs(-hk.x*.6+hk.y*.8)/.24)-ri;iw=mix(iw,vec3(1.,.98,.92),aa(ht,w));
 sk=mix(sk,iw,aa(di,w));c=mix(c,sk,isi*step(.03,buka));
 // kelopak atas: satu sapuan, menebal ke arah luar, berujung ekor
 float ek=clamp((e.x+a)/(2.*a),0.,1.);float tb=uMata2.z*(.35+.95*ek)*(1.-smoothstep(.92,1.12,abs(e.x)/a));float ygar=yt+.35*tb;float dk=abs(e.y-ygar)-tb*.55;if(abs(e.x)>a*1.12)dk=1.;c=mix(c,uTinta,aa(dk,w));
 vec2 ek2=e-vec2(a*.93,-b0*.28*tutup+lengk*.0+bk*.42);float le=clamp(dot(ek2,normalize(vec2(1.,.55)))/(a*uMata2.w),0.,1.);c=mix(c,uTinta,aa(length(ek2-normalize(vec2(1.,.55))*le*a*uMata2.w)-uMata2.z*.62*(1.-le),w)*step(.001,uMata2.w));
 float db=abs(e.y-yb)-.0016;c=mix(c,mix(c,uTinta,.75),aa(db,w)*step(-a*.35,e.x)*step(e.x,a*.8)*step(.12,buka));
 // alis: sapuan meruncing
 float naik=sisi<0.?uAlis.x:uAlis.y;vec2 al=q-vec2(uTata.x+a*.08,uTata.y+b0*1.02+uAlis.w+naik);float ax=clamp(al.x/(a*1.02),-1.,1.);float ay=uAlis.z*ax*a*-.9-.010*ax*ax;float at=.0105*uMuka2.z*(1.-.75*smoothstep(-.6,1.,ax))*sqrt(max(1.-ax*ax*ax*ax,0.));c=mix(c,uTinta,aa(length(vec2(al.x-ax*a*1.02,al.y-ay))-at,w)*step(.0005,at));
 // mulut
 vec2 m=p-vec2(uMulut.w,uTata.z);float mon=uMulut2.y;m.y-=uMulut2.x*m.x*.55;float mw=uMulut.x*(1.-.52*mon),mo=max(uMulut.y,mon*uMulut.x*.34),ms=uMulut.z*(1.-mon);float mx=clamp(m.x/mw,-1.,1.);ms+=uMulut2.x*1.1*mx;float top=ms*mw*(mx*mx-.45),bt=top-mo*sqrt(max(1.-mx*mx,0.));float bl=.5*smoothstep(.0,.02,mo);top+=mo*bl*.55*sqrt(max(1.-mx*mx,0.));
 float dm=max(abs(m.x)-mw,max(m.y-top,bt-m.y));vec3 rg=vec3(.30,.07,.16);rg=mix(rg,vec3(.93,.42,.38),aa(length((m-vec2(0.,bt*.0+ (-.45*ms*mw-mo)))*vec2(.75,1.))-mo*.62-.002,w));rg=mix(rg,vec3(1.,.96,.88),aa(max(top-m.y-mo*.22,-(top-m.y)),w)*step(.0001,ms)*step(.012,mo));
 if(uMulut2.z>.01){float gx=abs(fract(m.x/(uMulut.x*.36)+.5)-.5)*uMulut.x*.36,gy=abs(m.y-(top+bt)*.5);vec3 gg=mix(vec3(1.,.96,.88),uTinta,max(1.-smoothstep(.0009-w,.0009+w,gx),1.-smoothstep(.0011-w,.0011+w,gy))*.85);rg=mix(rg,gg,uMulut2.z);}
 c=mix(c,rg,aa(dm,w)*step(.004,mo));float mt=.0048*(1.-.7*mx*mx)*(1.+.9*mon);
 if(mon>.05){float kx=abs(abs(m.x)-mw*1.75-.35*abs(m.y)),ky=abs(m.y);c=mix(c,mix(c,uTinta,.6),aa(max(kx-.0013,ky-uMulut.x*.32),w)*mon);}
 if(uMulut2.w>.01){vec2 k0=q-vec2(uTata.x+a*.12,uTata.y-b0*1.12);float kr=clamp(k0.x/(a*.8),-1.,1.);c=mix(c,mix(c,uTinta,.62),aa(length(vec2(k0.x-kr*a*.8,k0.y+a*.20*kr*kr))-.0017*(1.-kr*kr),w)*uMulut2.w);}float dg=min(abs(m.y-top),mo>.004?abs(m.y-bt):1.)-mt*.7;c=mix(c,uTinta,aa(max(dg,abs(m.x)-mw),w));
 // dewasa: bayangan di bawah bibir, dan lipatan senyum yang muncul bersama senyumnya
 if(uMuka2.w>0.){float lb=abs(m.y-(bt-.0135))+max(abs(m.x)-mw*.34,0.);c=mix(c,mix(c,uTinta,.55),aa(lb-.0017,w));vec2 A=vec2(.026,uTata.z+.050),D=vec2(mw+.013,uTata.z+.006)-A,qa=vec2(abs(m.x),p.y)-A;float u=clamp(dot(qa,D)/dot(D,D),0.,1.);c=mix(c,mix(c,uTinta,.6),aa(length(qa-D*u-vec2(.006,.0)*sin(3.1416*u))-.0019*sin(3.1416*u),w)*smoothstep(.3,.6,ms));}
 if(uMuka2.w>1.5){vec2 z=q-vec2(uTata.x+a*1.22,uTata.y-b0*.05);for(int i=-1;i<2;i++){vec2 d=normalize(vec2(1.,float(i)*.55));float u=clamp(dot(z,d)/(a*.42),0.,1.);c=mix(c,mix(c,uTinta,.5),aa(length(z-d*u*a*.42)-.0012*sin(3.1416*u),w));}vec2 k=q-vec2(uTata.x,uTata.y-b0*1.5);float u=clamp(k.x/(a*.8),-1.,1.);c=mix(c,mix(c,uTinta,.42),aa(length(vec2(k.x-u*a*.8,k.y-a*.16*u*u))-.0013*(1.-u*u),w));float yk=uTata.y+b0*3.1;for(int i=0;i<2;i++){float dy=p.y-yk-float(i)*.018+.006*cos(p.x*34.);c=mix(c,mix(c,uTinta,.34),aa(abs(dy)-.0009*(1.-pow(abs(p.x)/(uTata.x+a),2.)),w)*step(abs(p.x),uTata.x+a));}}
 if(uTanda.x>.01){vec2 z=vec2(p.x,p.y)-vec2(uTata.x+a*1.44,uTata.y+b0*(1.0-1.1*uTanda.x));float r=.0115*smoothstep(.0,.3,uTanda.x),y=z.y/r;float dt=length(vec2(z.x*(1.+.75*max(y,0.)),y>0.?z.y*.52:z.y))-r;c=mix(c,uTinta,aa(dt-.0026,w));c=mix(c,mix(vec3(.72,.90,.98),vec3(1.),step(z.x*.8+z.y,-r*.25)*.0+step(length(z-vec2(-r*.3,-r*.1))-r*.28,0.)),aa(dt,w));}
 if(uTanda.y>.01){vec2 z=q-vec2(uTata.x+a*.42,uTata.y-b0*.86);float pj=.085*uTanda.y,u=clamp(-z.y/pj,0.,1.),lb=.0042+.0055*smoothstep(.55,1.,u);float dt=length(vec2(z.x-.006*u,z.y+u*pj))-lb;c=mix(c,uTinta,aa(dt-.0017,w)*.8);c=mix(c,vec3(.80,.94,1.),aa(dt,w));}
 return c;}
#endif
void main(){ vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 E=normalize(cameraPosition-vW);
 // Siang dan malam dihitung bersama; titik cetak yang membesar dari bawah menentukan piksel mana yang sudah malam
 vec2 gd=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/(7.5*uPx),qd=fract(gd)-.5;float mk=uRaster;if(uDua>.5){float ml=clamp(uMalam*1.75-.75*gl_FragCoord.y/uUk.y,0.,1.),rm=sqrt(ml)*.74;mk=mix(smoothstep(rm+.1,rm-.1,length(qd)),1.,smoothstep(.74,.92,ml))*step(.004,ml);}
 vec3 bA=vC,bB=uDua>.5?vC2:vC,b=mix(bA,bB,mk);float J=max(vJ,uJenis);
 float nl=dot(N,uK),sh=bayang(vW,N);float v=min(nl,mix(-.35,1.,sh));
 // sapuan kuas: bising yang ditarik memanjang di koordinat benda, jadi menempel pada benda saat kamera bergerak
 vec3 s=vec3(vL.x*.8+vL.y*.6,-vL.x*.6+vL.y*.8,vL.z);float sk=uArsir;float f=fwidth(s.x*sk)+fwidth(s.z*sk*.8);float halus=1.-smoothstep(.35,.9,f);
 float ku=bis(vec3(s.x*sk,s.y*sk*.16,s.z*sk*.8))-.5;float jauh;
#ifdef RUPA
 jauh=1.-smoothstep(9.,22.,vD);
#else
 jauh=1.-smoothstep(7.,15.,vD);
#endif

 if(J>1.5&&J<2.5)ku=mix(ku,bis(vec3(s.x*sk*.16,s.y*sk,s.z*sk*.8))-.5,step(.5,fract(floor(s.x*9.)*.5+floor(s.y*9.)*.5)));
 float tepi=.02+.5*fwidth(v);float lt=smoothstep(-tepi,tepi,v-.10+ku*.34*halus);
 // Pantulan tempat: lantai dari bawah, dinding dari sampingnya. Hanya mewarnai sisi teduh.
 vec3 pt=(uLantai*max(.5-.5*N.y,0.)+uDinding*max(dot(N,uDindingA)*.7+.3,0.))*uKar;
 float pn=0.;vec3 pw=uPw;{vec3 d=uP-vW;float r=length(d);pn=uPi*(max(dot(N,d/r),0.)*.85+.15)/(1.+r*r*1.5);pw*=pn;for(int i=0;i<5;i++)if(uL[i].w>0.){d=uL[i].xyz-vW;r=length(d);float q=uL[i].w*(max(dot(N,d/r),0.)*.85+.15)/(1.+r*r*1.5);pn+=q;pw+=uLw[i]*q;}pw=pn>1e-4?pw/pn:uPw;}
 vec3 c=vec3(0.),ter=vec3(0.),cA=c;
 if(mk>.001){ vec3 kw=uDua>.5?uKw2:uKw,gel=bB*((uDua>.5?uT2:uT)+pt*.8);float ki=uDua>.5?uKi2:uKi;gel=mix(gel,bB,uAngkat*uKulit*.6);ter=bB*mix(vec3(1.),kw,ki);
  float nada=clamp(max(clamp(v*.9+.12,0.,1.)*ki,pn*1.15),0.,1.);float rr=sqrt(nada)*.74;float dot_=smoothstep(rr+.12,rr-.12,length(qd));dot_=mix(dot_,1.,smoothstep(.72,.86,nada));dot_*=smoothstep(.03,.10,nada);
  c=mix(gel,mix(bB*kw,bB*pw,clamp(pn*1.6,0.,1.)),dot_);c=mix(c,min(bB*pw*1.18+.04,1.),smoothstep(.95,1.05,pn)); }
 if(mk<.999){ vec3 gel=bA*(uT+pt);gel=mix(gel,bA*vec3(1.,.93,.9),uAngkat*uKulit);ter=bA*mix(vec3(1.),uKw,uKi);cA=mix(gel,ter,lt);
  float ga=abs(fract(s.x*sk*.62+ku*.5)-.5)*2.;float pita=smoothstep(.42,.12,v)*step(0.,v)*sh;cA=mix(cA,gel,lt*halus*pita*smoothstep(.62-.5*pita,.50-.5*pita,ga)*.75);
  cA=mix(cA,bA*vec3(1.05,.70,.62),uKulit*smoothstep(.16,.02,abs(v-.13))*.45*sh);cA=mix(cA,min(cA*1.09+.02,1.),smoothstep(.80,.84,v+ku*.1)*lt);
  float pk=smoothstep(.16,.20,pn+ku*.1*halus)*.45+smoothstep(.42,.46,pn+ku*.1*halus)*.55;cA=mix(cA,min(bA*pw*1.12+.05,1.),pk*.85);c=mix(cA,c,mk); }
 // Bahan: tiap jenis punya cara digores sendiri. 2 kain, 3 logam, 4 kayu, 5 daun, 6 batu dan plester
 if(J>1.5&&halus*jauh>.01){float kb=halus*jauh;
  if(J<2.5){float a1=abs(fract(s.x*sk*.9)-.5),a2=abs(fract(s.y*sk*.9)-.5);c*=1.-.10*kb*(1.-lt*.6)*max(smoothstep(.12,.05,a1),smoothstep(.12,.05,a2));}
  else if(J<3.5){float k=dot(reflect(-E,N),normalize(uK+vec3(0.,.35,0.)));c=mix(c,min(b*1.3+.16,1.),smoothstep(.62,.66,k));c*=1.-.32*smoothstep(.16,.12,abs(k-.18));c=mix(c,vec3(1.),smoothstep(.93,.95,k)*.8);}
  else if(J<4.5){float gr=bis(vec3(vL.x*2.6,vL.y*46.,vL.z*46.)+3.),g2=bis(vec3(vL.x*46.,vL.y*2.6,vL.z*46.));float gx=abs(vN.y)>.7?gr:mix(gr,g2,step(.5,bis(floor(vL*1.7)+.5)));c*=1.-.24*smoothstep(.62,.70,gx)*kb;}
  else if(J<5.5){
#ifdef RUPA
   {float tb=max(dot(-N,uK),0.)*max(dot(-E,uK)*.5+.6,0.)*sh;c=mix(c,min(b*vec3(1.28,1.20,.72)+.03,1.),tb*.75*(1.-mk));} // cahaya menembus daun tipis dari belakang
#endif
   float dd=bis(vL*24.+7.);c=mix(c,min(c*vec3(1.22,1.16,.82),1.),smoothstep(.57,.62,dd)*.65*kb);c*=1.-.2*smoothstep(.40,.35,dd)*kb;}

#ifdef RUPA
  else if(J>6.5&&J<7.5){ // jalan batu: baris selang-seling, tiap batu punya nada sendiri, sambungan digores tinta tipis
   vec2 q=vW.xz/vec2(.62,.40);float br=floor(q.y);q.x+=.5*mod(br,2.)+.17*acak(vec2(br,3.));vec2 id=vec2(floor(q.x),br),r=fract(q);r=min(r,1.-r)*vec2(.62,.40);float a=acak(id),sm=min(r.x,r.y),lb=.007+.006*bis(vW*9.);
   c*=1.+(a-.5)*.17*jauh;c=mix(c,c*vec3(1.05,.93,.90),step(.80,a)*.8);float lp=smoothstep(lb+fwidth(sm),lb*.4,sm);c=mix(c,c*vec3(.60,.46,.62),lp*(.35+.45*bis(vW*4.))*jauh);c*=1.+.07*smoothstep(.035,.012,sm)*(1.-lp)*lt*jauh;c*=1.-.10*smoothstep(.62,.74,bis(vW*21.))*kb;}
  else if(J>10.5&&J<11.5){ // tanah berumput: petak nada lebar dan goresan pendek berkelompok
   float pt=bis(vec3(vW.x*.7,3.,vW.z*.7));c*=1.+.16*(smoothstep(.46,.5,pt)-.5)*jauh;float g=0.;for(int i=0;i<2;i++){vec2 q=vW.xz/vec2(.13,.17)+float(i)*vec2(.47,.53);vec2 id=floor(q),r=fract(q)-.5;float a=acak(id+float(i)*7.);r.x+=(a-.5)*.5+r.y*(a-.5)*1.4;g=max(g,smoothstep(.09,.03,abs(r.x))*step(abs(r.y),.34)*step(.52-.3*pt,a));}c=mix(c,c*vec3(.62,.66,.70),g*.7*jauh);}
  else if(J>11.5){ // tanah padat: kerikil dan bekas air
   float pt=bis(vec3(vW.x*1.3,7.,vW.z*.6));c*=1.-.13*smoothstep(.55,.6,pt)*jauh;vec2 q=vW.xz/.21,id=floor(q),r=fract(q)-.5;float a=acak(id);r+=vec2(acak(id+3.),acak(id+9.))*.5-.25;float d=length(r*vec2(1.,1.5))-.05-.10*a;float k=step(.62,a)*jauh;c=mix(c,b*vec3(.95,.88,.90)*mix(uT,vec3(1.),lt),smoothstep(.02,.0,d)*k*.8);c=mix(c,c*vec3(.5,.4,.55),smoothstep(.045,.02,abs(d))*k*.6);}
  else if(J>7.5&&J<8.5){ // genting: sisik bertumpuk ke arah turunnya atap
   vec2 u=lereng(N),q=u/vec2(.21,.17);float br=floor(q.y);q.x+=.5*mod(br,2.);vec2 r=fract(q)-.5;float a=acak(vec2(floor(q.x),br)),k=length(vec2(r.x,(r.y<0.?r.y:0.)*1.25+.02))-.47,g=smoothstep(.055+fwidth(k),.0,abs(k))*step(r.y,.08)+smoothstep(.045,.0,abs(abs(r.x)-.5))*step(.05,r.y);
   c*=1.+(a-.5)*.26*jauh;c*=1.+.10*smoothstep(.1,-.3,r.y)*lt*jauh;c=mix(c,c*vec3(.55,.42,.60),min(g,1.)*.72*jauh);c=mix(c,c*vec3(.80,.86,.80),step(.93,a)*.7*jauh);}
#endif
  else if(J<6.5){
#ifdef RUPA
   float tg=abs(N.y)<.6?1.:0.,rt=bis(vec3((vW.x+vW.z)*.55,vW.y*.7,(vW.z-vW.x)*.55)+11.);
   c*=1.+(.13*(smoothstep(.35,.38,rt)-.5)*.5+.06*(rt-.5))*jauh*tg; // sapuan lebar: bidang besar tidak pernah satu nada
   float kt=smoothstep(.55,.0,vW.y+.22*bis(vW*3.)-.05)*tg;c=mix(c,c*vec3(.78,.66,.74),kt*.6*jauh); // bekas cipratan tanah di kaki dinding
   if(tg>.5){float lk=bis(vec3((vW.x+vW.z)*.9,vW.y*1.1,(vW.z-vW.x)*.9)+31.),mm=smoothstep(.835,.85,lk+.03*ku)*(1.-uDalam);if(mm>.01){vec2 q=vec2(abs(N.x)>.7?vW.z:vW.x,vW.y)/vec2(.24,.10);float br=floor(q.y);q.x+=.5*mod(br,2.);vec2 r=abs(fract(q)-.5);float nd=step(.46,r.x)+step(.41,r.y);vec3 bt=mix(b*vec3(.92,.62,.56),b*vec3(.80,.56,.56),acak(vec2(floor(q.x),br)));bt=mix(bt,b*vec3(1.02,.92,.86),min(nd,1.));bt=mix(bt*vec3(.66,.52,.76),bt,lt);c=mix(c,bt,mm*jauh);c*=1.-.30*smoothstep(.0,.5,mm)*(1.-smoothstep(.5,1.,mm))*jauh;}}
#endif
   float b1=bis(vec3((vL.x+vL.z)*5.,vL.y*19.,(vL.z-vL.x)*5.)),b2=bis(vL*34.);c*=1.+(.09*smoothstep(.55,.62,b1)-.09*smoothstep(.42,.36,b1)-.10*smoothstep(.74,.78,b2))*kb;}}
 if(J>8.5&&J<10.5)c=mix(c,b*1.05,max(mk,step(9.5,J))); // 9 menyala hanya malam, 10 selalu menyala
 #ifdef MUKA
 c=muka(c,ter,max(lt,mk>.5?clamp(pn*2.,0.,1.):0.));
 #endif
 if(uKilau>0.){vec3 h=normalize(uK+E);float k=dot(N,h);float hr=bis(vec3(atan(vL.x,vL.z)*13.,vL.y*2.5,3.))-.5;float z=smoothstep(.0,.012,k-.962+hr*.075)*.8;c=mix(c,mix(b,vec3(1.,.72,.62),.42),z*uKilau*mix(.35,1.,lt));}

#ifdef RUPA
 float dtr=smoothstep(.93,.99,N.y); // bidang mendatar tidak menerima cahaya tepi; kalau menerima, lantai dan meja hilang jadi krem dari kamera rendah
#else
 float dtr=0.;
#endif
 float t=(1.-abs(dot(N,E)))*(1.-dtr);float td=smoothstep(-.1,.35,dot(N,uTepi));c=mix(c,uDua>.5?mix(uTepiW,uTepiW2,mk):uTepiW,smoothstep(.70,.75,t*(.72+.4*td)+ku*.08*halus)*td*uTk.x*(1.-uDalam*smoothstep(.95,.99,N.y)));
 float k=1.-exp(-pow(max(vD-uTk.y,0.)*uKabD,1.25));vec3 kb_=uDua>.5?mix(uKab,uKab2,mk):uKab;
#ifdef RUPA
 {float L=dot(c,vec3(.3,.55,.15));c=mix(c,mix(vec3(L),kb_*(.55+.6*L),.6),k*.45);k*=mix(1.,1.18,smoothstep(3.5,-.5,vW.y));k=min(k,.94);} // jarak meratakan beda nada; kabut lebih tebal di bawah, jadi puncak dan landmark tetap terbaca
#endif
 c=mix(c,kb_,k);gl_FragColor=vec4(c,1.-uTopeng);}`; // alfa hanya topeng tokoh untuk gambar benturan; warnanya tidak terpengaruh
const GV = `uniform vec4 uAng;attribute float jenis;attribute vec3 halus;attribute float tebal;varying float vD;varying vec3 vL;uniform vec3 uK;uniform vec2 uUk,uGeser;uniform float uPx,uKaget,uTt,uGetar,uTg;uniform vec3 uTarik;${BISING}
void main(){vL=position;vec4 w=modelMatrix*vec4(position,1.);${TARIK}${ANGIN}vec4 m=viewMatrix*w;vD=-m.z;vec4 c=projectionMatrix*m;vec3 n=normalize(mat3(modelMatrix)*halus);vec3 nv=mat3(viewMatrix)*n;vec2 d=nv.xy/max(length(nv.xy),.25);
 float g=tebal*uPx*mix(1.4,.5,smoothstep(-.45,.75,dot(n,uK)))*(.72+.56*bis(position*uTt))*clamp(4./vD,.22,1.9)*(1.+uKaget);if(uGetar>0.)g*=.35+1.5*bis(position*55.+uTg*17.);vec2 gt=uGetar>0.?(vec2(bis(position*31.+uTg*7.3),bis(position*31.+uTg*11.9+40.))-.5)*uGetar*uPx*9.*clamp(4./vD,.4,1.9):vec2(0.);c.xy+=(d*g*2./uUk+(uGeser*uPx+gt)*2./uUk)*c.w;c.z+=.0006*c.w;gl_Position=c;}`;
const GF = `precision highp float;varying float vD;varying vec3 vL;uniform vec3 uTinta,uTinta2,uKab,uKab2,uTk;uniform float uKabD,uDua,uMalam;uniform vec2 uUk;void main(){float k=1.-exp(-pow(max(vD-uTk.y,0.)*uKabD,1.25)),m=uDua>.5?smoothstep(.35,.65,clamp(uMalam*1.75-.75*gl_FragCoord.y/uUk.y,0.,1.)):0.;gl_FragColor=vec4(mix(mix(uTinta,uTinta2,m),mix(uKab,uKab2,m),min(1.,k*1.25)),1.);}`;
// Lipatan dan celah, dibaca dari kedalaman gambar yang sudah jadi. 1/z linear pada bidang datar, jadi jumlah dua titik yang berseberangan dikurangi dua kali tengahnya tepat nol di bidang mana pun, semiring apa pun.
// Tengah lebih jauh daripada tepinya = sudut dalam atau celah: tinta mengumpul. Tengah lebih dekat = tepi luar: cat menipis dan menangkap cahaya. Bisingnya di koordinat dunia, menempel saat kamera bergerak.
const LIPAT = `uniform sampler2D t,d;uniform float k,skala,putar,px;uniform vec2 uk,nf,kuat;uniform mat4 balik;uniform vec3 tn;${TABEL}
float sz(vec2 p){float r=texture2D(d,p).r;return (1.-r)/nf.x+r/nf.y;} // = 1/z
void main(){vec4 a=texture2D(t,vUv);vec3 c=a.rgb;float r0=texture2D(d,vUv).r;if(r0<.99999){float s0=(1.-r0)/nf.x+r0/nf.y,z=1./s0,mp=z*skala; // mp: meter per piksel
 vec4 W=balik*vec4(vUv*2.-1.,r0*2.-1.,1.);vec3 w=W.xyz/W.w;float dekat=1.-smoothstep(9.,20.,z);
 float o=0.,n=0.,pu=bis(w*31.)*6.2832;for(int i=0;i<7;i++){float fi=float(i),R=(.035+.009*fi*fi)/mp;R=clamp(R,2.,90.*px);float q=putar+pu+fi*2.399;vec2 e=vec2(cos(q),sin(q))*R/uk;float P=sz(vUv+e),M=sz(vUv-e),A=1./P-z,B=1./M-z,b=R*mp*2.2+.015;float s=(P+M-2.*s0)*z*z/(2.*R*mp);float sah=smoothstep(b,b*.45,abs(A))*smoothstep(b,b*.45,abs(B));o+=clamp(s*1.35-.05,0.,1.)*sah;n+=1.;}
 o/=n;float g=bis(vec3(w.x*7.+w.y*4.,w.y*7.-w.x*3.,w.z*7.))-.5;float ao=smoothstep(.07,.36,o+g*.10)*kuat.y*(.35+.65*dekat);c*=mix(vec3(1.),vec3(.60,.46,.66),ao*.78);
 if(dekat>.01&&a.a>.5){float h=1.35*px,kx=0.;for(int i=0;i<2;i++){vec2 e=(i==0?vec2(h,0.):vec2(0.,h))/uk;float P=sz(vUv+e),M=sz(vUv-e);if(max(abs(1./P-z),abs(1./M-z))<h*mp*3.5+.002)kx+=(P+M-2.*s0)*z*z/(h*mp);}
  float pt=smoothstep(.18,.55,bis(w*5.)+.18);float dl=smoothstep(.75,1.15,kx),lr=smoothstep(.75,1.15,-kx);c=mix(c,mix(c*vec3(.55,.42,.60),tn,.35),dl*.85*kuat.x*dekat);float L=dot(c,vec3(.3,.55,.15));c=mix(c,min(c*1.12+vec3(.03,.025,.01),1.),lr*pt*.7*kuat.x*dekat*smoothstep(.22,.6,L));c=mix(c,c*vec3(.70,.60,.76),lr*(1.-pt)*.55*kuat.x*dekat);}
 }gl_FragColor=vec4(c*k,a.a*k);}`;
const layar = (frag, uniforms, o = {}) => { const s = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 vUv;' + frag, ...o })); q.frustumCulled = false; s.add(q); return { s, u: uniforms }; };
// Batas hemat: beda warna rata-rata satu petak, bagian petak yang bedanya jelas, dan besar beda yang disebut jelas (0..1). Ditetapkan dari perbandingan gambar; lihat docs/BENCHMARK.md. Jangan dilonggarkan demi waktu.
export const HEMAT = { rata: 0.018, tepi: 0.3, jelas: 0.05 }, PETAK = 16;
// Urutan sampel: genap dulu (kelompok i%4=0, lalu i%4=2), baru ganjil. Himpunannya tetap sama, jadi mutu penuh tidak berubah.
export const urutSampel = (n, hemat) => { const L = Array.from({ length: n }, (_, i) => i); return hemat ? [0, 2, 1, 3].flatMap((q) => L.filter((i) => i % 4 === q)) : L; };
export class Tinta {
  constructor(canvas, w, h, G, G2) { // G2: tampilan malam. Bila ada, T.malam(0..1) memindahkan gambar dari G ke G2 lewat titik cetak.
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true })); r.setPixelRatio(1); r.setSize(w, h, false); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.autoClear = false; Object.assign(this, { w, h, G, G2 });
    const N = 2048, v = (x) => ({ value: x }); this.sb = new THREE.WebGLRenderTarget(N, N, { depthTexture: new THREE.DepthTexture(N, N, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.lampu = new THREE.OrthographicCamera(-5.2, 5.2, 5.2, -5.2, 0.5, 30); const K = new THREE.Vector3(...G.kunci.arah).normalize(), pusat = new THREE.Vector3(...(G.kunci.pusat ?? [0, 1.4, -2.2])); this.lampu.position.copy(pusat).addScaledVector(K, 14); this.lampu.lookAt(pusat); this.lampu.updateMatrixWorld(); this.lampu.layers.set(0);
    this.u = { uK: v(K), uKw: v(warna(G.kunci.warna)), uKi: v(G.kunci.kuat ?? 1), uT: v(new THREE.Vector3(...G.teduh)), uTepi: v(new THREE.Vector3(...G.tepi.arah).normalize()), uTepiW: v(warna(G.tepi.warna)), uTk: v(new THREE.Vector3(G.tepi.kuat, G.kabut.mulai, 0)), uKab: v(warna(G.kabut.warna)), uKabD: v(G.kabut.pekat), uP: v(new THREE.Vector3(0, 1, 0)), uPw: v(warna(G.cerita)), uPi: v(0), uPx: v(h / 1280), uRaster: v(G.raster ? 1 : 0), uB: v(this.sb.depthTexture), uBm: v(new THREE.Matrix4().multiplyMatrices(this.lampu.projectionMatrix, this.lampu.matrixWorldInverse)), uBt: v(1.4 / N), uTinta: v(warna(G.tinta)), uKaget: v(0), uUk: v(new THREE.Vector2(w, h)), uGeser: v(new THREE.Vector2(...(G.geser ?? [0, 0]))), uGetar: v(0), uTg: v(0), uAngkat: v(G.angkat ?? 0), uDalam: v(0), uLantai: v(new THREE.Vector3(...(G.pantul?.lantai ?? [0, 0, 0]))), uDinding: v(new THREE.Vector3(...(G.pantul?.dinding ?? [0, 0, 0]))), uDindingA: v(new THREE.Vector3(...(G.pantul?.arah ?? [1, 0, 0])).normalize()), uL: v(Array.from({ length: 5 }, () => new THREE.Vector4(0, 0, 0, 0))), uLw: v(Array.from({ length: 5 }, () => new THREE.Vector3(1, 1, 1))), uTarik: v(new THREE.Vector3(0, 0, 0)) };
    const Q = G2 ?? G; Object.assign(this.u, { uDua: v(G2 ? 1 : 0), uMalam: v(0), uKi2: v(Q.kunci.kuat ?? 1), uKw2: v(warna(Q.kunci.warna)), uT2: v(new THREE.Vector3(...Q.teduh)), uTepiW2: v(warna(Q.tepi.warna)), uKab2: v(warna(Q.kabut.warna)), uTinta2: v(warna(Q.tinta)) }); this.K1 = K.clone(); this.K2 = new THREE.Vector3(...Q.kunci.arah).normalize(); this.pusat = pusat;
    this.rupa = (G.rupa?.versi ?? 1) >= 2 ? { lipat: 1, celah: 1, ...G.rupa } : null; const NJ = 1536; this.sbj = this.rupa ? new THREE.WebGLRenderTarget(NJ, NJ, { depthTexture: new THREE.DepthTexture(NJ, NJ, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }) : null; this.lampuJ = new THREE.OrthographicCamera(-17, 17, 17, -17, 0.5, 70); this.lampuJ.layers.set(0);
    Object.assign(this.u, { uBis: v(this.rupa ? tabelBising() : null), uAng: v(new THREE.Vector4(0, 0, 0, 0)), uBj: v(this.sbj?.depthTexture ?? null), uBmj: v(new THREE.Matrix4()) });
    this.garis = this.garisBaru().bahan;
    this.gelap = this.rupa ? new THREE.ShaderMaterial({ side: THREE.DoubleSide, colorWrite: false, defines: { RUPA: 1 }, uniforms: { uAng: this.u.uAng }, vertexShader: `uniform vec4 uAng;attribute float jenis;void main(){vec4 w=modelMatrix*vec4(position,1.);${ANGIN}gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: 'void main(){gl_FragColor=vec4(1.);}' }) : new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false });
    const t = (o) => new THREE.WebGLRenderTarget(w, h, o); this.rt = t({ samples: 4, ...(this.rupa ? { depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter } : {}) }); this.jml = t({ type: THREE.HalfFloatType, depthBuffer: false }); this.paruh = null; this.kam = new THREE.Camera();
    this.tambah = layar(this.rupa ? LIPAT : 'uniform sampler2D t;uniform float k;void main(){vec4 a=texture2D(t,vUv);gl_FragColor=vec4(a.rgb*k,a.a*k);}', { t: v(this.rt.texture), k: v(1), ...(this.rupa ? { d: v(this.rt.depthTexture), uk: v(new THREE.Vector2(w, h)), nf: v(new THREE.Vector2(0.1, 200)), skala: v(1), putar: v(0), px: v(h / 1280), balik: v(new THREE.Matrix4()), kuat: v(new THREE.Vector2(this.rupa.lipat, this.rupa.celah)), tn: this.u.uTinta, uBis: this.u.uBis } : {}) }, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
    this.akhir = layar(`uniform sampler2D t;uniform float px,serat,vig,kali;uniform vec3 ker,sw,bKrem,bAksen,bTinta;uniform vec4 sapu,uBentur;${BISING}void main(){vec4 T=texture2D(t,vUv)*kali;vec3 c=T.rgb;vec2 p=gl_FragCoord.xy/px;float g=bis(vec3(p*.55,1.))*.5+bis(vec3(p.x*.09,p.y*.42,4.))*.3+bis(vec3(p*.02,9.))*.2-.5;c=mix(c,c*ker,.5);c*=1.+g*serat;vec2 q=vUv-.5;c*=1.-vig*dot(q,q);
 // gambar benturan: satu dua frame dalam tiga nada datar. uBentur = kuat, ragam (1 latar tinta, 2 latar krem), titik benturan di layar
 if(uBentur.x>.001){float tk=clamp(2.-T.a,0.,1.),L=dot(T.rgb,vec3(.3,.55,.15));vec2 z=(vUv-uBentur.zw)*vec2(1.,1.78);float a=atan(z.y,z.x),l=length(z),jr=bis(vec3(a*5.1,2.,uBentur.y*7.))*.55+bis(vec3(a*15.,5.,uBentur.y*7.))*.45,bt=smoothstep(.0,.012,.14+.62*jr*jr*jr*2.2-l-.02*bis(vec3(p*.12,3.))),sr=smoothstep(.60,.63,bis(vec3(a*23.,l*.8,uBentur.y*3.))-.5*(1.-smoothstep(.30,.66,l)));float r2=step(1.5,uBentur.y);
  vec3 lt=mix(mix(bTinta,bKrem,sr),mix(bKrem,bTinta,sr),r2);lt=mix(lt,bAksen,bt);vec3 tb=mix(mix(bTinta,bKrem,smoothstep(.30,.33,L)),mix(bTinta,bAksen,smoothstep(.50,.53,L)),r2);c=mix(c,mix(lt,tb,smoothstep(.4,.6,tk))*(1.+g*serat*.6),uBentur.x);}
 // sapuan peralihan: sapu.x menutup, sapu.y membuka, sapu.z arah (radian). Tepinya bulu kuas yang panjangnya berbeda-beda.
 if(sapu.x>.001&&sapu.y<.999){vec2 a=vec2(cos(sapu.z),sin(sapu.z)),z=q*vec2(1.,1.78);float m=.5*(abs(a.x)+1.78*abs(a.y)),u=(dot(z,a)/m)*.5+.5,l=dot(z,vec2(-a.y,a.x));float bl=bis(vec3(l*46.,u*1.3,2.))*.6+bis(vec3(l*150.,u*2.5,5.))*.4,lk=.10*sin(l*3.1+1.);float tu=smoothstep(.0,.014,sapu.x*1.5-u-.06-bl*.34-lk),bu=smoothstep(.0,.014,sapu.y*1.5-u-.06-bl*.34-lk),kr=smoothstep(.72,.80,bis(vec3(l*190.,u*5.,8.)))*smoothstep(.45,.0,sapu.x*1.5-u-.34);c=mix(c,sw*(1.+g*.22),tu*(1.-bu)*(1.-kr*.9));}
 gl_FragColor=vec4(c,1.);}`, { t: v(this.jml.texture), px: v(h / 1280), serat: v(G.serat ?? 0.1), vig: v(G.vinyet ?? 0.25), kali: v(1), ker: v(warna(G.kertas ?? '#fff6e6')), sapu: v(new THREE.Vector4(0, 0, 0, 0)), sw: v(warna(G.tinta)), uBentur: v(new THREE.Vector4(0, 1, 0.5, 0.5)), bKrem: v(warna(G.kertas ?? '#fff6e6')), bAksen: v(warna('#f0563f')), bTinta: v(warna(G.tinta)) });
  }
  // Garis milik sendiri: tokoh yang takut bergetar tanpa ikut menggetarkan tetangganya
  garisBaru() { const v = (x) => ({ value: x }), u = { ...this.u, uTt: v(9), uKaget: v(0), uGetar: v(0), uTg: v(0) }; if (!this.garis) u.uKaget = this.u.uKaget; return { u, bahan: new THREE.ShaderMaterial({ side: THREE.BackSide, defines: this.rupa ? { RUPA: 1 } : {}, vertexShader: GV, fragmentShader: GF, uniforms: u }) }; }
  // Pindahkan peta bayangan mengikuti tokoh; dibulatkan ke satu texel supaya tepi bayangan tidak merayap
  sorot(p, K = this.u.uK.value) { const L = this.lampu, q = 10.4 / 2048; L.position.set(0, 0, 0); L.lookAt(K.clone().negate()); L.updateMatrixWorld(); const x = p.clone().applyMatrix4(L.matrixWorldInverse); x.x = Math.round(x.x / q) * q; x.y = Math.round(x.y / q) * q; L.position.copy(x.applyMatrix4(L.matrixWorld)).addScaledVector(K, 14); L.updateMatrixWorld(); this.u.uBm.value.multiplyMatrices(L.projectionMatrix, L.matrixWorldInverse); if (this.rupa) { const J = this.lampuJ, s = 34 / 1536, y = new THREE.Vector3(p.x, 1.5, p.z - 4); J.position.set(0, 0, 0); J.lookAt(K.clone().negate()); J.updateMatrixWorld(); y.applyMatrix4(J.matrixWorldInverse); y.x = Math.round(y.x / s) * s; y.y = Math.round(y.y / s) * s; J.position.copy(y.applyMatrix4(J.matrixWorld)).addScaledVector(K, 34); J.updateMatrixWorld(); this.u.uBmj.value.multiplyMatrices(J.projectionMatrix, J.matrixWorldInverse); } }
  // 0 siang, 1 malam. Arah cahaya, tinta, dan kertas berpindah halus; palet berpindah lewat titik cetak di shader.
  malam(m) { if (!this.G2) return; const { G, G2, u } = this, f = this.akhir.u, a = (p, q) => p + (q - p) * m; u.uMalam.value = m; u.uK.value.copy(this.K1).lerp(this.K2, m).normalize(); u.uTk.value.set(a(G.tepi.kuat, G2.tepi.kuat), a(G.kabut.mulai, G2.kabut.mulai), 0); u.uKabD.value = a(G.kabut.pekat, G2.kabut.pekat); u.uTinta.value.copy(warna(G.tinta)).lerp(warna(G2.tinta), m); f.serat.value = a(G.serat, G2.serat); f.vig.value = a(G.vinyet, G2.vinyet); f.ker.value.copy(warna(G.kertas)).lerp(warna(G2.kertas), m); u.uPw.value.copy(warna(G.cerita)).lerp(warna(G2.cerita), m); }
  // Udara mulai menebal sesudah area aksi, seberapa jauh pun kameranya; tanpa ini tokoh ikut pudar pada gambar luas dan dari atas
  udara(cam, pusat) { if (!this.rupa) return; const { G, G2, u } = this, a = G.kabut.mulai, m = u.uMalam.value; u.uTk.value.y = Math.max(a + ((G2?.kabut.mulai ?? a) - a) * m, cam.position.distanceTo(pusat) + 1.8); }
  // Angin untuk daun: arah dan kuat yang sama dengan rambut dan kain
  angin(a, t) { this.u.uAng.value.set(a.x, a.y, a.z, t); }
  // Lampu tetap: [{ p, warna, kuat }], paling banyak lima
  lampuTetap(L) { for (let i = 0; i < 5; i++) { const l = L[i]; if (l) { this.u.uL.value[i].set(l.p.x, l.p.y, l.p.z, l.kuat); const c = warna(l.warna); this.u.uLw.value[i].set(c.r, c.g, c.b); } else this.u.uL.value[i].w = 0; } }
  // Gambar benturan. kuat 0 = mati. pusat [x, y] di layar 0..1 dari kiri bawah. Paling lama dua frame berturut.
  bentur(kuat, { ragam = 1, pusat = [0.5, 0.5], aksen } = {}) { this.akhir.u.uBentur.value.set(kuat, ragam, ...pusat); if (aksen) this.akhir.u.bAksen.value.copy(warna(aksen)); }
  sapu(tutup, buka, arah = 0, w) { this.akhir.u.sapu.value.set(tutup, buka, arah, 0); if (w) this.akhir.u.sw.value.copy(warna(w)); }
  // Bahan isi. arsir = kerapatan kuas per meter; kulit = garis hangat di batas bayangan; muka = seragam muka.
  cat({ arsir = 26, kulit = 0, kilau = 0, muka, jenis = 0, tokoh = 0, topeng = tokoh, tarik = this.u.uTarik } = {}) { const v = (x) => ({ value: x }); return new THREE.ShaderMaterial({ side: THREE.DoubleSide, defines: { ...(muka ? { MUKA: 1 } : {}), ...(this.rupa ? { RUPA: 1 } : {}) }, vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...this.u, uArsir: v(arsir), uKulit: v(kulit), uKilau: v(kilau), uJenis: v(jenis), uKar: v(tokoh), uTopeng: v(topeng), uTarik: tarik, ...(muka ?? {}) } }); }
  // Benda = isi + garisnya. Garis ada di lapis 1 supaya tidak ikut membuat bayangan.
  benda(geo, bahan, induk, { garis = true, bayang = true } = {}) { const m = new THREE.Mesh(geo, bahan); m.frustumCulled = false; if (!bayang) m.layers.set(1); induk?.add(m); if (garis) { const g = new THREE.Mesh(geo, garis.isMaterial ? garis : this.garis); g.layers.set(1); g.frustumCulled = false; m.add(g); } return m; }
  // Rata-rata `samples` gambar yang tersebar di dalam bukaan rana. pose(t) memindahkan tokoh, dunia, dan kamera bersama.
  // Hemat: separuh sampel digambar dulu dalam dua kelompok berselang. Bila kedua kelompok sudah sepakat di SEMUA petak, sisanya tidak akan mengubah gambar secara terlihat, jadi berhenti.
  // Bila satu petak saja berbeda, sisanya digambar dan hasilnya sama dengan mutu penuh. Dinilai per frame, jadi gerak cepat dan garis tipis otomatis mendapat sampel penuh. globalThis.TINTA_PENUH = true mematikannya; 'separuh' selalu berhenti di separuh, hanya untuk menguji batasnya.
  render(scene, cam, { t, rana, samples = 4, pose, penuh = globalThis.TINTA_PENUH ?? false }) {
    const { r, w, h } = this, f = (x) => x - Math.floor(x), hemat = penuh !== true && samples >= 8 && samples % 4 === 0, urut = urutSampel(samples, hemat); cam.layers.enable(1); r.setClearColor(0, 1); r.setRenderTarget(this.jml); r.clear(); this.tambah.u.k.value = 1 / samples; let n = 0, beda = null;
    for (const i of urut) { pose(t + ((i + 0.5) / samples) * rana); scene.updateMatrixWorld(true); r.info.autoReset = false; r.info.reset();
      scene.overrideMaterial = this.gelap; r.setRenderTarget(this.sb); r.clear(); r.render(scene, this.lampu); if (this.rupa && !n) { r.setRenderTarget(this.sbj); r.clear(); r.render(scene, this.lampuJ); } scene.overrideMaterial = null;
      cam.setViewOffset(w, h, f((i + 1) * 0.7548776662) - 0.5, f((i + 1) * 0.5698402910) - 0.5, w, h); r.setRenderTarget(this.rt); r.clear(); r.render(scene, cam); this.stat = { tri: r.info.render.triangles, calls: r.info.render.calls };
      if (this.rupa) { const q = this.tambah.u; q.nf.value.set(cam.near, cam.far); q.skala.value = (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))) / h; q.putar.value = i * 0.785398 / samples * 1.0; q.balik.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); }
      r.setRenderTarget(this.jml); r.render(this.tambah.s, this.kam); n++;
      if (hemat && n === samples / 4) this.simpanParuh(); if (hemat && n === samples / 2) { beda = this.bedaParuh(samples / n); if (penuh === 'separuh' || (beda.rata < HEMAT.rata && beda.tepi < HEMAT.tepi)) break; } }
    this.stat.sampel = n; if (beda) this.stat.beda = beda; this.akhir.u.kali.value = samples / n; cam.clearViewOffset(); r.setRenderTarget(null); r.render(this.akhir.s, this.kam);
  }
  simpanParuh() { const { r, w, h } = this; if (!this.paruh) { this.paruh = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false }); this.salin = layar('uniform sampler2D t;void main(){gl_FragColor=texture2D(t,vUv);}', { t: { value: this.jml.texture } });
      // Tiap petak 16x16: .r beda warna rata-rata (bergeser atau berganda), .g bagian piksel yang bedanya jelas (tepi bergerigi)
      const pw = Math.ceil(w / PETAK), ph = Math.ceil(h / PETAK); this.petak = new THREE.WebGLRenderTarget(pw, ph, { depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.isiPetak = new Uint8Array(pw * ph * 4);
      this.ukurBeda = layar(`uniform sampler2D a,b;uniform vec2 uk;uniform float kl;void main(){vec2 o=floor(gl_FragCoord.xy)*${PETAK}.;vec3 m=vec3(0.);float n=0.,j=0.;for(int y=0;y<${PETAK};y++)for(int x=0;x<${PETAK};x++){vec2 p=o+vec2(x,y)+.5;if(p.x>uk.x||p.y>uk.y)continue;vec3 A=texture2D(a,p/uk).rgb,d=(texture2D(b,p/uk).rgb-2.*A)*kl;m+=d;j+=step(${HEMAT.jelas.toFixed(4)},max(abs(d.r),max(abs(d.g),abs(d.b)))*.5);n+=1.;}m=abs(m)/max(n,1.);gl_FragColor=vec4(min(1.,max(m.r,max(m.g,m.b))*4.),j/max(n,1.),0.,1.);}`, { a: { value: this.paruh.texture }, b: { value: this.jml.texture }, uk: { value: new THREE.Vector2(w, h) }, kl: { value: 1 } }); }
    r.setRenderTarget(this.paruh); r.render(this.salin.s, this.kam); }
  bedaParuh(kl) { const { r, petak: p, isiPetak: I } = this; this.ukurBeda.u.kl.value = kl; r.setRenderTarget(p); r.render(this.ukurBeda.s, this.kam); r.readRenderTargetPixels(p, 0, 0, p.width, p.height, I); let a = 0, b = 0; for (let i = 0; i < I.length; i += 4) { if (I[i] > a) a = I[i]; if (I[i + 1] > b) b = I[i + 1]; } return { rata: a / 1020, tepi: b / 255 }; }
  buang() { this.r.dispose(); this.r.forceContextLoss(); }
}
