#!/usr/bin/env python3
"""지하 2~5층(+ 지하 1층 직원 주차장 기둥, 맨 아래 b1_check) 기둥·파란 걷는 길·건널목 검사 (광수 12/25 18:15 "왜 차들 다니는 길에 기둥이 있어? 싹 다 정리해",
"파란색 길 너비가 왜 달라? 다 똑같이 해야지"). 브라우저 없음 — tools/parking_headless.cjs 로 층을 지어 그 자료를 잰다(약 40초).
  python3 tools/basement_lane_check.py [-v] [--자료 <nav 폴더>]
 ① 기둥이 찻길·경사로·건널목·파란 길 위에 0개, 찻길 칸에서 0.5 m 이상, 차가 달리는 줄(차로 가운데 줄 ±1.0 m)에서 0.5 m 이상
 ② 기둥이 층마다 같은 자리: packs/B2~B5.js 의 기둥 = 원본 표(levels/1910/cols26.json). 어떤 층에서 빠진 자리는 표에 까닭이 있고 그 까닭이 지금도 맞음
 ③ 기둥 줄 간격: 같은 줄에 선 이웃 기둥 사이 8~11 m(18 m 넘게 떨어진 것은 따로 선 기둥으로 봄)
 ④ 기둥이 주차 칸을 막지 않음: 칸 뒤 끝 0.3 m 안에만 걸침(쓸 깊이 4.7 m 이상), 칸 수는 그대로
 ⑤ 파란 길 너비 한 값 1.8 m(오차 1 cm): 좁은 곳·넓은 덩이·0.5 m보다 짧은 턱 0 — 못 넓히는 곳은 아래 BAND_EXC 에 좌표·까닭
 ⑥ 건널목 너비 한 값 1.8 m, 양 끝이 파란 길에 닿음, 곧게 이어지는 파란 길과 가운데 줄이 같음
 ⑦ 천장 조명 줄·소방 관 줄이 기둥을 지나가지 않음
끝값 1 = 어긋남 있음. 마지막 줄 '어긋남 N건' 을 tools/a26_gate.py 가 읽음."""
import json,math,os,subprocess,sys,tempfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from scipy import ndimage as nd
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');A=os.path.join(R,'lab/gpt/a26')
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import basement_cols as BC
LV=('B2','B3','B4','B5');V='-v' in sys.argv
BW=1.8;TOL=.011;HALF=.3            # 띠 너비, 오차, 기둥 반 너비
STALLS={'B2':122,'B3':344,'B4':258,'B5':253}   # 원래 칸 수(줄이면 안 됨 — 늘면 이 숫자를 고칠 것)
# 일부러 비운 칸: 층 → {칸 번호: 까닭}. 이 번호가 정말 비었을 때만, 그 수만큼만 줄어도 됨. 늘리지 말 것.
NOSTALL={
 'B2':{'S-17':'서큰로비 남문 앞 1.0 m 에 차가 서서 문을 막음 → 빗금(12/27 통로 조사 16번, docs/회의/통로고침표_도안팀2_1227.md)'},
 'B3':{'E-71':'세운 차 뒤 절반이 동쪽 로비 벽 모서리에 박힘 → 빗금(12/27 통로 조사 1번)'},
 'B4':{'E-35':'세운 차 뒤 절반이 동쪽 로비 벽 모서리에 박힘 → 빗금(12/27 통로 조사 1번)'},
 'B5':{'E-35':'세운 차 뒤 절반이 동쪽 로비 벽 모서리에 박힘 → 빗금(12/27 통로 조사 1번)'},
}
# 못 넓히는 파란 길: [층, x0, z0, x1, z1, 까닭]. 이 네모 안에서 나온 좁음·턱만 예외로 셈. 늘리지 말 것.
BAND_EXC=[]   # 발렛 마당 세 곳(1.2~1.6 m)은 12/28 에 1.8 m 로 고쳐 비었음
# 11 m 넘게 벌어진 기둥 사이: [줄, 줄 자리, 앞, 뒤, 까닭]. 늘리지 말 것.
SPAN_EXC=[
 ['Z',16.7,328.5,345.9,'동쪽 큰 찻길을 사이에 둔 두 기둥 17.4 m — 찻길 7.5 m + 파란 길 1.8 m × 2 = 11.1 m 가 통으로 길이라 그 위에는 못 세움(지하 2층. 다른 층은 동쪽 기둥이 주차 칸 안이라 안 그림)'],
]
def build(tmp):
 def one(l):
  p=subprocess.run(['node','tools/parking_headless.cjs',l,tmp],cwd=R,capture_output=True,text=True,env=dict(os.environ,FULL='1'),timeout=300)
  return l,p.stdout+p.stderr
 with ThreadPoolExecutor(2) as ex:
  for l,out in ex.map(one,LV):
   if '만들어짐' not in out:print('X',l,'층을 못 지음:',out[-400:]);sys.exit(1)
