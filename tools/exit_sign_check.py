#!/usr/bin/env python3
"""유도등 검사 (광수 12/25 00:59 "비상구 방향이 다 대각선", "양쪽 화살표 이상"). 층마다 전(층 자료의 옛 유도등) → 후(packs/sign26.js 표) 숫자.
  python3 tools/exit_sign_check.py [-v] [층 ...]      하나라도 어긋나면 끝값 1
  양쪽화살 = 문 위 유도등에 화살표가 있음 / 바탕색 = 통로유도등이 흰 바탕이 아님 / 대각선 = 걸이 판이 복도와 직각이 아님(4도 넘게)
  화살표 = 가리키는 쪽이 가장 가까운(되돌아가지 않는) 출구 길과 다르거나 바로 앞이 벽 / 높이 = 문 위·걸이 1.5 m 이상, 벽 1 m 이하
  간격 = 폭 1.4 m 넘는 길에서 유도등까지 걸어서 가장 먼 거리(20 m 안, 격자 오차 0.5 m) / 문앞 = 걸이가 매장 문 가운데 1.2 m 안, 벽 유도등이 문짝에 걸침
  소화기등 = 등 뒤에 벽·기둥이 없이 혼자 선 소화기·소화전함(제 등판이 있는 '기둥형'은 뺌, 광수 지적 뒤 부장 12/25)"""
import sys,math,json,re,os
import numpy as np
from exit_sign_lib import *
import exit_sign_make as M
from skimage.graph import MCP_Geometric
pi=math.pi;V='-v' in sys.argv
def table():
    s=open(os.path.join(A26,'packs/sign26.js'),encoding='utf8').read()
    return {m[1]:json.loads(m[2]) for m in re.finditer(r"^ '(\w+)':(\[.*\]),$",s,re.M)}
def far(g,pts):
    """손님 복도(매장·방 아님) 어디서든 가장 가까운 유도등까지 걷는 거리의 최대"""
    st=[c for c in (g.near_open(x,y,1.5) for x,y in pts) if c]
    if not st:return math.inf
    d,_=MCP_Geometric(np.where(g.open,1.,-1.)).find_costs(st);m=(g.free if g.key in('B2','B3','B4','B5') else g.open)&~g.shopa&np.isfinite(g.dist)&np.isfinite(d)&(g.clear>.7)
    return float(d[m].max())*CS if m.any() else 0.
def okdir(g,x,y,t,path):
    if path is None:return False
    if g.ray(x,y,t)<1.2:return False
    return any(abs(norm(math.atan2(e[1]-y,e[0]-x)-t))<math.radians(50) for e in (at(path,s) for s in(2.,3.,5.,8.)))
norm=M.norm
LEAF_EXC={('13F',65.4,60.7),('14F',63.4,51.5)}  # 문짝에 걸친 벽 유도등 — 12/26 찾음, 그 층 담당이 옮기면 지울 것
def before(g):
    r=dict(문=0,통로=0,양쪽화살=0,바탕색=0,대각선=0,화살표=0,높이=0,문앞=0);sd=[(q[0],q[1]) for q in g.doors if q[4] in('open','slide','auto')];pts=[]
    for o in M.raw(g):
        x,y=o['x'],o['y'];pts.append((x,y))
        if o['k']=='D':r['문']+=1;r['양쪽화살']+=1;continue
        r['통로']+=1;r['바탕색']+=1
        if o['k']=='H':
            t,_,_=M.corridor(g,x,y);d=abs(norm(o['a']-t))%pi;d=min(d,pi-d)
            if d>math.radians(4):r['대각선']+=1
            if any(math.dist((x,y),q)<1.2 for q in sd):r['문앞']+=1
        X,Y=x,y
        if o['k']=='W' and o['n'] is not None:X,Y=x+.6*math.cos(o['n']),y+.6*math.sin(o['n'])
        if not okdir(g,X,Y,o['old'][0],g.path(X,Y)):r['화살표']+=1
    r['간격']=round(far(g,pts),1);return r
