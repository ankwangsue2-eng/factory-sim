from pathlib import Path
import json, math, hashlib
from shapely.geometry import Polygon, box, LineString
from shapely.ops import triangulate
root=Path(__file__).resolve().parents[1]
s=(root/'src/B5_data_original.js').read_text(); d,_=json.JSONDecoder().raw_decode(s[s.index('["B5"]=')+7:]); q,_=json.JSONDecoder().raw_decode(s[s.index('const DERIVED=')+14:]); crop=[258,-51,294,-10]; clip=box(crop[0],crop[1],crop[2],crop[3]);
def parts(g,typ):
 if g.is_empty:return []
 if g.geom_type==typ:return [g]
 return [p for k in getattr(g,'geoms',[]) for p in parts(k,typ)]
def ring(g):return [[round(x,5),round(y,5)] for x,y in list(g.exterior.coords)[:-1]]
surfaces=[]
for id,k,ts in q['surfaces']:
 for t in ts:
  for p in parts(Polygon(t).intersection(clip),'Polygon'):
   if p.area>1e-6:surfaces.append([id,k,ring(p)])
walls=[]
for a,b,k in q['walls']:
 for seg in parts(LineString([a,b]).intersection(clip),'LineString'):
  if seg.length>.02:walls.append([list(seg.coords[0]),list(seg.coords[-1]),k])
cols=[]; seen=set()
for p in d['park']['cols']:
 k=tuple(sorted(tuple(v) for v in p));
 if k in seen:continue
 seen.add(k)
 if clip.covers(Polygon(p)):cols.append(p)
stalls=[{'index':i,'p':t['p'][0],'type':t['t']} for i,t in enumerate(d['park']['stalls']) if clip.covers(Polygon(t['p'][0]))]
openings=[o for o in q['openings'] if clip.covers(__import__('shapely').geometry.Point(o[0]))]
roads=[]
for a,b in d['park']['oneway']:
 for g in parts(LineString([a,b]).intersection(clip),'LineString'):
  if g.length>1:roads.append([list(g.coords[0]),list(g.coords[-1])])
west=next(r for r in d['rooms'] if r['id']=='B5-04')['p'][0][0]
esc=next(c for c in d['cores'] if c['id']=='ESC-W')['parts'][0]['esc']
# Original full source retained for later porting. Only this bounded test area is rendered.
plan=dict(crop=crop,origin=[276,-30.5],surfaces=surfaces,walls=walls,cols=cols,stalls=stalls,openings=openings,roads=roads,west=west,esc=esc,sourceCounts={'stalls':len(d['park']['stalls']),'uniqueColumns':len(seen),'escalators':2},sourceHash=hashlib.sha256(s.encode()).hexdigest())
(root/'src/plan.js').write_text('window.WEST_PLAN='+json.dumps(plan,ensure_ascii=False,separators=(',',':'))+';\n')
print({k:len(plan[k]) for k in ['surfaces','walls','cols','stalls','openings','roads']},plan['sourceCounts'])