def srect(s):
 cx,cz=s['c'];f=s['f'];hx=abs(f[0])*s['depth']/2+abs(f[1])*s['wid']/2;hz=abs(f[1])*s['depth']/2+abs(f[0])*s['wid']/2
 return [cx-hx,cz-hz,cx+hx,cz+hz]
def brects(j):
 o=[]
 for q in j['bandQ']:
  x,z,dx,dz,L,W=q[:6];hx=abs(dx)*L/2+abs(dz)*W/2;hz=abs(dz)*L/2+abs(dx)*W/2;o.append((x-hx,z-hz,x+hx,z+hz))
 return o
def xrects(j):
 o=[]
 for q in j['xw']:
  hx=abs(q['ux'])*q['L']/2+abs(q['uz'])*q['W']/2;hz=abs(q['uz'])*q['L']/2+abs(q['ux'])*q['W']/2;o.append((q['x']-hx,q['z']-hz,q['x']+hx,q['z']+hz))
 return o
def seg_dist(px,pz,a,b):
 ax,az=a;bx,bz=b;dx,dz=bx-ax,bz-az;L=dx*dx+dz*dz;t=0 if L==0 else max(0,min(1,((px-ax)*dx+(pz-az)*dz)/L));return math.hypot(px-ax-t*dx,pz-az-t*dz)
