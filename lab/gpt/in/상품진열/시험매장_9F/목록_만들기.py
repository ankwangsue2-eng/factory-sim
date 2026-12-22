#!/usr/bin/env python3
"""HUMMIO(9층 소형 가전) 시험 매장 상품 60종 → 상품60.json · 상품60.md.  갈래: 대표 4(그림 2x2) · 일반 16(그림 9 + 입체 7) · 작은 40(그림 16 + 입체 24)"""
import json,os
H=os.path.dirname(os.path.abspath(__file__))
# 진열대 = (도면 objs 번호, 이름, 놓는 법)
F={'K1':(52,'벽 진열장 — 커피 1'),'K2':(53,'벽 진열장 — 커피 2'),'K3':(54,'벽 진열장 — 분쇄기'),'K4':(55,'벽 진열장 — 칫솔'),'K5':(56,'벽 진열장 — 드라이어'),'K6':(57,'벽 진열장 — 다리미'),'K7':(58,'벽 진열장 — 충전대'),'V1':(59,'벽 진열장 — 청소기 1'),'V2':(60,'벽 진열장 — 청소기 2'),'H1':(61,'벽 진열장 — 보관대'),'R1':(62,'벽 진열장 — 로봇청소기 1'),'R2':(63,'벽 진열장 — 로봇청소기 2'),'V3':(72,'벽 진열장 — 청소기 3'),'R3':(64,'벽 진열장 — 로봇청소기 3'),'P1':(73,'벽 진열장 — 필터'),'P2':(74,'벽 진열장 — 부품'),'T1':(67,'평대 — 커피 기기'),'T2':(68,'평대 — 욕실 기기'),'T3':(69,'평대 — 청소기 밀어 보기'),'T4':(70,'평대 — 생활 소품'),'W1':(71,'앞 유리 진열 북'),'W2':(66,'앞 유리 진열 남')}
# 진열대|단|이름|색|개수|폭,높이,깊이 m|갈래|그림 또는 입체|재질|모양(입체로 만들 때 부품, 영어)
RAW='''K1|3|에스프레소 기계|스테인리스·검정|1|.32,.38,.36|대표|D1-1|스테인리스|boxy body, drip tray grille, group head, portafilter with black handle, steam wand, cup rail on top
K1|2|모카 포트|알루미늄|2|.26,.22,.12|일반|N1-1|알루미늄|eight-sided pot 0.20 h and a smaller 0.16 h one, black handle and knob
K1|2|거품 우유기|무광 검정|1|.13,.20,.14|일반|입체|검정 플라스틱|cylinder jug with steel lid, loop handle, round base ring
K1|1|프렌치 프레스|유리·구리|2|.28,.24,.13|일반|입체|유리·구리|glass cylinder with copper frame of 4 strips, plunger rod and ball, coffee-colored inner cylinder
K1|1|커피 저울|검정·유리|1|.16,.03,.18|작은|입체|검정 플라스틱|flat rounded slab, glass top plate, small steel cup standing on it
K2|3|전자동 커피 기계|크림 흰색|1|.28,.40,.42|대표|D1-2|크림 새틴|tall rounded body, black glass front, twin spout, clear bean hopper on top
K2|2|물 내림 커피 기계|크림·호두|1|.24,.35,.22|일반|N1-2|크림 새틴|C-shaped body, glass carafe with walnut handle
K2|2|사이펀|유리·놋쇠|1|.16,.38,.14|일반|N1-3|유리·놋쇠|two glass globes on brass stand, small burner
K2|1|에스프레소 잔 세트|벽돌색|4|.24,.15,.16|작은|S1-1|도기|four cups with saucers in two short stacks
K3|3|믹서기|남색·유리|1|.19,.42,.20|일반|N1-5|유리·플라스틱|tapered ribbed glass jar on navy base with one steel knob
K3|3|전동 분쇄기|검정·투명|1|.14,.36,.18|일반|입체|검정 플라스틱|slim tower, clear conical bean hopper, steel ring dial, ground-coffee bin
K3|2|푸드 프로세서|흰색·투명|1|.24,.40,.24|대표|D1-4|플라스틱·유리|clear round bowl with steel blade and feed tube on white base
K3|1|손 분쇄기|호두·놋쇠|1|.15,.24,.15|일반|N1-4|호두·놋쇠|wood box with small drawer, brass dome and long crank
T1|0|오븐 토스터|크림·크롬|1|.42,.26,.32|대표|D1-3|크림 새틴|rounded box, big glass door with bar handle, wire rack, two chrome knobs
T1|0|토스터|버터색|1|.32,.20,.18|일반|N1-6|크림 새틴|pill-shaped body, two slots with toast, chrome lever and base band
T1|0|전기 주전자|무광 검정·나무|1|.28,.24,.16|일반|N1-7|검정 플라스틱|low kettle, thin gooseneck spout, wooden handle, round power base
T1|0|와플 기계|빨강|1|.24,.14,.30|일반|N1-8|빨강 에나멜|round clamshell half open, dark waffle plates, one golden waffle
T1|0|계란 찜기|노랑·투명|1|.18,.17,.18|일반|입체|플라스틱|round yellow base, clear dome lid with knob, seven eggs visible
P1|3|원통 공기 필터|흰색·회색 테|2|.44,.26,.20|작은|S1-2|종이 주름|two pleated cylinders with rubber rims
P1|2|납작 숯 필터|검정|3|.36,.28,.10|작은|S1-3|벌집 숯|three framed panels leaning in a row
P1|1|커피 종이 필터|갈색 종이|40|.20,.16,.12|작은|S1-4|종이|fan stack of cone papers in a wire holder
P2|3|먼지 봉투|갈색 종이|5|.30,.24,.08|작은|S1-5|종이|five folded paper bags with cardboard collars
P2|2|전선 꾸러미|검정·흰색|4|.36,.10,.26|작은|S1-6|고무|four tidy coils with velcro ties
P2|1|걸레 패드 묶음|파랑·회색|8|.30,.14,.16|작은|S1-7|극세사|stack of eight fringed pads tied with a strap
K4|3|전동 칫솔|먹색|1|.07,.25,.07|작은|입체|검정 플라스틱|slim tapered handle, white brush head, round charger
K4|2|구강 세정기|흰색·투명 파랑|1|.14,.24,.12|작은|입체|플라스틱|clear blue tank behind white body, wand with coiled hose
K4|1|칫솔모 묶음|흰색|10|.18,.12,.08|작은|S1-8|플라스틱|ten brush heads standing in a clear rack
K5|3|고리형 드라이어|은회색·자두|1|.10,.26,.20|작은|입체|새틴 플라스틱|thick short barrel with open ring centre, plum cable, on a T-stand
K5|2|고데기|산호색|1|.05,.05,.30|작은|입체|플라스틱|two long jaws slightly open, dark plates, swivel cord, felt rest
K5|1|헤어 롤 묶음|연보라|10|.24,.12,.18|작은|S1-9|벨크로|ten rollers of two sizes in an open tray
K6|3|스팀 다리미|보라·흰색|1|.14,.28,.16|일반|N1-9|플라스틱·강철|standing upright, steel soleplate with holes, clear water tank
K6|2|보풀 제거기|흰색·금색|1|.07,.16,.07|작은|입체|플라스틱|mushroom shape, gold mesh head, clear lint cup
K6|1|세움 스팀기|크림|1|.30,.45,.28|일반|입체|크림 새틴|round water-tank base, pole, hose arc, steam head on hook, small hanger
K7|3|나무 충전대|오크|1|.22,.12,.14|작은|입체|오크|slanted tray with phone slab, watch arm, two pegs
K7|2|건전지 충전기|검정·노랑|1|.12,.05,.18|작은|입체|검정 플라스틱|four grooves with four yellow-tip cells, tiny lamp
K7|1|원통 멀티탭|흰색|1|.11,.22,.11|작은|입체|흰 플라스틱|three-tier tower with round outlets on every side, cable coil
V1|0|막대 청소기|자두·은색|1|.25,1.15,.22|작은|입체|새틴 플라스틱·금속|vertical tube, clear cyclone bin, trigger grip, flat floor head with roller
V2|0|물걸레 청소기|청록·흰색|1|.28,1.10,.26|작은|입체|플라스틱|upright body, clear water tank low, wide roller head, dock tray
V1|3|손 청소기|빨강|1|.38,.13,.12|작은|입체|빨강 에나멜|pistol body, clear nose, narrow nozzle
V2|3|침구 청소기|하늘색·흰색|1|.26,.18,.38|작은|입체|플라스틱|low wedge with loop handle, round lamp window underneath
V3|1|통 청소기|노랑·검정|1|.30,.30,.42|일반|입체|플라스틱|rounded canister, two big wheels, ribbed hose looped up to a wand
V3|2|청소기 솔 세트|진회색·빨강|5|.36,.14,.14|작은|S1-10|솔·고무|five different brush heads in a row
H1|3|접이 바구니|회색 펠트|2|.36,.26,.28|작은|S1-11|펠트|two nested felt bins with leather handles
H1|2|양념병 받침|대나무|9|.34,.24,.16|작은|S1-12|대나무·유리|two-step rack with nine glass jars, wooden lids
H1|1|세탁 솔 세트|너도밤나무|4|.28,.14,.12|작은|S1-13|나무·솔|four wooden brushes of different shapes in a tin caddy
R1|2|로봇청소기 둥근 것|흰색|1|.34,.09,.34|작은|입체|흰 플라스틱|round puck tilted 60 deg on wire stand, raised lidar turret, bumper gap
R1|1|로봇청소기 받침탑|모래색|1|.30,.45,.40|작은|입체|새틴 플라스틱|tall dock with rounded top, small robot parked at its mouth
R2|2|물걸레 로봇|연회색·파랑|1|.32,.10,.32|작은|입체|플라스틱·극세사|shown upside, twin round blue mop pads, two wheels
R2|1|창문 로봇|주황·흰색|1|.26,.08,.26|작은|입체|플라스틱|square body stuck on a glass pane stand, loop handle, two round pads
R3|2|얇은 로봇청소기|장미 금색|1|.33,.06,.33|작은|입체|장미 금색 금속|very thin disc, brushed metal lid, D-shaped front
R3|1|로봇 솔 묶음|검정·주황|6|.32,.12,.14|작은|S1-14|솔·고무|two roller brushes and four three-arm side brushes on a card tray
T2|0|면도기|검정·은색|1|.08,.18,.08|작은|입체|고무·금속|curved handle, three round foil heads, sitting tilted in dock
T2|0|체중계|흰 유리|1|.30,.03,.30|작은|입체|흰 유리|thin rounded glass slab, four steel foot plates, leaning on easel
T2|0|발 마사지기|토프|1|.40,.22,.38|작은|입체|플라스틱|open basin with two foot wells, rollers, water-blue inner floor
T3|0|카펫 견본|회색·모래·남색|3|.40,.05,.40|작은|S1-15|카펫|three square samples fanned with bound edges
T3|0|마루 견본|호두·오크·재색|3|.40,.05,.40|작은|S1-16|나무|three plank samples fanned on a leather strap
T4|0|탁상 선풍기|크림·놋쇠|1|.26,.36,.20|일반|입체|크림 에나멜·놋쇠|round wire cage, four blades, brass hub, weighted base
T4|0|미니 재봉틀|연하늘·흰색|1|.34,.27,.16|작은|입체|에나멜|classic L arm, hand wheel, needle bar, spool of red thread, fabric scrap
W1|0|떠 있는 커피 모형|벽돌색|1|.60,.90,.40|작은|입체|도기|giant tilted cup, spiral of 14 coffee beans rising
W2|0|청소기 물결 모형|흰·청록|1|.90,.80,.40|작은|입체|새틴 플라스틱|curved wave ramp of three ribbons with a cone-body hand vacuum on the crest'''
T=[]
for i,l in enumerate(RAW.split('\n'),1):
    f,s,n,c,q,sz,g,p,m,sh=l.split('|');w,h,d=map(float,sz.split(','))
    T.append(dict(번호=f'H{i:02d}',진열대=f,도면번호=F[f][0],진열대이름=F[f][1],단=int(s),이름=n,색=c,개수=int(q),폭=w,높이=h,깊이=d,갈래=g,그림=None if p=='입체' else p,재질=m,shape=sh,놓는법={0:'평대·바닥·받침 위' ,1:'아래 단',2:'가운데 단',3:'위 단'}[int(s)]))
