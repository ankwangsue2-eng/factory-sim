# VMD 배치안 생성기 — a21 평면(src/layout20/floor-<층>.json)에서 매장별 배치안 PNG + json
import json,math,sys,os
from shapely.geometry import Polygon,Point,LineString,box as sbox
from shapely.ops import unary_union
from shapely import affinity
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
fm.fontManager.addfont('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc')
plt.rcParams['font.family']='Noto Sans CJK JP'
A='/home/claude/factory-sim/lab/gpt/a21/src/layout20/'
OUT=sys.argv[1] if len(sys.argv)>1 else '/home/claude/factory-sim/docs/dept/전시기준/배치안'
os.makedirs(OUT,exist_ok=True)
DEBUG=os.environ.get('DBG')
from templates import T, STORE, MOD

def rect(x,y,a,w,d):
  r=sbox(-w/2,-d/2,w/2,d/2); r=affinity.rotate(r,a,use_radians=True,origin=(0,0)); return affinity.translate(r,x,y)

def fit_circle(pts):
  import numpy as np
  P=np.array(pts); x,y=P[:,0],P[:,1]
  M=np.c_[2*x,2*y,np.ones(len(x))]; b=x*x+y*y
  c,_,_,_=np.linalg.lstsq(M,b,rcond=None); cx,cy=c[0],c[1]; r=math.sqrt(c[2]+cx*cx+cy*cy)
  return cx,cy,r

def load(fl):
  d=json.load(open(A+f'floor-{fl}.json'))
  allp=[]
  for z,i in zip(d['zones'],d['zoneIDs']):
    for poly in z[2]: allp.append((i,z[0],z[1],Polygon(poly).buffer(0)))
  for c in d['cores']: allp.append(('core',c[0],c[2],Polygon(c[3]).buffer(0)))
  hull=unary_union([p for *_,p in allp]).convex_hull
  U=unary_union([p for *_,p in allp]); free=hull.difference(U)
  comps=list(free.geoms) if free.geom_type!='Polygon' else [free]
  corr=max(comps,key=lambda q:q.area)   # 손님 복도(중정 둘레) — 가장 큰 빈 덩어리
  return d,allp,corr.buffer(0.05)

def boundary_samples(P,allp,sid,hull,step=0.25):
  """경계를 step 간격으로 훑어 (점, 접선각, 안쪽법선, 앞면?) 목록"""
  ext=list(P.exterior.coords); out=[]
  for a,b in zip(ext,ext[1:]):
    L=math.dist(a,b)
    if L<1e-6: continue
    tx,ty=(b[0]-a[0])/L,(b[1]-a[1])/L; nx,ny=-ty,tx
    mx,my=(a[0]+b[0])/2,(a[1]+b[1])/2
    if not P.contains(Point(mx+nx*.05,my+ny*.05)): nx,ny=-nx,-ny
    q=Point(mx-nx*.4,my-ny*.4)
    front=hull.contains(q)
    n=max(1,int(L/step))
    for j in range(n):
      t=(j+.5)/n; out.append(dict(x=a[0]+tx*L*t,y=a[1]+ty*L*t,tx=tx,ty=ty,nx=nx,ny=ny,front=front,L=L/n))
  return out