class Floor:
 def __init__(s,l,D):
  s.l=l;s.j=j=json.load(open(os.path.join(D,f'nav_{l}.json')));s.c=np.array(j['code'],int).reshape(j['H'],j['W']);s.cs=j['cs'];s.x0=j['x0'];s.z0=j['z0']
  s.F=BC_floor(l);s.P=s.F['park'];s.cols=[(sum(p[0] for p in q)/4,sum(p[1] for p in q)/4) for q in s.P['cols']]
  c=s.c.copy()
  for x,z in s.cols:   # 기둥 칸은 격자에서 '막힘'으로 바뀌어 있음 → 둘레에서 가장 흔한 값으로 되돌려 놓고 잼
   i0,i1,k0,k1=int((x-HALF-s.x0)/s.cs),int((x+HALF-s.x0-1e-6)/s.cs),int((z-HALF-s.z0)/s.cs),int((z+HALF-s.z0-1e-6)/s.cs)
   ring=np.concatenate([s.c[max(k0-2,0):k1+3,max(i0-2,0):i0].ravel(),s.c[max(k0-2,0):k1+3,i1+1:i1+3].ravel(),s.c[max(k0-2,0):k0,i0:i1+1].ravel(),s.c[k1+1:k1+3,i0:i1+1].ravel()])
   if len(ring) and (ring==1).mean()<.2:c[k0:k1+1,i0:i1+1]=np.bincount(ring).argmax()   # 벽에 붙은 기둥(둘레 20 % 넘게 막힘)은 그대로
  s.c0=c;s.dl=nd.distance_transform_edt(c!=3)*s.cs
  s.bands=brects(j);s.xw=xrects(j);s.st=[(srect(t),t['f'],t['num']) for t in j['stalls']]
  s.segs=[(tuple(a),tuple(b)) for a,b in s.P['oneway']]+[(tuple(r['pts'][i][:2]),tuple(r['pts'][i+1][:2])) for r in s.P.get('rampList',[]) for i in range(len(r['pts'])-1)]
 def why(s,x,z):
  """(x,z)에 0.6 m 기둥을 못 세우는 까닭. 세울 수 있으면 ''."""
  for r in s.bands:
   if min(x+HALF,r[2])-max(x-HALF,r[0])>.005 and min(z+HALF,r[3])-max(z-HALF,r[1])>.005:return '파란 걷는 길 위'
  for r in s.xw:
   if min(x+HALF,r[2])-max(x-HALF,r[0])>.005 and min(z+HALF,r[3])-max(z-HALF,r[1])>.005:return '건널목 위'
  for a in [x-HALF+.05+i*.1 for i in range(6)]:
   for b in [z-HALF+.05+i*.1 for i in range(6)]:
    i=int((a-s.x0)/s.cs);k=int((b-s.z0)/s.cs)
    if i<0 or k<0 or i>=s.c0.shape[1] or k>=s.c0.shape[0]:return '도면 밖'
    v=s.c0[k,i]
    if v==3:return '찻길·경사로 위'
    if v in (7,8):return '파란 걷는 길·건널목 칸'
    if v in (2,5,6,0):return '방·복도 안'
    if s.dl[k,i]<.5-s.cs/2:return '찻길에서 0.5 m 안'
  for r,f,num in s.st:
   if min(x+HALF,r[2])-max(x-HALF,r[0])>1e-6 and min(z+HALF,r[3])-max(z-HALF,r[1])>1e-6:
    bk=(r[0] if f[0]>0 else r[2]) if f[0] else (r[1] if f[1]>0 else r[3])
    far=max(abs(x-HALF-bk),abs(x+HALF-bk)) if f[0] else max(abs(z-HALF-bk),abs(z+HALF-bk))
    if far>.31:return f'주차 칸 {num} 안으로 {far:.2f} m'
  return ''
def BC_floor(l):
 s=open(os.path.join(A,'packs',l+'.js'),encoding='utf-8').read();i=s.find('"]=')+3;return json.JSONDecoder().raw_decode(s[i:])[0]
