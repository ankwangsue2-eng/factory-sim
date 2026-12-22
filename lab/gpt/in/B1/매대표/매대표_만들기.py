#!/usr/bin/env python3
"""지하 1층 푸른장 마켓·CAVELIAN·노을 마당 매대표. 도면 품목 + 자료_마켓.txt·자료_와인.txt(곁들임) → 매대표.json·매대표.md + 겹침 검사
python3 매대표_만들기.py   (그림을 뽑지 않음. 배열은 정해진 씨앗으로 늘 같게 나옴)"""
import json,os,re,random,colorsys
import numpy as np
H=os.path.dirname(os.path.abspath(__file__));O=json.load(open(H+'/../도면/B1_v2.1_안.json'))['objs']
PIC=json.load(open(H+'/../재질글씨그림/상품묶음.json'))['상품']
C=dict(r='#B8322E',o='#D9742B',y='#E3B83A',g='#4E7A3C',l='#9DB85A',t='#2F7F86',b='#3F6A8A',n='#2B3F57',p='#5E3A66',k='#2E2A28',w='#F1EEE6',c='#EAD9B5',z='#8A5A34',d='#4E3325',s='#B9BFC4',i='#D98C9A',v='#8DA07A',m='#A8CDB8',a='#A9C7D4',u='#C9A24B')
# 꼴: (폭,깊이,높이 m, 무리, 만드는 법)
K={'베개':(.22,.10,.28,'봉','부푼 베개 봉지, 위아래 눌린 톱니'),'세움':(.16,.07,.24,'봉','바닥 접힌 세움 봉투, 윗줄 지퍼'),'각봉':(.12,.08,.18,'봉','벽돌처럼 각진 봉지, 윗단 접음'),'자루':(.30,.15,.42,'봉','늘어진 자루, 손잡이 구멍이나 묶은 목'),'작봉':(.10,.03,.14,'걸','손바닥 봉지, 고리 구멍'),
'망':(.18,.14,.20,'봉','알이 비치는 그물 망, 집게 끝'),'갑':(.14,.06,.20,'갑','세로 종이갑'),'낮갑':(.18,.12,.06,'갑','낮은 갑, 투명 창 뚜껑'),'큰갑':(.26,.15,.22,'갑','손잡이 큰 상자'),'작갑':(.07,.03,.10,'갑','손가락 두 개 갑'),'지붕갑':(.09,.09,.22,'갑','지붕꼴 종이갑'),'통':(.10,.10,.20,'갑','둥근 종이·투명 통, 뚜껑'),
'캔':(.075,.075,.11,'캔','고리 뚜껑 캔'),'낮캔':(.09,.09,.04,'캔','납작 캔'),'각캔':(.11,.08,.05,'캔','모서리 둥근 네모 캔'),'가는캔':(.055,.055,.15,'캔','가는 캔'),'병':(.07,.07,.28,'병','목 긴 병'),'각병':(.09,.07,.25,'병','각진 병'),'작병':(.05,.05,.14,'병','작은 병'),'단지':(.09,.09,.11,'병','넓은 입 유리 단지'),'튜브':(.08,.05,.19,'병','거꾸로 세운 말랑 튜브'),'말통':(.14,.10,.28,'병','손잡이 붙은 큰 통'),
'낮통':(.13,.13,.07,'그','낮은 둥근 통'),'컵':(.09,.09,.12,'그','뚜껑 컵'),'그릇':(.17,.14,.07,'그','뚜껑·랩 씌운 그릇'),'여섯묶음':(.24,.16,.18,'묶','비닐로 묶은 여러 개'),'판':(.28,.13,.07,'판','종이 달걀판'),
'낱':(.08,.08,.08,'낱','낱알 그대로'),'큰낱':(.21,.21,.21,'큰','큰 덩어리 그대로'),'긴낱':(.05,.05,.24,'긴','길쭉한 것'),'송이':(.16,.13,.11,'송','송이·한 줌'),'단':(.11,.10,.28,'단','끈 묶어 세운 단'),'잎단':(.19,.15,.12,'잎','잎이 퍼진 단'),
'상자':(.32,.22,.12,'상','윗면 트인 종이·나무 상자, 안에 알이 보임'),'바구니':(.26,.22,.14,'상','짚·대나무 바구니'),'접시':(.22,.15,.05,'접','랩 씌운 얕은 접시'),'진공':(.17,.12,.03,'접','납작 진공 봉지'),'타래':(.18,.14,.05,'접','면 타래 든 얕은 접시'),'덩이':(.14,.08,.07,'덩','네모·둥근 덩이'),'걸이':(.10,.03,.16,'걸','종이판에 붙인 작은 것'),
# 술병 꼴
'보':(.075,.075,.30,'술','어깨 높은 곧은 병'),'부':(.085,.085,.30,'술','어깨 처진 넓은 병'),'알':(.07,.07,.34,'술','가늘고 긴 병'),'거':(.09,.09,.31,'술','두꺼운 거품 병, 철사 마개'),'투':(.085,.085,.30,'술','허리 잘록 투명 병'),'각':(.08,.08,.27,'술','네모 바닥 병'),'항':(.12,.12,.25,'술','도자 항아리 병'),'포':(.09,.09,.25,'술','키 작은 넓은 어깨 병'),'베':(.095,.095,.31,'술','돌림 마개 큰 병'),'반':(.055,.055,.22,'술','반 병'),'큰':(.12,.12,.40,'술','두 배 큰 병'),'망병':(.08,.08,.30,'술','금빛 철망 두른 병'),'짚':(.13,.13,.30,'술','아래를 짚으로 감은 병'),'배':(.11,.11,.25,'술','배 꼴 병'),
'캔묶음':(.12,.12,.15,'캔','가는 캔 넷 묶음'),'상자술':(.18,.10,.24,'갑','꼭지 달린 상자'),'상자두병':(.20,.34,.10,'상','미는 뚜껑 나무 상자'),'원통':(.10,.10,.34,'갑','뚜껑 있는 긴 통')}
# 진열 방식: (층, 줄, 바닥 기울기, 보이는 쪽)
W={'봉':['세워 줄 맞춤','비스듬 기대기','바구니에 세워 꽂기','눕혀 벽돌 쌓기'],'갑':['앞면 줄 세우기','엇갈려 탑 쌓기','하나는 앞면, 뒤는 쌓기','계단 받침','윗면 튼 상자째'],'캔':['피라미드 쌓기','줄 세워 두 층','윗면 튼 상자째','계단 받침'],'병':['앞줄 맞춤','엇갈린 두 줄','계단 받침','나무 칸 상자에 세움','둥근 쟁반에 모음'],
'그':['겹쳐 쌓기','계단 받침','두 줄 펼치기','기울인 판'],'묶':['블록 쌓기','한 줄 위에 눕힌 줄','통째 상자 쌓기'],'판':['층층 쌓기','한 판 기울이고 뒤에 쌓기'],'낱':['비탈에 쏟아 담기','피라미드 쌓기','칸 받침에 한 알씩','기울인 나무 상자','둥근 광주리 소복이'],'큰':['짚 고리에 하나씩','두 단 쌓기','깊은 통에 담기','계단 받침'],'긴':['가로 장작 쌓기','통에 세워 꽂기','부챗살로 펼치기','나란히 비탈에 눕히기'],
'송':['비탈에 겹쳐 놓기','잎 깐 바구니','칸 받침에 하나씩','기울인 나무 상자'],'단':['물통에 세워 꽂기','칸막이에 세우기','머리 맞춰 세워 기대기'],'잎':['잎 바깥으로 겹치기','세로 칸에 꽂기','얕은 바구니'],'상':['한 상자 기울이기','두 상자 층지게','통째 얹기'],'접':['지붕널처럼 겹치기','두 겹 쌓기','한 장씩 비스듬','세로 칸에 꽂기'],'덩':['벽돌 쌓기','도마 위 하나와 조각','비스듬 받침'],'걸':['고리 걸이','작은 꽂이통','기울인 카드 판'],
'술':['앞줄 맞춤','엇갈린 두 줄','계단 받침','하나 세우고 뒤에 눕히기','나무 궤짝에 비스듬히','마름모 칸']}
L={'눕혀 벽돌 쌓기':4,'엇갈려 탑 쌓기':3,'하나는 앞면, 뒤는 쌓기':2,'피라미드 쌓기':3,'줄 세워 두 층':2,'겹쳐 쌓기':3,'블록 쌓기':2,'한 줄 위에 눕힌 줄':2,'통째 상자 쌓기':2,'층층 쌓기':4,'한 판 기울이고 뒤에 쌓기':3,'비탈에 쏟아 담기':3,'둥근 광주리 소복이':3,'두 단 쌓기':2,'가로 장작 쌓기':4,'지붕널처럼 겹치기':1,'두 겹 쌓기':2,'벽돌 쌓기':3,'두 상자 층지게':2,'마름모 칸':3,'나무 궤짝에 비스듬히':2}
BAG_NOT=lambda k,w: (k=='자루' and w=='바구니에 세워 꽂기') or (k=='작봉' and 0)
SEE={'봉':'앞면을 뒤로 12도 기울여 앞과 윗단이 보임','갑':'세움, 뒤로 8도, 윗면이 보이게 위 칸을 비움','캔':'세움, 뚜껑과 옆면이 함께 보임','병':'꼭 세움, 마개와 어깨와 앞 상표가 보임','그':'뒤로 20도 기울여 뚜껑과 앞 옆면이 보임','묶':'세움, 뒤로 8도','판':'뒤로 25도 기울여 알이 보임','낱':'바닥을 앞으로 20도 기울여 윗알과 앞줄이 보임','큰':'꼭지를 위로 세움, 앞으로 10도','긴':'눕힌 것은 앞으로 20도 비탈, 꽂은 것은 꼭 세움','송':'앞으로 25도 비탈','단':'꼭 세움(눕히지 않음), 잎 끝이 위','잎':'뒤로 30도 기대어 잎 앞면이 보임','상':'앞으로 20도 기울여 안쪽 알과 앞판이 보임','접':'앞으로 25도 비탈, 랩 윗면이 보임','덩':'앞으로 15도, 자른 면이 앞','걸':'세움, 뒤로 5도(뒤판 앞에 띄움)','술':'한 줄은 꼭 세움. 눕힌 병은 마개가 앞, 앞으로 15도'}
SHEET={'X01':['청포도','산딸기 통','대추','청양고추','꽈리고추','오크라','생강','양배추 반 통','대추 방울토마토'],'X02':['적상추 다발','로메인','시금치 단','깻잎 묶음','콜리플라워','아스파라거스 단','새송이버섯','느타리버섯','콩나물 시루'],
'X03':['목살 스테이크','돼지 앞다리 불고기감','한우 국거리','소 갈비찜감','차돌박이','다진 소고기','닭 볶음탕용','닭가슴살','닭날개'],'X04':['훈제 오리','양 갈비','베이컨','살라미','떡갈비','양념 돼지갈비','돈가스','치킨너깃','모둠 어묵'],'X05':['유부 주머니','게맛살','물만두','칼국수 생면','메밀 생면','부대찌개 묶음','냉이 된장찌개 묶음','씻은 샐러드 그릇','닭가슴살 샐러드'],'X06':['씨앗 호떡','오코노미야끼','케밥','쿠바 샌드위치','어묵 꼬치','김말이','떡꼬치','치즈볼','군만두']}
NEW={n:f'{s}-{j}' for s,l in SHEET.items() for j,n in enumerate(l,1)}
PHOTO=['매운 봉지 라면 다섯','비빔 라면 넷','짜장 라면 넷','쌀국수 컵','덩이 카레','콘플레이크','김치만두','화덕 피자','감자칩 봉지','새우 과자','초코 비스킷','커피믹스 백 개','현미 녹차 티백','모둠 견과 서른 봉','미역국 봉지','즉석밥 여섯']
WLAB=['부드러운 메를로','후추 향 시라','네비올로','진판델','몬테풀치아노','네로 다볼라','사냥개 레드','포도 나무 그루 레드','열쇠 레드','배 돛 레드','부엉이 레드','풍차 레드','등대 레드','풀 향 소비뇽','알바리뇨','슈냉 블랑']
XP={n:f'X07-{j}' for j,n in enumerate(PHOTO,1)};XW={n:f'X08-{j}' for j,n in enumerate(WLAB,1)}
def rd(f):
    D={}
    for l in open(H+'/'+f):
        if re.match(r'\d{3} ',l): a,b=l.rstrip('\n').split(' > ',1);n,k=a.split(' ',1);D[n]=(k.split(','),b)
    return D
