# a24 A 매장·전시 1단계: 판매공간 창고랙 → 매장 창고, 빈 창고·뒷공간 채움, 마네킹 무리 방향.
# 원본(a22 복사) floor-*.json 을 고친 뒤 packs/floor-*.js 를 같은 내용으로 다시 씀. 다시 돌려도 같은 결과(멱등).
import json,sys,os
from math import *
from shapely.geometry import Polygon,MultiPolygon,Point,box as sbox
from shapely.affinity import rotate,translate
R=os.path.dirname(os.path.abspath(__file__));A=os.path.dirname(os.path.dirname(R))
def zpoly(z):
  ps=[]
  for p in z[2]:
    if len(p)>=3:ps.append(Polygon(p).buffer(0))
  return ps[0] if len(ps)==1 else MultiPolygon(ps).buffer(0)
def rect(x,y,a,W,D):
  r=sbox(-W/2,-D/2,W/2,D/2);r=rotate(r,a,origin=(0,0),use_radians=True);return translate(r,x,y)
def fxrect(fx):return rect(fx[2],fx[3],fx[4],fx[5],fx[6])
def front(a):return (sin(a),-cos(a))
log=[]
def place_wall(poly,W,D,avoid,taken,maxn=99,clear=1.3,step=.25):
  """벽 따라 W×D 집기를 안쪽 보게 놓을 자리들(바깥 테두리 긴 변부터)."""
  res=[];P=poly if poly.geom_type=='Polygon' else max(poly.geoms,key=lambda g:g.area)
  cs=list(P.exterior.coords);ccw=P.exterior.is_ccw
  edges=sorted([(hypot(cs[i+1][0]-cs[i][0],cs[i+1][1]-cs[i][1]),i) for i in range(len(cs)-1)],reverse=True)
  inner=P.buffer(-.02)
  for L,i in edges:
    if L<W+.1 or len(res)>=maxn:continue
    (x0,y0),(x1,y1)=cs[i],cs[i+1];ux,uy=(x1-x0)/L,(y1-y0)/L
    nx,ny=(-uy,ux) if ccw else (uy,-ux)  # 안쪽 법선
    a=atan2(uy,ux)  # 폭 방향
    # 앞(로컬+Z)=안쪽이 되게: front(a)=(sin a,-cos a) 가 안쪽이어야
    if sin(a)*nx-cos(a)*ny<0:a+=pi
    t=W/2+.05
    while t<=L-W/2-.05 and len(res)<maxn:
      cx,cy=x0+ux*t+nx*(D/2+.04),y0+uy*t+ny*(D/2+.04)
      r=rect(cx,cy,a,W,D)
      if inner.contains(r) and all(Point(px,py).distance(r)>clear for px,py in avoid) and all(not r.buffer(.03).intersects(o) for o in taken):
        res.append((round(cx,3),round(cy,3),round(atan2(sin(a),cos(a)),4)));taken.append(r);t+=W+.06
      else:t+=step
  return res
