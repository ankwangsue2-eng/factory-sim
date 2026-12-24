#!/usr/bin/env python3
"""모든 시설 작동 검사 — 방마다 '하는 일의 순서'가 실제 놓인 물건으로 되는지 자료로 대조(광수 12/25 01:20 "안에 실제로 저걸로 다 만들 수 있는지", 01:22 "모든 시설 다 봐").
쓰는 법: python3 tools/facility_check.py [--표 lab/gpt/in/시설_작동표.md] [--a26 폴더]
  · 방·물건·도구 묶음은 tools/facility_dump.cjs 가 실제 만들기 코드로 뽑음(지하 2~5층 붙박이는 만들기 코드에서 옮겨 적은 facility_basement.json).
  · '전' = facility27.js(이번에 채운 물건)를 뺀 것, '후' = 넣은 것. X = 필요한 물건이 그 방 안에 없음.
  · 새로 넣은 물건끼리·벽·문 앞 겹침도 같이 봄. 음식 매장·주방·중정 카페는 다른 표(주방)에서 봄.
  · 끝 코드: 안 되는 단계나 겹침이 있으면 1."""
import json,os,re,subprocess,sys,tempfile
from collections import OrderedDict
here=os.path.dirname(os.path.abspath(__file__))
def opt(n,d):return sys.argv[sys.argv.index(n)+1] if n in sys.argv else d
root=opt('--a26',os.path.join(here,'../lab/gpt/a26'))
tmp=tempfile.mktemp('.json');subprocess.run(['node',os.path.join(here,'facility_dump.cjs'),root,tmp],check=True,stdout=subprocess.DEVNULL)
N=json.load(open(tmp));os.remove(tmp)
FL=['B5','B4','B3','B2','B1']+[f'{i}F' for i in range(1,18)]
def fl(s):
    out=[]
    for q in s.split(','):
        a,*b=q.split('~');i=sorted([FL.index(a),FL.index((b or [a])[0])]);out+=FL[i[0]:i[1]+1]
    return out
