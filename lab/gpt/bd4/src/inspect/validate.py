"""Validate the shipped geometry, not just nominal offsets. Run from inspect/."""
from paths import *
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
dest=D['w']['goals'];R=p.parent/'report';tests=R/'tests'
checks=list(csv.reader(open(R/'checks.csv',encoding='utf-8-sig')))[:53]
assert len(checks)==53
def check(name,n,bad,low='',high=''):
 failed=list(bad);checks.append([name,int(n),n-len(failed),len(failed),low,high,' '.join(map(str,failed[:10]))])
 if failed:print(name,len(failed),failed[:5])
def forbidden(I):
 i,j=I[0].query(es,predicate='dwithin',distance=.45);return set(map(int,i))
def explore(exclude=()):
 edges=[(i,j,w)for k,(i,j,w) in enumerate(EE)if k not in exclude]
 i,j,v=zip(*edges);a=csr_matrix((v,(i,j)),shape=(len(nodes),)*2);return dijkstra(a,directed=False,indices=[dest[q]for q in ['BS1','BS2','north','east']],return_predecessors=True)
def chain(target,idx=0):
 L=[];i=target
 while i>=0:L.append(i);i=int(prev[idx,i])
 return L
inter=forbidden(now);ds,prev=explore(inter)
print('clean graph',ds.shape,'max',round(ds.max(),2))
check('D01 보행선 90 cm 통과',len(es),sorted(inter))
check('D02 고립 노드',len(nodes),np.where(~np.isfinite(ds).all(axis=0))[0])
def arrivals(k):
 h=H[k];m=dest[k]
 return np.isfinite(ds[:,m]).all() and all(h['gateNode']in chain(m,j)for j in range(4)) and dist(nodes[m],h['threshold'])<.005 and any(k==a[0]and a[1]==h['entryWing']and dist(nodes[m],a[2][:2])<.78 and a[4]>=.9 for a in A['doors'])
check('D03 골목 ↔ 대문 ↔ 현관 앞',len(homes),[k for k in homes if not arrivals(k)])
for market in [False,True]:
 st=[a for a in A['shops']if a[5]==market]
 check('D05 시장 53칸 왕복' if market else 'D04 일반점포 67칸 왕복',len(st),[k for _,i,k,q,*_ in st if dist(nodes[dest[k]],q[:2])>.60 or not np.isfinite(ds[:,dest[k]]).all()])
check('D06 극장 북·동 경로와 매표·대기·입장',6,[q for q in ['T01','ticket','queue']for r in [2,3] if not np.isfinite(ds[r,dest[q]])])
# Moving accordion gate is supported in each jamb. The leaf moves only over this envelope.
v=index(lambda k,n:k not in ['wing','mail','post'])
check('D07 접이식 대문 개폐 궤적',len(homes),[k for k in homes if lookup(v,rect(H[k]['gate'],H[k]['gate'][3]-.18,.114,0,-.083))])
def traffic_sweep():
 data=D['g'];LL=[a['점'] for a in data['차로']]
 turn={(z['from_lane'],z['to_lane']):z['점'] for z in data['회전']}
 swept=[]
 for ids in D['routes']:
  r=LL[ids[0]].copy()
  for i,j in zip(ids,ids[1:]):r+=turn[i,j][1:]+LL[j][1:]
  bus=ids[0]in [6,9];r=LineString(r)
  wd=1.29 if bus else .94;ln=5.33 if bus else 2.445
  t=np.arange(0,r.length,.22);pos=lambda d:s.get_coordinates(s.line_interpolate_point(r,np.clip(t+d,0,r.length)))
  R=pos(ln*.7)-pos(-ln*.7);R/=np.linalg.norm(R,axis=1)[:,None];U=R[:,::-1]*[1,-1]
  P=pos(0);sh=s.polygons(np.stack([P+R*i*ln+U*j*wd for i,j in [(-1,-1),(-1,1),(1,1),(1,-1)]],axis=1))
  q=s.union_all(sh).simplify(.013).buffer(.035)
  swept.append(q)
 return s.union_all(swept).simplify(.012)
swept=traffic_sweep()
check('D08 차로 조합별 주행 공간',len(D['routes']),lookup(now,swept))
parked=[(n,o)for k,n,o in occ if k=='park']
check('D09 주차 자리',len(parked),[n for n,o in parked if any(j!=n for t,j in lookup(now,o))])
hits=json.load(open('hit3.json'))
for i,(name,kind) in enumerate([('나무 줄기','trunk'),('가지','branch'),('전봇대','pole'),('평상','platform'),('장독대','jarLine'),('빨랫줄','laundry'),('LPG','gas'),('대야','basin'),('연탄','coal'),('간판 인쇄면','face')],10):
 n=len(D['trees'])if i<=11 else len(D['poles'])if i==12 else 67 if i==19 else sum(1 for q in A['items']if q[1]==kind)
 check('D%02d '%i+name,n,[u for u,h in hits if u[1]==kind])
# Intentionally insert solid walls into the only way to a front door or counter.
bad=[]
for k in ['C1','N2','P157','P158','P005','B360','B393','T01','ticket']:
 n=dest[k];block=Point(nodes[n]).buffer(.55)
 db=now[1]+[('probe','barrier',block)]
 blocked=forbidden((s.STRtree([o for t,x,o in db]),db));after,_=explore(blocked)
 if np.isfinite(after[0,n])or not blocked:bad.append(k)
check('D20 의도적 차단 검출',9,bad)
roads=[LineString(q['중심선']) for q in D['streets']]
cuts=[]
for ix,xy,span in [(0,[153.32,204],6),(1,[121.22,175.2],4.25),(0,[143.61,135],6)]:
 r=roads[ix];m=r.project(Point(xy));a=r.interpolate(m);b=r.interpolate(m+.05)
 cuts.append(rect([a.x,a.y,math.atan2(b.y-a.y,b.x-a.x)],2.32,span*2+3))
bars=[roads[ix].buffer(e+.27).difference(s.union_all(cuts)) for ix,e in [(0,6),(1,4.25)]]
check('D21 큰길 횡단보도 외 진입',len(es),[i for i,g in enumerate(es) if any(z.intersects(g)for z in bars)])
M=json.load(open(tests/'transit.json'))
for i,lab,key0 in [(22,'차체·구조물','carBody'),(23,'차체끼리','vehicles'),(24,'차체·사람','people'),(25,'보행자·구조물','walking')]:
 check('D%d '%i+lab,M['peopleSamples'if i==25 else 'vehicleSamples'],list(range(M[key0])))
# Two independent corner-to-destination traversals and the reverse path lengths, in metres.
with open(R/'routes.csv','w',encoding='utf-8-sig',newline='')as f:
 writer=csv.writer(f);writer.writerow(['목적지','노드','동','북','정류장 1','정류장 2','극장 북측 길','시장 동측 길','정류장 1로 복귀하는 순서'])
 for k,m in dest.items():writer.writerow([k,m,*nodes[m],*np.round(ds[:,m],3),' '.join(map(str,chain(m)))])
with open(R/'checks.csv','w',encoding='utf-8-sig',newline='')as f:csv.writer(f).writerows(checks)
print(len(checks)-1,'tests',sum(int(z[3])for z in checks[1:]),'failed')
assert not sum(int(z[3])for z in checks[1:])
