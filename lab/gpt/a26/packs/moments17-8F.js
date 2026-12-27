/* AN’S a26 · 층별 상호작용. 원본 Moments17의 배정과 26~29 동작을 사용한다.
   위치와 높이는 m, 각도는 rad. 시뮬레이션의 배정 좌표와 관절 배열의 좌표계를 구분한다. */
;(function(G){
'use strict'
const D={"key":"8F","hash":"30c53154fb5d","ground":34.7,"slots":[{"id":1,"who":"네 식구","title":"소파 하나에 다 앉아 보기","steps":"부모 앉음 → 아이 끼어듦 → 넷이 꽉 → 웃음 → 일어남","sec":"20~30","change":"없음","score":10,"clip":"sofaDrop","style":"family","items":[],"mode":"P","tag":"좌판","limit":"소파에 함께 앉은 인원을 세며 가족 관계와 부모·아이 입장 순서는 보장하지 않음","places":[{"i":-14,"x":271.855,"z":1.475,"r":1.5708,"c":85,"h":0.427,"id":163,"label":"3인 소파 2.2×0.95 — 소파","k":"sofa3","H":0.8,"d":0,"off":0},{"i":-15,"x":271.855,"z":0.925,"r":1.5708,"c":86,"h":0.427,"id":163,"label":"3인 소파 2.2×0.95 — 소파","k":"sofa3","H":0.8,"d":0,"off":0},{"i":-16,"x":271.855,"z":0.375,"r":1.5708,"c":87,"h":0.427,"id":163,"label":"3인 소파 2.2×0.95 — 소파","k":"sofa3","H":0.8,"d":0,"off":0},{"i":-17,"x":271.855,"z":-0.175,"r":1.5708,"c":88,"h":0.427,"id":163,"label":"3인 소파 2.2×0.95 — 소파","k":"sofa3","H":0.8,"d":0,"off":0}]},{"id":2,"who":"손님","title":"프라이팬 들고 볶는 시늉","steps":"손잡이 잡음 → 무게 봄 → 손목으로 톡톡 → 웃음","sec":"8~12","change":"팬 자리 바뀜","score":10,"clip":"cook","style":"pan","items":["fryingPan"],"mode":"","tag":"볶기","limit":"","places":[{"i":37,"x":333.26,"z":-19.4,"r":1.5708,"c":-1,"h":0,"id":111,"label":"양면 낮은 섬 1.2×0.6 — 팬 들어 보기","k":"isle","H":1.2,"d":0.45,"room":3,"off":0.09}]},{"id":3,"who":"아저씨","title":"프라이팬으로 야구 방망이 휘두르는 시늉","steps":"두 손으로 쥠 → 자세 → 아내가 팔 잡음 → 머쓱","sec":"6~9","change":"없음","score":10,"clip":"showWay","style":"bat","items":["fryingPan"],"mode":"P","tag":"타격","limit":"옆 손님이 말리는 몸짓까지 적용하며 소매를 붙잡는 손가락과 부부 관계는 미구현","places":[{"i":23,"x":335.08,"z":-19.17,"r":1.5708,"c":-1,"h":0,"id":96,"label":"벽 진열장 0.9×0.4 — 프라이팬","k":"gond","H":2.1,"d":0.45,"room":3,"off":0.09},{"i":24,"x":335.08,"z":-20.07,"r":1.5708,"c":-1,"h":0,"id":97,"label":"벽 진열장 0.9×0.4 — 냄비","k":"gond","H":2.1,"d":0.45,"room":3,"off":0.09}]},{"id":4,"who":"손님","title":"바구니를 모자처럼 써 보기","steps":"바구니 듦 → 머리에 → 친구가 사진 → 얼른 벗음","sec":"8~14","change":"바구니 자리 바뀜","score":10,"clip":"tryOn","style":"hat","items":["basket"],"mode":"P","tag":"착용","limit":"옆 사람이 있을 때 사진 자세를 취하며 실제 사진 파일 저장은 생략","places":[{"i":11,"x":331.08,"z":-36.55,"r":1.5708,"c":-1,"h":0,"id":43,"label":"벽 진열장 0.9×0.4 — 바구니","k":"gond","H":2.1,"d":0.45,"room":1,"off":0.09},{"i":10,"x":331.08,"z":-35.65,"r":1.5708,"c":-1,"h":0,"id":42,"label":"벽 진열장 0.9×0.4 — 수건","k":"gond","H":2.1,"d":0.45,"room":1,"off":0.09}]},{"id":5,"who":"부부","title":"소파에 앉아 \"TV는 저기\" 허공 가리키기","steps":"앉음 → 기댐 → 다리 뻗음 → 앞 가리킴 → 다시 옆 소파","sec":"30~60","change":"방석 눌림","score":8,"clip":"guide","style":"tv","items":[],"mode":"P","tag":"지목","limit":"이웃 소파로 옮기는 경로와 방석 변형은 없음","places":[{"i":-18,"x":275.775,"z":-0.065,"r":0,"c":89,"h":0.427,"id":168,"label":"3인 소파 2.2×0.95 — 소파","k":"sofa3","H":0.8,"d":0,"off":0},{"i":-19,"x":277.425,"z":-0.065,"r":0,"c":92,"h":0.427,"id":168,"label":"3인 소파 2.2×0.95 — 소파","k":"sofa3","H":0.8,"d":0,"off":0}]},{"id":6,"who":"손님","title":"접시 뒤집어 값 보고 조용히 내려놓기","steps":"집음 → 뒤집음 → 눈 커짐 → 살살 놓음","sec":"6~10","change":"없음","score":8,"clip":"rackCheck","style":"price","items":["plate"],"mode":"","tag":"반전","limit":"눈동자 확대는 고개를 뒤로 젖히는 몸짓으로 표현","places":[{"i":97,"x":327.45,"z":-1.21,"r":0,"c":-1,"h":0,"id":218,"label":"평대 1.2×0.8 — 접시","k":"flat2","H":0.8,"d":0.48,"room":5,"off":0.1}]},{"id":7,"who":"HERVINOX 직원","title":"방금 내린 커피 시음 주기","steps":"기계 누름 → 작은 컵 → 쟁반 → 손님이 후 → 엄지 척","sec":"30~50","change":"컵 줄 하나씩 사라짐","score":8,"clip":"taste","style":"coffee","items":["sampleCup"],"mode":"EP","tag":"시음","limit":"컵을 내밀고 받는 자리까지 연결하며 커피머신 버튼·재고·거절 분기는 없음","places":[{"i":159,"x":308.64,"z":-49.6,"r":-1.5708,"c":-1,"h":0,"id":18,"label":"벽 쪽 체험대 2.4×0.6 — 커피·토스터 써 보기","k":"dbar","H":0.9,"d":0.48,"room":0,"off":0.1},{"i":160,"x":308.64,"z":-50.4,"r":-1.5708,"c":-1,"h":0,"id":18,"label":"벽 쪽 체험대 2.4×0.6 — 커피·토스터 써 보기","k":"dbar","H":0.9,"d":0.48,"room":0,"off":0.1}]},{"id":8,"who":"연인","title":"커플 잠옷 대 보기","steps":"하나씩 몸에 댐 → 서로 봄 → 거울 → 고름","sec":"15~25","change":"잠옷 두 벌 빠짐","score":8,"clip":"showClothes","style":"night","items":["knit"],"mode":"P","tag":"대보기","limit":"거울 반사와 매장 재고 차감은 없음","places":[{"i":81,"x":328.425,"z":-35.36,"r":0,"c":-1,"h":0,"id":51,"label":"평대 1.5×0.9 — 잠옷","k":"flat","H":0.8,"d":0.48,"room":1,"off":0.1},{"i":82,"x":327.675,"z":-35.36,"r":0,"c":-1,"h":0,"id":51,"label":"평대 1.5×0.9 — 잠옷","k":"flat","H":0.8,"d":0.48,"room":1,"off":0.1}]},{"id":9,"who":"손님","title":"이불 손등으로 쓸고 얼굴 대 보기","steps":"손바닥 → 손등 → 볼에 댐 → 눈 감음","sec":"8~12","change":"이불 끝 접힘","score":7,"clip":"lowShelf","style":"touch","items":["pillow"],"mode":"","tag":"감촉","limit":"접은 이불 견본을 들어 볼 쪽으로 대며 손등과 눈 감기까지는 미확인","places":[{"i":10166,"x":292.02,"z":-52.94,"r":3.14159,"c":-1,"h":0,"id":6,"label":"평대 1.2×0.8 — 만져 보는 이불","k":"flat2","H":0.8,"d":0.46,"room":6,"new":true}]},{"id":10,"who":"신혼부부","title":"커플 머그 고르다 서로 다른 색 들기","steps":"각자 하나씩 → 맞대 봄 → 바꿔 듦 → 같은 색으로","sec":"20~40","change":"머그 두 개 빠짐","score":7,"clip":"toast","style":"mugs","items":["steelCup"],"mode":"P","tag":"비교","limit":"서로 다른 색을 들어 비교하고 되놓으며 맞교환·구매는 미구현","places":[{"i":107,"x":331.85,"z":3.19,"r":0,"c":-1,"h":0,"id":228,"label":"양면 낮은 진열장 0.9×0.75 — 머그","k":"dgon","H":1.2,"d":0.48,"room":5,"off":0.1},{"i":108,"x":330.95,"z":3.19,"r":0,"c":-1,"h":0,"id":229,"label":"양면 낮은 진열장 0.9×0.75 — 머그","k":"dgon","H":1.2,"d":0.48,"room":5,"off":0.1}]},{"id":11,"who":"손님","title":"체험대에서 뒤집개·집게 집어 딱딱","steps":"집게 집음 → 두 번 딱딱 → 다음 도구","sec":"5~9","change":"도구 순서 바뀜","score":7,"clip":"breadTongs","style":"pinch","items":["tongs"],"mode":"","tag":"집게","limit":"뒤집개로 바꾸는 후속 동작은 없음","places":[{"i":41,"x":331.3,"z":-21,"r":0,"c":-1,"h":0,"id":116,"label":"체험대 2.4×0.8 — 조리 도구 만져 보기","k":"demo","H":0.9,"d":0.45,"room":3,"off":0.09}]},{"id":12,"who":"손님","title":"베개 두 손으로 꾹꾹 누르기","steps":"집음 → 가운데 누름 → 부푸는 것 봄 → 다른 것과 견줌","sec":"8~15","change":"베개 자리 바뀜","score":6,"clip":"rackCheck","style":"press","items":["pillow"],"mode":"","tag":"압축","limit":"같은 베개를 두 번 누르고 복원하며 두 번째 제품은 미배정","places":[{"i":10168,"x":290.24,"z":-51,"r":4.71239,"c":-1,"h":0,"id":1,"label":"벽 선반 1.2×0.4 — 베개","k":"shelfb","H":2.4,"d":0.46,"room":6,"new":true}]},{"id":13,"who":"손님","title":"책상 서랍 열고 의자 빼 앉아 보기","steps":"의자 뺌 → 앉음 → 타자 치는 시늉 → 서랍 엶","sec":"20~35","change":"의자 자리 바뀜","score":6,"clip":"typeKeys","style":"desk","items":[],"mode":"","tag":"착석","limit":"타자 시늉까지 적용하며 책상과 의자가 묶인 모형이라 서랍·의자 이동 없음","places":[{"i":-102,"x":269.7,"z":8.938,"r":3.14159,"c":46,"h":0.44,"id":208,"label":"의자 0.44","k":"chair","H":0.85,"d":0,"off":0}]},{"id":14,"who":"가구 상담 직원","title":"상담 탁자에서 방 그림 그려 주기","steps":"마주 앉음 → 종이에 그림 → 손님이 고개 갸웃 → 다시 그림","sec":"300~600","change":"종이에 선 늘어남","score":6,"clip":"sketchSeated","style":"plan","items":["printSheet","pencil"],"mode":"EP","tag":"상담","limit":"방 선을 그리며 맞은편 상담자와의 실제 계약은 없음","places":[{"i":-94,"x":275.45,"z":8.688,"r":3.14159,"c":38,"h":0.44,"id":197,"label":"의자 0.44","k":"chair","H":0.85,"d":0,"off":0},{"i":-96,"x":275.45,"z":7.212,"r":0,"c":40,"h":0.458,"id":199,"label":"의자 0.44","k":"chair","H":0.85,"d":0,"off":0}]},{"id":15,"who":"손님","title":"접시 톡톡 두드려 소리 듣기","steps":"집음 → 손톱으로 톡 → 귀 가까이 → 옆 접시","sec":"8~12","change":"없음","score":6,"clip":"rackCheck","style":"tap","items":["plate"],"mode":"","tag":"두드림","limit":"접시를 두드리고 기울여 보며 귀에 붙이는 단계와 소리는 생략","places":[{"i":98,"x":326.25,"z":-1.21,"r":0,"c":-1,"h":0,"id":219,"label":"평대 1.2×0.8 — 접시","k":"flat2","H":0.8,"d":0.48,"room":5,"off":0.1}]},{"id":16,"who":"손님","title":"상차림 식탁 앞에서 우리 집 식탁 상상하기","steps":"멈춤 → 의자 끝 만짐 → 접시 배열 사진","sec":"15~30","change":"없음","score":6,"clip":"camera","style":"table","items":["$phone"],"mode":"","tag":"촬영","limit":"상차림 옆 사진 자세만 적용하고 의자 이동은 없음","places":[{"i":10178,"x":267.72,"z":5.43,"r":1.5708,"c":-1,"h":0,"id":172,"label":"의자 0.44","k":"chair","H":0.85,"d":0.46,"room":4,"new":true}]},{"id":17,"who":"손님","title":"자주에서 디퓨저 맡아 보기","steps":"들어 코에 댐 → 눈 감음 → 다음 것 → 재채기","sec":"10~18","change":"병 자리 바뀜","score":6,"clip":"taste","style":"scent","items":["$scent"],"mode":"","tag":"시향","limit":"한 병을 맡고 몸을 뒤로 빼며 다음 병을 바꾸지 않음","places":[{"i":74,"x":327.95,"z":-40.66,"r":3.14159,"c":-1,"h":0,"id":46,"label":"벽 선반 1.2×0.4 — 디퓨저·담요","k":"shelfb","H":2.4,"d":0.48,"room":1,"off":0.1}]},{"id":18,"who":"연인","title":"베개 들고 살짝 베개 싸움","steps":"한 명이 톡 → 다른 한 명 되갚음 → 직원 눈치 → 제자리","sec":"6~10","change":"베개 두 개 엇갈림","score":5,"clip":"carryBox","style":"fight","items":["pillow"],"mode":"P","tag":"장난","limit":"두 사람이 서로를 향해 베개를 흔들며 실제 타격과 교환은 생략","places":[{"i":10169,"x":268.94,"z":-35.8,"r":4.71239,"c":-1,"h":0,"id":28,"label":"벽 선반 1.2×0.4 — 베개","k":"shelfb","H":2.4,"d":0.46,"room":7,"new":true},{"i":10170,"x":268.94,"z":-34.6,"r":4.71239,"c":-1,"h":0,"id":27,"label":"벽 선반 1.2×0.4 — 베개","k":"shelfb","H":2.4,"d":0.46,"room":7,"new":true}]},{"id":19,"who":"할머니","title":"흔들의자에 앉아 흔들흔들","steps":"조심히 앉음 → 앞뒤로 흔듦 → 눈 감음 → 일어나기 싫음","sec":"60~180","change":"의자가 흔들림","score":5,"clip":"dozeOff","style":"rock","items":[],"mode":"","tag":"기대기","limit":"전시 흔들의자는 예약할 수 없어 같은 매장 라운지 의자에서 몸만 흔듦","places":[{"i":-1,"x":266.908,"z":-19.88,"r":-1.5708,"c":4,"h":0.427,"id":76,"label":"1인 의자 0.8×0.8 — 라운지 의자","k":"arm","H":0.8,"d":0,"off":0}]},{"id":20,"who":"손님","title":"쇼핑백이 커서 문에 걸리기","steps":"이불 산 봉투 안음 → 문에 낌 → 옆으로 돌림 → 통과","sec":"6~10","change":"없음","score":5,"clip":"carryBox","style":"bag","items":["largeCarton"],"mode":"","tag":"방향","limit":"큰 포장물을 들어 비트는 장면만 적용하고 통과 경로는 문 담당","places":[{"i":10181,"x":270.54,"z":-32.35,"r":1.5708,"c":-1,"h":0,"id":30,"label":"계산대 2.0×0.7 — 계산(입구에서 바로 보임)","k":"count","H":0.95,"d":0.46,"room":7,"new":true}]},{"id":21,"who":"손님","title":"배송 접수대에서 주소 적기","steps":"서류 받음 → 적음 → 날짜 고름 → 카드","sec":"120~240","change":"서류·영수증","score":5,"clip":"typeKeys","style":"write","items":["printSheet","pencil"],"mode":"","tag":"기입","limit":"서류에 선을 적고 날짜를 짚음. 실제 주소 저장과 카드 단계는 제외","places":[{"i":10171,"x":276.74,"z":-2.25,"r":1.5708,"c":-1,"h":0,"id":155,"label":"계산대 2자리 2.6×0.7 — 계산·배송 접수 2자리(입구에서 바로 보임)","k":"count2","H":0.95,"d":0.46,"room":4,"new":true}]},{"id":22,"who":"부부","title":"줄자 놓쳐 휘리릭 감기기","steps":"잰 뒤 놓침 → 착 감김 → 둘 다 움찔 → 웃음","sec":"3~5","change":"줄이 순식간에 사라짐","score":4.5,"clip":"measure","style":"retract","items":["$tape"],"mode":"","tag":"되감기","limit":"줄을 되감고 놀라는 한 명의 동작만 적용","places":[{"i":10172,"x":267.8,"z":-1.23,"r":0,"c":-1,"h":0,"id":158,"label":"3인 소파 2.2×0.95 — 소파","k":"sofa3","H":0.8,"d":0.46,"room":4,"new":true}]},{"id":23,"who":"손님","title":"접시 떨어뜨릴 뻔","steps":"미끄러짐 → 가슴으로 받음 → 얼음 → 주변 봄 → 숨 내쉼","sec":"4~6","change":"접시가 살짝 내려감","score":4.5,"clip":"doubleTake","style":"slip","items":["plate"],"mode":"","tag":"받기","limit":"","places":[{"i":104,"x":325.05,"z":0.99,"r":0,"c":-1,"h":0,"id":225,"label":"평대 1.2×0.8 — 접시","k":"flat2","H":0.8,"d":0.48,"room":5,"off":0.1}]},{"id":24,"who":"손님","title":"토스터 튀어 오르는 소리에 깜짝","steps":"들여다봄 → 톡 → 뒤로 움찔 → 웃음","sec":"4~6","change":"식빵 두 장 솟음","score":4.5,"clip":"doubleTake","style":"toast","items":["$toast"],"mode":"","tag":"튀기기","limit":"식빵 두 장과 반응을 구현하며 소리는 생략","places":[{"i":161,"x":308.64,"z":-51.2,"r":-1.5708,"c":-1,"h":0,"id":18,"label":"벽 쪽 체험대 2.4×0.6 — 커피·토스터 써 보기","k":"dbar","H":0.9,"d":0.48,"room":0,"off":0.1}]},{"id":25,"who":"부부","title":"침대 앞 말다툼 뒤 화해","steps":"\"딱딱한 거\" \"푹신한 거\" → 팔짱 → 등 돌림 → 같은 침대에 눕기","sec":"40~80","change":"없음","score":4.5,"clip":"turnBack","style":"argue","items":[],"mode":"P","tag":"화해","limit":"두 침대 가장자리에서 팔짱을 끼고 돌아보며 한 침대 동시 눕기는 자리 부족","places":[{"i":-8,"x":266.75,"z":-2.548,"r":0,"c":71,"h":0.509,"id":148,"label":"침대 1.6×2.1 — 침실 장면","k":"bed","H":0.6,"d":0,"off":0},{"i":-9,"x":269.45,"z":-2.548,"r":0,"c":72,"h":0.509,"id":150,"label":"침대 1.6×2.1 — 침실 장면","k":"bed","H":0.6,"d":0,"off":0}]},{"id":26,"who":"부부","title":"줄자로 소파 재기","steps":"남편 끝 잡음 → 아내 당김 → 숫자 읽음 → 폰에 적음","sec":"25~40","change":"노란 줄이 늘었다 줄어듦","score":4,"clip":"measure","style":"measure","items":["$tape"],"mode":"","tag":"치수","limit":"한 사람이 양손으로 재며 두 번째 예약과 휴대폰 기록은 없음","places":[{"i":10186,"x":264.555,"z":-21.44,"r":0,"c":-1,"h":0,"id":74,"label":"3인 소파 2.2×0.95 — 가죽 소파","k":"sofa3","H":0.8,"d":0.46,"room":2,"new":true}]},{"id":27,"who":"침구 직원","title":"구겨진 침대 다시 펴기","steps":"이불 탁 털음 → 모서리 맞춤 → 베개 두 번 두드림 → 물러서 봄","sec":"25~40","change":"구김 → 반듯","score":3.5,"clip":"spreadDuvet","style":"duvet","items":["blanket"],"mode":"E","tag":"펴기","limit":"침대 끝의 덮개를 펴며 실제 침대 고정 천 변형과 베개 정돈은 남음","places":[{"i":10173,"x":269.13,"z":-39.36,"r":0,"c":-1,"h":0,"id":34,"label":"침대 1.6×2.1 — 누워 보는 침대","k":"bed","H":0.6,"d":0.46,"room":7,"new":true}]},{"id":29,"who":"KILNMERE 직원","title":"그릇 하나씩 종이에 싸서 리본 묶기","steps":"종이 폄 → 굴려 쌈 → 상자 → 리본 → 두 손으로 드림","sec":"90~150","change":"그릇→종이 뭉치→상자","score":3.5,"clip":"giveBag","style":"wrap","items":["giftBox"],"mode":"E","tag":"포장","limit":"상자를 정리해 앞으로 내밀며 낱개 그릇 포장지와 최종 인도는 미구현","places":[{"i":145,"x":322.367,"z":-3.06,"r":0,"c":-1,"h":0,"id":269,"label":"계산대 2자리 2.6×0.7 — 계산·선물 포장 2자리(입구에서 바로 보임)","k":"count2","H":0.95,"d":0.48,"room":5,"off":0.1}]},{"id":30,"who":"부부","title":"침대에 나란히 누워 보기","steps":"신발 벗음 → 앉아 통통 → 둘 다 눕기 → 천장 봄 → 서로 봄","sec":"60~180","change":"침대 눌림, 베개 자리 바뀜","score":3.33,"clip":"tryBed","style":"bed","items":[],"mode":"","tag":"눕기","limit":"침대마다 누울 수 있는 예약점이 하나라 한 명만 눕고 신발·침구 변형은 없음","places":[{"i":-6,"x":269.882,"z":-38.1,"r":1.5708,"c":69,"h":0.509,"id":34,"label":"침대 1.6×2.1 — 누워 보는 침대","k":"bed","H":0.6,"d":0,"off":0}]},{"id":31,"who":"아빠","title":"누워 보다 진짜 잠들기","steps":"누움 → 팔 툭 → 코골이 → 아내가 어깨 흔듦 → 벌떡","sec":"60~120","change":"베개 눌림","score":3.33,"clip":"tryBed","style":"nap","items":[],"mode":"","tag":"잠듦","limit":"한 명이 누워 쉬다 일어나며 깨우는 사람과 소리는 없음","places":[{"i":-7,"x":269.782,"z":-40.55,"r":1.5708,"c":70,"h":0.509,"id":35,"label":"작은 침대 1.1×2.0 — 토퍼 누워 보기","k":"bed1","H":0.6,"d":0,"off":0}]},{"id":32,"who":"아이","title":"침대에서 방방 뛰다 혼나기","steps":"신발 신은 채 오름 → 세 번 뜀 → 부모 안아 내림 → 직원에게 꾸벅","sec":"8~12","change":"이불 구겨짐","score":3.33,"clip":"sofaDrop","style":"bounce","items":[],"mode":"","tag":"반동","limit":"매트리스에 앉아 세 번 반동을 주며 어린이 지정·기립 점프·부모가 안아 내리기는 미구현","places":[{"i":-5,"x":291.87,"z":-50.398,"r":0,"c":68,"h":0.509,"id":4,"label":"작은 침대 1.1×2.0 — 누워 보는 침대","k":"bed1","H":0.6,"d":0,"off":0}]},{"id":34,"who":"직원","title":"잠든 손님 앞에서 깨울까 말까","steps":"다가감 → 손 뻗다 멈춤 → 옆 직원과 눈짓 → 이불 살짝 덮음","sec":"15~25","change":"이불 한 장 올라감","score":3,"clip":"guide","style":"blanket","items":["blanket"],"mode":"E","tag":"덮기","limit":"옆 침대 모서리에 담요를 펴는 동작까지 구현. 잠든 손님 감지와 직원 사이 눈짓은 없음","places":[{"i":10174,"x":270.54,"z":-40.55,"r":4.71239,"c":-1,"h":0,"id":35,"label":"작은 침대 1.1×2.0 — 토퍼 누워 보기","k":"bed1","H":0.6,"d":0.46,"room":7,"new":true}]},{"id":35,"who":"배송 직원","title":"큰 상자 둘이서 들고 나오기","steps":"\"하나 둘\" → 듦 → 옆걸음 → 문에서 각 맞춤 → 승강기","sec":"40~80","change":"상자가 창고→승강기","score":3,"clip":"carryBox","style":"crate","items":["largeCarton"],"mode":"E","tag":"들기","limit":"상자를 들어 방향을 맞추며 직원 두 명의 공동 운반과 승강기 이동은 미구현","places":[{"i":19,"x":271.42,"z":-24.25,"r":-1.5708,"c":-1,"h":0,"id":70,"label":"벽 진열장 0.9×0.4 — 포장·쇼핑백(직원)","k":"gond","H":2.1,"d":0.45,"room":2,"off":0.09}]},{"id":36,"who":"KILNMERE 직원","title":"깨진 그릇 치우며 \"괜찮으세요?\"","steps":"쨍 → 뛰어옴 → 손님 손부터 봄 → 막아 세움 → 쓸어 담음","sec":"60~120","change":"조각 → 사라짐","score":3,"clip":"wipeTable","style":"sweep","items":["dishcloth"],"mode":"E","tag":"정리","limit":"포장대에서 닦고 쓸어 모으는 동작만 적용. 파손 사건과 손님 확인은 없음","places":[{"i":20144,"x":320.633,"z":-3.06,"r":0,"c":-1,"h":0,"id":269,"label":"계산대 2자리 2.6×0.7 — 계산·선물 포장 2자리(입구에서 바로 보임)","k":"count2","H":0.95,"d":0.48,"room":5,"off":0.1,"new":true}]},{"id":37,"who":"손님","title":"밥솥 뚜껑 열고 단추 다 눌러 보기","steps":"뚜껑 엶 → 안 봄 → 단추 → 말하는 소리 → 닫음","sec":"12~20","change":"뚜껑 여닫힘","score":3,"clip":"kiosk","style":"rice","items":["$rice"],"mode":"","tag":"조작","limit":"체험용 밥솥에서 뚜껑과 버튼을 움직임. 안내 음성은 생략","places":[{"i":162,"x":308.64,"z":-52.55,"r":-1.5708,"c":-1,"h":0,"id":19,"label":"벽 쪽 체험대 2.4×0.6 — 밥솥·인덕션 써 보기","k":"dbar","H":0.9,"d":0.48,"room":0,"off":0.1}]},{"id":38,"who":"손님","title":"벤치에 지쳐 앉아 발 주무르기","steps":"앉음 → 신발 뒤꿈치 뺌 → 발 돌림 → 다시 신음","sec":"60~180","change":"없음","score":3,"clip":"tryShoes","style":"foot","items":[],"mode":"","tag":"발목","limit":"몸을 숙여 무릎을 짚고 발목을 움직이며 신발 분리는 없음","places":[{"i":-21,"x":280.567,"z":-0.151,"r":-1.287,"c":94,"h":0.45,"id":291,"label":"벤치 3인 1.8×0.5 — 쉬는 자리(등 = 중정 쪽)","k":"bench3","H":0.45,"d":0,"off":0}]},{"id":39,"who":"손님","title":"커튼 칸에서 잠옷 입고 나와 한 바퀴","steps":"커튼 닫음 → 발만 보임 → 엶 → 돎 → 일행 손뼉","sec":"90~150","change":"커튼 여닫힘","score":2.67,"clip":"mirrorTurn","style":"turn","items":[],"mode":"P","tag":"돌기","limit":"가림막 앞에서 옷을 살피고 일행이 반응함. 커튼 조작·갈아입기 없음","places":[{"i":83,"x":329.69,"z":-41.16,"r":1.5708,"c":-1,"h":0,"id":53,"label":"옷 입어 보는 칸 1.8×1.75(휠체어 됨, 커튼 문 1.0)","k":"fit","H":2.3,"d":0.48,"room":1,"off":0.1},{"i":84,"x":329.69,"z":-40.28,"r":1.5708,"c":-1,"h":0,"id":53,"label":"옷 입어 보는 칸 1.8×1.75(휠체어 됨, 커튼 문 1.0)","k":"fit","H":2.3,"d":0.48,"room":1,"off":0.1}]},{"id":40,"who":"침구 상담 직원","title":"자는 자세 물어보고 베개 바꿔 주기","steps":"옆으로 눕게 함 → 목 높이 봄 → 베개 바꿈 → 고개 끄덕","sec":"60~120","change":"베개 높이 바뀜","score":2,"clip":"rackCheck","style":"pillow","items":["pillow"],"mode":"E","tag":"조정","limit":"침대 옆에서 베개를 들어 높이를 견주며 누운 사람과의 상담은 없음","places":[{"i":10175,"x":290.86,"z":-51.1,"r":1.5708,"c":-1,"h":0,"id":4,"label":"작은 침대 1.1×2.0 — 누워 보는 침대","k":"bed1","H":0.6,"d":0.46,"room":6,"new":true}]},{"id":41,"who":"TAVIRUM 직원","title":"잠긴 유리장 열어 칼 보여 주기","steps":"열쇠 꺼냄 → 유리 엶 → 천 위에 올림 → 손잡이 쪽으로 돌려 줌","sec":"40~70","change":"칼이 장→천→장","score":2,"clip":"guide","style":"knife","items":["knife"],"mode":"E","tag":"설명","limit":"잠금 유리 앞에서 칼을 손잡이 쪽으로 돌려 소개함. 유리문은 별도 담당","places":[{"i":40,"x":333.26,"z":-23,"r":1.5708,"c":-1,"h":0,"id":113,"label":"양면 낮은 섬 1.2×0.6 — 칼(잠금 유리)","k":"isle","H":1.2,"d":0.45,"room":3,"off":0.09}]}],"omitted":[{"id":28,"who":"손님","title":"옷장 문 열고 안에 머리 넣기","steps":"문 당김 → 안 봄 → 서랍 뺌 → 두드려 봄 → 닫음","why":"문 담당. 옷장 내부와 서랍의 독립 충돌면도 필요"},{"id":33,"who":"아이","title":"옷장 속에 숨기","steps":"몰래 들어감 → 문 닫힘 → 부모 두리번 → 문 열려 \"까꿍\"","why":"문 담당. 옷장 안쪽에 보행 가능한 숨을 자리가 없음"}],"model":{"fryingPan":{"v":[286,"MP4UACMDkp+l3fwUANABkp+lYfwUAAAAkp+l3fwUADD+kp+lMP4UAN38kp+lAAAUAGH8kp+l0AEUAN38kp+lIwMUADD+kp+lnwMUAAAAkp+lIwMUANABkp+l0AEUACMDkp+lAAAUAJ8Dkp+lAAAUAJ8DlqSq0AEUACMDmKas/AE8AHADmKasAAA8APgDlqSqIwMUANABmaescAM8APwBmaesnwMUAAAAmKar+AM8AAAAmKarIwMUADD+lqOpcAM8AAT+lqOp0AEUAN38k6Cm/AE8AJD8k6CmAAAUAGH8kJ2jAAA8AAj8kJ2jMP4UAN38jpuhBP48AJD8jpuh3fwUADD+jZugkPw8AAT+jZugYfwUAAAAjpyhCPw8AAAAjpyh3fwUANABkZ6jkPw8APwBkZ6jMP4UACMDk6GmBP48AHADk6GmAAA8APgDHyk3/AE8AHADICo4ewJUAUwEICo4AABUAfYEHyk3cAM8APwBICs4TARUAXsCICs4+AM8AAAAHyo49gRUAQAAHyo4cAM8AAT+Hyk2TARUAYX9Hyk2/AE8AJD8Hig1ewJUAbT7Hig1AAA8AAj8HSczAABUAQr7HSczBP48AJD8HCYyhf1UAbT7HCYykPw8AAT+HCUxtPtUAYX9HCUxCPw8AAAAHCYyCvtUAQAAHCYykPw8APwBHScztPtUAXsCHSczBP48AHADHig1hf1UAUwEHig1AABUAfYEISw6ewJUAUwEIi08ewKkAUwEIi08AACkAfYEISw6TARUAXsCIi08TASkAXsCIi089gRUAQAAIi079gSkAQAAIi07TARUAYX9ISw6TASkAYX9ISw6ewJUAbT7Hyo4ewKkAbT7Hyo4AABUAQr7Hig1AACkAQr7Hig1hf1UAbT7HSc0hf2kAbT7HSc0tPtUAYX9HScztPukAYX9HSczCvtUAQAAHSc0CvukAQAAHSc0tPtUAXsCHik2tPukAXsCHik2hf1UAUwEICo4hf2kAUwEICo4AACkAfYE4OfjewKkAUwE4OfjYgKkASEE4OfjAACkAcQE4OfjTASkAXsC4OfjIQSkAWIC4Ofj9gSkAQAA4OfjxASkAQAA4OfjTASkAYX94OfjIQSkAZ794OfjewKkAbT74OfjYgKkAd/74OfjAACkAQr74OfjAACkATz74Ofjhf2kAbT74Ofjnv2kAd/74OfjtPukAYX94Ofj3/ukAZ794OfjCvukAQAA4OfjPPukAQAA4OfjtPukAXsC4Ofj3/ukAWIC4Ofjhf2kAUwE4Ofjnv2kASEE4OfjAACkAcQEMDlAYgKkASEEMDg/xgGWABIDMDg/AACWAIwDMDlAIQSkAWICLzc/EgOWAMYBLzc/xASkAQAAMDg/jAOWAAAAMDg/IQSkAZ79MTlBEgOWADr+MTlBYgKkAd/7MjpCxgGWAO78MjpCAACkATz7MzxEAACWAHT8MzxEnv2kAd/7ND1FOv6WAO78ND1F3/ukAZ79ND1F7vyWADr+ND1FPPukAQAANDxFdPyWAAAANDxF3/ukAWICMztD7vyWAMYBMztDnv2kASEEMjpCOv6WABIDMjpCAACWAIwDPkdPxgGWABIDPkdPEgOWAMYBPkdPjAOWAAAAPkdPEgOWADr+PkdPxgGWAO78PkdPAACWAHT8PkdPOv6WAO78PkdP7vyWADr+PkdPdPyWAAAAPkdP7vyWAMYBPkdPOv6WABIDPkdPAAAUAO0Ck6GmdwEUAIkClKKnswEoAPEClKKnAAAoAGUDk6GmiQIUAHcBlKKo8QIoALMBlKKo7QIUAAAAlKKnZQMoAAAAlKKniQIUAIn+k6Gm8QIoAE3+k6GmdwEUAHf9kqClswEoAA/9kqClAAAUABP9kZ6kAAAoAJv8kZ6kif4UAHf9kJ2jTf4oAA/9kJ2jd/0UAIn+kJ2jD/0oAE3+kJ2jE/0UAAAAkJ6jm/woAAAAkJ6jd/0UAHcBkZ6kD/0oALMBkZ6kif4UAIkCkqClTf4oAPECkqClAADKAKj7jZqfkv82Ab77jZqfkv/gAYr4jZqfAAB0AXT4jZqfkv82Ab77obC2AACiAdT7obC2AABMAqD4obC2kv/gAYr4obC2AACiAdT7r7/GbgA2Ab77r7/GbgDgAYr4r7/GAABMAqD4r7/GbgA2Ab77nauxAADKAKj7nauxAAB0AXT4nauxbgDgAYr4nauxAAAtAbj5TzAej/9uAcH5TS8ebf9KAi7zTS8eAAD2ASLzTzAej//uAdP5VTQhbf/yAkbzVTQhAAAvAtz5XTkkAABGA1LzXTkkcQDuAdP5XzokkwDyAkbzXzokcQBuAcH5WDUikwBKAi7zWDUiAAAtAbj5WTYij//uAdP5WTYij/9uAcH5WTYiAAAvAtz5WTYicQDuAdP5WTYicQBuAcH5WTYiAAD2ASLzVDMgbf9KAi7zVDMgbf/yAkbzVDMgAABGA1LzVDMgkwDyAkbzVDMgkwBKAi7zVDMgAAAaAe35vsTAe/95Af75vcO/e/+hASL5vcO/AABCARH5vsTArv8TAhr6193Zrv87Aj75193ZUgATAhr65u3oUgA7Aj755u3ohQB5Af752N/ahQChASL52N/aAABIAyD0HiQsKgBIAw70HiQsPABIA+TzHiQsKgBIA7rzHiQsAABIA6jzHiQs1v9IA7rzHiQsxP9IA+TzHiQs1v9IAw70HiQsLv8EAb77w8nFZ/82Acr7w8nFLv82Aeb7w8nFLv9oAb775evnLv82Aeb75evnZ/82Acr75evnLv8EAb77vcO/Uf82AZ77vcO/Z/82Acr7vcO/Lv9oAb774ejkZ/82Acr74ejkUf82AZ774ejkLv8EAb77sre0C/82AZ77sre0Uf82AZ77sre0Lv9oAb770tjUUf82AZ770tjUC/82AZ770tjULv8EAb77q7Cs9f42Acr7q7CsC/82AZ77q7CsLv9oAb770NbSC/82AZ770NbS9f42Acr70NbSLv8EAb77ur+8Lv82Aeb7ur+89f42Acr7ur+8Lv9oAb772+Le9f42Acr72+LeLv82Aeb72+Le0gAEAb77w8nFCwE2Acr7w8nF0gA2Aeb7w8nF0gBoAb775evn0gA2Aeb75evnCwE2Acr75evn0gAEAb77vcO/9QA2AZ77vcO/CwE2Acr7vcO/0gBoAb774ejkCwE2Acr74ejk9QA2AZ774ejk0gAEAb77sre0rwA2AZ77sre09QA2AZ77sre00gBoAb770tjU9QA2AZ770tjUrwA2AZ770tjU0gAEAb77q7CsmQA2Acr7q7CsrwA2AZ77q7Cs0gBoAb770NbSrwA2AZ770NbSmQA2Acr70NbS0gAEAb77ur+80gA2Aeb7ur+8mQA2Acr7ur+80gBoAb772+LemQA2Acr72+Le0gA2Aeb72+LeAAABAAIAAAACAAMAAAADAAQAAAAEAAUAAAAFAAYAAAAGAAcAAAAHAAgAAAAIAAkAAAAJAAoAAAAKAAsADAANAA4ADAAOAA8ADQAQABEADQARAA4AEAASABMAEAATABEAEgAUABUAEgAVABMAFAAWABcAFAAXABUAFgAYABkAFgAZABcAGAAaABsAGAAbABkAGgAcAB0AGgAdABsAHAAeAB8AHAAfAB0AHgAgACEAHgAhAB8AIAAiACMAIAAjACEAIgAMAA8AIgAPACMAJAAlACYAJAAmACcAJQAoACkAJQApACYAKAAqACsAKAArACkAKgAsAC0AKgAtACsALAAuAC8ALAAvAC0ALgAwADEALgAxAC8AMAAyADMAMAAzADEAMgA0ADUAMgA1ADMANAA2ADcANAA3ADUANgA4ADkANgA5ADcAOAA6ADsAOAA7ADkAOgAkACcAOgAnADsAPAA9AD4APAA+AD8APQBAAEEAPQBBAD4AQABCAEMAQABDAEEAQgBEAEUAQgBFAEMARABGAEcARABHAEUARgBIAEkARgBJAEcASABKAEsASABLAEkASgBMAE0ASgBNAEsATABOAE8ATABPAE0ATgBQAFEATgBRAE8AUABSAFMAUABTAFEAUgA8AD8AUgA/AFMAVABVAFYAVABWAFcAVQBYAFkAVQBZAFYAWABaAFsAWABbAFkAWgBcAF0AWgBdAFsAXABeAF8AXABfAF0AXgBgAGEAXgBhAF8AYABiAGMAYABjAGEAYgBkAGUAYgBlAGMAZABmAGcAZABnAGUAZgBoAGkAZgBpAGcAaABqAGsAaABrAGkAagBUAFcAagBXAGsAbABtAG4AbABuAG8AbQBwAHEAbQBxAG4AcAByAHMAcABzAHEAcgB0AHUAcgB1AHMAdAB2AHcAdAB3AHUAdgB4AHkAdgB5AHcAeAB6AHsAeAB7AHkAegB8AH0AegB9AHsAfAB+AH8AfAB/AH0AfgCAAIEAfgCBAH8AgACCAIMAgACDAIEAggBsAG8AggBvAIMAhACFAIYAhACGAIcAhACHAIgAhACIAIkAhACJAIoAhACKAIsAhACLAIwAhACMAI0AhACNAI4AhACOAI8AkACRAJIAkACSAJMAkQCUAJUAkQCVAJIAlACWAJcAlACXAJUAlgCYAJkAlgCZAJcAmACaAJsAmACbAJkAmgCcAJ0AmgCdAJsAnACeAJ8AnACfAJ0AngCgAKEAngChAJ8AoACiAKMAoACjAKEAogCkAKUAogClAKMApACmAKcApACnAKUApgCQAJMApgCTAKcAqACpAKoAqACqAKsArACtAK4ArACuAK8AsACxALIAsACyALMAtAC1ALYAtAC2ALcAuAC5ALoAuAC6ALsAuQC8AL0AuQC9ALoAvAC+AL8AvAC/AL0AvgDAAMEAvgDBAL8AwADCAMMAwADDAMEAwgC4ALsAwgC7AMMAxADFAMYAxADHAMUAxADIAMcAxADJAMgAygDLAMwAygDMAM0AygDNAM4AygDOAM8A0ADRANIA0ADSANMA0QDUANUA0QDVANIA1ADWANcA1ADXANUA1gDYANkA1gDZANcA2ADQANMA2ADTANkA2gDbANwA2gDcAN0A2gDdAN4A2gDeAN8A2gDfAOAA2gDgAOEA4gDjAOQA5QDmAOcA6ADpAOoA6wDsAO0A7gDvAPAA8QDyAPMA9AD1APYA9wD4APkA+gD7APwA/QD+AP8AAAEBAQIBAwEEAQUBBgEHAQgBCQEKAQsBDAENAQ4BDwEQAREBEgETARQBFQEWARcBGAEZARoBGwEcAR0B"],"b":{"min":[-0.127,0.002,-0.32940416305603426],"max":[0.127,0.084,0.127]},"g":[[0,0.058,-0.25],[0,0.047,-0.179]],"source":29},"basket":{"v":[84,"k/kAAJ0DE3RkbQYAAJ0DE3RkvAcCCA8FE3RkRPgCCA8FE3RkbQYAAJ0DFHZmbQYAAGP8FHZmvAcCCPH6FHZmvAcCCA8FFHZmbQYAAGP8Empck/kAAGP8EmpcRPgCCPH6EmpcvAcCCPH6Empck/kAAGP8EWdZk/kAAJ0DEWdZRPgCCA8FEWdZRPgCCPH6EWdZk/kAAJ0DC05EbQYAAJ0DC05EbQYAAGP8C05Ek/kAAGP8C05ERPgCCA8FCkY9vAcCCA8FCkY9ZgjACNwFCkY9mvfACNwFCkY9vAcCCA8FCkg/vAcCCPH6Ckg/ZgjACCT6Ckg/ZgjACNwFCkg/vAcCCPH6CUI6RPgCCPH6CUI6mvfACCT6CUI6ZgjACCT6CUI6RPgCCPH6CUE4RPgCCA8FCUE4mvfACNwFCUE4mvfACCT6CUE44PeECIj/Hi0xgPiECIj/Hi0xgPhuDUD/Hi0x4PduDUD/Hi0xgAeECIj/Hi0xIAiECIj/Hi0xIAhuDUD/Hi0xgAduDUD/Hi0x/vcKDUb/Gicr/vdoDdz+GicrAghoDdz+GicrAggKDUb/Gicr/vdoDdz+HSww/vfSDTv/HSwwAgjSDTv/HSwwAghoDdz+HSww/vfSDTv/Hy8z/vd0DaT/Hy8zAgh0DaT/Hy8zAgjSDTv/Hy8z/vd0DaT/HCou/vcKDUb/HCouAggKDUb/HCouAgh0DaT/HCou4PeECHgAHi0xgPiECHgAHi0xgPhuDcAAHi0x4PduDcAAHi0xgAeECHgAHi0xIAiECHgAHi0xIAhuDcAAHi0xgAduDcAAHi0x/vcKDboAGicr/vd0DVwAGicrAgh0DVwAGicrAggKDboAGicr/vd0DVwAHiww/vfSDcUAHiwwAgjSDcUAHiwwAgh0DVwAHiww/vfSDcUAHy8z/vdoDSQBHy8zAghoDSQBHy8zAgjSDcUAHy8z/vdoDSQBHCou/vcKDboAHCouAggKDboAHCouAghoDSQBHCouAAABAAIAAAACAAMABAAFAAYABAAGAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AIAAhACIAIAAiACMAJAAlACYAJAAmACcAKAApACoAKAAqACsALAAtAC4ALAAuAC8AMAAxADIAMAAyADMANAA1ADYANAA2ADcAOAA5ADoAOAA6ADsAPAA9AD4APAA+AD8AQABBAEIAQABCAEMARABFAEYARABGAEcASABJAEoASABKAEsATABNAE4ATABOAE8AUABRAFIAUABSAFMA"],"b":{"min":[-0.215,0,-0.15],"max":[0.215,0.3537791278108611,0.15]},"g":[[-0.041,0.3437953684130037,0.01917811157872779],[0.041,0.3437953684130037,-0.01917811157872779]],"source":27},"plate":{"v":[96,"1P4AAAcCubWx+f0AACwBubWxqP0AAAAAubWx+f0AANT+ubWx1P4AAPn9ubWxAAAAAKj9ubWxLAEAAPn9ubWxBwIAANT+ubWxWAIAAAAAubWxBwIAACwBubWxLAEAAAcCubWxAAAAAFgCubWxAAAAAFgCwLy3LAEAAAcCw7+6IQIiAbADw7+6AAAiAUIEwLy3BwIAACwBxMC7sAMiASECxMC7WAIAAAAAw7+6QgQiAQAAw7+6BwIAANT+v7y3sAMiAd/9v7y3LAEAAPn9u7ezIQIiAVD8u7ezAAAAAKj9t7OvAAAiAb77t7Ov1P4AAPn9tLCs3/0iAVD8tLCs+f0AANT+s6+rUPwiAd/9s6+rqP0AAAAAtLCsvvsiAQAAtLCs+f0AACwBt7SvUPwiASECt7Sv1P4AAAcCvLiz3/0iAbADvLizAAAiAUIExpBNIQIiAbADx5BNAwIsAXwDx5BNAAAsAQYExpBNsAMiASECx5BNfAMsAQMCx5BNQgQiAQAAx5BNBgQsAQAAx5BNsAMiAd/9xpBNfAMsAf39xpBNIQIiAVD8xY9MAwIsAYT8xY9MAAAiAb77xI5MAAAsAfr7xI5M3/0iAVD8w41L/f0sAYT8w41LUPwiAd/9w41LhPwsAf39w41LvvsiAQAAw45L+vssAQAAw45LUPwiASECxI5MhPwsAQMCxI5M3/0iAbADxY9M/f0sAXwDxY9MAAAsAQYE8+viAwIsAXwD8OjfcwGCAIIC8OjfAACCAOUC8+vifAMsAQMC7+feggKCAHMB7+feBgQsAQAA8Onf5QKCAAAA8OnffAMsAf398+ziggKCAI3+8+ziAwIsAYT8+PDmcwGCAH79+PDmAAAsAfr7/PTqAACCABv9/PTq/f0sAYT8//ftjf6CAH79//fthPwsAf39//jufv2CAI3+//ju+vssAQAA//ftG/2CAAAA//fthPwsAQMC+/Tqfv2CAHMB+/Tq/f0sAXwD9+/mjf6CAIIC9+/mAACCAOUC+vLocwGCAIIC+vLoggKCAHMB+vLo5QKCAAAA+vLoggKCAI3++vLocwGCAH79+vLoAACCABv9+vLojf6CAH79+vLofv2CAI3++vLoG/2CAAAA+vLofv2CAHMB+vLojf6CAIIC+vLoAAABAAIAAAACAAMAAAADAAQAAAAEAAUAAAAFAAYAAAAGAAcAAAAHAAgAAAAIAAkAAAAJAAoAAAAKAAsADAANAA4ADAAOAA8ADQAQABEADQARAA4AEAASABMAEAATABEAEgAUABUAEgAVABMAFAAWABcAFAAXABUAFgAYABkAFgAZABcAGAAaABsAGAAbABkAGgAcAB0AGgAdABsAHAAeAB8AHAAfAB0AHgAgACEAHgAhAB8AIAAiACMAIAAjACEAIgAMAA8AIgAPACMAJAAlACYAJAAmACcAJQAoACkAJQApACYAKAAqACsAKAArACkAKgAsAC0AKgAtACsALAAuAC8ALAAvAC0ALgAwADEALgAxAC8AMAAyADMAMAAzADEAMgA0ADUAMgA1ADMANAA2ADcANAA3ADUANgA4ADkANgA5ADcAOAA6ADsAOAA7ADkAOgAkACcAOgAnADsAPAA9AD4APAA+AD8APQBAAEEAPQBBAD4AQABCAEMAQABDAEEAQgBEAEUAQgBFAEMARABGAEcARABHAEUARgBIAEkARgBJAEcASABKAEsASABLAEkASgBMAE0ASgBNAEsATABOAE8ATABPAE0ATgBQAFEATgBRAE8AUABSAFMAUABTAFEAUgA8AD8AUgA/AFMAVABVAFYAVABWAFcAVABXAFgAVABYAFkAVABZAFoAVABaAFsAVABbAFwAVABcAF0AVABdAF4AVABeAF8A"],"b":{"min":[-0.109,0,-0.109],"max":[0.109,0.03,0.109]},"g":[[-0.08502,-0.027,-0.009],[0.08502,-0.027,-0.009]],"source":29},"sampleCup":{"v":[68,"AAABAO8A36FFuwABAJUA5qZI8gB4AcEA5qZIAAB4ATYB36FF6QABAMv/4aNGLgF4Abv/4aNGaAABACn/1JlChwB4Aen+1JlCmP8BACn/x5A+ef94Aen+x5A+F/8BAMv/xY890v54Abv/xY89Rf8BAJUA0JdBDv94AcEA0JdBAAB4ATYB5ezn8gB4AcEA5ezn6QCGAboA5eznAACGASoB5ezn8gB4AcEA5u3oLgF4Abv/5u3oIgGGAb7/5u3o6QCGAboA5u3oLgF4Abv/3+XhhwB4Aen+3+XhgQCGAfT+3+XhIgGGAb7/3+XhhwB4Aen+1NrWef94Aen+1NrWf/+GAfT+1NrWgQCGAfT+1NrWef94Aen+ztTQ0v54Abv/ztTQ3v6GAb7/ztTQf/+GAfT+ztTQ0v54Abv/0tjUDv94AcEA0tjUF/+GAboA0tjU3v6GAb7/0tjUDv94AcEA3OPeAAB4ATYB3OPeAACGASoB3OPeF/+GAboA3OPeAAABAO8A6alJuwABAJUA6alJ6QABAMv/6alJaAABACn/6alJmP8BACn/6alJF/8BAMv/6alJRf8BAJUA6alJAABPARoB6YEt3QBPAbAA6YEtEwFPAcH/6YEtegBPAQL/6YEthv9PAQL/6YEt7f5PAcH/6YEtI/9PAbAA6YEtEgAfAfT/iGA96/8zAfT/iGA9UwH5AwT/iGA9egHlAwT/iGA96/8zAfT/lGlDAwAzARgAlGlDawH5Ayj/lGlDUwH5AwT/lGlDAwAzARgAmm1FEgAfAfT/mm1FegHlAwT/mm1FawH5Ayj/mm1FAAABAAIAAAACAAMAAQAEAAUAAQAFAAIABAAGAAcABAAHAAUABgAIAAkABgAJAAcACAAKAAsACAALAAkACgAMAA0ACgANAAsADAAAAAMADAADAA0ADgAPABAADgAQABEAEgATABQAEgAUABUAFgAXABgAFgAYABkAGgAbABwAGgAcAB0AHgAfACAAHgAgACEAIgAjACQAIgAkACUAJgAnACgAJgAoACkAKgArACwAKgAsAC0AKgAtAC4AKgAuAC8AKgAvADAAMQAyADMAMQAzADQAMQA0ADUAMQA1ADYAMQA2ADcAOAA5ADoAOAA6ADsAPAA9AD4APAA+AD8AQABBAEIAQABCAEMA"],"b":{"min":[-0.03022276527763653,0.000078,-0.027930034904974994],"max":[0.03777629321748935,0.10165047357260173,0.031]},"g":[[0,0.01872,0],[0,0.01872,0]],"source":27},"knit":{"v":[105,"AADSGYYBxWU5AADOFyYCxWU5KgjOFwAAxWU5AADSGYYByWc6KgjOFwAAyWc6PgPSGQAAyWc6PgPSGQAAu182KgjOFwAAu182AADOF9r9u182PgPSGQAAul81AADOF9r9ul81AADSGXr+ul81AADSGXr+sVozAADOF9r9sVoz1vfOFwAAsVozAADSGXr+uV411vfOFwAAuV41wvzSGQAAuV41wvzSGQAAwmM41vfOFwAAwmM4AADOFyYCwmM4wvzSGQAAvWA2AADOFyYCvWA2AADSGYYBvWA2AADOFyYCwWM3AAACEP4BwWM3PggCEAAAwWM3PggCEAAAwmM4KgjOFwAAwmM4KgjOFwAAs1szPggCEAAAs1szAAACEAL+s1szAADOF9r9s1szAADOF9r9rVgxAAACEAL+rVgxwvcCEAAArVgx1vfOFwAArVgx1vfOFwAAvGA2wvcCEAAAvGA2AAACEP4BvGA2AADOFyYCvGA2AAACEP4BwmM4AAAdBWICwmM4LgkdBQAAwmM4LgkdBQAAs1szAAAdBZ79s1szAAACEAL+rVgyAAAdBZ79rVgy0vYdBQAArVgywvcCEAAArVgy0vYdBQAAvGA2AAAdBWICvGA2wvcCEAAAvWA2AAAdBWICvWA2AAACEP4BvWA2AAAdBWICnVAtAAAAAHYCnVAtcAjY/wAAnVAtAAAdBWICnE8tcAjY/wAAnE8tLgkdBQAAnE8tLgkdBQAAkEkpcAjY/wAAkEkpAAAAAIr9kEkpLgkdBQAAkUopAAAAAIr9kUopAAAdBZ79kUopAAAdBZ79i0coAAAAAIr9i0cokPfY/wAAi0co0vYdBQAAi0co0vYdBQAAl00rkPfY/wAAl00rAAAAAHYCl00r0vYdBQAAmE0rAAAAAHYCmE0rAAAdBWICmE0r0vYIF0z/slszDvwIF7QAslszM/hyDLQAslsz9/JyDEz/slszYPNyDGD/slszyvdyDKAAslszefVtAqAAslszD/FtAmD/slsz8gMIF0z/tVw0LgkIF7QAtVw0CQ1yDLQAtVw0zQdyDEz/tVw0NghyDGD/tFw0oAxyDKAAtFw08Q5tAqAAtFw0hwptAmD/tFw0JQA+GwAAmGxF2//WGwAAmGxFofhSGAAAmGxF6/i6FwAAmGxFJQDWGwAAmGxF2/8+GwAAmGxFFQe6FwAAmGxFXwdSGAAAmGxFyf+KGwAApbW7NwCKGwAApbW7NwBoHwAApbW7yf9oHwAApbW7AAABAAIAAwAEAAUABgAHAAgACQAKAAsADAANAA4ADwAQABEAEgATABQAFQAWABcAGAAZABoAFAAbABwAHQAeAB8AHQAfACAAIQAiACMAIQAjACQAJQAmACcAJQAnACgAKQAqACsAKQArABsAHgAsAC0AHgAtAB8ALgAvADAALgAwADEAJgAyADMANAA1ADYANwA4ADkAOgA7ADwAPQA+AD8AQABBAEIAQwBEAEUAQwBFAEYARwBIAEkASgBLAEwATQBOAE8ATQBPAFAAUQBSAFMAUQBTAFQAVQBWAFcAVQBXAFgAWQBaAFsAWQBbAFwAXQBeAF8AXQBfAGAAYQBiAGMAYQBjAGQAZQBmAGcAZQBnAGgA"],"b":{"min":[-0.3825,-0.003966000000000003,-0.063],"max":[0.3825,0.804,0.063]},"g":[[0,0.768,0],[0,0.768,0]],"source":28},"pillow":{"v":[128,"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"],"b":{"min":[-0.30996683127572017,0,-0.207],"max":[0.30996683127572017,0.14285000000000003,0.207]},"g":[[-0.2976,0.03,0],[0.2976,0.03,0]],"source":28},"steelCup":{"v":[56,"AAACAEgBpLS6AAECAM0AqrrAOQFuA/kAqrrAAABuA5ABpLS6QAECALf/pra8hgFuA6f/pra8jgACANj+nKuxrgBuA5j+nKuxcv8CANj+k6CmUv9uA5j+k6CmwP4CALf/kp+lev5uA6f/kp+lAP8CAM0Amqiux/5uA/kAmqiuAABuA5AB4+rmOQFuA/kA4+rmLAGOA+8A4+rmAACOA4AB4+rmOQFuA/kA5evnhgFuA6f/5evndgGOA6v/5evnLAGOA+8A5evnhgFuA6f/3OLergBuA5j+3OLepwCOA6b+3OLedgGOA6v/3OLergBuA5j+z9XRUv9uA5j+z9XRWf+OA6b+z9XRpwCOA6b+z9XRUv9uA5j+yM7Kev5uA6f/yM7Kiv6OA6v/yM7KWf+OA6b+yM7Kev5uA6f/zdPPx/5uA/kAzdPP1P6OA+8AzdPPiv6OA6v/zdPPx/5uA/kA2d/bAABuA5AB2d/bAACOA4AB2d/b1P6OA+8A2d/bAAACAEgBq7vBAAECAM0Aq7vBQAECALf/q7vBjgACANj+q7vBcv8CANj+q7vBwP4CALf/q7vBAP8CAM0Aq7vBAAAPA2wBdKKkHQEPA+MAdKKkYwEPA6//dKKkngAPA7j+dKKkYv8PA7j+dKKknf4PA6//dKKk4/4PA+MAdKKkAAABAAIAAAACAAMAAQAEAAUAAQAFAAIABAAGAAcABAAHAAUABgAIAAkABgAJAAcACAAKAAsACAALAAkACgAMAA0ACgANAAsADAAAAAMADAADAA0ADgAPABAADgAQABEAEgATABQAEgAUABUAFgAXABgAFgAYABkAGgAbABwAGgAcAB0AHgAfACAAHgAgACEAIgAjACQAIgAkACUAJgAnACgAJgAoACkAKgArACwAKgAsAC0AKgAtAC4AKgAuAC8AKgAvADAAMQAyADMAMQAzADQAMQA0ADUAMQA1ADYAMQA2ADcA"],"b":{"min":[-0.03899711648727294,0.000182,-0.036038754716096764],"max":[0.03899711648727294,0.091,0.04]},"g":[[0,0.04368,0],[0,0.04368,0]],"source":27},"tongs":{"v":[88,"zv9GALT7AFxQTADIANX7AFxQxf7IALYBAFxQSP5GAJYBAFxQTADIANX7AGZZzv9KAbT7AGZZSP5KAZYBAGZZxf7IALYBAGZZzv9KAbT7AF1RUP/IAJP7AF1Ryv3IAHUBAF1RSP5KAZYBAF1RUP/IAJP7AFJHzv9GALT7AFJHSP5GAJYBAFJHyv3IAHUBAFJHSP5aAJYBnayxtf7IAJABnayx/P7IAI4EnayxcP48AJYEnayxtf7IAJABrr7FSP42AZYBrr7FcP5UAZYErr7F/P7IAI4Err7FSP42AZYBoK+12v3IAJsBoK+15P3IAJ0EoK+1cP5UAZYEoK+12v3IAJsBjpugSP5aAJYBjpugcP48AJYEjpug5P3IAJ0EjpugMgBGALT7AFtPsADIAJP7AFtPNgLIAHUBAFtPuAFGAJYBAFtPsADIAJP7AGVXMgBKAbT7AGVXuAFKAZYBAGVXNgLIAHUBAGVXMgBKAbT7AF5StP/IANX7AF5SOwHIALYBAF5SuAFKAZYBAF5StP/IANX7AFRIMgBGALT7AFRIuAFGAJYBAFRIOwHIALYBAFRIuAFaAJYBnqyyJgLIAJsBnqyyHALIAJ0EnqyykAE8AJYEnqyyJgLIAJsBrr/FuAE2AZYBrr/FkAFUAZYErr/FHALIAJ0Err/FuAE2AZYBoK+1SwHIAJABoK+1BAHIAI4EoK+1kAFUAZYEoK+1SwHIAJABjZqguAFaAJYBjZqgkAE8AJYEjZqgBAHIAI4EjZqgsP9kALT7WGlwsP/IAFD7WGlwUADIAFD7WGlwUABkALT7WGlwsP/IAFD7Y3Z+sP8sAbT7Y3Z+UAAsAbT7Y3Z+UADIAFD7Y3Z+sP8sAbT7aH2FsP/IABj8aH2FUADIABj8aH2FUAAsAbT7aH2FsP/IABj8XnB4sP9kALT7XnB4UABkALT7XnB4UADIABj8XnB4sP9kALT7WmtysP8sAbT7WmtysP/IAFD7WmtysP/IABj8WmtyUABkALT7ZnuDUADIAFD7ZnuDUAAsAbT7ZnuDUADIABj8ZnuDAAABAAIAAAACAAMABAAFAAYABAAGAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AIAAhACIAIAAiACMAJAAlACYAJAAmACcAKAApACoAKAAqACsALAAtAC4ALAAuAC8AMAAxADIAMAAyADMANAA1ADYANAA2ADcAOAA5ADoAOAA6ADsAPAA9AD4APAA+AD8AQABBAEIAQABCAEMARABFAEYARABGAEcASABJAEoASABKAEsATABNAE4ATABOAE8AUABRAFIAUABTAFEAVABVAFYAVABWAFcA"],"b":{"min":[-0.056619822363148865,0.005999999999999997,-0.12],"max":[0.056619822363148865,0.034,0.11810148366476757]},"g":[[0,0.021,-0.045],[0,0.021,-0.045]],"source":27},"printSheet":{"v":[12,"5vsKAM0F+vr6GgQKAM0F+vr6GgQLAOYC+vr65vsLAOYC+vr6GgQWAAAA+vr65vsWAAAA+vr6GgRGABr9+vr65vtGABr9+vr65vtGABr9+/v7GgRGABr9+/v7GgTIADP6+/v75vvIADP6+/v7AAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcACAAJAAoACAAKAAsA"],"b":{"min":[-0.105,0.001,-0.1485],"max":[0.105,0.02,0.1485]},"g":[[-0.09,0.0011,0.061],[0.09,0.0011,0.061]],"source":29},"pencil":{"v":[28,"AAAAAAIAsH9PAgAAAAAAtIJRLgC0AAAAtIJRAAC0AC4AsH9PAAAAAP7/onVJAAC0ANL/onVJ/v8AAAAAnnJH0v+0AAAAnnJHAAC0AC4A25EvLgC0AAAA4JUwLgAYBgAA4JUwAAAYBi4A25EvAAC0ANL/yoYrAAAYBtL/yoYr0v+0AAAAxIIq0v8YBgAAxIIqAAAYBi4A3l9oLgAYBgAA4mFqLgD+BgAA4mFqAAD+Bi4A3l9oAAAYBtL/zFdfAAD+BtL/zFdf0v8YBgAAxlVd0v/+BgAAxlVdAAD+Bi4A5WJrLgD+BgAA5WJrAAD+BtL/5WJr0v/+BgAA5WJrAAABAAIAAAACAAMAAQAEAAUAAQAFAAIABAAGAAcABAAHAAUABgAAAAMABgADAAcACAAJAAoACAAKAAsACQAMAA0ACQANAAoADAAOAA8ADAAPAA0ADgAIAAsADgALAA8AEAARABIAEAASABMAEQAUABUAEQAVABIAFAAWABcAFAAXABUAFgAQABMAFgATABcAGAAZABoAGAAaABsA"],"b":{"min":[-0.0046,0,-0.0046],"max":[0.0046,0.179,0.0046]},"g":[[0,0.053,0],[0,0.053,0]],"source":28},"largeCarton":{"v":[32,"lN8AAOwE8vLybCAAAOwE8vLybCBmJuwE8vLylN9mJuwE8vLybCAAAOwEtIJRbCAAABT7tIJRbCBmJhT7tIJRbCBmJuwEtIJRbCAAABT73t7elN8AABT73t7elN9mJhT73t7ebCBmJhT73t7elN8AABT7nHBGlN8AAOwEnHBGlN9mJuwEnHBGlN9mJhT7nHBGlN9mJuwEuoZUbCBmJuwEuoZUbCBmJhT7uoZUlN9mJhT7uoZUlN8AABT7jGU/bCAAABT7jGU/bCAAAOwEjGU/lN8AAOwEjGU/9eUAAPYE8ubMNecAAPYE8ubMNedmJvYE8ubM9eVmJvYE8ubMyxgAAPYE8ubMCxoAAPYE8ubMCxpmJvYE8ubMyxhmJvYE8ubMAAABAAIAAAACAAMABAAFAAYABAAGAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8A"],"b":{"min":[-0.83,0,-0.126],"max":[0.83,0.983,0.127]},"g":[[-0.83,0.45218,0],[0.83,0.45218,0]],"source":28},"blanket":{"v":[304,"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ZgsRBcQE//LXVgsRBTsF//LXKAy9A1kF//LXOAy9A+IE//LXAAABAAIAAAACAAMABAAFAAYABAAGAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AIAAhACIAIAAiACMAJAAlACYAJAAmACcAKAApACoAKAAqACsALAAtAC4ALAAuAC8AMAAxADIAMAAyADMANAA1ADYANAA2ADcAOAA5ADoAOAA6ADsAPAA9AD4APAA+AD8AQABBAEIAQABCAEMARABFAEYARABGAEcASABJAEoASABKAEsATABNAE4ATABOAE8AUABRAFIAUABSAFMAVABVAFYAVABWAFcAWABZAFoAWABaAFsAXABdAF4AXABeAF8AYABhAGIAYABiAGMAZABlAGYAZABmAGcAaABpAGoAaABqAGsAPwA+AGwAPwBsAG0AbgBvAHAAbgBwAHEAcgBzAHQAcgB0AHUAdgB3AHgAdgB4AHkAegB7AHwAegB8AH0AfgB/AIAAfgCAAIEAggCDAIQAggCEAIUAhgCHAIgAhgCIAIkAigCLAIwAigCMAI0AjgCPAJAAjgCQAJEAkgCTAJQAkgCUAJUAlgCXAJgAlgCYAJkAbQBsAJoAbQCaAJsAbwCcAJ0AbwCdAHAAngCfAKAAngCgAKEAogCjAKQAogCkAKUApgCnAKgApgCoAKkAqgCrAKwAqgCsAK0ArgCvALAArgCwALEAsgCzALQAsgC0ALUAtgC3ALgAtgC4ALkAugC7ALwAugC8AL0AvgC/AMAAvgDAAMEAwgDDAMQAwgDEAMUAmwCaAMYAmwDGAMcAyADJAMoAyADKAMsAzADNAM4AzADOAM8A0ADRANIA0ADSANMA1ADVANYA1ADWANcA2ADZANoA2ADaANsA3ADdAN4A3ADeAN8A4ADhAOIA4ADiAOMA5ADlAOYA5ADmAOcA6ADpAOoA6ADqAOsA7ADtAO4A7ADuAO8A8ADxAPIA8ADyAPMA9AD1APYA9AD2APcA+AD5APoA+AD6APsA/AD9AP4A/AD+AP8AAAEBAQIBAAECAQMBBAEFAQYBBAEGAQcBCAEJAQoBCAEKAQsBDAENAQ4BDAEOAQ8BEAERARIBEAESARMBFAEVARYBFAEWARcBGAEZARoBGAEaARsBHAEdAR4BHAEeAR8BIAEhASIBIAEiASMBJAElASYBJAEmAScBKAEpASoBKAEqASsBLAEtAS4BLAEuAS8B"],"b":{"min":[-0.2918458714103346,0.013727838988736063,-0.1549498997320811],"max":[0.31284852813742386,0.14070744894379716,0.1583936071074362]},"g":[[-0.20020799999999997,0.039061530973491895,-0.03201653823189423],[0.20020799999999997,0.03879732140844164,0.0023165382318942277]],"source":29},"giftBox":{"v":[84,"ZvkAAPYEhzIzmgYAAPYEhzIzmgbsBPYEhzIzZvnsBPYEhzIzmgYAAAr7hzIzmgbsBAr7hzIzmgYAAAr7dSssZvkAAAr7dSssZvnsBAr7dSssmgbsBAr7dSssZvkAAPYEdSssZvnsBPYEdSssZvnsBPYE+vr6mgbsBPYE+vr6mgbsBAr7+vr6ZvnsBAr7+vr6ZvkAAAr7aScnmgYAAAr7aScnmgYAAPYEaScnZvkAAPYEaScnUf/2BPYE15tKrwD2BPYE15tKrwD2BAr715tKUf/2BAr715tKZvn6BL4A8s+Amgb6BL4A8s+Amgb6BEL/8s+AZvn6BEL/8s+AMgAeBZgA9rtMzv8eBWj/9rtMa/4YBpT/9rtM0P4YBsQA9rtM0P4YBsQA87lLa/4YBpT/87lLNf0iBkQA87lLmv0iBnQB87lLmv0iBnQBzJs/Nf0iBkQAzJs/l/4oBRkAzJs//P4oBUgBzJs//P4oBUgBz51Al/4oBRkAz51Azv8eBWj/z51AMgAeBZgAz51Azv8eBWj/6rJIMgAeBZgA6rJIlQEYBmwA6rJIMAEYBjz/6rJIMAEYBjz/87hLlQEYBmwA87hLywIiBrz/87hLZgIiBoz+87hLZgIiBoz+2qZEywIiBrz/2qZEaQEoBef/2qZEBAEoBbj+2qZEBAEoBbj+0J5AaQEoBef/0J5AMgAeBZgA0J5Azv8eBWj/0J5AAAAoBQAAuodBqgC0BQAAuodBAAC0BaoAuodBAABABgAA3J9MAAC0BaoA3J9MqgC0BQAA3J9MAAAoBQAAsoE+AAC0BVb/soE+qgC0BQAAsoE+AABABgAA1JlJqgC0BQAA1JlJAAC0BVb/1JlJAAAoBQAApHY5Vv+0BQAApHY5AAC0BVb/pHY5AABABgAAxo9FAAC0BVb/xo9FVv+0BQAAxo9FAAAoBQAArX08AAC0BaoArX08Vv+0BQAArX08AABABgAAz5ZIVv+0BQAAz5ZIAAC0BaoAz5ZIAAABAAIAAAACAAMAAQAEAAUAAQAFAAIABgAHAAgABgAIAAkABwAKAAsABwALAAgADAANAA4ADAAOAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AIAAhACIAIAAiACMAJAAlACYAJAAmACcAKAApACoAKAAqACsALAAtAC4ALAAuAC8AMAAxADIAMAAyADMANAA1ADYANAA2ADcAOAA5ADoAOAA6ADsAPAA9AD4APwBAAEEAQgBDAEQARQBGAEcASABJAEoASwBMAE0ATgBPAFAAUQBSAFMA"],"b":{"min":[-0.169,0,-0.127],"max":[0.169,0.16,0.127]},"g":[[-0.162,0.061,0],[0.162,0.061,0]],"source":27},"dishcloth":{"v":[122,"Gvq0AEwE9fX1EfzkANMD9fX1Y/x4AO4B9fX1Gvq0AEwE+vr6Y/x4AO4B+vr6bPqdAGcC+vr6zftdAAkA+vr6bPqdAGcC/f39zftdAAkA/f391vndAIIA/f39+PtkACT+/f391vndAIIA/Pz8+PtkACT+/Pz8AfrNAJ3+/Pz8avw5AD/8/Pz8AfrNAJ3++fn5avw5AD/8+fn5c/ptALj8+fn5EfzkANMD/f39Cf5mAEkD/f39W/5PAGQB/f39EfzkANMD+Pj4W/5PAGQB+Pj4Y/x4AO4B+Pj4Y/x4AO4B/Pz8W/5PAGQB/Pz8xf2BAH///Pz8xf2BAH//+Pj4zftdAAkA+Pj4zftdAAkA+/v7xf2BAH//+/v78P3uAJr9+/v7zftdAAkA9fX18P3uAJr99fX1+PtkACT+9fX1+PtkACT+8/Pz8P3uAJr98/PzYv7KALX78/Pzavw5AD/88/PzCf5mAEkD9vb2AADQAK8D9vb2UgDZAMoB9vb2Cf5mAEkD9fX1UgDZAMoB9fX1W/5PAGQB9fX1W/5PAGQB9vb2vP+6AOX/9vb2W/5PAGQB+fn5vP+6AOX/+fn5xf2BAH//+fn55//jAAD++fn55//jAAD++/v78P3uAJr9+fn5WQCEABv8+fn5WQCEABv8+/v7Yv7KALX7+/v7AADQAK8D+/v79wGcAEcE+/v7SQJ4AGIC+/v7AADQAK8D/f39SQJ4AGIC/f39UgDZAMoB/f39UgDZAMoB+/v7swFEAH0A+/v7UgDZAMoB/Pz8swFEAH0A/Pz8vP+6AOX//Pz8vP+6AOX//f39swFEAH0A/f393gHFAJj+/f39vP+6AOX/+/v73gHFAJj++/v7UALnALP8+/v75//jAAD+9vb2UALnALP89vb2WQCEABv89vb29wGcAEcE/v7+7wNRAPcD/v7+QQSrABIC/v7+9wGcAEcE9/f3QQSrABIC9/f3SQJ4AGIC9/f3SQJ4AGIC+fn5QQSrABIC+fn5qwPBAC0A+fn5SQJ4AGIC9vb2qwPBAC0A9vb2swFEAH0A9vb2swFEAH0A+fn51gNnAUj++fn5swFEAH0A9/f31gNnAUj+9/f33gHFAJj+9/f33gHFAJj+9PT01gNnAUj+9PT0SAR8AWP89PT03gHFAJj+9fX1SAR8AWP89fX1UALnALP89fX17wNRAPcD+Pj45gXBAFQD+Pj4OAb5AG8B+Pj47wNRAPcD+vr6OAb5AG8B+vr6QQSrABIC+vr6QQSrABIC9vb2OAb5AG8B9vb2ogW4AIr/9vb2QQSrABIC+/v7ogW4AIr/+/v7qwPBAC0A+/v7qwPBAC0A/f39ogW4AIr//f39zQUjAaX9/f39qwPBAC0A////zQUjAaX9////1gNnAUj+////1gNnAUj+/f39PwZjAcD7/f391gNnAUj++/v7PwZjAcD7+/v7SAR8AWP8+/v7AAABAAIAAwAEAAUABQAEAAYABwAIAAkACQAIAAoACwAMAA0ADQAMAA4ADwAQABEAEgATABQAFQAWABcAGAAZABoAFwAbABwAHQAeAB8AIAAhACIAIwAkACUAIwAlACYAJwAoACkAKgArACwALQApAC4ALwAwADEAMQAwADIAHgAzAB8ANAAyADUAHwA2ADcAOAA5ADoAOwA8AD0APgA6AD8AQABBAEIAQwBEAEUARgBHADMAMwBHAEgASQBKAEsATABNAE4ATwBQAFEAUgBTAFQAVQBWAFcAWABUAFkAWgBbAFwAXQBeAF8AYABhAGIAYwBkAGUAZgBnAGgAaQBqAGsAbABtAG4AbwBwAHEAcgBzAHQAdQBxAHYAdwB4AHkA"],"b":{"min":[-0.15781122245777135,0.005663727471418389,-0.10986990245580579],"max":[0.15990422421961042,0.03795232772117709,0.11]},"g":[[0,0.012,0],[0,0.012,0]],"source":27},"knife":{"v":[49,"AACgAGz8GigrXv8VAWz8GicrXv8VATb3GicrAACgADb3GigrnP/UAWz8HSwwnP/UATb3HSwwZADUAWz8Hy80ZADUATb3Hy80ogAVAWz8Hi0xogAVATb3Hi0xAACgAGz8Hi0xnP/UAWz8Hi0xXv8VAWz8Hi0xZADUAWz8Hi0xAACgADb3GyktXv8VATb3GyktnP/UATb3GyktZADUATb3GyktogAVATb3Gykt7P88ALj8wsjE7P8oACwBwsjE7P9YAgoFwsjE7P9YAtb8wsjEFAA8ALj83uXgFABYAgoF3uXgFAAoACwB3uXgFABYAtb83uXg0//NADr9ZHiALQDNADr9ZHiALQDHATr9ZHiA0//HATr9ZHiALQDNAA78ZHiALQDHAQ78ZHiALQDNAA78V2lv0//NAA78V2lv0//HAQ78V2lvLQDHAQ78V2lv0//NAA78V2hv0//NADr9V2hv0//HATr9V2hv0//HAQ78V2hv0//HATr9Z3yELQDHATr9Z3yELQDHAQ78Z3yE0//HAQ78Z3yE0//NAA78Tl1kLQDNAA78Tl1kLQDNADr9Tl1k0//NADr9Tl1kAAABAAIAAAACAAMAAQAEAAUAAQAFAAIABAAGAAcABAAHAAUABgAIAAkABgAJAAcACAAAAAMACAADAAkACgALAAwACgANAAsACgAIAA0ADgAPABAADgAQABEADgARABIAEwAUABUAEwAVABYAFwAYABkAFwAaABgAGwAcAB0AGwAdAB4AHAAfACAAHAAgAB0AIQAiACMAIQAjACQAJQAmACcAJQAnACgAKQAqACsAKQArACwALQAuAC8ALQAvADAA"],"b":{"min":[-0.016167960777017612,0.004,-0.225],"max":[0.016167960777017612,0.06,0.129]},"g":[[0,0.033,-0.1662864],[0,0.033,-0.1662864]],"source":27}}}, {sin,cos,min,max,sqrt,abs,hypot,PI,atan2}=Math
const slots=D.slots, floor=parseInt(D.key), clip=x=>min(1,max(0,x)),smooth=x=>(x=clip(x),x*x*(3-2*x)),mix=(x,y,a)=>x+(y-x)*a
const add=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]],sub=(a,b)=>add(a,b,-1),mul=(a,k)=>a.map(x=>x*k),lerp=(a,b,k)=>add(a,sub(b,a),k)
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=(a)=>mul(a,1/max(.000001,hypot(...a))),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const rotate=(a,t)=>[a[0]*cos(t)+a[2]*sin(t),a[1],a[2]*cos(t)-a[0]*sin(t)]
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],O=[0,0,0],delta=t=>atan2(sin(t),cos(t))
// ci/30에서 가구와 겹치지 않고 통행 격자까지 닿는 체험 위치. 좌석은 그대로 쓴다.
const approaches38=new Map([[97,[327.49,-1.13]],[81,[328.585,-35.36]],[82,[327.355,-35.36]],[10166,[291.94,-52.94]],[107,[331.85,3.19]],[10186,[264.595,-21.44]]])
const needSpot38=new Set([])
for(const s of slots)for(const p of s.places){
 const q=approaches38.get(p.i)
 if(q){p.x=q[0];p.z=q[1];p.new=true}
 // 보행 경로가 없는 원본 위치는 재생성한 자리표에서 대응 지점이 확인될 때만 사용한다.
 if(needSpot38.has(p.i))p.new=false
}
// '잠든 손님' 장면은 바로 옆 침대에 진짜로 누운 손님이 있어야 시작
{const s=slots.find(s=>s.id===34),n=slots.find(s=>s.id===31);if(s&&n){s.bed17=n.places[0];s.mode='EP'}}
const points=new Map()
for(const s of slots)for(const p of s.places)points.set(p.i,{p,s})
// 06 실행기는 각 행동을 독립 집계한다.
D.rows=slots.map((s,j)=>({rank:j+1,id:s.id,title:s.title,clips:[s.clip],style:'station'+s.id,prop:'',mode:(s.mode.includes('E')?'E':'')+(s.places[0].i<0?'S':''),r:s.places[0].i<0?.235:.135,points:s.places.slice(0,1).map(p=>[p.x,p.z,0,0])}))
D.models={}
function prepare(f){
 if(!f?.upper)throw Error('상층 자리표 필요 '+D.key)
 const addr=new Map(),choices=[]
 if(floor===10)for(const [x,z] of [[291.5,-49.708],[291.7,-51.758]]){const q=f.rests.find(q=>hypot(q[0]-x,q[1]-z)<.3);if(q)q[2]=PI/2}
 if(floor===8){for(const p of slots[0].places){const z=.65+(p.i+15.5)*.57; const q=f.rests.map((q,i)=>[hypot(q[0]-p.x,q[1]-p.z),i]).sort((a,b)=>a[0]-b[0])[0];p.z=z;if(q&&q[0]<.4&&f.rests[q[1]])f.rests[q[1]][1]=z/* 번호가 아니라 자리로 */}D.rows[0].points[0][1]=slots[0].places[0].z}
 for(const {p} of [...points.values()].filter(v=>v.p.new).sort((a,b)=>a.p.i-b.p.i)){
   const existing=f.look.findIndex(q=>hypot(q[0]-p.x,q[1]-p.z)<.01)
   addr.set(p.i,existing<0?f.look.push([p.x,p.z,p.r,-1,p.room])-1:existing)
 }
 // 자리표를 새로 만들면 번호가 밀림: 번호가 아니라 자리로 다시 찾음. 그 자리가 없어졌으면 선 자리는 새로 넣고, 앉는 자리는 그 놀이만 뺌
 const lost=new Set()
 for(const [i,v] of points){if(v.p.new)continue
   const L=i<0?f.rests:f.look,q=L[i<0?-i-1:i];if(q&&hypot(q[0]-v.p.x,q[1]-v.p.z)<=.07)continue
   let j=-1,d=.35;L.forEach((q,k)=>{const e=hypot(q[0]-v.p.x,q[1]-v.p.z);if(e<d){d=e;j=k}})
   if(j>=0){v.p.x=L[j][0];v.p.z=L[j][1];addr.set(i,i<0?-j-1:j)}else lost.add(v.s)
 }
 for(const s of slots){if(lost.has(s))continue
   const ids=s.places.map(q=>addr.get(q.i)??q.i)
   const staff=s.mode.includes('E'),pair=s.mode.includes('P')
   for(let k=0;k<ids.length;k++){
    const worker=staff&&k===0
    choices.push({rank:s.id,name:'guide',item:null,flags:'m17 '+(ids[k]<0?'sit ':'')+(worker?'worker ':'')+(pair&&!staff?'group':''),points:[ids[k]],seconds:pair?19:13})
   }
 }
 f.upper.choices=choices
 const map=new Map()
 for(const [i,v] of points){if(lost.has(v.s))continue;const k=addr.get(i)??i,q=k<0?f.rests[-k-1]:f.look[k];if(!q||hypot(q[0]-v.p.x,q[1]-v.p.z)>.07)throw Error('자리표 버전 확인 '+D.key+' '+i);map.set(q,v)}
 return map
}
D.prepare=prepare
// 이미 멈춘 손님만 사용. 기본 재생기의 점유 표식은 같은 층에서만 해제한다.
function ready(a,v,t){
 return v&&!a.goal&&!a.ride6&&!a.tray&&!a.party29&&a.slot.owner===a&&(a.state==='look'||a.state==='sit')&&
  a.due-t>=5.92&&t-a.since>=(v.p.i<0?1.12:.45)&&(v.p.i>=0||a.sit4>.97)&&abs(delta(a.ra-v.p.r))<.38&&
  !a.act7&&!a.target&&!a.hands7&&!a.cue29&&!a.play6&&!a.carry6?.some(q=>!q.off&&['hand','cup','phone','umbrella'].includes(q.how))
}
D.ready=ready
// 층에서 빌리는 물건은 진열 중에도 같은 정점과 같은 소유 번호를 유지한다.
const B=[0,0,0],white=0xe9eceb,wood=0x956a44,ink=0x273244,navy=0x234768,brass=0xc9a255,rose=0xbd5355,sky=0x66b9c8
function layout(v){
 const {s,p,follow,peer,u}=v,H=(v.a?.stature||1),h=p.h>0?p.h+.30:p.H>=.7&&p.H<=1.25?p.H+.012/* 진짜 상판 위 */:max(.94,min(1.04,p.H+.055))
 const phase=(u-.5)*2*PI,k=sin(phase),w=cos(phase)
 const ramp=(a,b)=>smooth((u-a)/(b-a)),pulse=(a,b,c,d)=>ramp(a,b)*(1-ramp(c,d))
 const lift=pulse(.17,.39,.61,.83),grip=pulse(.015,.162,.838,.985),beat=sin(phase*2)*lift
 const O={props:[],hands:[null,null],bend:0,nod:0,look:0,lift,grip}
 const hand=(m,x,y,z,touch=false,weight=grip)=>{O.hands[m]={position:[x,y,z],touch,weight}}
 const put=(name,pos,size=1,rot=B,col=0xffffff)=>{let e={name,pos,rot,size:typeof size==='number'?[size,size,size]:size,col};O.props.push(e);return e}
 const cube=(pos,size,col,rot=B)=>put('$box',pos,size,rot,col)
 const round=(pos,size,col,rot=B)=>put('$round',pos,size,rot,col)
 function gripAt(m,o,xyz,touch=true){
   let t=transform(o,xyz)
   hand(m,...t,touch)
 }
 const sit=p.i<0,side=follow?1:-1,Y0=sit?p.h+.224:.91,level=sit?p.h+.39:1.12*H
 const hold=(m,x,y,z,b=false)=>hand(m,x,y,z,b)
 // 공중에 뜬 나무 받침은 없앰(물건은 진짜 상판이나 손에서). 짐승이 올라앉는 받침만 남김
 const pad=(y=h,span=.34,d=.435,z=.182,x=0,keep=false)=>{if(!keep)return
   cube([x,y-.012,d],[span,.024,z],0xd6be96)
   cube([x,y-.029,d-.004],[span*.97,.012,z*.9],0x634422)
   if(!sit&&p.H<y-.034)cube([x,(p.H+y-.034)/2,d+.064],[span*.86,y-p.H-.034,.061],wood)
 }
 const offer=(name,ax,ay,az,size=1,xr=0,yr=0,zr=0,dx=0,bottom=h,depth=.41,col=0xffffff)=>{
   let q=D.model[name],c=typeof size==='number'?size:size[1]
   const start=[dx,bottom-(q?.b.min[1]||0)*c,depth],end=[ax,ay,az]
   return put(name,lerp(start,end,lift),size,[xr*lift,yr*lift,zr*lift],col)
 }
 function point(m=0,extent=.46,y=level){
   hand(m,m?.14:-.14,y+.045*beat,.25+(extent-.25)*lift);O.nod=-.14*lift
 }
 function together(dx=.12,y=level,z=.31){
  for(let m=0;m<2;m++)hand(m,m?dx:-dx,y+(m?-.012:.012)*beat,z)
 }
 function phone(x=-.085,y=level,z=.32,wide=false,turn=0){
  const r=wide?[.153,.08,.012]:[.077,.153,.012],q=cube([x,y,z],r,ink,[-.28,turn,0])
  cube(transform(q,[0,0,-.62]),[r[0]-.012,r[1]-.012,.003],0x7da9c1,q.rot)
  return q
 }
 return {...O,_o:O,hand,gripAt,put,cube,round,offer,pad,point,together,phone,s,p,peer,follow,u,H,h,k,w,ramp,pulse,lift,grip,beat,sit,side,Y0,level,phase}
}
function transform(o,local){
 let [rx,ry,rz]=o.rot,[x,y,z]=local.map((v,i)=>v*o.size[i])
 let a=x*cos(rz)-y*sin(rz),b=x*sin(rz)+y*cos(rz)
 return add(o.pos,rotate([a,b*cos(rx)-z*sin(rx),z*cos(rx)+b*sin(rx)],ry))
}
function action(v){const L=layout(v);choreography(L,v);return L._o}
D.action=action
// 아무도 없을 때도 놓여 있는 것(상판·바닥에 진짜로 놓일 수 있는 것)만 늘 보임
const stay17=new Set('toast,rice'.split(',')),stays=(s,p)=>stay17.has(s.style)&&!(p.H>1.25&&!/^(greet|stop|chase|trolley|cat|again|lucky|glass|hide)$/.test(s.style))
function renderer(T,scene,ground){
 const pool=new Map(),geo=new T.BufferGeometry(),mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),mesh=new T.Mesh(geo,mat)
 mesh.name='AN’S · '+D.key+' · 체험 물품';mesh.frustumCulled=false;scene.add(mesh)
 const counts={handFrames:0,maxError:0,maxSpeed:0,above:0,far:0,invalid:0}
 function vertex(name){
   if(pool.has(name))return pool.get(name)
   let r=[]
   if(name[0]==='$'){
    const geo=name==='$box'?new T.BoxGeometry(1,1,1):new T.SphereGeometry(.5,10,7)
    const c=geo.attributes.position.array,n=geo.attributes.normal.array
    for(const j of geo.index.array){const i=j*3,k=.77+n[i]*.09+n[i+1]*.18+n[i+2]*.07;r.push(...c.slice(i,i+3),k,k,k)}
    geo.dispose()
   }else{
    const [size,raw]=D.model[name].v,view=new DataView(Uint8Array.from(atob(raw),x=>x.charCodeAt(0)).buffer)
    for(let i=size*9;i<view.byteLength;i+=2){let b=view.getUint16(i,true)*9;for(let a=0;a<3;a++)r.push(view.getInt16(b+a*2,true)*.0001);for(let a=0;a<3;a++)r.push((view.getUint8(b+6+a)/255)**2)}
   }
   const result=new Float32Array(r)
   const Q=D.model[name]
   if(Q?.keys){
     result.anim={}
     const view=new DataView(Uint8Array.from(atob(Q.v[1]),x=>x.charCodeAt(0)).buffer)
     for(const [kind,data] of Object.entries(Q.keys)){
      const delta=new Int8Array(Uint8Array.from(atob(data),x=>x.charCodeAt(0)).buffer),buf=new Float32Array(r.length)
      for(let j=0,i=Q.v[0]*9;i<view.byteLength;i+=2,j+=6){
       const at=Q.remap[view.getUint16(i,true)]*3
       for(let p=0;p<3;p++)buf[j+p]=delta[at+p]/240
      }
      result.anim[kind]=buf
     }
   }
   pool.set(name,result);return result
 }
 const fixed=[]
 for(const s of slots)for(const [k,p]of s.places.entries()){
    let v={s,p,follow:k!==0,peer:null,u:0,style:s.style,a:{stature:1}}
    let R=action(v)
    fixed.push([p,stays(s,p)?R.props:[]])
 }
 let maxFloats=0
 for(const [,items]of fixed)for(const o of items)maxFloats+=vertex(o.name).length/2
 maxFloats+=9*9000
 let pos=new Float32Array(maxFloats),col=new Float32Array(maxFloats)
 const P=new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage),C=new T.BufferAttribute(col,3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',P);geo.setAttribute('color',C)
 let n=0
 const V=new T.Matrix4(),E=new T.Euler(),q=new T.Quaternion(),a=new T.Vector3(),b=new T.Vector3(),G0=new T.Quaternion(),A=new T.Vector3(0,1,0)
 function emit(p,o){
   let r=vertex(o.name),c=cos(p.r),s=sin(p.r)
   q.setFromEuler(E.set(...o.rot,'YXZ')).premultiply(G0.setFromAxisAngle(A,p.r))
   const [x,y,z]=o.pos
   V.compose(a.set(p.x+x*c+z*s,ground+y,p.z+z*c-x*s),q,b.set(...o.size))
   const R=V.elements,C=o.col,red=((C>>16&255)/255)**2,green=((C>>8&255)/255)**2,blue=((C&255)/255)**2
   if(n+r.length/2>pos.length||!R.every(Number.isFinite)){counts.invalid++;return}
   const anim=r.anim?.[o.clip],m=o.weight||0
   for(let i=0;i<r.length;){
    let X=r[i++],Y=r[i++],Z=r[i++]
    if(anim){X+=anim[i-3]*m;Y+=anim[i-2]*m;Z+=anim[i-1]*m}
    pos[n]=R[0]*X+R[4]*Y+R[8]*Z+R[12];col[n++]=red*r[i++]
    pos[n]=R[1]*X+R[5]*Y+R[9]*Z+R[13];col[n++]=green*r[i++]
    pos[n]=R[2]*X+R[6]*Y+R[10]*Z+R[14];col[n++]=blue*r[i++]
   }
 }
 const rest=new Map()
 for(const [p,props] of fixed){
   const start=n
   for(const e of props)emit(p,e)
   rest.set(p,{start,end:n})
 }
 const base=n,homeP=pos.slice(0,n),homeC=col.slice(0,n),dirty=new Set(),prev=new WeakMap()
 function paint(M,acts,t){
   let changed=dirty.size>0||acts.length>0
   for(const p of dirty){const {start,end}=rest.get(p);pos.set(homeP.subarray(start,end),start);col.set(homeC.subarray(start,end),start)}
   dirty.clear();n=base
   for(const v of acts){
    const {p,a,j,stage}=v
    dirty.add(p);const {start,end}=rest.get(p);pos.fill(0,start,end)
    if(stays(v.s,p)||stage.grip>.42)for(const e of stage.props)emit(p,e) // 손이 닿은 뒤에만 보임
    polish(v,M,j*288,ground,prev,t,counts)
   }
   geo.setDrawRange(0,n/3)
   if(changed)for(const attr of [P,C]){attr.updateRange.offset=0;attr.updateRange.count=n;attr.needsUpdate=true}
   return {calls:n?1:0,triangles:n/9}
 }
 return {paint,counts,dispose(){scene.remove(mesh);geo.dispose();mat.dispose();pool.clear();dirty.clear()}}
}

