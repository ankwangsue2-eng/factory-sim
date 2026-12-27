# a24 G: 문 없는 닫힌 칸 찾아 콘크리트로(광수 12/19 18:24 "쓸모없는 막힌 공간은 콘크리트로 통일", 눈검사 E 5번).
# 찾는 것(2~10층): 칸(zone) 둘레에 문이 하나도 없고, 손님 복도(빈 곳)와 1 m 넘게 맞닿지도 않는 칸(바깥벽 메움 'wall' 칸 빼고),
# 그리고 넓이 0.05 ㎡ 아래 찌꺼기 칸. → 찌꺼기는 지움, 닫힌 칸은 zones에서 빼고 solids(속이 찬 콘크리트)에 넣음.
# 그 안 매장 집기는 뺌. 쓰는 법: python3 a24_G_closed.py [--고침] [층...]  (--고침 없으면 찾기만)
import json,os,sys
from shapely.geometry import Polygon,Point
from shapely.ops import unary_union
R=os.path.dirname(os.path.abspath(__file__));A=os.path.dirname(os.path.dirname(R))
FIX='--고침' in sys.argv;FL=[int(a) for a in sys.argv[1:] if a.isdigit()] or list(range(2,11))
for f in FL:
  fn=f'{R}/floor-{f}F.json';d=json.load(open(fn,encoding='utf-8'))
  polys={}
  for z,i in zip(d['zones'],d['zoneIDs']):polys.setdefault(i,[]).extend(Polygon(p).buffer(0) for p in z[2] if len(p)>=3)
  zp={i:unary_union(v) for i,v in polys.items()}
  cores=unary_union([Polygon(c[3]).buffer(0) for c in d['cores'] if len(c[3])>=3])
  sol=unary_union([Polygon(r).buffer(0) for s in d.get('solids',[]) for r in s if len(r)>=3])
  allz=unary_union(list(zp.values())+[cores,sol]);FREE=allz.convex_hull.difference(allz.buffer(.02))
  doors=[Point(x-260,18-z) for x,z,*_ in d['doors']]+[Point(s['door'][0],s['door'][1]) for s in d['retail20'] if not s.get('back20')]
  shops={s['id'] for s in d['retail20']}
  kill=[];concrete=[]
  for z,i in zip(d['zones'],d['zoneIDs']):
    P=unary_union([Polygon(p).buffer(0) for p in z[2] if len(p)>=3])
    if P.is_empty or P.area<.05:
      if z[0]!='wall':kill.append((z,i,'찌꺼기',round(P.area,3)))
      continue
    if z[0]=='wall' or i in shops:continue
    nd=sum(1 for q in doors if P.buffer(.45).contains(q))
    openlen=P.boundary.intersection(FREE.buffer(.15)).length
    # 같은 이름 칸끼리(한 방이 여러 조각) 이어진 것은 같은 방으로 봄
    if nd==0 and openlen<1.0:concrete.append((z,i,'닫힌 칸',round(P.area,2),z[1]))
  for k in kill+concrete:print(f,k[1],k[2],k[3],k[0][0],k[0][1])
  if FIX and (kill or concrete):
    gone=set(id(k[0]) for k in kill+concrete)
    for k in concrete:
      for p in k[0][2]:
        if len(p)>=3:d['solids'].append([p])
      P=unary_union([Polygon(p).buffer(0) for p in k[0][2] if len(p)>=3])
      for s in d['retail20']:
        s['fixtures']=[g for g in s['fixtures'] if not P.contains(Point(g[2],g[3]))]
    keep=[(z,i) for z,i in zip(d['zones'],d['zoneIDs']) if id(z) not in gone]
    d['zones']=[z for z,i in keep];d['zoneIDs']=[i for z,i in keep]
    txt=json.dumps(d,ensure_ascii=False,separators=(',',':'));open(fn,'w',encoding='utf-8').write(txt)
    pk=f'{A}/packs/floor-{f}F.js';old=open(pk,encoding='utf-8').read();open(pk,'w',encoding='utf-8').write(old[:old.index('=')+1]+txt+';\n')
