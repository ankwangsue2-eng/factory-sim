from pathlib import Path
import numpy as np, sys, json
from PIL import Image
from scipy.spatial import cKDTree
import scipy.ndimage as nd
from scipy.interpolate import PchipInterpolator as pchip
root=Path(__file__).resolve().parent
def parse():
 vs=[];ts=[];face=[];uv=[];group=''
 for line in (root/'base/base.obj').read_text('utf-8-sig').splitlines():
  r=line.split()
  if r[0]=='v':vs.append(list(map(float,r[1:])))
  if r[0]=='vt':ts.append(list(map(float,r[1:])))
  if r[0]=='g':group=r[1]
  if r[0]=='f' and group=='body':
   face.append([int(v.split('/')[0])-1 for v in r[1:]])
   uv.append([int(v.split('/')[1])-1 for v in r[1:]])
 q=np.asarray(face)
 return np.asarray(vs)[:q.max()+1],q,np.asarray(ts),np.asarray(uv)
def normals(P,F):
 n=np.zeros_like(P,dtype='f8');A,B,C=P[F].transpose(1,0,2)
 for i in range(3):np.add.at(n,F[:,i],np.cross(B-A,C-A))
 return n/np.maximum(1e-9,np.linalg.norm(n,axis=1)[:,None])
def tri(q):return np.concatenate([q[:,[0,1,2]],q[:,[2,3,0]]])
def smooth(x,a,b):
 t=np.clip((x-a)/(b-a),0,1)
 return t*t*(3-2*t)
def pp(x,ps):
 a,b=np.array(ps).T;return pchip(a,b)(np.clip(x,a[0],a[-1]))
def mix(a,b,t):return a+(b-a)*t
def im(p):return np.array(Image.open(p).convert('RGB')).astype(float)
def sample(im,x,y):
 x,y=np.broadcast_arrays(x,y);return np.stack([nd.map_coordinates(im[:,:,i],(y,x),order=1,mode='nearest') for i in range(3)],-1)
def dilate(im,m):
 j,i=nd.distance_transform_edt(~m,return_indices=True,return_distances=False)
 return im[j,i]
if __name__=='__main__':
 V,Q,T,A=parse()
 print(V.shape,Q.shape,T.shape,A.shape,V.min(0),V.max(0),len(np.unique(Q)))
 print('Head mode')
 x,y,z=V.T;N=normals(V,tri(Q))
 for a in np.arange(y.max(),4.98,-.10):
  ids=np.where((y>a-.1)&(y<=a)&(x>=-0.001)&(x<1.37))[0]
  if len(ids)==0:continue
  v=V[ids]
  print('%.2f %3d '%(a,len(ids)),' min z %5.2f max z %5.2f at x %4.2f  max x %5.2f at z %5.2f '%(v[:,2].min(),v[:,2].max(),v[v[:,2].argmax(),0],v[:,0].max(),v[v[:,0].argmax(),2]),'mid',*[round(q,3)for q in v[np.abs(v[:,0])<.005,2]][:7])
 print('minmax uv',T[A].min((0,1)),T[A].max((0,1)))