def after(g,L):
    r=dict(문=0,통로=0,양쪽화살=0,바탕색=0,대각선=0,화살표=0,높이=0,문앞=0);sd=[(q[0],q[1]) for q in g.doors if q[4] in('open','slide','auto')];bad=[]
    for k,x,y,z,n,a,b,off,th in L:
        if k=='D':
            r['문']+=1
            if a!='M' or b not in('','M'):r['양쪽화살']+=1;bad.append(('문 화살표',x,y))
            if z-.11<1.5:r['높이']+=1;bad.append(('높이',x,y,z))
            continue
        r['통로']+=1
        if k=='H':
            t,_,_=M.corridor(g,x,y);d=abs(norm(n+pi/2-t))%pi;d=min(d,pi-d)
            if d>math.radians(4):r['대각선']+=1;bad.append(('대각선',x,y,round(math.degrees(d))))
            if any(math.dist((x,y),q)<1.2 for q in sd):r['문앞']+=1;bad.append(('문앞',x,y))
            if z-.11<1.5:r['높이']+=1
            for c,h in((a,n+pi),(b,n)):
                if not c:continue
                p,_=g.path_ahead(x,y,h)
                if not okdir(g,x,y,h+{'U':0,'L':pi/2,'R':-pi/2}.get(c,9),p):r['화살표']+=1;bad.append(('화살표',x,y,c))
        elif k=='W':
            if z+.1>1.:r['높이']+=1;bad.append(('높이',x,y,z))
            for q in g.doors:  # 벽 유도등이 문짝 위에 걸침(12/26 지하 1층 카드문)
                u=(x-q[0])*math.cos(q[2])+(y-q[1])*math.sin(q[2]);v=(y-q[1])*math.cos(q[2])-(x-q[0])*math.sin(q[2])
                if abs(math.cos(n-q[2]))<.3 and abs(u)<q[3]/2+.15 and abs(v)<.35:r['문앞']+=(g.key,round(x,1),round(y,1)) not in LEAF_EXC;bad.append(('문짝 위',round(x,2),round(y,2),q[4]));break
            X,Y=x+.6*math.cos(n),y+.6*math.sin(n);t=n+(pi/2 if a=='R' else -pi/2);p=g.path(X,Y)
            if p is None:r['화살표']+=1;bad.append(('길 없음',x,y));continue
            e=[at(p,s) for s in(3,5,8,12,20)]
            if not any((q[0]-X)*math.cos(t)+(q[1]-Y)*math.sin(t)>.3 for q in e):r['화살표']+=1;bad.append(('화살표',x,y,a))
        else:
            if not okdir(g,x,y,n,g.path(x,y)):r['화살표']+=1;bad.append(('화살표',x,y,a))
    r['간격']=round(far(g,[(q[1],q[2]) for q in L]+(g.exits if g.key in('B2','B3','B4','B5') else [])),1);return r,bad
if __name__=='__main__':
    T=table();keys=[a for a in sys.argv[1:] if a in KEYS] or [k for k in KEYS if k in T];bad=0;S=[{},{}]
    for k in keys:
        g=Grid(k);A=before(g) if k[0]!='B' or k=='B1' else {};B,l=after(g,T[k])
        F=[f for f in fire_items(g) if not leans(g,f) and not(k=='11F' and f[0] in(273,287))]  # 11층 두 개는 라운지 모형이 제 벽에 그림
        A['소화기등']=len(F) if A else '-';F=[f for f in F if '기둥형' not in f[7]];B['소화기등']=len(F);l+=[('소화기등',*f[:4]) for f in F]
        for i,q in enumerate((A,B)):
            for n,v in q.items():
                if v=='-':continue
                S[i][n]=max(S[i].get(n,0),v) if n=='간격' else S[i].get(n,0)+v
        print(f'{k:>3}',' '.join(f"{n} {A.get(n,'-')}→{v}" for n,v in B.items()),flush=True);bad+=sum(B[n] for n in('양쪽화살','바탕색','대각선','화살표','높이','문앞','소화기등'))+(B['간격']>20.5)
        if V:
            for q in l:print('     ',*q)
    print('전체',' '.join(f"{n} {S[0].get(n,'-')}→{v}" for n,v in S[1].items()));print('합격' if not bad else f'어긋남 {bad}');sys.exit(bool(bad))
