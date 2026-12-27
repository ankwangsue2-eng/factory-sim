# a24 A: 4~10층(배치안 없는 층) 섬 집기 각도 정돈 — 무작위로 돌린 섬 진열을
# 곧은 매장은 문 기준 0°/90°, 곡선 매장은 곡선 중심(40,22.5) 동심원의 접선/반지름 방향으로 맞춤.
# 돌렸을 때 매장 밖으로 나가거나 다른 집기와 겹치면 그대로 둠(보고). 7층 식당·가족 휴게실은 제외.
import json,os
from math import *
from shapely.geometry import Polygon,box as sbox
from shapely.affinity import rotate,translate
from shapely.ops import unary_union
R=os.path.dirname(os.path.abspath(__file__));A=os.path.dirname(os.path.dirname(R))
def rect(x,y,a,W,D):return translate(rotate(sbox(-W/2,-D/2,W/2,D/2),a,origin=(0,0),use_radians=True),x,y)
WALL=lambda k:k.startswith('벽') or k in('신발벽','TV벽','책장벽','악기벽','인형벽','벌크브릭벽','탈의실','휠체어탈의실','계산대','창고칸','작은창고칸','냉장고줄','세탁건조탑','도난방지기둥')
CX,CY=40.0,22.5
for f in (4,5,6,8,9,10):
  fn=f'{R}/floor-{f}F.json';d=json.load(open(fn,encoding='utf-8'))
  zones={}
  for z,i in zip(d['zones'],d['zoneIDs']):zones.setdefault(i,[]).append(unary_union([Polygon(p).buffer(0) for p in z[2] if len(p)>=3]))
  ok=no=0
  for s in d['retail20']:
    if s.get('back20') or s['id'] not in zones or '휴게' in s['name'] or '수유' in s['name']:continue
    P=unary_union(zones[s['id']]);inner=P.buffer(-.02);dr=s['door'][4]
    curved=len(P.exterior.coords)>14 if P.geom_type=='Polygon' else True
    for fx in s['fixtures']:
      if WALL(fx[1]):continue
      if curved:
        t=atan2(fx[3]-CY,fx[2]-CX);cands=[t+pi/2+k*pi/2 for k in range(4)]
      else:cands=[dr+k*pi/2 for k in range(4)]
      best=min(cands,key=lambda c:abs(atan2(sin(fx[4]-c),cos(fx[4]-c))))
      dev=abs(atan2(sin(fx[4]-best),cos(fx[4]-best)))
      if dev<radians(1):continue
      r=rect(fx[2],fx[3],best,fx[5],fx[6])
      others=[rect(o[2],o[3],o[4],o[5],o[6]) for o in s['fixtures'] if o is not fx]
      if inner.contains(r) and all(r.intersection(o).area<.01 for o in others):
        fx[4]=round(atan2(sin(best),cos(best)),4);ok+=1
      else:no+=1
  print(f,'정돈',ok,'못함(자리 좁음)',no)
  txt=json.dumps(d,ensure_ascii=False,separators=(',',':'));open(fn,'w',encoding='utf-8').write(txt)
  pk=f'{A}/packs/floor-{f}F.js';old=open(pk,encoding='utf-8').read();open(pk,'w',encoding='utf-8').write(old[:old.index('=')+1]+txt+';\n')
