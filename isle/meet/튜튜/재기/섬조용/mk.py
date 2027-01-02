import json,glob,collections,subprocess
g=collections.defaultdict(list)
for f in glob.glob('r/*.json'):
    r=json.load(open(f));g[(r['size'],r['fix'])].append(r)
def a(m,k,q):
    l=g.get((m,k));return None if not l else sum(r[q] for r in l)/len(l)
f=lambda m,k,q='take':'안 잼' if a(m,k,q) is None else f'{a(m,k,q):.0f}'
row=lambda t,k:f"| {t} | {f('crumbs',k)} ({f('crumbs',k,'mine')}) | {f('earth',k)} ({f('earth',k,'mine')}) |"
abl='\n'.join(['| 끈 것 | 흩어진 섬들 (그 가운데 우리 것) | 여러 대륙 (우리 것) |','|---|---|---|',row('옛 규칙(땅따먹기 끔)','old'),row('**지금 26판**','0'),row('정찰: 늘 진짜 수를 앎','look1'),row('쉬기: 12년 쉬기 끔','calm0'),row('고르기: 다섯 말고 열다섯 곳을 봄','many'),row('막는 힘: 1.6 → 1.3','home13'),f"| 배: 돛·항구가 없어도 모두 탐 | {f('crumbs','boat1')} ({f('crumbs','boat1','mine')}) | 안 잼 |",'| 식량: 안 듦 | 안 잼 | 바뀐 것 없음(두 판) |'])
def tab(ks,ms=('crumbs','earth','small')):
    N={'crumbs':'흩어진 섬들','earth':'여러 대륙','small':'섬(작은 지도)'};o=['| 지도 | | 뺏긴 마을 | 바다 건너 | 우리가 뺏김 | 전쟁 | 1등 땅 몫 | 남은 나라 | 우리 망함 |','|---|---|---|---|---|---|---|---|---|']
    for m in ms:
        for t,k in ks:
            k=k if isinstance(k,str) else k[m];l=g[(m,k)];o.append(f"| {N[m]} | {t} | {f(m,k)} | {f(m,k,'sea')} | {f(m,k,'mine')} | {f(m,k,'wars')} | {a(m,k,'top')*100:.0f}% | {a(m,k,'alive'):.1f} | {sum(r['dead'] is not None for r in l)}/{len(l)} |")
    return '\n'.join(o)
t=open('섬조용.md').read()
t=t.replace('__ABL__',abl.replace(' 대륙은 한 판만','').replace(' 대륙만 두 판, 그 두 판은 지금도 70','')).replace('__CM__',f('crumbs','calm0','mine')).replace('__TAB__',tab([('옛 규칙','old'),('지금','0'),('**고침**',{'crumbs':'g1m','earth':'g1m','small':'g1'})])).replace('__IDLE__',tab([('지금','idle'),('**고침**','idle,g1m')])).replace('__END__',subprocess.check_output('TZ=Asia/Seoul date +%H:%M',shell=True,text=True).strip())
open('out.md','w').write(t);print(abl);print(tab([('옛 규칙','old'),('지금','0'),('고침',{'crumbs':'g1m','earth':'g1m','small':'g1'})]));print(tab([('지금','idle'),('고침','idle,g1m')]))
