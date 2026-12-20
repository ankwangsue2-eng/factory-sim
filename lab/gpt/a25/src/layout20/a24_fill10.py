# a24 A: 10층 문구·서점·반려·악기 매장 빈 바닥 채움(광수 모음 12 "휑함", 부장 10~17층 검토).
# 남는 벽 → 그 매장 벽 집기, 가운데 → 문 기준 0°/90° 섬 줄(통로 1.4 m), 덮은 바닥 25 % 될 때까지.
import json,os
from math import *
from shapely.geometry import Polygon,Point,box as sbox
from shapely.affinity import rotate,translate
from shapely.ops import unary_union
R=os.path.dirname(os.path.abspath(__file__));A=os.path.dirname(os.path.dirname(R))
def rect(x,y,a,W,D):return translate(rotate(sbox(-W/2,-D/2,W/2,D/2),a,origin=(0,0),use_radians=True),x,y)
PLAN={'10F-02':('벽곤도라','양면곤도라'),'10F-04':('벽곤도라','평대(소품)'),'10F-14':('악기벽','평대(소품)'),'10F-21':('책장벽','책평대'),'10F-23':('벽곤도라','평대(소품)')}
fn=f'{R}/floor-10F.json';d=json.load(open(fn,encoding='utf-8'))
Z={}
for z,i in zip(d['zones'],d['zoneIDs']):Z.setdefault(i,[]).append(unary_union([Polygon(p).buffer(0) for p in z[2] if len(p)>=3]))
doors=[(dr[0]-260,18-dr[1],dr[5]) for dr in d['doors']]
for s in d['retail20']:
  if s['id'] not in PLAN:continue
  s['fixtures']=[fx for fx in s['fixtures'] if not fx[0].startswith('A')]  # 다시 돌려도 같은 결과
  P=unary_union(Z[s['id']]);inner=P.buffer(-.03);wk,ik=PLAN[s['id']]
  proto={fx[1]:fx for fx in s['fixtures']}
  def like(k,W,D,H):
    p=proto.get(k) or next(iter(proto.values()));sku={'책장벽':'책','책평대':'책','악기벽':'악기'}.get(k,p[8] if p[1]==k else '소품')
    return sku,min(14,p[9] if p[1]==k else 14),p[10]
  dx,dy,_,dw,dr=s['door'];out=(sin(dr),-cos(dr))
  keep=[Point(dx-out[0]*1.0,dy-out[1]*1.0).buffer(1.6)]+[Point(x,y).buffer(1.3) for x,y,o in doors if o==s['id'] or P.buffer(.3).contains(Point(x,y))]
  for fx in s['fixtures']:
    if '계산대' in fx[1] or fx[1]=='주문대':fr=(sin(fx[4]),-cos(fx[4]));keep.append(rect(fx[2]+fr[0]*.9,fx[3]+fr[1]*.9,fx[4],fx[5]+.4,1.4))
  keep=unary_union(keep)
  taken=[rect(*fx[2:7]) for fx in s['fixtures']];n=0
  cov=lambda:unary_union(taken).intersection(P).area/P.area
  # 1) 벽: 다각형 변 따라(문 있는 앞면 빼고)
  cs=list(P.exterior.coords);ccw=P.exterior.is_ccw
  for i in range(len(cs)-1):
    (x0,y0),(x1,y1)=cs[i],cs[i+1];L=hypot(x1-x0,y1-y0)
    if L<1.3:continue
    ux,uy=(x1-x0)/L,(y1-y0)/L;nx,ny=(-uy,ux) if ccw else (uy,-ux)
    if nx*out[0]+ny*out[1]<-.9 and abs((dx-x0)*nx+(dy-y0)*ny)<.5:continue  # 문 있는 앞면
    a=atan2(uy,ux)
    if sin(a)*nx-cos(a)*ny<0:a+=pi
    W,D,H=1.2,.45,2.2;t=W/2+.05
    while t<=L-W/2-.05:
      r=rect(x0+ux*t+nx*(D/2+.03),y0+uy*t+ny*(D/2+.03),a,W,D)
      if inner.contains(r) and not r.intersects(keep) and all(r.intersection(o).area<.005 for o in taken):
        n+=1;c=r.centroid;sku,cnt,dept=like(wk,W,D,H)
        s['fixtures'].append([f'A{n:02d}',wk,round(c.x,3),round(c.y,3),round(atan2(sin(a),cos(a)),4),W,D,H,sku,cnt,dept,'']);taken.append(r.buffer(.02));t+=W+.02
      else:t+=.2
  # 2) 섬: 문 기준 격자
  W,D,H=(1.2,.9,1.4) if ik=='양면곤도라' else (1.6,.9,.75)
  bx=P.bounds;ex=(cos(dr),sin(dr));ey=out
  for k in range(-30,31):
    for j in range(-30,31):
      if cov()>.25:break
      cx=dx+ex[0]*k*(W+1.4)/2-ey[0]*(1.5+j*(D+1.4)/2);cy=dy+ex[1]*k*(W+1.4)/2-ey[1]*(1.5+j*(D+1.4)/2)
      r=rect(cx,cy,dr,W,D)
      if inner.buffer(-1.2).contains(r) and not r.intersects(keep) and all(r.distance(o)>=1.35 for o in taken):
        n+=1;sku,cnt,dept=like(ik,W,D,H)
        s['fixtures'].append([f'A{n:02d}',ik,round(cx,3),round(cy,3),round(dr,4),W,D,H,sku,cnt,dept,'']);taken.append(r)
  print(s['id'],s['name'],'더한 집기',n,'덮은 바닥',round(cov()*100),'%')
txt=json.dumps(d,ensure_ascii=False,separators=(',',':'));open(fn,'w',encoding='utf-8').write(txt)
pk=f'{A}/packs/floor-10F.js';old=open(pk,encoding='utf-8').read();open(pk,'w',encoding='utf-8').write(old[:old.index('=')+1]+txt+';\n')