// 손바닥 중심 = 손목에서 손가락 축으로 83 mm, 엄지 쪽으로 16 mm.
// 양팔을 각각 어깨와 팔꿈치의 두 마디로 풀고 도달 범위를 벗어난 거리는 검사에 남긴다.
function polish(v,M,I,ground,prev,t,C){
 const {a,p,stage,o,j,yaw,u,style}=v,H=a.stature||1
 const rw=(k,i)=>I+k*12+i,get=(k,col=3)=>[M[rw(k,col)],M[rw(k,4+col)],M[rw(k,8+col)]]
 const set=(k,z,i=3)=>{for(let l=0;l<3;l++)M[rw(k,l*4+i)]=z[l]}
 const W=x=>add([p.x,ground,p.z],rotate(x,p.r)),right=rotate(X,yaw),front=rotate(Z,yaw)
 const line=(k,A,B,width=H)=>{
   let vec=sub(B,A),y=unit(vec),cross1=cross(y,right)
   let z=hypot(...cross1)<.04?mul(front,-1):unit(cross1),x=unit(cross(z,y))
   set(k,A);set(k,mul(x,width),0);set(k,vec,1);set(k,mul(z,width),2)
 }
 const old=prev.get(a),dt=old?t-old.t:0
 if(style==='bed'||style==='nap'){
   // 28번 묶음의 침대 자세를 매트리스의 길이 축에 맞춘다.
   const b=smooth((u-.05)/.34)*(1-smooth((u-.62)/.33)),m=G.Motions28.sample('tryBed',style==='nap'?8+.57*sin(PI*2*u):5.45+3.97*smooth((u-.31)/.4),{height:1.70*H,bedHeight:p.h},{}),J=m.joints
   let dst=k=>W(add(J[k].position,[0,0,-.72])),pt={}
   for(const k of [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,21,22,23])pt[k]=lerp(get(k),dst(k),b)
   for(const [w,k] of [[11,22],[14,23]]){
    const low=pt[k][1]-.017
    if(pt[w][1]>low){pt[w-1][1]-=(pt[w][1]-low)*.51;pt[w][1]=low}
   }
   for(const k of [0,1,2,5,8,21,22,23]){
    set(k,pt[k])
    let ax=J[k].axes
    if(ax)for(let l=0;l<3;l++)set(k,lerp(get(k,l),mul(rotate(ax[l],p.r),H),b),l)
   }
   for(const k of [3,6,9,12]){line(k,pt[k],pt[k+1]);line(k+1,pt[k+1],pt[k+2])}
   for(const k of [11,14]){set(k,pt[k]);line(k,pt[k],add(pt[k],rotate(m.hands[k===11?'R':'L'].direction,p.r),.137*H))}
   set(15,lerp(get(15),pt[0],b))
 }
 if(stage.crouch){
   const c=stage.crouch
   for(const k of [0,1,2,9,10,11,12,13,14,15,21,22,23])set(k,add(get(k),rotate([0,-c,c*.24],p.r)))
   for(const k of [3,6]){
     const foot=get(k+2),hip=add(get(k),rotate([0,-c,-.32*c],p.r)),knee=add(get(k+1),rotate([0,-.47*c,.88*c],p.r))
     line(k,hip,knee);line(k+1,knee,foot)
   }
 }
 if(stage.shift)for(const k of [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,21,22,23])set(k,add(get(k),rotate(stage.shift,p.r)))
 if(stage.foot)for(const k of [5,8]){let angle=stage.foot*(k===5?1:-1),x=get(k,0),y=get(k,1);set(k,add(mul(x,cos(angle)),y,sin(angle)),0);set(k,add(mul(y,cos(angle)),x,-sin(angle)),1)}
 let record={t,start:v.start,h:[]}
 for(let m=0;m<2;m++){
   const r=stage.hands[m],k=9+m*3,side=m?1:-1,S=get(22+m),A=get(k+2),L=H*.293,F=H*.256
   if(r&&r.weight>.001){
    let dest=W(r.position),dv=sub(dest,S),axis=unit(dv),dist=hypot(...dv)
    const rho=H*.083,radius=H*.016
    const near=mul(front,.04),palmNormal=unit(add(right,axis,-dot(right,axis)))
    const xd=hypot(...palmNormal)<.25?Y:palmNormal
    // 보정한 손목 위치는 팔의 실제 최대 길이를 넘기지 않는다.
    let desired=add(add(dest,axis,-rho),xd,side*radius)
    if(!stage.high&&desired[1]>S[1]-.003)desired[1]=S[1]-.003
    let target=lerp(A,desired,r.weight)
    if(old&&old.start===v.start&&dt>0&&dt<=.21&&old.h[m]){
      let d=sub(target,old.h[m]),l=hypot(...d);if(l>1.94*dt)target=add(old.h[m],d,1.94*dt/l)
    }
    let dir=unit(sub(target,S)),reach=min(L+F-.0003,max(.078*H,hypot(...sub(target,S))))
    const W1=add(S,dir,reach),l=(L*L-F*F+reach*reach)/(2*reach)
    const pole=add(add(mul(right,.55*side),Y,-.95),front,-.48)
    let B=add(add(S,dir,l),unit(add(pole,dir,-dot(pole,dir))),sqrt(max(0,L*L-l*l)))
    line(k,S,B);line(k+1,B,W1)
    const g=unit(lerp(unit(get(k+2,1)),axis,r.weight)),d=unit(add(xd,g,-dot(g,xd)))
    set(k+2,W1);set(k+2,mul(d,H),0);set(k+2,mul(g,.137*H),1);set(k+2,mul(cross(g,d),H),2)
    if(r.touch&&r.weight>.9999){
      const palm=add(add(get(k+2),unit(get(k+2,1)),rho),unit(get(k+2,0)),-side*radius),gap=hypot(...sub(palm,dest))
      C.handFrames++;C.maxError=max(C.maxError,gap);if(gap>.02)C.far++
      if(v.debug)v.debug.push([m,gap,dest,palm])
    }
   }
   const wrist=get(k+2)
   record.h[m]=wrist
   if(!stage.high&&wrist[1]>S[1]+.001)C.above++
   if(!wrist.every(Number.isFinite))C.invalid++
   if(old&&old.start===v.start&&dt>0&&dt<=.51)C.maxSpeed=max(C.maxSpeed,hypot(...sub(wrist,old.h[m]))/dt)
 }
 prev.set(a,record)
}
D.polish=polish

