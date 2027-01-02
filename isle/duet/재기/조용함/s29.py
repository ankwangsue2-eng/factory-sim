from sum import *
g.clear()
for f in glob.glob('r29/*.json'):
    r=json.load(open(f));k=f.split('/')[-1][:-5].split('_');g[(k[0],k[1],r['ver'])][r['seed']]=r
F=dict(M);w=lambda a,b,f,s,q:(lambda x,y,d:f"{x[0]:.{q}f} ±{x[1]:.{q}f} → {y[0]:.{q}f} ±{y[1]:.{q}f} ({d[0]:+.{q}f} ±{d[1]:.{q}f}{', 모름' if abs(d[0])<=d[1] else ''})")(ci([f(a[i]) for i in s]),ci([f(b[i]) for i in s]),ci([f(b[i])-f(a[i]) for i in s]))
print('| 지도 | 온 세상 전쟁, 백 년에 | 우리에게 걸려 온 전쟁, 백 년에 | 뺏긴 마을 | 그 가운데 우리 것 | 할 일 없는 가장 긴 해 | 무너진 판 |\n|---|---|---|---|---|---|---|')
for m in('small','big','earth','crumbs'):
    A,B=g[(m,'0','old')],g[(m,'0','now')];s=sorted(set(A)&set(B))
    print(f"| {names[m]} ({len(s)}판씩) | "+' | '.join([w(A,B,F['전쟁/백 년'],s,1),w(A,B,F['걸려 온 전쟁/백 년'],s,2),w(A,B,F['뺏긴 마을'],s,0),w(A,B,F['우리가 뺏김'],s,1),w(A,B,F['할 일 없는 해'],s,1)])+f" | {sum(A[i]['dead'] is not None for i in s)} → {sum(B[i]['dead'] is not None for i in s)} |")
import sys;print('오류',sum(r['er'] for k in g for r in g[k].values()),file=sys.stderr)