# 자료 줄에는 없지만 만들기 코드에 꼴이 있는 것(어디서 봤는지)
BUILT=[ # 층, 방, 있는 것, 근거
 ('1F~17F',r'^(남자|여자) 화장실','가림벽 대변기 휴지 세면대 거울 비누','commons.js wc13: vanity·cubicle'),
 ('1F~17F',r'^남자 화장실','소변기 청소칸카트','commons.js wc13: urinal·cubicle(clean)'),
 ('1F~17F',r'^(장애인|가족 화장실)','변기 손잡이 세면대 거울 비상벨 기저귀대 휴지 자동문','commons.js wc13 accessible·slider193'),
 ('1F',r'^여자 화장실\(영화관 남|^여자 화장실\(영화관 북','대변기','commons.js cinemaWC199'),
 ('B1',r'화장실','변기 거울','market.js sanitary'),
 ('B1',r'^샤워실|^샤워','샤워기 물받이 문','market.js specialB 샤워'),
 ('13F','^강좌실|문화홀','벽 콘센트','floor-13F.js'),
]
WCM='들어가도 밖에서 안 보임:가림벽|screen; 볼일:대변기|stall&소변기|urinal; 휴지:휴지; 손 씻기:세면대|sink&비누|soap&거울; 손 말리기:손 말리개; 휴지 버리기:휴지통'
WCF='들어가도 밖에서 안 보임:가림벽|screen; 볼일:대변기|stall; 휴지:휴지; 위생용품 버리기:위생용품; 손 씻기:세면대|sink&비누|soap&거울; 손 말리기:손 말리개; 휴지 버리기:휴지통'
WCA='문 열기(휠체어):자동문|slide|문; 옮겨 앉기:변기|toilet&손잡이|grab; 도움 부르기:비상|call|sign; 기저귀 갈기:기저귀|교환대; 손 씻기:세면대|sink&비누|soap; 닦고 버리기:종이 타월&휴지통'
STORE='물건 받아 꽂기:rack|shelf|선반|재고; 높은 칸 꺼내기:발판'
STAFF='앉아 쉬기:의자|sofa|소파; 밥 데우기:전자레인지; 물 마시기:정수기|water; 그릇·손 씻기:개수대|싱크|손 씻는|pantry; 버리기:분리수거|recy|쓰레기'
BACK='받아서 검수·포장:작업대|검사; 가게별 보관:rack|재고|선반; 잠그기:철망|mesh|잠금; 높은 칸:발판; 매장으로 나르기:수레|cart; 상자 버리기:분리|recy'
S=[
('B3~B5',r'-청소','도구 꺼내기:선반|청소; 물 받기·걸레 빨기:싱크; 바닥 닦기:흡입|광택|탈수|세척기|카트; 쓰고 걸기:걸레 걸이|카트'),
('B3~B5',r'주차1910','차 세우고 충전:충전기; 카드로 시작:인증|충전기; 차에 불 나면 덮기:질식소화'),
('B3~B5',r'로비북|^S\.로비|^S동\.로비','차 번호 넣고 정산:정산기; 카드 넣기:카드; 영수증:영수증'),
('B3~B5',r'큰로비보조 · 서측','앉아 기다리기:벤치|좌석|sofa|seat|의자; 차 자리 찾기·충전:안내|찾기|충전|올림대'),
('B2~B5',r'W2\.설비|E2\.설비','승강기 제어:제어반|감시반; 물 잠그기:수직관|밸브|분기; 수압 보기:압력계|밸브'),
('B2~B5',r'S\.설비|-동설비','전기 나누기:배전|계량; 통신 잇기:통신|패치'),
('B2',r'B2-18','찬물 만들기:냉동기; 더운물 만들기:보일러; 물 돌리기:펌프'),
('B2',r'B2-19','물 받아 두기:물탱크|저수조; 안 보기:점검|사다리; 물 높이 알기:수위|잔량'),
('B2',r'B2-20','물 밀어 올리기:펌프; 눌러 보기:압력계; 켜고 끄기:제어반; 잠그기:차단|핸들'),
('B2',r'B2-21','전기 받기:수배전반|변압기; 나누기:수배전반'),
('B2',r'B2-23','정전 때 돌리기:발전기; 켜기:제어반'),
('B2',r'B2-24','기름 두기:탱크'),
('B2',r'B2-25','화면으로 지켜보기:관제|CCTV|책상; 화재 신호 받기:수신반; 무전하기:무전기'),
('B2',r'B2-22','나눠 버리기:분리수거|통|선반'),
('B2',r'B2-26','대차 두기:카트|대차|롤|평대차|선반'),
('B2',r'^발렛정산','순번표 받고 앉기:순번표; 돈 내기:정산대|카드; 부르는 화면 보기:호출화면|수납'),
('B2',r'^발렛데스크','차 맡기기:발렛창구|창구; 열쇠 걸기:키보관함|열쇠; 표 뽑기:프린터; 돌려주기:반환'),
('B2',r'^기사휴게','쉬기:기사벤치|벤치; 옷 넣기:락커; 무전기 충전:무전기'),
('B2',r'^발렛라운지 ·','앉기:소파|의자|좌석; 마시기:음료 바|음료바; 컵 씻기:싱크; 정산:정산기'),
('B2',r'^기사장비창고','장비·유니폼:락커; 차 닦기:차량 관리 카트'),
('B1',r'^남자 화장실|^직원 화장실\(남',WCM.replace('들어가도 밖에서 안 보임:가림벽|screen','들어가도 밖에서 안 보임:가림벽|screen|칸막이')),
('B1',r'^여자 화장실|^직원 화장실\(여',WCF.replace('들어가도 밖에서 안 보임:가림벽|screen','들어가도 밖에서 안 보임:가림벽|screen|칸막이')),
('B1~9F','^장애인·가족|^가족 화장실',WCA.replace('자동문|slide|문','자동문|slide|문|turn')),
('8F~17F','^장애인',WCA),
('1F','^남자 화장실',WCM),('1F','^여자 화장실',WCF),
('2F~17F','^남자 화장실',WCM+'; 바닥 청소:청소칸카트&걸레 싱크'),('2F~17F','^여자 화장실',WCF),
('11F',r'^화장실\(남·여',WCM.replace('&거울','').replace('손 말리개','종이 타월').replace('휴지:휴지;','')),
('B1','고객 물품 보관함','빈 칸 고르고 돈 내기:여는 기계; 짐 내려놓고 정리:짐 정리; 넣고 잠그기:locker'),
('B1','수유실·유모차','앉아 젖 먹이기:booth; 가림:booth; 젖병 데우기·씻기:젖병&sink; 기저귀 갈기:changing|교환대; 냄새 안 나게 버리기:기저귀 밀폐; 손 씻기:sink&soap; 유모차 빌리기:대여 데스크&유모차'),
('B1','방재 분실','화재 신호 보기:guard; 장비 꺼내기:supply; 연기 속 들어가기:공기호흡기; 열쇠 찾기:keybox'),
('B1','청소·미화 창고','도구·세제 꺼내기:supply|clean; 물 받기·걸레 빨기:걸레 싱크; 나르기:clean'),
('B1',r'직원 탈의·휴게\(서\)','짐 넣기:locker; 가리고 갈아입기:갈아입는 칸; 거울 보기:거울; 유니폼 내놓기:빨래통; '+STAFF),
('B1',r'^직원 탈의실','짐 넣기:locker; 가리고 갈아입기:갈아입는 칸; 앉아 신 신기:벤치; 거울 보기:거울; 유니폼 내놓기:빨래통'),
('B1','^사무·보안','서류 일:office; 화면 감시:guard; 복사·출력:복합기; 서류 두기:rack; 물 마시기:정수기; 버리기:분리수거'),
('B1','검수장','내려서 받기:pallet; 무게 재기:scale; 뜯어 보기:검품대; 적고 표 붙이기:검수 확인대|pack; 손 씻기:손 씻는; 창고로 옮기기:trolley'),
('B1','냉장·냉동실','차게 하기:냉각기; 온도 보기·갇히면 알리기:온도 표시; 두껍게 입기:방한복; 꽂기:rack; 재고 세기:probe'),
('B1','상온 창고','꽂기:rack; 팔레트 끌기:팔레트 트럭; 높은 칸:발판; 재고 세기:probe'),
('B1','쓰레기·분리수거','나눠 버리기:분리수거; 음식물 따로:음식물; 누르기:press; 물청소:호스&배수'),
('B1','^직원 휴게실',STAFF+'; 자판기:vend'),
('B1','온라인 주문 담기','주문 보고 담기:주문 담는 수레&rack; 싸기:pack; 찬 것 싸기:보냉제; 송장 붙이기:pack'),
('B1','온라인 출고','수레에 싣기:pallet; 나가는 것 찍기:출고 확인대'),
('B1',r'^샤워·세탁|^샤워실','옷 벗기:벤치; 옷·수건 두기:수건; 씻기:샤워기|stall; 머리 말리기:머리 말리는; 세면:sink&soap; 젖은 것 내놓기:빨래통'),
('B1','세면·세탁|^샤워·세탁','빨기·말리기:washer; 세제 넣기:세제; 접기:접는 대; 모으기:빨래통'),
('B1','보충 창고','꽂기:rack; 높은 칸:발판; 매장으로 나르기:cartb|trolley'),('B1','^보드레 창고|^CR.*창고',STORE),
('B1','푸른장 마켓','수레·바구니 잡기:카트&바구니; 계산:addPOS&계산대; 싸기:포장대; 수레 돌려놓기:돌려놓는'),
('1F','^정문 홀','길 묻기:info|안내대; 기다리기:줄; 층 보기:안내판'),
('1F','^고객센터','묻고 접수:접수대; 앉아 기다리기:기다리는 의자; 유모차·휠체어 빌리기:유모차&휠체어; 잃은 물건 찾기:분실물'),
('1F','^수유실','앉아 젖 먹이기:recline; 가림:가림벽; 젖병 데우기:젖병; 기저귀 갈기:기저귀 가는|changing; 냄새 안 나게 버리기:기저귀 밀폐; 손 씻기:sink&soap'),
('1F','^방재센터','화면 감시:guard; 열쇠·비상 장비:keybox; 청소 도구:utility; 걸레 빨기:sink'),
('1F','전시 준비','들여오기:trolley; 포장 풀기:작업대; 두기:supply; 높은 칸:발판'),
('1F','람보르기니 쇼룸','차 보기:전시차'),('1F','쇼룸 상담','접수:접수대; 앉아 상담:탁자&의자; 색·가죽 견본 보기:sample'),
('1F','^영화관 로비','표 사기:ticket|kiosk; 앉아 기다리기:bank; 표 보이고 들어가기:표 확인대'),('1F','^2관 앞','앉아 기다리기:bench; 표 보이고 들어가기:표 확인대'),
('1F','영화관 서쪽 나가는 길','안경 돌려주기:안경; 음료 붓고 버리기:음료 붓고'),
('1F','영화관 비품 창고','청소 수레 꺼내기:clean; 물 받기·걸레 빨기:걸레 싱크; 비품 두기:rack'),('1F','영화관 직원 사무','근무표·정산:office; 옷·물건 넣기:stock; 물 마시기:정수기'),
('1F','매점 창고',STORE),('1F','영화관 안전용품','두기:supply|rack'),
('2F~5F,8F~10F','^매장 창고',STORE),('6F','^매장 창고',STORE),
('2F~6F',r'^창고\(','받아 꽂기:rack|선반; 뜯고 검수:작업대; 높은 칸:발판'),
('2F~6F,8F~10F','직원 뒷방',BACK),('7F','직원 뒷방','받아서 나누기:작업대|검사; 두기:선반; 높은 칸:발판; 가게로 나르기:수레|cart; 음식물 버리기:음식물; 상자 버리기:분리|recy'),('2F~13F','짧은 휴게|주방 직원 휴게',STAFF),
('2F','VIP 상담실','가리고 들어가기:가림벽; 앉아 상담:상담 탁자&의자; 꺼내 보여 주기:보안 수납; 차 내기:pantry; 걸쳐 보기:거울'),
('6F','^패밀리 라운지','앉기:sofa; 놀기:toys; 이유식 데우기:이유식; 유모차 두기:유모차; 짐 넣기:locker; 버리기:recy'),
('6F,7F','^수유실','가리고 젖 먹이기:nursing; 젖병 데우기:젖병; 기저귀 갈기:diaper; 버리기:밀폐함; 손 씻기:손 씻는; 도움 부르기:비상|문 달림'),
('6F','^가족 휴게실','앉기:sofa; 먹기:table; 물:정수기; 유모차 두기:유모차; 버리기:recy'),
('10F','^서점$','고르기:bookw; 앉아 읽기:벤치; 계산:계산대&스캐너; 주문 책 찾기:주문 책'),
('10F','^취미·악기','고르기:gui; 쳐 보기:시연&의자; 줄 갈기·수리:수리 작업대&튜너; 계산:계산대'),
('10F','^반려동물 1','접수:접수; 기다리기:기다리는 칸; 목욕:목욕대&수건; 말리기:드라이어; 자르기:미용대&이발기; 계산:계산대; 버리기:비|털'),
('10F','^반려동물 2','고르기:shelf; 입어 보기:하네스; 계산:계산대; 손 소독:소독'),
('10F','^문구','고르기:shelf; 써 보기:시험대; 계산:계산대; 포장:포장'),
('11F','작은 전시실|큰 전시실|미디어','표 찍기:입장표; 보기·앉기:의자|유리 진열대; 온습도 지키기:온습도'),
('11F','아트숍','고르기:shelf|책장; 계산:계산대; 포장:포장'),
('12F','전시실','표 찍기|앉아 보기:관람|의자|매표'),
('12F','수장고','들여오기:수레; 상태 보기:상태 검사; 싸기:보존지; 걸어 두기:걸이; 온습도 지키기:항온; 높은 칸:사다리'),
('13F','^문화홀','표·안내지:프로그램; 앉기:객석; 말하기:마이크; 소리·빛 맞추기:조정석; 분장:분장대|거울 탁자; 옷 걸기:옷걸이; 휠체어로 무대 오르기:경사로'),
('13F','요리 교실','앞치마:앞치마; 손·재료 씻기:개수대; 시범 보기:시범대; 익히기:인덕션&후드; 굽기:오븐; 두기:냉장고; 설거지:식기세척기; 버리기:음식물·일반'),
('13F','^강좌실 [124]','앉기:의자; 보기:화면; 가르치기:강사; 교재 두기:교구장|책장'),('13F','^강좌실 3','앉기:의자; 가르치기:시범 탁자; 만들기:모둠 탁자&점토; 씻기:씻는 곳; 말리기:말리는 선반'),
('13F','문화센터 안내','접수:접수대; 회원증 읽기:리더; 앉아 기다리기:벤치; 교재 두기:서류'),
('14F','탈의실','짐 넣기:locker; 가리고 갈아입기:booth; 앉아 신 신기:bench; 거울 보기:vanity|거울; 손 씻기:sink; 유니폼 내놓기:equip'),
('14F','수면','눕기:recliner; 덮기:담요; 쓴 담요 내놓기:쓴 것 통; 물 마시기:steel'),('14F','안마','안마 받기:massage; 앉기:sofa; 물 마시기:steel'),
('14F','커피','커피 내리기:steel; 앉기:sofa&table'),
('14F','^직원 식당','받기:배식; 앉아 먹기:table&chair; 물:음수대; 돌려주기:퇴식대'),
('15F','팀','책상 일:desk&chair; 복사·출력:복합기|복사|헤드셋; 서류 두기:cabinet'),
('15F','시설 당직','당직:당직 책상; 서버 돌리기:서버; 정전 버티기:UPS; 불 끄기:소화 약제; 고치기:공구'),
('15F','안전·보안 보조실','화면 감시:관제 책상; 무전:무전기; 다친 사람 눕히기:처치 침대; 치료:약장; 손 씻기:손 씻는'),
('15F','회의실','앉기:회의 의자; 보기:화면; 말하기:집음기'),('15F','점장실','책상 일:점장 책상; 손님 맞기:소파; 결재:도장'),
('15F','비서','손님 맞기:방문증; 앉아 기다리기:대기 의자'),('15F','입구 홀','찍고 들어가기:게이트'),('15F','문서고','찾기:서가; 복사:복합기; 없애기:파쇄기'),
('15F','탕비실','물:정수기; 씻기:싱크; 두기:냉장고; 커피:커피; 버리기:분리수거'),
('16F','직원 휴게','옷 넣기:사물함; 쉬기:table|의자|chair; 데우기:전자레인지; 물:정수기'),
('17F','VIP 라운지','맞기:안내 데스크; 앉기:소파; 차 내기:차 서비스; 듣고 보기:TV'),
('17F','룸 전실','기다리기:벤치; 겉옷 걸기:코트'),('17F','룸 B','앉아 상담:소파; 걸어 두기:옷 레일; 비춰 보기:거울'),
('17F','프라이빗 룸 팬트리','잔 씻기:개수대; 차게:냉장; 커피:커피; 버리기:쓰레기'),
('1F','^서쪽 EV 홀','앉아 기다리기:의자; 심장 멎은 사람 살리기:심장충격기'),('2F~17F','^코어 A hall','심장 멎은 사람 살리기:심장충격기'),('B1','둘레 복도','심장 멎은 사람 살리기:심장충격기'),
]
# 옷·신발 매장: 진열 → 입어 보기/신어 보기 → 거울 → 계산 → 포장
SHOP={'옷':'고르기:행거|옷|rail|rack|wall|table|gondola|shelf|매대|진열; 입어 보기:fitKit; 비춰 보기:거울; 계산:tillKit; 포장:수납|case|포장',
      '신':'고르기:신발|선반|진열|shelf; 신어 보기:신어; 비춰 보기:거울|바닥; 계산:tillKit'}
