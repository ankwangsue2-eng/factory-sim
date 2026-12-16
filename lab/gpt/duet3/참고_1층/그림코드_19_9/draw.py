import sys
exec(open('/tmp/draw/base.py').read())
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP, Arc, Circle, Rectangle, FancyArrow
from matplotlib.lines import Line2D
from matplotlib.patches import Patch
plt.rcParams['font.family']='Noto Sans CJK JP'; plt.rcParams['hatch.linewidth']=.4
OUT='/home/claude/review/지시서_19_9/'
def polys(g):
  for q in getattr(g,'geoms',[g]):
    if q.geom_type=='Polygon' and not q.is_empty: yield q
    elif q.geom_type in('MultiPolygon','GeometryCollection'): yield from polys(q)
def lines(g):
  for q in getattr(g,'geoms',[g]):
    if q.geom_type=='LineString': yield q
    elif q.geom_type in('MultiLineString','GeometryCollection'): yield from lines(q)
BLD=unary_union([outer]+[v['g'] for v in SP.values()]+list(CORES.values())+list(ESC.values())+[Cc]).buffer(.6,join_style=2).buffer(-.6,join_style=2)
BLD=Polygon(max(polys(BLD),key=lambda q:q.area).exterior)

# ---------- (19.9) 매장 벽 펴기: 곡벽은 바깥 곡벽만, 나머지 꺾임·홈은 곧게 ----------
_CORE_U=unary_union(list(CORES.values())+list(ESC.values())+[Cc,FH])
_OUTB=BLD.exterior
def _rect_fix(g,key):
  if key=='B3': g=box(264,-44.6,277,-31).difference(unary_union(list(CORES.values())))
  if key=='B4': g=box(323,-44.6,336,-31).difference(unary_union(list(CORES.values())))
  # 바깥 곡벽에 닿은 부분은 그대로, 안쪽 꺾임(곡선)은 곧게
  keep=g.intersection(_OUTB.buffer(1.5))
  simp=g.simplify(0.8,preserve_topology=True)
  ng=unary_union([simp,keep]).intersection(BLD).buffer(.02,join_style=2).buffer(-.02,join_style=2)
  return max(polys(ng),key=lambda q:q.area)
_SHOPKEYS=['B3','B4','B5','B6','B7','B8','B9','B10','B11','B12','B15','B16']
_old=unary_union([SP[k]['g'] for k in _SHOPKEYS])
for k in _SHOPKEYS: SP[k]['g']=_rect_fix(SP[k]['g'],k)
for i,k in enumerate(_SHOPKEYS):
  others=unary_union([SP[o]['g'] for o in _SHOPKEYS if o!=k]+[_CORE_U])
  SP[k]['g']=max(polys(SP[k]['g'].difference(others)),key=lambda q:q.area)
_new=unary_union([SP[k]['g'] for k in _SHOPKEYS])
R['Y']=unary_union([R['Y'],_old.difference(_new)]).difference(unary_union([_new,_CORE_U]))
R['Y']=max(polys(R['Y'].buffer(.02,join_style=2).buffer(-.02,join_style=2)),key=lambda q:q.area)
SP['B2']['g']=R['Y']
# ---------- 바닥 재질 (색·무늬) ----------
FLOOR={'cor':('#EFEAE2','',  '흰 대리석 #ECE8E1, 1.2 m 줄눈'),
 'hall':('#E8E3DA','',      '밝은 대리석 M3 #E8E3DA'),
 'lux':('#E8DCC8','....',   '명품: 브랜드 대리석 + 금속 줄눈'),
 'cos':('#EADFD8','++',     '화장품: 밝은 타일 0.6 m'),
 'pop':('#E3DDD1','//',     '팝업: 밝은 대리석 + 바닥 테 띠'),
 'svc':('#E3DDD1','',       '고객센터: #E3DDD1'),
 'car':('#2A2B2E','xx',     '쇼룸: 짙은 무광 석재 #2A2B2E'),
 'lounge':('#3A3B3F','\\\\','쇼룸 라운지: 짙은 석재 + 카펫'),
 'evh':('#D8D2C8','--',     'EV 홀: M3 0.6×1.2 m + M4 띠'),
 'wc':('#CFC8BC','||',      '화장실: 그리지 돌 M2 #CFC8BC'),
 'back':('#9FA19E','',      '뒤 공간: 회색 에폭시 #9FA19E'),
 'clob':('#3B3C40','oo',    '영화관 길: 진회색 테라조 #3B3C40'),
 'cpath':('#46474C','oo',   ''),
 'chall':('#D9C9EC','',     '관 안: a19 그대로'),
 'cshop':('#46474C','oo',   ''),
 'cwc':('#CFC8BC','||',''),'cback':('#9FA19E','',''),
 'alley':('#E6F2E6','',     '피난 골목: a19 그대로')}
