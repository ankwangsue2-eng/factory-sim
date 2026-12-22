#!/usr/bin/env python3
"""아트박스 매대표(번호·상품·진열)를 매대표.json·매대표.md로 만들고 겹침을 검사.  python3 매대표_만들기.py
상품 줄 = 이름 | 모양·색·소재 | 표현(4=4x4 그림, 3=3x3 그림, 2=2x2 그림, T=ChatGPT 입체) | 그림용 영어
진열 줄 = 면(생략=앞) 아래높이-위높이 | 방식 | 상품번호x개수 | 빈틈%"""
import json,os,re
H=os.path.dirname(os.path.abspath(__file__));J=json.load(open(H+'/../도면/10F_v3_안.json'))['objs']
S='''
# A01 31 #C8473C 볼펜과 샤프
빨간 철제 필통 | 납작한 둥근 모서리, 빨강 철판 | 4 | flat red tin pencil case with rounded corners, closed
딸기 꼭지 볼펜 | 볼펜 끝에 펠트 딸기, 빨강·초록 | 4 | ballpoint pen with a small felt strawberry on its top
여섯 자루 중성펜 묶음 | 투명 띠로 묶은 가는 펜, 여섯 색 | T
나무 몸통 샤프 | 굵은 너도밤나무 몸통, 놋쇠 끝 | T
지우개 달린 노랑 연필 다발 | 육각 연필 열두 자루, 종이띠 | T
펜 심 걸이 카드 | 흰 종이 카드에 심 세 개 | 4 | three thin pen refills on a blank white hanging card
> 1.62-2.05 | 세우기(필통 앞면) | 1x4 | 35
> 1.30-1.58 | 꽂이통 7개 한 줄 | 3x7 | 10
> 1.02-1.26 | 꽂이통 4개 + 트레이 | 4x4,2x8 | 20
> 0.62-0.98 | 걸이 2단 | 6x12 | 15
> 0.10-0.58 | 바구니 3개 | 5x9 | 30
# A02 32 #E08A3C 색칠 도구와 붓펜
수채 붓펜 말이 주머니 | 펼친 갈색 천에 붓펜 열두 자루 | 4 | unrolled brown canvas roll with twelve brush pens in pockets
나무 상자 색연필 | 뚜껑 연 나무 상자, 스물네 색 | 4 | open wooden box of colored pencils in rainbow order
뭉툭한 크레용 원통 | 종이 원통, 굵은 크레용 여덟 | 4 | round paper tub with eight chunky crayons standing inside
고체 물감 팔레트 | 흰 철제 접이 팔레트, 네모 물감 | 4 | open white metal watercolor pan palette with colored squares
딥펜과 잉크병 | 검은 나무 펜, 둥근 유리병 | 4 | wooden dip pen beside a small round blue ink bottle
납작 형광펜 | 넓적한 네모 몸통, 옅은 다섯 색 | T
> 1.45-2.05 | 기대 세우기 + 단독 받침 | 1x2,2x1 | 40
> 1.18-1.41 | 칸막이 트레이 | 6x20 | 10
> 0.80-1.14 | 계단 받침 2단 | 5x5,4x3 | 25
> 0.45-0.76 | 세우기 | 3x7 | 20
> 0.10-0.41 | 눕혀 쌓기 | 2x6 | 35
# A03 33 #7FA38B 스프링 노트와 메모
초록 체크 스프링 노트 | 위로 넘기는 세로 수첩, 초록 체크 천 무늬 | 4 | top-spiral notepad with a green gingham cover
큰 가로 스케치북 | 회색 판지, 옆 검은 스프링 | 4 | large landscape sketchbook with gray board cover and black side spiral
구름 모양 떼어 쓰는 메모지 | 구름 꼴 두꺼운 묶음, 하늘색 | 4 | thick cloud-shaped sky blue memo pad
색 띠 붙임쪽지 | 손가락 폭 다섯 색 띠 묶음 | 4 | set of five narrow sticky note strips in red, orange, yellow, green and cream on a kraft card
링 달린 단어 카드 | 손바닥 크라프트 카드, 은색 고리 | 4 | small kraft flash cards on a metal ring
구멍 뚫린 속지 뭉치 | 여섯 구멍 흰 종이, 종이띠 | T
> 1.70-2.05 | 눕혀 쌓기 | 6x5 | 45
> 1.28-1.66 | 기대 세우기 | 1x6 | 15
> 1.05-1.24 | 칸막이 트레이 6칸 | 3x6,4x6 | 10
> 0.70-1.01 | 걸이 1단 | 5x7 | 30
> 0.10-0.66 | 책꽂이처럼 세우기 | 2x9 | 20
# A04 34 #3F5F7D 양장 노트와 수첩
남색 천 양장 노트 | 두꺼운 천 표지, 금박 별 하나 | 4 | thick navy cloth hardcover notebook with one small gold star
실로 꿰맨 얇은 공책 셋 | 드러난 빨간 실, 크라프트 표지 | 4 | stack of three thin kraft notebooks with exposed red thread binding
고무줄 두른 검은 수첩 | 손바닥 크기, 둥근 모서리 | 4 | small black pocket notebook with an elastic band
꽃 자수 표지 노트 | 아이보리 천에 들꽃 자수 | 4 | ivory linen notebook with embroidered wildflowers on the cover
반달 색인 노트 | 옆에 반달 홈 색인, 자주 표지 | 4 | plum notebook with stepped half-moon index tabs on the side
> 1.58-2.05 | 단독 받침 | 4x1,1x2 | 50
> 1.20-1.54 | 책꽂이처럼 세우기 | 1x16 | 5
> 0.94-1.16 | 눕혀 쌓기 4더미 | 3x24 | 15
> 0.52-0.90 | 기대 세우기 | 5x4 | 25
> 0.10-0.48 | 눕혀 쌓기 3더미 | 2x15 | 30
# A05 35 #A8615A 다이어리와 꾸미기
벽돌색 가죽 여섯 고리 다이어리 | 단추 띠, 인조가죽 | 4 | brick red leatherette six-ring planner with a snap strap
자물쇠 일기장 | 작은 하트 자물쇠, 분홍 벨벳 | 4 | pink velvet diary with a small heart lock
투명 비닐 표지 다이어리 | 말린 꽃이 비치는 표지 | 4 | diary with pressed dried flowers under a clear cover
펜 고리 달린 주간 계획판 | 가로로 긴 책상용 묶음, 빈 칸만 | 4 | long horizontal weekly desk pad with empty blank boxes and a pen
놋쇠 책갈피 | 깃털 꼴 얇은 놋쇠 | 4 | thin brass bookmark shaped like a feather
천 책 덮개 | 끈 달린 리넨 덮개, 겨자색 | 4 | mustard linen book cover with a ribbon and front pocket
> 1.50-2.05 | 기대 세우기 | 1x3 | 40
> 1.12-1.46 | 유리 칸 + 단독 받침 | 2x2,5x6 | 35
> 0.86-1.08 | 눕혀 쌓기 | 4x8 | 20
> 0.48-0.82 | 기대 세우기 | 3x5 | 15
> 0.10-0.44 | 바구니 2개 | 6x10 | 25
# A06 36 #E3A7B4 낱장 스티커
들풀 스티커 한 장 | 흰 종이 머리띠, 들꽃 열여섯 조각 | 4 | sheet of wildflower stickers in a clear sleeve
빵 스티커 한 장 | 크림 바탕, 빵 열다섯 조각 | 4 | sheet of small bread and pastry stickers
기하 도형 금박 스티커 | 원·세모·마름모 금빛 | 4 | sheet of gold foil geometric shape stickers
큰 부엉이 창문 스티커 | 한 마리 큰 조각, 갈색 | 4 | single large die-cut owl sticker on a white backing
우표 꼴 풍경 스티커 | 크림 종이 위 톱니 테두리 네 조각 | 4 | block of four perforated stamp-shaped landscape stickers without text
> 1.76-2.05 | 단독 받침 | 4x2 | 55
> 0.98-1.72 | 걸이 4단 5줄 | 1x20,2x20,3x15 | 5
> 0.74-0.94 | 칸막이 트레이 | 5x12 | 15
> 0.10-0.70 | 서랍 3칸(앞 유리) | 1x9,5x9 | 0
# A07 37 #F0C65A 조각 스티커와 도장
스티커 두루마리 통 | 둥근 종이 통에서 나온 띠, 노랑 | 4 | roll of plain yellow sun-shaped stickers coming out of a yellow paper drum
스티커 조각 봉지 | 반투명 봉지에 버섯 조각 | 4 | small glassine bag filled with mushroom sticker flakes
나무 도장 여섯 개 상자 | 얕은 상자, 잎 무늬 도장 | 4 | shallow box of six wooden leaf stamps
도장 잉크 판 셋 | 둥근 뚜껑 연 판, 세 색 | 4 | three small open round ink pads in green, blue and orange
왁스 봉인 세트 | 놋쇠 도장, 초 막대, 숟가락 | 4 | wax seal set with brass stamp, wax sticks and small spoon
스티커 모음 책 | 두꺼운 고리 책, 노란 천 | 4 | thick closed ring-bound sticker album in yellow cloth
> 1.40-2.05 | 두루마리 꽂이 가로 막대 2줄 | 1x10 | 15
> 1.14-1.36 | 계단 받침 3단 | 3x6 | 20
> 0.92-1.10 | 칸막이 트레이 9칸 | 2x18,4x6 | 5
> 0.58-0.88 | 단독 받침 | 5x3 | 45
> 0.10-0.54 | 책꽂이처럼 세우기 | 6x8 | 35
# A08 38 #8FB8C9 마스킹테이프
줄무늬 테이프 다섯 개 원통 | 쌓아 묶은 좁은 테이프 | T
폭 넓은 산수 테이프 | 손가락 셋 폭, 파란 산 무늬 | 4 | one wide washi tape roll with blue mountain pattern, partly unrolled
레이스 테이프 | 아이보리 레이스, 베이지 받침 종이 | 4 | roll of white lace tape partly unrolled
투명 꽃 테이프 | 비치는 바탕에 들꽃 | 4 | roll of translucent tape with small red flowers
고래 꼴 테이프 자르개 | 무거운 도자, 짙은 파랑 | 4 | dark blue ceramic whale-shaped tape dispenser
테이프 나무 걸이대 | 오크 막대 두 줄 받침 | T
열 칸 견본 카드 | 작은 테이프 조각 감은 판 | 4 | card with ten small wrapped samples of patterned washi tape
> 1.82-2.05 | 단독 받침 | 5x3 | 40
> 1.36-1.78 | 가로 막대 끼우기 3줄 | 2x18 | 5
> 0.90-1.32 | 가로 막대 끼우기 2줄 + 걸이 | 3x12,7x6 | 15
> 0.64-0.86 | 칸막이 트레이 12칸 | 4x24 | 0
> 0.10-0.60 | 바구니 + 걸이대 | 1x10,6x1 | 30
# A09 39 #D9794F 카드와 편지
팝업 꽃다발 카드 | 펼치면 꽃이 서는 카드 | 4 | open pop-up card with a paper flower bouquet standing up
압화 카드 | 두꺼운 크림 종이에 눌린 잎 | 4 | cream greeting card with one pressed fern leaf
구멍 창 케이크 카드 | 케이크 꼴로 오려 낸 창 | 4 | greeting card with a cut-out layered cake window
편지지와 봉투 묶음 | 옅은 주황 봉투, 종이띠 | 4 | bundle of peach envelopes and letter paper tied with a paper band
긴 축하 봉투 | 전통 매듭 달린 흰 봉투 | 4 | long white money envelope with a red knotted cord
엽서 아코디언 책 | 지그재그로 펼친 그림엽서 | 4 | accordion fold postcard book with painted sea views
> 0.95-2.05 | 카드 꽂이 6단 | 1x4,2x16,3x16 | 5
> 0.62-0.91 | 기대 세우기 | 6x4 | 30
> 0.36-0.58 | 눕혀 쌓기 | 4x9 | 20
> 0.10-0.32 | 칸막이 트레이 | 5x18 | 10
# A10 40 #6F8F5B 두루마리 포장지와 리본
세운 포장지 두루마리 | 긴 종이 말이, 잎·점·체크 무늬 | T
벨벳 리본 타래 | 짙은 초록 넓은 리본 감개 | 4 | spool of wide dark green velvet ribbon with a loose end
마 끈 뭉치 | 둥근 갈색 끈 공 | 4 | ball of natural jute twine
말린 꽃 장식 묶음 | 작은 라그라스 다발 | 4 | tiny bouquet of dried bunny tail grass tied with string
종이 술 장식 | 접힌 얇은 종이 큰 공, 살구색 | 4 | large peach honeycomb tissue paper ball
부직포 꽃 포장지 | 접어 겹친 연두 천 종이 | 4 | folded stack of pale green nonwoven flower wrap sheets
> 0.98-2.05 | 두루마리 세워 꽂기 | 1x22 | 5
> 0.70-0.94 | 가로 막대 끼우기 | 2x9 | 10
> 0.40-0.66 | 바구니 3개 | 3x8,4x7 | 20
> 0.10-0.36 | 눕혀 쌓기 | 6x10,5x2 | 25
# A11 41 #B79A6B 선물 상자와 봉투
크기 다른 상자 다섯 쌓기 | 크라프트 네모 상자, 큰 것부터 | T
둥근 모자 꼴 상자 | 초록 줄무늬 뚜껑, 흰 끈 | 4 | round hat-style gift box with a striped lid and white cord
창 난 케이크 상자 | 위가 투명한 크라프트 | 4 | kraft bakery box with a clear window lid and handle
빨간 쇼핑백 | 넓은 바닥, 면 끈, 글자 없음 | 4 | plain red paper shopping bag with cotton handles
망사 복주머니 | 비치는 금빛 천, 조임 끈 | 4 | small gold organza drawstring pouch
세모 지붕 상자 | 집 꼴 접이 상자, 흰색 | 4 | small white folding gift box shaped like a house
> 1.34-2.05 | 단독 받침(쌓은 탑) | 1x2 | 45
> 1.06-1.30 | 세우기 | 6x7 | 20
> 0.66-1.02 | 걸이 2단 | 5x14 | 15
> 0.10-0.62 | 세우기 + 눕혀 쌓기 | 4x6,3x5,2x2 | 10
# A12 42 #7B6BA8 동물 뽑기 피규어
낮잠 자는 너구리 | 동그랗게 만 몸, 회갈색 | 3 | small vinyl figure of a sleeping curled raccoon dog
우산 쓴 개구리 | 서 있는 연두 개구리, 노란 우산 | 3 | small vinyl figure of a standing green frog holding a yellow umbrella
버섯 모자 고슴도치 | 빨간 버섯 갓, 갈색 | 3 | small vinyl figure of a hedgehog wearing a red mushroom cap
첼로 켜는 거위 | 흰 거위, 나무색 첼로 | 3 | small vinyl figure of a white goose playing a cello
우주복 입은 달팽이 | 유리 투구, 은색 | 3 | small vinyl figure of a snail in a silver space suit
피규어 네모 상자 | 손바닥 상자, 보라 무지 | T
> 1.56-2.05 | 유리 칸 6개 | 1x1,2x1,3x1,4x1,5x1 | 30
> 1.26-1.52 | 계단 받침 3단 | 2x5,3x5 | 15
> 0.88-1.22 | 세우기(상자 벽) | 6x18 | 0
> 0.50-0.84 | 단독 받침 | 4x3,1x3 | 40
> 0.10-0.46 | 눕혀 쌓기(상자) | 6x16 | 20
# A13 43 #C99A8B 작은 방과 가게 모형
빵집 미니어처 | 앞이 트인 작은 가게, 벽돌색 | 3 | open-front miniature bakery room with tiny bread shelves
온실 미니어처 | 유리 지붕, 작은 화분 | 3 | miniature greenhouse with opaque frosted roof and tiny plants
캠핑 수레 미니어처 | 둥근 민트·크림 수레, 차양과 접의자 | 3 | teardrop camping trailer in mint and cream wood with awning and folding chair
작은 가구 세트 | 흔들의자·서랍장·등 | 3 | set of dollhouse rocking chair, dresser and floor lamp
나무 집 | 옹이 난 나무 기둥 속 창문 | 3 | miniature tree-trunk house with little windows and a ladder
> 1.38-2.05 | 단독 받침 2개(높이 다르게) | 5x1,2x1 | 35
> 0.92-1.34 | 유리 칸 3개 | 1x1,3x2,4x1 | 25
> 0.56-0.88 | 세우기 | 1x3 | 45
> 0.10-0.52 | 눕혀 쌓기(상자는 무지) | 4x3,3x2 | 30
# A14 44 #4FA39A 움직이는 장난감과 캡슐
태엽 로봇 | 양철 네모 몸, 청록 | 3 | original boxy teal tin wind-up robot
나무 균형 새 | 부리 끝으로 서는 새 | 3 | wooden balancing bird toy on a small stand
캡슐 공 | 위 투명 아래 색, 다섯 색 | T
맞추는 나무 공룡 | 판 끼운 뼈대, 옅은 나무 | 3 | slot-together plywood dinosaur skeleton model
스노 글로브 | 눈 덮인 등대, 나무 받침 | 3 | snow globe with a little lighthouse on a wooden base
오르골 | 손잡이 달린 작은 나무 상자 | 3 | small open wooden music box with a crank handle
> 1.68-2.05 | 세우기 | 1x4 | 30
> 1.00-1.64 | 투명 통(캡슐 가득) 2개 | 3x60 | 10
> 0.76-0.96 | 계단 받침 2단 | 6x5 | 20
> 0.42-0.72 | 단독 받침 | 5x3,2x2 | 40
> 0.10-0.38 | 세우기 | 4x3 | 35
# A15 45 #5C7FB8 폰 케이스 벽
물결 테두리 케이스 | 구불구불한 테, 크림 | 4 | cream phone case with a wavy edge, back view, single plain camera opening
체스판 케이스 | 초록·흰 네모 무늬 | 4 | green and white checkerboard phone case, back view
말린 꽃 투명 케이스 | 수지 속 파란 꽃 | 4 | phone case with pressed blue flowers in resin, back view
카드 넣는 가죽 케이스 | 갈색, 주머니 두 칸 | 4 | brown leather phone case with a two-slot card pocket, back view
누빔 천 케이스 | 폭신한 하늘색 누빔 | 4 | puffy sky blue quilted phone case, back view
> 1.88-2.05 | 비움(빛 상자) | - | 100
> 0.72-1.84 | 걸이 5단 6줄 | 1x12,2x12,3x12,5x12 | 5
> 0.46-0.68 | 기대 세우기 | 4x6 | 25
> 0.10-0.42 | 서랍 2칸 | 1x6,2x6 | 0
# A16 46 #9AA36B 폰 줄과 거치대
구슬 손목 줄 | 알록달록 큰 구슬 고리 | 4 | phone wrist strap of large colorful wooden beads
등산 끈 목걸이 줄 | 굵은 밧줄, 주황 집게 | 4 | olive rope phone lanyard with orange clip, coiled
고양이 발 꼴 그립 | 둥근 손잡이, 발바닥 | 4 | round phone grip with a raised cat paw pad
접이 나무 거치대 | 두 판 끼운 호두나무 | 4 | small folding walnut phone stand
이어폰 조개 집 | 골 진 조개 꼴 실리콘, 산호색 | 4 | coral silicone clamshell earphone case with a ring
둥근 화면 닦개 | 손바닥 털공 닦개 | T
> 1.52-2.05 | 고리 걸이 1단(긴 줄) | 2x8 | 25
> 1.08-1.48 | 고리 걸이 1단(짧은 줄) | 1x10 | 15
> 0.84-1.04 | 칸막이 트레이 | 3x12,6x6 | 5
> 0.44-0.80 | 계단 받침 3단 | 4x5 | 35
> 0.10-0.40 | 바구니 4개 | 5x12 | 15
# A17 47 #B98556 숲 동물 인형
앉은 갈색 곰 | 짧은 털, 체크 목도리 | 3 | sitting brown plush bear with a checked scarf
긴 귀 토끼 | 늘어진 귀, 리넨 옷 | 3 | floppy-eared cream plush rabbit in a linen dress
서 있는 여우 | 길쭉한 몸, 큰 꼬리 | 3 | standing slim orange plush fox with a big tail
누운 사슴 | 접은 다리, 점박이 등 | 3 | lying plush fawn with folded legs and spotted back
둥근 부엉이 | 공 같은 몸, 회색 | 3 | ball-shaped gray plush owl
> 1.44-2.05 | 세우기 | 1x3 | 30
> 0.96-1.40 | 세우기(어깨동무) | 2x4,5x2 | 15
> 0.60-0.92 | 눕혀 놓기 | 4x3 | 35
> 0.10-0.56 | 큰 바구니 | 3x6,5x5 | 5
# A18 48 #4E8FB0 바다 동물 인형
긴 고래 | 팔 길이, 남색·흰 배 | 3 | long navy plush whale with white ribbed belly
조각 천 문어 | 산호·크림 줄무늬 리넨, 매듭 지은 납작 다리 여덟 | 3 | striped coral and cream linen patchwork octopus with ribbon legs
배 깔고 누운 펭귄 | 회색 아기, 미끄럼 자세 | 3 | gray baby penguin plush sliding on its belly
바다거북 | 초록 누빔 등딱지 | 3 | plush sea turtle with a quilted green shell
가오리 | 넓은 날개, 웃지 않는 납작 몸 | 3 | flat wide plush manta ray in slate blue
> 1.64-2.05 | 눕혀 놓기 | 1x2 | 25
> 1.30-1.60 | 세우기 | 3x5 | 20
> 0.80-1.26 | 고리에 걸기 | 2x4,5x2 | 20
> 0.10-0.76 | 비스듬한 통 | 4x7,1x3 | 10
# A19 49 #D8C7A0 컵과 그릇
도넛 손잡이 머그 | 두꺼운 도자, 흰·분홍 손잡이 | 3 | thick white ceramic mug with a round pink donut-shaped handle
뚜껑 달린 양철 컵 | 법랑, 파란 테 | 3 | white enamel tin cup with blue rim and wooden lid
손잡이 달린 유리 보온 물병 | 나무 마개, 천 끈 | 3 | matte sage tumbler bottle with a wooden cap and cloth strap
고양이 귀 시리얼 그릇 | 귀 솟은 깊은 그릇, 살구색 | 3 | deep apricot ceramic bowl with two small ears on the rim
나눔 접시 | 세 칸 잎 꼴 접시, 초록 | 3 | leaf-shaped green ceramic plate with three sections
나무 수저 세트 | 천 주머니, 너도밤나무 | 3 | beechwood spoon and chopsticks in a striped cloth pouch
> 1.60-2.05 | 접시 세움대 | 5x5 | 25
> 1.24-1.56 | 컵 고리에 걸기 | 1x6 | 15
> 0.98-1.20 | 겹쳐 쌓기 | 4x9 | 20
> 0.58-0.94 | 세우기 | 3x8 | 10
> 0.10-0.54 | 나무 상자 + 바구니 | 2x8,6x8 | 30
# A20 50 #E46E8C 파티용품
종이 고깔 모자 | 줄무늬 원뿔, 방울 | 4 | striped cone party hat with a pompom
비닐 풍선 다발 | 별·초승달 꼴 은빛 | 4 | bunch of silver star and crescent foil balloons
종이 접시와 컵 묶음 | 물결 테 분홍 접시 | 4 | stack of scalloped pink paper plates and cups
삼각 깃발 줄 | 천 깃발 일곱 개, 여러 무늬 | 4 | fabric bunting garland with seven patterned flags, coiled
기다란 초 묶음 | 가는 파스텔 초 열 자루 | 4 | bundle of ten tall thin pastel birthday candles
종이 폭죽 통 | 돌리는 통, 금빛 점 | T
> 1.20-2.05 | 매달기(풍선·깃발) | 2x2,4x2 | 20
> 0.92-1.16 | 겹쳐 쌓기 | 1x12 | 15
> 0.64-0.88 | 걸이 1단 | 5x9 | 10
> 0.34-0.60 | 눕혀 쌓기 | 3x8 | 25
> 0.10-0.30 | 상자 세우기 | 6x14 | 5
# A21 51 #A9B7D6 쿠션과 큰 베개 인형
구름 쿠션 | 넓은 구름, 털 짧은 흰색 | 3 | wide white cloud-shaped cushion
식빵 쿠션 | 도톰한 식빵 한 쪽 | 3 | thick toast slice cushion
긴 악어 베개 | 가로로 긴 몸, 연두 | 3 | long light green crocodile body pillow
둥근 달 쿠션 | 회색 분화구 무늬 | 3 | round full moon cushion with soft craters
목 베개 오리 | 말굽 꼴, 노란 머리 | 3 | yellow duck U-shaped neck pillow
> 1.24-2.05 | 세우기(큰 것 둘) | 1x1,4x1 | 20
> 0.74-1.20 | 겹쳐 쌓기 | 2x5 | 25
> 0.40-0.70 | 고리에 걸기 | 5x4 | 15
> 0.10-0.36 | 눕혀 놓기 | 3x2 | 5
# A22 52 #8DB255 채소·과일 인형
당근 인형 | 길쭉, 잎 술 | 3 | tall plush carrot with a leafy top
완두콩 꼬투리 | 지퍼 열면 콩 세 알 | 3 | open plush pea pod with three round peas
아보카도 반쪽 | 펠트, 얼굴 없음, 씨앗 공 | 3 | plush avocado half with a removable ball seed
가지 인형 | 골덴 보라 몸, 얼굴 없음 | 3 | curved purple plush eggplant
파인애플 인형 | 누빔 몸, 뾰족 잎 | 3 | quilted plush pineapple with spiky leaves
> 1.48-2.05 | 나무 상자 기울임 | 1x8 | 10
> 1.10-1.44 | 단독 받침 | 5x3 | 40
> 0.70-1.06 | 나무 상자 기울임 | 3x6,4x5 | 10
> 0.10-0.66 | 큰 광주리 | 2x9 | 20
# A23 53 #CC5F7A 봉제·털실 키링
털실 방울 키링 | 큰 자주 방울, 가죽 끈 | 4 | large burgundy pompom keychain with a leather loop
빨간 털실 아기 신 키링 | 손가락만 한 뜨개 신 한 짝, 흰 리본 | 4 | tiny knitted red baby bootie keychain with a ribbon
뜨개 해바라기 키링 | 코바늘 꽃, 노랑 | 4 | crocheted sunflower keychain
작은 책가방 키링 | 열리는 미니 가방, 남색 | 4 | miniature navy backpack keychain
술 달린 실 키링 | 세 색 긴 술 | 4 | keychain with three long thread tassels in teal, pink and mustard
졸린 양 키링 | 곱슬 털, 눈 감음 | 4 | small curly plush sleepy sheep keychain
> 1.72-2.05 | 나뭇가지 걸이 | 5x8 | 30
> 1.34-1.68 | 걸이 1단 | 1x9 | 15
> 0.98-1.30 | 걸이 1단 | 4x4,2x5 | 25
> 0.68-0.94 | 바구니 3개 | 3x9,6x9 | 5
> 0.10-0.64 | 회전 걸이대 | 2x10,5x6 | 20
# A24 54 #5E6B73 금속·아크릴 키링
놋쇠 휘파람 키링 | 작은 호루라기 | 4 | small brass whistle keychain
달 분화구 금속 키링 | 묵직한 은빛 원판 | 4 | round silver moon disc keychain with craters
아크릴 화분 키링 | 두꺼운 조각, 선인장 | 4 | thick acrylic charm keychain of a potted cactus
가죽 이름표 키링 | 글자 없는 갈색 타원 | 4 | blank oval brown leather tag keychain
에나멜 배지 묶음 | 산·나침반·모닥불 | 4 | three enamel pins of a mountain, a compass and a campfire on a blank card
열쇠 여러 개 고리 | 큰 놋쇠 고리, 걸쇠 | 4 | large brass key ring with a carabiner hook
> 1.42-2.05 | 구멍판 걸이(엇갈림) | 3x14,4x8 | 15
> 1.16-1.38 | 유리 칸 4개 | 2x4 | 35
> 0.78-1.12 | 걸이 2단 | 1x8,6x8 | 10
> 0.54-0.74 | 칸막이 트레이 | 5x10 | 20
> 0.10-0.50 | 서랍 4칸 | 3x8,4x8 | 0
# B01 55 #D4553F 펜 시험대
시험 종이 두루마리 | 폭 넓은 흰 종이 감개, 오크 받침 | T
구멍 난 오크 펜 받침 | 서른 구멍 나무 덩이, 펜 | T
작은 만년필 상자 | 뚜껑 연 상자, 초록 펜 | 4 | open small gift box with a dark green fountain pen
유리 펜 | 비틀린 푸른 유리 몸 | 4 | twisted opaque blue glass dip pen on a ceramic rest
잉크병 계단 | 네모 병 여섯, 다른 색 | T
가죽 펜 싸개 | 한 자루 넣는 갈색 집 | 4 | single brown leather pen sleeve with a pen tip showing
> 위 1.20-1.45 | 가운데 종이 + 펜 받침 둘 | 1x1,2x2 | 40
> 동 0.72-1.12 | 유리 칸 | 3x4,4x2 | 30
> 동 0.12-0.68 | 계단 받침 | 5x12 | 20
> 서 0.62-1.12 | 걸이 1단 | 6x10 | 15
> 서 0.12-0.58 | 서랍 3칸 | 3x6 | 0
# B02 56 #F2E3C4 책상 문구 세트
칸칸이 책상 정리함 | 층진 자작나무 상자 | 4 | tiered birch desk organizer with small drawers
황새 꼴 가위 | 긴 부리 날, 놋쇠 | 4 | brass stork-like slim embroidery scissors, original simple shape
타조 가죽 무늬 책상 깔개 | 말아 둔 큰 깔개, 초록 | T
집게 유리병 | 둥근 병에 색 집게 | 4 | small jar filled with colored binder clips, opaque cork lid
삼각자와 놋쇠 자 | 겹쳐 묶은 세트 | 4 | brass ruler and wooden set square tied together
귀여운 스테이플러 | 둥근 조약돌 꼴, 하늘색 | 4 | round pebble-shaped pale blue stapler
고체 풀 셋 | 짧은 원통, 종이 감음 | T
> 위 1.20-1.52 | 단독 받침(층진 것) | 1x1,6x3 | 45
> 동 0.80-1.12 | 세우기 | 4x6,7x6 | 10
> 동 0.46-0.76 | 걸이 | 2x6,5x4 | 20
> 동 0.12-0.42 | 세우기 | 1x2 | 30
> 서 0.12-1.12 | 두루마리 세워 꽂기 | 3x9 | 10
# B03 57 #A7C4B5 생활 소품
도자 향 꽂이 | 산봉우리 꼴, 회색 | 3 | gray ceramic incense holder shaped like mountain peaks
물결 초 | 비틀린 기둥 초, 라벤더 | 3 | twisted lavender pillar candle
접이 장바구니 주머니 | 딸기 꼴로 접힌 천 | 3 | foldable shopping bag packed into a small strawberry pouch
누빔 화장 파우치 | 겨자색 네모, 지퍼 | 3 | mustard quilted zip pouch
짧은 접이 우산 | 물방울 무늬, 나무 손잡이 | 3 | short folded umbrella with polka dots and wooden handle
탁상 거울 | 구름 꼴 테, 은빛 | 3 | small tabletop mirror with a cloud-shaped mint frame, plain gray mirror face
> 위 1.20-1.55 | 단독 받침 셋(높이 다르게) | 6x1,1x2,2x3 | 35
> 동 0.60-1.12 | 바구니 2개 | 3x12 | 10
> 동 0.12-0.56 | 책꽂이처럼 세우기 | 4x8 | 20
> 서 0.70-1.12 | 유리 칸 | 2x5,1x3 | 30
> 서 0.12-0.66 | 우산 꽂이 | 5x11 | 5
# B04 58 #C7B2D9 접은 잠옷
라벤더 단추 잠옷 한 벌 | 접은 윗옷+바지, 새틴 | 3 | folded lavender satin button pajama set tied with ribbon
구름 무늬 잠옷 원피스 | 옷걸이에 건 긴 면 옷 | 3 | long white cotton nightgown with small blue clouds, hanging flat
초록 체크 플란넬 바지 | 접은 바지, 끈 | 3 | folded green plaid flannel pajama pants with drawstring
달 자수 눈 가리개 | 남색 새틴, 금실 | 4 | navy satin sleep mask with embroidered gold moon
곰 귀 수면 모자 | 폭신한 갈색 두건 | 3 | fluffy brown hooded sleep cap with bear ears
> 위 1.20-1.50 | 눕혀 펼치기 + 단독 받침 | 1x2,4x2 | 40
> 동 0.12-1.12 | 옷걸이 봉 | 2x9 | 10
> 서 0.76-1.12 | 겹쳐 쌓기 | 3x10 | 15
> 서 0.44-0.72 | 계단 받침 | 5x4 | 30
> 서 0.12-0.40 | 겹쳐 쌓기 | 1x8 | 20
# B05 59 #E9B08A 실내화와 포근한 옷
토끼 귀 실내화 | 분홍 털, 귀 달림 | 3 | pair of pink fluffy slippers with rabbit ears
양털 조끼 | 짧은 크림 조끼, 나무 단추 | 3 | short cream fleece vest with wooden toggles
수면 양말 말이 | 줄무늬 도톰한 양말 묶음 | 4 | rolled pair of thick striped fuzzy socks
무릎 담요 | 말아 끈으로 묶음, 벽돌색 | 3 | rolled brick-red lap blanket with leather straps
물주머니 뜨개 덮개 | 꽈배기 무늬, 회색 | 3 | hot water bottle in a gray cable-knit cover
천 실내화 | 앞 막힌 리넨, 남색 | 3 | pair of navy linen closed-toe house slippers
> 위 1.20-1.42 | 바구니 2개 | 3x16 | 20
> 동 0.78-1.12 | 신발처럼 줄 세우기 | 1x4 | 15
> 동 0.48-0.74 | 신발처럼 줄 세우기 | 6x5 | 15
> 동 0.12-0.44 | 눕혀 쌓기(말이) | 4x7 | 10
> 서 0.52-1.12 | 옷걸이 봉 | 2x7 | 20
> 서 0.12-0.48 | 세우기 | 5x6 | 25
# B06 62 #B23A48 선물 꾸러미
보자기로 싼 상자 | 자주 비단, 매듭 | 2 | gift box wrapped in burgundy silk cloth with a big knot
차와 컵 선물 바구니 | 뚜껑 바구니, 짚 채움 | 2 | small wicker gift hamper with a cup, plain tea tins and straw
꽃 비누 상자 | 창 난 상자, 장미 꼴 비누 | 4 | round box of rose-shaped soaps, open lid
축하 원통 | 긴 종이 통, 금 테 | T
작은 액자 | 물결 테 도자, 꽃 그림 테, 가운데 빈칸 | 4 | small wavy ceramic photo frame with a painted meadow
> 위 1.20-1.62 | 단독 받침(큰 것 하나) | 1x1,2x1 | 35
> 남 0.66-1.12 | 세우기 | 2x3 | 25
> 남 0.12-0.62 | 겹쳐 쌓기 | 3x9 | 15
> 북 0.56-1.12 | 기대 세우기 | 5x6 | 20
> 북 0.12-0.52 | 원통 눕혀 쌓기 | 4x14 | 5
# B07 63 #2F6B5E 이달의 문구 가 — 숲 산책
도감 꼴 노트 | 두꺼운 초록 천, 버섯 그림 | 4 | dark green field-guide style notebook with a painted mushroom, no text
나뭇가지 연필 | 껍질 남은 가지 연필 셋 | 4 | three pencils made from natural twigs
도토리 꼴 지우개 | 상자에 담은 도토리 여섯 | 4 | small tray of six acorn-shaped erasers
채집 가방 필통 | 천 말이, 가죽 끈 | 4 | canvas roll pencil case with leather strap and buckle, closed
이끼 유리 문진 | 반구, 초록 이끼 | 4 | half-dome paperweight with green moss inside
> 위 1.20-1.58 | 통나무 받침(높이 셋) | 1x2,5x3 | 40
> 남 0.12-1.12 | 기대 세우기(한 칸 높게) | 1x6,4x4 | 25
> 북 0.70-1.12 | 바구니 | 3x9,2x9 | 10
> 북 0.12-0.66 | 눕혀 쌓기 | 4x9 | 30
# B08 64 #27345C 이달의 문구 나 — 별밤
별자리 접이 지도 | 남색 종이, 은빛 점과 선 | 4 | half-unfolded navy star map with silver dots and lines, no text
금속 별 책갈피 묶음 | 얇은 별 셋, 남색 술 | 4 | three thin metal star bookmarks with navy tassels
야광 별 봉지 | 크라프트 봉지에서 쏟아진 연두 별 | 4 | clear bag of pale green glow stars
달 모양 메모꽂이 | 놋쇠 초승달 집게 | 4 | brass crescent moon memo clip stand
밤하늘 필통 | 둥근 통 꼴, 남색 천 | 4 | cylindrical navy fabric pencil case with tiny embroidered stars
작은 별 비추개 | 반구 등, 구멍 뚫린 별 | 4 | small dome star projector lamp in dark blue
> 위 1.20-1.48 | 둥근 회전 받침 | 6x2,4x4 | 30
> 남 0.84-1.12 | 걸이 | 2x8,3x8 | 10
> 남 0.12-0.80 | 큰 그림판 + 세우기 | 1x3 | 45
> 북 0.50-1.12 | 계단 받침 3단 | 5x9 | 15
> 북 0.12-0.46 | 서랍 2칸 | 1x8 | 0
# C01 60 #7FA9C6 계절 상품 가 — 겨울 나들이
눈꽃 벙어리장갑 | 남색 털실, 흰 눈꽃 | 3 | pair of navy knitted mittens with white snowflakes
방울 털모자 | 겨자색 굵은 뜨개 | 3 | mustard chunky knit beanie with a pompom
손난로 조약돌 | 둥근 충전 손난로, 하늘색 | 4 | smooth pebble-shaped pale blue electric hand warmer
오리 눈집게 | 눈 오리 만드는 빨간 집게 | 3 | red plastic snowball maker tongs with two round cups
귀마개 | 흰 털, 빨간 띠 | 3 | white fluffy earmuffs with a red band
> 위 0.85-1.35 | 단독 받침 셋 + 바구니 | 2x5,1x6 | 25
> 위 0.85-1.02 | 칸막이 트레이 | 3x8,4x6 | 10
> 아래 0.12-0.75 | 나무 상자 | 5x8 | 30
# C02 61 #A8322F 계절 상품 나 — 성탄과 새해
작은 트리 | 손 두 뼘, 나무 구슬 | 2 | small tabletop fir tree with wooden beads and a burlap base
복주머니 | 빨강 비단, 색동 끈 | 2 | red silk Korean lucky pouch with rainbow-striped trim
솔방울 화환 | 둥근 솔방울·붉은 열매 | 3 | round wreath of pinecones and red berries
유리 방울 상자 | 여섯 칸 상자, 빨강·금 | 4 | open box with six red and gold tree baubles
도자 산타 집 등 | 눈 지붕 작은 집, 노란 창 | 3 | small white ceramic snowy house lantern with glowing windows
> 위 0.85-1.45 | 가운데 높은 받침 | 1x3,3x1 | 30
> 위 0.85-1.10 | 줄지어 세우기 | 5x5,2x8 | 15
> 아래 0.12-0.75 | 눕혀 쌓기 | 4x12 | 20
# W01 65 #EFE3CC 앞 유리 큰 인형
큰 곰 모형 | 앉은 키 0.9 m, 우유색 곱슬 털 | T
빨간 여행 가방 | 낡은 작은 네모 가방 | T
종이 달과 별 | 매단 두꺼운 종이, 금빛 | T
작은 생쥐 인형 | 곰 무릎에 앉은 회색 생쥐, 노란 비옷 | 3 | small gray plush mouse in a yellow raincoat
> 앞 0.60-1.60 | 단독(가운데에서 왼쪽) | 1x1,4x1 | 35
> 앞 0.60-0.90 | 단독(오른쪽) | 2x1 | 50
> 앞 1.70-2.30 | 매달기 | 3x5 | 60
# K01 104 #DD983E 뽑기 통 2칸
위 칸 캡슐 가득 | 주황·흰 캡슐, 속이 비침 | T
아래 칸 캡슐 가득 | 청록·노랑 캡슐, 크기 큼 | T
동전 돌리개 | 둥근 은빛 손잡이, 나오는 입 | T
뽑기 견본 그림판 | 글자 없는 작은 물건 그림 여섯 | 4 | small blank-bordered picture card showing six tiny toy animals
> 앞 0.75-1.40 | 투명 통 | 1x40,3x1,4x1 | 15
> 앞 0.10-0.75 | 투명 통 | 2x24,3x1 | 25
# R01 102 #D9CDB8 계산대 뒤 직원 포장 선반
접힌 쇼핑백 세 크기 | 흰 종이, 빨간 끈, 글자 없음 | T
얇은 종이 두루마리 | 흰 습자지 큰 감개, 톱날 | T
빨간 포장 끈 감개 | 철제 받침 위 넓은 리본 | T
접이 상자 뭉치 | 펴지 않은 크라프트 판 | T
투명 봉투 상자 | 칸막이 종이 상자 | T
> 1.66-2.05 | 눕혀 쌓기 | 4x20 | 30
> 1.22-1.62 | 책꽂이처럼 세우기 | 1x30 | 10
> 0.86-1.18 | 가로 막대 끼우기 | 2x1,3x4 | 25
> 0.10-0.82 | 상자 + 빈 자리(직원 물건) | 5x4 | 50
# R02 66 #B58D62 계산대 위
사탕 단지 | 뚜껑 단지, 줄무늬 막대 사탕 | 4 | ceramic jar filled with striped stick candies
선물권 봉투 꽂이 | 나무 꽂이, 무지 봉투 | T
작은 화분 엽서꽂이 | 콘크리트 화분, 다육이 | 4 | tiny concrete planter with succulent and a slot holding a blank card
벨 | 놋쇠 누름 종 | T
미니 손거울 바구니 | 조개 꼴 접이 거울, 진주빛 | 4 | small shell-shaped folding hand mirror in pearl pink
> 위 0.95-1.25 | 왼쪽 모음 + 가운데 비움(계산 자리) | 1x1,5x8,3x1 | 60
> 위 0.95-1.10 | 오른쪽 끝 | 2x1,4x1 | 70
'''
KN={'4':'그림 4x4','3':'그림 3x3','2':'그림 2x2','T':'입체'}
M=[];cur=None
for l in S.strip().splitlines():
    if l[0]=='#':
        _,n,i,c,t=l.split(' ',4);o=J[int(i)];assert o['room'].startswith('아트박스')
        cur=dict(번호=n,도면번호=int(i),이름=o['label'],도면주제=o.get('what') or {'K01':'뽑기 통','R01':'포장·쇼핑백'}[n],주제=t,자리=o['box'],높이=o['h'],앞=o['face'],대표색=c,상품=[],진열=[]);M.append(cur)
    elif l[0]=='>':
        a,m,g,e=[x.strip() for x in l[1:].split('|')];p=a.split();z=p[-1].split('-')
        cur['진열'].append(dict(면=p[0] if len(p)>1 else '앞',아래=float(z[0]),위=float(z[1]),방식=m,상품=[dict(상품=f"{cur['번호']}-{q.split('x')[0]}",개수=int(q.split('x')[1])) for q in g.split(',') if q!='-'],빈틈=int(e)))
    else:
        p=[x.strip() for x in l.split('|')];d=dict(번호=f"{cur['번호']}-{len(cur['상품'])+1}",이름=p[0],모양색소재=p[1],표현=KN[p[2]])
        if p[2]!='T':d['영어']=p[3]
        cur['상품'].append(d)
