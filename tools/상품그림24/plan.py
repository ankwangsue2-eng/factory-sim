import os as _os
_ROOT=_os.path.abspath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)),'..','..'))
_WORK=_os.environ.get('D20_WORK','/tmp/상품그림24')
import json
R=_ROOT+'/lab/gpt/a24/src/layout20/'
S=json.load(open('shops.json'))
COS=['lip','toner','cream','tube19','pact','parfum','dropper'];BAG=['bag','satchel20','clutch','pouch20']
import re
for s in S:
    worst,who=0,''
    for o in S:
        if o is s or o['g']!=s['g'] or o['name']==s['name'] or not s['forms']: continue
        r=len([x for x in s['forms'] if x in o['forms']])/len(s['forms'])
        if r>worst: worst,who,shared=r,o['name'],[x for x in s['forms'] if x in o['forms']]
    s['worst'],s['who'],s['shared']=worst,who,(shared if who else [])
    k,g=s['kind'],s['g']
    s['wrong']=[x for x in s['forms'] if (x in COS and g!='화장품' and not re.search('카페|디저트|식당',k)) or (x in BAG and not re.search('가방|명품|아동|스포츠',g))]
    s['X']=not(worst<=.25 and not s['wrong'])
X=[s for s in S if s['X']]
print('X',len(X))
def find(name,F=None,nth=0):
    c=[s for s in S if s['name']==name and (F is None or s['F']==F)]
    return c[nth]
def polys():
    from shapely.geometry import Polygon, MultiPoint
    P={}
    for F in sorted({s['F'] for s in S}):
        J=json.load(open(R+f'floor-{F}.json'))
        for z,zid in zip(J['zones'],J['zoneIDs']): P[zid]=z[2][0]
        for r in J.get('retail20',[]):
            if '·안' in r['id']:
                outer=Polygon(P[r['id'].split('·')[0]]).buffer(0)
                hull=MultiPoint([(f[2],f[3]) for f in r['fixtures']]).convex_hull.buffer(.7).intersection(outer)
                rest=outer.difference(hull)
                big=lambda g:max(getattr(g,'geoms',[g]),key=lambda q:q.area)
                P[r['id']]=[list(c) for c in big(hull).exterior.coords][:-1]
                P[r['id'].split('·')[0]]=[list(c) for c in big(rest).exterior.coords][:-1]
    return P
