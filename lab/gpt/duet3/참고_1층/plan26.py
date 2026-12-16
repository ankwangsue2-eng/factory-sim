# 26차 — 북쪽 띠 + 영화관 + 광수 추가 지적(곡벽 틈 0, 정문 양옆 대칭, 작은 방 벽에 붙이기)
import os, json, copy, math, numpy as np, shapely
_HERE='/home/claude/review/회의/26차_북쪽띠_영화관/그림'
os.chdir('/home/claude/review/회의/25차_에스컬배치_전시/그림/')
exec(open('plan2.py').read())
os.chdir(_HERE)
from shapely.geometry import Polygon, box, Point, LineString
from shapely.ops import unary_union
ARC=json.load(open('/home/claude/review/영화관검사/arc.json'))['arc']
CIN=Polygon([(280,-44),(320,-44)]+[tuple(p) for p in ARC[::-1]]).buffer(0)   # a19 영화관 1~3층 바닥(남쪽 곡벽)
C0=(300,-15)

def clean(g): return g.buffer(.02,join_style=2).buffer(-.02,join_style=2)

def rooms_all(R):
  D={}
  for k in ('S','G','CU','core'):
    for n,q in R[k].items(): D[(k,n)]=q
  for k in ('hall','EVH','LOB'):
    if R.get(k) is not None and not R[k].is_empty: D[(k,k)]=R[k]
  for i,p in enumerate(R.get('pop',[])): D[('pop',i)]=p
  for n,q in R.get('X',{}).items(): D[('X',n)]=q
  return D

def leftover(R):
  D=rooms_all(R)
  used=unary_union([R['Y'],CIN,FH,R['ESC']]+list(D.values())+R.get('WALL',[]))
  return clean(outer.difference(used))

def is_rect(R,k):
  if not R.get('rectrule'): return False
  n=str(k[1])
  return (k[0]=='core' and any(w in n for w in ('EV','계단','부속','승강장'))) or (k[0]=='X' and 'EV 홀' in n)
def radial_fill(R,res=0.1):
  """남은 틈을 바깥(곡벽)에서 안쪽(C0)으로 쏜 선이 처음 만나는 방에 붙임 → 모든 방이 곡벽까지."""
  D=rooms_all(R); keys=[k for k in D if not is_rect(R,k)]
  L=leftover(R)
  if L.area<0.05: return 0.0
  x0,z0,x1,z1=outer.bounds
  xs=np.arange(x0,x1+res,res); zs=np.arange(z0,z1+res,res)
  XX,ZZ=np.meshgrid(xs,zs)
  lab=np.full(XX.shape,-1,int)
  for i,k in enumerate(keys): lab[shapely.contains_xy(D[k],XX,ZZ)]=i
  for k in D:
    if is_rect(R,k): lab[shapely.contains_xy(D[k],XX,ZZ)]=-4
  lab[shapely.contains_xy(R['Y'],XX,ZZ)]=-2
  lab[shapely.contains_xy(unary_union([CIN,FH,R['ESC']]),XX,ZZ)]=-3
  m=shapely.contains_xy(L,XX,ZZ)
  pz,px=np.where(m); P=np.c_[xs[px],zs[pz]]
  d=np.array(C0)-P; dist=np.linalg.norm(d,axis=1); u=d/dist[:,None]
  hit=np.full(len(P),-9,int)
  for s in np.arange(res,40,res/2):
    q=P+u*s
    ix=np.clip(((q[:,0]-x0)/res).round().astype(int),0,len(xs)-1); iz=np.clip(((q[:,1]-z0)/res).round().astype(int),0,len(zs)-1)
    l=lab[iz,ix]; todo=(hit==-9)&(l!=-1)
    hit[todo]=l[todo]
    if (hit!=-9).all(): break
  # 복도·영화관에 먼저 닿은 칸 → 가장 가까운 방
  for j in np.where(hit<0)[0]:
    if R.get('rectrule') and hit[j]==-4: hit[j]=-1; continue
    p=Point(P[j]); hit[j]=min(range(len(keys)),key=lambda i:D[keys[i]].distance(p))
  got=0.0
  for i,k in enumerate(keys):
    sel=P[hit==i]
    if len(sel)==0: continue
    cells=unary_union([box(a-res/2-.01,b-res/2-.01,a+res/2+.01,b+res/2+.01) for a,b in sel])
    add=cells.intersection(L.buffer(.15)).intersection(outer)
    kk,n=k
    tgt=R[kk] if kk in('hall','EVH','LOB') else (R['pop'] if kk=='pop' else R[kk])
    other=unary_union([R['Y'],CIN,FH,R['ESC']]+[D[o] for o in D if o!=k])
    new=clean(unary_union([D[k],add]).difference(other).intersection(outer))
    new=max(pieces(new),key=lambda g:g.area) if new.geom_type=='MultiPolygon' else new
    got+=new.area-D[k].area
    if kk in('hall','EVH','LOB'): R[kk]=new
    elif kk=='pop': R['pop'][n]=new
    else: R[kk][n]=new
  return got

