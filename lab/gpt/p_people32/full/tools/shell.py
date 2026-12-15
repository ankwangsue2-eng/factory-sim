"""Manifold-compatible ring transitions, one welded surface for all body regions.
Duplicate seam vertices are emitted for UV differences only. Normals and skinning are evaluated first."""
import itertools,math
from bake import *
def sweep(d):
 pos=[];where=[];segments=[];rings={};names=['Torso','Arm_L','Arm_R','Leg_L','Leg_R'];npis=np.pi
 def section(name,ts,n):
  # All vertex rings are oriented from the spine to the right cheek, then to the left.
  tv=np.broadcast_to(ts[:,None],(len(ts),n))
  a=np.broadcast_to(np.linspace(-np.pi,np.pi,n,endpoint=False)[None,:],tv.shape)
  x,z,u,v=surface(d,name,tv,a)
  xyz=np.stack([x,1-tv,z],axis=-1)
  mx=len(pos)
  pos.extend(xyz.reshape(-1,3));where.extend(np.stack([a,tv,np.zeros_like(a)+names.index(name)],axis=2).reshape(-1,3))
  r=np.arange(mx,len(pos)).reshape(tv.shape)
  cells=np.stack([r[:-1],r[1:],np.roll(r[1:],-1,1),np.roll(r[:-1],-1,1)],axis=2).reshape(-1,4)
  face(cells[:,[0,1,2]],name);face(cells[:,[0,2,3]],name)
  return r
 def face(tris,name,force=None):
  ids=np.asarray(tris).reshape(-1,3)
  segments.append((ids,name,force))
 def cap(r,top,name):
  center=np.mean([pos[k] for k in r],axis=0);idx=len(pos);pos.append(center);where.append((np.pi,1-center[1],names.index(name)))
  a=np.stack([r,np.roll(r,-1),np.zeros_like(r)+idx],axis=1)
  if not top:a=a[:,::-1]
  face(a,name,'cap')
 def strip(U,D,name,force=None,reverse=False):
  # Connect U and D in their specified order. Endpoint ids can wrap.
  uu,dd=len(U)-1,len(D)-1;A=[];i=j=0
  while i<uu or j<dd:
   if j==dd or (i<uu and (i+1)*dd<(j+1)*uu):
    A.append([U[i],D[j],U[i+1]]);i+=1
   else:A.append([U[i],D[j],D[j+1]]);j+=1
  if reverse:A=np.asarray(A)[:,::-1]
  face(A,name,force)
 def arc(r,a,b):return [r[i%len(r)] for i in range(a,b+1)]
 def join(U,D,name):
  # Match angles by chord length on child exposed arcs.
  a=np.array([pos[j] for j in D]);dists=np.sqrt((np.diff(a[:,[0,2]],axis=0)**2).sum(1));uu=len(U)
  frac=np.cumsum(np.r_[0,dists])/dists.sum();target=frac*uu
  i=j=0;A=[]
  while i<uu or j<len(D)-1:
   if j==len(D)-1 or (i<uu and i+1<target[j+1]):
    A.append([U[i%uu],D[j],U[(i+1)%uu]]);i+=1
   else:A.append([U[i%uu],D[j],D[j+1]]);j+=1
  face(A,name,'join')
 # shoulder and chest are created from each survey, at higher longitudinal density around the face
 def samples(keys):
  pts=[]
  for a,b in zip(keys,keys[1:]):
   if b[0]-a[0]>1e-6:pts.extend(np.linspace(a[0],b[0],max(1,int(np.ceil((b[0]-a[0])/b[1]))),endpoint=False))
  return np.array(pts+[keys[-1][0]])
 high=section('Torso',samples([(0,0),(.01,.002),(.163,.00265),(d['armStart']-.008,.004)]),72)
 cap(high[0],True,'Torso')
 trunk=section('Torso',samples([(d['armStart'],0),(.51,.007),(d['split']-.008,.006)]),72)
 arms={};legs={}
 for side in 'LR':
  name='Arm_'+side
  arm=section(name,samples([(d['armStart'],0),(.492,.009),(.533,.005),(d['armEnd'],.004)]),28)
  cap(arm[-1],False,name)
  arms[side]=arm[0]
  name='Leg_'+side
  leg=section(name,samples([(d['split'],0),(.892,.0075),(.929,.004),(.990,.0028),(1.,.002)]),36)
  cap(leg[-1],False,name)
  legs[side]=leg[0]
 # Torso 0 = rear. 18 = -X. 36 = front. 54 = +X.
 l,r=arms['L'],arms['R'];b=trunk[0]
 border=arc(b,0,12)+arc(r,-2,16)+arc(b,24,48)+arc(l,12,30)+arc(b,60,72)
 # Ease the shoulder surface into sleeve and chest contours with no abrupt width loss.
 child=np.array([pos[j] for j in border])[:,[0,2]]
 cum=np.r_[0,np.cumsum(np.linalg.norm(np.diff(child,axis=0),axis=1))];cum/=cum[-1]
 dst=np.stack([np.interp(np.arange(72)/72,cum,q) for q in child.T],axis=1)
 for row in high[-11:]:
  w=smooth(where[row[0]][1],d['armStart']-.055,d['armStart']-.004)
  for k,j in enumerate(row):
   pos[j][0]=mix(pos[j][0],dst[k,0],.46*w)
   pos[j][2]=mix(pos[j][2],dst[k,1],.81*w)
 join(high[-1],border,'Torso')
 strip(arc(b,12,24),arc(r,16,26)[::-1],'Torso','underside',True)
 strip(arc(b,48,60),arc(l,30,40)[::-1],'Torso','underside',True)
 l,r=legs['L'],legs['R']
 border=arc(r,-4,22)+arc(l,14,40)+[r[-4]]
 # Symmetric waist: upper back midpoint maps to the seam between the two legs.
 join(trunk[-1],border,'Torso')
 strip(arc(r,22,32),arc(l,40,50)[::-1],'Torso','underside',True)
 P=np.array(pos);W=np.array(where)
 # Validate omitting UV-only duplicates. A face algorithm that inverts both sides is detected by signed volume.
 f=np.vstack([a for a,n,t in segments])
 edge=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]])
 coded=edge[:,0]*len(P)+edge[:,1];other=edge[:,1]*len(P)+edge[:,0]
 assert (np.sort(coded)==np.sort(other)).all() and len(np.unique(coded))==len(coded),'Unpaired edge'
 assert len(P)-len(coded)//2+len(f)==2,'topology'
 # only a few relaxation steps around the branch seams
 for _ in range(6):
  count=np.bincount(edge[:,0],minlength=len(P))
  mean=np.stack([np.bincount(edge[:,0],weights=P[edge[:,1],j],minlength=len(P))/count for j in range(3)],axis=1)
  t=W[:,1]
  active=np.maximum(1-smooth(abs(t-d['armStart']+.005),.006,.024),1-smooth(abs(t-d['split']+.004),.004,.019))
  active=np.where((W[:,2]>0)&(W[:,2]<3)&(t>.3),0,active)
  P=mix(P,mean,(active*.44)[:,None])
 # Feet and crown locked to exact source height
 P[:,1]-=P[:,1].min();P[:,1]/=P[:,1].max()
 a,b,c=P[f].transpose(1,0,2);norm=np.cross(b-a,c-a)
 vol=(a*norm).sum()/6.
 if vol<0:norm=-norm
 assert abs(vol)>.003
 def unit(b):return b/np.maximum(1e-10,np.linalg.norm(b,axis=-1,keepdims=True))
 # Weighted laplacian normals without visible rings at elbow or on the collar.
 N=np.zeros_like(P)
 for i in range(3):np.add.at(N,f[:,i],norm)
 N=unit(N)
 for i in range(2):
  avg=np.stack([np.bincount(edge[:,0],weights=N[edge[:,1],j],minlength=len(P))/count for j in range(3)],axis=1)
  N=unit(.39*N+.61*avg)
 # skin binding occurs on the one connected surface, before opening the UV seam
 from rig import bind
 nodes,joints,weights=bind(P,W,d)
 # UV projection per segment. The bridge near each branch is mapped continuously from its parent.
 uvs=[]
 for idx,name,force in segments:
  lo,hi=limits(d,name)
  t=W[idx,1];angle=W[idx,0]
  if force=='join' or force=='underside':
   # unroll the thin transition strip onto trunk coordinates.
   xm,rx,zm,rz=(np.interp(t,d['t'],v) for v in d['torso'])
   if t.mean()<.3:
    l,r,_=profile(d['FM']);half=np.interp(t,d['t'],blur(r-l)/2)/d['H']
    rx=np.where(W[idx,2]==0,rx,half)
   xn=np.clip((P[idx,0]-xm)/np.maximum(rx,.001),-.9999,.9999)
   b=np.arcsin(np.sign(xn)*np.abs(xn)**(1/.865));proj=np.where(P[idx,2]<zm,np.sign(b)*np.pi-b,b)
   angle=np.where((W[idx,2]==0)&(force=='join'),angle,proj)
  if force=='cap':
   angle[:,2]=angle[:,0]
  u=angle/(2*np.pi)+.5;v=np.clip((t-lo)/(hi-lo),0,1)
  span=(u.max(1)-u.min(1))[:,None]>.55
  u=np.where(span&(u<.5),u+1,u)
  u=np.where(u.mean(1,keepdims=True)>1.015,u-1,u)
  u=np.clip(u,0,1)
  ox,oy,ww,hh=chart[name]
  uvs.append(np.stack([(ox+.5+u*(ww-1))/res[0],(oy+.5+v*(hh-1))/res[1]],axis=-1))
 uv=np.round(np.vstack(uvs).reshape(-1,2),7)
 combined=np.c_[f.reshape(-1),uv];unq,inv=np.unique(combined,axis=0,return_inverse=True);ix=unq[:,0].astype(int)
 attrs={'POSITION':P[ix]*d['height'],'NORMAL':N[ix],'TEXCOORD_0':unq[:,1:],'JOINTS_0':joints[ix],'WEIGHTS_0':weights[ix]}
 tris=inv.reshape(-1,3)
 if vol<0:tris=tris[:,::-1]
 info=dict(triangles=len(tris),uniqueVertices=len(P),vertices=len(ix),nakedEdges=0,components=1,volume=round(abs(vol)*d['height']**3,5),N=str(vol>0))
 return attrs,tris,nodes,info