MK,WN=rd('자료_마켓.txt'),rd('자료_와인.txt')
PO={'001':('그릇,긴낱','치킨무 컵/컵/w;양념 소스 병/튜브/r;감자 상자/상자/z'),'002':('접시,송이','씨앗 담은 단지/단지/u;붕어빵 종이봉투/세움/c;팥소 대접/그릇/d'),'003':('그릇,접시','가다랑어포 통/통/c;나무 배 꼴 접시/접시/z;마요 소스 통/튜브/y'),'004':('긴낱,덩이','피클 단지/단지/l;매운 고추 절임 컵/컵/g;누른 빵 종이 싸개/진공/k'),'005':('긴낱,긴낱','어묵 국물 솥/큰낱/s;케첩과 겨자 통/튜브/r;꼬치 빈 대 통/통/z'),'006':('접시,긴낱','떡볶이 국물 종지/낮통/r;튀김 가위와 집게/걸이/s;김말이 종이 컵/컵/w'),'007':('긴낱,낱','설탕 쟁반/접시/w;치즈 가루 통/통/y;핫도그 세움대/상자/o'),'008':('그릇,접시','초간장 종지/작병/k;대나무 찜기/낮통/c;멘보샤 종이 갑/낮갑/r')}
def rgb(h):return tuple(int(h[i:i+2],16) for i in(1,3,5))
def lab(h):
    v=np.array(rgb(h))/255;v=np.where(v>.04045,((v+.055)/1.055)**2.4,v/12.92);x=np.array([[.4124,.3576,.1805],[.2126,.7152,.0722],[.0193,.1192,.9505]])@v/np.array([.9505,1,1.089]);f=np.where(x>.008856,np.cbrt(x),7.787*x+16/116);return np.array([116*f[1]-16,500*(f[0]-f[1]),200*(f[1]-f[2])])