def run(fl,sid):
  d,allp,hull=load(fl)
  s=[s for s in d['retail20'] if s['id']==sid][0]
  st=STORE[(fl,sid)]; tp=dict(T[st['틀']])
  P=[p for i,k,nm,p in allp if i==sid][0]
  small=P.area<130
  if small:
    tp['벽앞_통로']=min(tp['벽앞_통로'],1.2); tp['섬사이_통로']=min(tp['섬사이_통로'],1.2); tp['주동선']=min(tp['주동선'],1.5); tp['포컬_거리']=min(tp['포컬_거리'],1.8)
  CB=dict(foc=1.0 if small else 1.4, mq=0.6 if small else 0.9, cash=0.9 if small else 1.2, door=0.9 if small else 1.2, fit=1.2 if small else 1.5)
  bs=boundary_samples(P,allp,sid,hull)
  dx,dy,_,dw,fa=s['door']
  # 안쪽 방향(문 법선)
  nx,ny=-math.sin(fa),math.cos(fa)
  if not P.contains(Point(dx+nx*1.0,dy+ny*1.0)): nx,ny=-nx,-ny
  inward=(nx,ny); ux,uy=math.cos(fa),math.sin(fa)
  items=[]; reserved=[]
  def add(typ,x,y,a,label=None,w=None,dd=None,h=None,face=None,group=None):
    m=MOD[typ]; w=w or m[0]; dd=dd or m[1]; h=h or m[2]
    it=dict(id=f'{typ}_{len(items)+1:02d}',종류=typ,이름=label or typ,x=round(x,3),y=round(y,3),각도=round(a,4),폭=round(w,3),깊이=round(dd,3),높이=h)
    if face is not None: it['정면각']=round(face,4)
    if group: it['묶음']=group
    items.append(it); return it
  # 다른 문(창고 문)
  sdoors=[(X-260,18-Z,w) for X,Z,a,w,k,i in d['doors'] if P.exterior.distance(Point(X-260,18-Z))<0.4 and math.dist((X-260,18-Z),(dx,dy))>1.0]
  # 1) 앞면: 입구 대표 진열(포컬) + 마네킹 받침(입구 양옆 1.5 m 비움)
  fx,fy=dx+nx*tp['포컬_거리'],dy+ny*tp['포컬_거리']
  foc=add(tp['포컬'],fx,fy,fa,'입구 대표 진열(포컬)')
  reserved.append(rect(fx,fy,fa,foc['폭'],foc['깊이']).buffer(CB['foc']))
  mq=[]
  fronts=[b for b in bs if b['front']]
  fronts.sort(key=lambda b:math.dist((b['x'],b['y']),(dx,dy)))
  fo=[]
  PW={1:0.9,2:1.4,3:1.8,4:2.4,5:2.8}
  plats=st.get('앞마네킹',[tp['마네킹_받침당']]*(2*tp['마네킹받침_한쪽']) if tp['마네킹_받침당'] else [])
  mkind=st.get('마네킹종류','전신 마네킹')
  def place_front(typ,w,dd,side_pref,label,mcount=0):
    for side in (side_pref,-side_pref):
      for b in fronts:
        sd=1 if (b['x']-dx)*ux+(b['y']-dy)*uy>0 else -1
        if sd!=side: continue
        if math.dist((b['x'],b['y']),(dx,dy))<dw/2+1.5+w/2: continue
        a=math.atan2(b['ty'],b['tx'])
        for off in (0.25+dd/2,0.45+dd/2,0.7+dd/2):
          x=b['x']+b['nx']*off; y=b['y']+b['ny']*off
          R=rect(x,y,a,w,dd)
          if not P.buffer(-0.05).contains(R): continue
          if any(o.intersects(R.buffer(0.5)) for o in fo): continue
          if any(rect(i['x'],i['y'],i['각도'],i['폭'],i['깊이']).buffer(0.6).intersects(R) for i in items): continue
          face=math.atan2(-b['ny'],-b['nx'])
          it=add(typ,x,y,a,label,w=w,dd=dd,face=face,group='앞 무리' if mcount else '앞면')
          if mcount: it['마네킹수']=mcount; it['마네킹종류']=mkind
          fo.append(R); reserved.append(R.buffer(CB['mq'])); return it
    return None
  for j,n in enumerate(plats):
    place_front('마네킹받침',PW.get(n,2.8),0.9,(-1,1)[j%2],f'{mkind} {n}(복도 봄)',n)
  for typ,cnt in tp['앞면']:
    if typ=='마네킹받침': continue
    for j in range(2*cnt):
      place_front(typ,MOD[typ][0],MOD[typ][1],(-1,1)[j%2],'쇼윈도 '+typ+'(복도 봄, 1.2 m 이하)')
  reserved.append(Point(dx,dy).buffer(dw/2+CB['door']))
  # 입구 들어오는 길(주 동선) 1.8 m — 포컬 둘레로 갈라짐
  # 2) 계산대: 문에서 가장 먼 벽(안쪽 법선 쪽)에 — 창고문 있으면 그 옆
  back=[b for b in bs if not b['front']]
  def proj(b): return (b['x']-dx)*nx+(b['y']-dy)*ny
  far=max(proj(b) for b in back)
  cand=[b for b in back if proj(b)>far-tp['계산대_뒤범위']]
  if sdoors:
    sx,sy,_=sdoors[0]; cand.sort(key=lambda b:abs(math.dist((b['x'],b['y']),(sx,sy))-2.6))
  else:
    cand.sort(key=lambda b:-abs((b['x']-dx)*ux+(b['y']-dy)*uy))  # 옆쪽 구석으로
  cash=None
  cw,cd=MOD[tp['계산대']][:2]
  for b in cand:
    a=math.atan2(b['ty'],b['tx']); x=b['x']+b['nx']*(1.0+cd/2); y=b['y']+b['ny']*(1.0+cd/2)
    R=rect(x,y,a,cw,cd)
    if P.buffer(-0.1).contains(R.buffer(0.4)) and not any(r.intersects(R) for r in reserved):
      cash=add(tp['계산대'],x,y,a,'계산대(포장대 포함, 직원 뒤 1.0 m)',face=math.atan2(b['ny'],b['nx'])); break
  if cash:
    reserved.append(rect(cash['x'],cash['y'],cash['각도'],cw+0.6,cd).buffer(CB['cash']))
  # 3) 탈의실 / 상담석
  def wall_block(typ,n,label,avoid):
    w,dd=MOD[typ][:2]; W=n*w
    best=None
    for b in back:
      a=math.atan2(b['ty'],b['tx']); x=b['x']+b['nx']*(dd/2+0.05); y=b['y']+b['ny']*(dd/2+0.05)
      R=rect(x,y,a,W,dd)
      if not P.buffer(-0.02).contains(R): continue
      if any(r.intersects(R) for r in reserved): continue
      if any(math.dist((x,y),q)<av for q,av in avoid): continue
      if any(math.dist((x,y),(sx,sy))<1.6+W/2 for sx,sy,_ in sdoors): continue
      score=proj(b)
      if best is None or score>best[0]: best=(score,x,y,a)
    if best:
      _,x,y,a=best; it=add(typ,x,y,a,label,w=W); reserved.append(rect(x,y,a,W,dd).buffer(CB['fit'])); return it
  if tp.get('탈의실',0):
    av=[((cash['x'],cash['y']),3.0)] if cash else []
    wall_block('탈의실',tp['탈의실'],f'탈의실 {tp["탈의실"]}칸(앞 거울·1.5 m 비움)',av)
  # 4) 벽 진열: 앞면 아닌 벽 전부, 창고문·계산대·탈의실 자리 빼고
  wt=tp['벽']; wd=max(MOD[t][1] for t,_ in wt)
  walls=[]
  # 문 축이 뒤벽에 닿는 곳 = 브랜드 대표 벽
  hit=None
  for b in back:
    vx,vy=b['x']-dx,b['y']-dy
    if abs(vx*ux+vy*uy)<0.6 and (hit is None or proj(b)>proj(hit)): hit=b
  i=0; s_acc=0
  occ=[]
  seq=back[:]
  for b in seq:
    a=math.atan2(b['ty'],b['tx'])
    typ=wt[min(len(wt)-1,int((len(walls)/max(1,tp['벽_예상']))*len(wt)))][0] if False else None
    w=1.2
    x=b['x']+b['nx']*(wd/2+0.04); y=b['y']+b['ny']*(wd/2+0.04)
    R=rect(x,y,a,w,wd)
    if not P.buffer(-0.01).contains(R): continue
    if any(o.intersects(R) for o in occ): continue
    if any(rect(it['x'],it['y'],it['각도'],it['폭'],it['깊이']).buffer(0.25).intersects(R) for it in items): continue
    if Point(dx,dy).buffer(dw/2+0.6).intersects(R): continue
    if any(math.dist((b['x'],b['y']),(sx,sy))<sw/2+0.9 for sx,sy,sw in sdoors): continue
    occ.append(R.buffer(-0.02)); walls.append((x,y,a,b))
  # 종류는 벽을 따라 비율대로 차례로(구역별로 한 종류씩 — 섞어 흩뿌리지 않음)
  tot=len(walls); cum=0; k=0
  bounds=[]; acc=0
  for t,r in wt: acc+=r; bounds.append((acc,t))
  hitdone=False
  for j,(x,y,a,b) in enumerate(walls):
    fr=(j+.5)/max(1,tot)
    typ=[t for acc,t in bounds if fr<=acc+1e-9][0]
    lab=typ
    if hit is not None and math.dist((b['x'],b['y']),(hit['x'],hit['y']))<1.3:
      typ=tp.get('대표벽',typ); lab='브랜드 대표 벽(문에서 정면, 로고+대표 상품)' if not hitdone else '대표벽'; hitdone=True
    add(typ,x,y,a,lab,face=math.atan2(b['ny'],b['nx']),group='벽')
  # 5) 섬 진열: 줄(같은 각도) 위를 0.3 m씩 밀며 탐욕으로 채움 — 묶음끼리 통로 aisle 이상
  wallband=wd+tp['벽앞_통로']
  aisle=tp['섬사이_통로']
  Rg=P.buffer(-wallband)
  for it in items: Rg=Rg.difference(rect(it['x'],it['y'],it['각도'],it['폭'],it['깊이']).buffer(aisle))
  for r in reserved: Rg=Rg.difference(r)
  for sx,sy,sw in sdoors: Rg=Rg.difference(Point(sx,sy).buffer(2.0))
  isl=tp['섬']
  arc=st.get('곡선')
  SEC=1.2  # 묶음 사이 부 통로
  from shapely.prepared import prep
  pRg=prep(Rg)
  def try_cluster(cx,cy,a,typ,n,gap,placed):
    if not pRg.contains(Point(cx,cy)): return None
    w,dd=MOD[typ][:2]
    us=[(k-(n-1)/2)*(w+gap) for k in range(n)]
    Rs=[rect(cx+math.cos(a)*u,cy+math.sin(a)*u,a,w,dd) for u in us]
    hull=unary_union(Rs).convex_hull
    if pRg.contains(hull) and not any(hull.intersects(p) for p in placed): return Rs,hull
    return None
  best=None
  for ph in [0,.4,.8]:
    cl=[]; placed=[]
    if not arc:
      lines=[]
      for rv in range(40):
        typ,n,gap=isl[rv%len(isl)]; dd=MOD[typ][1]
        lines.append((rv,typ,n,gap,dd))
      for rot in (0,1):
        aa=fa+rot*math.pi/2
        ax_u=(math.cos(aa),math.sin(aa)); ax_v=(-ax_u[1],ax_u[0])
        if (ax_v[0]*nx+ax_v[1]*ny)<0: ax_v=(-ax_v[0],-ax_v[1])
        ve=-25.0+ph; li=0
        while li<len(lines) and ve<30:
          rv,typ,n,gap,dd=lines[li]
          v=ve+dd/2; got=False
          for nn in range(n,0,-1):
            if nn<n and not got and not small: break
            for k in range(-90,90):
              u=k*0.3
              cx=dx+ax_v[0]*v+ax_u[0]*u; cy=dy+ax_v[1]*v+ax_u[1]*u
              r=try_cluster(cx,cy,aa,typ,nn,gap,placed)
              if r: placed.append(r[1].buffer(SEC-0.01)); cl.append((cx,cy,aa,typ,nn,gap,rv)); got=True
          if got: ve=v+dd/2+aisle; li+=1
          else: ve+=0.3
    else:
      cxc,cyc=arc
      g=[Rg] if Rg.geom_type=='Polygon' else list(getattr(Rg,'geoms',[]))
      rr=[math.dist((cxc,cyc),c) for q in g if q.geom_type=='Polygon' for c in q.exterior.coords]
      if not rr: break
      re_=min(rr)+ph*0.5; rv=0
      while re_<max(rr):
        typ,n,gap=isl[rv%len(isl)]; w,dd=MOD[typ][:2]
        r=re_+dd/2; got=False
        steps=int(2*math.pi*r/0.3)
        angs=[math.atan2(c[1]-cyc,c[0]-cxc) for q in g if q.geom_type=='Polygon' for c in q.exterior.coords][::3]
        okang=[any(abs(math.remainder(k*2*math.pi/steps-math.pi-aa,2*math.pi))<0.3 for aa in angs) for k in range(steps)]
        for nn in range(n,0,-1):
          if nn<n and not got and not small: break
          for k in range(steps):
            t=k*2*math.pi/steps-math.pi
            if not okang[k]: continue
            cx,cy=cxc+r*math.cos(t),cyc+r*math.sin(t); a=t+math.pi/2
            rr2=try_cluster(cx,cy,a,typ,nn,gap,placed)
            if rr2: placed.append(rr2[1].buffer(SEC-0.01)); cl.append((cx,cy,a,typ,nn,gap,rv)); got=True
        if got: re_=r+dd/2+aisle; rv+=1
        else: re_+=0.3
    score=sum(c[4]*MOD[c[3]][0]*MOD[c[3]][1] for c in cl)
    if best is None or score>best[0]: best=(score,cl)
  ncons=tp.get('상담석',0)
  clusters=list(best[1]) if best else []
  # 상담석: 뒤쪽 묶음을 상담석으로 바꿈(계산대 가까운 순)
  if ncons and cash:
    clusters.sort(key=lambda c:math.dist((c[0],c[1]),(cash['x'],cash['y'])))
  gi=0
  inner=st.get('안쪽마네킹',0)
  if inner and clusters:
    cen=P.centroid
    k=min(range(len(clusters)),key=lambda i:math.dist((clusters[i][0],clusters[i][1]),(cen.x,cen.y)))
    cx,cy,a,typ,n,gap,rv=clusters.pop(k)
    f1=a+math.pi/2; f2=a-math.pi/2
    face=f1 if math.cos(f1)*(dx-cx)+math.sin(f1)*(dy-cy)>0 else f2
    it=add('마네킹받침',cx,cy,a,f'안쪽 {mkind} {inner}(입구 쪽 봄)',w=PW.get(inner,2.8),dd=0.9,face=face,group='안쪽 무리'); it['마네킹수']=inner; it['마네킹종류']=mkind
  for c in clusters:
    cx,cy,a,typ,n,gap,rv=c
    if ncons>0:
      ncons-=1; add('상담석',cx,cy,a,'상담석(의자 2~3, 거울)',group=f'상담'); continue
    gi+=1
    w=MOD[typ][0]
    for k in range(n):
      u=(k-(n-1)/2)*(w+gap)
      add(typ,cx+math.cos(a)*u,cy+math.sin(a)*u,a,typ,group=f'섬{gi}')
  # 판정 숫자
  foot=unary_union([rect(i['x'],i['y'],i['각도'],i['폭'],i['깊이']) for i in items])
  cover=foot.intersection(P).area/P.area
  nm=sum(i.get('마네킹수',0) for i in items)
  angs=set()
  for i in items:
    if i.get('묶음','').startswith('섬'): angs.add(round(i['각도']%math.pi,2))
  res=dict(층=fl,칸=sid,브랜드=s['name'],업종틀=st['틀'],매장종류=st['종류'],면적_m2=round(P.area,1),
           문=dict(x=dx,y=dy,폭=dw,정면각=round(fa,4),안쪽=[round(nx,3),round(ny,3)]),
           배치방식='곡선 따라(중심 %.1f,%.1f)'%arc if arc else '문 정면 기준 직교 격자(0°/90°)',
           집기=items,
           숫자=dict(집기수=len(items),마네킹=nm,벽진열=sum(1 for i in items if i.get('묶음')=='벽'),
                    섬묶음=gi,섬집기=sum(1 for i in items if i.get('묶음','').startswith('섬')),
                    집기가_덮은_바닥비율=round(cover,3),목표_덮은비율=tp['덮은비율'],
                    섬_각도종류=len(angs) if not arc else '곡선 접선(줄마다 같은 반지름)'),
           지금_a21=dict(집기수=len(s['fixtures'])))
  try:
    import shapely
    holes=P.difference(foot)
    mic=shapely.maximum_inscribed_circle(holes,0.05)
    res['숫자']['가장_큰_빈_원_지름_m']=round(2*mic.length,2)
  except Exception as e: res['숫자']['가장_큰_빈_원_지름_m']=None
  cardp='/home/claude/factory-sim/docs/dept/브랜드정체성/'+st.get('카드','')
  if st.get('카드') and os.path.exists(cardp):
    cj=json.load(open(cardp)); res['브랜드카드']=dict(파일='docs/dept/브랜드정체성/'+st['카드'],진열=cj.get('진열'))
  res['마네킹']=[dict(x=i['x'],y=i['y'],수=i['마네킹수'],종류=i.get('마네킹종류'),보는각=i['정면각'],묶음=i['묶음']) for i in items if i.get('마네킹수')]
  res['_Rg']=Rg
  return res,P,allp,s,bs