SHOPCOL={'VALDREN':'#E8DCC8','ORLAVIN':'#EFE9DE','HALVIQUE':'#D8D6D2','paleyne':'#EADFD8','ONYVÈRE':'#D8D2CA','FERNOLÉ':'#DDE1D4','QUIVELLE':'#D8D2CA','TALVÉO':'#DDE1D4'}
# ---------- 문 ----------
DOORS=[]   # (x,z, 폭, 방향각(문 선 방향, 도), 종류, 이름)  종류: swing 여닫이 / slide 자동·미닫이 / open 트인 입구 / ev / glass 쇼윈도
def seg_door(seg,width,kind,name):
  (x1,z1),(x2,z2)=seg.coords[0],seg.coords[-1]; m=seg.interpolate(.5,normalized=True)
  a=math.degrees(math.atan2(z2-z1,x2-x1)); DOORS.append((m.x,m.y,min(width,seg.length),a,kind,name))
OPEN=[]    # 트인 입구 선분
for (k,n),(ok,how,seg) in ACC.items():
  if not ok or seg is None or seg.geom_type!='LineString': continue
  n=str(n)
  if k in('S',) or k=='CU' or k=='pop': continue
  if k=='hall' or 'EV 홀' in n: OPEN.append(seg); continue
  if '고객 EV' in n or '화물 EV' in n or '비상용 EV' in n: seg_door(seg,1.1 if '고객' in n else 1.6,'ev',n); continue
  if '화장실' in n or '장애인 WC' in n: seg_door(seg,1.8 if '장애인' not in n else 1.04,'open' if '장애인' not in n else 'slide',n); continue
  if '계단' in n or '부속' in n or '승강장' in n or '피난' in n: seg_door(seg,1.2,'swing',n); continue
  if 'DS' in n: seg_door(seg,.9,'swing','점검문'); continue
  seg_door(seg,.9,'swing',n)
LOWWALL=[]   # 매장 옆면: 보조 입구 2.4 m 빼고 낮은 벽(1.2 m 이하 진열)
def _straight(e):
  out=[]
  for l in lines(e):
    cs=list(l.coords)
    for a_,b_ in zip(cs,cs[1:]):
      s_=LineString([a_,b_])
      if out and abs(math.atan2(b_[1]-a_[1],b_[0]-a_[0])-math.atan2(out[-1].coords[-1][1]-out[-1].coords[0][1],out[-1].coords[-1][0]-out[-1].coords[0][0]))<.05 and out[-1].coords[-1]==a_:
        out[-1]=LineString([out[-1].coords[0],b_])
      else: out.append(s_)
  return [s_ for s_ in out if s_.length>.5]
for k in ('B3','B4','B5','B6','B7','B8','B9','B10','B11','B12','B15','B16','B14'):
  g=SP[k]['g']; e=g.boundary.intersection(unary_union([R['Y'],R['X']['손님 EV 홀(서)'],R['X']['손님 EV 홀(동)']]).buffer(.12))
  segs=_straight(e)
  if not segs: continue
  main=max(segs,key=lambda q:q.length)
  for l in segs:
    if l is main or k in('B11','B12','B14','B15','B16') or l.length<4.0: OPEN.append(l); continue
    m=l.interpolate(.5,normalized=True); L=l.length
    t0,t1=(L-2.4)/2/L,(L+2.4)/2/L
    from shapely.ops import substring
    OPEN.append(substring(l,t0,t1,normalized=True))
    LOWWALL.append(substring(l,0,t0,normalized=True)); LOWWALL.append(substring(l,t1,1,normalized=True))
# 바깥 문
EXT=[(295.05,16.7,3.0,90,'slide','정문 자동문(서)'),(304.95,16.7,3.0,90,'slide','정문 자동문(동)'),
     (270.52,14.64,3.0,-40,'slide','측문 12'),(329.48,14.64,3.0,40,'slide','측문 13'),
     (266.29,-51.84,2.4,-80,'swing','직원 철문'),(333.69,-51.87,2.4,80,'swing','하역 철문'),
     (300,-60.0,5.0,0,'slide','차 반입문'),(300,30.0,4.0,0,'slide','정문 회전문(a19)')]
