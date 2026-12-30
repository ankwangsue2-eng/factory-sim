#!/usr/bin/env python3
"""힙 사진에서 떠난 층을 누가 붙들고 있나(뿌리까지 가장 짧은 길): python3 tools/heap_path.py /tmp/heap_x.heapsnapshot [이름표 글자 | 큰것]   (큰것 = 20 KB 넘는 자료를 붙든 길마다 묶어 MB 로. 12/31, tools/heap_floors.py SNAP=n 과 함께)"""
import sys,json,re,numpy as np
from collections import deque
t=open(sys.argv[1]).read();pat=sys.argv[2] if len(sys.argv)>2 else 'Tag_'
def arr(k):
  i=t.index('"%s":['%k)+len(k)+4;j=t.index(']',i);return np.fromstring(t[i:j].replace('\n',''),dtype=np.int64,sep=',')
meta=json.loads(t[t.index('"meta":')+7:t.index(',"node_count"')]);NF=meta['node_fields'];EF=meta['edge_fields'];nt=meta['node_types'][0];et=meta['edge_types'][0]
n=arr('nodes').reshape(-1,len(NF));e=arr('edges').reshape(-1,len(EF));S=json.loads(t[t.index('"strings":')+10:t.rindex('}')]);t=None
name=n[:,NF.index('name')];typ=n[:,NF.index('type')];size=n[:,NF.index('self_size')];ec=n[:,NF.index('edge_count')];start=np.concatenate([[0],np.cumsum(ec)]);to=e[:,2]//len(NF)
BIG=pat=='큰것'
want=[int(i) for i in np.nonzero(size>20000)[0]] if BIG else [int(i) for i in np.nonzero(np.isin(name,[k for k,s in enumerate(S) if s.startswith(pat)]))[0] if nt[typ[i]]=='object']
par={0:None};q=deque([0]);left=set(want)
while q and (left or BIG):
  u=q.popleft()
  for k in range(start[u],start[u+1]):
    if et[e[k,0]]=='weak':continue
    v=int(to[k])
    if v not in par:
      lab=S[name[v]]
      if et[e[k,0]]=='internal' and re.search('part of key|WeakMap|WeakRef',S[e[k,1]]):continue
      par[v]=(u,k);left.discard(v);q.append(v)
def lab(k):
  T=et[e[k,0]];return '['+str(e[k,1])+']' if T in('element','hidden') else ('.' if T=='property' else T+':')+S[e[k,1]]
if BIG:
  import collections;G=collections.defaultdict(lambda:[0,0,None])
  for w in want:
    if w not in par:continue
    P=[];v=w
    while par[v]:
      u,k=par[v];l=re.sub(r'\d+','#',lab(k)+' '+S[name[v]][:32]);v=u
      if not P or P[-1]!=l:P.append(l)
    g=G[' ← '.join(P[:int(sys.argv[3]) if len(sys.argv)>3 else 11])];g[0]+=int(size[w]);g[1]+=1
  for k,g in sorted(G.items(),key=lambda x:-x[1][0])[:400]:print(round(g[0]/1e6,1),'MB',g[1],'개',k[:700])
  want=[]
for w in want:
  if w not in par:print('# 안 붙들림',S[name[w]]);continue
  P=[];v=w
  while par[v]:u,k=par[v];P.append(lab(k)+' '+S[name[v]][:40]);v=u
  print('#',S[name[w]],' ← '.join(P[:26]))
