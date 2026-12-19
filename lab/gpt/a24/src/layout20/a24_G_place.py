# a24 G: 4~10층 매장 집기 다시 놓기(광수 12/19 21:02 "8층 집기 지그재그로 겹치고 비스듬히 엉킴").
# 기준 = docs/dept/전시기준/VMD_기준서.md(1·4·5장): 벽장은 벽에 붙임(벽과 나란히), 섬은 문 기준 0°/90° 줄
# (곡선 매장은 곡선 벽 중심 동심원 줄의 접선), 같은 종류 2~3개 묶음, 묶음·줄 사이 1.3 m↑, 벽·벽장과 1.25 m↑,
# 문 축 주 통로 비움, 포컬은 문 축 2 m, 마네킹은 문 양옆 1.5 m 비우고 앞면 띠(복도 쪽을 봄), 계산대는 문에서 먼 벽 앞 1.2 m(직원 자리).
# 검사 = python3 tools/vmd_배치검사.py a24 4 5 6 7 8 9 10 (겹침·각도·통로·벽뜸·엇갈림 0이어야).
# 쓰는 법: python3 a24_G_place.py [층...]  — 다시 돌려도 같은 결과(원본 집기 목록·종류·개수에서 자리만 다시 계산).
import json,os,sys,math,importlib.util
from math import sin,cos,atan2,hypot,pi
from shapely.geometry import Polygon,Point,LineString,box as sbox
from shapely.ops import unary_union,linemerge,nearest_points
from shapely.prepared import prep
R=os.path.dirname(os.path.abspath(__file__));A=os.path.dirname(os.path.dirname(R));ROOT=os.path.abspath(os.path.join(A,'../../..'))
# 검사기의 도형 함수만 빌려 씀(검사기 본문은 돌리지 않음)
src=open(f'{ROOT}/tools/vmd_배치검사.py',encoding='utf-8').read();src=src[:src.index('allres=[]')]
vc={'__file__':f'{ROOT}/tools/vmd_배치검사.py','sys':type('S',(),{'argv':['x']})};exec(compile(src,'vc','exec'),vc)
rect,shop_geo,wall_lines,WALLK,adiff90=vc['rect'],vc['shop_geo'],vc['wall_lines'],vc['WALLK'],vc['adiff90']
COUNTER=('계산대','셀프계산대','주문대','수선대','작은계산대','포장계산대')
FOCAL=('모형받침','포컬받침')
GATE=('도난방지기둥',)
MANNE=('마네킹받침',)
AISLE=1.22;WALLGAP=1.22
FLOORS=[int(a) for a in sys.argv[1:] if a.isdigit()] or [2,3,4,5,6,7,8,9,10]
SNAP=f'{R}/_G_원본'  # 첫 실행 때 원본(배치 전) 집기 목록 보관 → 다시 돌려도 같은 결과
os.makedirs(SNAP,exist_ok=True)
def front_of(a):return (sin(a),-cos(a))
def ang_for_front(nx,ny):return atan2(nx,-ny)
report=[]
for f in FLOORS:
  fn=f'{R}/floor-{f}F.json';d=json.load(open(fn,encoding='utf-8'))
  orig=f'{SNAP}/floor-{f}F_fixtures.json'
  if not os.path.exists(orig):json.dump({s['id']:s['fixtures'] for s in d['retail20']},open(orig,'w',encoding='utf-8'),ensure_ascii=False)
  ORIG=json.load(open(orig,encoding='utf-8'))
  import subprocess
  _pv=subprocess.run(['git','-C',ROOT,'show',f'8f42bd39:lab/gpt/a24/src/layout20/floor-{f}F.json'],capture_output=True,text=True).stdout
  PREV={x['id']:x for x in json.loads(_pv)['retail20']} if _pv else {}
  zones={}
  for z,i in zip(d['zones'],d['zoneIDs']):zones.setdefault(i,[]).extend(Polygon(p).buffer(0) for p in z[2] if len(p)>=3)
  zp={i:unary_union(v) for i,v in zones.items()}
  cores=unary_union([Polygon(c[3]).buffer(0) for c in d['cores'] if len(c[3])>=3])
  solids=unary_union([Polygon(r).buffer(0) for s in d.get('solids',[]) for r in (s if s and isinstance(s[0][0],list) else [s]) if len(r)>=3]) if d.get('solids') else Polygon()
  allz=unary_union(list(zp.values())+[cores,solids]);FREE=allz.convex_hull.difference(allz.buffer(.3));vc['FREE']=FREE
  ddoors=[(X-260,18-Z,w) for X,Z,a,w,k,i in d['doors']]
  for s in d['retail20']:
    sid=s['id']
    if s.get('back20'):continue
    base=sid.split('·')[0]
    if base not in zp:continue
    FX=[list(x) for x in ORIG.get(sid,s['fixtures'])]
    # 같은 칸을 나눠 쓰는 매장(6F-03·안 뉴발란스키즈, 6F-18·안 레고): 안쪽 = 원래 집기 둘레 + 0.6 m, 바깥 매장 = 나머지 − 1.22 m
    def inner_zone(iid):
      g_=[rect(*g[2:7]) for g in ORIG.get(iid,[])]
      return zp[base].intersection(unary_union(g_).convex_hull.buffer(.6)) if g_ else None
    INZ=None
    if s.get('inner'):
      P=inner_zone(sid)
      if P is None or P.is_empty:continue
      if P.geom_type!='Polygon':P=max(P.geoms,key=lambda q:q.area)
    else:
      P=zp[sid]
      ins=[inner_zone(s2['id']) for s2 in d['retail20'] if s2['id'].startswith(sid+'·')]
      ins=[q for q in ins if q is not None]
      if ins:
        INZ=unary_union(ins).buffer(1.22);P2=P.difference(INZ)
        if P2.geom_type!='Polygon':P2=min(P2.geoms,key=lambda q:q.distance(Point(s['door'][0],s['door'][1])))
        P=P2
    walls=wall_lines(P,None,FREE)
    if s.get('inner') or INZ is not None:  # 나눈 선은 벽이 아님 — 진짜 벽(칸 둘레)만
      rw=wall_lines(zp[base],None,FREE)
      walls=rw.intersection(P.boundary.buffer(.05)) if rw is not None else None
      if walls is not None:
        ls_=[g for g in (walls.geoms if hasattr(walls,'geoms') else [walls]) if g.geom_type=='LineString' and g.length>.3]
        ls_=[LineString(g.coords) for g in ls_]
        walls=linemerge(unary_union(ls_)) if ls_ else None
    if walls is None:report.append((f,sid,s['name'],'벽 없음 — 그대로'));continue
    axes,circ=shop_geo(P)
    dx,dy,_,dw,dr=s['door']
    if not any(adiff90(dr,ax)<math.radians(.5) for ax,Lx in axes if Lx>=3):
      near=[ax for ax,Lx in axes if Lx>=3 and adiff90(dr,ax)<math.radians(10)]
      if near:
        ax=max(near,key=lambda q:sum(Lx for a2,Lx in axes if adiff90(a2,q)<.01))
        dr=min((ax+k*pi/2 for k in range(-4,5)),key=lambda c:abs(atan2(sin(dr-c),cos(dr-c))))
    out=front_of(dr)
    if P.contains(Point(dx+out[0]*.8,dy+out[1]*.8)):out=(-out[0],-out[1])
    inw=(-out[0],-out[1]);ux,uy=cos(dr),sin(dr)
    inner=prep(P.buffer(.02))
    # 문·창고문 비움
    keep=[INZ.buffer(.05)] if INZ is not None else []
    for x,y,w in ddoors:
      if P.buffer(.4).contains(Point(x,y)) and hypot(x-dx,y-dy)>1.0:keep.append(Point(x,y).buffer(w/2+1.0))
    shopdoor=Point(dx,dy).buffer(dw/2+1.2)
    L=hypot(*(P.bounds[2]-P.bounds[0],P.bounds[3]-P.bounds[1]))
    _m=P.minimum_rotated_rectangle;_c=list(_m.exterior.coords);_a=math.dist(_c[0],_c[1]);_b=math.dist(_c[1],_c[2])
    NARROW=min(_a,_b)<=4.0  # 폭 4 m 이하 좁은 매장(부장 12/19 ③): 가운데 높은 양면 진열 한 줄, 주 동선은 문 앞 2.6 m만
    LONGANG=atan2(_c[1][1]-_c[0][1],_c[1][0]-_c[0][0]) if _a>=_b else atan2(_c[2][1]-_c[1][1],_c[2][0]-_c[1][0])
    mainaisle=LineString([(dx,dy),(dx+inw[0]*(2.6 if NARROW else 5.0),dy+inw[1]*(2.6 if NARROW else 5.0))]).buffer(max(dw,1.8)/2,cap_style=2)  # 문에서 5 m 주 동선(포컬까지), 그 뒤는 섬 사이 1.22 m 통로가 동선
    placed=[];newfx=[];staff={};drop=[];RESV=set();ISLOBST=[]
    def ok(r,extra=()):
      if not inner.contains(r):return False
      for o in placed:
        if r.intersects(o) and r.intersection(o).area>1e-4:return False
      for o in extra:
        if r.intersects(o):return False
      return True
    def put(fx,x,y,a,reserve=None):
      g=list(fx);g[2]=round(x,3);g[3]=round(y,3);g[4]=round(atan2(sin(a),cos(a)),4);newfx.append(g)
      placed.append(rect(x,y,a,g[5],g[6]).buffer(.005))
      if reserve is not None:placed.append(reserve)
      return g
    EXTRA=[0.0];CN=[0]
    def clone(g):
      def c1(x):
        CN[0]+=1;y_=list(x);y_[0]=f'G{CN[0]:02d}';return y_
      EXTRA[0]-=g[5]*g[6]
      if id(g) in PAIR:
        a_,b_=PAIR[id(g)];pr=list(g);PAIR[id(pr)]=(c1(a_),c1(b_));return pr
      return c1(g)
    def putp(g,x,y,a):
      if id(g) in PAIR:
        a_,b_=PAIR[id(g)];fr=front_of(a)
        put(a_,x+fr[0]*(g[6]/2-a_[6]/2),y+fr[1]*(g[6]/2-a_[6]/2),a)
        put(b_,x-fr[0]*(g[6]/2-b_[6]/2),y-fr[1]*(g[6]/2-b_[6]/2),a+pi)
      else:put(g,x,y,a)
    # 벽 후보 자리: 벽 선 따라 0.1 m 간격 (점, 접선, 안쪽 법선)
    lines=linemerge(walls) if walls.geom_type!='LineString' else walls
    lines=list(lines.geoms) if hasattr(lines,'geoms') else [lines]
    def wall_slots(W,D,off):
      out_=[]
      for ln in lines:
        Ln=ln.length;t=W/2+.02
        while t<=Ln-W/2-.02:
          p=ln.interpolate(t);p0=ln.interpolate(t-W/2);p1=ln.interpolate(t+W/2)
          tx,ty=p1.x-p0.x,p1.y-p0.y;l=hypot(tx,ty)
          if l<1e-6:t+=.1;continue
          tx,ty=tx/l,ty/l;nx,ny=-ty,tx
          mx,my=(p0.x+p1.x)/2,(p0.y+p1.y)/2
          if not P.contains(Point(mx+nx*.15,my+ny*.15)):nx,ny=-nx,-ny
          seg=min((g for g in (walls.geoms if hasattr(walls,'geoms') else [walls])),key=lambda g:g.distance(Point(mx,my)))
          (sx0,sy0),(sx1,sy1)=list(seg.coords)[0],list(seg.coords)[-1]
          if seg.length>.6 and adiff90(atan2(ty,tx),atan2(sy1-sy0,sx1-sx0))>math.radians(2.5):t+=.1;continue
          out_.append((ln,t,mx+nx*(off+D/2),my+ny*(off+D/2),ang_for_front(nx,ny)))
          t+=.1
      return out_
    # 1) 계산대: 문에서 가장 먼 벽 앞(뒤 1.22 m 직원 자리)
    cnt=[x for x in FX if x[1] in COUNTER];rest=[x for x in FX if x[1] not in COUNTER]
    # 계산대 뒤 벽엔 벽장 허용 — 직원 자리 0.8 m(부장 12/19 23:1x "실제 매장도 그렇다"), 계산대 옆 소품대(낮은 평대)
    nside=[0]
    for fx in cnt:
      c=sorted(wall_slots(fx[5],fx[6],1.25),key=lambda q:-hypot(q[2]-dx,q[3]-dy))
      done=False
      for ln,t,x,y,a in c:
        r=rect(x,y,a,fx[5],fx[6]);fr=front_of(a)
        bk=rect(x-fr[0]*(fx[6]/2+.4),y-fr[1]*(fx[6]/2+.4),a,fx[5]+.4,.78)
        if adiff90(a,dr)>math.radians(.5):continue
        if ok(r,keep+[shopdoor,mainaisle]) and ok(bk,keep+[shopdoor]) and walls.distance(r)>=1.21 and all(r.distance(o)>=1.21 for o in placed):
          band=rect(x-fr[0]*(fx[6]/2+1.04),y-fr[1]*(fx[6]/2+1.04),a,fx[5]+2.6,.54)  # 뒤 벽장 띠
          sides=[]
          if f!=7 and fx[1] in('계산대','작은계산대','포장계산대'):
            ux_,uy_=cos(a),sin(a)
            for sg in (1,-1):
              W2,D2=.8,.5;cu=sg*(fx[5]/2+.04+W2/2);x2=x+ux_*cu+fr[0]*(fx[6]-D2)/2;y2=y+uy_*cu+fr[1]*(fx[6]-D2)/2
              r2=rect(x2,y2,a,W2,D2)
              if ok(r2,keep+[shopdoor,mainaisle]) and walls.distance(r2)>=1.21 and all(r2.distance(o)>=1.21 for o in placed):
                sides.append((x2,y2,W2,D2,r2));break
          full=unary_union([r.buffer(1.21)]+[q[4].buffer(1.21) for q in sides]).difference(band)
          ISLOBST.append(full)
          # 벽장은 손님 쪽(앞 + 문에 가까운 옆)만 막음 — 뒤·다른 옆은 직원 자리 0.8 m 두고 벽장 허용(부장 12/19 ②)
          ux_,uy_=cos(a),sin(a);sd=1 if (dx-x)*ux_+(dy-y)*uy_>=0 else -1
          frontz=rect(x+fr[0]*(fx[6]/2+.61),y+fr[1]*(fx[6]/2+.61),a,fx[5]+2.42,1.21)
          sidez=rect(x+ux_*sd*(fx[5]/2+.61),y+uy_*sd*(fx[5]/2+.61),a,1.21,fx[6]+1.21)
          staffz=unary_union([r.buffer(.78)])
          rv=unary_union([frontz,sidez,staffz]+[q[4].buffer(1.21) for q in sides]);RESV.add(id(rv))
          put(fx,x,y,a,rv);staff[fx[0]]=[round(x-fr[0]*(fx[6]/2+.4),4),round(y-fr[1]*(fx[6]/2+.4),4),1]
          for x2,y2,W2,D2,r2 in sides:
            nside[0]+=1;g=list(fx);g[0]=f'S{nside[0]:02d}';g[1]='평대(소품)';g[5],g[6],g[7]=W2,D2,.9;g[8]='소품';g[9]=8;put(g,x2,y2,a)
          done=True;break
      if not done:drop.append(fx[1])
    # 2) 벽장: 벽에 붙임(방 모양 먼저, 그다음 원래 순서)
    wl=[x for x in rest if WALLK(x[1])];wl.sort(key=lambda x:(0 if x[6]>=.9 else 1))
    cache={}
    for fx in wl:
      key=(fx[5],fx[6])
      if key not in cache:cache[key]=wall_slots(fx[5],fx[6],.02)
      done=False
      for ln,t,x,y,a in cache[key]:
        r=rect(x,y,a,fx[5],fx[6])
        if ok(r,keep+[shopdoor]):put(fx,x,y,a);done=True;break
      if not done:drop.append(fx[1])
    # 2a) 벽 채움 85 %: 남은 벽 자리에 그 매장에서 가장 많은 벽 종류를 더(VMD 1장 '벽은 85 % 이상')
    from collections import Counter as _C
    wk_=[k for k,_ in _C(x[1] for x in wl if x[1] not in('탈의실','휠체어탈의실','창고칸','작은창고칸','수유칸','넓은수유칸','기저귀갈이대','손씻는대·정수기','가림벽','벽쪽2인석')).most_common(1)]
    if wk_ and f!=7 and not('휴게' in s['name'] or '수유' in s['name']):
      pr=next(x for x in wl if x[1]==wk_[0]);nw=0
      for ln,t,x,y,a in wall_slots(pr[5],pr[6],.02):
        r=rect(x,y,a,pr[5],pr[6])
        if ok(r,keep+[shopdoor]):
          nw+=1;g=list(pr);g[0]=f'W{nw:02d}';put(g,x,y,a)
          if nw>=60:break
      # 남은 틈은 좁은 같은 벽 단(폭 0.9·0.6, 깊이 0.4)으로
      for Wn in (.9,.6):
        for ln,t,x,y,a in wall_slots(Wn,min(pr[6],.4),.02):
          r=rect(x,y,a,Wn,min(pr[6],.4))
          if ok(r,keep+[shopdoor]):
            nw+=1;g=list(pr);g[0]=f'W{nw:02d}';g[5]=Wn;g[6]=min(pr[6],.4);put(g,x,y,a)
    # 2b) 벽이 모자라 못 붙인 벽곤도라는 두 개씩 등을 맞대 섬 양면곤도라로(개수 유지)
    conv=[]
    for wk,ik in (('벽곤도라','양면곤도라'),('책장벽','양면곤도라'),('벽선반','양면곤도라')):
      left=[x for x in wl if x[0] not in [g[0] for g in newfx] and x[1]==wk]
      for i in range(0,len(left)-1,2):
        a_,b_=left[i],left[i+1];g=list(a_);g[1]=ik;g[6]=round(a_[6]+b_[6],3);g[7]=1.4;g[9]=a_[9]+b_[9];conv.append(g)
        drop.remove(wk);drop.remove(wk)
    MAPW={'신발벽':('신발평대',.7,.45),'인형벽':('양면곤도라',.9,1.4),'벽선반(가방)':('평대',.9,.9),'벽장(유리)':('진열장(유리)',.6,1.0),'벌크브릭벽':('양면곤도라',.9,1.4),'TV벽':('평대(소품)',.9,.9),'악기벽':('평대(소품)',.9,.9)}
    for x in [x for x in wl if x[0] not in [g[0] for g in newfx] and x[1] in MAPW]:
      k2,D2,H2=MAPW[x[1]];g=list(x);g[1]=k2;g[6]=D2;g[7]=H2;conv.append(g);drop.remove(x[1])
    for x in [x for x in wl if x[0] not in [g[0] for g in newfx] and x[1]=='벽행거']:
      g=list(x);g[1]='일자행거';g[6]=.6;g[7]=min(1.6,g[7]);conv.append(g);drop.remove('벽행거')
    # 못 놓은 계산대·포컬·마네킹은 섬 줄 맨 앞으로(빠지지 않게)
    later=[]
    for x in cnt:
      if x[0] not in [g[0] for g in newfx]:later.append(x);drop.remove(x[1])
    # 3) 포컬: 문 축 2.0 m
    isl=[x for x in rest if not WALLK(x[1])]+conv
    for fx in [x for x in isl if x[1] in FOCAL]:
      done=False
      for v in (2.0,2.4,1.7,2.8,3.2):
        x,y=dx+inw[0]*(v+fx[6]/2),dy+inw[1]*(v+fx[6]/2);r=rect(x,y,dr,fx[5],fx[6])
        if ok(r,keep) and all(r.distance(o)>=AISLE for o in placed) and walls.distance(r)>=WALLGAP:
          put(fx,x,y,dr);done=True;break
      if not done:later.append(fx)
    # 4) 도난방지 기둥: 문 양옆 안쪽 0.3 m
    gi=0
    for fx in [x for x in isl if x[1] in GATE]:
      sgn=1 if gi%2==0 else -1;k=gi//2;gi+=1
      u=sgn*(dw/2+.15+k*.4);x,y=dx+ux*u+inw[0]*.35,dy+uy*u+inw[1]*.35
      r=rect(x,y,dr,fx[5],fx[6])
      if ok(r,keep):put(fx,x,y,dr)
      else:drop.append(fx[1])
    # 5) 마네킹: 문 양옆 1.5 m 비우고 앞면 띠, 복도 쪽을 봄(정면 = 문 바깥)
    mi=0;mang=ang_for_front(*out)
    for fx in [x for x in isl if x[1] in MANNE]:
      done=False
      for k in range(mi,mi+12):
        sgn=1 if k%2==0 else -1;j=k//2
        u=sgn*(dw/2+1.5+fx[5]/2+j*(fx[5]+.35));v=.15+fx[6]/2
        x,y=dx+ux*u+inw[0]*v,dy+uy*u+inw[1]*v;r=rect(x,y,mang,fx[5],fx[6])
        if ok(r,keep+[shopdoor]) and walls.distance(r)>=WALLGAP:put(fx,x,y,mang);mi=k+1;done=True;break
      if not done:later.append(fx)
    # 6) 섬: 줄(곧은 매장 = 앞면과 나란한 줄 / 곡선 매장 = 동심원 줄), 낮은 것 앞·높은 것 뒤
    isl2=[x for x in isl if x[1] not in FOCAL+GATE+MANNE]
    # 얇은 섬(깊이 0.65 m 이하: 행거·평대)은 같은 종류 두 개를 등 맞대 한 묶음(깊이 2배) — 줄 사이 통로는 그대로, 바닥 덮음 늘림
    # 같은 종류 폭 맞춤(0.15 m 안 차이는 가장 흔한 폭으로) — 줄·세로 칸이 반듯하게
    from collections import Counter as _C2
    for k_ in set(x[1] for x in isl2):
      ws_=_C2(round(x[5],2) for x in isl2 if x[1]==k_).most_common(1)[0][0]
      for x in isl2:
        if x[1]==k_ and abs(x[5]-ws_)<.15:x[5]=ws_
    PAIR={};pairs=[];by={}
    for x in isl2:by.setdefault(x[1],[]).append(x)
    isl2=[]
    for k,xs in by.items():
      if xs[0][6]<=.65 and k not in COUNTER:
        for i in range(0,len(xs)-1,2):
          a_,b_=xs[i],xs[i+1];pr=list(a_);pr[6]=round(a_[6]+b_[6]+.04,3);pr[5]=max(a_[5],b_[5]);a_[5]=b_[5]=pr[5];PAIR[id(pr)]=(a_,b_);isl2.append(pr)
        if len(xs)%2:isl2.append(xs[-1])
      else:isl2+=xs
    TGT=0 if (f==7 or '휴게' in s['name'] or '수유' in s['name']) else .34
    cov0=(unary_union([rect(g[2],g[3],g[4],g[5],g[6]) for g in newfx]).intersection(P).area if newfx else 0)+sum(x[5]*x[6] for x in isl2)
    EXTRA[0]=max(0,TGT*P.area-cov0)
    kh={}
    for x in isl2:kh[x[1]]=min(kh.get(x[1],9),x[7])
    isl2.sort(key=lambda x:(kh[x[1]],x[1],-x[5]))  # 같은 종류끼리 모아서(낮은 종류 앞)
    isl2=later+isl2
    obst=unary_union([walls.buffer(WALLGAP)]+[(o if id(o) in RESV else o.buffer(WALLGAP)) for o in placed]+keep+[mainaisle]+ISLOBST)
    focals=[rect(g[2],g[3],g[4],g[5],g[6]) for g in newfx if g[1] in FOCAL]
    obst=unary_union([obst]+[q.buffer(AISLE) for q in focals])
    allowed=prep(P.buffer(-.02).difference(obst))
    big=[c for c in circ if c[3].length>=6 and walls.distance(c[3].interpolate(.5,normalized=True))<.3]
    curved=max(big,key=lambda c:c[3].length) if big else None
    queue=list(isl2)
    def fill_rows(queue,allowedG,ang,vstart):
      allowed=prep(allowedG);ux,uy=cos(ang),sin(ang);iv=(-uy,ux)
      if iv[0]*inw[0]+iv[1]*inw[1]<-1e-6 or (abs(iv[0]*inw[0]+iv[1]*inw[1])<1e-6 and iv[0]*ux_d+iv[1]*uy_d<0):iv=(-iv[0],-iv[1])
      step=.05;mine=[]
      if allowedG.is_empty:return mine
      cs=[c for g in (allowedG.geoms if hasattr(allowedG,'geoms') else [allowedG]) for c in g.exterior.coords]
      us_=[(x-dx)*ux+(y-dy)*uy for x,y in cs];vs_=[(x-dx)*iv[0]+(y-dy)*iv[1] for x,y in cs]
      base=int(min(us_)/step)-1;top=int(max(us_)/step)+1;v=max(vstart,min(vs_)-.05);vend=max(vs_)
      prev=[];cur=[]
      def align(u):
        for _ in range(8):
          mv=False
          for p_ in prev:
            if 1e-4<abs(p_-u)<.5:u=p_ if p_>u else p_+.5;mv=True;break
          if not mv:break
        return u
      while queue and v<vend:
        D=queue[0][6]
        cx0,cy0=dx+iv[0]*(v+D/2),dy+iv[1]*(v+D/2)
        band=rect(cx0+ux*(base+top)*step/2,cy0+uy*(base+top)*step/2,ang,(top-base)*step,D)
        if not allowedG.intersects(band):v+=.1;continue
        free=[allowed.contains(rect(cx0+ux*(i*step+step/2),cy0+uy*(i*step+step/2),ang,step+.001,D)) for i in range(base,top)]
        segs=[];i=0;N=len(free)
        while i<N:
          if free[i]:
            j=i
            while j+1<N and free[j+1]:j+=1
            segs.append(((base+i)*step,(base+j+1)*step));i=j+1
          else:i+=1
        used=False;last=-1e9
        for u0,u1 in segs:
          u=max(u0,last+AISLE)
          while queue and queue[0][6]<=D+1e-6:
            k=queue[0][1];grp=[];u=align(u)  # 앞 줄 집기와 세로 칸 맞춤(0.5 m 안 어긋남 없게)
            while queue and queue[0][1]==k and len(grp)<4 and queue[0][6]<=D+1e-6:
              if u+sum(g[5]+.04 for g in grp)+queue[0][5]>u1:break
              grp.append(queue.pop(0))
            if not grp:break
            # 묶음 늘리기(휑함 채움): 목표 덮음까지 같은 종류를 묶음 4개까지 복제
            while len(grp)<4 and EXTRA[0]>0 and u+sum(g[5]+.04 for g in grp)+grp[-1][5]<=u1 and grp[-1][1] not in COUNTER+FOCAL+MANNE+('화면','화분','가림벽','쇼케이스'):
              grp.append(clone(grp[-1]))
            for g in grp:
              cu=u+g[5]/2;x,y=dx+ux*cu+iv[0]*(v+D/2),dy+uy*cu+iv[1]*(v+D/2)
              x-=iv[0]*(D-g[6])/2;y-=iv[1]*(D-g[6])/2
              putp(g,x,y,ang);mine.append(rect(x,y,ang,g[5],g[6]));cur.append(u);u+=g[5]+.04;used=True;last=u-.04
            u+=AISLE-.04
        if used:prev=cur;cur=[]
        v+=(D+AISLE) if used else .1
      return mine
    ux_d,uy_d=ux,uy
    allowedG=P.buffer(-.02).difference(obst)
    # 규칙상 최대 덮음(실측): 지금까지 놓은 벽장·계산대 + 섬 자리 × 0.37
    _pl=unary_union([rect(g[2],g[3],g[4],g[5],g[6]) for g in newfx]).intersection(zp[base]).area if newfx else 0
    s['G24cap']=round((_pl+.37*allowedG.area)/zp[base].area,3)  # 섬 자리 × 0.37 = 줄(1.04/2.26) × 묶음(5/6.22) 실제 격자 비율
    def grid_rows(queue,G,ang,D0=1.04):
      """격자 먼저: 줄 깊이 1.04 m·줄 사이 1.22 m 격자를 매장에 가장 많이 들어가게 깔고, 줄마다 5 m 안팎 묶음 칸(사이 1.22 m)에
      원래 집기를 크기순으로 채운 뒤, 남은 칸은 목표 덮음까지 그 매장 주 집기(또는 네스팅·원형 테이블) 복제로 채움."""
      mine=[]
      if G.is_empty:return mine
      allowed=prep(G);ca,sa=cos(ang),sin(ang);iv_=(-sa,ca)
      if iv_[0]*inw[0]+iv_[1]*inw[1]<0:iv_=(-iv_[0],-iv_[1])
      cs_=[c for g in (G.geoms if hasattr(G,'geoms') else [G]) for c in g.exterior.coords]
      U0=min((x-dx)*ca+(y-dy)*sa for x,y in cs_);U1=max((x-dx)*ca+(y-dy)*sa for x,y in cs_)
      V0=min((x-dx)*iv_[0]+(y-dy)*iv_[1] for x,y in cs_);V1=max((x-dx)*iv_[0]+(y-dy)*iv_[1] for x,y in cs_)
      pitch=D0+AISLE;st=.1
      def segs_at(v):
        fr=[allowed.contains(rect(dx+ca*(u+st/2)+iv_[0]*(v+D0/2),dy+sa*(u+st/2)+iv_[1]*(v+D0/2),ang,st+.001,D0)) for u in [U0+k*st for k in range(int((U1-U0)/st)+1)]]
        out_=[];i=0
        while i<len(fr):
          if fr[i]:
            j=i
            while j+1<len(fr) and fr[j+1]:j+=1
            out_.append((U0+i*st,U0+(j+1)*st));i=j+1
          else:i+=1
        return out_
      best=None
      for k in range(int(pitch/.1)):
        rows=[];tot=0;v=V0+k*.1
        while v+D0<=V1+1e-6:
          sg=segs_at(v);rows.append((v,sg));tot+=sum(b-a for a,b in sg if b-a>=.6);v+=pitch
        if best is None or tot>best[0]:best=(tot,rows)
      # 채움 원형: 주 집기(깊이 1.04 이하) 아니면 네스팅/원형
      main_=next((x for x in queue),None)
      prev=[]
      for v,sg in best[1]:
        cur=[]
        for a,b in sg:
          L_=b-a
          if L_<.6:continue
          n=max(1,int((L_+AISLE)//(5.0+AISLE)+(1 if (L_+AISLE)%(5.0+AISLE)>.1 else 0)))
          bl=(L_-(n-1)*AISLE)/n
          for k in range(n):
            s0=a+k*(bl+AISLE);e0=s0+bl
            for p_ in prev:
              if 1e-4<p_-s0<.5:s0=p_;break
            u=s0;first=True
            while u<e0:
              snap=lambda W_:U0+math.ceil((u-U0)/(W_+.04)-1e-9)*(W_+.04)  # 종류마다 같은 세로 칸(모든 줄 공통)
              alt=next((q for q in queue if snap(q[5])+q[5]<=e0+1e-6),None)
              if alt is not None:queue.remove(alt);g=alt
              elif EXTRA[0]>0 and fillp is not None and snap(fillp[5])+fillp[5]<=e0+1e-6:
                g=clone(fillp)
              else:break
              u=snap(g[5])
              x=dx+ca*(u+g[5]/2)+iv_[0]*(v+D0/2);y=dy+sa*(u+g[5]/2)+iv_[1]*(v+D0/2)
              putp(g,x,y,ang);mine.append(rect(x,y,ang,g[5],g[6]))
              if first:cur.append(u);first=False
              u+=g[5]+.04
        if cur:prev=cur
      return mine
    if True:
      cnt_k={}
      for x in queue:cnt_k[x[1]]=cnt_k.get(x[1],0)+1
      mk=max(cnt_k,key=cnt_k.get) if cnt_k else None
      fillp=next((x for x in queue if x[1]==mk and x[6]<=1.05),None)
      if fillp is None or f==9:
        fillp=list(queue[0]) if queue else None
        if fillp:
          fillp[0]='GX';fillp[1]='전시대' if f==9 else '이단평대';fillp[5],fillp[6],fillp[7]=(1.0,1.0,.75) if f==9 else (1.2,.9,.9)
    if curved is None:
      from collections import Counter as _C3
      dd=_C3()
      for x in queue:
        if x[6]<=1.3:dd[round(x[6],2)]+=x[5]
      GD0=max([1.04]+list(dd.keys()))  # 1.3 m 이하 모든 섬을 한 격자로(격자가 둘이면 세로 칸이 어긋남)
      gang=dr
      if NARROW:
        if fillp is not None:
          fillp=list(fillp);fillp[0]='GX';fillp[1]='양면곤도라';fillp[5],fillp[6],fillp[7]=1.2,.6,1.6
        GD0=max([.6]+[x[6] for x in queue if x[6]<=.9]);gang=min((dr+k*pi/2 for k in range(4)),key=lambda c:adiff90(c,LONGANG)+abs(atan2(sin(c-LONGANG),cos(c-LONGANG)))*0)
        if adiff90(dr,LONGANG)<math.radians(10):gang=dr
        else:gang=dr+pi/2
      bigq=[x for x in queue if x[6]>GD0+.01];smallq=[x for x in queue if x[6]<=GD0+.01]
      queue[:]=bigq;mine=fill_rows(queue,allowedG,dr,1.4);leftb=list(queue)
      G2=allowedG.difference(unary_union([m.buffer(AISLE) for m in mine])) if mine else allowedG
      queue[:]=smallq;mine+=grid_rows(queue,G2,gang,GD0);queue+=leftb
      if queue:
        # 남은 것: 90° 돌린 줄로 빈 곳에(문 기준 90°)
        queue.sort(key=lambda x:(-x[6],x[1]))
        g2=allowedG.difference(unary_union([m.buffer(AISLE) for m in mine])) if mine else allowedG
        mine+=fill_rows(queue,g2,dr+pi/2,-L)
      if queue:
        g3=allowedG.difference(unary_union([m.buffer(AISLE) for m in mine])) if mine else allowedG
        mine+=fill_rows(queue,g3,dr,-L)
    else:
      cx,cy,Rr,ln=curved
      rs=[hypot(x-cx,y-cy) for x,y in (P.exterior.coords if P.geom_type=='Polygon' else [c for g in P.geoms for c in g.exterior.coords])]
      r0,r1=min(rs),max(rs);outer=hypot(ln.centroid.x-cx,ln.centroid.y-cy)>(r0+r1)/2
      rad=(r1-WALLGAP) if outer else (r0+WALLGAP);sgnr=-1 if outer else 1
      nrow=0
      while queue and r0<rad<r1 and nrow<(99 if f<=3 else 2):  # 곡선 벽 쪽 2줄만 동심원, 안쪽은 문 기준 곧은 줄
        nrow+=1
        D=queue[0][6];rc=rad+sgnr*D/2
        if rc<=D:break
        N=int(2*pi*rc/.05);free=[]
        # 시작 각 = 매장 반대쪽(감김 방지)
        pc=P.centroid;th0=atan2(pc.y-cy,pc.x-cx)+pi
        for i in range(N):
          th=th0+2*pi*i/N;x,y=cx+rc*cos(th),cy+rc*sin(th)
          free.append(allowed.contains(rect(x,y,th+pi/2,.06,D)))
        segs=[];i=0
        while i<N:
          if free[i]:
            j=i
            while j+1<N and free[j+1]:j+=1
            segs.append((i*.05,(j+1)*.05));i=j+1
          else:i+=1
        used=False;last=-1e9
        for s0,s1 in segs:
          sarc=max(s0+.02,last+AISLE+.1)
          while queue and queue[0][6]<=D+1e-6:
            k=queue[0][1];grp=[];gap=max(.04,queue[0][6]*queue[0][5]/max(rc-D,1)+.03)
            while queue and queue[0][1]==k and len(grp)<4 and queue[0][6]<=D+1e-6:
              if sarc+sum(g[5]+gap for g in grp)+queue[0][5]>s1-.02:break
              grp.append(queue.pop(0))
            if not grp:break
            for g in grp:
              th=th0+(sarc+g[5]/2)/rc;rr=rc
              x,y=cx+rr*cos(th),cy+rr*sin(th)
              r_=rect(x,y,th+pi/2,g[5],g[6])
              if allowed.contains(r_) and ok(r_):putp(g,x,y,th+pi/2);used=True;last=sarc+g[5]
              else:queue.append(g)  # 뒤로(다음 줄)
              sarc+=g[5]+gap
            sarc+=AISLE+.1
        rad+=sgnr*((D+AISLE) if used else .2)
        if not used and abs(rad-(r1 if outer else r0))>L:break
      if queue:
        mine=[rect(g[2],g[3],g[4],g[5],g[6]) for g in newfx]
        g3=allowedG.difference(unary_union([m.buffer(AISLE) for m in mine])) if mine else allowedG
        grid_rows(queue,g3,dr)
      elif EXTRA[0]>0:
        # 동심원 줄 뒤 남은 안쪽 바닥도 격자로 채움
        mine=[rect(g[2],g[3],g[4],g[5],g[6]) for g in newfx]
        g3=allowedG.difference(unary_union([m.buffer(AISLE) for m in mine])) if mine else allowedG
        grid_rows(queue,g3,dr)
    # 휑한 매장 채움(눈검사 F: 8F BRYNKELD 빈 매장·9F 삼성 빈 바닥): 덮은 바닥 < 목표면 그 매장 섬 종류를 같은 줄 규칙으로 더 놓음
    TARGET=0 if (f==7 or '휴게' in s['name'] or '수유' in s['name']) else .26
    def cover():return unary_union([rect(g[2],g[3],g[4],g[5],g[6]) for g in newfx]).intersection(P).area/P.area if newfx else 0
    kinds=[x for x in FX if not WALLK(x[1]) and x[1] not in COUNTER+FOCAL+GATE+MANNE+('화면','화분','쇼케이스','가림벽')]
    if TARGET and kinds and cover()<TARGET:
      from collections import Counter
      top=[k for k,_ in Counter(x[1] for x in kinds).most_common(2)]
      protos=[next(x for x in kinds if x[1]==k) for k in top];add=[];n_=0
      # 채움 집기: 낮은 네스팅·평대(1.4×1.0, 높이 0.9) — 그 매장 주 상품
      ks=set(x[1] for x in kinds);fk='이단평대' if '이단평대' in ks else ('평대(소품)' if '평대(소품)' in ks else ('신발평대' if '신발평대' in ks else '평대'))
      main=protos[0];sm=list(main);sm[1]=fk;sm[5],sm[6],sm[7]=1.4,1.0,.9;sm[9]=min(max(sm[9],8),16)
      if fk=='신발평대':sm[8]='신발한짝'
      nest=list(main);nest[1]='이단평대';nest[5],nest[6],nest[7]=1.2,.9,.9;nest[9]=min(max(nest[9],8),14)
      rnd=list(main);rnd[1]='전시대';rnd[5],rnd[6],rnd[7]=1.0,1.0,.75;rnd[9]=min(max(rnd[9],4),8)
      protos=[nest,rnd,sm,protos[0]] if f!=9 else [rnd,sm,protos[0]]
      need=(TARGET-cover())*P.area
      while need>0 and n_<120:
        pr=protos[n_%len(protos)];g=list(pr);n_+=1;g[0]=f'G{n_:02d}';add.append(g);need-=g[5]*g[6]
      add.sort(key=lambda x:(x[1],))
      mine=[rect(g[2],g[3],g[4],g[5],g[6]) for g in newfx if not WALLK(g[1])]
      gx=allowedG.difference(unary_union([m.buffer(AISLE) for m in mine])) if mine else allowedG
      # 격자 채움: 한 종류(네스팅 1.2×0.9 / 9층은 낮은 원형 1.0×1.0)를 3개 묶음 격자로 — 시작점을 옮겨 가며 가장 많이 들어가는 격자
      gp=rnd if f==9 else nest;GW,GD=gp[5],gp[6];per=3*GW+2*.04+AISLE;pv=GD+AISLE;gxp=prep(gx);best=[]
      cs_=[c for g in (gx.geoms if hasattr(gx,'geoms') else [gx]) for c in g.exterior.coords] if not gx.is_empty else []
      if cs_:
        us_=[(x-dx)*ux+(y-dy)*uy for x,y in cs_];vs_=[(x-dx)*inw[0]+(y-dy)*inw[1] for x,y in cs_]
        for ang_ in (dr,dr+pi/2):
          ca,sa=cos(ang_),sin(ang_);iv_=(-sa,ca)
          U0,U1=min((x-dx)*ca+(y-dy)*sa for x,y in cs_),max((x-dx)*ca+(y-dy)*sa for x,y in cs_)
          V0,V1=min((x-dx)*iv_[0]+(y-dy)*iv_[1] for x,y in cs_),max((x-dx)*iv_[0]+(y-dy)*iv_[1] for x,y in cs_)
          for ou in [k*.25 for k in range(int(per/.25))]:
            for ov in [k*.25 for k in range(int(pv/.25))]:
              got=[];v=V0+ov
              while v+GD<=V1+1e-6:
                u=U0+ou
                while u+GW<=U1+1e-6:
                  for j in range(3):
                    uu=u+j*(GW+.04)
                    x=dx+ca*(uu+GW/2)+iv_[0]*(v+GD/2);y=dy+sa*(uu+GW/2)+iv_[1]*(v+GD/2)
                    if gxp.contains(rect(x,y,ang_,GW,GD)):got.append((x,y,ang_))
                  u+=per
                v+=pv
              if len(got)>len(best):best=got
        need_n=int(max(0,(TARGET-cover())*P.area)/(GW*GD))+1
        for x,y,a in best[:need_n]:
          CN[0]+=1;g=list(gp);g[0]=f'G{CN[0]:02d}';put(g,x,y,a)
      before=len(best[:need_n]) if cs_ else 0;add=[]
      s['_채움']=before
    # 마지막: 계산대·주문대·쇼케이스가 아직 남으면(작은 매장) 매장 안 아무 데나 — 벽에 딱 붙이거나 벽·집기와 1.22 m↑, 문에서 먼 곳
    for fx in [x for x in queue if x[1] in COUNTER+('쇼케이스',)]:
      bx=P.bounds;best=None
      for ang in (dr,dr+pi/2):
        for i in range(int((bx[2]-bx[0])/.1)+1):
          for j in range(int((bx[3]-bx[1])/.1)+1):
            x,y=bx[0]+i*.1,bx[1]+j*.1;r=rect(x,y,ang,fx[5],fx[6])
            if not ok(r,keep+[shopdoor]):continue
            wd=walls.distance(r)
            if .03<wd<1.21:continue
            if any(.03<r.distance(o)<1.21 for o in placed):continue
            sc=hypot(x-dx,y-dy)+(100 if wd>=1.21 else 0)
            fr=front_of(ang);a2=ang if fr[0]*(dx-x)+fr[1]*(dy-y)>=0 else ang+pi  # 앞 = 문 쪽, 직원 = 뒤
            if best is None or sc>best[0]:best=(sc,x,y,a2)
      if best:put(fx,best[1],best[2],best[3]);queue.remove(fx)
    drop+=[y_[1] for x in queue for y_ in (PAIR[id(x)] if id(x) in PAIR else (x,))]
    # 마무리 검사: 섬끼리 좁은 틈(0.12~1.2 m)·줄 어긋남(0.03~0.5 m)이 남으면 나중에 놓인 것을 뺌
    def isl_(g):return not WALLK(g[1]) and g[1] not in GATE
    changed=True
    while changed:
      changed=False;RR=[rect(g[2],g[3],g[4],g[5],g[6]) for g in newfx]
      for i in range(len(newfx)):
        for j in range(i+1,len(newfx)):
          gi,gj=newfx[i],newfx[j]
          if not(isl_(gi) or isl_(gj)):continue
          if gi[1] in GATE or gj[1] in GATE:continue
          mm=gi[1] in MANNE and gj[1] in MANNE
          gap=RR[i].distance(RR[j]);badp=False
          cw=False
          if gap>=.75 and ((gi[1] in COUNTER and WALLK(gj[1])) or (gj[1] in COUNTER and WALLK(gi[1]))):
            c_,w_=(gi,gj) if gi[1] in COUNTER else (gj,gi);fr_=front_of(c_[4]);cw=(w_[2]-c_[2])*fr_[0]+(w_[3]-c_[3])*fr_[1]<c_[6]/2
          if .12<gap<1.2 and not mm and not cw:
            a_,b_=nearest_points(RR[i],RR[j]);sg=LineString([a_,b_])
            badp=not any(k not in(i,j) and RR[k].intersects(sg) for k in range(len(newfx)))
          if not badp and gi[1]==gj[1] and adiff90(gi[4],gj[4])<math.radians(1):
            a=gi[4];ddx,ddy=gj[2]-gi[2],gj[3]-gi[3];U=ddx*cos(a)+ddy*sin(a);V=-ddx*sin(a)+ddy*cos(a)
            for U_,V_,S_ in ((U,V,gi[5]),(V,U,gi[6])):
              if abs(U_)<S_+1.6 and .03<abs(V_)<.5:badp=True;break
          if badp:
            k_=j if isl_(gj) else i;drop.append(newfx[k_][1]);del newfx[k_];changed=True;break
        if changed:break
    WCHK=wall_lines(zp[base],None,FREE) if (s.get('inner') or INZ is not None) else walls
    if WCHK is not None:
      walls_=WCHK
      newfx=[g for g in newfx if not(isl_(g) and g[1] not in MANNE and .06<walls_.distance(rect(g[2],g[3],g[4],g[5],g[6]))<1.2 and not drop.append(g[1]))]
    # 섬 줄에 들어간 계산대 직원 자리(뒤 0.45 m)
    for g in newfx:
      if g[1] in COUNTER and g[0] not in staff:
        fr=front_of(g[4]);staff[g[0]]=[round(g[2]-fr[0]*(g[6]/2+.45),4),round(g[3]-fr[1]*(g[6]/2+.45),4),1]
    s['fixtures']=newfx;s['staff']={**{k:v for k,v in s.get('staff',{}).items() if k not in [x[0] for x in cnt]},**staff}
    s['staff']={k:v for k,v in s['staff'].items() if k in [g[0] for g in newfx]}
    s.pop('joint',None);s['arc24']={}
    if curved is not None:
      cx_,cy_,R_,ln_=curved
      for g in newfx:
        if WALLK(g[1]) and ln_.distance(Point(g[2],g[3]))<g[6]+.3:
          fr=front_of(g[4]);rr=hypot(g[2]-cx_,g[3]-cy_)
          s['arc24'][g[0]]=round(rr if fr[0]*(cx_-g[2])+fr[1]*(cy_-g[3])>0 else -rr,3)
    s['G24']=1
    pv=PREV.get(sid);kept=''
    if pv:
      Z=zp[base]
      def cv(fx_):return unary_union([rect(g[2],g[3],g[4],g[5],g[6]) for g in fx_]).intersection(Z).area/Z.area if fx_ else 0
      if cv(newfx)<cv(pv['fixtures'])-.002:
        for k_ in ('fixtures','staff','arc24'):
          if k_ in pv:s[k_]=pv[k_]
        kept='이전 유지'
    report.append((f,sid,s['name'],len(FX),len(s['fixtures']),('곡선' if curved else '곧음')+kept,sorted(drop),s.pop('_채움',0),round(cover()*100)))
  txt=json.dumps(d,ensure_ascii=False,separators=(',',':'))
  open(fn,'w',encoding='utf-8').write(txt)
  pk=f'{A}/packs/floor-{f}F.js';old=open(pk,encoding='utf-8').read();open(pk,'w',encoding='utf-8').write(old[:old.index('=')+1]+txt+';\n')
for r in report:print(r)
