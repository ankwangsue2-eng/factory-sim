# ⑦ 집기 방향 검사: 진열대·탁자·의자·선반이 축(0°/90°)에 반듯한지. 둥근 것은 뺌. 곡벽 0.35 m 안은 "곡벽 따라감".
# 실행: cd 그림코드 && python3 방향검사.py
import sys, math, json, collections
sys.path.insert(0,'.')
import fix as F
from shapely.geometry import Point
KINDS={'gondola','produce','chest','island','wine','shelf','rack','fridge','ice','showcase','hot','impulse','cellar','freezer','tasting','table','chair','seat','bench','counter','kfridge','locker'}
def ang(g):
    r=g.minimum_rotated_rectangle
    c=list(r.exterior.coords)
    best=None
    for i in range(4):
        dx=c[i+1][0]-c[i][0]; dz=c[i+1][1]-c[i][1]
        L=math.hypot(dx,dz)
        if best is None or L>best[0]: best=(L,math.degrees(math.atan2(dz,dx)))
    a=best[1]%90
    return min(a,90-a)
res=collections.defaultdict(lambda:[0,0,0,[]])
bad=[]
for f in F.FIX:
    if f['t'] not in KINDS: continue
    g=f['g']; k=(f['sp'],f['t'])
    res[k][0]+=1
    if len(g.exterior.coords)>12: continue
    a=ang(g)
    if a<0.5: continue
    gi=F.INT.get(f['sp'])
    d=gi.exterior.distance(g) if gi is not None else 9
    if d<0.35: res[k][1]+=1
    else:
        res[k][2]+=1; bad.append((f['sp'],f['t'],f['n'],round(a,1),round(g.centroid.x,2),round(g.centroid.y,2)))
rows=sorted(res.items())
out={'검사한_집기':sum(v[0] for v in res.values()),'곡벽따라감':sum(v[1] for v in res.values()),'삐뚤어짐':len(bad),'삐뚤어진것':bad,
 '칸별':[{'칸':k[0],'종류':k[1],'개수':v[0],'곡벽따라감':v[1],'삐뚤':v[2]} for k,v in rows]}
json.dump(out,open(sys.argv[1] if len(sys.argv)>1 else '../집기_방향검사.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
print(out['검사한_집기'],out['곡벽따라감'],out['삐뚤어짐'])
for b in bad[:40]: print(b)