def band_shape(Rs):
 """띠 네모들을 합친 모양에서 좁은 곳·넓은 덩이·짧은 턱(좌표를 눌러 담아 정확히 — 격자 오차 없음)"""
 def snap(vals):
  m={};last=None
  for v in sorted(set(round(t,4) for t in vals)):
   if last is None or v-last>.004:last=v
   m[v]=last
  return m
 mx=snap(v for r in Rs for v in (r[0],r[2]));mz=snap(v for r in Rs for v in (r[1],r[3]))
 Rs=[(mx[round(r[0],4)],mz[round(r[1],4)],mx[round(r[2],4)],mz[round(r[3],4)]) for r in Rs];Rs=[r for r in Rs if r[2]>r[0] and r[3]>r[1]]
 xs=sorted(set(mx.values()));zs=sorted(set(mz.values()));xi={v:i for i,v in enumerate(xs)};zi={v:i for i,v in enumerate(zs)}
 occ=np.zeros((len(zs)-1,len(xs)-1),bool)
 for r in Rs:occ[zi[r[1]]:zi[r[3]],xi[r[0]]:xi[r[2]]]=True
 dx=np.diff(xs);dz=np.diff(zs)
 def runs(o,d):
  out=np.zeros(o.shape)
  for k in range(o.shape[0]):
   i=0
   while i<o.shape[1]:
    if o[k,i]:
     j=i
     while j<o.shape[1] and o[k,j]:j+=1
     out[k,i:j]=d[i:j].sum();i=j
    else:i+=1
  return out
 w=np.minimum(runs(occ,dx),runs(occ.T,dz).T);bad=[]
 lab,n=nd.label(occ&(w<BW-TOL))
 for i in range(1,n+1):
  ks,is_=np.where(lab==i);bad.append(('좁음',(xs[is_.min()],zs[ks.min()],xs[is_.max()+1],zs[ks.max()+1]),f'너비 {w[lab==i].min():.2f} m'))
 Ar=np.zeros((len(zs),len(xs)));Ar[1:,1:]=np.cumsum(np.cumsum(occ*np.outer(dz,dx),0),1);X_=np.array(xs);Z_=np.array(zs)
 def P(x,z):
  i=min(max(np.searchsorted(X_,x,'right')-1,0),len(xs)-2);k=min(max(np.searchsorted(Z_,z,'right')-1,0),len(zs)-2)
  fx=min(max((x-xs[i])/dx[i],0),1);fz=min(max((z-zs[k])/dz[k],0),1)
  return Ar[k,i]*(1-fx)*(1-fz)+Ar[k,i+1]*fx*(1-fz)+Ar[k+1,i]*(1-fx)*fz+Ar[k+1,i+1]*fx*fz
 s=BW+2*TOL;seen=[]
 for k,b in enumerate(zs[:-1]):
  for i,a in enumerate(xs[:-1]):
   if occ[k,i] and a+s<=xs[-1] and b+s<=zs[-1] and P(a+s,b+s)-P(a,b+s)-P(a+s,b)+P(a,b)>=s*s-1e-6 and all(abs(a-p)>3 or abs(b-q)>3 for p,q in seen):
    seen.append((a,b));bad.append(('넓음',(a,b,a+s,b+s),'1.8 m보다 넓은 덩이'))
 for axis in (0,1):
  o=occ if axis==0 else occ.T;d=dx if axis==0 else dz;c0=xs if axis==0 else zs;c1=zs if axis==0 else xs
  pad=np.zeros((o.shape[0]+2,o.shape[1]),bool);pad[1:-1]=o
  for k in range(o.shape[0]+1):
   for e in (pad[k]&~pad[k+1],~pad[k]&pad[k+1]):
    i=0
    while i<len(e):
     if e[i]:
      j=i
      while j<len(e) and e[j]:j+=1
      L=d[i:j].sum()
      if TOL<L<.5:bad.append(('턱',(c0[i],c1[k],c0[j],c1[k]) if axis==0 else (c1[k],c0[i],c1[k],c0[j]),f'{L:.2f} m 짧은 변(어긋나거나 튀어나옴)'))
      i=j
     else:i+=1
 return bad
def crosswalks(j,Rs):
 bad=[]
 def cover(a,b,c,d):
  xs=sorted({a,c}|{min(max(v,a),c) for r in Rs for v in (r[0],r[2])});zs=sorted({b,d}|{min(max(v,b),d) for r in Rs for v in (r[1],r[3])})
  for i in range(len(xs)-1):
   for k in range(len(zs)-1):
    if xs[i+1]-xs[i]<1e-4 or zs[k+1]-zs[k]<1e-4:continue
    px=(xs[i]+xs[i+1])/2;pz=(zs[k]+zs[k+1])/2
    if not any(r[0]-.004<=px<=r[2]+.004 and r[1]-.004<=pz<=r[3]+.004 for r in Rs):return False
  return True
 for q in j['xw']:
  if abs(q['W']-BW)>TOL:bad.append((q['x'],q['z'],f"건널목 너비 {q['W']:.2f} m(1.8 m 아님)"))
  ux,uz=q['ux'],q['uz'];hl=q['L']/2;hw=q['W']/2
  for sd in (-1,1):
   ex,ez=q['x']+ux*sd*hl,q['z']+uz*sd*hl
   r=(min(ex,ex+sd*.05),ez-hw,max(ex,ex+sd*.05),ez+hw) if ux else (ex-hw,min(ez,ez+sd*.05),ex+hw,max(ez,ez+sd*.05))
   if not cover(*r):bad.append((ex,ez,'건널목 끝이 파란 길에 안 닿음'));continue
   px,pz=ex+ux*sd*.3,ez+uz*sd*.3;hit=[b for b in Rs if b[0]-.004<=px<=b[2]+.004 and b[1]-.004<=pz<=b[3]+.004]
   if any(((b[3]-b[1]) if ux else (b[2]-b[0]))>BW+.5 for b in hit):continue    # 가로지르는 띠에 내려섬
   for b in hit:
    lat=(b[1],b[3]) if ux else (b[0],b[2])
    if abs(lat[1]-lat[0]-BW)<.02 and abs((lat[0]+lat[1])/2-(ez if ux else ex))>TOL:bad.append((ex,ez,f'건널목이 이어지는 파란 길 가운데 줄과 {abs((lat[0]+lat[1])/2-(ez if ux else ex)):.2f} m 어긋남'))
 return bad
