from paths import *
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
raw=json.load(open('original5.json'))
C=raw['w']['노드'];st=raw['streets']
specs=[
 ('N',2748,3180,[(16.8,199),(16.6,213),(23.3,213.4),(23.42,221)]),
 ('W',2519,2127,[(24.5,173),(21.1,160)]),
 ('W1',2124,1976,[(19.9,146)]),('W2',1976,1881,[(19,145.1)]),
 ('F',2937,3135,[(48.6,213)]),
 ('M',1445,1951,[(119.6,125),(117.6,127.5),(119.3,137),(120.38,139),(121.45,144.15),(122.42,150.02),(133.97,148.4)]),
 ('S',282,38,[(76.1,26),(76.1,13)]),
 ('J',134,79,[]),
 ('K',308,151,[(165.32,30.1),(164.14,22),(164.39,13)]),
 ('E',2803,2787,[])]
def guide(name,a,b,points):
 line=LineString([C[a]]+points+[C[b]])
 pad=2.82
 x,y,X,Y=line.buffer(pad).bounds
 u=np.arange(max(.45,x),min(X,263.55),.05);v=np.arange(max(.45,y),min(Y,234.75),.05);w,h=len(u),len(v)
 W=np.ones((h,w));grid=np.arange(h*w).reshape(h,w)
 region=box(x,y,X,Y)
 for k,n,q in occ:
  if not region.intersects(q):continue
  r=.466 if k=='body'else .49
  for delta,c in [(.156,.62),(.008,1e5 if k in ('body','tree','park','post','wing','pole','shop','lobby','stair','facade','frame','signal','stop')else .35 if k=='wall' else 1800)]:
   poly=q.buffer(r+delta);s.prepare(poly)
   X0,Y0,X1,Y1=poly.bounds;i,j=np.searchsorted(u,[X0,X1]);b0,b1=np.searchsorted(v,[Y0,Y1])
   W[b0:b1,i:j]+=c*s.contains_xy(poly,u[i:j][None,:],v[b0:b1,None])
 # prefer routes close to the alignment
 from scipy.spatial import cKDTree
 d=cKDTree(s.get_coordinates(s.line_interpolate_point(line,np.arange(0,line.length,.15)))).query(np.stack(np.meshgrid(u,v),axis=-1))[0]
 W+=d**2*.47
 A=np.r_[grid[1:].ravel(),grid[:,1:].ravel(),grid[1:,1:].ravel(),grid[1:,:-1].ravel()]
 B=np.r_[grid[:-1].ravel(),grid[:,:-1].ravel(),grid[:-1,:-1].ravel(),grid[:-1,1:].ravel()]
 val=(W.flat[A]+W.flat[B])*np.where(abs(A-B)%w==0,1,np.where(abs(A-B)==1,1,1.414))
 mat=csr_matrix((val,(A,B)),shape=(h*w,h*w))
 def cell(p):return np.argmin(abs(v-p[1]))*w+np.argmin(abs(u-p[0]))
 _,pred=dijkstra(mat,directed=False,indices=int(cell(C[a])),return_predecessors=True)
 m=cell(C[b]);pts=[]
 while m>=0:
  pts.append([u[m%w],v[m//w]]);m=pred[m]
 pts=[C[a]]+pts[::-1][1:-1]+[C[b]]
 return list(LineString(pts).simplify(.023).coords)
if __name__=='__main__':
 route={}
 for spec in specs:
  name=spec[0];points=guide(*spec);route[name]=points;ln=LineString(points)
  print(name,len(points),round(ln.length,1),[(k,n,round(o.distance(ln),3))for k,n,o in occ if k!='wall'and ln.distance(o)<.46],flush=True)
  json.dump(route,open('draft6.json','w'))
