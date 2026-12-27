"""Keep the original physical fixtures. Replace only the game's placeholder faces."""
from pathlib import Path
from base64 import b64encode
from hashlib import sha256
import json,re,unicodedata

module=Path(__file__).resolve().parent
artdir=module.parent.parent/'levels'/'art'
# SHA-256 over the four supplied JPEGs, before any decoding for WebGL.
original={
    'ad1':'3dc673af33471fe171bcab30df9acb3a3cc5037be65a52f5aed73c86b4eb35a6',
    'ad2':'bb47bcaf91b38125f43a7305290627c8b5e3ec3c805020bfdb576eef252bb3e3',
    'bake':'a1de0a2d1b5bd43e7d3b24cca20d8fb9eefcb503b4579611236805d07f732e74',
    'beauty':'d5a407d2dbb497613a7b8df94f2d0146b877e63894f26a5af936a32e930ce0cb',
}
def _media():
    names=(artdir/'이름.md').read_text('utf-8-sig')
    def brand(title):
        row=next(row for row in names.splitlines() if '**'+title+'**' in row)
        bg,fg=re.findall(r'#[0-9a-fA-F]{6}',row)
        return dict(text=title,bg=bg,fg=fg)
    choices={'ad1':['광고판1','valdren','ad1'],'ad2':['광고판2','onyvere','ad2'],
             'bake':['팝업1','bake','crumvel'],'beauty':['팝업2','beauty','eskav']}
    media={}
    for item,options in choices.items():
        hits=[f for f in artdir.iterdir() if f.suffix.lower() in ('.jpg','.jpeg') and any(n in unicodedata.normalize('NFC',f.stem).lower() for n in options)]
        if len(hits)!=1:raise ValueError('B2 image '+item+': '+str(hits))
        src=hits[0].read_bytes()
        if not src.startswith(b'\xff\xd8'):raise ValueError(hits[0].name+' is not JPEG')
        if sha256(src).hexdigest()!=original[item]:raise ValueError('Changed B2 JPEG '+hits[0].name)
        media[item]=dict(path=hits[0].name,bytes=len(src),sha256=sha256(src).hexdigest(),b64=b64encode(src).decode('ascii'))
    if len(set(v['sha256'] for v in media.values()))!=4:raise ValueError('B2 duplicate art')
    return dict(media=media,brands={'bake':brand('CRUMVEL'),'beauty':brand('ESKAVÉ')})

def replace_faces(park):
    def sub(source,key,replacement):
        if source.count(key)!=1:raise ValueError('Unexpected number of B2 surfaces for '+key[:50])
        return source.replace(key,replacement)
    # The board is generated only when the game actually calls standBoard.
    lo=park.index('const FL=[',park.index('function standBoard('))
    hi=park.index(';FL.forEach(',lo)
    park=park[:lo]+'const FL=ANS_ART.directory(F.n,s)'+park[hi:]
    # The two screens replace the decorative rectangles. Frame, base, backside,
    # obstacle and mark() registration remain untouched.
    start=park.index('const f=(u,y,w,h,col,acc)=>',park.index('function adPillar('))
    end=park.index('{const q=[x-nx*.072,z-nz*.072]',start)
    park=park[:start]+"""ANS_ART.face('ad'+seed,x+nx*.072,1.12,z+nz*.072,nx,nz,.68,1.7,.008);
 """+park[end:]
    for dims in (".9,1.1,.01,'#E6EEF2'","1.05,.75,.01,'#2E3A33'"):
        pos='c[0]+nx*.012,1.45,c[1]+nz*.012,nx,nz,'+dims
        park=sub(park,'plate(A.solid,'+pos+')','ANS_ART.face(kind,'+pos+')')
    # Both faces of each hanging store sign already have their own nameplate.
    for sign in ('+','-'):
        axis='nx,nz' if sign=='+' else '-nx,-nz'
        pos='c[0]'+sign+'nx*.045,2.78,c[1]'+sign+'nz*.045,'+axis+',1.2,.24,.01'
        park=sub(park,'plate(A.solid,'+pos+',K.ctr)',"ANS_ART.face(kind+'Title',"+pos+')')
    park=sub(park,'3.4,.08,2.55,.45,K.trim,{blk:false,top:K.trim}',
                   '3.4,.08,2.55,.45,ANS_ART.brand(kind).bg,{blk:false,top:ANS_ART.brand(kind).bg}')
    return park

def patch_art(park):
    code=(module/'art8.js').read_text('utf-8-sig')
    return replace_faces(park),code.replace('__B2_MEDIA__',json.dumps(_media(),ensure_ascii=False,separators=(',',':')))
