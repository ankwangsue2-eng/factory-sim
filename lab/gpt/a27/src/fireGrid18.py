"""Build wall fixtures by curved-room coverage. No rendering call or GPU needed.
Uses a conservative 25cm lattice, no corner cutting, in the floor's CAD coordinates."""
import numpy as np,math,json,subprocess
from pathlib import Path
from PIL import Image,ImageDraw
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra,connected_components
from scipy.spatial import cKDTree
P=Path(__file__).resolve().parent
A=P.parent
J=json.JSONDecoder().raw_decode((P/'source/jyp_data.js').read_text('utf-8-sig').split('JYP_DATA=')[1])[0]
T=json.loads((A/'cinema/section12.js').read_text('utf-8-sig').split('const sectionFloors12=')[1].strip().rstrip(';'))
from access18 import adjust18
C=S=.25
W,H=400,416
baseX,baseZ=250,-66
court=[[40-20*math.cos(i*math.pi/80),14-10*math.sin(i*math.pi/80)]for i in range(81)]+[[60,59],[58,61.5],[55,62],[25,62],[22,61.5],[20,59]]
def world(p):return [[260+x,18-y] for x,y,*_ in p]
def px(x,z):return (round((x-baseX)/C-.5),round((z-baseZ)/C-.5))
def loop(p):return [px(x,z) for x,z in world(p)]
# Mirror the shell and hole projection in cinema/section12.js. Ordinates
# here are CAD local x,y. Grid positions and exported normals are world X,Z.
FACADE=json.loads((P/'source/외부_facade.json').read_text('utf8'))
OUTSIDE=[v[:2] for v in J['outer']]
def pip(x,y,p):
 inside=False
 for (a,b),(u,v) in zip(p,p[1:]+p[:1]):
  if (b>y)!=(v>y) and x<(u-a)*(y-b)/(v-b)+a:inside=not inside
 return inside
def projected(p,holes):
 total=0;spans=[]
 for (x,y),(u,v) in zip(p,p[1:]+p[:1]):
  l=math.hypot(u-x,v-y)
  if l>0:spans.append((x,y,(u-x)/l,(v-y)/l,l,total))
  total+=l
 cuts=[]
 for X,Y,w in holes:
  best=math.inf
  for x,y,c,s,l,m in spans:
   t=max(0,min(l,(X-x)*c+(Y-y)*s));err=math.hypot(X-x-t*c,Y-y-t*s)
   if err<best:best=err;mark=m+t
  for j in (-1,0,1):cuts.append([mark+j*total-w/2,mark+j*total+w/2])
 for x,y,c,s,l,m in spans:
  pts=sorted({m,m+l}|{t for pair in cuts for t in pair if m<t<m+l})
  for b,e in zip(pts,pts[1:]):
   t=(b+e)/2
   if not any(i<t<j for i,j in cuts):yield x+(t-m)*c,y+(t-m)*s,math.atan2(s,c),e-b
def courtOpenings(f):
 if f==1:return [[40,4,10.13],[60,42,3],[21.4,60.7,3.22],[60,58.45,1.1]]
 if f==2:return [[20,44,2.2],[60,34.5,2.2]]
 if f==4:return [[20,54,3],[20,34,3.6],[20,17,3],[60,45,2.4],[60,25,2.4],[43.4,62,3.6]]
 if f>=5:return [[20,54,3],[43.4,62,3.6]]
 return []
def floor(f):
 a=T[f-1]
 return adjust18(f,json.loads(json.dumps({k:T[v][k] if k in ('zones','cores','edges','doors') and type(v)==int else v for k,v in a.items()})))
def geometry():
 source=json.dumps([floor(f) for f in range(1,18)]).encode()
 return json.loads(subprocess.check_output(['node',str(P/'fireFixtures18.cjs')],input=source))
