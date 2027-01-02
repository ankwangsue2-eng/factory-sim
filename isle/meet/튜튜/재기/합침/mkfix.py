import json,os
R='/home/user/work/merge/r2/'
B6=[101,202,303,404,505,643865];S6=[101,202,303,404,505,829309];M=[11,222,3333,7777,8080,9191]
def L(z,s,k):
    try:return json.load(open(f'{R}{z}_{s}_{k}.json'))
    except Exception:return None
def per(l,f):
    Y=sum(o['end']+4000 for o in l);return sum(f(o) for o in l)/Y*6030
def avg(l,f):return sum(f(o) for o in l)/len(l)
def y(v):return '안 망함' if v is None else (f'기원전 {-v}년' if v<0 else f'{v}년')
def pair(z,S):
    t='| 씨앗 | 합침 끔 → 켬 | 반란 끔 → 켬 | 1등 땅 몫 끔 → 켬 | 망한 나라 끔 → 켬 | 우리 나라 망함 끔 → 켬 |\n|---|---|---|---|---|---|\n'
    for s in S:
        a,b=L(z,s,'0'),L(z,s,'UN2')
        if not a or not b:continue
        t+=f"| {s} | {a['merge']} → {b['merge']} | {a['revAll']} → {b['revAll']} | {a['topAvg']:.0f}% → {b['topAvg']:.0f}% | {a['fallN']} → {b['fallN']} | {y(a['ownDead'])} → {y(b['ownDead'])} |\n"
    return t
def mean(z,S,ks):
    t='| | 판 | 합침 | 반란 | 1등 땅 몫 | 52% 넘은 때 | 망한 나라 | 나라 수 | 우리 나라 망함 | 가장 긴 그대로 | 200해 넘게 그대로인 때 |\n|---|---|---|---|---|---|---|---|---|---|---|\n'
    for k,n in ks:
        l=[o for o in(L(z,s,k) for s in S) if o]
        if not l:continue
        t+=f"| {n} | {len(l)} | {per(l,lambda o:o['merge']):.0f} | {per(l,lambda o:o['revAll']):.0f} | {avg(l,lambda o:o['topAvg']):.0f}% | {avg(l,lambda o:o['hiPct']):.1f}% | {per(l,lambda o:o['fallN']):.0f} | {avg(l,lambda o:o['aliveAvg']):.1f} | {sum(o['ownDead'] is not None for o in l)}판 | {avg(l,lambda o:o['still']['late']['long']):.0f}해 | {avg(l,lambda o:o['still']['late']['pct']):.0f}% |\n"
    return t
if __name__=='__main__':
    K=[('0','끔'),('A50','쉬는 해만 켬'),('UN','둘 다 켬, 200해'),('UN2','**둘 다 켬, 100해**')]
    for z,S in(('big',B6),('small',S6)):print(z);print(pair(z,S));print(mean(z,S,K));print(mean(z,S+M,K))
    for z,S in(('small',S6+M),('big',B6+M)):
        for s in S:
            print(z,s,[(k,(o:=L(z,s,k)) and (o['still']['late'],o['end'])) for k in('0','A50','UN')])