def make(v):
  R=plan2(); R=copy.deepcopy(R)
  R['Y']=R['Y'].difference(CIN)
  R['X']={}; R['notes']=[]
  band=R['G'].pop('구조 띠 1 m(못 다님)'); R['G']['구조 띠(서)']=box(279,-28,280,-13); R['G']['구조 띠(동)']=box(320,-28,321,-13)
  if v=='지금':
    return R
  core=R['core']
  # ---------- 북쪽 띠 ----------
  for n in ('A:고객 EV 3','A:고객 EV 4','B:고객 EV 3','B:고객 EV 4'): core.pop(n)
  for n in [k for k in core if k.startswith(('DS-','PS-'))]: core.pop(n)       # 0.8㎡ 샤프트는 화장실·EV 뒤 설비에 흡수
  G=R['G']; G.pop('방재센터·직원·설비 창고'); G.pop('전시 준비 창고·직원·설비')
  evh=box(286.3,-58.7,289.3,-47.6); R['X']['손님 EV 홀(서)']=evh; R['X']['손님 EV 홀(동)']=M(evh)            # 손님 EV 홀(폭 3.0 m, 남쪽 끝이 고리 복도로 열림)
  CR=unary_union(list(core.values()))
  R['hall']=outer.intersection(box(289.3,-61,310.7,-47.6)).difference(CR)
  bw=outer.intersection(box(264,-61,269.0,-44.6)).difference(unary_union([CR,R['Y']]+list(R['S'].values())+list(G.values())))
  bw=max(pieces(bw),key=lambda g:g.area)
  G['방재센터·보안·직원 출입']=bw; G['전시 준비·반입 창고']=M(bw)
  # ---------- 남쪽: 정문 홀 양옆 대칭 코어 ----------
  for n in ('S:고객 EV 1','S:고객 EV 2','S:계단','S:피난 출구(공원 쪽)','SW:장애인·가족 겸용 화장실(남측)'): core.pop(n)
  wc=G.pop('장애인 화장실'); G['장애인 WC·청소창고(서)']=box(269.1,-47.6,274.5,-44.6); G['장애인 WC·청소창고(동)']=M(box(269.1,-47.6,274.5,-44.6))
  if v in('안2v2','안2v3'):   # 팀장 좌표: 정면 z 18.2, x 284.5~295.05 = [장애인WC 3.25 | 부속·계단 3.8 | EV 3.5]
    zc=outer.intersection(box(284.5,26.45,295.05,31))
    # 광수 규칙(12:3x): 다른 방을 지나 들어가는 방 금지 → EV 뒤는 피난출구 홀에, WC 뒤는 QUIVELLE 매장 창고에 합침
    blk={'S:고객 EV(서)':box(291.55,18.2,295.05,21.2),
         'S:계단·부속실(서)':box(287.75,18.2,291.55,26.45),
         'S:장애인 WC(서)':box(284.5,18.2,287.75,21.4),
         'S:피난 출구(서)':unary_union([zc,box(291.55,21.2,295.05,26.45)])}
    QADD=box(284.5,21.4,287.75,26.45).union(outer.intersection(box(284.5,26.45,287.75,31)))
    blk['S:피난 출구(서)']=blk['S:피난 출구(서)'].difference(QADD)
  else:
    blk={'S:고객 EV(서)':box(291.55,18.2,295.05,22.6),'S:장애인 WC(서)':box(288.3,18.2,291.55,22.6),
       'S:계단(서)':box(286.8,22.6,295.05,26.4),'S:피난 출구(서)':outer.intersection(box(286.8,26.4,295.05,31))}
  for n,q in list(blk.items()):
    core[n]=q; core[n.replace('(서)','(동)')]=M(q)
  CR=unary_union(list(core.values())); R['CR']=CR
  # 서쪽 남 사분면: 고객 시설 3칸 = 곡벽에서 복도까지 한 줄씩(떠 있는 칸 0)
  Yw=R['Y'].intersection(box(250,-70,300,40)); Yw=Yw.difference(box(264,18.2,288.3,31))   # 남서 복도 꼬리 → 고객센터
  Y=unary_union([Yw,M(Yw)]).difference(unary_union([CR,FH,CIN]))
  shopsS=unary_union([R['S']['QUIVELLE'],R['S']['ONYVÈRE']])
  BZ=outer.intersection(box(264,9,295.05,31)).difference(unary_union([Y,shopsS,CR,FH]+list(G.values())))
  BZ=max(pieces(clean(BZ)),key=lambda g:g.area)
  # 복도 쪽 정면을 곧게: 고객센터 앞 남는 복도 조각도 BZ에 (복도 폭은 아래서 검사)
  fr=BZ.boundary.intersection(Y.buffer(.12)); fr=max(getattr(fr,'geoms',[fr]),key=lambda s:s.length); fx0,_,fx1,_=fr.bounds     # 복도에 닿는 정면 X 범위
  if v in('안2v2','안2v3'):
    # 복도가 코어 정면(z 18.2, x 284.5~295.05)까지 오게
    Y=unary_union([Y,box(284.5,9,295.05,18.2).difference(unary_union([CIN,FH,CR]))]); Y=unary_union([Y,M(Y)])
    BZ=max(pieces(clean(BZ.difference(Y))),key=lambda g:g.area)
    # 파란 칸 한 덩어리: 정면 x 281~284.5, 넓이 35~40㎡ → 나머지는 QUIVELLE
    for zb in np.arange(19,26,.1):
      blue=clean(BZ.intersection(box(279.5,0,284.5,zb)))
      if blue.area>=37.5: break
    R['CU']={'고객센터·유모차·수유실':blue}
    R['S']['QUIVELLE']=max(pieces(clean(unary_union([R['S']['QUIVELLE'],BZ.difference(blue.buffer(.01)),QADD.intersection(outer)]))),key=lambda g:g.area)
    R['S']['TALVÉO']=M(R['S']['QUIVELLE'])
    R['LOB']=None
    R['pop']=[clean(M(blue))]
    # 북서·북동 모서리: 화장실·직원 EV·방재센터가 자기 문으로 들어가게 '화장실 앞 복도' + W2·W3 EV 홀
    for side in ('(서)','(동)'): G.pop('장애인 WC·청소창고'+side,None)
    stub=unary_union([box(267.2,-47.6,274.6,-44.6),box(264.0,-44.6,268,-41.6)])
    # 장애인 WC는 화장실 코어 안(남자·장애인), 청소도구는 방재센터 구석 방에 → 떠 있는 작은 방 0
    for a,b in (('A:남자 화장실','A:남자·장애인 화장실'),('B:남자 화장실','B:남자·장애인 화장실')): core[b]=core.pop(a)
    G['방재센터·보안·청소창고']=G.pop('방재센터·보안·직원 출입'); G['전시 준비·반입 창고']=G['전시 준비·반입 창고']
    R['S']['VALDREN']=max(pieces(clean(R['S']['VALDREN'].difference(stub.buffer(.01)))),key=lambda g:g.area); R['S']['ORLAVIN']=M(R['S']['VALDREN'])
    CR=unary_union(list(core.values())); R['CR']=CR
    Y=unary_union([Y,stub,M(stub)]).difference(unary_union([CR]+list(G.values())))
    R['Y']=Y; R['G']=G
    # 복도 폭: 영화관 벽에서 3.0 m 안은 매장·방이 못 들어옴(ONYVÈRE·FERNOLÉ 튀어나온 벽)
    keep=unary_union([CR,R['ESC'],FH]+[q for k,q in G.items() if '구조 띠' in k])
    zone=CIN.buffer(3.0).intersection(outer).difference(unary_union([CIN,keep]))
    for D in (R['S'],R['CU'],R['X']):
      for n in list(D): D[n]=max(pieces(clean(D[n].difference(zone))),key=lambda g:g.area)
    R['pop']=[max(pieces(clean(p.difference(zone))),key=lambda g:g.area) for p in R['pop']]
    R['Y']=unary_union([R['Y'],zone.difference(unary_union([R['hall']]+list(R['X'].values())))])
    R['N_hall']=box(292,-44,308,-40); R['N_pop']=[box(282.5,-44,292,-40),box(308,-44,317.5,-40)]
    if v=='안2v3': v3_cores(R)
    radial_fill(R); snap(R); radial_fill(R); snap(R)
    if v=='안2v3': fix_left(R)
    return R
  a1=fx0+2.2; a2=a1+2.3
  cuts=[('고객센터·물품보관',264,a1),('유모차·휠체어 대여',a1,a2),('수유실',a2,295.05)]
  R['notes'].append(('정면',round(fx0,1),round(fx1,1)))
  R['CU']={n:clean(BZ.intersection(box(a,0,b,40))) for n,a,b in cuts}
  R['LOB']=None
  R['pop']=[clean(M(R['CU']['고객센터·물품보관']))]
  R['X']['안내·물품보관(동)']=clean(M(unary_union([R['CU']['수유실'],R['CU']['유모차·휠체어 대여']])))
  R['Y']=Y
  R['G']=G
  # ---------- 영화관 관계 ----------
  if v=='안2':
    # 영화관 북쪽 4 m 띠 = 북쪽 홀(전시) + 시네 굿즈 팝업 2칸, 셔터 줄 Z -40
    R['N_hall']=box(292,-44,308,-40); R['N_pop']=[box(282.5,-44,292,-40),box(308,-44,317.5,-40)]
  radial_fill(R); snap(R); radial_fill(R); snap(R)
  return R