B=[];seen={}
def item(b,nm,sh,col,kk,memo,main):
    k=kk
    p=dict(번호=f"{b['번호']}-{len(b['상품'])+1}",이름=nm,꼴='망' if k=='망병' else k,무리=K[k][3],크기=list(K[k][:3]),색=col,모양=memo or K[k][4],도면품목=main)
    if k=='망병':p['꼴']='망병'
    pk=next((q for q,v in PIC.items() if v['이름']==nm and v['매장'] in sh),None)
    if pk:v=PIC[pk];p['표현']='있는 그림';p['그림']=dict(칸번호=pk,조각=f'../재질글씨그림/조각/{pk}.webp',묶음=f"../재질글씨그림/상품묶음_{v['묶음']}.webp",칸=v['칸'])
    elif main and nm in NEW:p['표현']='새 그림';p['그림']=dict(칸번호=NEW[nm])
    else:
        p['표현']='입체'
        if main and (nm in XP or nm in XW):p['겉그림']=dict(칸번호=XP.get(nm) or XW[nm])
    b['상품'].append(p)
for i,o in enumerate(O):
    if '상품' not in o:continue
    r=o['room'];s='마켓' if '푸른장' in r else '와인' if 'CAVEL' in r else '노을' if '노을' in r else None
    if not s:continue
    n=o['진열번호'][-3:];g=o['상품'][0]['갈래'];bx=o['box'];w,d=bx[2]-bx[0],bx[3]-bx[1]
    kind={'계산대앞':'낮은 진열대','냉장벽':'냉장 다단','냉동다단':'냉동 다단','채소':'채소 섬','냉장섬':'냉장 섬','식료품':'식료품 선반','시식':'시식대','와인':{'wallc':'와인 벽장','low':'와인 낮은 장','island':'와인 섬'}.get(o['kind']),'팝업':'팝업 판매대'}[g]
    face=o['fv']
    if kind=='와인 섬':face=[-1,0] if round(bx[0],1) in(72.4,70.2,68.0,65.8) else [1,0]
    lens={'낮은 진열대':2.0,'냉장 다단':1.25,'냉동 다단':1.25,'팝업 판매대':2.0}.get(kind) or (1.0 if '1.00' in o['label'] else 1.2)
    b=dict(번호={'마켓':'M','와인':'W','노을':'P'}[s]+n,도면번호=i,진열번호=o['진열번호'],매장={'마켓':'푸른장 마켓','와인':'CAVELIAN','노을':'노을 마당 팝업'}[s],종류=kind,자리=bx,높이=o['h'],앞=[round(v,2) for v in face],길이=lens,깊이={'채소 섬':.75,'냉장 섬':.75,'식료품 선반':.75,'시식대':.6,'와인 섬':.5,'팝업 판매대':.55,'낮은 진열대':.38}.get(kind,.45 if '와인' in kind else .9),상품=[])
    ks,ex={'마켓':MK,'와인':WN,'노을':PO}[s][n];ks=ks.split(',') if isinstance(ks,str) else ks
    assert len(ks)==len(o['상품']),(b['번호'],ks,[p['이름'] for p in o['상품']])
    sh={'마켓':'푸른장','와인':'CAVELIAN','노을':'먹거리 팝업'}[s]
    for k,p in zip(ks,o['상품']):item(b,p['이름'],sh,[p['색'],p['무늬색']],'망병' if (s=='와인' and k=='망') else k,p['모양'],True)
    if s=='와인':
        a,e=ex.split(' | ');nm,k,lb,c=a.split('/');item(b,nm,sh,[C[c]],k,f'{K[k][4]}, 상표 그림 = {lb}(글자 없음)',False)
        nm,k,c=e.split('/');item(b,nm,sh,[C[c]],k,None,False)
    else:
        for e in ex.split(';'):
            nm,k,c=e.split('/');item(b,nm,sh,[C[c]],k,None,False)
    B.append(b)