P=polys()
groups=[
 ('가방·명품 ① 2층','2층 해외 명품 4곳 지금(빨간 글씨 = 같은 업종과 같은 모양) + 겹침 없앤 안 = 시범 2곳(초록, 지금 실제 모습)',[('OSTRÉVAL',None,0),('AUVRENN',None,0),('MAUVERIN',None,0),('VELRIQUE',None,0),('CASTELVÉ',None,0),('ISQUELLE',None,0)]),
 ('가방·명품 ② 2·3층','2층 BRENZAIRE 두 칸 + 3층 가방 2곳 — 모두 같은 가방 7가지',[('BRENZAIRE',None,0),('BRENZAIRE',None,1),('SACQUELLE',None,0),('LETHOIR',None,0)]),
 ('시계·주얼리·신발 2·3·6층','시계 가게 2곳은 흉상·시계·팔찌 3가지가 똑같음, 신발 가게 2곳은 신발 모양이 같음',[('VEXHOLM',None,0),('LIORAND',None,0),('SOLEVANT',None,0),('깡총발',None,0)]),
 ('여성복 ① 3층','3층 여성복 6곳 — 옷 모양 6가지(셔츠·코트·원피스·주름·쌓은 옷·접은 옷)가 다 같음',[('PIOLÉ',None,0),('NÉOLISSE',None,0),('CALIENNE',None,0),('OHRIN',None,0),('LISSANDE',None,0),('DUNELLE',None,0)]),
 ('여성복 ② · 캐주얼·데님 3·4층','3층 DUNELLE 둘째 칸 + 4층 캐주얼 2·데님 2',[('DUNELLE',None,1),('무신사 스탠다드',None,0),('유니클로',None,0),('리바이스',None,0),('SELVORN',None,0)]),
 ('남성복 5층','5층 남성복 5곳 — 옷 모양 5가지 같음, 2곳은 화장품 병(업종 안 맞음)',[('HARTGROVE',None,0),('BRISTMORE',None,0),('HEDMERE',None,0),('FAIRLOFT',None,0),('GREENHALO',None,0)]),
 ('스포츠 5층','5층 스포츠 5곳 — 옷·신발 모양 같음, 3곳은 화장품 병(업종 안 맞음)',[('나이키',None,0),('노스페이스',None,0),('TREKKORN',None,0),('뉴발란스',None,0),('아디다스',None,0)]),
 ('아동 6층','6층 아동 6곳 — 아이 옷 모양 같음',[('말랑 플레이랩',None,0),('뉴발란스키즈',None,0),('몽글자두',None,0),('Puffin & Pip',None,0),('도토리옷장',None,0),('솜비숲',None,0)]),
 ('리빙 ① 8층','8층 리빙 4곳 — 그릇·쌓은 물건·둥근 물건·쿠션이 같음',[('KILNMERE',None,0),('TAVIRUM',None,0),('자주',None,0),('SOMNÉREL',None,0)]),
 ('리빙 ② 8층 · 완구 6층 · 문구 10층','리빙 3곳 + 장난감 2곳(뭉게토이·레고 같은 모양) + 아트박스(화장품 병 — 업종 안 맞음)',[('NUAGEL',None,0),('BRYNKELD',None,0),('OAKSTEDT',None,0),('뭉게토이',None,0),('레고',None,0),('아트박스',None,0)]),
 ('가전 ① 9층','9층 가전 4곳 — 상자·납작 상자·기기 3가지가 같음, LG베스트샵은 가방 4가지(업종 안 맞음)',[('LG베스트샵',None,0),('삼성스토어',None,0),('LUMITREN',None,0),('HUMMIO',None,0)]),
 ('가전 ② 9층','9층 가전 3곳',[('NESTRIVA',None,0),('KELVARA',None,0),('VOTRIXEN',None,0)]),
]
used=set();sheets=[];job={}
for i,(t,n,lst) in enumerate(groups):
    shops=[]
    for name,F,nth in lst:
        s=find(name,F,nth);used.add(id(s))
        pilot=name in('CASTELVÉ','ISQUELLE')
        sub=f"{s['kind']} · " + ('시범: 브랜드 모양 따로 — 겹침 0%' if pilot else f"겹침 {round(s['worst']*100)}% ({s['who']})") + (f" · 업종 안 맞음 {len(s['wrong'])}" if s['wrong'] else '')
        out=s['id']; job.setdefault(int(s['F'][:-1]),{})[out]=P[s['id']]
        shops.append(dict(out=out,title=f"{s['F'][:-1]}층 {name}",sub=sub,shared=s['shared'],wrong=s['wrong'],col='#1e7b34' if pilot else ('#c0392b' if s['X'] else '#222')))
    sheets.append(dict(title=f"상품 모양 겹침 {i+1:02d} — {t}",note=n,shops=shops,path=f"{_ROOT}/docs/duet/그림/D20_상품겹침_{i+1:02d}.png"))
missing=[s for s in X if id(s) not in used]
print('빠진 X',[(s['F'],s['name'],s['id']) for s in missing])
json.dump({'floors':[{'f':f,'shops':[{'out':o,'poly':p} for o,p in d.items()]} for f,d in sorted(job.items())]},open('job_all.json','w'))
json.dump(sheets,open('sheets.json','w'),ensure_ascii=False)
json.dump([{k:s[k] for k in ('F','id','name','kind','g','forms','worst','who','shared','wrong','X')} for s in S],open('shops_x.json','w'),ensure_ascii=False)
