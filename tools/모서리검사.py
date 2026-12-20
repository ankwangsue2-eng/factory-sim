# ㄱ자 꺾임 검사(광수 12/20 19:45): 선반·설비·카운터·사물함이 모서리에서 서로 겹치거나 맞닿으면 안쪽 칸을 못 꺼냄 → 걸러냄
import json,sys
d=json.load(open(sys.argv[1]))
K={'shelf','equip','counter','locker','ledge'}
o=[x for x in d['objs'] if x['kind'] in K and x.get('box')]
def ori(b): w=b[2]-b[0]; h=b[3]-b[1]; return 'H' if w>h*1.3 else ('V' if h>w*1.3 else 'S')
bad=[]
for i in range(len(o)):
  for j in range(i+1,len(o)):
    a,b=o[i],o[j]
    if a['room']!=b['room'] or a.get('side')!=b.get('side'): continue
    A,B=a['box'],b['box']; g=0.30
    if A[0]<B[2]+g and B[0]<A[2]+g and A[1]<B[3]+g and B[1]<A[3]+g:
      oa,ob=ori(A),ori(B)
      if {oa,ob}=={'H','V'}: bad.append((a['side'],a['room'],a['label'],b['label']))
for x in bad: print('ㄱ자 겹침:',*x)
print('합계',len(bad))
