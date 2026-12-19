import json,math,collections,itertools,os,gzip,csv
import numpy as np,shapely as s
from shapely.geometry import Point,Polygon,LineString,box
from pathlib import Path
from math import sin,cos,hypot,dist
p=Path('..').resolve()
D=json.load(open(p/'plan.json'));H={b['id']:b for b in D['b']};A=json.load(open('obj.json'));th=Polygon(D['theatre']['외곽']);NW,NE,SE,SW=D['theatre']['외곽']
T=(*NE,math.atan2(NE[1]-SE[1],NE[0]-SE[0]))
def pt(f,u=0,v=0):
 x,y,a=f[:3];return x+cos(a)*u+sin(a)*v,y+sin(a)*u-cos(a)*v
def rel(f,P):
 x,y,a=f[:3];X=P[0]-x;Y=P[1]-y;return (X*cos(a)+Y*sin(a),X*sin(a)-Y*cos(a))
def rect(f,w,d,x=0,y=0):
 return Polygon([pt(f,x+i*w*.5,y+j*d*.5)for i,j in ((-1,-1),(-1,1),(1,1),(1,-1))])
def bdy(h):
 return s.union_all([rect(h['r'],w,d,x,y) for x,y,w,d,*_ in h['wings']])
body={k:bdy(h)for k,h in H.items()}
body['T01']=Polygon(D["rear"]).difference(rect(T,15.07,2.08,-7.535,-.99)).union(rect(T,1.686,1.208,-3.049,-1.37))
par={k:Polygon(h['parcel'][0],h['parcel'][1:])for k,h in H.items()}
homes=[k for k,h in H.items()if not h.get('shops')]
shops=[k for k,h in H.items()if h.get('shops')]
def net(EE):
 g=collections.defaultdict(set)
 for a,b,*_ in EE:g[a].add(b);g[b].add(a)
 return g
def cc(g):
 seen=set()
 for k in g:
  if k in seen:continue
  visited=set([k]);q=[k]
  while q:
   for j in g[q.pop()]:
    if j not in visited:visited.add(j);q.append(j)
  seen.update(visited);yield visited
nodes,EE=D['w']['노드'],D['w']['선']
G=net(EE)
es=np.array([LineString([nodes[a],nodes[b]])for a,b,l in EE])
et=s.STRtree(es)
def ids(g):return sorted(cc(g),key=len,reverse=True)
def describe(g):return len(g),sum(map(len,g.values()))//2,len(ids(g)),list(map(len,ids(g)))[:10]
