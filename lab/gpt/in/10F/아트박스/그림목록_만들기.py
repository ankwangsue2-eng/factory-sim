#!/usr/bin/env python3
"""매대표.json → 재질글씨그림/필요목록.md(장마다 칸 순서)와 제미나이 지시문"""
import json,os,re
H=os.path.dirname(os.path.abspath(__file__));M=json.load(open(H+'/매대표.json'))['매대']
A=[p for m in M for p in m['상품'] if '영어' in p]
def bg(e):
    b=re.search(r'\b(blue|navy|teal|slate|sky|silver|clear|gray|glass|metal|mint)\b',e);p=re.search(r'\b(pink|purple|plum|lavender|burgundy|red|coral|peach|pearl)\b',e);g=re.search(r'\b(green|sage|olive|leaf|leaves|plant|cactus|succulent|moss|fir|fern|avocado|crocodile)\b',e)
    return dict(b=bool(b),p=bool(p),g=bool(g))
def pack(L,n,pre):
    # 파랑 든 것 → 분홍 바탕, 파랑과 분홍이 같이 든 것 → 초록 바탕, 나머지 → 파랑 바탕
    N=n*n;k=len(L)//N;assert len(L)==k*N,(len(L),N)
    r={'M':[],'G':[],'B':[]}
    for p in L:
        c=bg(p['영어']);r['G' if c['b'] and c['p'] and not c['g'] else 'M' if c['b'] else 'B'].append(p)
    # 자투리 맞추기: 남는 것은 파랑 바탕에 가지 않게 분홍으로
    spill=r['G'] if len(r['G'])<N else [r['G'].pop() for _ in range(len(r['G'])%N)]
    if spill is r['G']: r['G']=[]
    r['M']+=spill
    while len(r['M'])%N:
        i=next(i for i,p in enumerate(r['B']) if not bg(p['영어'])['p']);r['M'].append(r['B'].pop(i))
    out=[]
    for c in 'BMG':
        q=r[c]
        # 같은 매대 물건이 한 장에 몰리지 않게 섞음
        k=len(q)//N
        for i in range(k): out.append((c,q[i::k]))
    return [(f'{pre}{i:02d}',n,c,q) for i,(c,q) in enumerate(out,1)]
S=pack([p for p in A if p['표현']=='그림 4x4'],4,'F')+pack([p for p in A if p['표현']=='그림 3x3'],3,'N')+pack([p for p in A if p['표현']=='그림 2x2'],2,'D')
C={'B':('pure blue #0040FF','파랑'),'M':('pure magenta #FF00FF','분홍'),'G':('pure green #00FF00','초록')}
o=[f'# 10층 아트박스 낱개 그림 {len(S)+1}장 (제미나이 태스크 모드용, 12월 23일 아침 다 뽑음 → 목록.md)','> `그림목록_만들기.py`가 만듦. 매대표의 상품 번호 순서가 아니라 바탕색이 안 겹치게 묶음. 상품 번호는 `칸번호.json`.','','| 번호 | 쓰임 | 비율·칸 | 들어갈 것(그대로) | 바탕 |','|---|---|---|---|---|']
key={}
for s,n,c,q in S:
    o.append(f"| {s} | 아트박스 | 1:1 {n}x{n} | {', '.join(p['이름'].replace(',','·') for p in q)} | {C[c][1]} |")
    for j,p in enumerate(q,1): key[f'{s}-{j}']=p['번호']
# 보충 한 장: 바탕색이 비치던 넷을 바꿈 (앞 장의 같은 상품 칸은 안 씀)
o.append('| D02 | 아트박스 | 1:1 2x2 | 우표 꼴 풍경 스티커, 레이스 테이프, 작은 트리, 야광 별 봉지 | 분홍 |')
for j,b in enumerate(['A06-5','A08-3','C02-1','B08-3'],1): key[f'D02-{j}']=b
json.dump(key,open(H+'/재질글씨그림/칸번호.json','w'),ensure_ascii=False,indent=1)
open(H+'/재질글씨그림/필요목록.md','w').write('\n'.join(o)+'\n')
P={}
for s,n,c,q in S:
    P[s]=f"{s}: strict {n}x{n} grid, exactly {n*n} items, background {C[c][0]}. In reading order: "+'; '.join(f"({j}) {p['영어']}" for j,p in enumerate(q,1))+'.'
json.dump(P,open('/tmp/art_prompt.json','w'),ensure_ascii=False)
for s,n,c,q in S: print(s,n,c,len(P[s]),[p['번호'] for p in q])