function mount(T,scene,batch,bodies,f,ground){
 if(!G.Moments17||!batch?.matrices||!f?.upper||batch.update.moments17)return false
 const byQ=prepare(f),base=batch.update,clean=batch.dispose
 const board=renderer(T,scene,ground),cool=new WeakMap(),last=new Map(),reserved=new Map(),guard=[],alone=new Map(),slotAt=new Map()
 for(const [q,v]of byQ){const o=(f.visits||[]).find(x=>x.q===q)||(G.People6?.live?.sim?.frames?.[D.key]?.visits||[]).find(x=>x.q===q)||(G.People6?.live?.sim?.frames?.[D.key]?.rests||[]).find(x=>x.q===q);if(o)slotAt.set(v.p,o)}
 const stats={starts:{},pair:{},complete:{},dropped:{},four:0,peak:0,miss:0}
 let now=[],stamp=-1
 const count=(m,k)=>m[k]=(m[k]||0)+1
 function unlock(){for(const [a,v]of guard)a.act7=v;guard.length=0}
 function update(list,hi,t,mid){
   unlock()
   const heads=[],acts=[],taken=new Set()
   for(const a of list){
    const cue=a.cue29,v=byQ.get(a.slot?.q)
    if(!cue?.add17||!v||a.goal||a.slot.owner!==a)continue
    const {p,s}=v
    if(taken.has(s.id))continue
    taken.add(s.id)
    const companions=[]
    if(s.mode.includes('P'))for(const b of list){
     const r=byQ.get(b.slot?.q)
     if(b!==a&&(r?.s===s||s.bed17&&r?.p===s.bed17)&&b.slot.owner===b&&!b.goal&&!b.play6&&!b.cue29&&!b.target&&!b.act7&&
      (b.state==='sit'||b.state==='look')&&b.due-t>(1-cue.u)*5.6+.12&&t-b.since>.3&&
      (!b.sit4||b.sit4>.95)&&!b.carry6?.some(o=>!o.off&&['hand','phone','cup','umbrella'].includes(o.how)))companions.push([b,r.p])
    }
    let rec=reserved.get(a)
    if(!rec||rec.start!==cue.start){
      rec={start:cue.start,s,p,companions,actor:a.id,t,done:false}
      reserved.set(a,rec);count(stats.starts,s.id);G.Moments17.current?.stage?.join(a,cue.start,5.6)
      if(companions.length)count(stats.pair,s.id)
      if(s.style==='family'&&companions.length===3)stats.four++
    }
    const group=[[a,p],...rec.companions.filter(([b])=>list.includes(b)&&companions.some(r=>r[0]===b))]
    const peers=group.map(([b])=>b.id)
    heads.push({id:s.id,actor:a.id,party:peers,point:p.i,u:cue.u,start:cue.start})
    rec.t=t
    if(cue.u>=.874&&!rec.done){count(stats.complete,s.id);rec.done=true}
    for(const [b,q]of group){
     const j=list.indexOf(b),peer=b===a?group[1]?.[0]:a,follow=b!==a
     const h={a:b,p:q,s,j,peer,follow,cue,u:cue.u,start:cue.start}
     acts.push(h);cool.set(b,cue.start+5.63)
    }
   }
   for(const [a,r]of reserved)if(t>r.t+.00001){if(!r.done)count(stats.dropped,r.s.id);reserved.delete(a);G.Moments17.current?.stage?.dismiss(a,t)}
   stats.peak=max(stats.peak,acts.length)
   now=heads
   let info
   try{
    for(const v of acts){
     const {a,p,peer,cue,follow}=v
     v.save=[a.ra,a.cue29]
     let aim=peer?delta(atan2(peer.rx-a.rx,peer.ry-a.ry)-p.r):0
     if(aim>PI-.01)aim=PI
     v.aim=aim
     const k=cue.weight,s=v.s,u=cue.u
     const turn=s.style==='turn'?PI*2*smooth((u-.17)/.67):min(1,max(-1,aim))*(p.i<0?.05:.44)*sin(PI*u)
     a.ra+=delta(p.r-a.ra)*k+turn
     if(follow)a.cue29={...cue,sample:{...cue.sample,chest:{...cue.sample.chest},head:{...cue.sample.head},hands:{R:{...cue.sample.hands.R},L:{...cue.sample.hands.L}}}}
     const pose=a.cue29.sample
     // 침대에서 누울 때를 제외하면 원래 발·좌판의 솔버가 계속 주인이다.
     pose.chest.pitch=(p.i<0?.04:.055)+.08*sin(PI*u)**2
     pose.head.pitch=(s.items.length?.32:.095)+.045*sin(2*PI*u)
     pose.chest.yaw=min(.34,max(-.34,aim*.38))*k
     pose.head.yaw=min(.65,max(-.65,aim*.57))*k
     for(const m of [0,1]){let h=m?pose.hands.L:pose.hands.R;h.wrist=[m?.21:-.21,p.i<0?p.h+.21:.855,p.i<0?.275:.099];h.direction=[0,p.i<0?-.22:-.9,p.i<0?1:.34];h.grip=.18}
     v.style=follow&&s.bed17?'nap':s.style;v.stage=action(v);v.yaw=a.ra
     pose.chest.pitch+=v.stage.bend||0;pose.head.pitch+=v.stage.nod||0;pose.head.yaw+=v.stage.look||0
    }
    info=base.call(batch,list,hi,t,mid)
    const result=board.paint(batch.matrices,acts,t)
    for(const v of acts){
     const curl=h=>h?.touch ? .17+.56*h.weight:h?.weight ? .22:.17
     G.Motions30?.fingers37?.(batch,v.a,v.j,curl(v.stage.hands[0]),curl(v.stage.hands[1]))
    }
    info.calls+=result.calls;info.triangles+=result.triangles
    return info
   }finally{for(const v of acts)if(v.save){v.a.ra=v.save[0];v.a.cue29=v.save[1]}}
 }
 batch.update=update
 G.Moments17.attach(D.key,T,scene,batch,bodies)
 const original=batch.update,release=batch.dispose,obj=G.Moments17.current
 function visible(list,hi,t,mid){
   if(t<stamp){reserved.clear()}
   stamp=t
   const S=obj.stage
   for(const a of list){
    const v=byQ.get(a.slot?.q)
    if(a.play6?.p?.flags?.startsWith('m17 '))G.PLAY6?.stop(a)
    if(v&&v.p===v.s.places[0]&&!reserved.has(a)&&!(cool.get(a)>t)&&(v.s.mode.includes('P')||S.wants(v.s))&&a.slot.owner===a&&!a.goal&&!a.play6&&!a.cue29&&!a.touch7&&(a.state==='look'||a.state==='sit'&&a.sit4>.97)&&abs(delta(a.ra-v.p.r))<.38&&!a.party29&&!a.tray&&!a.hands7&&!a.carry6?.some(q=>!q.off&&['hand','cup','phone','umbrella'].includes(q.how))&&!(alone.get(v.s)>t)){
     const seats=[...v.s.places.slice(1),...v.s.bed17?[v.s.bed17]:[]].map(p=>slotAt.get(p)).filter(Boolean),r=S.invite(list,a,t,{slots:v.s.mode.includes('P')?seats:[],mode:v.s.mode.includes('E')||v.p.k==='count'?'E':'G',staff:v.s.mode.includes('E')&&/둘이서|교대|동료/.test(v.s.title)})
     if(r==='here')S.stay(a,t+6.4)
     else if(r==='none'){const n=v.s.miss17=(v.s.miss17||0)+1;if(n%4===0&&!v.s.bed17)alone.set(v.s,t+9);else{alone.set(v.s,t+1.5);cool.set(a,t+3)};guard.push([a,a.act7]);a.act7=true;continue}
     else{if(r==='coming')S.stay(a,t+7);guard.push([a,a.act7]);a.act7=true;continue}
    }
    const continuing=reserved.has(a)&&t<reserved.get(a).start+5.6
    if(!continuing&&(!ready(a,v,t)||cool.get(a)>t)&&!a.cue29){guard.push([a,a.act7]);a.act7=true}
   }
   try{return original.call(batch,list,hi,t,mid)}finally{unlock()}
 }
 visible.moments17=true;batch.update=visible
 const report=obj.report
 obj.report=()=>({...report(),rows:now,acts:stats,contact:board.counts})
 batch.dispose=function(){
   board.dispose();reserved.clear();last.clear()
   try{return release.call(batch)}finally{batch.update=base;batch.dispose=clean}
 }
 return true
}
D.mount=mount
;(G.MOMENTS17_DATA||={})[D.key]=D

