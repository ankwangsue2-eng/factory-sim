import json,math
from shapely.geometry import Polygon,box,Point
from shapely.ops import unary_union
J=json.load(open('jyp.json'))
O=J['outer'];I=J['inner']
po=Polygon([(x,y) for x,y,h in O]);pi=Polygon([(x,y) for x,y,h in I])
ring=po.difference(pi)
print('outer',po.area,'inner',pi.area,'ring',ring.area)
# heights: flat where h>=76.69
flatO=[(x,y) for x,y,h in O if h>=76.69]
print('flat outer y min', min(y for x,y in flatO), 'pts',len(flatO))
# split ring by y line: deck region y>= ~ where outer reaches 76.7
for yc in [60,62,64]:
  print(yc, ring.intersection(box(-50,yc,150,200)).area)
# height along west arm outer
west=[(round(y,1),h) for x,y,h in O if x<10]
print(west[::5])
# boundaries per height band  using outer pts h
def hat(y):
  pts=sorted([(abs(p[1]-y),p[2]) for p in O if p[0]<40])
  return pts[0][1]
for y in [-12,-9,0,10,20,30,40,50,60,64,70]:
  print('y',y,'h',hat(y))
# courtyard floor outline
import math
arc=[(40-20*math.cos(i*math.pi/80),14-10*math.sin(i*math.pi/80)) for i in range(81)]
cut=40+20*math.sqrt(1-((14-9.8)/10)**2)
arcf=[q for q in arc if q[1]<=14]
outline=[q for q in arcf if q[0]<cut]+[(cut,9.8),(54,9.8),(54,12.8),(58.4,12.8),(58.4,14-10*math.sqrt(max(0,1-((58.4-40)/20)**2))),(60,14),(60,59),(58,61.5),(57.5,61+7/12),(57.5,37.4),(22.5,37.4),(22.5,61.583),(22,61.5),(20,59)]
fl=Polygon(outline);print('yard floor',fl.area, fl.is_valid)
bnd=Polygon(arc+[(60,59),(58,61.5),(55,62),(25,62),(22,61.5),(20,59)]);print('cinema roof boundary',bnd.area)
print('lift notch',(58.4-54)*3)
json.dump({'yard':list(fl.exterior.coords)},open('yard.json','w'))