DOORS+=EXT
# 영화관 문 (27차 A)
for n,x,z,w,o,t in [('H1-IN',306,2.1,1.8,'v','in'),('H1-OUT',282.5,-6.7,1.8,'v','out'),('D10',300,-38,1.8,'v','in'),('H2-OUT',282.5,-31.8,1.8,'v','out'),
  ('D9a',282.5,2.5,1.8,'v','ex'),('D9b',282.5,-15.5,1.8,'v','ex'),('D11a',282.5,-26,1.5,'v','ex'),('D12',282.5,-19.45,2,'v','ex'),
  ('D14',320,-24,3,'v','ex'),('D15',281.25,-44,2,'h','ex'),('D18',290,-20.5,1,'h','st'),('WC-4',304.8,-20.5,.9,'h','st'),('WC여',312.8,-30.5,1.2,'h','open'),('WC남',317.6,-30.5,1.2,'h','open'),
  ('직원실',310.35,-18,.9,'v','st'),('창고',312.7,-12.5,1.2,'h','st'),('WC2남',315,-2.9,1.8,'v','open'),('WC2여',315,2.9,1.8,'v','open'),
  ('화물EV',307.6,-38.5,1.4,'v','ev'),('코어EV',307.6,-35.2,1.1,'v','ev'),('계단',307.6,-31.5,1.8,'v','st'),('EV-C1',285.6,7.6,1.1,'v','ev'),('EV-C2',314.4,7.6,1.1,'v','ev')]:
  kind={'in':'swing','out':'swing','ex':'swing','st':'swing','open':'open','ev':'ev'}[t]
  DOORS.append((x,z,w,90 if o=='v' else 0,kind,n))
CINOPEN=[LineString([(285.6,arcz(285.6)),(287.4,arcz(287.4))]),LineString([(312.6,arcz(312.6)),(314.4,arcz(314.4))]),LineString([(295.05,13.6),(304.95,13.6)]),
         LineString([(306,5),(310.35,5)]),LineString([(310.35,5),(315,5)])]
# ---------- 유리 ----------
GLASS=[]
hb=R['hall'].boundary.intersection(outer.boundary.buffer(.15))
for l in lines(hb): GLASS.append(('쇼룸 큰 유리창',l))
for x in (289.3,310.7): GLASS.append(('EV 홀 유리벽',LineString([(x,-58.7),(x,-47.6)])))
for x,z0,z1 in ((272,-28,-14.3),(328,-28,-14.3)): GLASS.append(('쇼윈도 15 m',LineString([(x,z0),(x,z1)])))
SHOPWIN=[(336,-37.8),(336,-24.1),(336,-12.9),(335.8,-2.2),(324.2,20.6),(312.1,27.9),(285.5,27.0),(276.5,21.3),(267.8,10.2),(264,-12.9),(264,-35.1),(264,-19.5),(336,-19.5),(283.33,25.89),(316.67,25.89)]
# ---------- 매장 집기 만들기 ----------
FIX=[]  # (모양, 종류, 이름)
COUNT={}
def front_of(g):
  e=g.boundary.intersection(unary_union([R['Y'],R['X']['손님 EV 홀(서)'],R['X']['손님 EV 홀(동)']]).buffer(.12)); L=[l for l in lines(e) if l.length>1]
  if not L: return None
  # 곧은 토막 중 가장 긴 것
  best=None
  for l in L:
    cs=list(l.coords)
    for a,b in zip(cs,cs[1:]):
      s=LineString([a,b])
      if best is None or s.length>best.length: best=s
  return best
def inward(g,seg,d):
  (x1,z1),(x2,z2)=seg.coords; m=seg.interpolate(.5,normalized=True); L=seg.length
  nx,nz=-(z2-z1)/L,(x2-x1)/L
  if not g.contains(Point(m.x+nx*.5,m.y+nz*.5)): nx,nz=-nx,-nz
  return nx,nz
def rect(cx,cz,w,d,a): return affinity.rotate(box(cx-w/2,cz-d/2,cx+w/2,cz+d/2),a,origin=(cx,cz))
FRONT={}
# ---------- (19.9) 바깥 쇼윈도 = 바깥벽 안쪽 1.2 m 닫힌 상자 ----------
WINBOX=[]; WIN_DROP=[]
_ring=BLD.exterior
_pts=[]
for (wx,wz) in SHOPWIN+[(600-x,z) for x,z in SHOPWIN]:
  if all(math.hypot(wx-a,wz-b)>1.0 for a,b in _pts): _pts.append((wx,wz))
