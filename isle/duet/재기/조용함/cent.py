# 백 년마다 전쟁 수(살아 있는 판 평균) → csv 와 표
from sum import *
import csv
def per(rs,c,side):
    a=-4000+c*100;l=[r for r in rs if (r['dead'] or 2031)>a];
    return (sum(sum(1 for w in r['W'] if a<=w[0]<a+100+(30 if c==60 else 0) and (side==0 or w[1]==2)) for r in l)/len(l) if l else 0),len(l)
P=[('~기원전 3000',0,10),('~2000',10,20),('~1000',20,30),('~1',30,40),('~500년',40,45),('~1000년',45,50),('~1500년',50,55),('~1800년',55,58),('~2030년',58,60.3)]
if __name__=='__main__':
    out=csv.writer(open('백년마다.csv','w'));ks=[k for k in sorted(g) if k[2] in('now','old')];out.writerow(['백 년 시작']+[f"{names[k[0]]} {list(g[k].values())[0]['ns']}나라 {'지금' if k[2]=='now' else '고치기 전'} {t}" for k in ks for t in('온 세상','우리에게 걸려 옴')])
    for c in range(61):
        if c==60:continue
        out.writerow([-4000+c*100]+[round(per(list(g[k].values()),c,s)[0],2) for k in ks for s in(0,1)])
    for side in(0,1):
        print(['온 세상 전쟁','우리에게 걸려 온 전쟁'][side]);print('| 지도 | |'+'|'.join(p[0] for p in P)+'|')
        for k in ks:
            rs=list(g[k].values());cells=[]
            for n,a,b in P:
                v=[];A=-4000+a*100;B=-4000+b*100
                for r in rs:
                    e=min(B,r['dead'] or 2031)
                    if e-A<50:continue
                    v.append(sum(1 for w in r['W'] if A<=w[0]<B and(side==0 or w[1]==2))/((e-A)/100))
                m,c=ci(v);cells.append(f"{m:.1f} ±{c:.1f}")
            print(f"| {names[k[0]]} {rs[0]['ns']}나라 | {'고침' if k[2]=='now' else '전'} |"+'|'.join(cells)+'|')