# 검사
A=[p for m in M for p in m['상품']];err=[]
for k in ['이름','영어']:
    v=[p[k] for p in A if k in p];err+=[f'겹친 {k}: {x}' for x in set(v) if v.count(x)>1]
v=[m['대표색'] for m in M];err+=[f'겹친 색 {x}' for x in set(v) if v.count(x)>1]
for m in M:
    use={q['상품'] for r in m['진열'] for q in r['상품']};al={p['번호'] for p in m['상품']}
    if use!=al:err.append(f"{m['번호']} 진열에 없는 상품 {sorted(al-use)} {sorted(use-al)}")
    top=m['높이']
    for r in m['진열']:
        if r['아래']>=r['위'] or (m['번호'][0]=='A' and r['위']>top):err.append(f"{m['번호']} 높이 {r}")
def sig(m):return [(r['면'],r['아래'],r['위'],re.sub(r'\d.*|\(.*','',r['방식']).strip()) for r in m['진열']]
def sim(a,b):
    a,b=sig(a),sig(b);n=0
    for f,x,y,w in a:n+=max([.5*(max(0,min(y,Y)-max(x,X))/(max(y,Y)-min(x,X)))+.5*(w==W_) for F,X,Y,W_ in b if F==f]+[0])
    return n/max(len(a),len(b))