# 진열대 이름(어느 줄)
def cat(b):
    n=int(b['번호'][1:])
    if b['번호'][0]=='W':return '레드' if n<=41 else '화이트' if n<=58 else '오렌지·로제' if n<=65 else '거품' if n<=72 else '단 와인·강화 와인' if n<=82 else '과일 와인' if n<=88 else '알코올 없는 것' if n<=90 else '선물·큰 병·특별'
    if b['번호'][0]=='P':return '먹거리 팝업'
    for a,c in [(16,'계산대 앞 작은 것·생활용품'),(18,'우유·두유'),(20,'물·탄산수'),(26,'음료'),(27,'요구르트'),(29,'샐러드'),(30,'냉동'),(50,'과일'),(51,'과일'),(60,'열매채소'),(62,'열매채소'),(70,'뿌리채소'),(80,'잎채소·줄기채소'),(85,'옥수수·양파·감자'),(90,'버섯·콩나물'),(94,'정육 돼지·소'),(97,'정육 소'),(101,'정육 닭'),(103,'오리·양'),(110,'햄·소시지·양념육'),(112,'튀김감'),(116,'두부'),(119,'어묵·맛살'),(122,'만두'),(126,'떡·생면'),(134,'버터·치즈'),(136,'요구르트'),(140,'달걀'),(143,'묵·단무지'),(145,'찌개 묶음'),(150,'냉동'),(154,'쌀·잡곡'),(159,'라면·컵라면'),(165,'국수·파스타·당면'),(170,'가루'),(176,'설탕·소금·향신료'),(180,'기름'),(189,'간장·식초·장류'),(196,'소스'),(199,'카레·짜장'),(204,'통조림'),(208,'즉석밥·국'),(215,'김·건어물·말린 것'),(217,'견과'),(219,'시리얼'),(222,'잼·바름'),(226,'차·커피'),(230,'과자'),(231,'시식')]:
        if n<=a:return c
for b in B:b['갈래']=cat(b)
# 배열
def cnt(p,w,dep,way,gap):
    a,c,h=p['크기']
    if way in('눕혀 벽돌 쌓기',):a,c,h=max(a,c),h,min(a,c)
    if way in('가로 장작 쌓기','나란히 비탈에 눕히기') and p['무리']=='긴':a,c,h=h,a,a
    x=max(1,int(w*(1-gap)/(a*1.08)));y=max(1,min(8 if p['무리']=='낱' else 4,int(dep/(c*1.08))));return x,y,L.get(way,1)
def fits(p,way,clear):
    h=p['크기'][2]
    if way=='눕혀 벽돌 쌓기':h=min(p['크기'][:2])*2
    elif way in('가로 장작 쌓기','나란히 비탈에 눕히기','부챗살로 펼치기') and p['무리']=='긴':h=.10
    elif way in L:h=h*2 if p['무리'] not in('캔','접','덩','판','그') else h*2
    elif way in('계단 받침','고리 걸이'):h=h+.06
    if way=='마름모 칸':h=.30
    if way=='나무 궤짝에 비스듬히':h=.22
    return h+.03<=clear
def ways(p,kind):
    v=[w for w in W[p['무리']] if not BAG_NOT(p['꼴'],w)]
    if p['꼴'] in('큰','짚','항','배'):v=[w for w in v if w not in('마름모 칸','나무 궤짝에 비스듬히')]
    if kind=='와인 섬':v=[w for w in v if w!='마름모 칸']
    if p['꼴'] in('접시','타래'):v=[w for w in v if w!='세로 칸에 꽂기']
    if p['이름'] in('가지','단호박','무'):v=[w for w in v if '꽂기' not in w]
    if p['이름'] in('파인애플','브로콜리','콜리플라워','로메인'):v=[w for w in v if '비탈' not in w and w!='두 단 쌓기'] or v
    return v
