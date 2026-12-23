#!/usr/bin/env python3
"""8층 리빙 상품 자료 만들기 → 자료_8F_상품.txt (9층 자료_9F_상품.txt 와 같은 꼴).
8층은 부장 상품 목록이 없어서, 매장 브랜드 정체성(docs/dept/브랜드정체성/8F_*.json)의 콘셉트를 따라
'모양 × 재질' 낱말 표로 상품을 짓는다. 한 상품 = (종류, 모양, 재질) — 층 전체에서 한 번만 씀.
색은 이름에 넣지 않음(색만 바꾼 것은 새 상품이 아님) → 같은 매대 안 모양은 다 다르고, 층 전체에서 (모양·재질) 짝이 겹치지 않음.
쓰는 법: python3 상품_만들기.py   (늘 같은 결과) — 그다음 python3 매대표_만들기.py
D38 Duet 2026-12-23."""
import os, random, collections
H = os.path.dirname(os.path.abspath(__file__))
def L(s): return [tuple(x.strip().split('|')) for x in s.strip().split('\n') if x.strip()]

# ---------- 종류(모양 · 재질 · 표현) ----------
# 표현: 4 = 납작·단순(그림 4x4), 3 = 컵·그릇·작은 기계(그림 3x3), T = 입체 + 재질(가구·천·상자)
CAT = {}
def cat(k, 표현, 모양, 재질, 색): CAT[k] = dict(표현=표현, 모양=L(모양), 재질=L(재질), 색=L(색))
KCOL = '''모래 흰색|sand white
바다 청록|sea teal
연한 이끼색|pale moss
굴 껍데기 회색|oyster gray
짙은 쪽빛|deep indigo
꿀 호박색|honey amber
녹슨 적갈|rust brown
안개 하늘|mist blue
먹 검정|ink black
분홍 흙빛|pink clay'''
KMAT = '''두 겹 테 석기|double-rim stoneware|모래색에 바다 청록 테:sand body with sea teal rim;굴 회색에 쪽빛 테:oyster gray body with indigo rim
재유 석기|ash-glazed stoneware|연한 이끼색:pale moss;재 회색:ash gray
바다 유약 석기|sea-glaze stoneware|바다 청록:sea teal;짙은 쪽빛:deep indigo
물레 자국 도기|wheel-ridged earthenware|흙 갈색:earth brown;분홍 흙빛:pink clay
거친 모래 흙|gritty sand clay|모래 흰색:sand white;꿀 호박색:honey amber
흑유 석기|black tenmoku stoneware|먹 검정:ink black;녹슨 적갈:rust brown tenmoku
분청 흙|white-slip buncheong clay|흰 분장 회색:white slip over gray
반유광 백자|satin white porcelain|흰색:white;안개 하늘:mist blue celadon tint'''
cat('K접시', '4', '''둥근 평접시|round flat plate
테 넓은 접시|wide-rim plate
오목한 파스타 접시|shallow pasta plate
팔각 접시|octagonal plate
네모 접시|square plate
긴 직사각 접시|long rectangular plate
타원 접시|oval plate
꽃잎 테 접시|petal-edge plate
나뭇잎 접시|leaf-shaped plate
물결 테 접시|wavy-rim plate
굽 높은 접시|footed plate
양 손잡이 접시|plate with two lug handles
세 칸 나눈 접시|three-section divided plate
작은 앞접시|small side plate
돌 모양 접시|pebble-shaped irregular plate
반달 접시|half-moon plate
육각 접시|hexagonal plate
가장자리 올린 쟁반 접시|tray plate with raised edge''', KMAT, KCOL)
cat('K볼', '3', '''국 대접|deep soup bowl
낮은 넓은 볼|wide low bowl
밥공기|rice bowl
굽 달린 볼|footed bowl
주둥이 달린 볼|bowl with pouring lip
손잡이 볼|bowl with side handle
종지|tiny dipping dish
나팔 모양 볼|flared trumpet bowl
안쪽 꺾인 볼|bowl with inward rim
네모 볼|square bowl
뚜껑 있는 볼|lidded bowl
물결 겉면 볼|bowl with fluted outside
샐러드 큰 볼|large salad bowl
두 귀 볼|bowl with two ear handles''', KMAT, KCOL)
cat('K머그', '3', '''곧은 원통 머그|straight cylinder mug
배 부른 머그|round-belly mug
고리 큰 머그|mug with big loop handle
손잡이 없는 머그|handleless mug
받침 붙은 머그|mug with attached saucer foot
뚜껑 머그|lidded mug
네모 손잡이 머그|mug with square handle
아래 좁은 머그|tapered mug
수프 머그|wide soup mug
두 손잡이 머그|two-handle mug
깊은 홈 머그|deeply grooved mug
낮고 넓은 머그|low wide mug''', KMAT, KCOL)
cat('K컵', '3', '''작은 물컵|small tumbler cup
에스프레소 잔|espresso cup with saucer
국화 무늬 컵|cup with pressed chrysanthemum pattern
소주잔|tiny shot cup
굽 달린 잔|footed cup
대나무 마디 컵|bamboo-node cup
허리 잘록 컵|cinched waist cup
층 쌓은 컵 세트|stacking cup set
라테 잔|latte bowl cup
막걸리 사발|wide makgeolli cup
두 겹 벽 컵|double-wall cup
홈 줄 컵|ribbed cup
바닥 둥근 컵|round-bottom cup''', KMAT, KCOL)
cat('K찻잔', '3', '''낮은 찻잔과 받침|low teacup with saucer
높은 찻잔과 받침|tall teacup with saucer
꽃잎 찻잔|petal teacup
작은 녹차 잔|small green tea cup
뚜껑 찻잔|lidded tea cup
손잡이 고리 찻잔|teacup with ring handle
나팔 찻잔|flared teacup
네모 받침 찻잔|teacup on square saucer
찻잔 두 개 상자|boxed pair of teacups
조롱박 찻잔|gourd-shaped teacup''', KMAT, KCOL)
cat('K찻주전자', '3', '''둥근 찻주전자|round teapot
옆 손잡이 다관|side-handle teapot
높은 찻주전자|tall teapot
납작한 찻주전자|flat teapot
위 손잡이 찻주전자|top-handle teapot
거름망 든 찻주전자|teapot with strainer insert
찻주전자와 데움 받침|teapot on warmer stand
숙우(물 식힘 그릇)|water cooling pitcher''', KMAT, KCOL)
cat('K커피', '3', '''원뿔 드리퍼|cone dripper
구멍 셋 드리퍼|three-hole flat dripper
드리퍼와 서버|dripper with carafe
물 따르는 주전자|pour-over kettle
원두 단지|coffee bean canister
우유 저그|milk jug
드리퍼 받침대|dripper stand
작은 계량 숟가락 그릇|measuring scoop dish''', KMAT, KCOL)
cat('K냄비', '3', '''뚝배기|earthen pot ttukbaegi
두 귀 토기 냄비|clay casserole with two ears
밥 짓는 흙솥|clay rice pot
오븐 그릇|oven baking dish
낮은 전골 냄비|shallow hot-pot dish
찜 그릇|steaming bowl with lid
수프 단지|soup tureen
작은 1인 냄비|single-serve clay pot''', KMAT, KCOL)
cat('K선물', 'T', '''접시 두 장 선물 상자|gift box with two plates
머그 두 개 선물 상자|gift box with two mugs
밥공기 국대접 세트 상자|gift box rice and soup bowls
찻잔 세트 나무 상자|wooden box tea set
수저받침 다섯 개 상자|gift box five chopstick rests
종지 넷 상자|gift box four dipping dishes
1인 식기 상자|one-person tableware box
신혼 식기 큰 상자|large newlywed tableware box''', '''천 리본 묶음|cloth ribbon tied
종이 끈 묶음|paper twine tied
나무 뚜껑|wooden lid
창 달린 상자|window box''', KCOL)
cat('K화병', '3', '''목 긴 화병|long-neck vase
둥근 달항아리|round moon jar
납작 화병|flat flask vase
원통 화병|cylinder vase
한 송이 작은 화병|bud vase
두 귀 항아리|two-handle jar
입 넓은 화병|wide-mouth vase
조롱박 화병|gourd vase
구멍 여러 개 꽃꽂이|multi-hole flower frog vase
기울어진 화병|tilted vase''', KMAT, KCOL)
cat('K큰접시', '3', '''지름 큰 벽걸이 접시|large display charger plate
대형 타원 생선 접시|large oval fish platter
큰 받침 달린 케이크 접시|large cake stand
두 단 접시 탑|two-tier serving stand
큰 나무 결 접시|large plank-like platter''', KMAT, KCOL)
cat('K상차림', '3', '''수저받침|chopstick rest
수저 한 벌|spoon and chopsticks pair
식탁 매트|table mat
물병|water carafe
양념 단지|seasoning jar
촛대|candle holder
냅킨 고리|napkin ring
작은 꽃 한 송이 병|single flower bottle''', '''석기|stoneware
놋|brass
리넨|linen
나무|wood''', KCOL)
cat('K유리컵', '3', '''곧은 물컵|straight water glass
낮은 위스키 잔|low rocks glass
다리 긴 와인 잔|stemmed wine glass
다리 없는 와인 잔|stemless wine glass
샴페인 잔|champagne flute
맥주 잔|beer glass
물결 잔|wavy glass
각진 잔|faceted glass
작은 주스 잔|small juice glass
층 쌓는 잔|stackable glass
손잡이 유리 머그|glass mug with handle
둥근 금붕어 잔|round fishbowl glass''', '''맑은 유리|clear glass
기포 든 유리|seeded bubble glass
간유리|frosted glass
연한 색유리|lightly tinted glass
손으로 분 두꺼운 유리|thick hand-blown glass''', '''맑음|clear
연한 호박|light amber
연한 초록|light green
연한 회색|smoke gray
연한 하늘|pale blue''')
# TAVIRUM — 팔각 무쇠·올리브나무 손잡이 대장간 조리도구
TCOL = '''무쇠 검정|cast iron black
올리브나무 결|olive wood grain
두드린 구리|hammered copper
무광 강철|matte steel
짙은 녹색 법랑|forest enamel
크림 법랑|cream enamel
붉은 법랑|red enamel'''
TMAT = '''두드린 무쇠|hammered cast iron|무쇠 검정:black;올리브나무 손잡이:with olive wood handle
팔각 무쇠|octagonal cast iron|무쇠 검정:black;올리브나무 손잡이:with olive wood handle
법랑 입힌 무쇠|enameled cast iron|짙은 녹색 법랑:forest green enamel;크림 법랑:cream enamel;붉은 법랑:red enamel
탄소강|carbon steel|짙은 회색 강철:dark blued steel
구리 바닥 강철|copper-base steel|강철과 구리 띠:steel with copper band
세 겹 스테인리스|tri-ply stainless steel|무광 강철:brushed steel'''
cat('T냄비', '3', '''두 손잡이 냄비|two-handle stockpot
낮은 전골 냄비|shallow braiser
높은 곰솥|tall stock pot
뚜껑 둥근 오븐 냄비|round dutch oven
타원 오븐 냄비|oval dutch oven
1인 작은 냄비|single-serve pot
밥솥 냄비|rice cooking pot
찜기 겹 냄비|pot with steamer insert''', TMAT, TCOL)
cat('T소스팬', '3', '''긴 손잡이 소스팬|long-handle saucepan
주둥이 소스팬|saucepan with pour spout
우유 팬|milk pan
작은 버터 팬|small butter warmer
뚜껑 소스팬|lidded saucepan
깊은 소테 팬|deep saute pan''', TMAT, TCOL)
cat('T프라이팬', '3', '''둥근 프라이팬|round frying pan
깊은 웍|deep wok
계란말이 네모 팬|square omelet pan
작은 계란 팬|small egg pan
두 손잡이 팬|two-handle skillet
크레페 팬|flat crepe pan
구멍 뚫린 볶음 팬|perforated stir pan''', TMAT, TCOL)
cat('T그릴팬', '3', '''줄무늬 그릴팬|ridged grill pan
네모 그릴판|square griddle
양면 그릴 판|reversible griddle plate
누름 뚜껑 그릴|grill press with lid
생선 굽는 타원 팬|oval fish grill pan''', TMAT, TCOL)
TWOOD = '''올리브나무|olive wood
호두나무|walnut
단풍나무 끝결|maple end grain
대나무 합판|bamboo laminate
흑단 손잡이 강철|ebony-handled steel
두드린 강철|hammered steel'''
cat('T도마', '4', '''둥근 도마|round board
손잡이 달린 도마|paddle board with handle
긴 빵 도마|long bread board
홈 파인 고기 도마|carving board with juice groove
작은 과일 도마|small fruit board
끝결 바둑판 도마|checkerboard end-grain board
치즈 판|cheese serving board
접는 도마|folding board''', '''올리브나무|olive wood
호두나무|walnut
단풍나무|maple
대나무|bamboo
아카시아|acacia''', TCOL)
cat('T칼', '4', '''셰프 칼|chef knife
빵 칼|serrated bread knife
과도|paring knife
산토쿠 칼|santoku knife
고기 써는 긴 칼|carving knife
뼈 칼|boning knife
채소 네모 칼|nakiri vegetable knife
치즈 칼|cheese knife
칼 세 자루 묶음|three-knife set
작은 손도끼 칼|small cleaver''', '''다마스커스 무늬 강철|damascus steel with olive handle
두드린 탄소강|hammered carbon steel
검은 날 강철|black-blade steel
통 강철|one-piece stainless steel''', TCOL)
cat('T조리도구', '4', '''나무 뒤집개|turner spatula
구멍 국자|slotted ladle
국자|soup ladle
거품기|balloon whisk
집게|kitchen tongs
나무 주걱|wooden spoon
고무 주걱|silicone spatula
면 건지개|pasta server
체망|mesh strainer
감자 으깨개|potato masher
강판|box grater
붓|basting brush
계량컵|measuring cup
계량 숟가락 고리|measuring spoon ring
밀대|rolling pin
깔때기|funnel
병따개|bottle opener
마늘 다지개|garlic press''', '''올리브나무 손잡이 강철|steel with olive handle
통 강철|all steel
올리브나무|olive wood
구리|copper
검은 실리콘과 강철|black silicone and steel''', TCOL)
cat('T수저', '4', '''숟가락 젓가락 한 벌|spoon and chopsticks set
포크 나이프 한 벌|fork and knife set
디저트 포크|dessert fork
티스푼|teaspoon
버터 나이프|butter knife
샐러드 집게 수저|salad servers
케이크 서버|cake server
꼬마 숟가락|baby spoon
수저통|cutlery holder
젓가락 받침 세트|chopstick rest set''', '''무광 강철|matte steel
두드린 놋|hammered brass
올리브나무|olive wood
나무 손잡이 강철|wood-handled steel''', TCOL)
cat('T후추', '3', '''높은 후추 갈이|tall pepper mill
낮은 소금 갈이|short salt mill
후추 소금 짝|pepper and salt pair
손잡이 돌리는 갈이|crank grinder
절구와 공이|mortar and pestle
양념 통 셋|three spice jars''', '''올리브나무|olive wood
무쇠|cast iron
대리석|marble
호두나무|walnut''', TCOL)
cat('T앞치마', 'T', '''가슴 앞치마|bib apron
허리 앞치마|waist apron
십자 끈 앞치마|cross-back apron
오븐 장갑|oven mitt
냄비 받침 장갑|pot holder pad
행주 세 장|three tea towels
팔 토시|sleeve covers''', '''두꺼운 캔버스|heavy canvas
리넨|linen
가죽 끈 캔버스|canvas with leather straps
누빈 면|quilted cotton''', '''올리브 초록|olive green
흙 갈색|earth brown
먹 검정|charcoal
리넨 생지|natural linen''')
cat('T선물', 'T', '''칼과 도마 상자|knife and board gift box
팬 둘 상자|two-pan gift box
조리도구 다섯 묶음|five-utensil gift bundle
후추 갈이 짝 상자|mill pair gift box
캠핑 무쇠 세트 상자|camping cast iron set box
앞치마와 장갑 상자|apron and mitt gift box''', '''나무 상자|wooden crate
검은 종이 상자|black paper box
캔버스 두루마리|canvas roll''', TCOL)
cat('T계절', '3', '''김장 큰 대야|large kimchi basin
군고구마 냄비|sweet potato roasting pot
화로 위 석쇠|tabletop grill grate
캠핑 주전자|camping kettle
캠핑 컵 걸이 세트|camping cup set
떡 찌는 시루|rice cake steamer''', '''두드린 무쇠|hammered cast iron|무쇠 검정:black;올리브나무 손잡이:with olive wood handle
법랑|enamel
알루미늄 두꺼운|thick aluminum
구리|copper''', TCOL)
# HERVINOX — 모서리 크게 둥근 네모 몸통 + 앞면 점 하나 다이얼
HCOL = '''우유 흰색|milk white
모래 베이지|sand beige
쑥색|sage green
연한 하늘|soft sky
무광 먹색|matte charcoal
버터 노랑|butter yellow'''
HMAT = '''무광 몸통|matte shell
유리 문|glass front
스테인리스 띠|steel band
나무 결 손잡이|wood-grain handle'''
cat('H믹서', '3', '''탁상 믹서|countertop blender
손 믹서|hand stick blender
반죽 믹서|stand mixer
작은 착즙기|small juicer
다지기|mini chopper
두유 제조기|soy milk maker''', HMAT, HCOL)
cat('H밥솥', '3', '''여섯 인분 밥솥|six-cup rice cooker
세 인분 밥솥|three-cup rice cooker
압력 밥솥|pressure rice cooker
죽 끓이는 작은 솥|small porridge cooker
찜 솥|electric steamer''', HMAT, HCOL)
cat('H에어', '3', '''서랍 에어프라이어|drawer air fryer
창 달린 에어프라이어|air fryer with window
두 서랍 에어프라이어|dual drawer air fryer
오븐형 에어프라이어|oven-style air fryer
작은 원통 에어프라이어|small round air fryer''', HMAT, HCOL)
cat('H전자', '3', '''작은 전자레인지|compact microwave
오븐 겸 전자레인지|microwave oven combo
스팀 오븐|steam oven
미니 오븐|mini toaster oven
문 아래로 여는 오븐|drop-door oven''', HMAT, HCOL)
cat('H주전자', '3', '''둥근 전기 주전자|round electric kettle
가는 목 주전자|gooseneck kettle
온도 맞춤 주전자|temperature kettle
차 우리는 주전자|tea maker kettle
작은 여행 주전자|travel kettle''', HMAT, HCOL)
cat('H토스터', '3', '''두 칸 토스터|two-slot toaster
네 칸 토스터|four-slot toaster
샌드위치 굽개|sandwich press
와플 굽개|waffle maker
빵 굽는 작은 오븐|bread warmer oven''', HMAT, HCOL)
cat('H커피', '3', '''캡슐 없는 커피 기계|bean-to-cup coffee machine
드립 커피 기계|drip coffee maker
우유 거품기|milk frother
원두 갈이|coffee grinder
에스프레소 기계|espresso machine''', HMAT, HCOL)
cat('H인덕션', '3', '''한 구 인덕션|single induction plate
두 구 인덕션|double induction cooktop
전기 그릴판|electric griddle
전골 냄비 전기|electric hot pot''', HMAT, HCOL)
# NUAGEL — 부풀어 오른 구름 칸 퀼팅 구스다운 / SOMNÉREL — 실크 새틴, 초승달 곡선
NCOL = '''구름 흰색|cloud white
아이보리|ivory
연한 하늘|pale sky
연회색|light gray
버터 크림|butter cream
옅은 분홍|blush'''
SCOL = '''달빛 은회색|moon silver gray
짙은 남색|midnight navy
샴페인|champagne
옅은 라벤더|soft lavender
진주 흰색|pearl white
와인 자주|wine plum'''
NMAT = '''구름 칸 퀼팅 다운|cloud-quilted down
두툼한 거위털|thick goose down
리넨|washed linen
면 새틴|cotton sateen
가볍게 누빈 면|lightly quilted cotton'''
SMAT = '''실크 새틴|silk satin
얇은 실크|thin silk
초승달 누빔 새틴|crescent-stitched satin
텐셀 새틴|tencel satin'''
cat('N이불', 'T', '''겨울 두꺼운 이불|thick winter duvet
사계절 이불|all-season duvet
여름 얇은 이불|summer light quilt
아이 이불|child duvet
반 접어 쌓은 이불|half-folded stacked duvet
말아 묶은 이불|rolled tied duvet
이불 커버|duvet cover
침대 덮개|bedspread''', NMAT, NCOL)
cat('N베개', 'T', '''네모 베개|square pillow
긴 베개|long pillow
목 받침 베개|neck support pillow
낮은 베개|low pillow
몸 베개|body pillow
아이 베개|child pillow
베개 커버|pillowcase
여행 베개|travel pillow''', NMAT, NCOL)
cat('N담요', 'T', '''무릎 담요|lap blanket
소파 담요|sofa throw
술 달린 담요|fringed throw
두꺼운 니트 담요|chunky knit blanket
아이 담요|baby blanket
양면 담요|reversible blanket''', '''양모|wool
캐시미어 섞은|cashmere blend
극세사|microfleece
면 와플|cotton waffle''', NCOL)
cat('N쿠션', 'T', '''네모 쿠션|square cushion
긴 허리 쿠션|lumbar cushion
둥근 방석|round floor cushion
네모 방석|square seat cushion
원통 쿠션|bolster cushion
매듭 쿠션|knot cushion''', NMAT, NCOL)
cat('N시트', 'T', '''고무줄 깔개 시트|fitted sheet
평 시트|flat sheet
토퍼 덮개|mattress topper cover
매트 보호 패드|mattress protector pad
침대 치마|bed skirt''', NMAT, NCOL)
cat('N가방', 'T', '''이불 보관 가방|duvet storage bag
베개 보관 상자|pillow storage box
압축 보관 가방|vacuum storage bag
침대 밑 납작 상자|under-bed flat box
창 달린 보관 가방|storage bag with window''', '''부직포|nonwoven
면 캔버스|cotton canvas
투명 창 면|cotton with clear window''', NCOL)
cat('N토퍼', 'T', '''얇은 토퍼|thin topper
두꺼운 토퍼|thick topper
접는 토퍼|folding topper''', NMAT, NCOL)
cat('S이불', 'T', '''여름 실크 이불|summer silk quilt
가벼운 홑이불|light coverlet
반달 끝 침대 덮개|crescent-edged bedspread
이불 커버|duvet cover
접은 얇은 이불|folded thin quilt
누빈 이불|stitched quilt''', SMAT, SCOL)
cat('S베개', 'T', '''실크 베개 커버|silk pillowcase
초승달 목 베개|crescent neck pillow
낮은 실크 베개|low silk pillow
눈 가리개|sleep eye mask
머리끈 세 개|three hair scrunchies
수면 모자|sleep bonnet
작은 쿠션|small accent cushion''', SMAT, SCOL)
cat('S잠옷', 'T', '''긴 소매 잠옷 한 벌|long-sleeve pajama set
반소매 잠옷|short pajama set
잠옷 원피스|sleep dress
가운|robe
실내화|slippers''', SMAT, SCOL)
# 자주(인테리어 소품) — 생활 소품 두루
JCOL = '''무표백 면|unbleached cotton
밝은 오크|light oak
연회색|light gray
흰색|white
옅은 초록|pale green
베이지|beige'''
cat('J그릇', '3', '''밥공기|rice bowl
국그릇|soup bowl
반찬 접시|side dish plate
면기|noodle bowl
타원 찬기|oval side dish
머그|mug''', '''흰 도자기|white porcelain
멜라민|melamine
스테인리스|stainless steel''', JCOL)
cat('J바구니', '3', '''손잡이 장바구니|handled basket
뚜껑 바구니|lidded basket
네모 바구니|square basket
빨래 바구니|laundry basket
작은 과일 바구니|small fruit basket''', '''라탄|rattan
해초 엮음|woven seagrass
면 밧줄|cotton rope''', JCOL)
cat('J수건', 'T', '''세면 수건|face towel
목욕 수건|bath towel
발 매트|bath mat
손 수건|hand towel
머리 감싸개|hair wrap towel''', '''면 테리|cotton terry
와플 면|waffle cotton
거즈 면|gauze cotton''', JCOL)
cat('J수납', 'T', '''서랍 상자|drawer box
뚜껑 상자|lidded box
칸 나눈 정리함|divided organizer
접는 천 상자|folding fabric box
투명 신발 상자|clear shoe box''', '''종이|paper
천|fabric
플라스틱|plastic''', JCOL)
cat('J정리대', 'T', '''두 단 선반|two-tier rack
접시 꽂이|dish rack
수세미 받침|sponge holder
냄비 뚜껑 꽂이|lid holder
양념 선반|spice rack''', '''흰 강철|white steel
나무|wood
대나무|bamboo''', JCOL)
cat('J부엌', '3', '''밀폐 용기|airtight container
물병|water bottle
도시락|lunch box
쌀통|rice bin
행주|dish cloth
수세미|scrubber''', '''유리|glass
스테인리스|stainless
나무 뚜껑 유리|glass with wood lid''', JCOL)
cat('J조리', '4', '''국자|ladle
뒤집개|turner
집게|tongs
가위|kitchen scissors
채칼|slicer''', '''실리콘|silicone
나무|wood
스테인리스|stainless''', JCOL)
cat('J수저', '4', '''수저 한 벌|spoon chopstick set
나무 도마|cutting board
젓가락 다섯 벌|five chopstick pairs
어린이 수저|kids cutlery
수저통|cutlery holder
수저받침|chopstick rest''', '''대나무|bamboo
편백|hinoki wood
스테인리스|stainless''', JCOL)
cat('J침구', 'T', '''이불 커버|duvet cover
베개 커버|pillowcase
여름 이불|summer quilt
쿠션 커버|cushion cover
침대 패드|bed pad
낮잠 이불|nap blanket''', '''워싱 면|washed cotton
리넨 섞은|linen blend
거즈|gauze''', JCOL)
cat('J잠옷', 'T', '''긴 잠옷 한 벌|long pajama set
반팔 잠옷|short pajama
잠옷 바지|sleep pants
수면 양말|sleep socks
실내 가운|lounge robe''', '''면|cotton
거즈|gauze
기모 면|brushed cotton''', JCOL)
cat('J향', '3', '''디퓨저|reed diffuser
향초|scented candle
방향 주머니|sachet
무릎 담요|lap blanket
룸 스프레이|room spray
향 돌|scented stone''', '''유리병|glass bottle
도자기 통|ceramic jar
면|cotton''', JCOL)
# 가구 — BRYNKELD(짙은 호두나무 곡목·코냑 가죽), OAKSTEDT(밝은 오크, 각진 이음새)
BCOL = '''짙은 호두|dark walnut
코냑 가죽|cognac leather
짙은 초콜릿 가죽|chocolate leather
올리브 천|olive fabric
모래색 천|sand fabric'''
OCOL = '''밝은 오크|light oak
흰 비누칠 오크|white soaped oak
연한 회색 천|light gray fabric
귀리색 천|oat fabric
연한 청회 천|pale blue-gray fabric
먹색 천|charcoal fabric'''
BMAT = '''곡목 호두나무|bentwood walnut|짙은 호두:dark walnut
호두나무와 코냑 가죽|walnut and cognac leather|코냑 가죽:cognac leather;짙은 초콜릿 가죽:chocolate leather
호두나무와 올리브 천|walnut and olive fabric|올리브 천:olive fabric;모래색 천:sand fabric'''
OMAT = '''각진 밝은 오크|square-edged light oak|밝은 오크:light oak
비누칠 오크|soaped oak|흰 비누칠 오크:white soaped oak
오크와 천|oak and fabric|연한 회색 천:light gray fabric;귀리색 천:oat fabric;연한 청회 천:pale blue-gray fabric;먹색 천:charcoal fabric
오크와 흰 칠|oak and white lacquer|흰 칠과 오크:white lacquer with oak'''
cat('B소파', 'T', '''옆선 휘어 오른 3인 소파|three-seat sofa with rising curved arms
등 낮은 가죽 소파|low-back leather sofa''', BMAT, BCOL)
cat('B의자', 'T', '''흔들의자|rocking chair
라운지 의자와 발받침|lounge chair with ottoman
날개 등받이 의자|wingback chair
곡목 팔걸이 의자|bentwood armchair
둥근 등 의자|round-back chair
낮은 독서 의자|low reading chair''', BMAT, BCOL)
cat('B장', 'T', '''미닫이 낮은 장|low sliding-door cabinet
서랍 여섯 낮은 장|six-drawer low chest
다리 휜 레코드 장|curved-leg record cabinet
유리문 낮은 장|glass-door low cabinet''', BMAT, BCOL)
cat('B탁자', 'T', '''둥근 받침 하나 식탁|pedestal round dining table
세 다리 둥근 식탁|three-leg round table
둥근 낮은 차 탁자|round low coffee table
가죽 덮은 둥근 탁자|leather-top round table''', BMAT, BCOL)
cat('B등', '3', '''곡목 바닥 등|bentwood floor lamp
가죽 갓 탁상 등|leather-shade table lamp
놋 팔 벽등|brass arm wall lamp
둥근 유리 탁상 등|round glass table lamp
천 갓 낮은 등|fabric-shade low lamp
종 모양 펜던트 등|bell pendant lamp
촛불 모양 등|candle-style lamp
접는 팔 책상 등|folding arm desk lamp''', '''호두나무|walnut
놋|brass
검은 강철|black steel''', BCOL)
cat('B쿠션', 'T', '''가죽 네모 쿠션|leather square cushion
코듀로이 긴 쿠션|corduroy lumbar cushion
양모 둥근 쿠션|wool round cushion
술 달린 쿠션|tasseled cushion
누빈 원통 쿠션|quilted bolster''', '''짙은 천|dark fabric
가죽|leather
양모|wool''', BCOL)
cat('B소품', '3', '''가죽 잡지 꽂이|leather magazine rack
놋 촛대 셋|three brass candlesticks
호두나무 쟁반|walnut tray
돌 북엔드|stone bookends
탁상 시계|mantel clock
나무 새 조각|carved wooden bird
도자기 화병|ceramic vase
가죽 상자|leather box
작은 거울|small mirror
액자 둘|two picture frames''', '''짙은|dark
옛 느낌|aged
매끈한|smooth''', BCOL)
cat('B상담', '4', '''가죽 견본 고리|leather swatch ring
나무 견본 판|wood sample board
천 견본 책|fabric swatch book
의자 축소 모형|miniature chair model''', '''호두|walnut
코냑|cognac
올리브|olive''', BCOL)
cat('O소파', 'T', '''낮은 3인 소파|low three-seat sofa
모듈 소파|modular sofa
침대 되는 소파|sofa bed
나무 틀 소파|wood-frame sofa
ㄱ자 소파|corner sofa''', OMAT, OCOL)
cat('O옷장', 'T', '''두 문 옷장|two-door wardrobe
세 문 옷장|three-door wardrobe
미닫이 옷장|sliding-door wardrobe
거울 문 옷장|mirror-door wardrobe
위 열린 칸 옷장|wardrobe with open top cubby
아래 서랍 옷장|wardrobe with base drawers
걸이 열린 옷장|open hanging wardrobe
좁은 한 문 옷장|narrow single-door wardrobe
창살 문 옷장|slatted-door wardrobe
아이 낮은 옷장|low kids wardrobe''', OMAT, OCOL)
cat('O식탁', 'T', '''네모 4인 식탁|square four-seat table
긴 6인 식탁|long six-seat table
늘리는 식탁|extendable table
벤치 딸린 식탁|table with bench
둥근 모서리 식탁|rounded-corner table
접는 식탁|drop-leaf table''', OMAT, OCOL)
cat('O책상', 'T', '''서랍 책상|desk with drawers
벽 선반 책상|desk with wall shelf
높이 바뀌는 책상|height-adjustable desk
아이 책상|kids desk
작은 화장대 책상|small vanity desk''', OMAT, OCOL)
cat('O침대', 'T', '''낮은 퀸 침대|low queen bed
머리판 높은 침대|tall-headboard bed
서랍 침대|storage drawer bed
아이 침대|kids bed
수납 머리판 침대|bed with storage headboard''', OMAT, OCOL)
cat('O의자', 'T', '''라운지 의자|lounge chair
팔걸이 의자|armchair
흔들 등받이 의자|rocking armchair
낮은 천 의자|low upholstered chair
접는 나무 의자|folding wooden chair
등 높은 독서 의자|high-back reading chair''', OMAT, OCOL)
cat('O장', 'T', '''TV 낮은 장|low media cabinet
서랍 네 칸 장|four-drawer chest
열린 칸 낮은 장|open cubby low cabinet''', OMAT, OCOL)
cat('O책장', 'T', '''다섯 칸 책장|five-shelf bookcase
사다리 책장|ladder bookcase
칸막이 격자 책장|grid cube bookcase
문 반쪽 책장|half-door bookcase
좁고 높은 책장|tall narrow bookcase
낮은 두 칸 책장|low two-shelf bookcase
벽 고정 열린 선반|wall-mounted open shelf''', OMAT, OCOL)
cat('O작은가구', 'T', '''낮은 발받침|low footstool
협탁|bedside table
옷걸이 기둥|coat stand
신발 의자|shoe bench
옆 탁자|side table
작은 수레|small trolley''', OMAT, OCOL)
cat('O쿠션', 'T', '''네모 쿠션|square cushion
긴 쿠션|lumbar cushion
담요|throw blanket
둥근 방석|round seat pad
털 깔개|sheepskin throw
원통 쿠션|bolster cushion
매듭 쿠션|knot cushion
누빈 침대 덮개|quilted bed throw
술 달린 쿠션|tasseled cushion''', '''리넨|linen
양모|wool
면 니트|cotton knit''', OCOL)
cat('O소품', '3', '''오크 쟁반|oak serving tray
흰 도자기 원통 화병|white ceramic cylinder vase
흙빛 항아리 화병|earthy clay jar vase
천 표지 책 세 권|three cloth-bound books
버섯 갓 탁상 등|mushroom-shade table lamp
오크 기둥 탁상 등|oak column table lamp
작은 올리브 화분|small olive tree pot
몬스테라 화분|monstera pot
놋 촛대|brass candle holder
둥근 오크 벽시계|round oak wall clock
버들 바구니|willow basket
오크 사진 액자|oak picture frame
나무 볼|turned wooden bowl
기둥 양초 셋|three pillar candles
유리 물병과 잔|glass carafe and tumbler
돌 받침 향꽂이|stone incense holder
린넨 식탁 매트|linen place mat
세라믹 과일 볼|ceramic fruit bowl
마른 꽃 다발|dried flower bunch
나무 새 조각|carved wooden bird
작은 거울|small round mirror
탁상 달력 판|desk calendar block
펜 꽂이|pen cup
가죽 메모장|leather notebook
오크 노트북 받침|oak laptop stand
오크 받침 유리 종 덮개|glass cloche on oak base
대리석 북엔드|marble bookends
나무 숫자 블록|wooden number blocks
선인장 작은 화분 셋|three small cactus pots
라탄 컵받침|rattan coasters
털실 바구니|yarn basket
나무 기차 장난감|wooden toy train
도자기 손 조각|ceramic hand sculpture
유리 꽃병 한 송이|single-stem glass vase
오크 상자|oak box
잡지 더미|stack of magazines
작은 지구본|small globe
오크 틀 모래시계|oak-frame hourglass
양모 공 장식|felt ball garland
흰 주전자와 잔|white pitcher and cup
나무 촛대 둘|two wooden candlesticks
갈대 디퓨저|reed diffuser
돌멩이 문진|stone paperweight
세라믹 새 둘|two ceramic birds
작은 액자 셋|three small frames
면 바구니|cotton rope basket
탁상 선풍기 모형|desk fan model
오크 시계 받침|oak clock stand
리넨 냅킨 묶음|linen napkin bundle
쇠 바구니 과일|wire fruit basket
유리 과자 단지|glass cookie jar
오크 소금 후추 짝|oak salt and pepper pair
세라믹 물주전자|ceramic water jug
린넨 식탁 러너|linen table runner
나무 꽃 접시|wooden flower dish''', '''|''', OCOL)
cat('O책', 'T', '''천 표지 책 줄|row of cloth-bound books
눕혀 쌓은 큰 사진책|stacked large photo books
잡지 꽂이|magazine file holder
레코드판 상자|box of vinyl records
세워 둔 그림책|picture book face-out
가죽 앨범|leather photo album
작은 책 줄과 북엔드|small books with bookend
지도 두루마리 통|map roll holder
종이 상자 셋|three paper boxes
책 위 화분|plant on book stack
문고판 한 줄|row of paperbacks
요리책 세워 놓기|cookbook displayed upright
악보철|sheet music binders
아이 그림책 상자|kids picture book bin
낡은 사전|old dictionary
천 바구니 속 책|books in fabric basket
나무 책받침|wooden book stand with open book
신문 묶음|bundled newspapers
보드게임 상자 둘|two board game boxes
퍼즐 상자|jigsaw puzzle box''', '''|''', OCOL)
cat('O옷', 'T', '''걸린 셔츠 셋|three hanging shirts
개킨 니트 더미|stack of folded knits
걸린 외투|hanging coat
모자 상자|hat box
신발 상자 둘|two shoe boxes
천 서랍 바구니|fabric drawer basket
걸린 원피스 둘|two hanging dresses
개킨 청바지|folded jeans stack
넥타이 걸이|tie rack with ties
스카프 둘 걸이|two scarves on hanger
걸린 정장|hanging suit
개킨 수건 더미|folded towel stack
여행 가방|suitcase
가죽 가방 걸이|leather bag on hook
털 모자 둘|two knit beanies
겨울 패딩|hanging puffer jacket
개킨 이불 한 채|folded duvet
아이 옷 셋 걸이|three kids clothes hanging
바지 걸이 셋|three trousers on hangers
양말 바구니|sock basket
속옷 칸 상자|underwear divider box
벨트 고리|belt hook rack
트렌치 코트|hanging trench coat
가디건 둘|two cardigans
운동화 한 켤레|pair of sneakers
가죽 구두|leather shoes
우산 둘|two umbrellas
천 옷 커버|garment cover bag
보석 상자|jewelry box
모직 블레이저|wool blazer
개킨 셔츠 상자|folded shirts box
리넨 바지|linen trousers''', '''|''', OCOL)
cat('O상담', '4', '''오크 견본 판|oak sample board
천 견본 책|fabric swatch book
손잡이 견본|handle samples
가구 축소 모형|miniature furniture model''', '''밝은 오크|light oak
비누칠 오크|soaped oak|흰 비누칠 오크:white soaped oak
천|fabric''', OCOL)

