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
SHOP={'box','steel','glass','wood','door'}                        # 1층: 쇼윈도·문도 겉
MOVE=('ESC','EV ·','시설 장비','merchandise','Workstations','cabinetry','Mannequin','테라스 카페','노을 언덕','lamp','poster','stock','계단 26','fittings','hinges','fire','간판','종류','lift banks','표지','게시판','나무','Planting','S-','쇼윈도','하늘 마당','Courtyard','유도등') # 벽이 아닌 물건: ①② 에서만 뺌
# (층들 또는 None, 쪽, 종류, 조건, 까닭)
EXC=[
 (None,None,'밖만',lambda s:s['o']=='rim','비스듬한 지붕이 내려와 그 층 바닥이 없음(밖은 지붕 테)'),
 (None,None,'차이',lambda s:s['o']=='rim' and .33<s['d']<.37,'지붕 테 띠가 벽에서 0.35 m 내민 장식'),
 ((7,11,14,15,16,17),None,'밖만',lambda s:s['o'] in('cw','cw17') and s['h']!='0.6','층 보기는 유리를 0.8~1.2 m까지만 그림(앞이 보이게). 밑동은 0.6 m 높이에서 잼'),
 ((1,),None,'밖만',lambda s:s['o'] in('glass','box') and s['h']=='3.3','1층 층 보기의 벽·쇼윈도 유리는 3.44 m까지만 그림(앞이 보이게)'),
 ((7,11,14,15,16,17),None,'차이',lambda s:s['o'] in('cw','cw17') and s['h']!='0.6' and s['d']>0,'층 보기는 유리를 0.8~1.2 m까지만 그려 그 뒤 벽을 잰 것'),
 ((1,),None,'차이',lambda s:s['o']=='steel' and abs(s['d'])<.06,'1층 철문: 문짝 가운데 깊이(0.14 m)는 같고 손잡이·문틀 두께만 다름'),
 ((1,),None,'안만',lambda s:9<abs(s['x']-40)<31.5 and abs(abs(s['x']-40)-29.4)<1.6 and 1.4<s['y']<5.4,'서문·동문: 밖은 겹겹이 미닫이(폭 3.0 m), 안은 여닫이 두 짝(2.4 m) — 어느 쪽이 맞는지 광수 결정 기다림'),
 ((7,),'바깥','안만',lambda s:abs(s['x']-40)<7.6 and s['y']>77,'7층 아치 데크 북쪽 난간: 밖에도 있음(사진으로 확인, 색 묶음에 섞여 이름으로 못 가림)'),
 ((9,10,11),'중정','안만',lambda s:abs(s['x']-40)<7.6 and s['y']>61.5,'아치 다리 난간: 밖에도 같은 함수(OPEN26.metal)로 있으나 색 묶음에 섞여 이름으로 못 가림'),
 ((10,11,12,13,14),'바깥','차이',lambda s:s['o']=='rim' and s['h'] in('2.4','3.3') and s['d']<0,'앞쪽 끝 1.5 m, 2.4 m 위 천장 속: 메운 벽이 둥근 처마보다 높음(보이지 않는 자리)'),
 ((16,),'바깥','차이',lambda s:s['x']<4.1 and s['y']<59 and 'stone-cut' in s['i'],'서쪽 남끝 돌벽은 겉쪽 면을 안 그려 안쪽 면이 재임(두께 0.126 m)'),
 ((12,),None,'밖만',lambda s:abs(s['x']-40)<7.5,'아치가 위로 좁아지는 자리: 아치 위 속 찬 돌'),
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
  if (fl is None or f in fl) and (sd is None or sd==side) and k==kind and test(s):return why
def floor(key,C,why):
 f=int(key[:-1]);o,i=load('out_'+key),load('in_'+key);short=lambda n:n.split(' [')[0];bad=collections.defaultdict(list);n=0;mx={}
 no=[short(x) in SKIN or f==1 and (short(x) in SHOP or x[:3]=='B13' or x[:2]=='측문') for x in o['names']];ni=[not any(b in x for b in MOVE if f>1 or b not in('hinges','fittings','fire','쇼윈도')) for x in i['names']]
 for side,ring,inw in(('바깥',C['outer'],True),('중정',C['inner'],False)):
  if side=='중정' and f<8:continue   # 1~7층 중정 쪽은 정원 밑 영화관·마당이 맞닿아 겉이 아님 → tools/court_line_check 가 벽선을 봄
  X,N=stations(ring,inw);mx[side]=0.
  for h in HS:
   a=cross([s for s in o['cut'][h] if no[s[4]]],X,N,-.6,.6);b=cross([s for s in i['cut'][h] if ni[s[4]]],X,N,-1,.75)
   row=[]
   for k in range(len(X)):
    if not a[k] and not b[k] or f==1 and X[k][1]<-11 and abs(X[k][0]-40)<5.6:continue   # 1층 정문 통로: 바깥·안쪽 문 두 겹이 곡선에서 떨어져 있음(따로 눈으로 봄)
    n+=1
    if not b[k]:kind,d,ob='밖만',None,short(o['names'][min(a[k],key=lambda q:abs(q[0]))[1]])
    elif not a[k]:
     q=min(b[k],key=lambda q:abs(q[0]))
     if abs(q[0])>.3:continue                                      # 겉에서 떨어진 안쪽 벽
     kind,d,ob='안만',None,''
    else:
     # 안의 가장 바깥 면과, 밖의 면 가운데 가장 가까운 것
     q=min(b[k]);e=min(a[k],key=lambda t:abs(t[0]-q[0]));kind,d,ob='차이',q[0]-e[0],short(o['names'][e[1]])
     if abs(d)<=LIM:mx[side]=max(mx[side],abs(d));continue
    if kind=='안만' and side=='중정' and any(np.hypot(X[k][0]-c[0],X[k][1]-c[1])<c[4]/2+.2 and c[2]-.06<C['levels'][f-1]+float(h)<c[3]+.06 for c in C.get('cells',[])):why['빛 장식칸 자리: 밖의 돌벽이 13 cm 파여 있음']+=1;continue
    s=dict(o=ob,d=d,h=h,x=X[k][0],y=X[k][1],i='' if kind=='밖만' else i['names'][q[1]]);w=exc(f,side,kind,s)
    if w:why[w]+=1
    else:row.append((k,kind,s))
   at={(k,kind) for k,kind,_ in row}
   for k,kind,s in row:  # 0.25 m 한 자리만 어긋난 것은 벽 끝·모서리(각이 꺾이는 점) — 두 자리 이상 이어질 때만 셈
    if (k-1,kind) in at or (k+1,kind) in at:bad[kind].append((side,s))
 g=[(('바깥'),Polygon([p[:2] for p in C['outer']]).buffer(0),False)]+([] if f<8 else [('중정',Polygon([p[:2] for p in C['inner']]).buffer(0),True)])
 for h in HS:
  Z=[s for s in i['cut'][h] if not any(b in i['names'][s[4]] for b in('ESC','테라스 카페','노을 언덕','하늘 마당','Courtyard','나무','Planting') if True) and not(f==1 and i['names'][s[4]][:3]=='B13')]   # B13 = 1층 전시장: 안팎이 한 모형
  if not Z:continue
  E=np.array([s[:4] for s in Z]).reshape(-1,2);P=shapely.points(E)
  for side,pg,wrong in g:
   d=shapely.distance(P,pg.exterior)*(shapely.contains(pg,P)==wrong);d=d.reshape(-1,2);w=d.max(1)
   for j in np.where((w>LIM+.001)&(w<1.2))[0]:
    x,y=E[2*j+d[j].argmax()]
    if f==1 and y<-11 and abs(x-40)<5.6:continue
    if side=='중정' and (y>61.5 and abs(x-40)<8 or f==9 and 23.4<y<30.6):continue  # 아치 다리·9층 중정 다리 위
    bad['나옴'].append((side,dict(o='',d=float(w[j]),h=h,x=x,y=y,i=i['names'][Z[j][4]])))
 return n,mx,bad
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
 print('어긋남',tot,'건');return tot
if __name__=='__main__':
 fl=[x for x in sys.argv[1:] if x[0]!='-'] or [f'{i}F' for i in range(1,18)]
 if '--show' not in sys.argv:measure(fl)
 sys.exit(1 if show(fl) else 0)