CLOTHES={'2F':'해외 명품 [AGE]|해외 명품 D','3F':'여성 컨템포러리(?! 7)','4F':'란제리|캐주얼|데님|영패션(?! 3)','5F':'.','6F':'^아동복'}
SHOES={'3F':'슈즈','5F':'스포츠|골프 2$','6F':'아동 신발'}
FIX=[('2F',r'해외 명품 A\(앵커\)$'),('3F',r'^여성 컨템포러리\(앵커\)$'),('4F','^캐주얼 2$'),('5F','^남성 정장 2$')]
def ins(x,y,r):
    c=False;j=len(r)-1
    for i in range(len(r)):
        a,b=r[i];d,e=r[j]
        if (b>y)!=(e>y) and x<(d-a)*(y-b)/(e-b)+a:c=not c
        j=i
    return c
def things(k,z,after):
    T=[]
    for i in N[k]['items']:
        if i['src']=='more' and not after:continue
        q=z['r']
        if i.get('at'):
            if i['at']==z['n']:T.append(i['label'])
            continue
        if i['src']=='more': hit=i['room']==z['n'] and z['box'][0]-.4<=i['x']<=z['box'][2]+.4 and z['box'][1]-.4<=i['y']<=z['box'][3]+.4
        else: hit=any(ins(i['x'],i['y'],r) for r in q) or (z['box'][0]-.25<=i['x']<=z['box'][2]+.25 and z['box'][1]-.25<=i['y']<=z['box'][3]+.25 and (i['room']==z['n'] or z['a']<12 or i['src']=='up'))
        if hit:T.append(' '.join([str(i['label']),str(i['kind'])]+i.get('fac',[])))
    for f,p,t,_ in BUILT:
        if k in fl(f) and re.search(p,z['n']):T+=t.split()
    return T
