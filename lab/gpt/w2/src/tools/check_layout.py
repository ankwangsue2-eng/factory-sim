from pathlib import Path
import json
from shapely.geometry import Polygon,LineString,box
root=Path(__file__).resolve().parents[1]
s=(root/'src/plan.js').read_text();p=json.JSONDecoder().raw_decode(s[s.index('=')+1:])[0]
w=Polygon(p['west']);route=LineString([[275.9,-36.5],[273.3,-36.5],[272.45,-35.6],[272.45,-31.45]])
walls=[LineString([a,b]) for a,b,k in p['walls']]
props=[('desk',272.05,-40.55,1.3,2.2),*[('bench',269.0,z,.7,1.9) for z in [-42.8,-39.0,-34.6]],*[('planter',x,z,.73,.73) for x,z in [[275.7,-43.6],[269.0,-32.0],[275.7,-32.5]]],('directory',275.85,-39.1,.4,.8)]
results=[]
for tag,x,z,b,d in props:
 r=box(x-b/2,z-d/2,x+b/2,z+d/2)
 results.append({'tag':tag,'center':[x,z],'insideWithMargin':w.covers(r.buffer(.12,join_style=2)),'nearestSourceWallM':min(t.distance(r) for t in walls),'nearestWalkingRouteM':r.distance(route)})
carline=LineString([[279.3,-41],[279.3,-11]]);road=LineString(p['roads'][0]);report={'layout':results,'routeContained':w.covers(route),'routeMinWallDistanceM':min(t.distance(route) for t in walls),'carRouteOnSourceLane':road.covers(carline),'scope':'Plan/footprint check only, no rendered collision check.'}
report['passed']=report['routeContained'] and report['carRouteOnSourceLane'] and all(a['insideWithMargin'] and a['nearestSourceWallM']>=.12 and a['nearestWalkingRouteM']>=.5 for a in results)
(root/'layout_checks.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(json.dumps(report,ensure_ascii=False,indent=2));assert report['passed']
