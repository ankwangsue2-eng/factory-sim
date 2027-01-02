import json,sys
sys.path.insert(0,'/home/user/work/gold')
from sum2 import *
def row(n,v):return f"| {n} | "+" | ".join(str(x) for x in v)+" |\n"
H='| | '+' | '.join(ERA)+' | 모두 |\n|'+'---|'*9+'\n'
def dead(l):return sum(o['ownDead'] is not None for o in l)
def low(l):
    v=sum(S(l,'low',e) for e in range(7))/sum(S(l,'sec',e) for e in range(7))*100;return f'{v:.1f}%'
l=L('셋삼')
n=[S(l,'n',e) for e in range(7)]
def tot(v):return p(sum(v),sum(n))
c=[cnt(l,i) for i in range(4)]
t1=H+row('금고가 가득한 때',full(l))+row('그때 살 수 있는 것 0개',[p(a,b) for a,b in zip(c[0],n)]+[tot(c[0])])+row('1개',[p(a,b) for a,b in zip(c[1],n)]+[tot(c[1])])+row('2개',[p(a,b) for a,b in zip(c[2],n)]+[tot(c[2])])+row('3개 넘게',[p(a,b) for a,b in zip(c[3],n)]+[tot(c[3])])
af=[S(l,'after',e) for e in range(7)];t1+=row('셋까지 사도 아직 가득',[p(a,b) for a,b in zip(af,n)]+[tot(af)])
lo=[round(S(l,'lost',e)/len(l),1) for e in range(7)];t1+=row('말없이 사라진 돈(한 판, 몇 해 벌이)',lo+[round(sum(lo))])
t2=H.replace('모두','모두 | 빈 금고 | 망한 판').replace('---|\n','---|---|---|\n',1)
for n_,pl,f in(('아무것도 안 삼','안삼','0'),('지금: 셋까지 삼','셋삼','0'),('**고침 1.** 살 것 목록에 큰 공사','셋삼','B1'),('고침 2. 캐는 돈을 차츰 줄임','셋삼','G1'),('고침 3. 씀씀이를 차츰 늘림','셋삼','G2'),('더: 큰 공사를 늘 지음(27)','공사','0'),('더: 위에 고침 2와 3을 함께','공사','G12'),('더: 큰 건물 35만','새것만','0'),('더: 27과 35를 함께','새것','0')):
    q=L(pl,f)
    if not q:continue
    t2+=row(n_+('' if len(q)==6 else f' ({len(q)}판)'),full(q)+[low(q),f'{dead(q)}/{len(q)}'])
print(t1);print(t2)
