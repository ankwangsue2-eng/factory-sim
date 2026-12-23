"""벽장(벽선반·신발벽·벽행거)과 양면 섬의 선반 면을 백화점처럼 꽉 채우는 묶음(광수 12/23 "종류는 다양하게, 양은 백화점처럼").
쓰는 법: layout() 바로 뒤에 `from 벽장채움 import 벽장꽉; 벽장꽉(B,'2F')`, finish() 뒤에 `글고침(H)`.  층표틀을 쓰는 층은 build() 전에 `걸기(G,'8F')`, 뒤에 `글고침(H)`.
기준: 벽장 폭 전체로 이어진 선반 4~6단(낮은 장 2~3단), 단마다 폭 70% 이상, 신발은 켤레로, 시계는 방석 하나에 3~6개, 빈자리는 매대마다 많아야 하나.
섬·평대 윗면은 건드리지 않음. 씨앗이 정해져 있어 늘 같게 나옴. 되풀이해 놓는 상품은 `색갈래`로 색만 다르게 함."""
import json,os,re,sys,random,colorsys
IN=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path[:0]=[IN+'/1F/매대표']
import 매대_공통틀 as G
r2=lambda v:round(float(v),2)
CT=['','하나','둘','셋','넷','다섯','여섯','일곱','여덟','아홉','열','열하나','열둘','열셋','열넷','열다섯','열여섯']
N=lambda n:CT[n] if n<len(CT) else f'{n}개'
# 무리: 간격(폭의 배), 앞뒤 줄 최대, 쌓기[(층,높이배)], 한 무리 개수(최소,최대), 뒷줄 높임, 받침[(이름,높이)], 방식 이름 꼴
F=lambda g=(1.08,1.3),r=1,l=((1,1),),n=(1,4),s=0,b=(('선반에 바로',0),),m=('{n} 나란히',):dict(g=g,r=r,l=l,n=n,s=s,b=b,m=m)
PAD=(('긴 스웨이드 방석',.03),('긴 비탈 천 판',.04),('층진 긴 단',.05),('긴 크림 가죽 판',.02))
SPEC={'시':F((1.06,1.2),2,((1,1),),(3,6),.06,PAD,('긴 방석에 {n} 한 줄','비탈 방석에 {n}','씨 꼴 받침 {n} 이어 놓기','층진 단에 {n}')),
'탁':F((1.15,1.35),1,((1,1),),(1,4),0,(('선반에 바로',0),('긴 나무 판',.02)),('{n} 나란히','{n} 조금씩 돌려 세우기')),
'반':F((1.25,1.5),2,((1,1),),(4,8),.05,PAD,('홈 방석에 {n}','원뿔 {n} 줄 세우기')),'팔':F((1.12,1.3),2,((1,1),),(3,6),.06,PAD,('긴 원통에 {n}','씨 꼴 받침 {n}')),'목':F((1.04,1.15),1,((1,1),),(2,4),0,(('선반에 바로',0),('긴 크림 가죽 판',.02)),('목 모형 {n} 높이 다르게','목 모형 {n} 나란히')),
'귀':F((1.15,1.35),2,((1,1),),(4,8),.05,PAD,('작은 걸이 {n}','비탈 천 판에 {n} 쌍')),'핀':F((1.2,1.4),2,((1,1),),(4,8),.04,PAD,('비탈 천 판에 {n}','긴 방석에 {n}')),
'신':F((1.04,1.14),1,((1,1),),(4,6),0,(('선반에 바로',0),('긴 비탈 나무 판',.03),('긴 흰 돌 판',.02)),('{k}켤레 나란히','{k}켤레, 앞코를 조금씩 돌려','{k}켤레 발끝 맞춰')),
'가':F((1.05,1.18),1,((1,1),),(1,4),0,(('선반에 바로',0),('긴 나무 판',.02),('긴 크림 가죽 판',.02)),('{n} 나란히','{n} 15도씩 돌려 세우기','큰 것 작은 것 {n}')),
'지':F((1.08,1.25),2,((1,1),),(3,6),.04,(('긴 비탈 천 판',.04),('선반에 바로',0)),('살짝 벌려 {n}','비탈 판에 {n}','부채로 편 {n}')),
'띠':F((1.1,1.3),2,((1,1),),(3,6),.05,(('선반에 바로',0),('긴 나무 칸 상자',.03)),('말아 {n} 한 줄','칸 상자에 말아 {n}')),
'구':F((1.06,1.2),2,((1,1),(1,1),(2,2.02)),(2,4),.04,(('선반에 바로',0),('긴 나무 판',.02),('긴 가죽 판',.02)),('{n} 가지런히','{n} 촘촘히','칸 상자에 {n}')),
'천':F((1.04,1.15),1,((3,3),(4,4),(2,2)),(1,4),0,(('선반에 바로',0),),('{l}겹씩 {n} 더미','{l}겹 개켜 {n} 더미')),'갠':F((1.04,1.12),1,((4,4),(5,5),(6,6),(3,3)),(1,4),0,(('선반에 바로',0),),('{l}겹씩 {n} 더미','{l}겹 {n} 더미, 색 차례로')),
'판':F((1.05,1.2),1,((2,2.05),(3,3.05),(1,1.9)),(1,4),0,(('선반에 바로',0),),('{l}층 쌓아 {n} 줄','앞 하나 열고 {l}층 {n} 줄')),
'갑':F((1.08,1.25),2,((1,1),(2,2.02)),(3,7),0,(('선반에 바로',0),),('{n} 한 줄로 세우기','{l}층 {n} 줄')),'병':F((1.12,1.35),2,((1,1),),(3,7),.05,(('선반에 바로',0),('긴 흰 돌 판',.02)),('{n} 줄 세우기','앞 낮게 뒤 높게 {n}')),
'막':F((1.4,1.8),2,((1,1.05),),(5,9),.05,(('긴 구멍 받침',.03),),('구멍 받침에 {n}',)),'단':F((1.1,1.3),2,((1,1),(2,2.02)),(3,6),.04,(('선반에 바로',0),),('{n} 나란히','{l}층 {n} 줄')),
'모':F((1.02,1.1),1,((1,1.1),(2,1.5)),(1,3),0,(('낮은 모자 받침',.06),('선반에 바로',0)),('모자 {n} 나란히','챙 겹쳐 {n} 무리')),'장':F((1.1,1.25),1,((1,1),),(2,5),0,(('선반에 바로',0),),('나무 손 {n}','장갑 {n} 나란히')),'스':F((1.03,1.12),1,((1,1),),(2,4),0,(('낮은 가로 막대',0),),('막대에 {n} 늘어뜨리기','길이 다르게 {n}')),
'안':F((1.08,1.2),2,((1,1.2),),(3,5),.06,PAD,('코 받침에 {n}',)),'솔':F((1.3,1.6),2,((1,1),),(3,6),0,(('긴 꽂이',.02),),('꽂이에 {n}',)),'우':F((1.05,1.15),2,((1,1),),(3,6),0,(('우산 통',0),),('우산 통에 {n}',)),
'옷':F((.60,.68),1,((4,1),(5,1),(3,1)),(1,4),0,(('선반에 바로',0),),('개켜 {l}겹 {n} 더미',))}
_S=(('선반에 바로',0),);_W=(('선반에 바로',0),('긴 나무 판',.02),('긴 흰 돌 판',.02))
SPEC.update({'접시세움':F((.32,.98),1,((1,1),),(3,8),0,(('긴 접시 살 받침',.02),('긴 나무 홈 판',.03)),('살에 {n} 겹쳐 세우기','{n} 어긋 겹쳐 세우기','홈 판에 {n} 세우기')),
'그릇':F((1.03,1.12),2,((1,1),(3,1.7),(4,2.0),(2,1.35)),(2,5),0,_W,('{l}겹 포개 {n} 줄','{n} 나란히','{l}겹씩 {n} 무리')),'접시눕힘':F((1.03,1.1),1,((4,1.9),(5,2.2),(3,1.6)),(1,4),0,_S,('{l}겹 쌓아 {n} 더미',)),
'컵':F((1.05,1.18),2,((1,1),(2,1.95)),(3,7),.04,_W,('손잡이 맞춰 {n}','{n} 촘촘히','{l}층 살 단에 {n} 줄')),'냄비':F((1.02,1.1),1,((1,1),(2,1.85)),(1,4),0,_S,('손잡이 맞춰 {n}','{l}층 쌓아 {n} 무리','뚜껑 하나 기대고 {n}')),
'갠천':F((1.02,1.05),1,((2,2),(3,3),(4,4),(1,1)),(1,3),0,_S,('{l}겹씩 {n} 더미','{l}겹 {n} 더미, 색 차례로')),'푹신':F((.80,1.02),1,((1,1),(2,1.7),(3,2.4)),(1,3),0,_S,('{n} 기대 세우기','{l}겹 눕혀 {n} 더미')),
'책':F((1.02,1.1),1,((1,1),),(2,5),0,_S,('앞면 {n} 세우기','앞면 {n} 나란히, 뒤에 여벌 세워 꽂기')),'기댐':F((.55,1.04),1,((1,1),),(2,5),0,_S,('{n} 어긋 기대기','홈에 {n} 세우기')),
'꽂이':F((1.04,1.25),2,((1,1),),(4,8),0,(('긴 나무 꽂이',.02),('긴 자석 나무',.03)),('꽂이에 {n}','한 벌씩 {n} 세우기')),'작은세간':F((1.08,1.25),2,((1,1),(2,1.9)),(3,6),.05,_W,('{n} 가지런히','칸 상자에 {n}'))})
SPEC['덩']=SPEC['구'];SPEC['연']=F((1,1),1,((1,1),),(1,1),0,(('선반에 바로',0),),('곁에 하나',))
def spec(p):
    g=p['무리']
    if g in SPEC:return SPEC[g]
    a,c,h=p['크기'];big=a>.22
    return F((1.05,1.2),2 if c<.17 and h<.2 else 1,((1,1),(2,2.02)) if h<.09 else ((1,1),),(1,4) if big else (2,5),.05 if h<.2 else 0,(('선반에 바로',0),('긴 나무 판',.02),('긴 흰 돌 판',.02)),('{n} 나란히','{n} 촘촘히','{n} 조금씩 돌려 놓기'))
