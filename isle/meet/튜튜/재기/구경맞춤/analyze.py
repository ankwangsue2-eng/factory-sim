import json,glob,collections,sys
D=[r for f in sorted(glob.glob('/home/user/work/pick/out/p_*.json')) for r in json.load(open(f))]
mut=[r for r in D if 'mutS' in r or r.get('mut')];D=[r for r in D if 'side' in r]
E=['원시','고대','중세','화약','산업','대전','현대'];N={'all':'모두 쓰러짐'}
def cell(l,k):return 100*sum(r[k]['win'] for r in l)/len(l)
def sh(l):return 100*sum(r['sh'] for r in l)/len(l)
res={}
for s in('att','def'):
    print('\n'+s);print('| 시대 | 0.5배 | 1배 | 2배 |\n|---|---|---|---|')
    for e in range(7):
        t=[]
        for r in(.5,1,2):
            l=[x for x in D if x['side']==s and x['e']==e and x['r']==r]
            if not l:t.append('');continue
            a,b,c=sh(l),cell(l,'now'),cell(l,'two');res[(s,e,r)]=(abs(a-b),abs(a-c),b-a,c-a,len(l));t.append(f'{a:.0f} / {b:.0f} / **{c:.0f}**')
        print(f'| {E[e]} | '+' | '.join(t)+' |')
for s in('att','def',None):
    v=[x for k,x in res.items() if s is None or k[0]==s]
    if v:print(s,'칸',len(v),'지금',round(sum(x[0] for x in v)/len(v),1),'켬',round(sum(x[1] for x in v)/len(v),1),'10넘음',sum(x[0]>10 for x in v),sum(x[1]>10 for x in v),'치우침',round(sum(x[2] for x in v)/len(v),1),round(sum(x[3] for x in v)/len(v),1),'가장 큼',round(max(x[1] for x in v)))
n=len(D);print('판',n,'바뀐 상태',len(mut),'칸마다',sorted({x[4] for x in res.values()}))
print('결과만 보기와 같음: 지금 %.1f 켬 %.1f'%(100*sum(r['now']['win']==r['want'] for r in D)/n,100*sum(r['two']['win']==r['want'] for r in D)/n),'찾음',100*sum(r['hit'] for r in D)/n)
print('번수 one %.2f two %.2f'%(sum(r['t1'] for r in D)/n,sum(r['t2'] for r in D)/n))
for k in('now','one','two'):print(k,'이상 %.1f%%'%(100*sum(r[k]['odd'] for r in D)/n),'이긴것중 %.1f 진것중 %.1f'%(100*sum(r[k]['odd'] for r in D if r[k]['win'])/sum(r[k]['win'] for r in D),100*sum(r[k]['odd'] for r in D if not r[k]['win'])/sum(not r[k]['win'] for r in D)),'차례 %.1f'%(sum(r[k]['turn'] for r in D)/n),'둘째 안에 %.1f%%'%(100*sum(r[k]['turn']<=2 for r in D)/n),collections.Counter(('이김' if r[k]['win'] else '짐')+r[k]['how'] for r in D).most_common(12))
print('이상한 끝의 까닭',collections.Counter((('이김' if r['two']['win'] else '짐')+r['two']['how']) for r in D if r['two']['odd']).most_common(8),collections.Counter((('이김' if r['now']['win'] else '짐')+r['now']['how']) for r in D if r['now']['odd']).most_common(8))
print('끝내기 뒤집힘 지금 %.1f 고침 %.1f'%(100*sum(r['ff0']!=r['two']['win'] for r in D)/n,100*sum(r['ff']!=r['two']['win'] for r in D)/n))
