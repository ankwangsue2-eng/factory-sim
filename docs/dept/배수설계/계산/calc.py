import json,math
import numpy as np
from shapely.geometry import Polygon,box,Point,LineString
from shapely import vectorized
J=json.load(open('jyp.json'));O=J['outer'];I=J['inner'];CAP=J['cap']
po=Polygon([(x,y) for x,y,h in O]);pi=Polygon([(x,y) for x,y,h in I]);ring=po.difference(pi)
yard=Polygon(json.load(open('yard.json'))['yard'])
cafe=pi.intersection(box(22.5,37.4,57.5,70))
R={}
R['inner_open']=pi.area;R['yard_floor']=yard.area;R['cafe_block']=cafe.area
lawn=box(31,15,49,35);R['lawn']=lawn.area
trees=[(x,y) for x in (23.25,56.75) for y in (19.4,22.4,25.4,28.4,31.4)]
R['tree_planters']=len(trees)*math.pi*0.7**2
beds=4*2.256*0.45+2*Polygon([(26.45,10.06),(29.55,7.68),(29.55,11.12),(26.45,11.55)]).area
R['flower_beds']=beds
screen=box(25.6,4.1,54.4,7.6);stage=box(30,6,50,10.5)
R['screen_base']=screen.area
# trenches
T={'TW':LineString([(20.6,12.0),(20.6,59.0)]),'TE':LineString([(59.4,14.0),(59.4,59.0)]),
   'TN':LineString([(22.5,37.1),(57.5,37.1)]),'TS':LineString([(24.5,13.0),(55.5,13.0)])}
d=0.25;xs=np.arange(19,61,d)+d/2;ys=np.arange(3,63,d)+d/2;X,Y=np.meshgrid(xs,ys)
inY=vectorized.contains(yard,X,Y)
inLawn=vectorized.contains(lawn,X,Y)
inScreen=vectorized.contains(screen,X,Y)
P=np.c_[X[inY],Y[inY]];L=inLawn[inY];S=inScreen[inY]
dist={k:np.array([T[k].distance(Point(p)) for p in P]) for k in T}
keys=list(T);D=np.vstack([dist[k] for k in keys]);near=D.argmin(0)
# south of TS (y<13) belongs to south zone drains S1/S2 (behind screen) unless nearer W/E trench
Y0=P[:,1]
zone=np.array([keys[i] for i in near],dtype=object)
zone[(Y0<12.5)&(zone=='TS')]='SP'
res={}
for z in ['TW','TE','TN','TS','SP']:
  m=zone==z;a=m.sum()*d*d;al=(m&L).sum()*d*d;asc=(m&S).sum()*d*d
  res[z]={'area':round(a,1),'lawn':round(al,1),'screen':round(asc,1),'maxflow_len':round(float(D[keys.index(z) if z!='SP' else keys.index('TS')][m].max()) if m.any() else 0,1)}
R['yard_zones']=res
# walls (inner ring) wind-driven rain areas above yard 17 m
def wall(sel,base):
  A=0
  for i in range(len(I)):
    a=I[i];b=I[(i+1)%len(I)]
    if sel(a) and sel(b):
      L=math.hypot(b[0]-a[0],b[1]-a[1]);A+=L*max(0,(a[2]+b[2])/2-base)
  return A
R['wall_W']=wall(lambda p:p[0]<=20.6 and 12<p[1]<59,17)
R['wall_E']=wall(lambda p:p[0]>=59.4 and 12<p[1]<59,17)
R['wall_S']=wall(lambda p:p[1]<=14,17)
R['wall_N_above_cafe']=wall(lambda p:p[1]>=59,35)
# roof ring sampling
Hpts=np.array([[x,y,h] for x,y,h in O]+[[x,y,h] for x,y,h in CAP])
d2=0.5;xs=np.arange(4,76,d2)+d2/2;ys=np.arange(-12,78,d2)+d2/2;X,Y=np.meshgrid(xs,ys)
inR=vectorized.contains(po,X,Y)&~vectorized.contains(pi,X,Y)
px=X[inR];py=Y[inR]
from scipy.spatial import cKDTree
tr=cKDTree(Hpts[:,:2]);_,idx=tr.query(np.c_[px,py]);h=Hpts[idx,2]
cell=d2*d2
R['roof_ring_sampled']=round(len(px)*cell,1)
deck=h>=76.69;R['roof_deck']=round(deck.sum()*cell,1)
G=[38.9,47.3,55.7,64.1,72.5]
bands={}
for side,ms in [('W',px<40),('E',px>=40)]:
  m0=ms&~deck
  bands[side+'_bottom(<38.9)']=round((m0&(h<38.9)).sum()*cell,1)
  for k in range(len(G)):
    lo=G[k];hi=G[k+1] if k+1<len(G) else 76.69
    bands[f'{side}_G{k+1}@{lo}']=round((m0&(h>=lo)&(h<hi)).sum()*cell,1)
R['roof_bands']=bands
# gutter positions: centroid of the band boundary line in plan (where h crosses G)
pos={}
for side,ms in [('W',px<40),('E',px>=40)]:
  for g in G:
    m=ms&(abs(h-g)<0.4)
    if m.any(): pos[f'{side}{g}']=[round(float(px[m].min()),1),round(float(px[m].max()),1),round(float(py[m].min()),1),round(float(py[m].max()),1)]
R['gutter_lines_bbox']=pos
# slope along arms (rise / plan length) using outer pts
R['slope_samples']=[]
for (y1,y2) in [(-12,0),(0,14),(14,30),(30,50),(50,62)]:
  a=[p for p in O if p[0]<40 and abs(p[1]-y1)<1.5];b=[p for p in O if p[0]<40 and abs(p[1]-y2)<1.5]
  if a and b:
    a=a[0];b=b[0];L=math.hypot(a[0]-b[0],a[1]-b[1]);R['slope_samples'].append([y1,y2,round((b[2]-a[2])/L*100,1)])
json.dump(R,open('calc.json','w'),ensure_ascii=False,indent=1)
print(json.dumps(R,ensure_ascii=False,indent=1))