T=sorted(((round(sim(a,b),2),a['번호'],b['번호']) for i,a in enumerate(M) for b in M[i+1:]),reverse=True)
err+=[f'배열이 닮음 {t}' for t in T if t[0]>=.8]
json.dump({'설명':'10층 아트박스 매대표. 매대마다 상품·배열·높이·빈틈·대표 색이 다 다름. 높이는 m, 바닥에서 잰 값. 빈틈은 %','바탕':'../도면/10F_v3_안.json 의 objs 번호','매장색':{'철판':'#F7F6F2','오크':'#C9B496','포인트':'#C8372D'},'매대':M},open(H+'/매대표.json','w'),ensure_ascii=False,indent=1)
n={k:sum(p['표현']==k for p in A) for k in KN.values()}
o=['# 10층 아트박스 매대표 (본보기 매장, 2026-12-23)','> `매대표_만들기.py`가 만듦(표를 고치려면 그 파일을 고침). 기계가 읽을 것은 `매대표.json`.',
f"> 매대 {len(M)}개(벽 진열장 24, 섬 8, 평대 2, 앞 유리 1, 뽑기 통 1, 계산대 뒤 선반 1, 계산대 1), 고유 상품 {len(A)}가지. 상품은 두 매대에 겹치지 않음.",
f"> 표현: 그림 4x4 {n['그림 4x4']}개, 3x3 {n['그림 3x3']}개, 2x2 {n['그림 2x2']}개, ChatGPT 입체 {n['입체']}개.",
f"> 검사: 상품 이름·그림 설명·대표 색 겹침 0, 배열 닮음(높이+방식) 가장 큰 짝 {T[0][1]}·{T[0][2]} = {T[0][0]} (0.80 미만이어야 함).",'',
'## ChatGPT가 지킬 것','- 몸통은 흰 철판 #F7F6F2 + 오크 #C9B496, 빨강 #C8372D은 가격 띠·테두리 같은 작은 포인트만. 대표 색은 뒤판이나 선반 앞띠에만 옅게.',
'- 선반 높이와 빈틈은 표 그대로(매대마다 다름). 빈틈은 비워 둠 — 다른 매대 상품으로 채우지 않음.','- 같은 상품이 여러 개일 때 각도 ±6도, 앞뒤 2~3cm, 한두 개는 눕히거나 비움.',
'- 섬은 두 긴 면과 윗면이 서로 다름. 멀리서 쓰는 가벼운 모형도 매대마다 따로.','- 글자·상표 없음. 가격표는 빈 흰 카드.','']
for m in M:
    o+=[f"## {m['번호']} {m['주제']}",f"도면 {m['도면번호']}번 · {m['이름']} · 자리 {m['자리']} · 앞 {m['앞']} · 대표 색 {m['대표색']}",'','| 상품 | 모양·색·소재 | 표현 |','|---|---|---|']
    o+=[f"| {p['번호']} {p['이름']} | {p['모양색소재']} | {p['표현']} |" for p in m['상품']]
    nm={p['번호']:p['이름'] for p in m['상품']}
    o+=['','| 면·높이(m) | 진열 방식 | 놓는 것 | 빈틈 |','|---|---|---|---|']
    o+=[f"| {r['면']} {r['아래']:.2f}~{r['위']:.2f} | {r['방식']} | "+(', '.join(f"{nm[q['상품']]} {q['개수']}" for q in r['상품']) or '없음')+f" | {r['빈틈']}% |" for r in m['진열']]+['']
open(H+'/매대표.md','w').write('\n'.join(o))
print('매대',len(M),'상품',len(A),n,'\n닮은 배열',T[:5],'\n문제',err or 0)
