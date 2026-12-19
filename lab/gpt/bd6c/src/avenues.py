from paths3 import *
v0,keys,hard,barriers,ends=pickle.load(open('/tmp/scene1','rb'));plan.update(v0)
A=plan['b'];H={h['id']:h for h in A}
w=plan['w'];N=w['노드'];E=w['선']
walks=[LineString([N[i],N[j]])for i,j,l in E];walk=s.STRtree(walks)
lots=s.STRtree(hard)
def traffic():
 D=plan['g'];LL=[a['점']for a in D['차로']];turn={(q['from_lane'],q['to_lane']):q['점'] for q in D['회전']}
 for x,y in [(0,1),(6,7),(4,5),(10,11),(12,14),(19,13)]:
  p,q=LL[x][-1],LL[y][0]
  a,b=LL[x][-2],LL[y][1]
  dist0=dist(p,q)*.32
  r=loc([*p,az(a,p)],dist0,0);t=loc([*q,az(b,q)],dist0,0)
  curve=[[round((1-u)**3*l+3*(1-u)**2*u*m+3*(1-u)*u**2*n+u**3*j,5)for l,m,n,j in zip(p,r,t,q)]for u in np.linspace(0,1,16)]
  turn[x,y]=curve;D['회전'].append({'from_lane':x,'to_lane':y,'점':curve})
 v=[];routes=[]
 for ids in [[6,7,8],[9,10,11],[0,1,2],[3,4,5],[12,14,15,16],[17,18,19,13],[0,14,15,16],[3,4,13],[12,1,2],[17,18,19,5],[24,4,5],[0,1,25],[3,25],[24,2],[17,18,21,22],[17,18,21,23],[12,14,21,22]]:
  r=LL[ids[0]].copy()
  for i,j in zip(ids,ids[1:]):r+=turn[i,j][1:]+LL[j][1:]
  bus=ids[0]in [6,9];r=LineString(r)
  wd=1.29 if bus else .94;ln=5.33 if bus else 2.445
  t=np.arange(0,r.length,.22);pos=lambda d:s.get_coordinates(s.line_interpolate_point(r,np.clip(t+d,0,r.length)))
  R=pos(ln*.7)-pos(-ln*.7);R/=np.linalg.norm(R,axis=1)[:,None];U=R[:,::-1]*[1,-1]
  P=pos(0);sh=s.polygons(np.stack([P+R*i*ln+U*j*wd for i,j in [(-1,-1),(-1,1),(1,1),(1,-1)]],axis=1))
  q=s.union_all(sh).simplify(.013).buffer(.035)
  hits=lots.query(q,predicate='intersects')
  if len(hits):print('car',ids,[(keys[j],round(q.intersection(hard[j]).area,3))for j in hits]);continue
  v.append(q);routes.append(ids)
 print('traffic',len(routes),routes)
 plan['routes']=routes
 return s.union_all(v).simplify(.012)
if __name__=='__main__':
 safe=traffic()
 print('park errors',[(k,keys[j])for k,x in zip(keys,hard)if k.startswith('car') for j in lots.query(x,predicate='intersects')if keys[j]!=k])
 print('walk posts',[(keys[j],min(hard[j].distance(q)for q in walks[:1]))for j in []])
 pickle.dump((plan,safe),open('/tmp/scene2','wb'))
