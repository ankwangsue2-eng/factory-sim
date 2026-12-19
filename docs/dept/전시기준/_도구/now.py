import json,math,shapely
from shapely.ops import unary_union
import gen as G
rows=[]
for fl in ['2F','3F']:
  d,allp,corr=G.load(fl)
  for s in d['retail20']:
    P=[p for i,k,nm,p in allp if i==s['id']][0]
    fs=s['fixtures']
    foot=unary_union([G.rect(f[2],f[3],f[4],f[5],f[6]) for f in fs])
    cover=foot.intersection(P).area/P.area
    mic=shapely.maximum_inscribed_circle(P.difference(foot),0.05)
    isl=[f for f in fs if not f[1].startswith('벽') and f[1] not in('신발벽','계산대','탈의실','휠체어탈의실','창고칸','상담석','도난방지기둥','포스대')]
    fa=s['door'][4]
    rel=sorted(set(round(math.degrees((f[4]-fa))%90,0) for f in isl))
    mq=[f for f in fs if f[1]=='마네킹받침']
    rows.append(dict(층=fl,칸=s['id'],브랜드=s['name'],면적=round(P.area,1),집기=len(fs),섬집기=len(isl),섬각도종류=len(rel),섬각도_문기준_도=rel[:8],덮음=round(cover,3),빈원=round(2*mic.length,2),마네킹받침=len(mq),마네킹각도_도=[round(math.degrees(f[4])) for f in mq]))
json.dump(rows,open('now_a21.json','w'),ensure_ascii=False,indent=1)
for r in rows: print(r)