def b1_check():
 """지하 1층 직원 주차장(12/25 F1): 구운 자료(tools/b1_parking_dump.cjs)로 기둥이 파란 길·건널목·주차 칸·경사로 위에 0개,
 찻길(건널목이 가로지르는 띠 + 화살표 줄)에서 0.5 m 이상인지. 찻길 네모는 건널목·화살표·경사로에서 뽑음(따로 적힌 찻길 자료가 없음)"""
 p=subprocess.run(['node','tools/b1_parking_dump.cjs'],cwd=R,capture_output=True,text=True,timeout=120)
 try:D=json.loads(p.stdout)
 except Exception:return ['B1 주차장 자료를 못 읽음: '+(p.stderr or p.stdout)[-200:]],''
 bb=lambda q:(min(a for a,_ in q),min(b for _,b in q),max(a for a,_ in q),max(b for _,b in q))
 def pip(q,x,z):
  c=False;n=len(q)
  for i in range(n):
   (a,b),(e,f)=q[i],q[i-1]
   if (b>z)!=(f>z) and x<(e-a)*(z-b)/(f-b)+a:c=not c
  return c
 pts=[(i*HALF/3,k*HALF/3) for i in range(-3,4) for k in range(-3,4)]
 on=lambda q,x,z:any(pip(q,x+a,z+b) for a,b in pts)
 # 찻길: 세로로 긴 건널목들이 가로지르는 동서 띠 · 가로로 긴 건널목이 가로지르는 남북 띠(경사로까지) · 경사로
 X=[bb(o['p']) for o in D['xwalk']];S=[bb(o['p']) for o in D['stall']];Rm=[bb(o['p']) for o in D['ramp']]
 tall=[b for b in X if b[3]-b[1]>b[2]-b[0]];wide=[b for b in X if b[3]-b[1]<=b[2]-b[0]]
 lanes=[]
 if tall:lanes.append((min(b[0] for b in S+X),min(b[1] for b in tall),max(b[2] for b in S+X),max(b[3] for b in tall)))
 for b in wide:lanes.append((b[0],b[1],b[2],max([r[3] for r in Rm]+[b[3]])))
 lanes+=Rm
 # 차가 달리는 줄: 화살표 가운데를 그 찻길 길이만큼 늘인 줄
 lines=[]
 for o in D['arrow']:
  x0,z0,x1,z1=bb(o['p']);cx,cz=(x0+x1)/2,(z0+z1)/2;ew=x1-x0>z1-z0
  L=next((l for l in lanes if l[0]<=cx<=l[2] and l[1]<=cz<=l[3] and ((l[2]-l[0]>l[3]-l[1])==ew)),None)
  if L:lines.append(((L[0],cz),(L[2],cz)) if ew else ((cx,L[1]),(cx,L[3])))
 bad=[];gap=9
 for x,z in D['cols']:
  for k,nm in (('walk','파란 길'),('xwalk','건널목'),('stall','주차 칸'),('ramp','경사로')):
   for o in D[k]:
    if on(o['p'],x,z):bad.append(f"B1 기둥 ({x}, {z}): {nm} 위({o['n'][:20]})")
  for l in lanes:
   d=max(l[0]-(x+HALF),(x-HALF)-l[2],l[1]-(z+HALF),(z-HALF)-l[3]);gap=min(gap,d)
   if d<.5:bad.append(f"B1 기둥 ({x}, {z}): 찻길(X {l[0]:.1f}~{l[2]:.1f}, Z {l[1]:.1f}~{l[3]:.1f})에서 {d:.2f} m(0.5 m 미만)")
  for a,b in lines:
   d=seg_dist(x,z,a,b)-HALF-1.0
   if d<.5:bad.append(f"B1 기둥 ({x}, {z}): 차가 달리는 줄에서 여유 {d:.2f} m(0.5 m 미만)")
 return bad,f"지하 1층 직원 주차장: 기둥 {len(D['cols'])}개 · 파란 길 {len(D['walk'])}조각 · 건널목 {len(D['xwalk'])}개 · 칸 {len(D['stall'])}개 · 찻길 {len(lanes)}띠(화살표 {len(D['arrow'])}개에서) · 찻길에서 기둥까지 가장 가까운 거리 {gap:.2f} m"
