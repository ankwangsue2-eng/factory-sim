#!/usr/bin/env python3
"""층 매대표의 새 그림을 낱개로 자르고 매대표.json 상품마다 그림 자리를 적음. 매대표_만들기.py를 다시 돌렸으면 이것도 다시 돌림.
  python3 lab/gpt/in/상품진열/매대그림_잇기.py 1F    (그림 = 1F/매대표/재질글씨그림/Y01.jpg …, 장 번호는 두 자리로)"""
import json,os,subprocess,sys,re
F=sys.argv[1];C=os.path.dirname(os.path.abspath(__file__));H=os.path.dirname(C)+f'/{F}/매대표';Q=H+'/재질글씨그림/';T=json.load(open(H+'/매대표.json'));S=T['새그림']
z=lambda s:f'{s[0]}{int(s[1:]):02d}'
open(Q+'필요목록.md','w').write('# '+F+' 매대표 새 그림\n| 번호 | 쓰임 | 비율·칸 | 들어갈 것(그대로) |\n|---|---|---|---|\n'+''.join(f"| {z(s)} | 매대표 | 1:1 {v['칸']} | {', '.join(v['내용'])} |\n" for s,v in S.items()))
r=subprocess.run(['python3',C+'/낱개자르기.py',F+'/매대표'],capture_output=True,text=True);print(r.stdout[:900],r.stderr[-300:])
A=json.load(open(Q+'상품묶음.json'))['상품'];n=0
for m in T['매대']:
    for p in m['상품']:
        g=p.get('겉그림') or (p.get('그림') if p['표현']=='새 그림' else None)
        if not g:continue
        s,j=g['칸번호'].split('-');k=f'{z(s)}-{j}';v=A[k];assert v['이름']==p['이름'],(v,p['이름'])
        g.update(칸번호=k,조각=f'재질글씨그림/조각/{k}.webp',묶음=f"재질글씨그림/상품묶음_{v['묶음']}.webp",칸=v['칸']);n+=1
json.dump(T,open(H+'/매대표.json','w'),ensure_ascii=False,indent=1)
m=open(H+'/매대표.md').read()
for s in S:
    m=m.replace(f'[{s}-',f'[{z(s)}-').replace(f'| {s} |',f'| {z(s)} |')
m=re.sub(r'새로 필요한 그림 = (\d+)장 \(아직 안 뽑음\)',r'새 그림 \1장 (뽑음 → `재질글씨그림/`, 자리는 json의 `그림`·`겉그림`)',m).replace('새로 뽑을 그림','새로 뽑은 그림').replace('표만. 그림은 아직 안 뽑음','새 그림 뽑아 이음')
open(H+'/매대표.md','w').write(m);print('그림 이은 상품',n)