function choreography(A,v){
 const {_o:g,hand,gripAt,put,cube,round,offer,pad,point,together,phone,s,p,peer,follow,u,H,h,k,w,ramp,pulse,lift:l,grip,beat:b,sit,side,Y0,level:y,phase:t}=A
 const f=s.style,he=p.h||.45
 const item=s.items[0]
 const push=(x0,x1)=>mix(x0,x1,l),c=.915
 if(follow&&s.bed17)return
 if(follow&&!['family','night','mugs','fight','argue','coffee'].includes(f)){
   if(f==='hat'){g.high=true;together(.085,1.12*H+.30*l,.32);g.look=-.2*l}
   else if(f==='bat')hand(0,-.25*l,y,.28+.10*l)
   else if(f==='turn')together(.075+.06*b,y,.29)
   else {g.nod=.12*b;hand(1,.16,he+.34,.32)}
   return
 }
 switch(f){
 case 'family':
  g.bend=-.168*l+.035*b;g.look=(follow?1:-1)*.33*l;g.nod=.08*b
  together(.136,he+.157+.022*b,.34)
  break
 case 'tv':
  g.bend=-.11*l;g.nod=-.22*l;hand(0,-.174,he+.24+.168*l,.31+.166*l)
  break
 case 'pan':case 'bat':{
  let bat=f==='bat',swing=bat?.19*sin(1.2*t)*l:0
  pad(h,.29,.46,.234,-.058)
  let pan=put('fryingPan',[push(-.058,bat?.02:-.098)+swing,push(h,1.115*H)+.049*b,push(.473,.445)+.024*k*l],.82,[bat?-.76*l:-.14*l+.23*b,bat?.89*sin(t)*l:.071*b,.056*b])
  gripAt(0,pan,[0,.056,-.24]);if(bat)gripAt(1,pan,[0,.049,-.143])
  g.bend=.035+.053*b;g.nod=-.075*b;g.look=swing*1.9
  break}
 case 'hat':{
  g.high=true;pad(h,.41,.438,.239)
  const q=put('basket',[0,push(h,H*1.762)+.023*b,push(.381,.034)+.074*sin(PI*l)],.80,[PI*l,.17*b,0])
  for(let m=0;m<2;m++)gripAt(m,q,[m?.19:-.19,.104,0])
  g.nod=-.14*l;break}
 case 'price':case 'tap':case 'slip':{
  pad(h,.31,.435,.226)
  const flip=pulse(.34,.51,.62,.76),drop=pulse(.385,.48,.49,.64)
  const q=put('plate',[0,push(h+.002,y+.02)-(f==='slip'?.112*drop:0),push(.418,f==='slip'?.285:.342)],1,[f==='price'?PI*flip:.19*l,f==='tap'?.23*b:0,f==='slip'?.34*drop:0])
  gripAt(0,q,[-.091,.014,0]);gripAt(1,q,[.091,.014,0])
  if(f==='tap'){const a=transform(q,[-.052,.018,.004]);a[1]+=.067*l*(.5+.5*cos(t*4));hand(0,...a,false)}
  g.bend=f==='slip'?.122*drop:f==='price'?-.085*flip:.05*l;g.nod=(f==='slip'?.22*drop:.117*l);break}
 case 'coffee':{
  if(follow){point(0,.34,y);g.nod=.18*b;break}
  pad(h,.23,.44,.17,-.069)
  const cup=offer('sampleCup',-.158,y+.045,.321,1,.09*b,.15,0,-.069)
  gripAt(0,cup,[-.03,.054,0]);hand(1,.13,1.033,.372)
  break}
 case 'night':{
  pad(h,.51,.45,.115)
  const q=put('knit',[0,push(h-.254,.717*H),push(.379,.227)],.66,[0,.14*b,0],follow?0xf1ccf0:0x98d0da)
  gripAt(0,q,[-.227,.54,0]);gripAt(1,q,[.227,.54,0]);g.look=side*.22*l
  break}
 case 'touch':case 'press':case 'fight':case 'pillow':{
  pad(h,.445,.445,.24)
  const press=f==='press',dy=press?0:f==='touch'?1.246*H:y-.053
  let z=f==='touch'?.226:.311
  const q=put('pillow',[f==='fight'?side*.105*b:0,press?h:push(h,dy)+.026*b,push(.422,z)],[.68,.78-(press?.40*(.5+.5*cos(4*t))*l:0),.66],[f==='touch'?.5*l:.12*b,f==='fight'?.35*b:0,0])
  if(f==='touch')g.bend=.095*l
  for(let m=0;m<2;m++)gripAt(m,q,[press?(m?.14:-.14):(m?.273:-.273),press?.13:.056,0])
  break}
 case 'mugs':{
  pad(h,.21,.423,.17)
  const q=offer('steelCup',side*(.088+.04*b),y,.319,1.19,-.09,.21*b,0,0,h,.403,follow?0xf69880:0x8bc6fc)
  gripAt(follow?1:0,q,[side*.037,.053,0]);g.look=-side*.22*l
  break}
 case 'pinch':{
  pad(h,.26,.454,.22,-.115)
  const q=put('tongs',[-.114,push(h,y)+.022*b,push(.425,.345)],[1-.47*l*(.5+.5*cos(t*4)),1,1],[-.38*l,.12*b,0])
  gripAt(0,q,[0,.023,-.07]);g.nod=.052*b;break}
 case 'desk':
  for(let i=0;i<2;i++)hand(i,i?.086:-.086,.79+.024*sin(t*5+i*PI)*l,.42+.014*b)
  g.bend=.142*l;break
 case 'plan':case 'write':{
  const top=sit?.753:h,zz=sit?.474:.424
  if(!sit)pad(top,.32,.46,.27);else pad(top,.39,.47,.27)
  put('printSheet',[0,top,zz],.88)
  const pen=put('pencil',[-.074+.108*l*(.5+.46*sin(2*t)),top+.012,zz-.042+.051*k*l],.86,[.32*l,0,.39*l])
  gripAt(0,pen,[0,.075,0])
  hand(1,.108,top+.03,zz-.061,true);g.bend=.20*l
  for(let i=0;i<4;i++){const length=.104*smooth((u-.24-i*.099)/.14)*(1-ramp(.78,.9));cube([-.062+length*.5,top+.016,zz-.056+i*.032],[length,.002,.003],navy)}
  break}
 case 'table':{
  g.high=true;g.nod=-.12*l
  const q=phone(0,push(1.002,1.384*H),push(.402,.316),true,.086*b);pad(.95,.194,.45,.158)
  gripAt(0,q,[-.46,0,0]);gripAt(1,q,[.46,0,0]);break}
 case 'scent':{
  const x=-.073,z=push(.40,.211),v=push(h,1.222*H)+.012*b
  pad(h,.192,.422,.147,x)
  cube([x,v+.048,z],[.061,.096,.057],0xb67754);cube([x,v+.108,z],[.037,.029,.037],brass)
  hand(0,x-.028,v+.043,z,true);g.nod=.08*l;g.bend=-.135*pulse(.51,.59,.61,.79);break}
 case 'rock':g.bend=.188*b-.08*l;g.nod=.145*l;together(.18,he+.17,.28);break
 case 'bag':case 'crate':case 'wrap':{
  const box=f==='wrap',scale=box?1:.274
  pad(h,.476,.442,.19)
  const q=offer(item,.055*b,y-.079,.31,scale,.045,box?.25*b:.57*b,.02,0,h,.416,box?0xffffff:0xf2dabc)
  for(let m=0;m<2;m++)gripAt(m,q,[box?(m?.157:-.157):(m?.795:-.795),box?.073:.416,0])
  break}
 case 'measure':case 'retract':{
  const span=.13+.34*l*(f==='retract'?1-pulse(.47,.579,.7,.85):1),v=push(.898,1.041*H),z=push(.39,.317)
  pad(.854,.252,.438,.15)
  cube([0,v,z],[span,.018,.006],0xeabb30);cube([-span*.5,v,z],[.094,.087,.055],ink)
  cube([span*.5,v,z],[.022,.042,.015],brass)
  for(let i=0;i<2;i++)hand(i,i?span*.5:-span*.5,v,z,true)
  g.bend=.08*l-.12*pulse(.491,.58,.59,.74);break}
 case 'toast':{
  const jump=pulse(.39,.51,.54,.78)
  pad(.936,.31,.445,.207)
  cube([0,1.015,.421],[.275,.166,.15],0x607c89)
  for(const i of [-1,1]){
   cube([i*.064,1.099,.421],[.114,.005,.041],ink)
   cube([i*.064,1.078+.177*jump,.421],[.097,.104,.025],0xcf8641,[0,0,i*.17*jump])
  }
  g.bend=.11*l-.29*jump;g.nod=-.21*jump;hand(0,-.166,1.035+.115*jump,.38-.155*jump);break}
 case 'argue':hand(0,.07,he+.31,.213);hand(1,-.07,he+.26,.235);g.look=side*.54*b;break
 case 'bed':case 'nap':break
 case 'bounce':g.shift=[0,.088*l*(1+cos(3*t)),0];g.nod=.115*b;together(.149,he+.23,.274);break
 case 'duvet':case 'blanket':{
  const d=f==='duvet'
  let a=.544+l*(.446+.097*sin(2*t)),z=.448-.105*l
  g.crouch=.264*grip*(1-l)
  const q=put('blanket',[0,a,z],[.961,.72,.842],[.35*l+.16*b,0,.082*b])
  for(let i=0;i<2;i++)gripAt(i,q,[i?.213:-.213,.078,-.091])
  g.bend=.36*grip-.22*l;g.nod=.17*grip;break}
 case 'sweep':{
  pad(h,.49,.419,.22)
  const q=put('dishcloth',[-.096+.093*b,h+.003,.402+.043*k*l],.65,[0,.14*b,0])
  gripAt(0,q,[-.018,.031,0]);g.bend=.163*l;break}
 case 'rice':{
  pad(.864,.293,.412,.235)
  round([0,.937,.403],[.224,.162,.185],0xb1bdc2)
  round([0,.999,.403],[.198,.028,.183],ink)
  const l0=1.14*l
  const cover=round([0,1.023+.077*sin(l0),.478-.077*cos(l0)],[.225,.043,.188],navy,[l0,0,0])
  gripAt(0,cover,[-.19,.32,-.29]);hand(1,.08,.947+.014*b,.323,true);break}
 case 'foot':g.bend=.44*l;g.foot=.22*b;g.nod=.29*l;together(.121,.56-.052*l,.361);break
 case 'turn':g.look=.24*b;g.bend=.045*l;hand(1,.285,y,.174);break
 case 'knife':{
  pad(h,.298,.428,.28)
  const q=put('knife',[-.066,push(h,1.134),push(.454,.335)],.89,[.055*l,-1.92*l,0])
  gripAt(0,q,[0,.025,-.155]);break}
 }
}

})(window);