CLOTH={'옷'}
def seg(p,R,x0,room,D,z,clear,want):
    """상품 p를 x0부터 폭 want쯤 되게 한 무리로 놓음"""
    s=spec(p);a,c,h=p['크기'];fold=p['무리'] in CLOTH
    if fold:a,c,h=.27,.32,.055
    hang=p['무리'] in('걸이','봉옷');rail=p['무리']=='봉옷'
    if hang:s=dict(s,s=0)          # 건 것은 뒷줄을 높이지 않음(윗단과 겹침)
    L=[l for l in s['l'] if (h*l[0] if fold else h*l[1])<=clear-.02]
    if not L or c>D-.05:return None
    ly,hf=R.choice(L);bn,bh=R.choice(s['b'])
    if hang:bn,bh,ly,hf=('봉' if rail else R.choice(['긴 고리판','긴 쇠 막대와 고리'])),0,1,1
    H=(h*ly if fold else h*hf)
    y=1
    if s['r']>1 or hang and not rail:
        for q in(3,2) if hang else (2,):
            if c*(1+(q-1)*1.12)<=D-.06 and (R.random()<.75 or a<.1) and H+bh+s['s']*(q-1)<=clear-.02:y=q;break
    if H+bh+(y-1)*s['s']>clear-.01:
        bh=0;bn='봉' if rail else bn if hang else '선반에 바로'
        if H+(y-1)*s['s']>clear-.01:y=1
    if H+bh>clear-.005:return None
    g=R.uniform(*(s['g'] if not fold else (1.03,1.10)));lo,hi=s['n'];n=max(1,round(want/(a*g)));shoe=p['무리']=='신'
    if hang:lo,hi=(1 if a>.2 else 2),8
    if rail:g=R.uniform(1.0,1.18)
    elif hang:g=R.uniform(1.02,1.16)
    if p['무리']=='시' and y==2:hi=3
    n=min(hi,max(lo,n))
    if shoe:n=max(2,n//2*2)
    wd=lambda n:a+(n-1)*a*g
    while n>1 and wd(n)>room:n-=2 if shoe else 1
    if n<1 or wd(n)>room+1e-6 or (shoe and n<2) or (p['무리']=='시' and n*y<3):return None
    w=wd(n);d=c*(1+(y-1)*1.12);y0=R.uniform(.02,max(.021,min(.08,D-d-.03)))
    zb=z+bh if not hang else z+clear-H-.01
    nm=R.choice(s['m']) if not rail else '옆으로 {n} 촘촘히 걸기'
    if hang and not rail:nm=R.choice(['고리에 {n} 나란히','고리에 {n} 촘촘히'])
    if ly==1 and '{l}' in nm:nm='{n} 나란히'
    if ly>1 and '{l}' not in nm:nm='{l}층 '+nm
    t=nm.replace('{n}',N(n)).replace('{k}',{1:'한 ',2:'두 ',3:'세 '}.get(n//2,N(n//2)+' ')).replace('{l}',{2:'두 ',3:'세 ',4:'네 ',5:'다섯 ',6:'여섯 '}.get(ly,'한 '))+(f", 앞뒤 {N(y)} 줄".replace('둘 줄','두 줄').replace('셋 줄','세 줄') if y>1 else '')
    if n==1 and not hang and not fold and not shoe:t=(f'앞뒤로 {N(y)}' if y>1 else R.choice(['하나 세워 놓기','하나 비스듬 20도']) if ly==1 else f"{ {2:'두',3:'세',4:'네',5:'다섯',6:'여섯'}[ly]} 겹 한 더미")
    for x_,y_ in(('하나','한'),('둘','두'),('셋','세'),('넷','네')):
        for z_ in('더미','줄','무리'):t=t.replace(f'{x_} {z_}',f'{y_} {z_}')
    e={'것':p['번호'],'방식':t,'받침':bn,'받침크기':[r2(w),r2(d),bh],'가로':[r2(x0),r2(x0+w)],'안쪽':[r2(y0),r2(y0+d)],'바닥':r2(zb),'위':r2(zb+H+(y-1)*s['s']),'한줄':n,'줄':y,'층':ly,'개수':n*y*ly,'돌림':R.choice([-6,0,0,0,6]) if not rail else 0}
    if s['s'] and y>1:e['뒷줄높임']=s['s']
    if rail:e['방향']='봉과 직각, 어깨 옆선이 손님 쪽'
    return e
def row(P,R,Ln,D,z,clear,must,cnt,div=None,gap=0):
    """선반 한 단을 왼쪽 끝부터 오른쪽 끝까지. must = 꼭 넣을 상품"""
    out=[];todo=must[:];R.shuffle(todo);S=[(0,Ln)] if not div else [(0,div),(div,Ln)]
    for a0,b0 in S:
        x=a0+R.uniform(.015,.04);last=None;end=b0-.015
        while end-x>.05:
            left=end-x;c=todo+sorted([p for p in P if p not in todo],key=lambda p:cnt.get(p['번호'],0)*(1.7 if p['무리'] in('구','띠') and not p['도면품목'] else 1)+R.random()*1.6);ok=None
            for p in c:
                if p is last and len(P)>1 or p['무리']=='연' and p not in todo:continue
                want=min(left,R.uniform(.26,.56)) if left>.75 else left if left<.42 else R.choice([left,left/2])
                if len(todo)>1 and p in todo:want=min(want,left/len(todo)-.02)
                ok=seg(p,R,x,left if len(todo)<2 or p not in todo else max(p['크기'][0],left/len(todo)),D,z,clear,want)
                if ok and ok['가로'][1]>end+.012:ok=None          # 선반 밖으로 나가면 버림
                if ok:break
            if not ok:
                if last is not None and left>.12:
                    ok=seg(last,R,x,left,D,z,clear,left);p=last
                if not ok:break
            if ok['가로'][1]>end+.012:break
            out.append(ok);cnt[p['번호']]=cnt.get(p['번호'],0)+1
            if p in todo:todo.remove(p)
            last=p;x=ok['가로'][1]+R.uniform(.02,.045)
        # 남은 틈은 무리 사이에 고르게 나눔
        E=[e for e in out if e['가로'][0]>=a0-1e-6 and e['가로'][1]<=b0+1e-6]
        if E:
            free=end-E[-1]['가로'][1]
            if free>.01:
                for i,e in enumerate(E):sh=free*(i+R.uniform(.3,.7))/len(E);e['가로']=[r2(e['가로'][0]+sh),r2(e['가로'][1]+sh)]
    return out,todo
import math
def 물건폭(e,p):
    a,c=p['크기'][0],p['크기'][1];w=(e['가로'][1]-e['가로'][0])/max(1,e['한줄'])
    if p['무리'] in CLOTH:return w if '개켜' in e['방식'] or e['받침']!='봉' else min(.075,w)
    if p['무리']=='신':r=math.radians(90 if '옆모습' in e['방식'] else abs(e['돌림'])%180);a=a*abs(math.cos(r))+c*abs(math.sin(r))
    return min(a,w)
def 재기(b):
    """칸마다 상품 폭 합 ÷ 칸 폭(겹친 데 한 번, 연출 뺌). a18과 맞춘 방법"""
    P={p['번호']:p for p in b['상품']};o=[]
    for c in b.get('칸',[]):
        x0,x1=c['가로'];I=[]
        for e in b['진열']:
            p=P.get(e['것'])
            hang=p and e['받침'] in('봉','긴 고리판','긴 쇠 막대와 고리')
            if not p or not (c['바닥']-.03<=e['바닥']<=c['위']-.02 or hang and c['바닥']<e['위']<=c['위']+.02) or min(x1,e['가로'][1])-max(x0,e['가로'][0])<=.02:continue
            n=e['한줄'];w=(e['가로'][1]-e['가로'][0])/n;f=물건폭(e,p)
            for i in range(n):m=e['가로'][0]+(i+.5)*w;I.append((max(x0,m-f/2),min(x1,m+f/2)))
        I.sort();s=0;q=x0
        for u,v in I:
            if v>q:s+=v-max(u,q);q=v
        o.append(s/(x1-x0))
    return o
def cover(E,Ln):return sum(e['가로'][1]-e['가로'][0] for e in E)/Ln
def pitch(R,n,a,z,mn=.17):
    for _ in range(60):
        v=[R.uniform(.72,1.32) for _ in range(n)];s=sum(v);o=[a];t=0
        for q in v:t+=q;o.append(r2(a+(z-a)*t/s))
        if min(o[i+1]-o[i] for i in range(n))>=mn:return o
    return None
def shelves(b,R):
    up={e['것'] for e in b.get('진열',[]) if b.get('위쪽') and e['바닥']>=b['높이']-.001};P=[p for p in b['상품'] if not(p['번호'] in up and p['크기'][2]>b['높이']*.45)];PR=b['연출'];Ln,D=b['길이'],b['깊이'];a,z=b['상판'],b['천장'];H=z-a;hs=sorted(min(p['크기'][2],.06) if p['무리'] in CLOTH else p['크기'][2] for p in P);med=hs[len(hs)//2];mx=hs[-1]
    base=H/max(.26,min(.62,med+.17));n=max(2,min(6,int(round(base+R.uniform(-.5,.5)))));n=max(4,n) if H>1.7 and mx<.47 and med<.36 else n
    if H<1.2:n=max(2,min(3,int(H/max(.27,med+.10))))
    o=pitch(R,n,a,z)
    if not o or max(o[i+1]-o[i] for i in range(n))<mx+.06:                       # 키 큰 상품이 있으면 한 단을 높게
        q=mx+.06+R.uniform(.0,.08);n=max(2,n)
        if H-q<.2*(n-1):n=max(2,int((H-q)/.24)+1)
        i=R.randrange(n);lo=pitch(R,n-1,0,H-q) if n>1 else [0,0]
        if not lo:return None
        hh=[lo[j+1]-lo[j] for j in range(n-1)];hh.insert(i,q);o=[a]
        for v in hh:o.append(r2(o[-1]+v))
    if max(o[i+1]-o[i] for i in range(n))<mx+.05:return None
    cnt={};out=[];cells=[];cov=[];todo=P+PR;div_at=R.randrange(n) if R.random()<.45 else -1
    rows=list(range(n));tall=sorted(rows,key=lambda i:-(o[i+1]-o[i]));need={i:[] for i in rows}
    for p in sorted(P,key=lambda p:-(p['크기'][2] if p['무리'] not in CLOTH else .06)):
        fit=[i for i in rows if o[i+1]-o[i]-.04>=(p['크기'][2] if p['무리'] not in CLOTH else .12)]
        if not fit:return None
        k=min(fit,key=lambda i:len(need[i])+R.random()*.9);need[k].append(p)
    for p in PR:
        fit=[i for i in rows if o[i+1]-o[i]-.04>=p['크기'][2]]
        if not fit:return None
        need[R.choice(fit)].append(p)
    for i in rows:
        clear=o[i+1]-o[i]-.03;dv=r2(R.uniform(.38,.62)*Ln) if i==div_at and Ln>.85 else None;best=None
        for _ in range(8):
            c2=dict(cnt);E,left=row(P,R,Ln,D,o[i],clear,need[i],c2,dv);v=cover(E,Ln)
            if left:continue
            if best is None or v>best[0]:best=(v,E,c2)
            if v>=.80:break
        if not best or best[0]<.70:return None
        cnt=best[2];out+=best[1];cov.append(best[0]);cells+=[(o[i],o[i+1],0,dv),(o[i],o[i+1],dv,Ln)] if dv else [(o[i],o[i+1],0,Ln)]
    return out,cells,cov
def hanger(b,R,꾸=False):
    """벽행거: 봉 폭 전체에 촘촘히, 위 선반과 아래 선반도 폭 전체"""
    P=b['상품'];C=[p for p in P if p['무리']=='옷'];A=[p for p in P if p['무리']!='옷'];Ln,D,Hh=b['길이'],b['깊이'],b['높이'];out=[];cells=[];cov=[];cnt={};쉼=[]
    if not C:return shelves(b,R) if not 꾸 else 꾸민선반(b,R,False)
    lng=[p for p in C if p['크기'][2]>=.95];sh=[p for p in C if p['크기'][2]<.95];top=Hh>=1.9
    bar=(r2(R.uniform(1.88,2.0)) if Hh>2.25 else r2(R.uniform(1.66,1.74))) if top else r2(Hh-.05)
    F_=[p for p in C if p.get('정면')];front=R.choice(F_) if F_ and Ln>=1.1 and len(C)>1 and R.random()<.55 else None
    if any(p['크기'][2]>bar-.08 for p in C):return None
    x0,x1=.02,Ln-.02;low=9
    def hangs(L,x0,x1,bar,mn=2):
        nonlocal low
        R.shuffle(L);w=x1-x0;k=len(L);g=[R.uniform(.8,1.25) for _ in L];s=sum(g);x=x0;E=[];br=-1
        if 꾸 and w>.5:                                                  # 봉에도 숨 쉬는 틈 하나(옷 무리 사이, 하나뿐이면 끝)
            gp=min(.24,w*R.uniform(.12,.2));w-=gp;br=R.randrange(1,k) if k>1 else R.choice([0,-1]);쉼.append(r2(gp))
        for i_,(p,q) in enumerate(zip(L,g)):
            if i_==br:x+=gp
            pw=w*q/s-.02;pt=R.uniform(.058,.076);n=int((pw-.05)/pt)+1
            if n<mn or pw<.12:return None
            wd=.05+(n-1)*pt;lw=p['크기'][2]
            if bar-lw<.04:return None
            E.append({'것':p['번호'],'방식':R.choice([f'옆으로 {N(n)} 촘촘히 걸기',f'옆으로 {N(n)} 고르게 걸기',f'옆으로 {N(n)}, 색 차례로 걸기']),'받침':'봉','받침크기':[r2(w),.03,0],'가로':[r2(x),r2(x+wd)],'안쪽':[.08,r2(D-.06)],'바닥':r2(bar-lw),'위':r2(bar),'한줄':n,'줄':1,'층':1,'개수':n,'돌림':0,'방향':'봉과 직각, 어깨 옆선이 손님 쪽'});cnt[p['번호']]=1;low=min(low,bar-lw);x+=pw+.02
        return E
    side=0
    if front:
        fw=.46;s=R.choice([0,1]);fx=.02 if s==0 else Ln-fw-.02;zt=bar;out.append({'것':front['번호'],'방식':'짧은 걸이에 정면 셋 앞뒤로','받침':'벽에서 앞으로 나온 짧은 걸이','받침크기':[.05,.34,0],'가로':[r2(fx),r2(fx+fw)],'안쪽':[.10,r2(D-.08)],'바닥':r2(zt-front['크기'][2]),'위':r2(zt),'한줄':1,'줄':3,'층':1,'개수':3,'돌림':0,'방향':'앞자락이 손님 쪽'});low=min(low,zt-front['크기'][2]);cnt[front['번호']]=1
        if s==0:x0=fx+fw+.03
        else:x1=fx-.03
        C=[p for p in C if p is not front]
        lng=[p for p in C if p['크기'][2]>=.95];sh=[p for p in C if p['크기'][2]<.95]
    dbl=[p for p in sh if p['크기'][2]<.80]
    if len(dbl)>=2 and Hh>2.25 and not (front and x1-x0<.6 and lng):           # 짧은 옷 두 층 봉
        rest=[p for p in C if p not in dbl[:2]];w=(x1-x0)*(R.uniform(.42,.56) if rest else 1);lft=R.random()<.5;u=(x0,x0+w) if lft or not rest else (x1-w,x1);v=(u[1]+.02,x1) if lft else (x0,u[0]-.02);bt=2.02;E=hangs([dbl[0]],*u,bt);E2=hangs([dbl[1]],*u,1.10)
        if not E or not E2:return None
        out+=E+E2
        if rest:
            E=hangs(rest,*v,bar)
            if not E:return None
            out+=E
    else:
        E=hangs(C,x0,x1,bar)
        if not E:return None
        out+=E
    cov.append(cover([e for e in out if e['위']>1.2 or not top],Ln))
    al=A[:];R.shuffle(al)
    FL=[p for p in P if p['무리']=='옷' and p['크기'][2]<1.1] or [p for p in P if p['무리']=='옷']
    zt=max(e['위'] for e in out);up=r2(zt+R.uniform(.07,.10));pr=b['연출'][:]
    # 위 선반
    rowsz=[]
    if top and Hh-up>.20:rowsz.append((up,r2(Hh+(.10 if Hh>2.25 else .16))))
    if not top:rowsz.append((r2(Hh+.02),r2(Hh+.40)))                    # 낮은 벽행거는 윗면을 선반으로 씀
    if low>.36:rowsz.append((.10,r2(low-.02)))
    if not rowsz and (al or pr):return None
    fits=lambda p,t:(p['크기'][2]<=t[1]-t[0]-.05)
    need=[[] for _ in rowsz]
    for p in al+pr:
        k=[i for i,t in enumerate(rowsz) if fits(p,t)]
        if not k:return None
        need[min(k,key=lambda i:len(need[i])+R.random()*.8)].append(p)
    for t,nd in zip(rowsz,need):
        best=None
        for _ in range(10):
            c2=dict(cnt);Q=(al or [])+FL[:2]
            if 꾸:E=단꾸미기(Q,R,Ln,D-.06,t[0],t[1]-t[0]-.03,nd,c2,False);left=not E;E=E or []
            else:E,left=row(Q,R,Ln,D-.06,t[0],t[1]-t[0]-.03,nd,c2)
            v=cover(E,Ln)
            if left:continue
            if best is None or v>best[0]:best=(v,E,c2)
            if v>.8:break
        if not best or best[0]<(.38 if 꾸 else .70):return None
        out+=best[1];cnt=best[2];cov.append(best[0]);cells.append((t[0],t[1],0,Ln))
    if cov[0]<(.55 if 꾸 else .80):return None
    if 꾸:
        h=next((e for e in out if e['방식'].startswith('짧은 걸이에 정면')),None) or max((e for e in out if e['받침']=='봉'),key=lambda e:(e['위'],R.random()))
        h['대표']=True;h['옆여백']=[0,max(쉼 or [.03])]
        if h['받침']=='봉':h['방식']+=', 맨 앞 한 벌만 어깨를 조금 돌려 앞자락이 보이게'
    return out,cells,cov
METAL=['#C9A24B','#B9BFC4','#D9A98C','#2E2A28','#8A5A34'];LEATH=['#2E2A28','#4E3325','#8A5A34','#7A3B4B','#2B3F57','#6B7355','#EAD9B5','#8A8F93','#F1EEE6','#D8B7A0','#5F7A8C','#A65C49']
def shades(p,k,R):
    """같은 상품 색 갈래: 원래 색을 첫째로, 매장에 있을 법한 차분한 다른 색(보석·시계는 금속 빛)"""
    base=p['색'][0] if p['색'] else '#EAD9B5';Q=[c for c in (METAL if p['무리'] in('반','목','귀','핀','팔','시','탁') else LEATH) if sum(abs(x-y) for x,y in zip(G.rgb(c),G.rgb(base)))>70];R.shuffle(Q);return [base]+Q[:k-1]
def 벽장꽉(B,seed,pick=None,tries=260,온층=True):
    pick=pick or (lambda b:b['종류']=='벽장' and b['틀'] in('앞','봉'));done=[];bad=[];AV=[]
    for b in B:
        if not pick(b):continue
        R=random.Random(seed+'꽉'+b['번호']);fn=hanger if b['틀']=='봉' else shelves;keep=[e for e in b.get('진열',[]) if b['틀']=='앞' and b.get('위쪽') and e['바닥']>=b['높이']-.001];same=[r for q,r in done if q['매장']==b['매장']];best=None;good=0;x=b
        for t in range(tries*8):
            got=fn(x,R)
            if not got:continue
            good+=1;E,cells,cov=got;E=E+[dict(e) for e in keep];a,o=G.ras(b,E);v1=max([G.sm(a,r[0]) for r in same] or [0]);v2=max([G.sm(o,r[1]) for r in same] or [0]);cc=재기(dict(b,진열=E,칸=[dict(바닥=t_[0],위=t_[1],가로=[t_[2],t_[3]]) for t_ in cells])) if b['틀']=='앞' else [1];sc=max(v1,v2*.95)+3*max(0,.76-sum(cc)/len(cc))+.3*sum(v<.45 for v in cc)
            if best is None or sc<best[0]:best=(sc,E,cells,cov,a,o,v1,v2)
            if sc<.34 or good>=tries and (max(best[6],best[7])<.78 or good>=tries*6):break
        if not best:bad.append((b['번호'],b['가구'],[(p['이름'],p['꼴'],p['크기'][2]) for p in b['상품']]));continue
        _,E,cells,cov,a,o,v1,v2=best;P={p['번호']:p for p in b['상품']};seen={}
        E.sort(key=lambda e:(-e['바닥'],e['가로'][0]))
        for e in E:
            p=P.get(e['것'])
            if p is None:continue
            k=seen.get(e['것'],0);seen[e['것']]=k+1
            if k or e['받침']=='봉' or e['개수']>5:
                c=shades(p,min(5,2+k if e['개수']>2 else 1+min(k,1)),random.Random(seed+e['것']));e['색갈래']=c[k%len(c):]+c[:k%len(c)]
        b['진열']=E;b['가장닮음'],b['자리만닮음']=r2(v1),r2(v2);b.pop('일부러비운칸',None);b['칸채움']=[round(v*100) for v in cov];AV+=b['칸채움']
        if cells and b['틀']=='앞':b['칸']=[dict(바닥=r2(t[0]),위=r2(t[1]),가로=[r2(t[2]),r2(t[3])]) for t in sorted(cells)]
        done.append((b,(a,o)))
    if bad:print('벽장 못 채움',len(bad),*bad,sep='\n ');raise SystemExit(1)
    for b in B:
        for e in b.get('진열',[]) if 온층 or pick(b) else []:
            for x,y in(('투명 단','크림 가죽 단'),('작은 유리 상자','흰 돌 상자 단'),('투명','흰 돌')):e['받침']=e['받침'].replace(x,y)
    if AV:print('벽장',len(done),'단 폭 채움 평균',round(sum(AV)/len(AV)),'가장 적은 단',min(AV))
def 책장꽉(B,seed,cut=lambda b:b['틀']=='몸통' and '책장' in b.get('갈래','')):
    """가구로 놓인 책장(몸통 + 안 칸): 칸마다 폭 전체로 꽉"""
    L=[b for b in B if cut(b)];X=[]
    for b in L:x=dict(b,종류='벽장',틀='앞',상품=[p for p in b['상품'] if p['무리']!='가구몸'],상판=.12,천장=2.04,위쪽=False,진열=[]);X.append(x)
    벽장꽉(X,seed+'책장',lambda b:True)
    for b,x in zip(L,X):
        E=x['진열'];C=[dict(이름=f'{i}째 선반 자리',여닫이='열린 칸',가로=c['가로'],안쪽=[.02,.37],바닥=c['바닥'],위=c['위']) for i,c in enumerate(x['칸'],1)]
        for e in E:e['면']='안';e['자리']=next(c['이름'] for c in reversed(C) if c['바닥']<=e['바닥']+.01 and c['가로'][0]<=e['가로'][0]+.01)
        S=[s for s in b.get('문상태',[]) if '비운' not in s] or ['열린 칸 그대로'];b['진열']=E;b['칸채움']=x['칸채움'];b['가장닮음'],b['자리만닮음']=x['가장닮음'],x['자리만닮음'];b.setdefault('_칸들',[]).append((E,C,S));b.setdefault('_문',[]).append((E,S))
# ───── 예쁘게 꾸미는 방식(광수 12/23 12:04 "다 꽉이라기보단 배치도 이쁘게"). 채움 숫자는 맞추지 않음 ─────
SCHEME=[('아이보리 바탕에 먹색, 황동 한 점',['#F1EEE6','#2E2A28','#C9A24B']),('모래빛 바탕에 밤색, 올리브 한 점',['#EAD9B5','#5B3A29','#6B7355']),('흰 바탕에 짙은 남색, 낙타색 한 점',['#F6F4EF','#2B3F57','#B98A5A']),('연회색 바탕에 숯색, 벽돌색 한 점',['#DAD9D5','#3A3B3F','#A65C49']),('크림 바탕에 와인색, 장미 금빛 한 점',['#EFE5CF','#7A3B4B','#D9A98C']),('안개 푸른빛 바탕에 은색, 남색 한 점',['#C9D3D9','#B9BFC4','#2B3F57']),('참나무빛 바탕에 크림, 숲 초록 한 점',['#C9A679','#EFE5CF','#4F6B57']),('분홍 베이지 바탕에 밤색, 흰 한 점',['#E3C9BC','#6A4636','#F6F4EF']),('돌 회색 바탕에 흰색, 겨자 한 점',['#B7B4AC','#F3F2EE','#D0A03A']),('흰 바탕에 은색, 쑥색 한 점',['#F3F2EE','#AEB4B9','#8FA092'])]
dist=lambda a,b:sum(abs(x-y) for x,y in zip(G.rgb(a),G.rgb(b)))
def 색조합(b,used):
    C=[c for p in b['상품'] for c in p['색'][:1]];s=lambda k:sum(min(dist(c,h) for h in SCHEME[k][1]) for c in C)/max(1,len(C))+used.get(k,0)*70
    k=min(range(len(SCHEME)),key=s);used[k]=used.get(k,0)+1;return SCHEME[k]
ALONE=('시','반','팔','목','귀','핀','안','연')
def 대표고르기(b,R):
    L=[p for p in b['상품'] if p['무리'] not in CLOTH and p['무리'] not in('귀','핀','막')] or b['상품']
    w=lambda p:(1.5 if p['도면품목'] else 1)*(min(p['크기'][0],.45)*min(p['크기'][2],.45))**.5+R.random()*.12
    return max(L,key=w)
def 대표놓기(p,R,x0,D,z,clear):
    a,c,h=p['크기'];f=p['무리'] in CLOTH;shoe=p['무리']=='신';hang=p['무리']=='걸이'
    if f:a,c,h=.27,.32,.22
    pile=p['무리'] in('천','갠','갠천') and h<.09
    if pile:h=h*4
    w=a*2.08 if shoe else a
    B_=[(n,k) for n,k in(('낮은 참나무 단',.06),('흰 돌 단',.05),('크림 가죽 단',.08),('짙은 나무 단',.04)) if h+k<=clear-.03]
    if c>D-.05 or h>clear-.02:return None
    bn,bh=R.choice(B_) if B_ and not hang else (('긴 고리판',0) if hang else ('선반에 바로',0));bw=min(w+.08,w*1.3) if bh else w;y0=max(.02,min(D-c-.03,.05));zb=z+bh if not hang else z+clear-h-.01
    return {'것':p['번호'],'방식':'대표: '+('한 켤레 앞코를 조금 벌려' if shoe else '네 겹 한 더미' if f or pile else '하나만 조명 아래'),'받침':bn,'받침크기':[r2(bw),r2(c),bh],'가로':[r2(x0),r2(x0+w)],'안쪽':[r2(y0),r2(y0+c)],'바닥':r2(zb),'위':r2(zb+h),'한줄':2 if shoe else 1,'줄':1,'층':4 if f or pile else 1,'개수':2 if shoe else 4 if f or pile else 1,'돌림':R.choice([-12,0,12]) if a<.4 and not hang else 0,'대표':True},w
def 단꾸미기(P,R,Ln,D,z,clear,must,cnt,air,hero=None):
    """선반 한 단: 무리 몇 개를 키 큰 것·낮은 것 번갈아, 틈은 일부러 고르지 않게. hero가 있으면 그 옆을 크게 비움"""
    todo=must[:];it=[];u=0;lo,hi=(.50,.66) if air else (.60,.78);goal=R.uniform(lo,hi)*Ln
    if hero:
        q=대표놓기(hero,R,0,D,z,clear)
        if not q or q[1]>Ln*.7:return None
        it.append(q+(1,));u=q[1];goal=max(u,goal*(.86 if air else .92))
    R.shuffle(todo);last=None
    for _ in range(14):
        room=goal-u if not todo else min(Ln*.93,goal+.3)-u
        if not todo and (room<.09 or len(it)>=(2+Ln*1.6 if air else 3+Ln*2.2)):break
        c=todo[:1] or sorted([p for p in P if p is not hero and p['번호'] not in {e[0]['것'] for e in it}],key=lambda p:cnt.get(p['번호'],0)+R.random()*1.2-(.8 if last and abs(p['크기'][2]-last['크기'][2])>.07 else 0))
        ok=None
        for p in c:
            if p['무리']=='연' and p not in todo:continue
            ok=seg(p,R,0,room,D,z,clear,min(room,R.choice([.16,.24,.34,.46])*(1 if air else 1.25)))
            if ok:break
        if not ok:
            if todo:return None
            break
        w=ok['가로'][1];it.append((ok,w,0));u+=w;cnt[p['번호']]=cnt.get(p['번호'],0)+1;last=p
        if todo:todo.remove(p)
    if todo or not it:return None
    if not any(P_['번호']==e[0]['것'] for P_ in P for e in it):return None          # 연출만 있는 단은 안 됨
    for _ in range(12):
        R.shuffle(it);hs=[e[0]['위']-e[0]['바닥'] for e in it]
        if len(it)<3 or any(abs(hs[i]-hs[i+1])>.05 for i in range(len(hs)-1)):break
    n=len(it);free=Ln-.03-u
    if free<.02*(n+1):return None
    g=[R.uniform(.35,1) if 0<i<n else R.uniform(.3,.8) for i in range(n+1)]
    if n>1:
        i=R.randrange(1,n);g[i]*=R.uniform(1.8,2.6)                                              # 숨 쉬는 자리 하나
    for i,e in enumerate(it):
        if e[2]:s=2.6 if air else 2.0;k=R.choice([0,1]);g[i+k]=max(g[i+k],1)*s;g[i+1-k]=max(g[i+1-k],.6)
    k=free-.02*(n+1);s=sum(g);x=.015;out=[]
    for i,(e,w,_) in enumerate(it):
        x+=.02+k*g[i]/s;e['가로']=[r2(x),r2(x+w)];x+=w;out.append(e)
        if e.get('대표'):e['옆여백']=[r2(.02+k*g[i]/s),r2(.02+k*g[i+1]/s)]
    if hero and max(next(e for e in out if e.get('대표'))['옆여백'])<(.18 if air else .12)*min(1,Ln/.9):return None
    return out
def 꾸민선반(b,R,air):
    P=b['상품'][:];up={e['것'] for e in b.get('진열',[]) if b.get('위쪽') and e['바닥']>=b['높이']-.001};P=[p for p in P if not(p['번호'] in up and p['크기'][2]>b['높이']*.45)]
    PR=[p for p in b['연출'] if p['번호'] not in up];Ln,D,a,z=b['길이'],b['깊이'],b['상판'],b['천장'];H=z-a;he=b['_대표'] if b['_대표'] in P else P[0]
    hh=lambda p:.24 if p['무리'] in CLOTH else p['크기'][2]
    hs=sorted(map(hh,P));med=hs[len(hs)//2];mx=hs[-1];n=max(2,min(5,round(H/max(.29,min(.62,med+(.22 if air else .17)))+R.uniform(-.4,.4)))) if H>.75 else max(1,round(H/.38))
    o=pitch(R,n,a,z,.22) if n>1 else [a,z]
    if not o or max(o[i+1]-o[i] for i in range(n))<mx+.07:
        q=mx+.07+R.uniform(0,.08)
        if H-q<.22*(n-1):n=max(1,int((H-q)/.27)+1)
        if n<2:
            if H<mx+.05:return None
            o=[a,z]
        else:
            i=R.randrange(n);l=pitch(R,n-1,0,H-q,.2)
            if not l:return None
            v=[l[j+1]-l[j] for j in range(n-1)];v.insert(i,q);o=[a]
            for y in v:o.append(r2(o[-1]+y))
    fit=lambda p,i:o[i+1]-o[i]-.05>=hh(p)
    eye=[i for i in range(n) if fit(he,i)]
    if not eye:return None
    k=min(eye,key=lambda i:abs(o[i]+hh(he)/2-1.38)+R.random()*.15);need={i:[] for i in range(n)}
    for p in sorted([p for p in P if p is not he],key=lambda p:-hh(p)*p['크기'][0]):
        F_=[i for i in range(n) if fit(p,i)]
        if not F_:return None
        big=p['크기'][0]*hh(p)>.07;q=min(F_,key=lambda i:sum(x['크기'][0] for x in need[i])*2.2/Ln+(he['크기'][0]*2/Ln if i==k else 0)+(o[i]*.35 if big else abs(o[i]-1.2)*.25)+R.random()*.5);need[q].append(p)
    for p in PR:
        F_=[i for i in range(n) if fit(p,i)]
        if not F_:return None
        need[R.choice(F_)].append(p)
    cnt={};out=[];cov=[]
    for i in range(n):
        for _ in range(6):
            c2=dict(cnt);E=단꾸미기(P,R,Ln,D,o[i],o[i+1]-o[i]-.03,need[i],c2,air,he if i==k else None)
            if E:break
        else:return None
        cnt=c2;out+=E;cov.append(cover(E,Ln))
    if min(cov)<(.34 if air else .38):return None
    return out,[(o[i],o[i+1],0,Ln) for i in range(n)],cov
def 벽장꾸밈(B,seed,pick=None,air=False,tries=160):
    """air=True 명품(여백 살림), False 생활 물건(넉넉하게)"""
    pick=pick or (lambda b:b['종류']=='벽장' and b['틀'] in('앞','봉'));done=[];bad=[];US={}
    for b in B:
        if not pick(b):continue
        R=random.Random(seed+'꾸밈'+b['번호']);keep=[e for e in b.get('진열',[]) if b.get('위쪽') and e['바닥']>=b['높이']-.001];same=[r for q,r in done if q['매장']==b['매장']];best=None;good=0;nm,C=색조합(b,US.setdefault(b['매장'],{}))
        for t in range(tries*12):
            if t%40==0:b['_대표']=대표고르기(b,R)
            got=꾸민선반(b,R,air) if b['틀']=='앞' else hanger(b,R,True)
            if not got:continue
            good+=1;E,cells,cov=got;E=E+[dict(e) for e in keep];a,o=G.ras(b,E);v1=max([G.sm(a,r[0]) for r in same] or [0]);v2=max([G.sm(o,r[1]) for r in same] or [0]);sc=max(v1,v2*.95)
            if best is None or sc<best[0]:best=(sc,E,cells,cov,a,o,v1,v2,b['_대표'])
            if sc<.30 or good>=tries:break
        if not best:bad.append((b['번호'],b['길이'],b['상판'],b['천장'],[(p['이름'],p['꼴'],p['크기']) for p in b['상품']]));b.pop('_대표',None);continue
        _,E,cells,cov,a,o,v1,v2,he=best;b.pop('_대표');he=next(p for p in b['상품'] if p['번호']==next(e['것'] for e in E if e.get('대표')));P={p['번호']:p for p in b['상품']};seen={};E.sort(key=lambda e:(-e['바닥'],e['가로'][0]))
        for e in E:
            p=P.get(e['것']);k=seen.get(e['것'],0);seen[e['것']]=k+1
            if p is None or e.get('대표') or not p['색']:continue
            if k or e['개수']>=4:                                                     # 되풀이하는 것은 이 매대 색 조합 안에서만 갈래
                Q=[c for c in C if dist(c,p['색'][0])>70] if p['무리'] not in('시','반','팔','목') else [c for c in METAL if dist(c,p['색'][0])>70][:2];c=[p['색'][0]]+Q[:2 if e['개수']>=4 else 1];e['색갈래']=c[k%len(c):]+c[:k%len(c)]
        h=next(e for e in E if e.get('대표'));b['진열']=E;b['가장닮음'],b['자리만닮음']=r2(v1),r2(v2);b.pop('일부러비운칸',None);b.pop('칸채움',None)
        b['꾸밈']=dict(색조합=nm,색=C,대표=he['번호'],대표이름=he['이름'],대표자리=h['가로'],대표바닥=h['바닥'],옆여백=h['옆여백'],단채움=[round(v*100) for v in cov])
        if b['틀']=='앞':b['칸']=[dict(바닥=r2(t[0]),위=r2(t[1]),가로=[r2(t[2]),r2(t[3])]) for t in sorted(cells)]
        done.append((b,(a,o)))
        for e in E:
            for x,y in(('투명 단','크림 가죽 단'),('작은 유리 상자','흰 돌 상자 단'),('투명','흰 돌')):e['받침']=e['받침'].replace(x,y)
    if bad:print('벽장 못 꾸밈',len(bad),*bad,sep='\n ');raise SystemExit(1)
    v=[x for b,_ in done for x in b['꾸밈']['단채움']]
    if v:print('꾸민 벽장',len(done),'단 폭 평균',round(sum(v)/len(v)),'가장 적은 단',min(v))
def 걸기(G_,seed,pick=None,꾸밈=False):
    old=G_.layout
    def f(B,s):
        old(B,s)
        if 꾸밈:벽장꾸밈(B,seed,pick);return
        벽장꽉(B,seed,pick);책장꽉(B,seed) if any(b['틀']=='몸통' for b in B) else 0
    G_.layout=f
def 글고침(H,extra=''):
    J=json.load(open(H+'/매대표.json'));t=open(H+'/매대표.md').read();꾸=any('꾸밈' in b for b in J['매대'])
    if 꾸:t=t.replace('2. 명품답게 여백을 둠. 빈틈과 `일부러 비운 칸`은 그대로 비우고 다른 상품으로 채우지 않음.',f'2. **{extra}벽장은 줄 세우지 않고 꾸며 놓음.** 매대마다 적힌 `꾸밈`대로: 색 조합 하나, 대표 상품 하나와 그 옆 여백, 키 큰 것과 낮은 것 섞기, 틈은 일부러 고르지 않게. 적힌 자리와 틈을 그대로 두고 남는 자리를 채우지 않음. 대표에는 선반 등 하나를 더 밝게 비춤. `색`이 여러 개 적힌 줄은 하나씩 번갈아 섞지 말고 같은 색끼리 모아 왼쪽부터 적힌 차례로 놓음.')
    t=t.replace('2. 명품답게 여백을 둠. 빈틈과 `일부러 비운 칸`은 그대로 비우고 다른 상품으로 채우지 않음.',f'2. **{extra}벽장은 백화점처럼 꽉 채움.** 선반은 벽장 폭 전체로 이어진 긴 판이고(작은 받침판을 띄엄띄엄 두지 않음) 단마다 폭 70% 이상이 상품임. 섬과 평대의 여백은 표대로.')
    t=t.replace('벽장은 안쪽 선반과 세로 칸막이 자리만 매대마다 다름.','벽장은 선반 높이·세로 칸막이·봉 높이·놓은 차례가 매대마다 다름.')
    for b in J['매대']:
        if '칸채움' not in b and '꾸밈' not in b:continue
        i=t.index(f"### {b['번호']} ");e=min(x for x in(t.find('\n### ',i+5),t.find('\n## ',i+5),len(t)) if x>0);s=sorted({c['바닥'] for c in b.get('칸',[])});q=t[i:e].rstrip('\n');cl={}
        L=q.split('\n');k=[n for n,l in enumerate(L) if re.match(r'- (\[.\] )?\d+\.\d\d~',l)]
        for n,g in zip(k,b['진열']):
            if g.get('색갈래'):L[n]+=' | 색 '+' '.join(g['색갈래'])
        if '꾸밈' in b:
            c=b['꾸밈'];x='왼쪽' if c['옆여백'][0]>c['옆여백'][1] else '오른쪽';L.insert(1,f"- 꾸밈: 색 {c['색조합']}({' '.join(c['색'])}). 대표 {c['대표']} {c['대표이름']}, 바닥에서 {c['대표바닥']} m, "+(f"{x}을 {max(c['옆여백'])} m 비움" if b['틀']=='앞' else f"봉에 {max(c['옆여백'])} m 틈 하나"))
        if '칸채움' in b:L.append(f"- 폭 채움: 단마다 {min(b['칸채움'])}~{max(b['칸채움'])}%"+(' (첫째는 봉)' if b['틀']=='봉' else ''))
        t=t[:i]+'\n'.join(L)+'\n'+t[e:]
    open(H+'/매대표.md','w').write(t)
