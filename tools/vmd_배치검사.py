# 매장 집기 배치 검사 매크로 (광수 12/19 21:02 "8층 집기 겹치고 비스듬히 엉킴" → 기계로 거름)
# 쓰는 법: python3 tools/vmd_배치검사.py [판=a24] [층...]   예) python3 tools/vmd_배치검사.py a24 2 3 4 5 6 7 8 9 10
#   --그림 <폴더>  층마다 위에서 본 평면 그림(문제 집기 빨강)   --자세히  문제 목록 다 찍기   --json <파일>
# 거르는 것(매장마다, 기준 = docs/dept/전시기준/VMD_기준서.md 1·4·5장):
#   겹침    집기끼리 겹침 > 0.005 ㎡ (0건이어야)
#   밖      집기가 매장 경계 밖으로 나감
#   각도    섬 집기가 매장 문·벽 기준 0°/90°가 아님(곡선 매장은 곡선 중심 동심원 접선/반지름도 됨), 1° 넘게 틀어짐
#   각도종류 곧은 매장 섬 각도 종류(90° 단위로 묶어) 2개 이상
#   통로    집기 사이·섬과 벽 사이 틈이 0.12~1.2 m(사람이 못 지나가는 틈) — 같은 벽에 나란히 붙은 벽장끼리는 뺌
#   벽뜸    벽장(벽에 붙는 집기)이 벽에서 0.1 m 넘게 떨어짐 또는 벽과 안 나란함
#   한계 = 규칙상 이론 최대 덮음(벽장 0.45×벽 길이 + 섬 자리×0.47)이 25 % 미만인 매장(벽채움은 80 %↑일 때만)
#   (목표, X 표시만 — 종료 코드엔 안 넣음) 덮음 25 %↑·벽채움 80 %↑(문 1.5 m·곡선 벽 뺌), 식당가·휴게 칸 뺌. --목표 = 매장마다 찍기
#   (알림만) 덮음 = 집기가 덮은 바닥 %, 벽채움 = 벽 길이 중 벽장이 붙은 % — VMD 기준 덮음 18~45 %·벽 85 %
#   엇갈림  같은 종류·같은 각도 이웃 집기가 줄에서 0.03~0.5 m 어긋남(같은 줄은 반듯하게)
import json,sys,os,math,collections
from shapely.geometry import Polygon,Point,LineString,box as sbox
from shapely.affinity import rotate,translate
from shapely.ops import unary_union,nearest_points
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args=[a for a in sys.argv[1:] if a!='--목표']
def opt(k):
  if k in args:i=args.index(k);v=args[i+1];del args[i:i+2];return v
def flag(k):
  if k in args:args.remove(k);return True
PIC=opt('--그림');JS=opt('--json');DETAIL=flag('--자세히')
VER=args[0] if args and args[0].startswith('a') else 'a24'
FLOORS=[int(a) for a in args if a.isdigit()] or list(range(2,11))
SRC=f'{ROOT}/lab/gpt/{VER}/src/layout20'
WALLK=lambda k:k.startswith('벽') or k in('신발벽','TV벽','책장벽','악기벽','인형벽','벌크브릭벽','냉장고줄','세탁건조탑','창고칸','작은창고칸','탈의실','휠체어탈의실','벽쪽2인석','넓은수유칸','수유칸','기저귀갈이대','손씻는대·정수기','낮은책장')
SKIPK=('도난방지기둥',)  # 문 양옆 기둥 — 통로 검사 뺌(겹침은 봄)
def rect(x,y,a,W,D):return translate(rotate(sbox(-W/2,-D/2,W/2,D/2),a,origin=(0,0),use_radians=True),x,y)
def m90(a):a=a%(math.pi/2);return a
def adiff90(a,b):
  d=abs(m90(a)-m90(b));return min(d,math.pi/2-d)
def fit_circle(pts):
  import numpy as np
  P=np.array(pts);x,y=P[:,0],P[:,1];M=np.c_[2*x,2*y,np.ones(len(x))];b=x*x+y*y
  c=np.linalg.lstsq(M,b,rcond=None)[0];return c[0],c[1],math.sqrt(max(0,c[2]+c[0]**2+c[1]**2))