for i,(wx,wz) in enumerate(_pts):
  sp_=_ring.project(Point(wx,wz)); L_=_ring.length
  a=_ring.interpolate((sp_-3.0)%L_); b=_ring.interpolate((sp_+3.0)%L_)
  dx,dz=b.x-a.x,b.y-a.y; n=math.hypot(dx,dz); nx,nz=-dz/n,dx/n
  m=_ring.interpolate(sp_)
  if not BLD.contains(Point(m.x+nx*.6,m.y+nz*.6)): nx,nz=-nx,-nz
  # 바깥벽 두께 0.2 m 안쪽부터 1.2 m
  o=.2
  boxp=Polygon([(a.x+nx*o,a.y+nz*o),(b.x+nx*o,b.y+nz*o),(b.x+nx*(o+1.2),b.y+nz*(o+1.2)),(a.x+nx*(o+1.2),a.y+nz*(o+1.2))])
  host=[k for k in ('B3','B4','B5','B6','B7','B8','B9','B10') if SP[k]['g'].intersection(boxp).area>=.9*boxp.area and SP[{'B3':'B4','B4':'B3','B5':'B6','B6':'B5','B7':'B8','B8':'B7','B9':'B10','B10':'B9'}[k]]['g'].intersection(Polygon([(600-x,z) for x,z in boxp.exterior.coords])).area>=.9*boxp.area]
  if host: WINBOX.append((boxp,host[0],f'W{i+1}',LineString([(a.x,a.y),(b.x,b.y)])))
  else: WIN_DROP.append((f'W{i+1}',(wx,wz)))
WINU=unary_union([w[0] for w in WINBOX]) if WINBOX else Point(0,0).buffer(.01)
# ---------- 매장 집기 (19.9: a19 집기 크기, 꽉 차게) ----------
# a19 크기 (checks/snapshot1971.json.gz): show-wall 3.3x0.448 · leather 2.058x1.424 · low-island 1.05x0.6 · mannequin 2.16x1.518 · tech(섬) 1.19x0.65 · wallBook 0.9x0.35 · checkout 2.058x1.424
SPEC={'lux':dict(wall=(1.2,.5),isl=[((2.06,1.42),'테이블'),((1.05,.6),'낮은 받침')],mq=(2.16,1.52)),
      'cos':dict(wall=(.9,.45),isl=[((1.8,.9),'테스터 섬'),((1.19,.65),'섬 진열대')],mq=None),
      'pop':dict(wall=(.9,.45),isl=[((1.2,.8),'낮은 탁자'),((1.05,.6),'낮은 받침')],mq=None)}
DENS=0.341   # 기준: 9F IT 2 · 10F 반려동물 2 (a19 상위 3곳 중 가장 낮은 값)
def wall_modules(g,ex,L,dpt):
  out=[]
  ring=g.exterior; T=ring.length; t=0
  while t<T-.05:
    p1=ring.interpolate(t); p2=ring.interpolate(min(t+L,T))
    dx,dz=p2.x-p1.x,p2.y-p1.y; n=math.hypot(dx,dz)
    if n<L*.8: t+=.15; continue
    nx,nz=-dz/n,dx/n
    if not g.contains(Point((p1.x+p2.x)/2+nx*.3,(p1.y+p2.y)/2+nz*.3)): nx,nz=-nx,-nz
    o=.12
    q=Polygon([(p1.x+nx*o,p1.y+nz*o),(p2.x+nx*o,p2.y+nz*o),(p2.x+nx*(o+dpt),p2.y+nz*(o+dpt)),(p1.x+nx*(o+dpt),p1.y+nz*(o+dpt))])
    if q.is_valid and g.buffer(.02).contains(q) and not q.intersects(ex) and all(q.distance(o_)>.02 for o_ in out[-3:]):
      out.append(q); t+=L+.05
    else: t+=.15
  return out
