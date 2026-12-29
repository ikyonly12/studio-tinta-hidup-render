"""Kartu misi di dalam episode sebagai urutan PNG transparan untuk ditumpangkan ffmpeg. Dipanggil lapisKartu di _umum.mjs.
python tools/kartu_lapis.py rencana.json <simpanan> lebar tinggi -> ["simpanan/<kunci>", ...]. Kartu yang isinya sama memakai gambar yang sudah ada."""
import hashlib, json, os, sys
from multiprocessing import Pool
from pathlib import Path
from PIL import Image
sys.path.insert(0,str(Path(__file__).resolve().parent)); import kartu
def siapkan(K,fps):
    d=K['dari']; P={'tali':K['tali'],'kartu':[{**c,'t':(c['masuk']-d)/fps,**({'tCoret':(c['coretPada']-d)/fps} if 'coret' in c else {})} for c in K['kartu']]}
    return P,[(kartu.kartu(c['judul'],c['tingkat'],c['ikon']),kartu.kartu(c['judul'],c['tingkat'],c['ikon'],c['coret']) if 'coret' in c else None) for c in K['kartu']]
_S=None
def _mulai(K,fps,W,H,ke):
    global _S; _S=(*siapkan(K,fps),fps,W,H,ke)
def _satu(f):
    P,L,fps,W,H,ke=_S; kartu.papan(Image.new('RGBA',(W,H),(0,0,0,0)),P,L,f/fps,W/720,fps).save(f'{ke}/f{f:05d}.png',compress_level=1)
if __name__=='__main__':
    R=json.loads(Path(sys.argv[1]).read_text('utf8')); W,H=int(sys.argv[3]),int(sys.argv[4]); kode=b''.join((Path(__file__).with_name(n)).read_bytes() for n in('kartu.py','kartu_lapis.py')); o=[]
    for K in R['kartu']:
        n=K['sampai']-K['dari']; geser={**K,'shot':None,'dari':0,'sampai':n,'kartu':[{**c,'masuk':c['masuk']-K['dari'],**({'coretPada':c['coretPada']-K['dari']} if 'coret' in c else {})} for c in K['kartu']]}
        kunci=hashlib.sha1(kode+json.dumps([geser,R['fps'],W,H],sort_keys=True).encode()).hexdigest()[:14]; d=Path(sys.argv[2])/kunci; tanda=d/'selesai'
        if not tanda.exists():
            d.mkdir(parents=True,exist_ok=True)
            with Pool(min(2,os.cpu_count() or 1),_mulai,(geser,R['fps'],W,H,str(d))) as P: P.map(_satu,range(n),8)
            tanda.write_text(str(n))
        o.append(d.as_posix())
    print(json.dumps(o))
