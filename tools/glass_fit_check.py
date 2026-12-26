"""안(층 모형)과 밖(건물 겉)이 같은 자리에 있나 재는 검사 (광수 12/25 14:52 "실제로 안이랑 바깥이랑 다 똑같이 오차 없이").
쓰기:  python3 tools/glass_fit_check.py [층…]        → 화면을 열어 다시 재고 표 (CUE='bash /tmp/mg/cue.sh <폴더> <출력>' 로 줄 서기)
      python3 tools/glass_fit_check.py --show [층…]  → 지난번 잰 것으로 표만 (-v 는 어긋난 자리 전부)
재는 법: 안과 밖을 같은 높이 4곳(0.6·1.5·2.4·3.3 m)에서 가로로 자르고, 바깥·중정 곡선을 0.25 m 마다 돌며 겉면끼리 견줌.
 ① 차이 = 둘 다 있는데 겉면이 1 cm 넘게 다름  ② 안만 / 밖만 = 벽·창·문·난간이 한쪽에만 있음(양쪽 방향)
 ③ 나옴 = 안의 물건이 겉 곡선 밖으로 1 cm 넘게 나옴
목표는 셋 다 0. 예외는 아래 EXC 에 이름과 까닭을 적은 것만 — 늘리지 말 것.
브라우저 없이 되는 부분(바닥 끝·층 높이·난간 선)은 tools/shell_fit_check.js 가 관문에서 봄."""
import sys,os,json,collections
from pathlib import Path
import numpy as np,shapely
from shapely import STRtree,Polygon,Point,linestrings
R=Path(__file__).resolve().parent.parent;A=Path(os.environ.get('LAB',R/'lab/gpt/a26'));S=Path(os.environ.get('FIT','/tmp/glass_fit'));S.mkdir(parents=True,exist_ok=True)
HS=('0.6','1.5','2.4','3.3');LIM=.0105;STEP=.25
SKIN={'out','inn','rim','lin','cw','cw17','court rail 26'}        # 밖의 겉
SHOP={'box','steel','glass','wood','door','R11 solid','R11 glass'}                        # 1층: 쇼윈도·문도 겉
MOVE=('ESC','EV ·','시설 장비','merchandise','Workstations','cabinetry','Mannequin','테라스 카페','노을 언덕','lamp','poster','stock','계단 26','fittings','hinges','fire','간판','종류','lift banks','표지','게시판','나무','Planting','S-','쇼윈도','하늘 마당','Courtyard','유도등') # 벽이 아닌 물건: ①② 에서만 뺌
# (층들 또는 None, 쪽, 종류, 조건, 까닭)
EXC=[
 (None,None,'밖만',lambda s:s['o']=='rim','비스듬한 지붕이 내려와 그 층 바닥이 없음(밖은 지붕 테)'),
 (None,None,'차이',lambda s:s['o']=='rim' and .33<s['d']<.37,'지붕 테 띠가 벽에서 0.35 m 내민 장식'),
 ((15,),'중정','밖만',lambda s:s['o']=='court rail 26' and s['h']!='0.6','15층 층 보기는 중정 유리를 1.2 m까지만 그림(앞이 보이게). 밑동은 0.6 m 높이에서 잼'),
 ((7,11,14,15,16,17),None,'밖만',lambda s:s['o'] in('cw','cw17') and s['h']!='0.6','층 보기는 유리를 0.8~1.2 m까지만 그림(앞이 보이게). 밑동은 0.6 m 높이에서 잼'),
 ((1,),None,'밖만',lambda s:s['o'] in('glass','box') and s['h']=='3.3','1층 층 보기의 벽·쇼윈도 유리는 3.44 m까지만 그림(앞이 보이게)'),
 ((7,11,14,15,16,17),None,'차이',lambda s:s['o'] in('cw','cw17') and s['h']!='0.6' and s['d']>0,'층 보기는 유리를 0.8~1.2 m까지만 그려 그 뒤 벽을 잰 것'),
 ((1,),None,'차이',lambda s:s['o']=='steel' and abs(s['d'])<.06,'1층 철문: 문짝 가운데 깊이(0.14 m)는 같고 손잡이·문틀 두께만 다름'),
 ((1,),None,None,lambda s:abs(s['x']-40)<5.8 and s['y']<-11 and (s['d'] is None or abs(s['d'])<.05 or np.hypot(s['x']-40,s['y']+12)<2.3 or 'R11 solid' in s['i'] or 'shell' in s['i'] or abs(s['y']+12)<.16),'정문: 회전문·문·차양은 안팎이 같은 함수(commons.js buildEntry). 다르게 재인 것은 도는 날개, 두께 4 cm 안 문짝·손잡이, 밖에서 볼 때는 구운 1층 모형이 그리는 방풍실 옆벽'),
 ((1,),'바깥','안만',lambda s:s['o']=='' and abs(abs(s['x']-40)-29.4)<1.9 and 1<s['y']<5.8,'서문·동문 문짝: 밖에서는 가까이 갈 때만 따로 그려 이 재기에 안 잡힘. 같은 치수표(문짝 여섯, 깊이 0.265~0.395 m)'),
 ((7,),'바깥','안만',lambda s:abs(s['x']-40)<7.6 and s['y']>77,'7층 아치 데크 북쪽 난간: 밖에도 있음(사진으로 확인, 색 묶음에 섞여 이름으로 못 가림)'),
 ((9,10,11),'중정','안만',lambda s:abs(s['x']-40)<7.6 and s['y']>61.5,'아치 다리 난간: 밖에도 같은 함수(OPEN26.metal)로 있으나 색 묶음에 섞여 이름으로 못 가림'),
 ((16,),'바깥','차이',lambda s:s['x']<4.1 and s['y']<59 and 'stone-cut' in s['i'],'서쪽 남끝 돌벽: 재는 각도에서 등진 겉면이 그리기 목록에서 빠져 안쪽 면(두께 0.126 m)이 재임. 동쪽은 같은 함수로 0.4 cm'),
 ((15,),'중정','밖만',lambda s:s['o']=='inn' and s['h']!='0.6' and 53.6<s['y']<54.8,'15층 층 보기는 중정 쪽 돌벽도 1.2 m까지만 그림. 밑동은 0.6 m에서 맞음'),
 ((7,),'바깥','밖만',lambda s:s['o']=='rim(바닥 있음)' and s['h'] in('2.4','3.3') and s['y']<0,'7층 앞쪽 유리벽 위 지붕 테: 층 보기는 유리를 0.8~1.2 m까지만 그림(앞이 보이게). 밑동은 0.6 m 높이에서 잼'),
 ((15,16),'중정','밖만',lambda s:s['o']=='rim(바닥 있음)' and s['h']!='0.6','15·16층 층 보기는 중정 쪽 벽을 1.2 m까지만 그림(앞이 보이게): 그 위 지붕 테. 밑동은 0.6 m에서 맞음'),
 ((11,12),None,'밖만',lambda s:abs(s['x']-40)<7.6,'아치가 위로 좁아지는 자리: 아치 위 속 찬 돌'),
]
def measure(fl):
 sys.path.insert(0,str(A/'tools'));import inside26_dump as D
 D.OUT=S
 for i,k in enumerate(fl):D.run(A/'tools/glass_fit_check.js',[('fit_'+k,[[k],None,i==0])])
