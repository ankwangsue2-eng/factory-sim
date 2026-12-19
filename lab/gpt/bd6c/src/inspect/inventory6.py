"""Choose one non-shared, walkable control section per photographed alley before testing movement."""
from base import *
from scipy.optimize import linear_sum_assignment
import csv
new=D['revision6'];walks=new['walks']
mod={v:k for k,v in new['ids'].items()};mod.update(S118='W2')
index=s.STRtree(es);exclusions=[];rows=[];w=D['w'];G=net(EE)
special={'A01':'시장 뒤 사선','A02':'북서 주택가 남북','A03':'남쪽 주택가 남북','A04':'북쪽 띠 건물 사이'}
places={'W':'③4 ↔ ④4','M':'③1','F':'①4','J':'①3','E':'①5','K':'①2 ↔ ④3','W1':'①1','W2':'①1','N':'③2 ↔ ④1','S':'③3 ↔ ④2'}
for r in D['streets']+[dict(id=k,골목=True,중심선=[nodes[i]for i in walks[mod[k]]],이름=v,폭_m=.93)for k,v in special.items()]:
 if not r['골목']:continue
 name=r['id']
 if name in new['remove']:
  exclusions.append([name,'제외','차로·주차 자리' if name in ['S059','S067','S084','S111','S176'] else '짧은 틈·지붕 경계·담 그림자']);continue
 rows.append(r)
assert len(rows)==176
cost=np.full((len(rows),len(EE)),1e6)
reserved=set(w['goals'].values())
for h in H.values():
 if 'gateNode'in h:reserved.add(h['gateNode'])
avoid=box(26.2,118.24,30.2,120.3)
for jj,r in enumerate(rows):
 n=r['id'];m=mod.get(n)
 L=LineString([nodes[i]for i in walks[m]]if m else r['중심선'])
 R=L.buffer(max(1.6,r['폭_m']/2+.6),quad_segs=4)
 cen=L.interpolate(.5,normalized=True)
 for i in index.query(R,predicate='intersects'):
  a,b,d=EE[i];l=es[i]
  if avoid.intersects(l) or a in reserved or b in reserved or d<.07:continue
  if m and (a not in walks[m] or b not in walks[m]):continue
  if max(a,b)>=3253 and max(a,b)<4563:continue
  overlap=l.intersection(R).length
  score=1.1*L.distance(l.centroid)+.26*cen.distance(l.centroid)+4.5*max(.0,1-min(overlap,1.5)/1.5)+7*max(.0,1-overlap/d)+1.2*(1-abs(np.dot((np.array(nodes[a])-nodes[b])/dist(nodes[a],nodes[b]),np.array(L.coords[-1])-L.coords[0]))/L.length)
  cost[jj,i]=score
ir,ic=linear_sum_assignment(cost)
w['alleys']=[];table=[]
for j,k in zip(ir,ic):
 r=rows[j];a,b,d=EE[k];n=r['id'];m=mod.get(n)
 if cost[j,k]>8:print('inspect',n,round(cost[j,k],1),a,b)
 if cost[j,k]>1e5:continue
 route=[a,b]
 # Require crossing the actual marked stretch. For the new passages use the entire trace.
 if m:route=walks[m]
 w['alleys'].append(dict(id=n,route=route))
 x,y=nodes[route[0]];xx,yy=nodes[route[-1]]
 desc=places.get(m,'유지')
 if n in ['S062','S078','S088','S031','S044','S018','S135']:desc='큰길 횡단 제외'
 if n in ['S051']:desc='불명확 · 원형 유지'
 table.append([n,r['이름'],desc,len(route)-1,round(LineString([nodes[t]for t in route]).length,3),round(x,2),round(y,2),round(xx,2),round(yy,2),' '.join(map(str,route))])
print('total',len(table),'short <0.5',[(q[0],q[4])for q in table if q[4]<.5])
with open(p.parent/'report/alleys.csv','w',encoding='utf-8-sig',newline='')as f:
 csv.writer(f).writerows([['도면번호','이름','1992 대조','통과 선분 수','검사 구간 m','시작 x','시작 y','끝 x','끝 y','필수 통과 노드 · 양방향'],*table,*exclusions])
json.dump(D,open(p/'plan.json','w'),ensure_ascii=False,separators=(',',':'))
