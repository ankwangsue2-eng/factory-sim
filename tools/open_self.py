#!/usr/bin/env python3
"""여는 시간 함수별 제 몫(부른 것 뺀 시간): python3 tools/open_self.py <몇 줄> out/prof_*.json   — 여러 층을 한 표로(ms, 층마다)"""
import json,sys
n=int(sys.argv[1]);T={};F=sys.argv[2:]
for f in F:
  P=json.load(open(f))['p'];N={q['id']:q['callFrame'] for q in P['nodes']};k=f.split('_')[-1][:-5]
  for i,d in zip(P['samples'],P['timeDeltas']):
    c=N[i];a=(c['functionName'] or '-')+' '+c['url'].split('/')[-1].split('?')[0]+':'+str(c['lineNumber']+1)+(':'+str(c['columnNumber']) if c['lineNumber']==170 else '')
    T.setdefault(a,{});T[a][k]=T[a].get(k,0)+d/1e3
for a,r in sorted(T.items(),key=lambda x:-sum(x[1].values()))[:n]:print(round(sum(r.values())),a,' '.join(f'{k}={round(v)}' for k,v in sorted(r.items(),key=lambda x:-x[1]) if v>25)[:170])