def shop_geo(P):
  """곧은 변(1.5 m↑) 방향들 + 곡선 원(짧은 변 5개↑ 이어진 줄)"""
  polys=[P] if P.geom_type=='Polygon' else list(P.geoms)
  axes=[];arcs=[]
  for p in polys:
    cs=list(p.exterior.coords);n=len(cs)-1;run=[]
    pa=None
    for i in range(n):
      (x0,y0),(x1,y1)=cs[i],cs[i+1];L=math.hypot(x1-x0,y1-y0)
      if L>=1.5:axes.append((math.atan2(y1-y0,x1-x0),L))
      a=math.atan2(y1-y0,x1-x0);turn=abs(math.atan2(math.sin(a-pa),math.cos(a-pa))) if pa is not None else 0;pa=a
      if 0.05<L<4.5 and (not run or turn<0.35):run.append((x0,y0));run.append((x1,y1))
      else:
        if len(run)>=8:arcs.append(run)
        run=[(x0,y0),(x1,y1)] if 0.05<L<4.5 else []
    if len(run)>=8:arcs.append(run)
  circ=[]
  for r in arcs:
    cx,cy,R=fit_circle(r)
    if 6<R<80:circ.append((cx,cy,R,LineString(r)))
  return axes,circ
def wall_lines(P,others,FREE):
  """매장 경계 중 벽(바깥이 다른 방·코어·건물 밖)인 조각들"""
  polys=[P] if P.geom_type=='Polygon' else list(P.geoms);segs=[]
  for p in polys:
    cs=list(p.exterior.coords)
    for (x0,y0),(x1,y1) in zip(cs,cs[1:]):
      L=math.hypot(x1-x0,y1-y0)
      if L<1e-3:continue
      tx,ty=(x1-x0)/L,(y1-y0)/L;nx,ny=-ty,tx;mx,my=(x0+x1)/2,(y0+y1)/2
      if p.contains(Point(mx+nx*.05,my+ny*.05)):nx,ny=-nx,-ny
      q=Point(mx+nx*.8,my+ny*.8)
      if not FREE.contains(q):segs.append(LineString([(x0,y0),(x1,y1)]))
  return unary_union(segs) if segs else None
