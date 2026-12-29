#!/usr/bin/env python3
"""여는 동안 그냥 쉰 틈: python3 tools/open_gaps.py out/prof_*.json [최소ms=40]  — 언제, 얼마나, 앞에 하던 일 → 뒤에 이어진 일"""
import json,sys
M=40;F=[a for a in sys.argv[1:] if a.endswith('.json')]
for a in sys.argv[1:]:
  if a.isdigit():M=int(a)
for f in F:
  D=json.load(open(f));P=D['p'];N={n['id']:n for n in P['nodes']};U={c:n['id'] for n in P['nodes'] for c in n.get('children',[])};t=P['startTime']/1e3+D['off']-D['t0']
  def nm(i):
    out=[];q=i
    while q and len(out)<5:
      c=N[q]['callFrame'];k=c['functionName'] or '-'
      if c['url']:out.append(k+' '+c['url'].split('/')[-1].split('?')[0]+':'+str(c['lineNumber']+1))
      q=U.get(q)
    return ' < '.join(out[:4])
  g=0;s=0;prev=None;S=sum(d for i,d in zip(P['samples'],P['timeDeltas']) if N[i]['callFrame']['functionName']=='(idle)')/1e3
  print('==',f,'쉰 합',round(S))
  for i,d in zip(P['samples'],P['timeDeltas']):
    d/=1e3;n=N[i]['callFrame']['functionName']
    if n in('(idle)','(program)'):
      if not g:s=t
      if n=='(idle)':g+=d
    else:
      if g>=M:print(f'  {s:.0f} +{g:.0f}  {prev}  →  {nm(i)}')
      g=0;prev=nm(i)
    t+=d
