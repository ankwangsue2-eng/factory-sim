import json,glob
for k in('0','fullsay'):
    R=[json.load(open(f)) for f in glob.glob(f'r/*_mix_{k}.json') if not f.startswith('r/crumbs')and not('earth_11_'in f or 'earth_222' in f)];R=[r for r in R if 'H' in r]
    H=[h for r in R for h in r['H']];V=[r['V'] for r in R if 'V' in r]
    print('==',k,len(R),'판',len(H),'싸움 오류',sum(r['er'] for r in R),'망',[r['dead'] for r in R],'마을',[r['my'] for r in R])
    print(' 범위',sum(v['n'] for v in V),'밑',sum(v['lo'] for v in V),'위',sum(v['hi'] for v in V))
    m=lambda q,i:round(100*sum(h[i] for h in q)/max(1,len(q)))
    for a in range(0,100,10):
        q=[h for h in H if a/100<=h[1]<(a+10)/100];print('  ',a,len(q),'말',m(q,1),'닿을때',m(q,2),'진짜',m(q,3))
    for e in range(7):
        q=[h for h in H if h[0]==e];z=[h for h in q if h[1]>=.5];print('  시대',e,len(q),m(q,1),m(q,2),m(q,3),'| 50넘게',len(z),m(z,1),m(z,2),m(z,3))
    print('  평균 어긋남(열 칸)',round(sum(abs(sum(h[1]-h[3] for h in H if a/10<=h[1]<(a+1)/10)) for a in range(10))/max(1,len(H))*100,1))