def load(n):return json.loads((S/(n+'.json')).read_text())
def stations(ring,inward):
 P=np.array([p[:2] for p in ring],float);Q=np.roll(P,-1,0);L=np.hypot(*(Q-P).T);k=L>1e-6;P,Q,L=P[k],Q[k],L[k]
 s=np.r_[0,np.cumsum(L)];t=np.arange(STEP/2,s[-1],STEP);i=np.clip(np.searchsorted(s,t)-1,0,len(P)-1);u=(t-s[i])/L[i]
 X=P[i]+(Q[i]-P[i])*u[:,None];e=(Q[i]-P[i])/L[i][:,None];N=np.c_[-e[:,1],e[:,0]];g=Polygon(P).buffer(0)
 for j in range(len(X)):
  if g.contains(Point(X[j]+N[j]*.02))!=inward:N[j]*=-1
 return X,N
def cross(segs,X,N,lo,hi):
 """자리마다 안쪽 방향 [lo,hi] 에서 만나는 (거리, 이름번호). 곡선과 거의 나란한 면만"""
 out=[[] for _ in X]
 if not segs:return out
 B=np.array([s[:4] for s in segs]);T=STRtree(linestrings(B.reshape(-1,2,2)))
 for i,j in zip(*T.query(linestrings(np.stack([X+N*lo,X+N*hi],1)),predicate='intersects')):
  p=B[j,:2];e=B[j,2:]-p;n=N[i];m=np.array([-n[1],n[0]]);k=e@m
  if abs(e@n)>.6*np.hypot(*e) or abs(k)<1e-9:continue
  out[i].append((float((p+e*(-((p-X[i])@m)/k)-X[i])@n),segs[j][4]))
 return out
