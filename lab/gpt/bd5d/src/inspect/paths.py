from base import *
from collections import defaultdict,Counter
import pickle
def steps(occ,kind,z,n):occ.append([kind,z,n])
def create():
 occ=[]
 def add(kind,key,z):
  if not z.is_empty and z.area>.00001:occ.append((kind,key,z))
 for k,h in H.items():
  b=body[k]
  if h.get('shops'):
   # Cut the shop's recess out of the main wing. Restore any projecting annex.
   for key,i,uid,c,theta,market,inset,w,*_ in A['shops']:
    if k==key:
     f=(*c[:2],theta)
     b=b.difference(rect(f,1.26,inset+.3,0,inset*.5-.08))
   for x,y,w,d,*_ in h['wings'][1:]:b=b.union(rect(h['r'],w,d,x,y))
  if h.get('recess'):
   f=(*h['threshold'],h['r'][2]+h['entry']*math.pi/2)
   b=b.difference(rect(f,1.24,.796,0,-.29))
  add('body',k,b)
 add('body','T01',body['T01'])
 for j,(x,y,h,r,k,name)in enumerate(D['trees']):
  add('tree',f'{name}-{j+1}',Point(x,y).buffer(r*.066,quad_segs=12))
 for i,(xyz,a,z,ex) in enumerate(A['poles']):
  add('pole','p%d'%(i+1),Point(xyz[:2]).buffer(.174 if ex else .158,quad_segs=10))
 for i,(x,y,a,l) in enumerate(D['park']):
  add('park','park%d'%(i+1),rect((x,y,a),4.62 if l else 4.42,1.71 if l else 1.68))
 for k,x in enumerate(D['stops']):add('stop',x['id'],Point(x['위치']).buffer(.087))
 # capture actual boxes between ankle height and head. Exclude doormats, intentional floor slabs, trim and freely moving objects
 keep={'border':'wall','gateHouse':'post','leanKitchen':'lean','accessWorks':'stair','platform':'bench','gateDoor':'wing','storefront':'shop','gas':'gas','basin':'sink','jarLine':'jar','bicycle':'bike','pushcart':'cart','fitTrade':'goods','wares':'goods','cinema':'lobby','aperture':'frame','facade':'facade','gateOther':'mail','laundry':'line','coal':'coal'}
 for k,lab,n,(x,y,z),w,d,h,a,t in A['boxes']:
  if lab not in keep or min(z+h/2,1.70)-max(z-h/2,.20)<.002:continue
  if lab=='gateDoor'and h<1.9:continue
  if lab=='border'and h<.43:continue
  if lab in ('facade','aperture')and (z+h*.5<.55 or min(w,d)<.024 or h<.12):continue
  if lab=='storefront' and h<.095 and max(w,d)<.47:continue

  if lab=='cinema'and k=='T01'and t==3 and z>1.2:continue
  add(keep[lab],k,rect((x,y,a),w,d))
 for k,lab,n,(x,y,z),(X,Y,Z),r,R in A['pipes']:
  if max(z,Z)<.2 or min(z,Z)>1.7:continue
  if lab not in ('gas','coal','basin','laundry','signal','fitTrade','cinema','pushcart','bicycle','wares','storefront')or max(r,R)<.024:continue
  add('signal'if lab=='signal'else keep[lab],k,LineString([(x,y),(X,Y)]).buffer(max(r,R),quad_segs=4))
 for k,n,pos,r,h in A['pots']:
  if pos[2]<1.7:add('jar',k,Point(pos[:2]).buffer(r,quad_segs=6))
 for k,n,pos,an,m in A['jars']:
  if pos[2]<1.7:add('jar',k,rect((*pos[:2],an),m*.461+.11,.684))
 for k,pos,r in A['blooms']:
  if pos[2]<1.7 and pos[2]+1.57*r>.20:add('plant',k,Point(pos[:2]).buffer(r,quad_segs=7))
 # Coalesce repeated boxes by family and lot
 out=defaultdict(list)
 for k,n,z in occ:out[k,n].append(z)
 return [(k,n,s.union_all(L,grid_size=.0001))for (k,n),L in out.items()]
def read():
 file=Path('occ-final.pkl')
 if not file.exists():pickle.dump(create(),open(file,'wb'))
 return pickle.load(open(file,'rb'))
occ=read()
def index(setup):
 o=[(k,n,q)for k,n,q in occ if setup(k,n)]
 return s.STRtree([z[2]for z in o]),o
def lookup(which,geom,rad=0):
 t,items=which
 return [(items[i][0],items[i][1])for i in t.query(geom,predicate='dwithin',distance=rad)]
now=index(lambda k,n:True)
ideal=index(lambda k,n:k!='wing')
base=index(lambda k,n:k in ['body','wall','post','lean','tree','pole','park','stair','bench','jar','goods','cart','sink','bike','gas','coal','lobby','signal','stop'])
if __name__=='__main__':
 print('occ',len(occ))
 for which in [base,ideal,now]:
  for r in [0,.25,.3]:
   hits={i:lookup(which,e,r)for i,e in enumerate(es)}
   good={i for i,h in hits.items() if not h};g=net([EE[i]for i in good])
   cur=ids(g)[0]
   print('g',r,len(EE)-len(good),describe(g),Counter(k for i,items in hits.items()for k in set(k for k,n in items)))
   if r==.3: print('assigned',[(k,h['node'] in cur,[hits[i] for i,e in enumerate(EE)if h['node']in e[:2]])for k,h in H.items() if 'node'in h])
   if which==now and r in (0,.3):
    print('eg',[(i,EE[i][:2],v[:3])for i,v in hits.items()if v][:5])
 for R in [.0,.2341,.3,.5,.75,1,2]:
  print('gate reach',R,Counter(H[k]['family']for k,h in H.items()if es[et.nearest(Point(h['gate'][:2]))].distance(Point(h['gate'][:2]))<=R))
 for k in [-3.049,-6.06,-8,-11,-14]:
  print('Theatre',k,[(u,v,round(Point(pt(T,k)).distance(t),3))for u,v,t in occ if v not in ['T01'] and t.intersects(LineString([pt(T,k,0),pt(T,k,2.5)]))])