def check():
    import collections
    E=[]
    if len(T)!=60:E.append(f'60종 아님 {len(T)}')
    g=collections.Counter((t['갈래'],bool(t['그림'])) for t in T)
    if g!={('대표',True):4,('일반',True):9,('일반',False):7,('작은',True):16,('작은',False):24}:E.append(str(g))
    for k in('이름','그림','shape'):
        c=collections.Counter(t[k] for t in T if t[k]);E+=[f'겹침 {a}' for a,b in c.items() if b>1]
    if set(t['진열대'] for t in T)!=set(F):E.append('빈 진열대 '+str(set(F)-set(t['진열대'] for t in T)))
    S=collections.defaultdict(float)
    for t in T:S[t['진열대'],t['단']]+=t['폭']
    for (f,s),w in S.items():
        lim=1.5 if f in('T1','T2') else 1.2 if f[0] in'TW' else .86
        if w>lim:E.append(f'{f} {s}단 폭 {w:.2f}>{lim}')
    b=[frozenset(t['이름'] for t in T if t['진열대']==f) for f in F];E+=['같은 묶음'] if len(set(b))<len(b) else []
    return E
if __name__=='__main__':
    E=check();print('검사',E or '0건')
    json.dump({'매장':'HUMMIO(소형 가전)','층':'9F','도면':'lab/gpt/in/9F/도면/9F_v2.1_안.json','진열대':{k:{'objs':v[0],'이름':v[1]} for k,v in F.items()},'상품':T},open(H+'/상품60.json','w'),ensure_ascii=False,indent=1)
    o=['# HUMMIO 시험 매장 — 상품 60종과 진열대 묶음','> 60종이 각각 한 자리에만 놓임(한 매장 안 되풀이 0). 갈래 = 대표 4 · 일반 16 · 작은 것 40. 그림 29종, 입체 31종. 기계용 = `상품60.json`.','']
    for k,(n,nm) in F.items():
        o+=[f'## {k} {nm} (도면 objs {n})','| 번호 | 단 | 상품 | 색 | 개수 | 크기 m(폭×높이×깊이) | 갈래 | 만드는 법 | 재질 |','|---|---|---|---|---|---|---|---|---|']
        o+=[f"| {t['번호']} | {t['놓는법']} | {t['이름']} | {t['색']} | {t['개수']} | {t['폭']}×{t['높이']}×{t['깊이']} | {t['갈래']} | {'그림 '+t['그림'] if t['그림'] else '입체'} | {t['재질']} |" for t in T if t['진열대']==k]+['']
    open(H+'/상품60.md','w').write('\n'.join(o))
