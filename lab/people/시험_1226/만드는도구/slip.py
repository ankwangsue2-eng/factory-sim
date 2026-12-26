# 디딘 발 미끄러짐: 신발 뼈마다, 바닥에 붙어 있는 동안(신발 최저점<3mm이고 뒤꿈치 안 들림) 세계 좌표 움직임
import pickle,numpy as np
from simp import posed
d=pickle.load(open('/home/claude/k6/r26/T/bake2.pkl','rb'))
for id,r in d.items():
  m=r['meta'][0];c=[x for x in m['clips'] if x['n']=='walk'][0];N=c['N'];st=m['stride']
  P=[posed(m,c['base']+i) for i in range(N)];b=np.frombuffer(m['buf']['P'],np.uint16).reshape(-1,4)[:,3]
  L=[];R=[];low=[]
  for k in range(m['nb']):
    s=np.where(b==k)[0]
    if abs(P[0][s]).sum()<1e-2: continue
    if min(p[s,1].min() for p in P)>.02 or max(p[s,1].max() for p in P)>.5 or np.ptp(P[0][s,2])>.4 or len(s)<200: continue
    for i in range(N):
      a,q=P[i][s],P[(i+1)%N][s];low.append(min(a[:,1].min(),0)*1000)
      j=np.where((a[:,1]<.004)&(q[:,1]<.004))[0] # 두 프레임 모두 바닥에 닿은 점
      if len(j)>3:L.append(np.abs(q[j,2]-a[j,2]+st/N).mean()*1000)
  L=np.array(L);print(id,'한 바퀴 %.3f m'%st,'닿은 칸',len(L),'프레임당 미끄러짐 평균 %.2f mm 최대 %.2f mm'%(L.mean(),L.max()),'바닥 뚫음 %.1f mm'%min(low))
