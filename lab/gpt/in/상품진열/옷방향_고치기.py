#!/usr/bin/env python3
"""이미 만든 표(json·md)의 봉 옷 방향을 광수 12/23 규칙으로 고침. 자리는 그대로. 다시 만들 때는 공통 틀이 알아서 함.  python3 옷방향_고치기.py 2F 3F …"""
import json,re,sys,os,importlib.util
IN=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path[:0]=[IN+'/1F/매대표']
import 매대_공통틀 as G
NEW='곧은 봉에 건 옷은 모두 봉과 직각으로 같은 방향(어깨 옆선이 손님 쪽), 봉 가운데에 혼자 앞을 보는 옷은 없음. 정면 옷은 벽에서 앞으로 나온 짧은 걸이, 사방행거의 앞으로 뻗은 팔, 마네킹에만. 옷 그림은 그 정면 자리에만 붙이고, 봉에 건 옷에는 그림의 색·무늬·짜임을 두께 있는 입체 옷에 옮겨 씀.'
for f in sys.argv[1:]:
    H=f'{IN}/{f}/매대표/';T=json.load(open(H+'매대표.json'));t=open(H+'매대표.md').read();B=T['매대'];n=G.hang_rule(B)
    if '옷' in T['보이는법']:T['보이는법']['옷']=G.SEE['옷']+('. 아이 옷이라 짧음' if f=='6F' else '')
    for b in B:
        K=T['꼴'];g={p['번호']:K[p['꼴']]['세모어림'] for p in b['상품']+b['연출']};b['보이는개수']=sum(e['개수'] for e in b['진열']);b['세모어림']=sum(e['개수']*g[e['것']] for e in b['진열'])
        i=t.index(f"### {b['번호']} ");e=min(x for x in(t.find('\n### ',i+5),t.find('\n## ',i+5),len(t)) if x>0);q=t[i:e].split('\n');L=[k for k,l in enumerate(q) if re.match(r'- (\[.\] |\[..\] )?\d+\.\d\d~',l)]
        assert len(L)==len(b['진열']),(b['번호'],len(L),len(b['진열']))
        for k,x in zip(L,b['진열']):
            c=q[k].split(' | ')
            if '방향' in x:c[1]=f"{x['가로'][0]:.2f}~{x['가로'][1]:.2f}";c[4]=f"{x['방식']} · {x['받침']}";c[5]=f"{x['개수']}({x['한줄']}×{x['줄']}×{x['층']})";q[k]=' | '.join(c)
        t=t[:i]+'\n'.join(q)+t[e:]
    t=re.sub(r'옷은 옆으로 걸기와 정면 걸기를 섞음\. (그림은 정면 하나에만 붙이고|정면 하나만 그림을 붙이고) 옆으로 건 것은 두께 있는 입체 \+ 어깨선\.',NEW,t);t=re.sub(r'(\| 건 옷 \| [^|]+\| )[^|]+\|',lambda m:m[1]+T['보이는법'].get('옷','')+' |',t)
    t=t.replace('(걸이에 건 정면)','(그림은 정면 모습)').replace('옷은 걸이에 건 정면','옷 그림은 정면 모습')
    bad=[b['번호'] for b in B for e in b['진열'] if e['받침']=='봉' and '정면' in e['방식'] and ' 팔에 ' not in e['방식']]
    json.dump(T,open(H+'매대표.json','w'),ensure_ascii=False,indent=1);open(H+'매대표.md','w').write(t);print(f,'고친 자리',n,'· 곧은 봉 정면 옷',len(bad),'· 짧은 걸이 정면',sum('짧은 걸이' in e['받침'] for b in B for e in b['진열']))