def shop_fit(key):
  sp=SP[key]; g=sp['g']; kind=sp['kind']; seg=front_of(g)
  if seg is None: return
  seg=max([l for l in OPEN if l.distance(g)<.2 and g.boundary.buffer(.15).contains(l)] or [seg],key=lambda q:q.length); FRONT[key]=seg
  nx,nz=inward(g,seg,1); (x1,z1),(x2,z2)=seg.coords[0],seg.coords[-1]; a=math.degrees(math.atan2(z2-z1,x2-x1))
  spec=SPEC[kind]; cnt=collections.Counter()
  openf=unary_union([l.buffer(.6) for l in OPEN if l.distance(g)<.2]+[seg.buffer(.6)])
  doors=unary_union([Point(d[0],d[1]).buffer(1.0) for d in DOORS if g.buffer(.3).contains(Point(d[0],d[1]))]) if any(g.buffer(.3).contains(Point(d[0],d[1])) for d in DOORS) else Point(0,0).buffer(.01)
  stock=unary_union([f[0] for f in FIX if f[1]=='store' and f[0].intersects(g)]) if any(f[1]=='store' and f[0].intersects(g) for f in FIX) else Point(0,0).buffer(.01)
  # 계산대: 앞면에서 2.0 m 안, 복도에서 보이게
  t=.25 if key not in('B4','B6','B8','B10','B16') else .75
  p=seg.interpolate(t,normalized=True); w=1.5 if kind=='cos' and g.area<120 else 2.0
  cx,cz=p.x+nx*2.0,p.y+nz*2.0; cr=rect(cx,cz,w,.7,a)
  for _ in range(10):
    if g.buffer(-.3).contains(cr): break
    mm=seg.interpolate(.5,normalized=True); cx+=(mm.x-p.x)*.15; cz+=(mm.y-p.y)*.15; cr=rect(cx,cz,w,.7,a)
  sx,sz,ca=nx,nz,a
  if key=='B3':   # 광수 12/16: 옛 창고 자리 = 매장, 계산대는 안쪽 구석(북서)으로
    cx,cz,ca,sx,sz=266.3,-42.3,0,0,-1; cr=rect(cx,cz,w,.7,ca)
  FIX.append((cr,'counter','계산대')); cnt['계산대']+=1
  FIX.append((Point(cx+sx*.8,cz+sz*.8).buffer(.25),'staff','직원')); cnt['직원']+=1
  FIX.append((Point(cx+sx*.8+.45*math.cos(math.radians(ca)),cz+sz*.8+.45*math.sin(math.radians(ca))).buffer(.18),'chair','직원 의자')); cnt['직원 의자']+=1
  FIX.append((rect(cx+sx*1.0,cz+sz*1.0,w+.4,1.2,ca),'staffzone','직원 자리 1.2 m'))
  block=rect(cx+sx*.5,cz+sz*.5,w+2.4,3.2,ca)
  # 벽 진열장: 벽 따라 빈틈없이 (앞면·문·쇼윈도·창고·계산대 빼고)
  ex=unary_union([openf,doors,WINU.buffer(.05),stock.buffer(.05),block])
  wl,wd=spec['wall']; mods=wall_modules(g,ex,wl,wd)
  for q in mods: FIX.append((q,'wallcase','벽 진열장'))
  cnt['벽 진열장']=len(mods)
  # 마네킹 무대 (명품): 앞면 안쪽 1.4 m, 복도를 봄
  placed=[]
  if spec['mq']:
    for tt in (.4,.62):
      pp=seg.interpolate(tt,normalized=True); q=rect(pp.x+nx*1.6,pp.y+nz*1.6,spec['mq'][0],spec['mq'][1],a)
      if g.buffer(-.2).contains(q) and not q.intersects(block):
        placed.append(q); FIX.append((q,'mannequin','마네킹 무대 (3체, 복도를 봄)')); cnt['마네킹']+=3
  # 포스터·빛상자: 앞면에서 가장 먼 벽 진열장 1개를 빛상자로
  if mods:
    far=max(mods,key=lambda q:q.distance(seg)); FIX.append((far.centroid.buffer(.32),'poster','포스터 빛상자' if kind=='lux' else '제품 사진 빛상자' if kind=='cos' else '광고판')); cnt['빛상자']+=1
  # 섬 진열대: 벽장에서 1.5 m, 서로 1.2 m, 앞면에서 1.8 m (손님 들어오는 길)
  wallu=unary_union(mods) if mods else Point(0,0).buffer(.01)
  inner=g.buffer(-.15).difference(wallu.buffer(1.2)).difference(seg.buffer(1.8)).difference(block).difference(WINU.buffer(1.2)).difference(stock.buffer(1.2)).difference(doors)
  # 섬 진열: a19 밀집 매장(9F IT 2·10F 서점)처럼 단위 집기를 붙여 줄로 세움, 줄 사이 1.5 m, 5칸마다 가로 통로 1.2 m
  (fw,fd),nm=spec['isl'][0]
  if kind=='cos': uL,uD,rows2,nm=1.19,.65,True,'섬 진열대(양면 1칸)'
  elif kind=='lux': uL,uD,rows2,nm=2.06,1.42,False,'진열 테이블'
  else: uL,uD,rows2,nm=1.2,.8,False,'낮은 탁자'
  D=uD*2 if rows2 else uD
  A=1.2
  fu=((x2-x1)/seg.length,(z2-z1)/seg.length)
  def pack(P_,ux,uz,v0,u0):
    px,pz=-uz,ux; mx,mz=P_.centroid.x,P_.centroid.y
    W=lambda u,v:(mx+ux*u+px*v, mz+uz*u+pz*v)
    us=[(x-mx)*ux+(y-mz)*uz for x,y in P_.exterior.coords]; vs=[(x-mx)*px+(y-mz)*pz for x,y in P_.exterior.coords]
    out=[]; v=min(vs)+v0; PB=P_.buffer(.01)
    while v+D<=max(vs)+.01:
      halves=(0,1) if rows2 else (0,)
      u=min(us)+u0; k=0
      while u+uL<=max(us)+.01:
        qs=[Polygon([W(u,v+h*uD),W(u+uL,v+h*uD),W(u+uL,v+h*uD+uD),W(u,v+h*uD+uD)]) for h in halves]
        if all(PB.contains(q) for q in qs):
          out+=qs; k+=1; u+=uL
          if k%5==0: u+=1.2
        else: u+=.2
      v+=D+A
    return out
  for P_ in sorted(polys(inner),key=lambda q:-q.area):
    if P_.area<2: continue
    rr=list(P_.minimum_rotated_rectangle.exterior.coords)
    dirs=[fu]
    for i_ in (0,1):
      e=(rr[i_+1][0]-rr[i_][0],rr[i_+1][1]-rr[i_][1]); n_=math.hypot(*e)
      if n_>0: dirs.append((e[0]/n_,e[1]/n_))
    best=[]
    for (ux,uz) in dirs:
      for v0 in (0,.35,.7):
        for u0 in (0,.5):
          r_=pack(P_,ux,uz,v0,u0)
          if len(r_)>len(best): best=r_
    for q in best: placed.append(q); FIX.append((q,'island',nm)); cnt[nm]+=1
  # 2차: 남은 자리에 한쪽 면 진열대 (a19 low-island 1.05x0.6)
  rest=inner.difference(unary_union(placed).buffer(1.2)) if placed else inner
  rows2_,D_,uL_,uD_=rows2,D,uL,uD
  rows2,D,uL,uD=False,.6,1.05,.6
  for P_ in sorted(polys(rest),key=lambda q:-q.area):
    if P_.area<1: continue
    rr=list(P_.minimum_rotated_rectangle.exterior.coords); dirs=[fu]
    for i_ in (0,1):
      e=(rr[i_+1][0]-rr[i_][0],rr[i_+1][1]-rr[i_][1]); n_=math.hypot(*e)
      if n_>0: dirs.append((e[0]/n_,e[1]/n_))
    best=[]
    for (ux,uz) in dirs:
      for v0 in (0,.3):
        for u0 in (0,.5):
          r_=pack(P_,ux,uz,v0,u0)
          if len(r_)>len(best): best=r_
    for q in best: placed.append(q); FIX.append((q,'island','낮은 받침(한쪽)')); cnt['낮은 받침(한쪽)']+=1
  rows2,D,uL,uD=rows2_,D_,uL_,uD_
  COUNT[key]=dict(cnt)
  units=sum(v for k_,v in cnt.items() if k_ not in('직원','직원 의자'))
  occ=sum(f[0].area for f in FIX if f[1] in('wallcase','island','mannequin','counter') and f[0].intersects(g))/g.area
  NEED[key]=(round(g.area,1),math.ceil(g.area*DENS),units,round(occ,2))
  COUNT[key]['낮은 벽 진열(옆면)']=sum(1 for q in mods if any(q.distance(l)<.3 for l in LOWWALL))