def check_floor(f):
  d=json.load(open(f'{SRC}/floor-{f}F.json',encoding='utf-8'))
  zones={}
  for z,i in zip(d['zones'],d['zoneIDs']):zones.setdefault(i,[]).extend(Polygon(p).buffer(0) for p in z[2] if len(p)>=3)
  zp={i:unary_union(v) for i,v in zones.items()}
  cores=unary_union([Polygon(c[3]).buffer(0) for c in d['cores'] if len(c[3])>=3])
  solids=unary_union([Polygon(r).buffer(0) for s in d.get('solids',[]) for r in (s if s and isinstance(s[0][0],list) else [s]) if len(r)>=3]) if d.get('solids') else Polygon()
  allz=unary_union(list(zp.values())+[cores,solids]);free=allz.convex_hull.difference(allz.buffer(.3))
  plate=None;FREE=free
  res=[];shops=[]
  for s in d['retail20']:
    sid=s['id'];base=sid.split('·')[0]
    if s.get('back20') or base not in zp:continue
    P=zp[base];others=unary_union([v for k,v in zp.items() if k!=base]+[cores,solids])
    axes,circ=shop_geo(P);walls=wall_lines(P,others,FREE)
    if walls is not None and any(x['id']!=sid and x['id'].split('·')[0]==base for x in d['retail20']) and s['fixtures']:
      # 같은 칸을 나눠 쓰는 매장은 칸 전체가 아니라 자기 집기 둘레(1.5 m) 안의 벽만(벽채움 측정 버그 고침)
      own=unary_union([rect(g[2],g[3],g[4],g[5],g[6]) for g in s['fixtures']]).convex_hull.buffer(1.5)
      walls=walls.intersection(own)
      if walls.is_empty:walls=None
    dr=s['door'][4];FX=s['fixtures'];J=s.get('joint') or {}
    R=[];prob=[]
    for fx in FX:
      m=J.get(fx[0],0);R.append(rect(fx[2],fx[3],fx[4],max(.05,fx[5]-2*m),max(.05,fx[6]-2*m)))
    def bad(kind,i,j=None,v=None):prob.append((kind,FX[i][0],FX[i][1],FX[j][0] if j is not None else '',v))
    inner=P.buffer(.03)
    isl=[]
    for i,fx in enumerate(FX):
      k=fx[1];a=fx[4];r=R[i]
      if not inner.contains(r):bad('밖',i,v=round(r.difference(P).area,3))
      if WALLK(k):
        if walls is None:bad('벽뜸',i,v='벽없음');continue
        fr=(math.sin(a),-math.cos(a));D=max(.05,fx[6]-2*J.get(fx[0],0))
        bx,by=fx[2]-fr[0]*D/2,fx[3]-fr[1]*D/2;dist=walls.distance(Point(bx,by))
        tol=.12 if s.get('arc24',{}).get(fx[0]) else .1
        if dist>tol:bad('벽뜸',i,v=round(dist,2))
        else:
          # 벽과 나란함: 가장 가까운 벽 조각 방향
          seg=min((g for g in (walls.geoms if hasattr(walls,'geoms') else [walls])),key=lambda g:g.distance(Point(bx,by)))
          (x0,y0),(x1,y1)=list(seg.coords)[0],list(seg.coords)[-1];wa=math.atan2(y1-y0,x1-x0)
          if adiff90(a,wa)>math.radians(3) and not s.get('arc24',{}).get(fx[0]) and seg.length>.6:bad('벽뜸',i,v='기울'+str(round(math.degrees(adiff90(a,wa)),1)))
        continue
      isl.append(i)
      ok=adiff90(a,dr)<=math.radians(1) or any(adiff90(a,ax)<=math.radians(1) for ax,L in axes if L>=3)
      if not ok:
        for cx,cy,Rr,ln in circ:
          if ln.distance(Point(fx[2],fx[3]))<12:
            t=math.atan2(fx[3]-cy,fx[2]-cx)
            if adiff90(a,t)<=math.radians(1.5):ok=True;break
      if not ok:bad('각도',i,v=round(math.degrees(adiff90(a,dr)),1))
    # 곧은 매장 섬 각도 종류
    if not circ:
      cl=[]
      for i in isl:
        a=m90(FX[i][4])
        if not any(adiff90(a,c)<math.radians(1) for c in cl):cl.append(a)
      if len(cl)>1:prob.append(('각도종류','','','',len(cl)))
    # 짝 검사
    n=len(FX)
    for i in range(n):
      for j in range(i+1,n):
        ri,rj=R[i],R[j]
        if ri.distance(rj)>1.25:continue
        ia=ri.intersection(rj).area
        if ia>.005:bad('겹침',i,j,round(ia,3));continue
        g=ri.distance(rj)
        if .12<g<1.2:
          ki,kj=FX[i][1],FX[j][1]
          if ki in SKIPK or kj in SKIPK:continue
          if WALLK(ki) and WALLK(kj):continue  # 벽 따라 이어진 벽장 사이 틈
          if FX[i][1]=='마네킹받침' and FX[j][1]=='마네킹받침':continue
          # 계산대 뒤·옆 벽장 사이 직원 자리 0.75 m↑는 통로 아님(부장 12/19 ②, 손님 쪽 앞은 1.2 m 그대로)
          CN=('계산대','셀프계산대','주문대','수선대','작은계산대','포장계산대')
          if g>=.75 and ((ki in CN and WALLK(kj)) or (kj in CN and WALLK(ki))):
            c_,w_=(i,j) if ki in CN else (j,i);fr_=(math.sin(FX[c_][4]),-math.cos(FX[c_][4]))
            if (FX[w_][2]-FX[c_][2])*fr_[0]+(FX[w_][3]-FX[c_][3])*fr_[1]<FX[c_][6]/2:continue  # 뒤·옆(직원 쪽) 벽장
          a_,b_=nearest_points(ri,rj);seg=LineString([a_,b_])
          if any(k not in(i,j) and R[k].intersects(seg) for k in range(n)):continue  # 사이에 다른 집기(같은 묶음) — 통로 아님
          bad('통로',i,j,round(g,2))
        # 엇갈림
        if FX[i][1]==FX[j][1] and not WALLK(FX[i][1]) and adiff90(FX[i][4],FX[j][4])<math.radians(1):
          a=FX[i][4];dx,dy=FX[j][2]-FX[i][2],FX[j][3]-FX[i][3]
          u=dx*math.cos(a)+dy*math.sin(a);v=-dx*math.sin(a)+dy*math.cos(a)
          for U,V,S in ((u,v,FX[i][5]),(v,u,FX[i][6])):
            if abs(U)<S+1.6 and .03<abs(V)<.5:bad('엇갈림',i,j,round(abs(V),2));break
    # 같은 칸을 나눠 쓰는 매장(·안)끼리 겹침·좁은 틈
    for s2 in d['retail20']:
      if s2 is s or s2['id'].split('·')[0]!=base or s2['id']<sid:continue
      for g in s2['fixtures']:
        rg=rect(g[2],g[3],g[4],g[5],g[6])
        for i in range(n):
          if R[i].distance(rg)>1.25:continue
          ia=R[i].intersection(rg).area
          if ia>.005:bad('겹침',i,v=s2['id']+':'+g[0]);continue
          gg=R[i].distance(rg)
          if .12<gg<1.2 and not(WALLK(FX[i][1]) and WALLK(g[1])) and FX[i][1] not in SKIPK and g[1] not in SKIPK:bad('통로',i,v=s2['id']+':'+g[0]+' '+str(round(gg,2)))
    # 통로: 섬과 벽 사이
    if walls is not None:
      for i in isl:
        if FX[i][1] in SKIPK:continue
        g=walls.distance(R[i])
        if .06<g<1.2:bad('통로',i,v='벽'+str(round(g,2)))
    C=collections.Counter(p[0] for p in prob)
    cov=unary_union(R).intersection(P).area/P.area if R else 0
    wl=0
    if walls is not None:
      wfx=unary_union([R[i].buffer(.08) for i,fx in enumerate(FX) if WALLK(fx[1])]) if FX else None
      # 벽채움 계산에서 뺌: 문 둘레 1.5 m, 곡선 벽(광수 기준 12/19 부장)
      ex=[Point(s['door'][0],s['door'][1]).buffer(s['door'][3]/2+1.5)]+[Point(x-260,18-z).buffer(1.5) for x,z,*_ in d['doors'] if P.buffer(.4).contains(Point(x-260,18-z))]
      ex+=[c[3].buffer(.3) for c in circ]
      wcalc=walls.difference(unary_union(ex))
      wl=wcalc.intersection(wfx).length/wcalc.length if wfx is not None and not wfx.is_empty and wcalc.length>.5 else 1
    skip=f==7 or '휴게' in s['name'] or '수유' in s['name']
    # 한계: 규칙(벽장 0.45 + 통로 1.22, 섬 사이 1.22, 문 축 5 m 주 통로, 문 앞) 안에서 이론상 최대 덮음 < 25 %
    cap=0
    if walls is not None:
      dx_,dy_,_,dw_,dr_=s['door'];inw_=(-math.sin(dr_),math.cos(dr_))
      if P.contains(Point(dx_-inw_[0]*.8,dy_-inw_[1]*.8)):inw_=(-inw_[0],-inw_[1])
      ma=LineString([(dx_,dy_),(dx_+inw_[0]*5,dy_+inw_[1]*5)]).buffer(max(dw_,1.8)/2,cap_style=2)
      isl_area=P.buffer(-.02).difference(unary_union([walls.buffer(1.67),ma,Point(dx_,dy_).buffer(dw_/2+1.2)])).area
      cap=(walls.length*.45+isl_area*.47)/P.area
    if s.get('G24cap') is not None:cap=s['G24cap']  # 배치 스크립트가 잰 실제 섬 자리 기준(더 정확)
    goal='' if skip else ('O' if cov>=.25 and wl>=.80 else ('한계' if cap<.25 and wl>=.80 else 'X'))
    shops.append(dict(층=f,id=sid,이름=s['name'],집기=n,문제=dict(C),목록=prob,덮음=round(cov*100,1),벽채움=round(wl*100,1),목표=goal,최대=round(cap*100,1)))
  return d,shops
