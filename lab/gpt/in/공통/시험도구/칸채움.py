"""칸마다 폭 채움과 빈 칸. 상품만(연출 빼고) + 실제 물건 폭"""
import json,sys,collections as C,os
B='/home/claude/factory-sim/lab/gpt/in/'
def cells(F):return json.load(open(B+F+'/매대표/선반.json'))['칸']
def tab(F):return {m['번호']:m for m in json.load(open(B+F+'/매대표/매대표.json'))['매대']}
def uni(g,a,b):
    s=0;e=a
    for x0,x1 in sorted(g):
        x0=max(x0,e);x1=min(x1,b)
        if x1>x0:s+=x1-x0;e=x1
    return s/(b-a)
def table_items(m,F):
    out=[]
    P={p['번호']:p for p in m['상품']+m['연출']}
    for e in m['진열']:
        a,b=e['가로'];n=e.get('한줄',1);w=min(P[e['것']]['크기'][0] if e['것'] in P else 9,(b-a)/n)
        for i in range(n):
            c=a+(b-a)*(i+.5)/n;out.append((c-w/2,c+w/2,e['바닥'],e['위'],'연' in e['것']))
    return out
def judge(m,ce,it):
    r=[];
    for c in ce:
        a,b=c['가로'];z0,z1=c['바닥']-.03,c['위']-.02
        g=[(i[0],i[1]) for i in it if z0<=i[2]<z1 and i[1]>a+.02 and i[0]<b-.02 and not i[4]]
        r.append((round(uni(g,a,b),2),len(g)))
    return r
if __name__=='__main__':
    for F in('1F','2F','3F','4F','5F','6F','8F','9F','10F'):
        try:T=tab(F);S=cells(F)
        except Exception as e:print(F,'못 읽음',e);continue
        R=[]
        for k,m in T.items():
            if m['틀']!='앞' or k not in S:continue
            try:j=judge(m,S[k],table_items(m,F))
            except Exception as e:R=None;print(F,'오류',repr(e));break
            R.append((k,sum(x[0] for x in j)/len(j),sum(x[1]==0 for x in j),len(j)))
        if not R:continue
        print(F,'앞 벽장',len(R),'칸 평균 채움',round(sum(r[1] for r in R)/len(R),2),'70%↑ 벽장',sum(r[1]>=.7 for r in R),'빈 칸 2개↑ 벽장',sum(r[2]>=2 for r in R),'빈 칸 합',sum(r[2] for r in R),'/',sum(r[3] for r in R))