NEED={}
import collections
PAIR={'B3':'B4','B5':'B6','B7':'B8','B9':'B10','B15':'B16'}
for k in ('B3','B5','B7','B9','B12','B15'):
  n0=len(FIX); shop_fit(k)
  if k in PAIR:
    e=PAIR[k]; FRONT[e]=M(FRONT[k])
    for f in FIX[n0:]: FIX.append((M(f[0]),f[1],f[2]))
    COUNT[e]=dict(COUNT[k]); NEED[e]=(round(SP[e]['g'].area,1),math.ceil(SP[e]['g'].area*DENS),NEED[k][2],NEED[k][3])
# 고객센터
FIX+=[(box(281.0,14.3,283.6,15.0),'counter','안내 데스크'),(Point(282.3,13.6).buffer(.25),'staff','직원'),(Point(282.9,13.6).buffer(.18),'chair','직원 의자'),
      (box(279.9,16.0,282.6,19.7),'room','수유실(문 1.0 m)'),(box(282.9,16.2,284.3,19.6),'wallcase','유모차·휠체어 칸')]
COUNT['B11']=dict(안내데스크=1,직원=1,직원의자=1,수유실=1,유모차칸=1)
# ---------- 쇼룸 ----------
CARF=[]
for (m,col,hexc,x,z,a,L,W,base) in CARS:
  f=rect(x,z,L,W,a); CARF.append((f,hexc,m,col,a,x,z,L))
  if base=='회전 받침대': FIX.append((Point(x,z).buffer(3.0),'turntable','회전 받침대 Ø6.0'))
  else: FIX.append((rect(x,z,L+.8,W+.8,a),'plinth','빛 받침대'))
