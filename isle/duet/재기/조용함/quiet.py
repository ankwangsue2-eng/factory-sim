import sys
import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
from sum import *
from cent import per,P
order=[('small','3'),('small','0'),('small','6'),('big','4'),('big','0'),('earth','4'),('earth','0'),('crumbs','4'),('crumbs','0')]
F=dict(M);o=[]
def nm(k):
    n=[r['ns'] for r in g[(k[0],k[1],'now')].values()][0];return f"{names[k[0]]}, 나라 {n}"
def cell(d,c,dg=1): return f"{d:+.{dg}f} ±{c:.{dg}f}"+('' if abs(d)>c else ' (모름)')
def table(keys,dg):
    o.append('| 지도 | 짝 판 | '+' | '.join(f'{t} 전 → 고침 | 차이' for t,_ in keys)+' |');o.append('|---|---|'+'---|---|'*len(keys))
    for k in order:
        A,B=g[(k[0],k[1],'old')],g[(k[0],k[1],'now')];s=sorted(set(A)&set(B));row=[nm(k),str(len(s))]
        for (t,f),q in zip(keys,dg):
            a,ca=ci([f(A[i]) for i in s]);b,cb=ci([f(B[i]) for i in s]);d,cd=ci([f(B[i])-f(A[i]) for i in s]);row+=[f"{a:.{q}f} ±{ca:.{q}f} → {b:.{q}f} ±{cb:.{q}f}",cell(d,cd,q)]
        o.append('| '+' | '.join(row)+' |')
def sec(t): o.append('');o.append('### '+t)
sec('전쟁 수 (백 년에 몇 번)');table([('온 세상',F['전쟁/백 년']),('우리에게 걸려 옴',F['걸려 온 전쟁/백 년'])],[2,2])
sec('할 일이 없는 가장 긴 해, 그리고 무너진 판')
o.append('| 지도 | 할 일 없는 가장 긴 해 전 → 고침 | 차이 | 우리 전쟁이 안 난 가장 긴 달력 햇수 전 → 고침 | 차이 | 무너진 판 전 → 고침 |');o.append('|---|---|---|---|---|---|')
DA=DB=N=0
for k in order:
    A,B=g[(k[0],k[1],'old')],g[(k[0],k[1],'now')];s=sorted(set(A)&set(B));row=[nm(k)]
    for t,q in(('할 일 없는 해',1),('첫 전쟁 뒤 우리 틈',0)):
        f=F[t];a,ca=ci([f(A[i]) for i in s]);b,cb=ci([f(B[i]) for i in s]);d,cd=ci([f(B[i])-f(A[i]) for i in s]);row+=[f"{a:.{q}f} ±{ca:.{q}f} → {b:.{q}f} ±{cb:.{q}f}",cell(d,cd,q)]
    x,y=sum(A[i]['dead'] is not None for i in s),sum(B[i]['dead'] is not None for i in s);DA+=x;DB+=y;N+=len(s);row.append(f"{x} → {y} (모두 {len(s)}판씩)");o.append('| '+' | '.join(row)+' |')
o.append(f'\n무너진 판을 모두 더하면 {N}판에서 {DA} → {DB}이에요.')
sec('뺏긴 마을 (한 판)');table([('온 세상',F['뺏긴 마을']),('우리 것',F['우리가 뺏김'])],[0,1])
sec('그 밖 (한 판 끝)');table([('1등 나라의 땅 몫 %',F['1등 몫%']),('내 마을 수',F['내 마을'])],[0,1])
for side,t in((0,'온 세상 전쟁, 시기마다 (백 년에 몇 번, 전 → 고침)'),(1,'우리에게 걸려 온 전쟁, 시기마다 (백 년에 몇 번, 전 → 고침)')):
    sec(t);o.append('| 지도 | '+' | '.join(p[0] for p in P)+' |');o.append('|---|'+'---|'*len(P))
    for k in order:
        row=[nm(k)]
        for n,a,b in P:
            A=-4000+a*100;B=-4000+b*100;z=[]
            for v in('old','now'):
                l=[]
                for r in g[(k[0],k[1],v)].values():
                    e=min(B,r['dead'] or 2031)
                    if e-A>=50:l.append(sum(1 for w in r['W'] if A<=w[0]<B and(side==0 or w[1]==2))/((e-A)/100))
                m,c=ci(l);z.append(f"{m:.1f} ±{c:.1f}")
            row.append(' → '.join(z))
        o.append('| '+' | '.join(row)+' |')
er=sum(r['er'] for k in g for r in g[k].values());print('오류',er,file=sys.stderr)
dead=[(nm(k),v,r['seed'],r['dead']) for k in order for v in('old','now') for r in g[(k[0],k[1],v)].values() if r['dead']]
print('\n'.join(o));print(dead,file=sys.stderr)