def exc(f,side,kind,s):
 for fl,sd,k,test,why in EXC:
  if (fl is None or f in fl) and (sd is None or sd==side) and k in(None,kind) and test(s):return why
def floor(key,C,why):
 f=int(key[:-1]);o,i=load('out_'+key),load('in_'+key);short=lambda n:n.split(' [')[0];bad=collections.defaultdict(list);n=0;mx={}
 fl_=STRtree([Polygon([t[0:2],t[2:4],t[4:6]]) for t in i['floor'] if '비탈 지붕' not in i['names'][t[6]]] or [Point(1e6,1e6)])
 no=[short(x) in SKIN or f==1 and (short(x) in SHOP or x[:3]=='B13' or x[:2]=='측문') for x in o['names']];ni=[not any(b in x for b in MOVE if f>1 or b not in('hinges','fittings','fire','쇼윈도')) for x in i['names']]
 for side,ring,inw in(('바깥',C['outer'],True),('중정',C['inner'],False)):
  if side=='중정' and f<8:continue   # 1~7층 중정 쪽은 정원 밑 영화관·마당이 맞닿아 겉이 아님 → tools/court_line_check 가 벽선을 봄
  X,N=stations(ring,inw);mx[side]=0.
  for h in HS:
   a=cross([s for s in o['cut'][h] if no[s[4]]],X,N,-.6,.6);b=cross([s for s in i['cut'][h] if ni[s[4]]],X,N,-1,.75)
   row=[]
   for k in range(len(X)):
    if not a[k] and not b[k]:continue
    n+=1
    if not b[k]:
     kind,e='밖만',min(a[k],key=lambda q:abs(q[0]));d,ob=None,short(o['names'][e[1]])
     # 지붕 테라도 곧은 면(겉에서 5 cm 안)이고 바로 옆에 이 층 바닥이 있으면 벽이 빠진 것(12/25 8층 앞쪽 끝이 예외에 묻혔던 일)
     if ob=='rim' and abs(e[0])<.05 and len(fl_.query(Point(X[k]),predicate='dwithin',distance=.06)):ob='rim(바닥 있음)'
    elif not a[k]:
     q=min(b[k],key=lambda q:abs(q[0]))
     if abs(q[0])>.3:continue                                      # 겉에서 떨어진 안쪽 벽
     kind,d,ob='안만',None,''
    else:
     # 안의 가장 바깥 면과, 밖의 면 가운데 가장 가까운 것
     q=min(b[k]);e=min(a[k],key=lambda t:abs(t[0]-q[0]));kind,d,ob='차이',q[0]-e[0],short(o['names'][e[1]])
     if abs(d)<=LIM:mx[side]=max(mx[side],abs(d));continue
     if ob=='rim' and d>.3:kind,d='밖만',None   # 지붕 테 뒤 30 cm 넘게 안쪽에 있는 난간·물건은 겉이 아님
    if kind=='안만' and side=='중정' and any(np.hypot(X[k][0]-c[0],X[k][1]-c[1])<c[4]/2+.2 and c[2]-.06<C['levels'][f-1]+float(h)<c[3]+.06 for c in C.get('cells',[])):why['빛 장식칸 자리: 밖의 돌벽이 13 cm 파여 있음']+=1;continue
    s=dict(o=ob,d=d,h=h,x=X[k][0],y=X[k][1],i='' if kind=='밖만' else i['names'][q[1]]);w=exc(f,side,kind,s)
    if w:why[w]+=1
    else:row.append((k,kind,s))
   at={(k,kind) for k,kind,_ in row}
   for k,kind,s in row:  # 0.25 m 한 자리만 어긋난 것은 벽 끝·모서리(각이 꺾이는 점) — 두 자리 이상 이어질 때만 셈
    if (k-1,kind) in at or (k+1,kind) in at:bad[kind].append((side,s))
 g=[(('바깥'),Polygon([p[:2] for p in C['outer']]).buffer(0),False)]+([] if f<8 else [('중정',Polygon([p[:2] for p in C['inner']]).buffer(0),True)])
 for h in HS:
  Z=[s for s in i['cut'][h] if not any(b in i['names'][s[4]] for b in('ESC','테라스 카페','노을 언덕','하늘 마당','Courtyard','나무','Planting') if True)]
  if not Z:continue
  E=np.array([s[:4] for s in Z]).reshape(-1,2);P=shapely.points(E)
  same=STRtree(linestrings(np.array([q[:4] for q in o['cut'][h]]).reshape(-1,2,2))) if o['cut'][h] else None
  for side,pg,wrong in g:
   d=shapely.distance(P,pg.exterior)*(shapely.contains(pg,P)==wrong);d=d.reshape(-1,2);w=d.max(1)
   for j in np.where((w>LIM+.001)&(w<1.2))[0]:
    x,y=E[2*j+d[j].argmax()]
    if same is not None and len(same.query(Point(x,y),predicate='dwithin',distance=.012)):continue   # 밖에도 같은 자리에 같은 것
    if side=='중정' and (y>61.5 and abs(x-40)<8 or f==9 and 23.4<y<30.6):continue  # 아치 다리·9층 중정 다리 위
    t=dict(o='',d=float(w[j]),h=h,x=x,y=y,i=i['names'][Z[j][4]]);e=exc(f,side,'나옴',t)
    if e:why[e]+=1
    else:bad['나옴'].append((side,t))
 return n,mx,bad