FIX+=[(box(289.3,-57.6,289.75,-49.6),'swatch','색상·가죽 견본 벽 8 m'),
      (box(310.25,-57.6,310.7,-53.0),'goods','굿즈·모형 진열장 4.6 m'),
      (box(310.25,-52.2,310.7,-49.6),'goods','굿즈·모형 진열장 2.6 m')]
# 쇼룸 라운지 B14 (확인 필요)
FIX+=[(box(293.0,-43.4,296.4,-42.7),'counter','직원 데스크'),(Point(294.7,-43.75).buffer(.25),'staff','직원'),(Point(295.4,-43.75).buffer(.18),'chair','직원 의자')]
for cx in (299.6,304.2):
  FIX.append((Point(cx,-42.0).buffer(.5),'table','상담 탁자 Ø1.0'))
  for dx,dz in ((-.95,0),(.95,0),(0,-.95),(0,.95)): FIX.append((Point(cx+dx,-42.0+dz).buffer(.28),'seat','의자'))
FIX.append((box(292.1,-41.6,292.5,-40.1),'swatch','견본판'))
FIX.append((box(306.6,-43.6,307.9,-40.4),'goods','계약 서류장'))
COUNT['B13']=dict(차=5,회전받침대=1,빛받침대=4,견본벽_m=8,굿즈진열장_m=7.2)
COUNT['B14']=dict(직원데스크=1,직원=1,직원의자=1,상담탁자=2,의자=8,견본판=1,서류장=1)
# ---------- 영화관 집기 (27차 A + 광수) ----------
KI=[]
for i in range(6):
  x=305.9+i*1.15; z=arcz(x); ang=math.degrees(math.atan2(-(10*((x-300)/400))/math.sqrt(max(1e-6,1-((x-300)/20)**2)),1))
  k_=rect(x,z-.5,.8,.5,ang); KI.append(k_); FIX.append((k_,'kiosk','키오스크'))
  FIX.append((rect(x,z-1.5,.8,1.5,ang),'queue','줄 1.5 m'))
FIX+=[(box(305.1,8.4,308.7,9.6),'bench','대기 의자 섬 12석'),(box(309.75,4.1,310.35,4.7),'counter','검표대'),(box(309.45,5.0,310.35,7.4),'queue','검표 줄'),
      (box(314.1,-12.3,315,-5.2),'queue','매점 줄'),(box(315,-12.3,315.7,-5.2),'counter','매점 카운터'),(box(316.1,-12.3,317.0,-5.2),'staffzone','직원 1.3 m'),
      (box(317.0,-12.3,317.7,-5.2),'wallcase','기계대·굿즈장'),
      (unary_union([box(313.1,-5.1,315,-5.0),box(313.1,-5.1,313.2,5.0)]),'partition','역ㄱ자 칸막이 2.4 m'),
      (box(294,4.9,306,5.0),'media','미디어 월 12×8.4 m')]
