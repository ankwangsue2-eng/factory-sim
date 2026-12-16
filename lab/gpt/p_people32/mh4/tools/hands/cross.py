from pathlib import Path
import os
os.chdir(Path(__file__).resolve().parent)
from scipy.spatial import cKDTree
import numpy as np
def pairs(a,f,b,g,same=False):
 t1=a[f];t2=b[g]
 m1=t1.mean(1);m2=t2.mean(1)
 r1=np.linalg.norm(t1-m1[:,None,:],axis=2).max(1)
 r2=np.linalg.norm(t2-m2[:,None,:],axis=2).max(1)
 # symmetric bounding-box pruning using KDTree buckets.
 out=[]
 for d1,D1 in ((0,3),(3,8),(8,20),(20,1000)):
  ix=np.flatnonzero((r1>d1)&(r1<=D1))
  if not len(ix):continue
  for d2,D2 in ((0,3),(3,8),(8,20),(20,1000)):
   iy=np.flatnonzero((r2>d2)&(r2<=D2))
   if not len(iy):continue
   q=cKDTree(m1[ix]).sparse_distance_matrix(cKDTree(m2[iy]),r1[ix].max()+r2[iy].max(),output_type='coo_matrix')
   i=ix[q.row];j=iy[q.col]
   mask=(q.data<r1[i]+r2[j])
   if same:mask&=i<j
   i=i[mask];j=j[mask]
   if same:
    mask=~(f[i,:,None]==g[j,None,:]).any((1,2))
    i=i[mask];j=j[mask]
   aa=t1[i];bb=t2[j]
   overlap=((bb.min(1)<aa.max(1))&(aa.min(1)<bb.max(1))).all(1)
   aa=aa[overlap];bb=bb[overlap]
   i=i[overlap];j=j[overlap]
   def cuts(t,u):
    x,y,z=u.transpose(1,0,2)
    a=y-x;b=z-x
    c=t-x[:,None,:];d=np.roll(t,1,axis=1)-t
    h=np.cross(d,b[:,None,:])
    r=np.cross(c,a[:,None,:])
    dot=lambda x,y:(x*y).sum(-1)
    den=dot(h,a[:,None,:]);den[np.abs(den)<1e-11]=np.nan
    b1=dot(h,c)/den;b2=dot(r,d)/den;alpha=dot(r,b[:,None,:])/den
    valid=((b1>1e-7)&(b2>1e-7)&(b1+b2<1-1e-7)&(alpha>1e-7)&(alpha<1-1e-7))
    return valid.any(1)
   accept=cuts(aa,bb)|cuts(bb,aa)
   out.extend(list(zip(i[accept],j[accept])))
 return np.array(out,int).reshape(-1,2)
if __name__=='__main__':
 for k in ['01','02','05']:
  d=np.load(k+'.npz')
  p=d['P'];f=d['F'];f=f[d['G'][f[:,0]]==1]
  z=pairs(p,f,p,f,True)
  print(k,len(z))
  if len(z): print('dims',p[f[z]].min((0,1,2)),p[f[z]].max((0,1,2)));print(p[f[z]].mean((1,2)).round(1)[:5])

