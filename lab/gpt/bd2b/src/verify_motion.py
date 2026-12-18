"""Verify 601 saved frames of the initial one-minute sequence at 10 Hz."""
from buildings import *
import gzip
root=Path(__file__).resolve().parent
a=json.loads(gzip.decompress((root.parent/'report/tests/trajectory.json.gz').read_bytes()))
m=json.loads((root/'plan.json').read_text(encoding='utf-8'))
fixed=np.array(a['fixed'])[:,:2]
w=np.array([q[0] for q in a['steps']])[:,:,:2]
v=np.array([q[1] for q in a['steps']])
x,y,t=[v[:,:,i] for i in range(3)]
L=np.array([5.255]+[2.21]*7);L[5]=2.31;W=np.array([1.225]+[.84]*7);W[5]=.855
pp=np.stack([np.stack([x+c*L*np.cos(t)-k*W*np.sin(t),y+c*L*np.sin(t)+k*W*np.cos(t)],axis=-1)for c,k in [(1,1),(-1,1),(-1,-1),(1,-1)]],axis=2)
V=s.polygons(pp);cars=V.reshape(-1);# The east facade is inset 2.03 m on the ground floor (theatre.js).
NW,NE,SE,SW=m['theatre']['외곽']
ft=[NE[0],NE[1],az(SE,NE)]
def bay(x,y,w,d):return rect(*loc(ft,x,y),ft[-1],w,d)
lobby=bay(-15.07/2,-1.01,15.07,2.04)
booth=bay(-3.049,-1.37,1.686,1.208)
idx=s.STRtree([polyHouse(h)for h in m["b"]]+[theatre.difference(lobby),booth])
def hull(x,y,a,tr):
 l=2.31 if tr else 2.21
 bb=.855 if tr else .84
 return Polygon([(x+j*l*math.cos(a)-k*bb*math.sin(a),y+j*l*math.sin(a)+k*bb*math.cos(a)) for j,k in [(1,1),(-1,1),(-1,-1),(1,-1)]])
park=[hull(*r) for r in m['park']]
wp=s.points(w)
sw=np.linalg.norm(w[:,:,None,:]-w[:,None],axis=-1)+np.eye(w.shape[1])[None,:,:]*999
sf=np.linalg.norm(w[:,:,None,:]-fixed,axis=-1)
distance=s.distance(V[:,:,None],wp[:,None,:])
report=dict(sampleHz=10,samples=len(w),duration=round(a['end'],3),personCount=w.shape[1],trafficCount=v.shape[1],staticCount=len(fixed),walkJourneys=a['arrivals'],vehicleExits=a['exits'],
 distanceMoved_m=np.linalg.norm(np.diff(w,axis=0),axis=-1).sum(0).round(1).tolist(),walkPointsInHouse=len(idx.query(wp.reshape(-1),predicate='within')[0]),closestMovingPedestrians_m=round(float(sw.min()),3),closestWalkerToStanding_m=round(float(sf.min()),3),
 walkerCenterInsideParkedCar=len(s.STRtree(park).query(wp.reshape(-1),predicate='within')[0]),movingCarHitsHouse=len(idx.query(cars,predicate='intersects')[0]), movingCarHitsParkedCar=len(s.STRtree(park).query(cars,predicate='intersects')[0]),closestWalkerToMovingCar_m=round(float(distance.min()),3),
 movingCarHitsMovingCar=sum(int(s.intersects(V[:,i],V[:,j]).sum()) for i in range(V.shape[1])for j in range(i)),
 initialFootpaths=a['people'],initialLanePaths=a['cars'],finalFootpaths=a['finals'],finalLanePaths=a['carfinal'])
report['fixedCentersInsideBody']=len(idx.query(s.points(fixed),predicate='within')[0])
report['secondsBetweenSamples']=.1
report['inTheatreOverhang']=int(sum(lobby.contains(q) for q in s.points(fixed)))
(root.parent/'report/tests/movement.json').write_text(json.dumps(report,indent=1,ensure_ascii=False),encoding='utf8')
print({k:v for k,v in report.items()if type(v)!=list or k=='distanceMoved_m'})