HX=('0.6','1.5','2.05','2.2','2.4','2.55','2.7','2.85','3.0','3.3')
OUTW=('out','inn','lin');INW=('R11 solid','v2.1 · shell','R20 · 바깥벽 채움','15F · 마감 · faces','A25 · stone-cut','17F · VIP solid')
def wall(d,names,X,n,h,lo,hi):
 """곡선 위 점 X(2 cm 간격)마다 안쪽 방향 n 으로 [lo,hi] 안에 벽이 있나"""
 S_=[s for s in d['cut'].get(h) or d['cut'].get(str(float(h)).rstrip('0').rstrip('.')) or [] if d['names'][s[4]].split(' [')[0] in names]
 out=np.zeros(len(X),bool)
 if S_:
  T=STRtree(linestrings(np.array([s[:4] for s in S_]).reshape(-1,2,2)));a,_=T.query(linestrings(np.stack([X+n*lo,X+n*hi],1)),predicate='intersects');out[np.unique(a)]=True
 return out
def hole(d,names,X,n,rng):
 """가운데 c(0~1)에서 양쪽으로 벽을 만날 때까지: (폭, 열린 가장 높은 높이, 처음 막힌 높이)"""
 def width(h):
  w=wall(d,names,X,n,h,*rng);k=len(w)//2
  if w[k]:return 0.
  a=k
  while a>0 and not w[a-1]:a-=1
  b=k
  while b<len(w)-1 and not w[b+1]:b+=1
  return (b-a)*.02
 W=width('1.5');up=0.;stop=None
 for h in HX:
  if width(h)>.3*max(W,.1):up=float(h)
  else:stop=float(h);break
 return W,up,stop