rows=OrderedDict();cover=set()
def run(k,z,spec,what=''):
    A,B=things(k,z,False),things(k,z,True);out=[]
    for s in spec.split(';'):
        name,need=s.strip().split(':',1)
        miss=lambda T:[n for n in need.split('&') if not any(re.search(n,t) for t in T)]
        a,b=miss(A),miss(B);out.append((name,need,a,b,[t for t in dict.fromkeys(B) if any(re.search(n,t) for n in need.split('&'))][:3]))
    rows.setdefault(k,[]).append((z,what,out));cover.add((k,z['n'],tuple(z['box'])))
for f,p,spec in S:
    for k in fl(f):
        L=[z for z in N[k]['rooms'] if re.search(p,z['n'])]
        if not L and '~' not in f and ',' not in f:print('!! 방을 못 찾음',k,p)
        for z in L:run(k,z,STORE if p==r'^창고\(' and z['a']<10 else spec) # 10㎡ 안 되는 창고는 뒷방 작업대를 같이 씀
for src,kind in((CLOTHES,'옷'),(SHOES,'신')):
    for k,p in src.items():
        for z in N[k]['rooms']:
            if z['t'] in('shop','lux') and re.search(p,z['n']):run(k,z,SHOP[kind],kind+' 매장')
for k,p in FIX:
    for z in N[k]['rooms']:
        if re.search(p,z['n']):run(k,z,'줄이고 고치기 접수:수선','수선(그 층 전체)')