def plan(f,meshes):
 d=floor(f)
 slab=np.zeros((H,W),dtype=np.uint8)
 E=d['edges'];D=d['doors']
 def face(p,mode=True):
  # Fill only pixel centres actually inside the slab, not a phantom outside
  # row along exterior tangents. Crossings are paired by even/odd parity.
  points=world(p)
  for j in range(max(0,px(0,min(z for x,z in points))[1]),min(H,px(0,max(z for x,z in points))[1]+1)):
   z=baseZ+C*(j+.5)
   crossings=sorted(x+(z-y)*(u-x)/(v-y) for (x,y),(u,v) in zip(points,points[1:]+points[:1]) if (y>z)!=(v>z))
   for x,u in zip(crossings[::2],crossings[1::2]):
    slab[j,math.ceil((x-baseX)/C-.5):math.ceil((u-baseX)/C-.5)]=mode
 if f<8:
  face(J['outer']);face(court,False)
  if f==1:face([(35,-13),(45,-13),(45,5),(35,5)],False)
 else:
  for p in d['plate']+d['bridges']:face(p)
 for k,n,p in d['zones']:
  if k in ('void','shaft'):
   for r in p:face(r,False)
 for k,i,n,p in d['cores']:
  if k in ('ev','esc','stair','shaft'):face(p,False)
 b=Image.fromarray(slab).copy();g=ImageDraw.Draw(b)
 pos=[];norm=[]
 def wall(e,ref,side=0):
  x,z,a,L,w=e[:5];c,s=math.cos(a),math.sin(a)
  p=px(x-c*L/2,z+s*L/2);q=px(x+c*L/2,z-s*L/2)
  g.line((p,q),0,max(1,round(abs(w)/S)))
  # At 17F face the 전망 바 from the *outside* of its solid WC partition.
  if f==17 and abs(x-332.2)<.005 and abs(z+51.73)<.005:side=1
  elif w<.095 or L<.70 or e[-1]=='wc':return
  if ref>=0 and f==1 and abs(x-300)<6.4 and z>13:return
  for t in ([0] if ref==-4 else np.linspace(.345-L/2,L/2-.345,max(2,int((L-.69)/.48)+2))):
   X=x+c*t;Z=z-s*t
   for sign in ([side] if side else (1,-1)):
    v=a+(math.pi if sign<0 else 0);u=X+math.sin(v)*w/2;z0=Z+math.cos(v)*w/2
    pos.append((u,z0));norm.append((math.sin(v),math.cos(v),v,ref,L))
 def shell(p,holes,ref,off,thick):
  # The courtyard is traced on its outside face. Facades are inset inwards.
  for x,y,a,l in projected(p,holes):
   if ref==-2 and f<11 and not (y>67 or x<5 or x>75):continue # balustrade
   wall([260+x-off*math.sin(a),18-y-off*math.cos(a),a,l,thick],ref,1 if off<0 else -1)
 for i,e in enumerate(E):
  x,y=e[0]-260,18-e[1]
  if f==1 and (20<x<23 and 59<y<64.1 or 34.99<x<45.01 and y<4.5):continue
  if (f<8 and (not pip(x,y,OUTSIDE) or pip(x,y,court))) or (8<=f<13 and not any(pip(x,y,p) for p in d['plate'])):continue
  wall(e,i)
 extraDoors=[]
 if f<8:
  holes=courtOpenings(f)
  shell(court,holes,-1,-.134,.253)
  for x,y,w in holes:extraDoors.append([x+260,18-y,math.pi/2 if abs(x-40)>10 else 0,w,'port'])
  exterior=[]
  if f==1:
   extraDoors.extend([x,z,0,w,'outside'] for x,z,w,k in FACADE['SHOP_DOOR']['rows'])
   # Display sizes below are the broadest possible in facade_fit.js.
   exterior=[[x-260,18-z,w+(.6 if k=='g' else .1)] for x,z,w,k in FACADE['SHOP_DOOR']['rows']]
   exterior+=[[x-260,18-z,6.24] for x,z in FACADE['SHOP_WIN']['rows']]+[[40,-12,10.03]]
  if f==7:exterior=[[40,78,15.02]]
  shell(OUTSIDE,exterior,-3,.13,.235)
 elif f<=12:
  for p in d['plate']:
   cuts=[]
   for poly in d['bridges']:
    xy=np.asarray(poly);x=xy[:,0].max() if min(t[0] for t in p)>40 else xy[:,0].min()
    yy=xy[abs(xy[:,0]-x)<.01,1];cuts.append([x,(yy.min()+yy.max())/2,np.ptp(yy)])
   off=.13*np.sign(sum(x*v-y*u for (x,y),(u,v) in zip(p,p[1:]+p[:1])))
   shell(p,cuts,-2,off,.24)
 # At 9F the span between both bridge abutments is 40 m. The return fits
 # entirely inside the rounded recess, clear of the 5 m through-route.
 if f==9:wall([300,-10.975,0,1.2,.26],-4,1)
 # Return at the edge of 그릇 1. The existing outer storage wall is
 # over 24 m from the opposite end of this otherwise fully glazed wing.
 if f==8:wall([320.71,8.87,math.atan2(2.94,2.04),1.2,.26],-4,-1)
 # Raw footpoint clearance audit in both directions. Shaft landing inside a car is counted separately.
 blocks=np.array(b)
 fail=[];checked=0
 for i,(x,z,a,w,k) in enumerate(D):
  if k=='ev' or k=='wc':continue
  checked+=1
  for s in (-.9,.9):
   X,Y=px(x+s*math.sin(a),z+s*math.cos(a))
   if not (0<=X<W and 0<=Y<H and blocks[Y,X]):fail.append([i,k,x,z,s])
 # Rendered display islands, desks, chairs, planters and protected posts.
 # The clearance envelope in front of each cabinet is tested separately.
 fixtures=meshes['chairs']
 for x,z,a,w,t in fixtures:
  if min(w,t)<.135:continue
  c,s=math.cos(a),math.sin(a)
  r=(abs(c)*w+abs(s)*t)/2;q=(abs(s)*w+abs(c)*t)/2
  i,j=px(x-r,z-q);u,v=px(x+r,z+q)
  dz=(baseZ+C*(np.arange(j,v+1)+.5)-z)[:,None]
  dx=baseX+C*(np.arange(i,u+1)+.5)-x
  blocks[j:v+1,i:u+1][(abs(c*dx-s*dz)<w/2+.012)&(abs(s*dx+c*dz)<t/2+.012)]=0
 # Avoid all door leaves, sloped escalator wells, glazing, and corridors opening into cinema.
 pos=np.array(pos);norm=np.array(norm);Q=pos+norm[:,:2]*.48
 valid=np.ones(len(pos),bool)
 for x,z,a,w,k in D+extraDoors+meshes['entries']:
  dx,dz=(pos-[x,z]).T;c,s=math.cos(a),math.sin(a)
  valid&=(abs(dx*c-dz*s)>.49+w/2)|(abs(dx*s+dz*c)>1.42)
 for x,z in [(295.8,15.3),(304.2,15.3)]:
  if f==1:valid&=np.linalg.norm(pos-[x,z],axis=1)>2.38
 for k,x,z,a in d.get('hardware',[]):
  if k not in ('소화전함','CCTV'):valid&=np.linalg.norm(pos-[x,z],axis=1)>.81
 # Front clear space. Four-axis OBB test versus the rendered furniture,
 # rather than relying on the grid to catch thin display components.
 for x,z,a,w,t in fixtures+meshes['walls']:
  c,s=math.cos(a),math.sin(a)
  dx,dz=(Q-[x,z]).T
  sn,cn=norm[:,:2].T
  co=abs(c*cn+s*sn);si=abs(s*cn-c*sn)
  valid&=((abs(c*dx-s*dz)>w/2+.39*co+.47*si)|(abs(s*dx+c*dz)>t/2+.39*si+.47*co)|
          (abs(cn*dx-sn*dz)>.39+.5*(w*co+t*si))|(abs(sn*dx+cn*dz)>.47+.5*(w*si+t*co)))
 # Exact side of solid wall, 0.48m to the working point. The reveal is recessed.
 for k in [-.28,0,.28]:
  ii,jj=np.rint((Q+norm[:,[1,0]]*[k,-k]-[baseX,baseZ])/C-.5).astype(int).T
  valid&=blocks[jj.clip(0,H-1),ii.clip(0,W-1)]>0
 ii,jj=np.rint((Q-[baseX,baseZ])/C-.5).astype(int).T;ix=jj*W+ii
 G=blocks.astype(bool)
 idx=np.arange(W*H).reshape(H,W)
 L=[];R=[];F=[]
 for dz,dx in [(0,1),(1,0),(1,1),(1,-1)]:
  z,x=np.nonzero(G[1:-1,1:-1]);z+=1;x+=1
  k=G[z+dz,x+dx]&G[z,x+dx]&G[z+dz,x]
  u=idx[z[k],x[k]];v=idx[z[k]+dz,x[k]+dx]
  L.extend([u,v]);R.extend([v,u]);F.extend([np.full(len(u),C*math.hypot(dz,dx))]*2)
 net=csr_matrix((np.concatenate(F),(np.concatenate(L),np.concatenate(R))),shape=(W*H,W*H))
 _,comp=connected_components(net);count=np.bincount(comp);viable=np.bincount(comp[ix[valid]],minlength=len(count))>0
 cells=G.ravel()&(count[comp]>=36)
 avail=valid&cells[ix];I=[];dist=np.full(len(comp),np.inf)
 # Lower bound with *all* legal wall candidates. Visit hard-to-reach
 # corners before large open spaces and never discard an unserved cell.
 minDist=dijkstra(net,indices=ix[avail],min_only=True)
 if not np.all(np.isfinite(minDist[cells])):raise ValueError(('No wall in component',f))
 offsets=np.hypot(baseX+C*(ix%W+.5)-pos[:,0],baseZ+C*(ix//W+.5)-pos[:,1])
 doorDist=cKDTree(np.array([q[:2] for q in D])).query(pos)[0]
 def choose(j):
  I.append(int(j));avail[:]&=np.linalg.norm(pos-pos[j],axis=1)>1.35
  # Do not populate the opposite face of a common interior wall.
  if norm[j,3]>=0:avail[:]&=(norm[:,3]!=norm[j,3])|(norm[:,:2]@norm[j,:2]>.99)
  return dijkstra(net,indices=ix[j],limit=19.80)+offsets[j]
 # Fix both service walls to their centres. All other support coordinates
 # are calculated directly on one face of an existing CAD segment.
 if f in (8,9):
  j=np.where((norm[:,3]==-4)&avail)[0][0]
  dist=np.minimum(dist,choose(j))
 for _ in range(160):
  pending=cells&(dist>19.80)
  if not pending.any():break
  i=np.argmax(np.where(pending,minDist,-1))
  dd=dijkstra(net,indices=i,limit=19.80)
  reach=dd[ix]+offsets
  costs=abs(reach-8.6)+np.where(norm[:,3]<0,2,0)+np.maximum(1.3-norm[:,4],0)+.6*abs(doorDist-2.8)
  j=np.argmin(np.where(avail&(reach<19.80),costs,np.inf))
  if not avail[j] or not reach[j]<19.80:raise ValueError(('No cabinet',f,baseX+C*(i%W+.5),baseZ+C*(i//W+.5),np.min(reach[avail])))
  dist=np.minimum(dist,choose(j))
 # Prune redundant cabinets. Recompute final maxima independently.
 points=idx.ravel()[cells]
 M=np.array([dijkstra(net,indices=ix[j],limit=19.8)[points]+offsets[j] for j in I])
 keep=np.ones(len(I),bool)
 for k in reversed(range(len(I))):
  if norm[I[k],3]!=-4:
   keep[k]=False
   if M[keep].min(axis=0).max()>19.32:keep[k]=True
 I=np.asarray(I)[keep];dist[cells]=M[keep].min(axis=0)
 unmet=int(np.count_nonzero(dist[cells]>19.8))
 # Horizontal check covers the complete slab including under furniture
 # and all isolated slivers. Reserve the half-diagonal of each grid cell.
 points=np.flatnonzero(slab);P0=np.array([baseX+C*(points%W+.5),baseZ+C*(points//W+.5)]).T
 hydr=[];d0=np.full(len(points),np.inf)
 for _ in range(60):
  if d0.max()<24.75:break
  k=np.argmax(d0);ds=np.linalg.norm(pos[I]-P0[k],axis=1)
  thin=np.array([n>=0 and E[int(n)][4]<.15 for n in norm[I,3]])
  j=I[np.argmin(abs(ds-9.2)+(norm[I,4]<1.1)*7+thin*12)]
  if j in hydr or ds.min()<24.75 and np.linalg.norm(pos[j]-P0[k])>=24.75:j=I[np.argmin(ds)]
  if j in hydr:raise ValueError(('Hydrant',f,d0[k]))
  hydr.append(j);d0=np.minimum(d0,np.linalg.norm(P0-pos[j],axis=1))
 result=[[round(float(pos[j,0]),4),round(float(pos[j,1]),4),round(float(norm[j,2]),6),int(j in hydr),int(norm[j,3])]for j in I]
 audit=dict(level=f,horizontalCells=len(points),grid=C,ext=len(I),hydrants=len(hydr),walkMax=round(float(dist[cells].max())+C/math.sqrt(2),3)if cells.any()else None,horizontalMax=round(float(max(d0,default=0))+C/math.sqrt(2),3),cells=int(cells.sum()),noCandidateCells=int((G.ravel()&(count[comp]>=36)&~viable[comp]).sum()),beyond=unmet,small=int((G.ravel()&(count[comp]<36)).sum()),doorChecks=checked,suspect=fail,changes=d['access18'])
 print(f,len(I),len(hydr),audit['walkMax'],audit['horizontalMax'],audit['noCandidateCells'],unmet,len(fail),flush=True)
 assert audit['walkMax']<=20 and audit['horizontalMax']<=25 and not unmet and not audit['noCandidateCells']
 return result,audit
if __name__=='__main__':
 all={};rows=[];meshes=geometry()
 for f in range(1,18):
  q,audit=plan(f,meshes[str(f)]);all[str(f)]=q;rows.append(audit)
 (P/'fire18.json').write_text(json.dumps(all,separators=(',',':')),'utf8')
 (A/'checks/grid18.json').write_text(json.dumps(rows,ensure_ascii=False,indent=1),'utf8')