def draw(f,d,shops,out):
  import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
  from matplotlib import font_manager as fm
  try:fm.fontManager.addfont('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc');plt.rcParams['font.family']='Noto Sans CJK JP'
  except Exception:pass
  fig,ax=plt.subplots(figsize=(14,14),dpi=80)
  for p in d.get('plate',[]):x,y=zip(*p);ax.fill(x,y,color='#f2f0ea',zorder=0)
  for z in d['zones']:
    for p in z[2]:
      if len(p)>=3:x,y=zip(*p);ax.plot(x+(x[0],),y+(y[0],),color='#777',lw=.6)
  for c in d['cores']:
    if len(c[3])>=3:x,y=zip(*c[3]);ax.fill(x,y,color='#ccc',zorder=1)
  badids={(sh['id'],p[1]) for sh in shops for p in sh['목록'] if p[1]}|{(sh['id'],p[3]) for sh in shops for p in sh['목록'] if p[3]}
  for s in d['retail20']:
    for fx in s['fixtures']:
      r=rect(fx[2],fx[3],fx[4],fx[5],fx[6]);x,y=r.exterior.xy
      col='#d22' if (s['id'],fx[0]) in badids else ('#5a7' if WALLK(fx[1]) else '#47a')
      ax.fill(x,y,color=col,alpha=.75,lw=.3,ec='k',zorder=3)
    if s.get('back20'):continue
    dx,dy=s['door'][:2];ax.plot(dx,dy,'g^',ms=6,zorder=4)
    sh=[q for q in shops if q['id']==s['id']]
    if sh:
      t=sum(sh[0]['문제'].values());ax.text(dx,dy+.6,f"{s['name']} {t}",fontsize=7,zorder=5,color='#a00' if t else '#060')
  tot=collections.Counter()
  for sh in shops:tot.update(sh['문제'])
  B=unary_union([Polygon(p).buffer(0) for z in d['zones'] for p in z[2] if len(p)>=3]).bounds
  ax.set_xlim(B[0]-1,B[2]+1);ax.set_ylim(B[1]-1,B[3]+1)
  ax.set_title(f'{f}층 집기 배치 검사 — 빨강=문제 집기 {dict(tot) or "0건"}');ax.set_aspect('equal');ax.axis('off')
  os.makedirs(out,exist_ok=True);fig.savefig(f'{out}/{f}F_배치검사.png',bbox_inches='tight');plt.close(fig)