def plane(b,R):
    n=len(b['상품']);Ln,D=b['길이'],b['깊이'];q=lambda v:round(round(v/.05)*.05,2);c=lambda a,z:R.uniform(a,z)*Ln
    P=b['상품'][:];m=sum(p['도면품목'] for p in P);mi=P[:m];ex=P[m:];R.shuffle(ex);t=R.randrange(8);Z=[]
    def cuts(k,x0=0,x1=Ln):
        while 1:
            v=[R.uniform(.7,1.5) for _ in range(k)];s=0;o=[x0]
            for a in v:s+=a;o.append(q(x0+(x1-x0)*s/sum(v)))
            o[-1]=x1
            if all(o[i+1]-o[i]>=.15 for i in range(k)):return o
    al=mi+ex
    if t==0:
        R.shuffle(al);o=cuts(n);Z=[(p,o[i],o[i+1],0,D) for i,p in enumerate(al)]
    elif t==1:
        y=q(R.uniform(.25,.40)*D+.02);f=R.choice(al);al.remove(f);R.shuffle(al);o=cuts(n-1);Z=[(f,0,Ln,0,y)]+[(p,o[i],o[i+1],y,D) for i,p in enumerate(al)]
    elif t==2 or t==3:
        x=q(c(.35,.6));big=mi[0];rs=[p for p in al if p is not big];R.shuffle(rs);k=len(rs);h=(k+1)//2;a=(0,x,x,Ln) if t==2 else (Ln-x,Ln,0,Ln-x);Z=[(big,a[0],a[1],0,D)];y=q(D*R.uniform(.38,.6))
        o=cuts(h,a[2],a[3]);Z+=[(p,o[i],o[i+1],0,y) for i,p in enumerate(rs[:h])];o=cuts(k-h,a[2],a[3]);Z+=[(p,o[i],o[i+1],y,D) for i,p in enumerate(rs[h:])]
    elif t==4:
        big=mi[0];rs=[p for p in al if p is not big];R.shuffle(rs);x0=q(c(.2,.32));x1=q(c(.62,.8));h=len(rs)//2;Z=[(big,x0,x1,0,D)]
        for g,(a,z) in ((rs[:h],(0,x0)),(rs[h:],(x1,Ln))):
            k=len(g);ys=[0]+[q(D*(i+1)/k+R.uniform(-.06,.06)) for i in range(k-1)]+[D];Z+=[(p,a,z,ys[i],ys[i+1]) for i,p in enumerate(g)]
    elif t==5:
        y=q(D*R.uniform(.55,.72));f=mi[-1];rs=[p for p in al if p is not f];R.shuffle(rs);o=cuts(n-1);Z=[(f,0,Ln,y,D)]+[(p,o[i],o[i+1],0,y) for i,p in enumerate(rs)]
    elif t==6:
        R.shuffle(al);h=n//2;y=q(D*R.uniform(.42,.58));o=cuts(n-h);Z=[(p,o[i],o[i+1],0,y) for i,p in enumerate(al[:n-h])];o=cuts(h);Z+=[(p,o[i],o[i+1],y,D) for i,p in enumerate(al[n-h:])]
    else:
        R.shuffle(al);o=cuts(n);Z=[]
        for i,p in enumerate(al):
            y=q(D*R.choice([0,0,.2,.35]));Z.append((p,o[i],o[i+1],y,D))
    base=b['높이']-R.choice([.30,.25,.20,.35]) if b['종류'] in('채소 섬','냉장 섬') else b['높이'];rise=R.choice([0,.10,.15,.20]) if b['종류'] in('채소 섬','냉장 섬') else R.choice([0,.08,.15]);out=[]
    for p,x0,x1,y0,y1 in Z:
        w=R.choice(ways(p,b['종류']));z=round(base+rise*((y0+y1)/2/D)+R.choice([0,0,.05,.10]),2);g=R.choice([5,10,10,15,20,25,35]);x,y,l=cnt(p,x1-x0,y1-y0,w,g/100)
        if p['크기'][0]>x1-x0+.06 and p['무리'] not in('긴',):return None
        out.append(dict(상품=p['번호'],방식=w,가로=[round(x0,2),round(x1,2)],안쪽=[round(y0,2),round(y1,2)],바닥=z,위=round(z+min(.45,p['크기'][2]*(1+.5*(l-1)))+.0,2),한줄=x,줄=y,층=l,빈틈=g))
    return out
def shelf(b,R):
    H0=b['높이'];Ln=b['길이'];base={'식료품 선반':.12,'냉장 다단':.20,'냉동 다단':.20,'낮은 진열대':.15}.get(b['종류'],.12)
    nr=R.choice({'식료품 선반':[4,4,5],'냉장 다단':[5,5,6],'냉동 다단':[4,5],'낮은 진열대':[2,3,3],'와인 벽장':[4,5,5],'와인 낮은 장':[3,3]}.get(b['종류'],[3,3,4]))
    top=H0+(.10 if b['종류'] in('식료품 선반','와인 섬','낮은 진열대','와인 낮은 장') else -.05)
    if b['종류']=='와인 낮은 장' and H0<1.35:nr=min(nr,3)
    v=[R.uniform(.72,1.4) for _ in range(nr)];s=0;zs=[base]
    for a in v:s+=a;zs.append(round(round((base+(top-base)*s/sum(v))/.02)*.02,2))
    P=b['상품'][:];m=[p for p in P if p['도면품목']];rows=[]
    slots=[]
    for r in range(nr):
        k=R.choice([1,2,2,3]) if Ln<1.5 else R.choice([2,3,3,4])
        while 1:
            u=[R.uniform(.6,1.6) for _ in range(k)];t=0;o=[0]
            for a in u:t+=a;o.append(round(round(Ln*t/sum(u)/.05)*.05,2))
            o[-1]=Ln
            if all(o[i+1]-o[i]>=.2 for i in range(k)):break
        slots+=[(r,o[i],o[i+1]) for i in range(k)]
    if len(slots)<len(P):return None
    R.shuffle(slots);need=P[:];rest=len(slots)-len(P)
    for _ in range(rest):need.append(R.choice(m+m+P))
    for _ in range(3):need.append(R.choice(P))
    # 키 큰 것부터 높은 칸에
    need[:len(slots)]=sorted(need[:len(slots)],key=lambda p:-p['크기'][2]);sl=sorted(slots,key=lambda t:-(zs[t[0]+1]-zs[t[0]])+R.uniform(-.05,.05));out=[];used=set()
    for p in need:
        ok=False
        for q_ in sl:
            if q_ in used:continue
            if len(out)==len(slots):break
            r,x0,x1=q_;clear=zs[r+1]-zs[r]-.02 if r<nr-1 else 9
            if p['크기'][0]>x1-x0:continue
            v=[w for w in ways(p,b['종류']) if fits(p,w,clear) and not(w=='마름모 칸' and r>1) and not(w=='통째 얹기' and r)]
            if any(e['상품']==p['번호'] and e['_r']==r for e in out):continue
            if not v:continue
            pv=[e['방식'] for e in out if e['상품']==p['번호']];v=[w for w in v if w not in pv] or v
            w=R.choice(v);g=R.choice([5,10,10,15,20,25,35]);top_d={'식료품 선반':.30}.get(b['종류'],.28);dep=round(min(b['깊이']-.05,top_d+(nr-1-r)*R.choice([.04,.06,.08])),2)
            x,y,l=cnt(p,x1-x0,dep,w,g/100)
            if p['무리'] in('갑','캔','묶','그') and '계단' not in w and w!='기울인 판' and p['꼴'] not in('지붕갑','원통','상자술'):l=max(l,min(4,int((min(clear,.45)-.05)/p['크기'][2])))
            out.append(dict(상품=p['번호'],방식=w,가로=[x0,x1],안쪽=[0,dep],바닥=zs[r],위=zs[r+1],한줄=x,줄=y,층=l,빈틈=g,_r=r));used.add(q_);ok=True;break
        if not ok and not any(e['상품']==p['번호'] for e in out):return None
    if len(slots)-len(out)>1 or sum(x1-x0 for t in slots if t not in used for r,x0,x1 in [t])>Ln*.4:return None
    if len({e['_r'] for e in out})<nr:return None
    # 와인: 도면 와인은 꼭 한 자리 세움
    if b['매장']=='CAVELIAN':
        for p in m:
            if not any(e['상품']==p['번호'] and e['방식'] in('앞줄 맞춤','엇갈린 두 줄','계단 받침','하나 세우고 뒤에 눕히기','앞면 줄 세우기','하나는 앞면, 뒤는 쌓기','줄 세워 두 층','블록 쌓기','한 줄 위에 눕힌 줄','통째 상자 쌓기','엇갈려 탑 쌓기','피라미드 쌓기','윗면 튼 상자째','한 상자 기울이기','두 상자 층지게','통째 얹기') for e in out):return None
    out.sort(key=lambda e:(-e['바닥'],e['가로'][0]))
    for e in out:e.pop('_r')
    return out
