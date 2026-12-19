"""Pack owned assets into the single-document viewer. No network IO at runtime."""
from pathlib import Path
import base64,mimetypes,json,hashlib,re
ROOT=Path(__file__).resolve().parent
def read(n): return (ROOT/n).read_text('utf-8-sig')
def bundle():
    index={}
    audit={}
    for d in ['art','video','posters','frames','brands']:
        for p in sorted((ROOT/d).glob('*')):
            mime=mimetypes.guess_type(p.name)[0]
            if p.suffix.lower() not in ('.jpg','.png','.mp4','.webp','.jpeg'):continue
            raw=p.read_bytes()
            index[p.name]='data:'+(mime or 'image/jpeg')+';base64,'+base64.b64encode(raw).decode()
            audit[d+'/'+p.name]=hashlib.sha256(raw).hexdigest()
            m=re.match('포스터_상영_0([1-4])',p.name)
            if m:index.setdefault('hall'+m[1]+'_poster.jpg',index[p.name])
    (ROOT.parent/'checks/media13.json').write_text(json.dumps(audit,ensure_ascii=False,indent=1),'utf8')
    return '\n'.join([';(()=>{','const cinemaAssets='+json.dumps(index,ensure_ascii=False,separators=(',',':'))+';',
        'const reel12='+read('video/playlist.json')+';',
        *[read(f+'.js') for f in 'plan kit finish12 batch projection foyer passages person nav halls street wc13 decor13 service section12 yard12 cafe12 guests12 cutview12 runtime'.split()],
        'window.createCinema=createCinema','})();'])