# ---------- 매장·무엇 → 종류 (도면 what 그대로) ----------
# (매장, 무엇, 가구, 하나에, [종류 돌림], 놓는 법) — 첫 종류에 * = 가구 몸통이 상품(주인)
S = [
 ('KILNMERE(그릇 1)', '접시', 'dgon', 6, ['K접시'], '세워 겹쳐 놓기'),
 ('KILNMERE(그릇 1)', '접시', 'flat2', 4, ['K접시'], '눕혀 쌓기'),
 ('KILNMERE(그릇 1)', '접시·볼', 'gond', 5, ['K접시', 'K볼'], '받침대에 세움'),
 ('KILNMERE(그릇 1)', '볼', 'dgon', 6, ['K볼'], '포개 쌓기'),
 ('KILNMERE(그릇 1)', '볼', 'flat', 4, ['K볼'], '포개 쌓기'),
 ('KILNMERE(그릇 1)', '볼', 'flat2', 4, ['K볼'], '포개 쌓기'),
 ('KILNMERE(그릇 1)', '머그', 'dgon', 6, ['K머그'], '손잡이 같은 쪽'),
 ('KILNMERE(그릇 1)', '컵', 'dgon', 6, ['K컵'], '줄지어 세움'),
 ('KILNMERE(그릇 1)', '유리컵', 'dgon', 6, ['K유리컵'], '거꾸로 엎어 둠'),
 ('KILNMERE(그릇 1)', '컵·찻잔', 'gond', 5, ['K컵', 'K찻잔'], '받침과 짝'),
 ('KILNMERE(그릇 1)', '찻잔', 'flat', 4, ['K찻잔'], '받침과 짝'),
 ('KILNMERE(그릇 1)', '찻잔', 'flat2', 4, ['K찻잔'], '받침과 짝'),
 ('KILNMERE(그릇 1)', '찻주전자', 'flat2', 4, ['K찻주전자'], '하나씩 띄움'),
 ('KILNMERE(그릇 1)', '드리퍼', 'dgon', 6, ['K커피'], '서버 위에 얹음'),
 ('KILNMERE(그릇 1)', '냄비', 'dgon', 6, ['K냄비'], '뚜껑 비껴 놓기'),
 ('KILNMERE(그릇 1)', '냄비', 'flat2', 4, ['K냄비'], '뚜껑 비껴 놓기'),
 ('KILNMERE(그릇 1)', '선물 상자', 'dgon', 6, ['K선물'], '상자 쌓기'),
 ('KILNMERE(그릇 1)', '화병', 'flat2', 4, ['K화병'], '높낮이 섞음'),
 ('KILNMERE(그릇 1)', '그릇', 'flat', 4, ['K볼', 'K접시'], '섞어 놓기'),
 ('KILNMERE(그릇 1)', '새 상품', 'flat', 4, ['K화병', 'K머그', 'K접시', 'K찻주전자'], '하나씩 띄움'),
 ('KILNMERE(그릇 1)', '큰 접시·화병 모형', 'side', 4, ['K큰접시', 'K화병'], '세움판'),
 ('KILNMERE(그릇 1)', '상차림 식탁', 'dine', 5, ['K상차림', 'K접시', 'K볼', 'K유리컵'], '한 상 차림'),
 ('TAVIRUM(주방 2)', '그릴팬', 'gond', 5, ['T그릴팬'], '걸이에 걸기'),
 ('TAVIRUM(주방 2)', '냄비', 'gond', 5, ['T냄비'], '뚜껑 비껴 놓기'),
 ('TAVIRUM(주방 2)', '냄비', 'isle', 5, ['T냄비'], '뚜껑 비껴 놓기'),
 ('TAVIRUM(주방 2)', '도마', 'gond', 5, ['T도마'], '기대어 세움'),
 ('TAVIRUM(주방 2)', '도마', 'isle', 5, ['T도마'], '기대어 세움'),
 ('TAVIRUM(주방 2)', '선물 세트', 'gond', 5, ['T선물'], '상자 쌓기'),
 ('TAVIRUM(주방 2)', '소스팬', 'gond', 5, ['T소스팬'], '손잡이 같은 쪽'),
 ('TAVIRUM(주방 2)', '수저', 'gond', 5, ['T수저'], '통에 꽂음'),
 ('TAVIRUM(주방 2)', '수저 세트', 'isle', 5, ['T수저'], '쟁반에 모음'),
 ('TAVIRUM(주방 2)', '앞치마·장갑', 'gond', 5, ['T앞치마'], '걸이에 걸기'),
 ('TAVIRUM(주방 2)', '조리 도구', 'gond', 5, ['T조리도구'], '걸이에 걸기'),
 ('TAVIRUM(주방 2)', '조리 도구 만져 보기', 'demo', 6, ['T조리도구', 'T도마', 'T프라이팬'], '줄 달아 체험'),
 ('TAVIRUM(주방 2)', '칼', 'gond', 5, ['T칼'], '자석 판에 붙임'),
 ('TAVIRUM(주방 2)', '칼(잠금 유리)', 'isle', 5, ['T칼'], '유리 덮개 아래'),
 ('TAVIRUM(주방 2)', '팬 들어 보기', 'isle', 5, ['T프라이팬', 'T그릴팬'], '줄 달아 체험'),
 ('TAVIRUM(주방 2)', '프라이팬', 'gond', 5, ['T프라이팬'], '걸이에 걸기'),
 ('TAVIRUM(주방 2)', '후추 갈이', 'gond', 5, ['T후추'], '높낮이 섞음'),
 ('TAVIRUM(주방 2)', '계절 상품', 'isle', 5, ['T계절'], '흩어 놓기'),
 ('TAVIRUM(주방 2)', '앞 유리 모형', 'window', 4, ['T냄비', 'T프라이팬', 'T칼', 'T도마'], '하나씩 띄움'),
 ('HERVINOX(주방 가전)', '믹서', 'gond', 5, ['H믹서'], '한 줄 세움'),
 ('HERVINOX(주방 가전)', '밥솥', 'gond', 5, ['H밥솥'], '한 줄 세움'),
 ('HERVINOX(주방 가전)', '에어프라이어', 'gond', 5, ['H에어'], '한 줄 세움'),
 ('HERVINOX(주방 가전)', '전자레인지', 'gond', 5, ['H전자'], '한 줄 세움'),
 ('HERVINOX(주방 가전)', '주전자', 'gond', 5, ['H주전자'], '한 줄 세움'),
 ('HERVINOX(주방 가전)', '토스터', 'gond', 5, ['H토스터'], '한 줄 세움'),
 ('HERVINOX(주방 가전)', '밥솥·인덕션 써 보기', 'dbar', 5, ['H밥솥', 'H인덕션'], '줄 달아 체험'),
 ('HERVINOX(주방 가전)', '커피·토스터 써 보기', 'dbar', 5, ['H커피', 'H토스터'], '줄 달아 체험'),
 ('NUAGEL(침구 1)', '담요', 'flat', 4, ['N담요'], '접어 쌓기'),
 ('NUAGEL(침구 1)', '방석·쿠션', 'shelfb', 5, ['N쿠션'], '세워 기댐'),
 ('NUAGEL(침구 1)', '베개', 'shelfb', 5, ['N베개'], '눕혀 쌓기'),
 ('NUAGEL(침구 1)', '보관 가방', 'shelfb', 5, ['N가방'], '세워 놓기'),
 ('NUAGEL(침구 1)', '시트', 'shelfb', 5, ['N시트'], '접어 쌓기'),
 ('NUAGEL(침구 1)', '이불', 'shelfb', 5, ['N이불'], '접어 쌓기'),
 ('NUAGEL(침구 1)', '이불 만져 보기', 'flat', 4, ['N이불'], '펼쳐 걸침'),
 ('NUAGEL(침구 1)', '누워 보는 침대', 'bed', 4, ['N이불', 'N베개', 'N시트', 'N담요'], '침대에 깔기'),
 ('NUAGEL(침구 1)', '토퍼 누워 보기', 'bed1', 4, ['N토퍼', 'N베개', 'N시트', 'N이불'], '침대에 깔기'),
 ('NUAGEL(침구 1)', '앞 유리 모형', 'window', 4, ['N베개', 'N쿠션', 'N담요', 'N이불'], '하나씩 띄움'),
 ('SOMNÉREL(침구 2)', '누워 보는 침대', 'bed1', 4, ['S이불', 'S베개', 'S베개', 'S잠옷'], '침대에 깔기'),
 ('SOMNÉREL(침구 2)', '만져 보는 이불', 'flat2', 4, ['S이불'], '펼쳐 걸침'),
 ('SOMNÉREL(침구 2)', '베개', 'shelfb', 5, ['S베개'], '눕혀 쌓기'),
 ('SOMNÉREL(침구 2)', '이불', 'shelfb', 5, ['S이불', 'S잠옷'], '접어 쌓기'),
 ('자주(인테리어 소품)', '그릇', 'gond', 5, ['J그릇'], '포개 쌓기'),
 ('자주(인테리어 소품)', '디퓨저·담요', 'shelfb', 5, ['J향'], '높낮이 섞음'),
 ('자주(인테리어 소품)', '바구니', 'gond', 5, ['J바구니'], '포개 쌓기'),
 ('자주(인테리어 소품)', '부엌', 'isle', 5, ['J부엌'], '흩어 놓기'),
 ('자주(인테리어 소품)', '부엌 새 상품', 'flat', 4, ['J부엌', 'J조리'], '하나씩 띄움'),
 ('자주(인테리어 소품)', '수건', 'gond', 5, ['J수건'], '접어 쌓기'),
 ('자주(인테리어 소품)', '수납함', 'gond', 5, ['J수납'], '상자 쌓기'),
 ('자주(인테리어 소품)', '수저·도마', 'gond', 5, ['J수저'], '통에 꽂음'),
 ('자주(인테리어 소품)', '앞 유리 모형', 'window', 4, ['J바구니', 'J향', 'J그릇', 'J수건'], '하나씩 띄움'),
 ('자주(인테리어 소품)', '이불·커버', 'shelfb', 5, ['J침구'], '접어 쌓기'),
 ('자주(인테리어 소품)', '잠옷', 'flat', 4, ['J잠옷'], '접어 놓기'),
 ('자주(인테리어 소품)', '잠옷', 'shelfb', 5, ['J잠옷'], '걸이에 걸기'),
 ('자주(인테리어 소품)', '정리대', 'gond', 5, ['J정리대'], '하나씩 띄움'),
 ('자주(인테리어 소품)', '조리 도구', 'gond', 5, ['J조리'], '걸이에 걸기'),
 ('BRYNKELD(가구 1)', '등·쿠션', 'gond', 5, ['B등', 'B쿠션'], '높낮이 섞음'),
 ('BRYNKELD(가구 1)', '소품', 'gond', 5, ['B소품'], '하나씩 띄움'),
 ('BRYNKELD(가구 1)', '앞 유리 모형', 'window', 4, ['B소품', 'B등', 'B쿠션', 'B소품'], '하나씩 띄움'),
 ('BRYNKELD(가구 1)', '가죽 소파', 'sofa3', 4, ['*B소파', 'B쿠션', 'B쿠션', 'B소품'], '가구 장면'),
 ('BRYNKELD(가구 1)', '라운지 의자', 'arm', 4, ['*B의자', 'B쿠션', 'B등', 'B소품'], '가구 장면'),
 ('BRYNKELD(가구 1)', '흔들의자·라운지 의자', 'arm', 4, ['*B의자', 'B쿠션', 'B등', 'B소품'], '가구 장면'),
 ('BRYNKELD(가구 1)', '낮은 장', 'side', 4, ['*B장', 'B소품', 'B등', 'B소품'], '가구 장면'),
 ('BRYNKELD(가구 1)', '상담', 'talk', 4, ['B상담'], '견본 펼침'),
 ('OAKSTEDT(가구 3)', '소파', 'sofa3', 4, ['*O소파', 'O쿠션', 'O쿠션', 'O소품'], '가구 장면'),
 ('OAKSTEDT(가구 3)', '옷장', 'ward', 4, ['*O옷장', 'O옷', 'O옷', 'O옷'], '가구 장면'),
 ('OAKSTEDT(가구 3)', '식탁', 'dine', 4, ['*O식탁', 'O소품', 'O소품', 'O소품'], '가구 장면'),
 ('OAKSTEDT(가구 3)', '책상', 'desk', 4, ['*O책상', 'O책', 'O소품', 'O책'], '가구 장면'),
 ('OAKSTEDT(가구 3)', '침실 장면', 'bed', 4, ['*O침대', 'O쿠션', 'O쿠션', 'O소품'], '가구 장면'),
 ('OAKSTEDT(가구 3)', '라운지 의자', 'arm', 4, ['*O의자', 'O쿠션', 'O소품', 'O소품'], '가구 장면'),
 ('OAKSTEDT(가구 3)', '의자', 'arm', 4, ['*O의자', 'O쿠션', 'O소품', 'O소품'], '가구 장면'),
 ('OAKSTEDT(가구 3)', '낮은 장', 'side', 4, ['*O장', 'O소품', 'O소품', 'O소품'], '가구 장면'),
 ('OAKSTEDT(가구 3)', '책장', 'gond', 5, ['*O책장', 'O책', 'O소품', 'O책', 'O소품'], '가구 장면'),
 ('OAKSTEDT(가구 3)', '작은 가구', 'isle', 5, ['O작은가구'], '하나씩 띄움'),
 ('OAKSTEDT(가구 3)', '상담', 'talk', 4, ['O상담'], '견본 펼침'),
]
# BRYNKELD 둥근 탁자(무엇 없음) 3개도 상품 매대로 — 도면 what 이 비어 있어 '둥근 탁자'로 부름
S.append(('BRYNKELD(가구 1)', '', 'table_r', 4, ['*B탁자', 'B소품', 'B등', 'B소품'], '가구 장면'))