code={}
def cd(*a):return code.setdefault(a,len(code)+1)
def ras(b,lay):
    pl=b['종류'] in PL;gm={p['번호']:p['꼴'] for p in b['상품']}
    a=np.zeros((24,24 if pl else 44),int)
    for e in lay:
        i0,i1=[round(v/b['길이']*24) for v in e['가로']];c=cd(e['방식'],gm[e['상품']])
        if pl:j0,j1=[round(v/b['깊이']*24) for v in e['안쪽']]
        else:j0,j1=[round(v/.05) for v in(e['바닥'],e['위'])]
        x=max(i0+1,i0+round((i1-i0)*(1-e['빈틈']/100)));a[i0:x,j0:j1]=c
    return a
def occ(b,lay):   # 무엇인지 안 보고 찬 자리와 높이만
    pl=b['종류'] in PL;hh={p['번호']:p['크기'][2] for p in b['상품']};a=np.zeros((24,24 if pl else 44),int)
    for e in lay:
        i0,i1=[round(v/b['길이']*24) for v in e['가로']];x=max(i0+1,i0+round((i1-i0)*(1-e['빈틈']/100)))
        if pl:j0,j1=[round(v/b['깊이']*24) for v in e['안쪽']];a[i0:x,j0:j1]=1+round(e['위']/.05)
        else:a[i0:x,round(e['바닥']/.05):max(round(e['바닥']/.05)+1,round(min(e['위'],e['바닥']+hh[e['상품']]*(1+.6*(e['층']-1)))/.05))]=1
    return a
PL={'채소 섬','냉장 섬','시식대','팝업 판매대'}
def sm(a,b):
    if a.shape!=b.shape:return 0
    f=lambda x,y:(((x==y)&(x>0)).sum())/max(1,((x>0)|(y>0)).sum());return max(f(a,b),f(a,b[::-1]))
done=[];mx=[]
for b in B:
    R=random.Random('B1매대'+b['번호']);best=None;good=0;same=[r for q,*r in done if q['매장']==b['매장'] and q['종류'] in((PL) if b['종류'] in PL else {'식료품 선반','낮은 진열대','냉장 다단','냉동 다단','와인 벽장','와인 낮은 장','와인 섬'}) and (q['종류'] in PL)==(b['종류'] in PL)]
    for _ in range(20000):
        lay=(plane if b['종류'] in PL else shelf)(b,R)
        if not lay:continue
        ms={p['번호'] for p in b['상품'] if p['도면품목']};ar=lambda e:(e['가로'][1]-e['가로'][0])*(e['안쪽'][1]-e['안쪽'][0] if b['종류'] in PL else e['위']-e['바닥'])
        if sum(ar(e) for e in lay if e['상품'] in ms)<.27*sum(map(ar,lay)):continue
        a=ras(b,lay);a2=occ(b,lay);v1=max([sm(a,r[0]) for r in same] or [0]);v2=max([sm(a2,r[1]) for r in same] or [0]);v=max(v1,v2);good+=1
        if best is None or v<max(best[0],best[4]):best=(v2,lay,a,a2,v1)
        if good>=30 or v<.4:break
    assert best,b['번호'];b['진열']=best[1];b['가장닮음']=round(float(best[4]),2);b['자리만닮음']=round(float(best[0]),2);done.append((b,best[2],best[3]))
# 대표 색
used=[]
for b in B:
    cx,cy=(b['자리'][0]+b['자리'][2])/2,(b['자리'][1]+b['자리'][3])/2;R=random.Random('색'+b['번호']);ca=[c for p in b['상품'] for c in p['색']]
    for h in range(400):
        c=ca[h] if h<len(ca) else R.choice(ca)
        r,g,l=[v/255 for v in rgb(c)];hh,ll,ss=colorsys.rgb_to_hls(r,g,l)
        if h>=len(ca):hh=(hh+R.uniform(-.03,.03)*(1+h/120))%1
        ll=min(.72,max(.34,ll+(R.uniform(-.2,.2) if h>=len(ca) else 0)));ss=min(.46,max(.16,ss));c='#%02X%02X%02X'%tuple(round(v*255) for v in colorsys.hls_to_rgb(hh,ll,ss));q=lab(c)
        if all(np.linalg.norm(q-u)>(16 if (x-cx)**2+(y-cy)**2<6.3 else 2.2) for u,x,y in used):break
    b['대표색']=c;b['_c']=h;used.append((q,cx,cy))