for k in ['8F','9F']:
    for z in N[k]['rooms']:
        if z['t']=='shop':run(k,z,'고르기·만져 보기:.; 계산·포장:tillKit','매장')
for k in ['2F']:
    for z in N[k]['rooms']:
        if z['t']=='jew':run(k,z,'보여 주기:상담 탁자; 앉기:의자; 걸쳐 보기:거울; 계산:tillKit','보석 매장')
for z in N['1F']['rooms']:
    if '화장품' in z['n'] or '명품' in z['n'] and z['t']=='방':run('1F',z,'고르기:.; 계산:addPOS','매장')
print('층    방    단계   안 됨(전)  안 됨(후)')
T=[0,0,0,0]
for k in FL:
    R=rows.get(k,[]);n=sum(len(o) for *_,o in R);a=sum(bool(s[2]) for *_,o in R for s in o);b=sum(bool(s[3]) for *_,o in R for s in o)
    T=[T[0]+len(R),T[1]+n,T[2]+a,T[3]+b];print(f'{k:4}{len(R):5}{n:7}{a:10}{b:10}')
    for z,w,o in R:
        for s in o:
            if s[3]:print('    X',z['n'],'·',s[0],'— 없음:',' , '.join(s[3]))
print(f'모두{T[0]:5}{T[1]:7}{T[2]:10}{T[3]:10}')
# 새로 넣은 물건끼리·붙박이와 겹침(벽걸이·휴지걸이·위생함은 칸 안이라 뺌)
bad=0
for k in FL:
    M=[i for i in N[k]['items'] if i['src']=='more' and i['kind'] not in('paper','pad','dry','cooler','mop','burner')]
    O=[i for i in N[k]['items'] if not i.get('mark') and i['kind'] not in('paper','pad') and isinstance(i.get('h',1),(int,float)) and i.get('h',1)>.05 and not re.search('queue|turn|park|zone|sign|hood|rail|drain|guide|screen$|curtain',str(i['kind']))]
    for i in M:
        for o in O:
            if o is i:continue
            a,b=i['b'],o['b']
            if a[0]<b[2]-.05 and a[2]>b[0]+.05 and a[1]<b[3]-.05 and a[3]>b[1]+.05:
                q=o.get('poly')
                if q and len(q)>2 and not any(ins(a[0]+(a[2]-a[0])*(u+.5)/8,a[1]+(a[3]-a[1])*(v+.5)/8,q) for u in range(8) for v in range(8)):continue
                if isinstance(i.get('face'),(int,float)) :continue
                bad+=1;print('    겹침',k,i['room'],i['label'],'↔',o['label'],[round(v,2) for v in a])