stat={}
for f in range(2,18):
  fn=f'{R}/floor-{f}F.json';d=json.load(open(fn,encoding='utf-8'))
  if not d.get('retail20'):continue
  S=stat[f]={'창고랙옮김':0,'창고랙뺌':0,'빈창고채움':0,'창고랙추가':0,'휴게채움':0,'뒷방채움':0,'마네킹받침돌림':0,'마네킹받침못돌림':0}
  zones=list(zip(d['zones'],d['zoneIDs']))
  byid={};byname={}
  for z,i in zones:byid.setdefault(i,[]).append(z);byname[z[1]]=(z,i)
  doors=[(dr[0]-260,18-dr[1],dr[5]) for dr in d['doors']]
  d['retail20']=[s for s in d['retail20'] if not s.get('back20')]
  occupied={}  # zone id -> [rects]
  moved={}
  # 1. 판매 공간 창고칸 → 매장 창고
  for s in d['retail20']:
    zs=byid.get(s['id'],[]);keep=[]
    for fx in s['fixtures']:
      if fx[1] in('창고칸','작은창고칸'):
        target=None
        for z in zs:
          cand=byname.get('매장 창고('+z[1]+')')
          if cand:target=cand;break
        if target:moved.setdefault(target[1],[]).append((s['id'],fx));S['창고랙옮김']+=1
        else:S['창고랙뺌']+=1
        continue
      keep.append(fx)
    s['fixtures']=keep
  back={'id':f'{f}F-BK','name':'창고·뒷공간','back20':True,'door':[-999,-999,2.65,0.9,0],'style':['#6F6A63','#B9B2A6','#8C8A86','#D9D4CC',4000],'mark':'','fixtures':[],'staff':{},'hatch20':[],'shape21':{}}
  n=0
  for z,i in zones:
    if z[0]=='store' and '쓰레기' not in z[1] or z[0]=='staff' and ('휴게' in z[1] or '뒷방' in z[1]):
      P=zpoly(z)
      if P.is_empty or P.area<2:continue
      avoid=[(x,y) for x,y,o in doors if o==i or P.buffer(.6).contains(Point(x,y))]
      taken=[]
      # 이미 이 방 안에 있는 집기(다른 매장 것 포함) 피하기
      for s in d['retail20']:
        for fx in s['fixtures']:
          r=fxrect(fx)
          if r.intersects(P):taken.append(r)
      had=len(taken)
      if '휴게' in z[1]:
        spots=place_wall(P,1.4,.75,avoid,taken,maxn=3,clear=1.2)
        for k,(x,y,a) in enumerate(spots):
          n+=1;back['fixtures'].append([f'B{n:02d}','벽쪽2인석' if k else '손씻는대·정수기',x,y,a,1.4 if k else .9,.75 if k else .55,.75 if k else 1.2,'',0,'휴게',''])
        if spots:S['휴게채움']+=1
        continue
      W=2.4 if P.area>12 else 1.8
      spots=place_wall(P,W,.6,avoid,taken,maxn=6 if '뒷방' not in z[1] else 2,clear=1.25)
      if not spots and W>1.2:spots=place_wall(P,1.2,.5,avoid,taken,maxn=4,clear=1.1);W=1.2
      for k,(x,y,a) in enumerate(spots):
        n+=1;back['fixtures'].append([f'B{n:02d}','창고칸',x,y,a,W,.6 if W>1.2 else .5,2.4,'상자',20,'창고',''])
      if '뒷방' in z[1]:
        t2=place_wall(P,1.4,.75,avoid,taken,maxn=1,clear=1.2)
        for x,y,a in t2:n+=1;back['fixtures'].append([f'B{n:02d}','벽쪽2인석',x,y,a,1.4,.75,.75,'',0,'휴게',''])
        if spots or t2:S['뒷방채움']+=1
      else:
        if had==0 and spots:S['빈창고채움']+=1
        S['창고랙추가']+=len(spots)
      if i in moved:S['창고랙옮김확인']=S.get('창고랙옮김확인',0)+1
  if back['fixtures']:d['retail20'].append(back)
  # 2. 마네킹 받침: 무리 전체가 손님 오는 쪽(매장 문 바깥 = 복도) 정면
  for s in d['retail20']:
    if s.get('back20'):continue
    P=None
    for z in byid.get(s['id'],[]):
      q=zpoly(z);P=q if P is None else P.union(q)
    da=s['door'][4]
    others=[fxrect(fx) for fx in s['fixtures'] if not('받침' in fx[1] and fx[8]=='마네킹')]
    for fx in s['fixtures']:
      if '받침' in fx[1] and fx[8]=='마네킹':
        if abs(atan2(sin(fx[4]-da),cos(fx[4]-da)))<1e-3:continue
        ok=None
        for W in (fx[5],max(.9,fx[5]-.6)):
          for a in (da,):
            r=rect(fx[2],fx[3],a,W,fx[6])
            if P is not None and P.buffer(-.02).contains(r) and not any(r.intersects(o) for o in others):ok=(a,W);break
          if ok:break
        if ok:
          fx[4]=round(ok[0],4)
          if ok[1]!=fx[5]:fx[9]=max(1,min(fx[9],int(ok[1]/.55)));fx[5]=round(ok[1],3)
          S['마네킹받침돌림']+=1
        else:S['마네킹받침못돌림']+=1;log.append((f,s['id'],s['name'],fx[0]))
  txt=json.dumps(d,ensure_ascii=False,separators=(',',':'))
  open(fn,'w',encoding='utf-8').write(txt)
  pk=f'{A}/packs/floor-{f}F.js';old=open(pk,encoding='utf-8').read();head=old[:old.index('=')+1]
  open(pk,'w',encoding='utf-8').write(head+txt+';\n')
for f,v in stat.items():print(f,v)
print('못 돌린 받침',log)