def main():
 a=sys.argv[1:];tmp=None
 if '--자료' in a:D=a[a.index('--자료')+1]
 else:tmp=tempfile.TemporaryDirectory();D=tmp.name;build(D)
 T=BC.table();bad=[];exc=[];info=[]
 FL={l:Floor(l,D) for l in LV}
 # ② 표 = packs
 for l in LV:
  cols,_=BC.want(l,T);w={(round((q[0][0]+q[1][0])/2,2),round((q[0][1]+q[2][1])/2,2)) for q in cols};h={(round(x,2),round(z,2)) for x,z in FL[l].cols}
  for p in sorted(w-h):bad.append(f'{l} 기둥 {p}: 원본 표에는 있는데 층 자료에 없음(python3 tools/basement_cols.py --적용)')
  for p in sorted(h-w):bad.append(f'{l} 기둥 {p}: 층 자료에만 있음 — 원본 표(levels/1910/cols26.json)에 없는 자리')
 n_col=0
 for m in T['master']:
  x,z=m['x'],m['z']
  for l in LV:
   f=FL[l];y=f.why(x,z)
   if l in m['omit']:
    if not y:bad.append(f"{l} 기둥 ({x}, {z}): 표에는 '{m['omit'][l]}'라 뺐는데 지금은 세울 수 있음 — 모든 층 같은 자리로")
    else:exc.append(f"{l} ({x}, {z}) {m['kind']} 기둥 안 그림: {y}")
   else:
    n_col+=1
    if y:bad.append(f'{l} 기둥 ({x}, {z}) {m["kind"]}: {y}')
    g=min(seg_dist(x,z,p,q) for p,q in f.segs)-HALF-1.0   # 차 가운데 줄 → 기둥 면, 차 반 너비 1.0 m 뺌
    if g<.5:bad.append(f'{l} 기둥 ({x}, {z}): 차가 달리는 줄에서 여유 {g:.2f} m(0.5 m 모자람)')
    m.setdefault('gap',{})[l]=g
 # ③ 줄 간격
 for ax in (0,1):
  rows={}
  for m in T['master']:rows.setdefault(round(m['z' if ax==0 else 'x'],1),[]).append(m['x' if ax==0 else 'z'])
  for c,v in rows.items():
   v=sorted(v)
   g=[q-p for p,q in zip(v,v[1:]) if q-p<18]     # 18 m 넘게 떨어진 것은 같은 줄로 안 봄(따로 선 기둥)
   for p,q in zip(v,v[1:]):
    if q-p<18 and not 8-1e-6<=q-p<=11+1e-6:
     e=next((t for t in SPAN_EXC if t[0]==('Z' if ax==0 else 'X') and abs(t[1]-c)<.06 and abs(t[2]-p)<.06 and abs(t[3]-q)<.06),None)
     (exc if e else bad).append(f"기둥 줄 {'Z' if ax==0 else 'X'} {c}: {p}→{q} 사이 {q-p:.1f} m(8~11 m 아님)"+(' — '+e[4] if e else ''))
   if g:info.append(f"기둥 줄 {'Z' if ax==0 else 'X'} {c}: {len(g)+1}개, 사이 {min(g):.1f}~{max(g):.1f} m")
 # ④ 칸
 for l in LV:
  st=FL[l].j['stalls']
  gone=NOSTALL.get(l,{});nums={t['num'] for t in st}
  for n,y in gone.items():
   if n in nums:bad.append(f'{l} 칸 {n}: 비우기로 한 칸이 다시 생김 — {y}')
   else:exc.append(f'{l} 칸 {n} 비움: {y}')
  if len(st)<STALLS[l]-len(gone):bad.append(f'{l} 주차 칸 {len(st)}칸 — {STALLS[l]-len(gone)}칸(원래 {STALLS[l]}, 일부러 비운 {len(gone)})에서 줄었음')
  for t in st:
   if t['depth']>=4.95 and t['free']<4.7-1e-6 and t['t']!='전기차' and not (t['t']=='발렛' and t['depth']<5.25):bad.append(f"{l} 칸 {t['num']}: 쓸 깊이 {t['free']:.2f} m(4.7 m 모자람)")
 # ⑤ 파란 길
 n_band=0
 for l in LV:
  f=FL[l];n_band+=len(f.bands)
  for kind,b,what in band_shape(f.bands):
   e=next((q for q in BAND_EXC if q[0]==l and b[0]>=q[1]-.01 and b[1]>=q[2]-.01 and b[2]<=q[3]+.01 and b[3]<=q[4]+.01),None)
   s=f'{l} 파란 길 {kind} X {b[0]:.2f}~{b[2]:.2f}, Z {b[1]:.2f}~{b[3]:.2f}: {what}'
   (exc if e else bad).append(s+(' — '+e[5] if e else ''))
 # ⑥ 건널목
 n_xw=0
 for l in LV:
  f=FL[l];n_xw+=len(f.j['xw'])
  for x,z,what in crosswalks(f.j,f.bands):bad.append(f'{l} 건널목 ({x:.2f}, {z:.2f}): {what}')
 # ⑦ 천장 줄
 for l in LV:
  f=FL[l];ce=f.j.get('ceil') or {}
  for key,nm,r in (('L','조명 줄',.12),('P','소방 관 줄',.1)):
   for q in ce.get(key,[]):
    for x,z in f.cols:
     u,v=(x,z) if q['ax']==0 else (z,x)     # ax 0 = 가로(x 따라, c = z), 1 = 세로(z 따라, c = x)
     if abs(v-q['c'])<HALF+r and q['lo']-HALF<u<q['hi']+HALF:bad.append(f"{l} 기둥 ({x}, {z}): 천장 {nm}({'Z' if q['ax']==0 else 'X'} {q['c']:.2f})이 기둥을 지나감")
 if V:
  for s in info:print('  ·',s)
  for m in T['master']:print(f"  기둥 ({m['x']}, {m['z']}) {m['kind']}: 그리는 층 {[l for l in LV if l not in m['omit']]}, 차 줄 여유 최소 {min(m['gap'].values()):.2f} m" if m.get('gap') else f"  기둥 ({m['x']}, {m['z']}): 그리는 층 없음")
 gaps=[g for m in T['master'] for g in m.get('gap',{}).values()]
 print(f'기둥 {n_col}개(자리 {len(T["master"])}곳 × 층) · 파란 길 {n_band}조각 · 건널목 {n_xw}개 · 차가 달리는 줄에서 기둥까지 여유 가장 작은 값 {min(gaps):.2f} m')
 b1bad,b1info=b1_check();bad+=b1bad;print(b1info)
 if exc:
  print(f'예외 {len(exc)}건(까닭이 적힌 것):')
  for s in exc:print('  -',s)
 for s in bad:print('X',s)
 print(f'어긋남 {len(bad)}건')
 return 1 if bad else 0
if __name__=='__main__':sys.exit(main())