# 검사
A=[p for b in B for p in b['상품']];err=[]
nm=[p['이름'] for p in A];err+=[f'겹친 이름 {x}' for x in sorted(set(nm)) if nm.count(x)>1]
oth={p['이름'] for o in O if '상품' in o and not any(k in o['room'] for k in('푸른장','CAVEL','노을')) for p in o['상품']};err+=[f'다른 매장 품목과 같음 {x}' for x in sorted(set(nm)&oth) if not next(p for p in A if p['이름']==x)['도면품목']]
for b in B:
    if len(b['상품'])<(3 if b['번호'][0]=='W' else 4):err.append(b['번호']+' 상품 적음')
    if {e['상품'] for e in b['진열']}!={p['번호'] for p in b['상품']}:err.append(b['번호']+' 진열 빠짐')
    if b['_c']>=399:err.append(b['번호']+' 색 못 고름')
    b.pop('_c')
v=[b['대표색'] for b in B];err+=['색 같음 '+x for x in set(v) if v.count(x)>1]
near=[(b['번호'],b['가장닮음'],b['자리만닮음']) for b in B if max(b['가장닮음'],b['자리만닮음'])>=.8];err+=[f'배열 닮음 {x}' for x in near]
useP={p['그림']['칸번호'] for p in A if p['표현']=='있는 그림'};all_=[k for k,v in PIC.items() if v['매장'] in('푸른장','CAVELIAN')];lost=set(all_)-useP
miss=[n for n in NEW if n not in nm]+[n for n in PHOTO+WLAB if n not in nm];err+=['새 그림 이름 틀림 '+x for x in miss]
E={k:sum(p['표현']==k for p in A) for k in('있는 그림','새 그림','입체')}
# 뽑은 그림 이음(낱개자르기.py B1/매대표 뒤에 다시 돌리면 붙음)
NP=H+'/재질글씨그림/상품묶음.json';NEWP=json.load(open(NP))['상품'] if os.path.exists(NP) else {}
for p in A:
    g=p.get('겉그림') or (p.get('그림') if p['표현']=='새 그림' else None)
    if g and g['칸번호'] in NEWP:v=NEWP[g['칸번호']];assert v['이름']==p['이름'],(v,p['이름']);g.update(조각=f"재질글씨그림/조각/{g['칸번호']}.webp",묶음=f"재질글씨그림/상품묶음_{v['묶음']}.webp",칸=v['칸'])
need=[p['이름'] for p in A if (p.get('겉그림') or p['표현']=='새 그림') and '조각' not in (p.get('겉그림') or p['그림'])]
os.makedirs(H+'/재질글씨그림',exist_ok=True)
open(H+'/재질글씨그림/필요목록.md','w').write('# 지하 1층 매대표 새 그림 8장\n| 번호 | 쓰임 | 비율·칸 | 들어갈 것(그대로) |\n|---|---|---|---|\n'+'\n'.join(f"| {s} | 매대표 | 1:1 {'4x4' if s in('X07','X08') else '3x3'} | {', '.join(l)} |" for s,l in (SHEET|{'X07':PHOTO,'X08':WLAB}).items())+'\n')
json.dump({'설명':'지하 1층 푸른장 마켓·CAVELIAN·노을 마당 팝업 매대표. 가로 = 손님이 볼 때 왼쪽부터 m, 안쪽 = 손님 쪽 앞에서 안으로 m, 바닥·위 = 바닥에서 잰 높이 m, 빈틈 %','바탕':'../도면/B1_v2.1_안.json (도면번호 = objs 차례)','보이는법':SEE,'꼴':{k:dict(크기=list(v[:3]),무리=v[3],만드는법=v[4]) for k,v in K.items()},'새그림':SHEET|{'X07':PHOTO,'X08':WLAB},'매대':B},open(H+'/매대표.json','w'),ensure_ascii=False,indent=1)
# 글
cntB={s:[b for b in B if b['매장']==s] for s in('푸른장 마켓','CAVELIAN','노을 마당 팝업')}
o=['# 지하 1층 매대표 — 푸른장 마켓 · CAVELIAN · 노을 마당 팝업 (2026-12-23, 새 그림 8장 뽑아 이음)','> `매대표_만들기.py`가 도면 품목 + `자료_마켓.txt`·`자료_와인.txt`로 만듦. 고칠 때는 자료를 고치고 다시 돌림. 기계가 읽을 것은 `매대표.json`.','','| 매장 | 매대 | 고유 상품 | 도면 품목 | 더한 상품 | 가장 닮은 짝: 방식까지 / 찬 자리와 높이만 (둘 다 0.80 미만이어야 함) |','|---|---|---|---|---|---|']
for s,l in cntB.items():
    a=[p for b in l for p in b['상품']];o.append(f"| {s} | {len(l)} | {len(a)} | {sum(p['도면품목'] for p in a)} | {sum(not p['도면품목'] for p in a)} | {max(b['가장닮음'] for b in l)} / {max(b['자리만닮음'] for b in l)} |")
