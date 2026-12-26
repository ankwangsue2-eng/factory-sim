#!/usr/bin/env python3
"""계산대가 매장 입구에서 보이나 (광수 12/26 10:14 "카운터는 입구에서 잘 보이는 데"): python3 tools/till_sight_check.py [층…] [-v]
입구 한가운데와 양옆(폭의 1/4), 눈높이 1.3 m 보다 높은 벽·집기에 안 가리고 계산대의 다섯 점 가운데 셋 이상이 보여야 함.
한 매장에 계산대가 여럿이면 하나만 보이면 됨. 자료 = lab/people/floors/<층>.json(tools/people_floor.cjs 가 화면 자료에서 뽑음). 안 보이는 매장이 있으면 끝값 1"""
import json,sys,os,math
import numpy as np
from shapely.geometry import Polygon,LineString
from shapely import STRtree
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');V='-v' in sys.argv;FL=[a for a in sys.argv[1:] if a!='-v'] or ['1F','2F','3F','4F','5F','6F','8F','9F','10F']
OK={} # 그대로 두는 매장과 까닭
def rect(q,m=0):
    x,z,w,d,a=q;c,s=math.cos(a),math.sin(a);w,d=w/2+m,d/2+m
    return Polygon([(x+c*u+s*v,z-s*u+c*v) for u,v in((-w,-d),(w,-d),(w,d),(-w,d))])
bad=0;n=0
for F in FL:
    J=json.load(open(f'{R}/lab/people/floors/{F}.json'));s=open(f'{R}/lab/gpt/a26/packs/floor-{F}.js').readline()
    try:doors=[d for d in json.JSONDecoder().raw_decode(s[s.index('={')+1:])[0]['doors'] if d[4] in('open','slide','auto') and str(d[5]).startswith(F+'-')]
    except Exception:doors=[]
    C=J['F']['counters'];B=[(rect(q[1:6]),q) for q in J['D']['items'] if q[0]!='door' and q[6]>1.3 and not(q[0]=='wall' and q[3]<.02)];T=STRtree([b[0] for b in B]);shops={}
    for c in C:
        if c.get('food'):continue
        x,z,w,d,a=c['counter'];co,si=math.cos(a),math.sin(a);me=rect(c['counter'],.05)
        D=[q for q in doors if q[5]==c['title']] or sorted(doors,key=lambda q:math.hypot(q[0]-x,q[1]-z))[:1]
        if not D:
            g=min(J['F'].get('gates') or [[x,z,0,1.8]],key=lambda q:math.hypot(q[0]-x,q[1]-z));D=[[g[0],g[1],g[2],g[3]]]
        best=0;far=0
        for g in D:
            for k in(-.25,0,.25):
                p=(g[0]+math.cos(g[2])*g[3]*k,g[1]-math.sin(g[2])*g[3]*k);v=0
                for u in(-.45,-.22,0,.22,.45):
                    l=LineString([p,(x+co*w*u,z-si*w*u)]);l2=l.difference(me)
                    if not any(B[i][0].intersection(l2).length>.02 for i in T.query(l2)):v+=1
                if v>best or not far:far=math.hypot(p[0]-x,p[1]-z)
                best=max(best,v)
        shops.setdefault(c['title'],[]).append((best,round(far,1),c['id'],round(x-260,2),round(18-z,2),round(a*57.3)))
    for t,L in sorted(shops.items()):
        n+=1;m=max(L);
        if m[0]<3 and t not in OK:bad+=1
        if V or m[0]<3 and t not in OK:print(f"{'X' if m[0]<3 and t not in OK else 'O'} {F} {t:8} 보이는 점 {m[0]}/5 · 입구에서 {m[1]} m ·",*[f'#{q[2]} ({q[3]}, {q[4]}) {q[5]}도 {q[0]}/5' for q in L])
print(f'계산대 안 보이는 매장 {bad}곳 / {n}곳');sys.exit(1 if bad else 0)
