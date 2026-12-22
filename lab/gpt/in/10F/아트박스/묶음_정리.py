#!/usr/bin/env python3
"""낱개자르기.py 뒤에 돌림: 상품묶음.json에 매대 상품 번호를 달고, 바꾼 칸(안 씀)을 빼고, 매대표.json 상품마다 그림 자리를 적음"""
import json,os
H=os.path.dirname(os.path.abspath(__file__));Q=H+'/재질글씨그림/'
K=json.load(open(Q+'칸번호.json'));B=json.load(open(Q+'상품묶음.json'));M=json.load(open(H+'/매대표.json'))
last={}
for k,b in K.items(): last[b]=k if b not in last or k.startswith('D02') else last[b]
B['상품']={k:dict(v,번호=K[k]) for k,v in B['상품'].items() if last[K[k]]==k}
json.dump(B,open(Q+'상품묶음.json','w'),ensure_ascii=False,indent=1)
for k in K:
    if last[K[k]]!=k and os.path.exists(Q+f'조각/{k}.webp'): os.remove(Q+f'조각/{k}.webp')
n=0
for m in M['매대']:
    for p in m['상품']:
        if p['번호'] in last:
            k=last[p['번호']];v=B['상품'][k];assert v['이름']==p['이름'].replace(',','·'),(v['이름'],p['이름']);p['그림']=dict(조각=f'재질글씨그림/조각/{k}.webp',묶음=f"재질글씨그림/상품묶음_{v['묶음']}.webp",칸=v['칸']);n+=1
        else: assert p['표현']=='입체',p
json.dump(M,open(H+'/매대표.json','w'),ensure_ascii=False,indent=1);print('그림 이은 상품',n,'· 묶음 상품',len(B['상품']))