COL={'벽장(유리)':'#7fa7c9','벽선반(가방)':'#b08a5a','벽행거':'#c9a07f','벽선반':'#d9b98f','신발벽':'#a3866a','브랜드대표벽':'#5a3d2b',
 '진열장(유리)':'#9cc3e0','시계진열장':'#5f8fb5','보석카운터':'#4b78a0','테이블(가방)':'#cfa77a','네스팅테이블':'#d8b88d','일자행거':'#e6b8a2','사방행거':'#e0a48a','평대':'#ecd2a8','이단평대':'#e3c08a',
 '신발평대':'#c7a98a','신는의자':'#8f7f74','마네킹받침':'#e05a5a','포컬테이블':'#f0a030','포컬받침':'#f0a030','계산대':'#3c3c3c','포장계산대':'#3c3c3c','탈의실':'#9b7bb5','상담석':'#6a9a6a','트렁크받침':'#7a5034','스카프테이블':'#d6a0a8'}

def draw(res,P,allp,s,bs,path):
  fig,ax=plt.subplots(figsize=(11,11))
  minx,miny,maxx,maxy=P.bounds; pad=4
  for i,k,nm,p in allp:
    if p.intersects(sbox(minx-pad,miny-pad,maxx+pad,maxy+pad)) and i!=res['칸']:
      g=[p] if p.geom_type=='Polygon' else list(p.geoms)
      for q in g:
        xs,ys=q.exterior.xy; ax.fill(xs,ys,color='#d8d8d8' if k!='wall' else '#9a9a9a',ec='#777',lw=.5)
        c=q.representative_point()
        if k!='wall' and minx-pad<c.x<maxx+pad and miny-pad<c.y<maxy+pad: ax.text(c.x,c.y,nm[:14],fontsize=6,color='#555',ha='center')
  xs,ys=P.exterior.xy; ax.fill(xs,ys,color='#faf6ee',ec='k',lw=1.5)
  for b in bs:
    if b['front']: ax.plot([b['x']-b['tx']*b['L']/2,b['x']+b['tx']*b['L']/2],[b['y']-b['ty']*b['L']/2,b['y']+b['ty']*b['L']/2],color='#2a7de1',lw=4,alpha=.6)
  Rg=res.pop('_Rg',None)
  if Rg is not None and DEBUG:
    for q in ([Rg] if Rg.geom_type=='Polygon' else list(getattr(Rg,'geoms',[]))):
      if q.geom_type=='Polygon': xs,ys=q.exterior.xy; ax.fill(xs,ys,color='#8f8',alpha=.3)
  # 지금 집기(회색 점선)
  for f in s['fixtures']:
    R=rect(f[2],f[3],f[4],f[5],f[6]); xs,ys=R.exterior.xy; ax.plot(xs,ys,color='#999',lw=.6,ls=':')
  for it in res['집기']:
    R=rect(it['x'],it['y'],it['각도'],it['폭'],it['깊이']); xs,ys=R.exterior.xy
    c=COL.get(it['종류'],'#bbb')
    if it['이름'].startswith('브랜드 대표 벽'): c=COL['브랜드대표벽']
    ax.fill(xs,ys,color=c,ec='k',lw=.6,alpha=.95)
    if '정면각' in it and it['종류'] in('마네킹받침',):
      fa=it['정면각']; n=it.get('마네킹수',2)
      for k in range(n):
        u=(k-(n-1)/2)*min(0.6,(it['폭']-0.3)/max(1,n-1)); px=it['x']+math.cos(it['각도'])*u; py=it['y']+math.sin(it['각도'])*u
        ax.add_patch(plt.Circle((px,py),.2,color='#fff',ec='#b00',lw=1.2,zorder=5))
        ax.annotate('',xy=(px+math.cos(fa)*.6,py+math.sin(fa)*.6),xytext=(px,py),arrowprops=dict(arrowstyle='->',color='#b00',lw=1.4),zorder=6)
  # 이름(종류별 하나만 크게, 나머지 짧게)
  seen=set()
  for it in res['집기']:
    key=it['이름']
    big=it['종류'] in ('계산대','포장계산대','탈의실','상담석','마네킹받침') or key.startswith('입구') or key.startswith('브랜드')
    short={'벽장(유리)':'벽장','벽선반(가방)':'가방벽','벽행거':'옷벽','벽선반':'선반벽','신발벽':'신발벽','진열장(유리)':'유리장','시계진열장':'시계장','보석카운터':'보석','테이블(가방)':'가방대','네스팅테이블':'겹탁자','일자행거':'행거','사방행거':'사방','평대':'평대','이단평대':'2단대','신발평대':'신발대','신는의자':'의자','트렁크받침':'트렁크','스카프테이블':'스카프','작은계산대':'계산'}.get(it['종류'],'')
    if it['이름']=='대표벽': short='대표벽'; big=False
    if big: ax.text(it['x'],it['y'],key,fontsize=7.5,ha='center',va='center',weight='bold',color='#111',bbox=dict(fc='white',ec='none',alpha=.75,pad=.5),zorder=8)
    elif short: ax.text(it['x'],it['y'],short,fontsize=5.5,ha='center',va='center',rotation=math.degrees(it['각도'])%180 if 0<math.degrees(it['각도'])%180<90 or True else 0,rotation_mode='anchor',zorder=7)
  dx,dy=res['문']['x'],res['문']['y']; nx,ny=res['문']['안쪽']
  ax.annotate('입구',xy=(dx+nx*1.2,dy+ny*1.2),xytext=(dx-nx*2.2,dy-ny*2.2),arrowprops=dict(arrowstyle='-|>',color='#0a0',lw=3),fontsize=12,color='#0a0',weight='bold',ha='center')
  q=res['숫자']
  ax.set_title(f"{res['층']} {res['브랜드']} ({res['칸']}) — {res['매장종류']} · {res['면적_m2']}㎡ · 틀: {res['업종틀']}\n"
               f"집기 {q['집기수']}(지금 a21 {res['지금_a21']['집기수']}) · 마네킹 {q['마네킹']} · 벽 {q['벽진열']} · 섬 {q['섬묶음']}묶음/{q['섬집기']}개 · 바닥 덮음 {q['집기가_덮은_바닥비율']*100:.0f}% (목표 {q['목표_덮은비율']}) · 가장 큰 빈 원 {q.get('가장_큰_빈_원_지름_m')} m\n"
               "파란 굵은 선 = 복도 쪽 앞면(유리) · 회색 점선 = 지금 a21 집기 · 빨간 원·화살표 = 마네킹과 보는 쪽",fontsize=10)
  ax.set_xlim(minx-pad,maxx+pad); ax.set_ylim(miny-pad,maxy+pad); ax.set_aspect('equal')
  ax.text(maxx+pad-0.3,maxy+pad-0.6,'↑ 북',fontsize=10,ha='right')
  ax.plot([minx-pad+.5,minx-pad+5.5],[miny-pad+.6]*2,'k-',lw=3); ax.text(minx-pad+3,miny-pad+.9,'5 m',ha='center',fontsize=9)
  ax.set_xticks([]); ax.set_yticks([])
  plt.savefig(path,dpi=110,bbox_inches='tight'); plt.close()

if __name__=='__main__':
  allres=[]
  only=sys.argv[2:] 
  for (fl,sid),st in STORE.items():
    if only and sid not in only: continue
    res,P,allp,s,bs=run(fl,sid)
    nm=res['브랜드'].replace('É','E').replace('È','E')
    suf='' if sum(1 for (f2,s2),v in STORE.items() if f2==fl and v['이름']==st['이름'])==1 else '_'+sid
    base=f"{OUT}/{fl.replace('F','층')}_{nm}{suf}"
    Rg=res.pop('_Rg',None)
    json.dump(res,open(base+'.json','w'),ensure_ascii=False,indent=1)
    res['_Rg']=Rg
    draw(res,P,allp,s,bs,base+'.png')
    q=res['숫자']; print(fl,sid,res['브랜드'],res['면적_m2'],'items',q['집기수'],'mq',q['마네킹'],'wall',q['벽진열'],'isl',q['섬묶음'],q['섬집기'],'cover',q['집기가_덮은_바닥비율'],res['배치방식'])
    allres.append(res)