if __name__ == '__main__':
    import json, re
    PLAN = sorted(f for f in os.listdir(H + '/../도면') if re.match(r'8F_v[\d.]+_안\.json$', f))[-1]
    O = json.load(open(H + '/../도면/' + PLAN))['objs']
    cnt = collections.Counter((o['room'], o.get('what') or '', o['kind']) for o in O)
    R = random.Random('8F 상품')
    used = set(); out = ['# 8층 리빙 상품 자료 — 상품_만들기.py 가 만듦(손으로 고치지 말고 그 파일의 낱말 표를 고침). 꼴은 9층 자료_9F_상품.txt 와 같음.',
                         '# &매장 / @무엇|가구|가구 수|가구 1개에 놓는 상품 수|놓는 법 / 이름,색,개수=영어(그림 지시)·표현  — 이름 앞 * = 가구 몸통이 상품']
    OTHER = {l.split('\t')[0] for l in open(H + '/다른층_상품이름.txt', encoding='utf-8') if l[0] != '#'}; names = set()
    st = None; short = collections.Counter(); su = collections.Counter()
    for room, what, kind, per, cats, how in S:
        n = cnt[(room, what, kind)]; assert n, (room, what, kind)
        if room != st: out.append('&' + room); st = room
        out.append(f'@{what or "둥근 탁자"}|{kind}|{n}|{per}|{how}')
        for j in range(n):
            shapes = set()
            for t in range(per):
                c = cats[t % len(cats)]; main = c[0] == '*'; c = c.lstrip('*'); V = CAT[c]
                opts = [(s, m) for s in V['모양'] for m in V['재질'] if (c, s[0], m[0]) not in used and s[0] not in shapes and f'{m[0]} {s[0]}'.strip() not in names | OTHER]
                if not opts: short[c] += 1; continue
                low = min(su[(room, c, x[0][0])] for x in opts); opts = [x for x in opts if su[(room, c, x[0][0])] == low]
                s, m = R.choice(opts); used.add((c, s[0], m[0])); shapes.add(s[0]); su[(room, c, s[0])] += 1
                col = tuple(R.choice(m[2].split(';')).split(':')) if len(m) > 2 else R.choice(V['색'])
                if not m[0]: col = ('자연스러운 여러 색', 'in calm natural colors')
                if len(m) <= 2 and c[0] in 'T' and c in ('T도마', 'T칼', 'T수저', 'T후추'): col = (m[0], '')
                nm = f'{m[0]} {s[0]}'.strip(); names.add(nm)
                out.append(f"{'*' if main else ''}{nm},{col[0]},1={(s[1] + ' in ' + m[1] + ', ' + col[1]) if len(m) > 2 else ((col[1] + ' ') if col[1] and m[0] else '') + ((m[1] + ' ') if m[1] else '') + s[1] + ((' ' + col[1]) if not m[0] else '')}·{V['표현']}")
    assert not short, f'모양·재질 짝이 모자람: {dict(short)}'
    open(H + '/자료_8F_상품.txt', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
    print('상품', sum(1 for l in out if l and l[0] not in '#&@'), '종류', len(CAT))
