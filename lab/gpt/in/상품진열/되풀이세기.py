#!/usr/bin/env python3
"""같은 바탕 물건 되풀이 세기(모든 층 공통).  python3 lab/gpt/in/상품진열/되풀이세기.py [층 …] [-v]
바탕 물건 = 이름 앞의 담는 꼴(두 단 상자·손가방형 …)과 끝의 담는 말(묶음·상자·견본 …)을 떼고 남은 뒤 두 낱말. 한 낱말 이름은 그 낱말.
되풀이 = 한 매장에서 2번째부터 + 층에서 3번째부터(이미 센 것은 뺌). 그 밖에 끝 낱말(접시·볼 …)이 많은 것도 보여 줌.
옷·신발은 뒤 두 낱말이 같아도 재단이 다를 수 있으니 목록을 보고 판단. 다른 표 만드는 파일에서 쓸 때: from 되풀이세기 import repeats"""
import json,os,re,sys,glob,collections
IN=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PRE=['두 단 상자','책 모양 상자','창 달린 상자','원통 통','투명 통','걸이 봉투','걸이 카드','낱개 상자','셋 묶음','큰 상자','작은 상자','손가방형','견본 받침에 세운','둘 짝지은 견본','매단 견본','큰','작은','새','미니','낱개']
END={'상자','통','묶음','세트','견본','칸','꾸러미','봉지','봉투','카드','판','갑','병','단지','셋','둘','넷','다섯','여섯','한','두','세','짝','쌍','켤레','벌','장','개','만들기','놀이','입힌'}
def base(n):
    n=re.sub(r'\(.*?\)','',n).strip()
    for p in PRE:
        if n.startswith(p+' ') and len(n)>len(p)+1:n=n[len(p)+1:]
    w=n.split()
    while len(w)>2 and w[-1] in END:w=w[:-1]          # 두 낱말은 남김
    return ' '.join(w[-2:])
def repeats(items):
    """items=[(매장,이름,도면품목)] → (되풀이 목록[(바탕,매장,이름,도면품목)], 바탕별 이름)"""
    G=collections.defaultdict(list)
    for s,n,m in items:G[base(n)].append((s,n,m))
    out=[]
    for k,l in G.items():
        seen=set();kept=0
        for s,n,m in sorted(l,key=lambda t:not t[2]):   # 도면 품목을 먼저 남김
            if s in seen or kept>=2:out.append((k,s,n,m))
            else:seen.add(s);kept+=1
    return out,G
def load(f):
    return [(b['매장'],p['이름'],p.get('도면품목',True)) for b in json.load(open(f))['매대'] for p in b['상품'] if '입힌 한 벌' not in p['이름']]
if __name__=='__main__':
    v='-v' in sys.argv;F=[a for a in sys.argv[1:] if a!='-v'] or sorted(f[len(IN)+1:].split('/')[0] for f in glob.glob(IN+'/*/매대표/매대표.json'))
    print('| 층 | 상품 | 되풀이(도면끼리 / 새 상품) | 비율 | 가장 많은 바탕 | 많이 나온 끝 낱말 |\n|---|---|---|---|---|---|')
    D={}
    for f in F:
        I=load(f'{IN}/{f}/매대표/매대표.json');r,G=repeats(I);D[f]=(r,G);a=sum(t[3] for t in r);e=collections.Counter(n.split()[-1] for _,n,_ in I)
        top=sorted(((len(l),k) for k,l in G.items() if len(l)>1),reverse=True)[:4]
        print(f"| {f} | {len(I)} | {len(r)}({a} / {len(r)-a}) | {len(r)/len(I)*100:.1f}% | {', '.join(f'{k} {n}' for n,k in top) or '없음'} | {', '.join(f'{k} {n}' for k,n in e.most_common(5))} |")
    if v:
        for f,(r,G) in D.items():
            print('\n##',f)
            for k in dict.fromkeys(t[0] for t in r):print(f"- {k}: "+', '.join(f"{n}[{s}{'·도면' if m else ''}]" for s,n,m in G[k]))