def snap(R):
  """벽에서 0.5 m 안에 떠 있는 방은 벽까지 붙이고, 남은 얇은 조각은 가장 많이 맞닿은 방에 붙임"""
  ext=outer.exterior
  for k,q in list(rooms_all(R).items()):
    if is_rect(R,k): continue
    d=q.distance(ext)
    if 0.001<d<0.5:
      D=rooms_all(R); other=unary_union([R['Y'],CIN,FH,R['ESC']]+[D[o] for o in D if o!=k and (k[0]!='core' or o[0]=='core')])
      add=q.buffer(d+0.05,join_style=2).intersection(ext.buffer(d+0.02)).intersection(outer).difference(other)
      new=clean(q.union(add)); setr(R,k,new)
      if k[0]=='core':
        for o,qq in rooms_all(R).items():
          if o[0]!='core' and qq.intersects(new): setr(R,o,clean(qq.difference(new)))
  L=leftover(R)
  if R.get('rectrule'): return
  for g in pieces(L):
    D=rooms_all(R); best=max([o for o in D if not is_rect(R,o)],key=lambda o:g.buffer(.08).intersection(D[o]).area)
    if g.buffer(.08).intersection(D[best]).area>0: setr(R,best,clean(D[best].union(g.buffer(.03)).intersection(outer).difference(unary_union([R['Y'],CIN,FH]+[D[o] for o in D if o!=best]))))
