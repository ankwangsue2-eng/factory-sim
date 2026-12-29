#!/usr/bin/env python3
"""여는 시간 함수 나무: python3 tools/open_tree.py out/prof_<이름>_<층>.json [시작ms 끝ms] [최소ms=40] [깊이=14]   (open_time.py 를 RAW=1 로 돌린 뒤)
누른 때를 0 으로 [시작,끝] 사이에 어떤 함수가 무엇을 불러 얼마나 걸렸는지."""
import json,sys
D=json.load(open(sys.argv[1]));a=sys.argv[2:]+['']*4
A=float(a[0] or 0);B=float(a[1] or 1e9);M=float(a[2] or 40);Z=int(a[3] or 14)
P=D['p'];N={n['id']:n for n in P['nodes']};U={c:n['id'] for n in P['nodes'] for c in n.get('children',[])}
t=P['startTime']/1e3+D['off']-D['t0'];T={}
for i,d in zip(P['samples'],P['timeDeltas']):
  d/=1e3;t+=d
  if A<=t<B:T[i]=T.get(i,0)+d
name=lambda c:(c['functionName'] or '-')+' '+c['url'].split('/')[-1].split('?')[0]+':'+str(c['lineNumber']+1)+(':'+str(c['columnNumber']) if 'index' in c['url'] and c['lineNumber'] in(170,) else '')
R={}
root={'t':0,'s':0,'c':{}}
for i,v in T.items():
  path=[];q=i
  while q:path.append(name(N[q]['callFrame']));q=U.get(q)
  n=root;n['t']+=v
  for k in reversed(path):
    n=n['c'].setdefault(k,{'t':0,'s':0,'c':{}});n['t']+=v
  n['s']+=v
def show(n,d):
  for k,c in sorted(n['c'].items(),key=lambda x:-x[1]['t']):
    if c['t']<M or d>Z:continue
    print('  '*d+f"{c['t']:.0f} ({c['s']:.0f}) {k}");show(c,d+1)
for k,v in sorted(D['stages'],key=lambda x:x[1]):
  if v>=D['t0'] and A<=v-D['t0']<B:print('*',k,round(v-D['t0']))
show(root,0)
