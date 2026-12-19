import json,glob,shapely as s,numpy as np,math
from shapely.geometry import Polygon,Point,LineString,box
from pathlib import Path
d=json.loads(Path(__file__).with_name('배치도.json').read_text(encoding='utf8'))
B=d['건물']; T=d['극장']; G=d['walk_graph']; D=d['drive_graph']; N=G['노드']
def rawp(b):
 p=Polygon(b['외곽']).buffer(0)
 for h in b.get('마당',[]):p=p.difference(Polygon(h).buffer(0))
 return p.buffer(0)
P=[rawp(b) for b in B]+[rawp(T)]