def setr(R,k,new):
  if new.geom_type=='MultiPolygon': new=max(new.geoms,key=lambda g:g.area)
  kk,n=k
  if kk in('hall','EVH','LOB'): R[kk]=new
  elif kk=='pop': R['pop'][n]=new
  else: R[kk][n]=new
def gaps(R):
  """곡벽 앞 틈: 바깥벽 0.6 m 안에 남은 빈칸(방 아님)"""
  L=leftover(R)
  return [g for g in pieces(L) if g.area>0.05]

def floating(R):
  """방(복도·영화관 제외)이 바깥벽에도 코어 벽에도 안 닿으면 '떠 있음'"""
  D=rooms_all(R); CR=unary_union(list(R['core'].values())); out=[]
  ext=outer.exterior
  for k,q in D.items():
    if k[0]=='core': continue
    t_out=q.distance(ext)<0.05; t_core=q.difference(CR.buffer(-.01)).buffer(.06).intersects(CR) if not CR.is_empty else False
    if not(t_out or t_core): out.append((k,round(q.area,1)))
  # 코어 칸 중 곡벽 가까이(1.5 m 안) 있는데 그 사이가 빈칸(방 아님)인 것
  L=leftover(R)
  for n,q in R['core'].items():
    dd=q.distance(ext)
    if 0.05<dd<1.5 and L.intersection(q.buffer(dd+.1)).area>0.05: out.append((('core-곡벽앞',n),round(dd,2)))
  return out