for i,z in enumerate((-3.6,-1.2,1.2,3.6)): FIX+=[(Point(312.4,z).buffer(.25),'table','탁자'),(box(312.65,z-.55,313.1,z+.55),'bench','긴 의자')]
for i,z in enumerate((-11.4,-9.4,-7.4)): FIX+=[(Point(311.05,z).buffer(.25),'table','탁자'),(box(310.35,z-.55,310.8,z+.55),'bench','긴 의자')]
COUNT['C1']=dict(키오스크=6,대기의자=12,검표대=1,미디어월=1); COUNT['C4']=dict(탁자=7,좌석=14,칸막이=1); COUNT['C8']=dict(카운터=1,직원=2,기계대=1)
# ---------- 소방 ----------
NOSPR=unary_union(list(CORES.values())+list(ESC.values())+[SP['C6']['g'],SP['C7']['g']])
SPACE=unary_union([v['g'] for v in SP.values()]).difference(NOSPR)
SPR=[];DET=[]
i=0
for ia in range(24):
  for ib in range(30):
    X=265.45+3.08*ia; Z=-58.55+3.08*ib; a=ia; b=ib
    p=Point(X,Z)
    if SPACE.contains(p): SPR.append(p)
    if SPACE.contains(Point(X+1.54,Z+1.54)) and (a%2==0 and b%2==0): DET.append(Point(X+1.54,Z+1.54))
# 소화기 (보행 20 m 안), 소화전 (25 m 안) — 복도 벽에 붙임
EXT_W=[(268.1,-44.0),(268.1,-30.5),(268.1,-17.5),(268.1,-4.0),(279.4,8.0),(284.4,16.0),(288.0,-47.75),(279.0,-47.75),(296.0,-47.75),(282.3,-12.0),(282.4,-36.0),(286.0,-39.85),(272.0,-47.75),(275.5,12.5)]
EXT_W+= [(600-x,z) for x,z in EXT_W]
HYD=[(268.1,-30.5),(268.1,-4.0),(284.4,16.0),(288.0,-47.75),(282.3,-12.0)]; HYD+=[(600-x,z) for x,z in HYD]
CIN_EXT=[(281.25,-38),(281.25,-10),(306.2,-25),(311,-21),(311,-8),(283,12.5),(317,12),(300.5,-39.7)]
EMG=[]
for l in [LineString([(270,-46),(330,-46)]),LineString([(270,-46),(270,12)]),LineString([(330,-46),(330,12)]),LineString([(270,12),(285,17)]),LineString([(330,12),(315,17)])]:
  n=int(l.length//10)+1
  for k in range(n+1): EMG.append(l.interpolate(k/n,normalized=True))
EXITS=[(d[0],d[1]) for d in DOORS if d[4]=='swing' and ('계단' in d[5] or '부속' in d[5] or '피난' in d[5] or '승강장' in d[5] or d[5] in('H1-OUT','H2-OUT','D9a','D9b','D11a','D12','D14','D15','직원 철문','하역 철문'))]+[(d[0],d[1]) for d in EXT if d[4]=='slide']
SHUT=[]
for k in ('ESC-W','ESC-E'):
  g=ESC[k].buffer(1.0,join_style=2); SHUT.append(g.exterior)
SIGNS=[]  # (x,z,글, 종류)
for k,seg in FRONT.items():
  m=seg.interpolate(.5,normalized=True); SIGNS.append((m.x,m.y,SP[k]['name'],'fascia'))
HANG=[(277,-30.0,'매단 간판 (층 안내 + 앞 매장)'),(277,-11.0,'매단 간판'),(323,-30.0,'매단 간판'),(323,-11.0,'매단 간판 (TALVÉO 쪽)'),(286.6,9.1,'매단 간판 (ESC-C 내리는 곳)')]
BOARD=[(287.8,-46.0,'층 안내도 S14'),(312.2,-46.0,'층 안내도 S14'),(300,16.0,'층 안내도 S14'),(286.0,-12.0,'피난 안내도'),(314.0,-12.0,'피난 안내도'),(268.3,-10.0,'피난 안내도'),(331.7,-10.0,'피난 안내도')]
CIN_SIGN=[(306.2,2.1,'"1관 입구"'),(300,-37.6,'"2관 입구"'),(282.7,-6.7,'"출구"'),(282.7,-31.8,'"출구"'),(294,-19.45,'"출구 →" 10 m마다'),(309.9,6.0,'"1관·2관 입장"'),(315.8,-8.7,'"매점·카페"'),(313.4,-5.6,'남·여 그림판'),(300,13.4,'"AN\'S 백화점 →" (양옆 입구 위)')]
