import json,glob,collections
g=collections.defaultdict(list)
for f in sorted(glob.glob('r/*_*_*_*.json')):
    try:r=json.load(open(f))
    except Exception:continue
    g[(r['size'],r['bot'],r['fix'])].append(r)
for k,l in sorted(g.items()):
    n=len(l);a=lambda q:sum(r.get(q,0) or 0 for r in l)/n
    print(k,n,'뺏음 %.0f 뺏김 %.0f 끝 마을 %.0f / %.0f'%(a('got'),a('lost'),a('my'),a('of')),'망',[r['dead'] for r in l if r['dead'] is not None],'보냄 %.0f 세월에 나가 있던 번 %.0f 사람 %.0f'%(sum(r['gone']['sent'] for r in l)/n,sum(r['gone']['gap'] for r in l)/n,sum(r['gone']['gapMen'] for r in l)/n),'배',a('sea'),'뗏목',a('raft'),'항구없음',a('noport'),'어긋 %d/%d'%(sum(r['g2']['bad'] for r in l),sum(r['g2']['n'] for r in l)),'오류',a('er'),[r['my'] for r in l],[r.get('at') for r in l][:2])
H=[h for (s,b,f),l in g.items() if b=='mix' and f=='0' for r in l for h in r['H']]
print(len(H))
def t(H,i):
    for lo in range(10):
        q=[h for h in H if lo/10<=h[i]<(lo+1)/10]
        if q:print('  %d~%d%% n=%d 말 %.1f 진짜 %.1f'%(lo*10,lo*10+10,len(q),100*sum(h[i] for h in q)/len(q),100*sum(h[3] for h in q)/len(q)))
print('떠날때');t(H,1);print('닿을때');t(H,2)
for e in range(7):
    q=[h for h in H if h[0]==e]
    if q:print('시대',e,len(q),'떠날때 %.1f 닿을때 %.1f 진짜 %.1f'%tuple(100*sum(h[i] for h in q)/len(q) for i in(1,2,3)),'| 50%% 넘게 말함 n=%d 말 %.1f 진짜 %.1f'%((lambda z:(len(z),100*sum(h[1] for h in z)/max(1,len(z)),100*sum(h[3] for h in z)/max(1,len(z))))([h for h in q if h[1]>=.5])))
V=[r['V'] for (s,b,f),l in g.items() if b=='mix' and f=='0' for r in l if 'V' in r]
if V:print('정찰 전 범위',sum(v['n'] for v in V),'밑으로 벗어남',sum(v['lo'] for v in V),'위로',sum(v['hi'] for v in V))
for nm,c in(('1/3배 밑',lambda h:h[5]<h[6]/3),('1/3~3배',lambda h:h[6]/3<=h[5]<=3*h[6]),('3배 위',lambda h:h[5]>3*h[6])):
    q=[h for h in H if c(h)]
    if q:
        import statistics as st
        w=[h for h in q if h[3]];l=[h for h in q if not h[3]]
        print(nm,len(q),'이길 때 잃음: 우리 %.0f 저쪽 %.0f'%(sum(h[5]*h[7] for h in w)/max(1,len(w)),sum(h[6]*h[8] for h in w)/max(1,len(w))),'질 때 잃음: 우리 %.0f 저쪽 %.0f'%(sum(h[5]*h[7] for h in l)/max(1,len(l)),sum(h[6]*h[8] for h in l)/max(1,len(l))))