def holes(fl,C):
 """밖의 문·쇼윈도·다리·아치 문 자리마다 안쪽 구멍의 폭·높이를 견줌"""
 R=np.array([p[:2] for p in C['outer']],float);Q=np.roll(R,-1,0);L=np.hypot(*(Q-R).T);acc=np.r_[0,np.cumsum(L)]
 def at(s):k=min(np.searchsorted(acc,s%acc[-1],side='right')-1,len(R)-1);return R[k]+(Q[k]-R[k])*((s%acc[-1]-acc[k])/L[k]),(Q[k]-R[k])/L[k]
 rows=[];bad=0;lv=C['levels'];G=Polygon(R).buffer(0)
 def add(f,name,s0,s1,want=None):
  nonlocal bad
  k=f'{f}F'
  if k not in fl:return
  o,i=load('out_'+k),load('in_'+k);g='유리' in name;T=[at(t) for t in np.arange(s0-.5,s1+.5,.02)];X=np.array([t[0] for t in T]);n=np.array([[-t[1][1],t[1][0]] for t in T]);n=n*(1 if G.contains(Point(X[0]+n[0]*.05)) else -1)
  A=hole(o,OUTW+(('box','steel') if g else ()),X,n,(-.05,.25) if g else (-.05,.05));B=hole(i,INW+(('v2.1 · hinges',) if g else ()),X,n,(.0,.25));p,q=at(s0)[0],at(s1)[0]
  ok=abs(A[0]-B[0])<=.05 and (A[1]==B[1] or f==1 and want=='창');bad+=not ok
  c=(p+q)/2;z=lambda v:'벽 끝까지' if v[2] is None else f'{v[1]:.2f}~{v[2]:.2f} m'
  rows.append(f'| {f}층 | {name} | ({c[0]:.1f}, {c[1]:.1f}) | {A[0]:.2f} / {B[0]:.2f} m | {z(A)} / {z(B)} | {"같음" if ok else "다름"} |')
 for kind,L_ in(('쇼윈도',C['bays26']),('문',C['doors'])):
  for d in L_:
   add(1,kind+(' '+str(d.get('id') or '') if kind=='쇼윈도' else {'g':' 유리(손님)','x':' 철문','s':' 철문(직원)'}[d['k']]),d['s0'],d['s1'],'창' if kind=='쇼윈도' else None)
 # 중정 문·아치 다리 문: 밖(building.js ANS_PORTS26)과 안(commons.js courtHoles·frame198)의 구멍 표를 양쪽 방향으로 견줌
 for k in fl:
  f=int(k[:-1]);z=lv[f-1];o=[p for p in C['ports'] if abs(p['lo']-z)<.01 and not p.get('open')]
  if f>7:o=[p for p in o if p.get('arch') and f!=8]   # 8층 아치 옆은 하늘 마당(카페 건물)이 자기 문을 냄
  H=load('in_'+k).get('holes') or {'court':[],'arch':[]};q=[(x,y,w,2.6,'중정 문') for x,y,w,*_ in H['court']]+[(x,y,w,h,'아치 다리 문') for x,y,w,h in H['arch']] if f>1 else []
  used=set()
  for p in o:
   m=min(range(len(q)),key=lambda t:np.hypot(q[t][0]-p['x'],q[t][1]-p['y']),default=None);nm='아치 다리 문' if p.get('arch') else '중정 문'
   if m is None or np.hypot(q[m][0]-p['x'],q[m][1]-p['y'])>1.45:rows.append(f"| {f}층 | {nm} | ({p['x']:.1f}, {p['y']:.1f}) | {p['w']:.2f} / 없음 | {p['hi']-p['lo']:.2f} / 없음 | 밖에만 |");bad+=1;continue
   used.add(m);x,y,w,h,_=q[m]
   if abs(y-p['y'])<.05 and .05<abs(x-p['x'])<1.45:  # 휜 벽 위의 문: 안은 벽을 따라 잰 폭 → 밖처럼 남북 폭으로
    I_=np.array([v[:2] for v in C['inner']]);J_=np.roll(I_,-1,0);t=int(np.argmin(np.hypot(*(((I_+J_)/2)-[x,y]).T)));e=J_[t]-I_[t];w=w*abs(e[1])/np.hypot(*e);x=p['x']
   ok=abs(w-p['w'])<=.05 and np.hypot(x-p['x'],y-p['y'])<=.05 and abs(h-(p['hi']-p['lo']))<=.05;bad+=not ok
   rows.append(f"| {f}층 | {nm} | 밖 ({p['x']:.2f}, {p['y']:.2f}) 안 ({x:.2f}, {y:.2f}) | {p['w']:.2f} / {w:.2f} m | {p['hi']-p['lo']:.2f} / {h:.2f} m | {'같음' if ok else '다름'} |")
  for t,(x,y,w,h,nm) in enumerate(q):
   if t not in used:rows.append(f'| {f}층 | {nm} | ({x:.1f}, {y:.1f}) | 없음 / {w:.2f} m | 없음 / {h:.2f} m | 안에만 |');bad+=1
 return rows,bad