allres=[];T=collections.Counter()
for f in FLOORS:
  d,shops=check_floor(f);allres+=shops;C=collections.Counter()
  for sh in shops:C.update(sh['문제'])
  T.update(C);ar=[x for x in shops if x['덮음']>0]
  print(f'{f}층 매장 {len(shops)} 집기 {sum(s["집기"] for s in shops)} 문제 {sum(C.values())} {dict(C)} 덮음 평균 {round(sum(x["덮음"] for x in ar)/max(1,len(ar)),1)}% (최소 {min((x["덮음"] for x in ar),default=0)}%) 벽채움 평균 {round(sum(x["벽채움"] for x in ar)/max(1,len(ar)),1)}%')
  print(f'   목표(덮음 25 %↑·벽채움 80 %↑, 식당가·휴게 뺌) O {sum(1 for x in shops if x["목표"]=="O")} · 한계 {sum(1 for x in shops if x["목표"]=="한계")} · X {sum(1 for x in shops if x["목표"]=="X")} / {sum(1 for x in shops if x["목표"])}')
  for sh in shops:
    if sh['문제'] or (DETAIL and sh['목표']=='X') or '--목표' in sys.argv:
      print(f'   {sh["id"]} {sh["이름"]} {sh["문제"]} 덮음 {sh["덮음"]}%(규칙상 최대 {sh["최대"]}%) 벽채움 {sh["벽채움"]}% {sh["목표"]}')
      if DETAIL:
        for p in sh['목록']:print('      ',p)
  if PIC:draw(f,d,shops,PIC)
print('합계',sum(T.values()),dict(T))
if JS:json.dump(allres,open(JS,'w',encoding='utf-8'),ensure_ascii=False,indent=0)
sys.exit(1 if sum(T.values()) else 0)