o+=[f"| 합 | {len(B)} | {len(A)} | {sum(p['도면품목'] for p in A)} | {sum(not p['도면품목'] for p in A)} | |",'',f"표현: 있는 그림 {E['있는 그림']}개, 새 그림 {E['새 그림']}개, 입체 {E['입체']}개(그중 겉그림 붙는 것 {sum('겉그림' in p for p in A)}개).",'',
'## 새 그림 8장 (뽑음 → `재질글씨그림/`, 자리는 json의 `그림`·`겉그림`)','| 장 | 칸 | 들어갈 것 |','|---|---|---|']
T={'X01':'열매·뿌리 채소','X02':'잎채소·버섯','X03':'정육 1','X04':'정육 2·튀김감','X05':'냉장 식품','X06':'팝업 먹거리'}
o+=[f"| {s} | 3x3 | {T[s]}: {', '.join(l)} |" for s,l in SHEET.items()]+[f"| X07 | 4x4 | 포장 앞면에 넣을 음식 사진 조각(글자 없음): {', '.join(PHOTO)} |",f"| X08 | 4x4 | 와인 상표 그림(글자 없음): {', '.join(WLAB)} |",
'','- X07은 포장 앞면에, X08은 와인 병 상표에 붙임(`겉그림`).','- 나머지 와인 상표는 ChatGPT가 선 그림으로 그림(상표마다 그릴 것은 `모양`에 적음). 아주 작게 보여서 단순해도 됨.','- 안 나온 있는 그림: '+(', '.join(PIC[k]['이름'] for k in sorted(lost)) or '없음')+'.','',
'## ChatGPT가 지킬 것','1. 상품은 아래 **꼴** 몇 가지로 만들고 크기·색·무늬 자리를 바꿈. 같은 매대 안에서는 꼴이 되도록 다름.','2. **비스듬히 위에서 보는 화면.** 위와 앞이 함께 보이게 놓음. 선반은 아래로 갈수록 깊게(표의 안쪽 길이) 내밀어 아래 칸 윗면도 보이게 함.','3. 세워야 하는 것(병, 단으로 묶은 채소, 파인애플, 통, 갑)은 눕히지 않음. 눕히는 와인도 같은 와인 한 줄은 꼭 세움.','4. 그림 조각: 위에서 찍은 것(과일·채소·고기·반찬)은 판을 앞으로 35~45도 눕혀 비탈에 얹고, 앞에서 찍은 것(봉지·상자·병)은 뒤로 8~12도만 기울여 세움. 단으로 묶은 채소·파인애플·시루처럼 서 있는 것은 위에서 찍은 그림이라도 눕히지 말고 뒤로 10도만 기울여 세움. 그림 한 장짜리도 밑에 두께와 그림자를 줌. **같은 상품 여러 개는 각도 ±6도, 크기 ±4%, 앞뒤 2~3cm를 바꿈.**','5. 빈틈은 비워 둠. 다른 매대 상품으로 채우지 않음. 가벼운 모형도 매대마다 따로.','6. 대표 색은 선반 앞띠·칸 푯말·바닥 천에만 옅게. 몸통은 도면 재질 그대로. 글자·상표 없음, 가격표는 빈 흰 카드.','7. 여러 단 쌓기는 속을 덩어리 하나로 채우고 겉에 보이는 윗줄과 앞줄만 낱개로 만듦(폰에서 무거워지지 않게).','8. 냉장·냉동은 바닥에 얼음이나 찬 김 막, 채소 섬은 초록 인조 잎이나 종이 받침을 매대마다 다르게.','',
'### 보이는 법(무리별)','| 무리 | 꼴 | 놓는 각도와 보이는 면 |','|---|---|---|']
gn={'봉':'봉지','갑':'갑·통','캔':'캔','병':'병·단지','그':'그릇·컵','묶':'묶음','판':'달걀판','낱':'낱알','큰':'큰 덩어리','긴':'길쭉한 것','송':'송이','단':'세우는 단','잎':'잎단','상':'상자·바구니','접':'접시·진공','덩':'덩이','걸':'걸이·작은 봉지','술':'술병'}
o+=[f"| {gn[g]} | {', '.join(k for k in K if K[k][3]==g)} | {t} |" for g,t in SEE.items()]
o+=['','### 꼴','| 꼴 | 폭×깊이×높이(m) | 만드는 법 |','|---|---|---|']+[f"| {k} | {v[0]}×{v[1]}×{v[2]} | {v[4]} |" for k,v in K.items()]
o+=['','## 읽는 법','- 배열 줄 = `높이 | 왼쪽~오른쪽 | (앞~안쪽) | 상품 | 방식 | 한 줄 개수×줄×층 | 빈틈`. 왼쪽은 손님이 매대를 볼 때 왼쪽.','- **굵은 글씨** = 도면에 적힌 품목. 뒤 괄호 = 꼴. [D01-1] = 있는 그림, [X01-1] = 새로 뽑을 그림.','']
last=None
for b in B:
    t=(b['매장'],b['갈래'])
    if t!=last:o+=[f"## {t[0]} — {t[1]}",''];last=t
    def z(p):
        g=p.get('그림') or p.get('겉그림');return ('**%s**'%p['이름'] if p['도면품목'] else p['이름'])+f"({p['꼴']})"+(f" [{g['칸번호']}]" if g else '')
    n={p['번호']:p['이름'] for p in b['상품']}
    o+=[f"### {b['번호']} {b['종류']} · 대표 색 {b['대표색']} · 도면 {b['도면번호']}번",'- 상품: '+', '.join(z(p) for p in b['상품'])]
    o+=[f"- {e['바닥']:.2f}~{e['위']:.2f} | {e['가로'][0]:.2f}~{e['가로'][1]:.2f} | ({e['안쪽'][0]:.2f}~{e['안쪽'][1]:.2f}) | {n[e['상품']]} | {e['방식']} | {e['한줄']}×{e['줄']}×{e['층']} | {e['빈틈']}%" for e in b['진열']]+['']
open(H+'/매대표.md','w').write('\n'.join(o))
print({s:(len(l),sum(len(b['상품']) for b in l),max(b['가장닮음'] for b in l),max(b['자리만닮음'] for b in l),float(round(np.mean([b['자리만닮음'] for b in l]),2))) for s,l in cntB.items()},'합',len(B),len(A),E,'안 쓴 그림',[PIC[k]['이름'] for k in lost]);print('그림 아직 없음',len(need));print('문제',len(err),*err[:40],sep='\n ')
