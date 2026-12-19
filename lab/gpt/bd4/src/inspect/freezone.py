"""Rasterise the non-walkable space for local deviations from 90 cm routes.
The 8 samples/metre quantization error cannot exceed 0.0884 m.
"""
from paths import *
import base64
def mask(at,d,U,h,bodies):
 bins=np.zeros((h,U),bool)
 for kind,n,q in bodies:
  l,b,r,t=q.bounds
  if r<at[0] or t<at[1]or l>at[0]+U/8 or b>at[1]+h/8:continue
  g=q.buffer(d,quad_segs=10);s.prepare(g)
  x,y,u,v=np.round((np.array(g.bounds)-list(at)*2)*8).astype(int)
  x,y,u,v=max(x,0),max(y,0),min(U,u+1),min(h,v+1)
  if u<=x or v<=y:continue
  bins[y:v,x:u]|=s.contains_xy(g,at[0]+np.arange(x,u)[None,:]/8,at[1]+np.arange(y,v)[:,None]/8)
 a=np.packbits(bins).tolist()
 i=0;x=[]
 while i<len(a):
  j=i+1
  while j<len(a)and a[i]==a[j]and j-i<255:j+=1
  if j-i>=4 or a[i]==242:x.extend([242,j-i,a[i]])
  else:x+=a[i:j]
  i=j
 return base64.b64encode(bytes(x)).decode()
zones=mask((0,0),.401,2112,1884,occ)
sight=mask((14,111),.031,136,120,[(k,n,z) for k,n,z in occ if k in ['body','wall','lean','wing','post','tree','mail']])
print(len(zones),len(sight))
(p/'space.js').write_text("const walkMask='"+zones+"',sightMask='"+sight+"'\n")