def sym_err(R):
  D=rooms_all(R)
  U=unary_union(list(D.values())); return U.symmetric_difference(M(U)).area

EXIT_OK={'피난'}
def access(R):
  """방마다: 복도(Y)에 자기 문(0.9 m 이상)이 있는가. 예외: 피난출구 ← 계단. 반환 {key:(ok, 방식, 문 선분)}"""
  D=rooms_all(R); Y=unary_union([R['Y']]+[q for k,q in D.items() if 'EV 홀' in str(k[1])]); out={}
  for k,q in sorted(D.items(),key=lambda kv:0 if ('부속' in str(kv[0][1]) or '승강장' in str(kv[0][1])) else 1):
    if k[0]=='core' and k[1].startswith(('DS-','PS-')): continue
    e=q.boundary.intersection(Y.buffer(.12)); segs=[]
    for s_ in getattr(e,'geoms',[e]):
      if s_.geom_type!='LineString': continue
      cs=list(s_.coords)
      for a_,b_ in zip(cs,cs[1:]):            # 꺾인 선은 곧은 토막으로
        if segs and abs((segs[-1].coords[-1][0]-segs[-1].coords[0][0])*(b_[1]-a_[1])-(segs[-1].coords[-1][1]-segs[-1].coords[0][1])*(b_[0]-a_[0]))<1e-6 and segs[-1].coords[-1]==a_:
          segs[-1]=LineString([segs[-1].coords[0],b_])
        else: segs.append(LineString([a_,b_]))
    segs=[s_ for s_ in segs if s_.length>=.9]
    if segs: out[k]=(True,'복도',max(segs,key=lambda s:s.length)); continue
    if '피난' in str(k[1]):
      st=[o for o in D if '계단' in str(o[1]) and D[o].buffer(.12).intersection(q.boundary).length>=.9]
      if st: out[k]=(True,'계단→피난(예외)',D[st[0]].buffer(.12).intersection(q.boundary)); continue
    if '계단' in str(k[1]) or '비상용 EV' in str(k[1]):
      pre=str(k[1]).split(':')[0]; side=str(k[1])[-3:] if str(k[1]).endswith(')') else ''
      want='승강장' if '비상용 EV' in str(k[1]) else '부속실'
      vb=[o for o in D if o[0]=='core' and str(o[1]).startswith(pre+':') and want in str(o[1]) and (not side or str(o[1]).endswith(side)) and not ('비상' in str(o[1]) and want=='부속실')]
      vb=[o for o in vb if o in out and out[o][0] and D[o].buffer(.12).intersection(q.boundary).length>=.9]
      if vb: out[k]=(True,'승강장→비상 EV' if want=='승강장' else '부속실→계단',D[vb[0]].buffer(.12).intersection(q.boundary)); continue
    out[k]=(False,'길 없음',None)
  return out

