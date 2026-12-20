import os as _os
_ROOT=_os.path.abspath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)),'..','..'))
_WORK=_os.environ.get('D20_WORK','/tmp/상품그림24')
import json, base64, sys, os
from PIL import Image, ImageDraw, ImageFont
FONT='/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc'
def F(s): return ImageFont.truetype(FONT,s)
OUT=_os.path.join(_os.getcwd(),'out')
KO={'bag':'토트백','satchel20':'사첼백','clutch':'클러치','pouch20':'파우치','heel':'구두(굽)','shoe':'운동화·구두','boot20':'부츠','dress':'원피스','shirt':'셔츠','coat20':'코트','pleat20':'주름 치마·바지','stack20':'개어 쌓은 옷','fold':'접은 옷','bust':'목걸이 흉상','watch':'시계','cuff20':'팔찌','toner':'화장품 병','box':'상자','folio20':'납작 상자','device20':'기기','globe20':'둥근 물건','lowpot20':'낮은 그릇','bear':'곰 인형','toycar':'장난감 차','cushion':'쿠션','round':'둥근 통','sack':'포대','tube19':'튜브','parfum':'향수','dropper':'스포이트 병','lip':'립스틱','cream':'크림 통','pact':'팩트'}
KO.update({'cv_beauty':'뷰티 케이스','cv_doc':'서류 트렁크','cv_jewel':'보석 트렁크','cv_satchel':'하드 사첼','cv_trunk':'트렁크','cv_hatbox':'모자 상자','cv_carry':'캐리어','is_scarf_roll':'만 스카프','is_scarf_fold':'접은 스카프','is_fan':'부채꼴 지갑','is_fancross':'부채꼴 크로스','is_glove':'장갑','is_ring':'스카프 링'})
def ko(b): return KO.get(b,b)
def panel(shop, wide=440):
    j=json.load(open(f"{OUT}/{shop['out']}.json"))
    ov=Image.frombytes('RGB',(j['W'],j['H']),open(f"{OUT}/{shop['out']}.rgb",'rb').read())
    ov=ov.resize((wide-20,int((wide-20)*j['H']/j['W'])))
    th=[(l['base'],Image.frombytes('RGB',(150,150),base64.b64decode(l['img'])).resize((96,96))) for l in j['lineup']]
    th.sort(key=lambda t:t[0])
    per=4; rows=(len(th)+per-1)//per
    Hh=70+ov.height+10+rows*122+10
    im=Image.new('RGB',(wide,Hh),'white'); d=ImageDraw.Draw(im)
    col=shop.get('col','#222')
    d.rectangle([0,0,wide-1,Hh-1],outline='#bbb',width=2)
    d.text((10,8),shop['title'],fill=col,font=F(20)); d.text((10,38),shop['sub'],fill='#555',font=F(14))
    im.paste(ov,(10,66))
    y=66+ov.height+8
    for i,(b,t) in enumerate(th):
        x=10+(i%per)*106; yy=y+(i//per)*122
        im.paste(t,(x,yy)); d.rectangle([x,yy,x+95,yy+95],outline='#ddd')
        n=sum(v for k,v in j['forms'].items() if k.split(':')[0]==b)
        if b in shop.get('wrong',()): c,t='#d35400',ko(b)+' (업종X)'
        elif n<5: c,t='#999',ko(b)+f' ({n}개)'
        elif b in shop.get('shared',()): c,t='#c0392b',ko(b)
        else: c,t='#333',ko(b)
        d.text((x+48,yy+108),t,fill=c,font=F(13),anchor='mm')
    return im
def sheet(title, note, shops, path, cols=3):
    ps=[panel(s) for s in shops]
    rows=(len(ps)+cols-1)//cols
    hs=[max(p.height for p in ps[r*cols:(r+1)*cols]) for r in range(rows)]
    W=cols*450+10; H=130+sum(hs)+10*rows
    im=Image.new('RGB',(W,H),'white'); d=ImageDraw.Draw(im)
    d.text((14,10),title,fill='black',font=F(26))
    for i,ln in enumerate(note.split('  ·  ')): d.text((14,50+i*24),ln,fill='#444',font=F(16))
    y=120
    for r in range(rows):
        for c,p in enumerate(ps[r*cols:(r+1)*cols]): im.paste(p,(10+c*450,y))
        y+=hs[r]+10
    im.save(path)
if __name__=='__main__':
    from PIL import Image as _I
    for sh in json.load(open(sys.argv[1])):
        sh['note']+='  ·  글씨: 빨강 = 같은 업종 가게와 같은 모양 · 주황 (업종X) = 업종에 안 맞는 물건 · 회색(n개) = 5개 미만이라 검사에서 뺀 것'
        sheet(sh['title'],sh['note'],sh['shops'],sh['path'])
        _I.open(sh['path']).convert('RGB').quantize(colors=200,method=_I.MEDIANCUT).save(sh['path'],optimize=True)