print('새 물건 겹침',bad,'· 새 삼각형',{k:N[k]['tri']['more'] for k in FL if N[k]['tri']['more']})
if '--표' in sys.argv:
    p=opt('--표','');os.makedirs(os.path.dirname(p),exist_ok=True)
    L=['# 시설 작동표 — 방마다 하는 일이 놓인 물건으로 정말 되나 (12/25)','',
    '`python3 tools/facility_check.py --표 lab/gpt/in/시설_작동표.md` 가 자료로 만든 표. 음식 매장·주방·중정 카페는 다른 표. **O** 원래 됨 · **채움** 이번에 물건을 넣어 됨 · **X** 아직 안 됨.','',
    '붙박이 근거: '+' / '.join(f'{f} {p.strip("^")} = {t} ({w})' for f,p,t,w in BUILT),'',
    '|층|방|하는 일 순서와 필요한 물건|3D에 있는 것|전에 없던 것|지금|','|-|-|-|-|-|-|']
    same=OrderedDict()
    for k in FL:
        for z,w,o in rows.get(k,[]):
            key=(re.sub(r'\d','#',z['n']) if k not in('B1','1F') else z['n'],w,json.dumps([(s[0],s[1],s[2],s[3]) for s in o],ensure_ascii=False));same.setdefault(key,[]).append((k,z,w,o))
    for g in same.values():
        k,z,w,o=g[0];ks=list(dict.fromkeys(q[0] for q in g));nm=' · '.join(list(dict.fromkeys(q[1]['n'] for q in g))[:4])+(f' 외 {len(g)-4}곳' if len(set(q[1]['n'] for q in g))>4 else '')
        f=lambda t:t.replace('|','/').replace('&',' + ')
        L.append('|'+'|'.join([','.join(ks),f(nm)+(f' ({w})' if w else ''),' → '.join(f'{i+1} {s[0]}[{f(s[1])}]' for i,s in enumerate(o)),f('; '.join(dict.fromkeys(t[:24] for s in o for t in s[4]))),f('; '.join(f'{i+1} '+' + '.join(s[2]) for i,s in enumerate(o) if s[2])) or '-',' '.join(f'{i+1}'+('X' if s[3] else '채움' if s[2] else 'O') for i,s in enumerate(o))])+'|')
    open(p,'w').write('\n'.join(L)+'\n')
sys.exit(1 if T[3] or bad else 0)