def v3_cores(R):
  """EV·계단 = 직사각형. 비상용 EV는 자기 승강장(계단 부속실과 따로). 손님 EV는 복도·EV 홀에 바로."""
  R['rectrule']=True; c=R['core']
  for P,f in (('A',lambda g:g),('B',M)):
    for n in [k for k in c if k.startswith(P+':') and any(w in k for w in ('계단','부속','비상'))]: c.pop(n)
    c[P+':비상용 승강장']=f(box(275.2,-51.6,279.2,-47.6))          # 16㎡, 복도에 문
    c[P+':비상용 EV']=f(box(275.2,-57.2,279.2,-51.6))              # 소방·침대 겸용 큰 승강로
    c[P+':계단 부속실']=f(box(279.2,-49.8,283.2,-47.6))             # 복도에 문
    c[P+':계단']=f(box(279.2,-57.8,283.2,-49.8))
  # 남쪽: 계단·부속실을 둘로
  for side,f in (('(서)',lambda g:g),('(동)',M)):
    c.pop('S:계단·부속실'+side)
    c['S:계단 부속실'+side]=f(box(287.75,18.2,291.55,20.6)); c['S:계단'+side]=f(box(287.75,20.6,291.55,26.45))
  # 곧은 외벽(X 264/336) 0.1 m 틈: 네모 그대로 벽까지
  for n,q in list(c.items()):
    x0,z0,x1,z1=q.bounds
    if q.geom_type=='Polygon' and abs(q.area-(x1-x0)*(z1-z0))<0.05:
      if 0<x0-264<0.4: c[n]=box(264,z0,x1,z1)
      if 0<336-x1<0.4: c[n]=box(x0,z0,336,z1)
  # 다른 코어(곡벽 규칙으로 늘었던 것) 원래 네모로
  for n in list(c):
    if any(w in n for w in ('EV','계단','부속','승강장')):
      q=c[n]; mr=q.envelope
      if mr.area-q.area>0.05: c[n]=q.minimum_rotated_rectangle if False else box(*q.bounds).intersection(outer) if False else q
  # W1·E1 손님 EV 2대 문을 한 줄(x 270.5 / 329.5)로: EV 1을 EV 2와 같은 폭으로
  c['W1:고객 EV 1']=box(268,-10.6,270.5,-8.0); c['E1:고객 EV 1']=M(c['W1:고객 EV 1'])
  fr=box(270.5,-10.6,272.41,-8.0); R['Y']=unary_union([R['Y'],fr,M(fr)])
  R['CR']=unary_union(list(c.values()))
  # 다른 방에서 코어 자리 빼기
  for D in (R['S'],R['G'],R['CU']):
    for n in list(D): D[n]=max(pieces(clean(D[n].difference(R['CR']))),key=lambda g:g.area)
  R['Y']=R['Y'].difference(R['CR'])
def fix_left(R):
  """남은 비스듬한 조각: 복도·EV 홀에 0.9 m 이상 닿으면 '설비·샤프트'(자기 문), 아니면 옆 방(EV·계단 아님)에 합침"""
  D=rooms_all(R); acc=unary_union([R['Y']]+[q for k,q in D.items() if 'EV 홀' in str(k[1])])
  i=0; R['WALL']=[]
  L0=leftover(R); thick=L0.buffer(-.5,join_style=2).buffer(.5,join_style=2).intersection(L0)
  parts=[(g,0) for g in pieces(thick)]+[(g,1) for g in pieces(clean(L0.difference(thick.buffer(.01))))]
  for g,thin in parts:
    if g.area<0.05: continue
    if thin and g.distance(outer.exterior)<0.05:
      R['WALL'].append(g); continue        # EV·계단 뒤 1 m 미만 = 바깥벽 두께(구조)
    if g.boundary.intersection(acc.buffer(.12)).length>=.9:
      i+=1; R['G'][f'설비·샤프트 {i}']=g; continue
    D=rooms_all(R); cand=[o for o in D if not is_rect(R,o)]
    best=max(cand,key=lambda o:g.buffer(.08).intersection(D[o]).area)
    if g.buffer(.08).intersection(D[best]).area>0: setr(R,best,clean(unary_union([D[best],g.buffer(.03)]).intersection(outer).difference(unary_union([R['Y'],CIN,FH]+[D[o] for o in D if o!=best]))))
    else: i+=1; R['G'][f'설비·샤프트 {i}']=g