def show(fl):
 C=load('curve');why=collections.Counter();tot=0
 print('| 층 | 견준 자리 | 바깥 차이 | 중정 차이 | 안에만 | 밖에만 | 밖으로 나옴 |\n|---|---|---|---|---|---|---|')
 det=[]
 for k in fl:
  if not (S/f'in_{k}.json').exists():print(f'| {k} | 안 잼 |');tot+=1;continue
  n,mx,bad=floor(k,C,why);c=lambda kind,side=None:sum(side in(None,s) for s,_ in bad[kind])
  worst=lambda side:max([abs(s['d']) for z,s in bad['차이'] if z==side],default=mx.get(side,0))*100
  print(f"| {k} | {n} | {c('차이','바깥')}곳 (최대 {worst('바깥'):.1f} cm) | "+(f"{c('차이','중정')}곳 (최대 {worst('중정'):.1f} cm)" if '중정' in mx else '-')+f" | {c('안만')} | {c('밖만')} | {c('나옴')} |")
  tot+=sum(map(len,bad.values()))
  for kind,v in bad.items():
   m={}
   for side,s in v:
    q=(side,s['i'][:28],s['o'],round(s['x']/3),round(s['y']/3));t=m.setdefault(q,[0,s]);t[0]+=1
    if s['d'] and abs(s['d'])>abs(t[1]['d'] or 0):t[1]=s
   for q,(c_,s) in sorted(m.items(),key=lambda t:-t[1][0])[:999 if '-v' in sys.argv else 6]:det.append(f"  {k} {kind} {q[0]} ({s['x']:.1f}, {s['y']:.1f}) 높이 {s['h']} {'%.1f cm '%(s['d']*100) if s['d'] else ''}안={q[1]} 밖={q[2]} {c_}곳")
 print('\n'.join(det))
 for w,c in why.items():print('예외',c,w)
 if 'ports' in C:
  r,b=holes(fl,C);tot+=b;print('\n| 층 | 구멍 | 자리(x, y) | 폭 밖/안 | 열린 높이 밖/안 | 판정 |\n|---|---|---|---|---|---|\n'+'\n'.join(r))
 print('어긋남',tot,'건');return tot
if __name__=='__main__':
 fl=[x for x in sys.argv[1:] if x[0]!='-'] or [f'{i}F' for i in range(1,18)]
 if '--show' not in sys.argv:measure(fl)
 sys.exit(1 if show(fl) else 0)
