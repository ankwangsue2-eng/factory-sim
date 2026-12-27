/* AN’S a26 · 층별 상호작용. 원본 Moments17의 배정과 26~29 동작을 사용한다.
   위치와 높이는 m, 각도는 rad. 시뮬레이션의 배정 좌표와 관절 배열의 좌표계를 구분한다. */
;(function(G){
'use strict'
const D={"key":"9F","hash":"21a07bf23cfa","ground":38.9,"slots":[{"id":1,"who":"아빠들","title":"큰 TV 앞에 한 줄로 서서 멍하니 보기","steps":"지나가다 멈춤 → 팔짱 → 고개 기울임 → 옆 사람도 멈춤","sec":"60~300","change":"없음","score":10,"clip":"viewArt","style":"line","items":[],"mode":"P","tag":"팔짱","limit":"대형 TV 앞에서 팔짱과 고개 기울임. 세 명 동시 도착과 아버지 배정은 보장하지 않음","places":[{"i":128,"x":271.85,"z":1.86,"r":0,"c":-1,"h":0,"id":149,"label":"벽 TV 칸 2.0×0.15 — 큰 TV","k":"tv","H":2.2,"d":0.48,"room":6,"off":0.1},{"i":127,"x":272.85,"z":1.86,"r":0,"c":-1,"h":0,"id":149,"label":"벽 TV 칸 2.0×0.15 — 큰 TV","k":"tv","H":2.2,"d":0.48,"room":6,"off":0.1},{"i":130,"x":273.85,"z":1.86,"r":0,"c":-1,"h":0,"id":150,"label":"벽 TV 칸 2.0×0.15 — 큰 TV","k":"tv","H":2.2,"d":0.48,"room":6,"off":0.1}]},{"id":2,"who":"아내","title":"TV 앞 남편 소매 끌고 가기","steps":"부름 → 안 들림 → 소매 당김 → 남편 뒤돌아보며 감","sec":"8~14","change":"없음","score":10,"clip":"comeCloser","style":"sleeve","items":[],"mode":"P","tag":"소매","limit":"옆 사람이 있으면 팔을 뻗고 돌아봄. 소매를 당긴 뒤 함께 걷는 동선은 없음","places":[{"i":132,"x":275.85,"z":1.86,"r":0,"c":-1,"h":0,"id":151,"label":"벽 TV 칸 2.0×0.15 — 큰 TV","k":"tv","H":2.2,"d":0.48,"room":6,"off":0.1},{"i":131,"x":276.85,"z":1.86,"r":0,"c":-1,"h":0,"id":151,"label":"벽 TV 칸 2.0×0.15 — 큰 TV","k":"tv","H":2.2,"d":0.48,"room":6,"off":0.1}]},{"id":3,"who":"남편","title":"이미 게임기 앞, 아내 혼자 상담","steps":"아내 앉음 → 옆자리 빔 → 뒤 봄 → 남편 게임 중","sec":"60~180","change":"빈 의자","score":10,"clip":"typeKeys","style":"game","items":["gamepad"],"mode":"P","tag":"게임","limit":"실제 게임 자리에 앉은 손님의 플레이만 구현. 아내 시점으로 상담실을 잇는 사건은 없음","places":[{"i":-68,"x":275.75,"z":-1.738,"r":0,"c":22,"h":0.45,"id":175,"label":"의자 0.44","k":"chair","H":0.85,"d":0,"off":0},{"i":-69,"x":277.25,"z":-1.738,"r":0,"c":23,"h":0.45,"id":177,"label":"의자 0.44","k":"chair","H":0.85,"d":0,"off":0}]},{"id":4,"who":"어르신","title":"로봇청소기 길 비켜 주며 인사","steps":"옴 → 화분 뒤로 비킴 → 손짓 \"먼저 가\" → 웃음","sec":"6~9","change":"없음","score":10,"clip":"makeRoom","style":"greet","items":["robotVacuum"],"mode":"","tag":"양보","limit":"손 앞에서 청소기가 방향을 바꾸고 비켜 주는 상체 반응. 화분 뒤까지 경로 변경은 없음","places":[{"i":37,"x":329.65,"z":-40.68,"r":3.14159,"c":-1,"h":0,"id":63,"label":"벽 진열장 0.9×0.4 — 로봇청소기","k":"gond","H":2.1,"d":0.45,"room":3,"off":0.09}]},{"id":5,"who":"겁 많은 손님","title":"중정 다리 가운데로만 걷기","steps":"한 발 디딤 → 난간에서 멀리 → 일행 손 꼭 → 끝에서 숨 내쉼","sec":"20~35","change":"없음","score":10,"clip":"checkTime","style":"afraid","items":[],"mode":"P","tag":"조심","limit":"다리 중앙에서 몸을 움츠리고 일행을 찾음. 손 잡고 끝까지 걷기는 일행 엔진 영역","places":[{"i":171,"x":297.808,"z":-8,"r":-1.5708,"c":-1,"h":0,"id":291,"label":"벤치 2인 1.2×0.45 — 전망 벤치(등받이 없음)","k":"bench2","H":0.45,"d":0,"room":8,"off":2.5},{"i":172,"x":300.03,"z":-8,"r":-1.5708,"c":-1,"h":0,"id":293,"label":"짧은 돌벽 1.3×0.24(높이 2.35, 바닥판 밑 급수관 + 보온)","k":"part","H":2.35,"d":0,"room":8,"off":2.58}]},{"id":6,"who":"손님","title":"중정 다리 전망 벤치에서 아래 보기","steps":"걷다 멈춤 → 난간 → 아래층 트리 봄 → 앉음","sec":"60~240","change":"없음","score":9,"clip":"viewArt","style":"vista","items":[],"mode":"","tag":"전망","limit":"전망 벤치에 앉아 내려다보는 구간만 적용","places":[{"i":-43,"x":298.75,"z":-10.705,"r":3.14159,"c":84,"h":0.45,"id":291,"label":"벤치 2인 1.2×0.45 — 전망 벤치(등받이 없음)","k":"bench2","H":0.45,"d":0,"off":0}]},{"id":7,"who":"친구들","title":"다리 위에서 마주 오는 친구와 손 흔들기","steps":"건너편 봄 → 팔 흔듦 → 가운데서 만남 → 포옹","sec":"10~18","change":"없음","score":9,"clip":"wave","style":"wave","items":[],"mode":"P","tag":"인사","limit":"마주 보는 방향의 손 인사. 다가가서 안기는 경로는 미구현","places":[{"i":173,"x":302.252,"z":-8,"r":-1.5708,"c":-1,"h":0,"id":292,"label":"벤치 2인 1.2×0.45 — 전망 벤치(등받이 없음)","k":"bench2","H":0.45,"d":0,"room":8,"off":2.5},{"i":174,"x":304.474,"z":-8,"r":-1.5708,"c":-1,"h":0,"id":292,"label":"벤치 2인 1.2×0.45 — 전망 벤치(등받이 없음)","k":"bench2","H":0.45,"d":1.55,"room":8,"off":2.94}]},{"id":8,"who":"부모","title":"아이가 사라져 찾는 방송","steps":"두리번 → 직원에게 → 무전 → TV 앞에 앉아 있던 아이","sec":"60~180","change":"없음","score":9,"clip":"guide","style":"lost","items":["microphone"],"mode":"EP","tag":"안내","limit":"안내판 앞 무전과 두리번거리기. TV 앞 어린이 탐색 및 방송 없음","places":[{"i":189,"x":288.78,"z":-58.625,"r":1.5708,"c":-1,"h":0,"id":275,"label":"층 안내판 \"9F 가전·테크\"","k":"sign","H":1.6,"d":0.48,"room":9,"off":0.1},{"i":190,"x":288.78,"z":-57.875,"r":1.5708,"c":-1,"h":0,"id":275,"label":"층 안내판 \"9F 가전·테크\"","k":"sign","H":1.6,"d":0.48,"room":9,"off":0.1}]},{"id":9,"who":"가족","title":"소파에 앉아 TV 보며 우리 집처럼 있기","steps":"앉음 → 기댐 → 아이 누움 → 직원 웃으며 옴","sec":"60~240","change":"방석 눌림","score":8,"clip":"dozeOff","style":"couch","items":[],"mode":"P","tag":"가족","limit":"소파에 기대는 장면. 어린이가 옆으로 누워 직원과 대화하는 구간 없음","places":[{"i":-5,"x":271.375,"z":-1.645,"r":0,"c":42,"h":0.45,"id":170,"label":"3인 소파 2.2×0.95 — 앉아 보는 소파","k":"sofa3","H":0.8,"d":0,"off":0},{"i":-7,"x":272.475,"z":-1.645,"r":0,"c":44,"h":0.45,"id":170,"label":"3인 소파 2.2×0.95 — 앉아 보는 소파","k":"sofa3","H":0.8,"d":0,"off":0},{"i":-8,"x":273.025,"z":-1.645,"r":0,"c":45,"h":0.45,"id":170,"label":"3인 소파 2.2×0.95 — 앉아 보는 소파","k":"sofa3","H":0.8,"d":0,"off":0}]},{"id":10,"who":"기다리는 아이","title":"게임 자리 뒤에서 발 동동","steps":"줄 섬 → 발 동동 → 시계 봄 → 자리 나자 쏙","sec":"60~180","change":"줄 줄어듦","score":8,"clip":"peekLine","style":"wait","items":[],"mode":"","tag":"대기","limit":"게임 자리에서 체중을 옮기고 손목을 확인하며 실제 줄 교대는 미구현","places":[{"i":10193,"x":275.24,"z":0.25,"r":1.5708,"c":-1,"h":0,"id":178,"label":"TV + 낮은 장 1.6×0.4 — 게임 화면","k":"tvst","H":1.3,"d":0.46,"room":6,"new":true}]},{"id":11,"who":"연인","title":"체험 폰으로 셀카 찍어 남겨 두기","steps":"붙음 → 찰칵 → 확인 → 잠금 화면으로 바꿔 둠","sec":"10~18","change":"화면에 얼굴 남음","score":8,"clip":"camera","style":"selfie","items":["$phone"],"mode":"P","tag":"셀카","limit":"화면에 두 얼굴 그림을 남김. 일행의 실제 얼굴을 저장하지 않음","places":[{"i":96,"x":272.2,"z":-4.79,"r":0,"c":-1,"h":0,"id":179,"label":"체험대 2.4×0.8 — 휴대폰·노트북 체험","k":"demo","H":0.9,"d":0.45,"room":6,"off":0.09},{"i":97,"x":271,"z":-4.79,"r":0,"c":-1,"h":0,"id":179,"label":"체험대 2.4×0.8 — 휴대폰·노트북 체험","k":"demo","H":0.9,"d":0.45,"room":6,"off":0.09}]},{"id":12,"who":"할아버지와 손주","title":"손주가 새 폰 쓰는 법 알려 주기","steps":"어깨 맞댐 → 화면 가리킴 → 할아버지 천천히 누름 → 하이파이브","sec":"120~300","change":"없음","score":8,"clip":"guide","style":"teach","items":["$phone"],"mode":"P","tag":"설명","limit":"휴대폰을 내밀고 화면을 가리키며 세대 지정과 하이파이브는 없음","places":[{"i":115,"x":329,"z":-4.79,"r":0,"c":-1,"h":0,"id":227,"label":"체험대 2.4×0.8 — 휴대폰·노트북 체험","k":"demo","H":0.9,"d":0.45,"room":7,"off":0.09},{"i":116,"x":327.8,"z":-4.79,"r":0,"c":-1,"h":0,"id":227,"label":"체험대 2.4×0.8 — 휴대폰·노트북 체험","k":"demo","H":0.9,"d":0.45,"room":7,"off":0.09}]},{"id":13,"who":"신혼부부","title":"상담 탁자에서 가전 한꺼번에 사기","steps":"앉음 → 목록 길어짐 → 값 보고 물 마심 → 악수","sec":"900~2400","change":"종이 두꺼워짐","score":7,"clip":"directory","style":"list","items":["printSheet","steelCup"],"mode":"P","tag":"견적","limit":"견적서를 펴고 컵을 들며 주문 전산·악수 동작은 없음","places":[{"i":-62,"x":267.233,"z":0.338,"r":3.14159,"c":16,"h":0.45,"id":163,"label":"의자 0.44","k":"chair","H":0.85,"d":0,"off":0},{"i":-65,"x":267.233,"z":-1.138,"r":0,"c":19,"h":0.45,"id":166,"label":"의자 0.44","k":"chair","H":0.85,"d":0,"off":0}]},{"id":14,"who":"다음 손님","title":"체험 폰 열어 보고 낯선 얼굴에 깜짝","steps":"집음 → 화면 봄 → 움찔 → 웃음","sec":"5~8","change":"없음","score":7,"clip":"doubleTake","style":"surprise","items":["$phone"],"mode":"","tag":"놀람","limit":"체험폰에 미리 남긴 두 얼굴 그림을 보고 놀람. 11번 손님과 같은 기기의 시간 연속성은 없음","places":[{"i":10191,"x":307.12,"z":-50.4,"r":1.5708,"c":-1,"h":0,"id":19,"label":"벽 쪽 체험대 2.4×0.6 — 휴대폰 체험","k":"dbar","H":0.9,"d":0.46,"room":1,"new":true}]},{"id":15,"who":"손님","title":"높은 의자에 앉아 부엌 시범 과자 먹기","steps":"앉음 → 접시 받음 → 한입 → 엄지","sec":"30~60","change":"과자 하나씩 줄어듦","score":7,"clip":"highStool","style":"snack","items":["plate","$biscuit"],"mode":"","tag":"시식","limit":"높은 좌판에서 과자를 드는 구간. 직원 인계·실제 섭취·엄지 표현 생략","places":[{"i":-2,"x":328.1,"z":0.358,"r":3.14159,"c":31,"h":0.65,"id":220,"label":"높은 의자 0.36","k":"stool","H":0.65,"d":0,"off":0}]},{"id":16,"who":"부부","title":"냉장고 문 색 견본 대 보기","steps":"견본 집음 → 냉장고에 댐 → 멀리서 봄 → 바꿈","sec":"20~40","change":"견본 자리 바뀜","score":6,"clip":"rackCheck","style":"color","items":["$swatch"],"mode":"","tag":"견본","limit":"견본을 나란히 대조하고 돌려놓음. 2인 비교는 빠짐","places":[{"i":55,"x":266.35,"z":-21.94,"r":0,"c":-1,"h":0,"id":93,"label":"양면 낮은 섬 1.2×0.6 — 문 색 견본","k":"isle","H":1.2,"d":0.45,"room":4,"off":0.09}]},{"id":17,"who":"손님","title":"휴대폰 두 개 겹쳐 두께 견주기","steps":"둘 다 집음 → 옆으로 봄 → 접었다 폄 → 놓음","sec":"15~30","change":"거치대에서 빠졌다 돌아옴","score":6,"clip":"rackCheck","style":"compare","items":["$phone"],"mode":"","tag":"두께","limit":"두 휴대폰을 겹쳐 두께를 견주며 접이식 경첩은 미구현","places":[{"i":6,"x":309.78,"z":-49.65,"r":1.5708,"c":-1,"h":0,"id":13,"label":"벽 진열장 0.9×0.4 — 휴대폰","k":"gond","H":2.1,"d":0.45,"room":1,"off":0.09}]},{"id":18,"who":"10대 친구들","title":"게임 체험 자리에서 한 판","steps":"한 명 앉음 → 둘 뒤에 붙음 → 두 팔 번쩍 → 자리 바꿈","sec":"180~600","change":"화면 바뀜","score":5,"clip":"typeKeys","style":"contest","items":["gamepad"],"mode":"P","tag":"대전","limit":"두 사람이 게임대에서 조작. 차례 바꾸기와 세 번째 친구는 미구현","places":[{"i":135,"x":276.1,"z":0.91,"r":3.14159,"c":-1,"h":0,"id":178,"label":"TV + 낮은 장 1.6×0.4 — 게임 화면","k":"tvst","H":1.3,"d":0.48,"room":6,"off":0.1},{"i":136,"x":276.9,"z":0.91,"r":3.14159,"c":-1,"h":0,"id":178,"label":"TV + 낮은 장 1.6×0.4 — 게임 화면","k":"tvst","H":1.3,"d":0.48,"room":6,"off":0.1}]},{"id":19,"who":"아버지와 아들","title":"둘이 게임하다 아버지가 더 신남","steps":"아들 알려 줌 → 아버지 몸이 기움 → 짐 → \"한 판 더\"","sec":"180~400","change":"없음","score":5,"clip":"typeKeys","style":"father","items":["gamepad"],"mode":"P","tag":"기울기","limit":"체험 탁자에서 몸을 기울여 플레이. 가족 관계·승패는 미구현","places":[{"i":-60,"x":329.95,"z":-17.758,"r":0,"c":14,"h":0.45,"id":140,"label":"의자 0.44","k":"chair","H":0.85,"d":0,"off":0},{"i":-61,"x":329.25,"z":-17.758,"r":0,"c":15,"h":0.45,"id":141,"label":"의자 0.44","k":"chair","H":0.85,"d":0,"off":0}]},{"id":20,"who":"로봇청소기","title":"바닥을 돌다 손님 발 앞에서 멈추기","steps":"직진 → 발에 톡 → 돌아감 → 충전대로","sec":"60~180","change":"청소기가 바닥을 돌아다님","score":5,"clip":"makeRoom","style":"stop","items":["robotVacuum"],"mode":"","tag":"정지","limit":"발 앞에서 거리를 유지하고 충전 위치로 돌아감","places":[{"i":38,"x":328.75,"z":-40.68,"r":3.14159,"c":-1,"h":0,"id":64,"label":"벽 진열장 0.9×0.4 — 로봇청소기","k":"gond","H":2.1,"d":0.45,"room":3,"off":0.09}]},{"id":21,"who":"아이","title":"로봇청소기 쪼그려 따라가기","steps":"발견 → 쪼그림 → 뒤뚱뒤뚱 따라감 → 앞 막음 → 청소기 돌아섬","sec":"20~40","change":"없음","score":5,"clip":"lowShelf","style":"chase","items":["robotVacuum"],"mode":"","tag":"추적","limit":"몸을 낮추고 청소기를 따라 고개를 돌림. 어린이 지정과 뒤따르는 발걸음은 없음","places":[{"i":153,"x":330.55,"z":-40.66,"r":3.14159,"c":-1,"h":0,"id":62,"label":"벽 진열장 0.9×0.4 — 로봇청소기","k":"gond","H":2.1,"d":0.48,"room":3,"off":0.1}]},{"id":22,"who":"손님","title":"\"불 켜 줘\" 말하고 조명 켜지기","steps":"서서 말함 → 1초 → 거실 불 확 → 놀람 → 또 \"꺼 줘\"","sec":"10~20","change":"체험대 조명 켜졌다 꺼짐","score":5,"clip":"doubleTake","style":"lamp","items":["$lamp"],"mode":"","tag":"점등","limit":"켜기·끄기와 놀라는 반응. 음성인식과 매장 전체 조명 회로는 없음","places":[{"i":10187,"x":291.36,"z":-50.4,"r":1.5708,"c":-1,"h":0,"id":6,"label":"벽 쪽 체험대 2.4×0.6 — 거실 켜고 끄기","k":"dbar","H":0.9,"d":0.46,"room":0,"new":true}]},{"id":23,"who":"아이","title":"불 켜 줘·꺼 줘 열 번 반복","steps":"켜짐 → 꺼짐 → 켜짐 → 직원 어색한 웃음 → 부모가 데려감","sec":"20~40","change":"불 깜빡깜빡","score":5,"clip":"kiosk","style":"repeat","items":["$lamp"],"mode":"","tag":"반복","limit":"열 번의 조명 변화. 어린이·보호자 교대와 직원 반응은 미구현","places":[{"i":4,"x":290.22,"z":-53.25,"r":-1.5708,"c":-1,"h":0,"id":4,"label":"벽 진열장 0.9×0.4 — 조명","k":"gond","H":2.1,"d":0.45,"room":0,"off":0.09}]},{"id":24,"who":"상담 직원","title":"태블릿 들고 크기·값 설명","steps":"인사 → 화면 보여 줌 → 제품 가리킴 → 손님 끄덕","sec":"120~300","change":"없음","score":5,"clip":"guide","style":"tablet","items":["$tablet"],"mode":"EP","tag":"설명","limit":"화면을 내보이며 제품 방향을 가리킴. 실제 상품 가격 자료는 없음","places":[{"i":20179,"x":267.22,"z":-4.2,"r":1.5708,"c":-1,"h":0,"id":161,"label":"계산대 2.0×0.7 — 계산·접수(입구에서 보임)","k":"count","H":0.95,"d":0.98,"room":6,"off":0.21,"new":true},{"i":20180,"x":267.22,"z":-3.2,"r":1.5708,"c":-1,"h":0,"id":161,"label":"계산대 2.0×0.7 — 계산·접수(입구에서 보임)","k":"count","H":0.95,"d":0.98,"room":6,"off":0.21,"new":true}]},{"id":25,"who":"손님","title":"높은 의자에 앉아 요금 상담","steps":"앉음 → 직원이 계산기 → 숫자 봄 → 한숨 → 서명","sec":"600~1500","change":"서류","score":5,"clip":"typeKeys","style":"fees","items":["$calc","printSheet"],"mode":"P","tag":"요금","limit":"높은 좌석에서 계산기를 누르고 금액을 봄. 서명과 계약은 미구현","places":[{"i":-51,"x":308.478,"z":-53.35,"r":-1.5708,"c":4,"h":0.65,"id":25,"label":"높은 의자 0.36","k":"stool","H":0.65,"d":0,"off":0},{"i":-52,"x":308.478,"z":-54.12,"r":-1.5708,"c":5,"h":0.65,"id":26,"label":"높은 의자 0.36","k":"stool","H":0.65,"d":0,"off":0}]},{"id":26,"who":"손님","title":"노트북 두드리고 화면 접었다 펴기","steps":"열어 봄 → 타자 → 무게 듦 → 놓음","sec":"20~40","change":"화면 각도 바뀜","score":5,"clip":"typeKeys","style":"laptop","items":["laptop"],"mode":"","tag":"타자","limit":"키보드 타자와 화면 각도 조절. 무게를 재는 단계는 생략","places":[{"i":78,"x":333.26,"z":-19.4,"r":1.5708,"c":-1,"h":0,"id":126,"label":"양면 낮은 섬 1.2×0.6 — 노트북 체험","k":"isle","H":1.2,"d":0.45,"room":5,"off":0.09}]},{"id":27,"who":"직원","title":"체험 제품 지문 닦고 줄 맞추기","steps":"천으로 닦음 → 각 맞춤 → 충전 확인 → 다음","sec":"15~25","change":"비뚤던 제품이 반듯","score":5,"clip":"wipeTable","style":"wipe","items":["dishcloth"],"mode":"E","tag":"닦기","limit":"화면을 닦는 구간만 적용. 재배열·충전 확인은 없음","places":[{"i":79,"x":333.26,"z":-20.6,"r":1.5708,"c":-1,"h":0,"id":127,"label":"양면 낮은 섬 1.2×0.6 — 노트북 체험","k":"isle","H":1.2,"d":0.45,"room":5,"off":0.09}]},{"id":28,"who":"손님","title":"선물 받은 이어폰 바꾸러 오기","steps":"영수증 꺼냄 → 상자 줌 → 직원 확인 → 다른 색으로","sec":"120~240","change":"작은 상자 바뀜","score":5,"clip":"giveBag","style":"exchange","items":["giftBox","receipt"],"mode":"P","tag":"교환","limit":"용지와 상자를 내미는 구간. 직원 교환과 다른 색 재고 이동은 없음","places":[{"i":20181,"x":332.78,"z":-3.2,"r":-1.5708,"c":-1,"h":0,"id":207,"label":"계산대 2.0×0.7 — 계산·접수(입구에서 보임)","k":"count","H":0.95,"d":0.98,"room":7,"off":0.21,"new":true},{"i":20182,"x":332.78,"z":-4.2,"r":-1.5708,"c":-1,"h":0,"id":207,"label":"계산대 2.0×0.7 — 계산·접수(입구에서 보임)","k":"count","H":0.95,"d":0.98,"room":7,"off":0.21,"new":true}]},{"id":29,"who":"손님","title":"청소기 밀어 보기","steps":"손잡이 잡음 → 앞뒤 서너 번 → 꺾어 봄 → 거치대에 걸기","sec":"15~25","change":"청소기 자리 바뀜, 콩가루 사라짐","score":4.5,"clip":"vacuum","style":"vacuum","items":["stickVacuum"],"mode":"","tag":"밀기","limit":"청소기를 밀고 당긴 뒤 대기 위치로 복귀. 기존 진열대와 체험 손잡이는 별도","places":[{"i":161,"x":329.04,"z":-37.7,"r":1.5708,"c":-1,"h":0,"id":69,"label":"평대 1.2×0.8 — 청소기 밀어 보기","k":"flat2","H":0.8,"d":0.48,"room":3,"off":0.1}]},{"id":30,"who":"HUMMIO 직원","title":"바닥에 콩가루 뿌리고 청소 시범","steps":"뿌림 → 손님 모음 → 한 번에 쓱 → 깨끗 → 손뼉","sec":"40~70","change":"바닥 가루가 한 줄로 사라짐","score":4.5,"clip":"vacuum","style":"crumbs","items":["stickVacuum"],"mode":"E","tag":"시범","limit":"청소기에 가루가 모이는 시연. 손님을 모으고 손뼉 치는 구간은 없음","places":[{"i":10195,"x":329.9,"z":-36.64,"r":3.14159,"c":-1,"h":0,"id":69,"label":"평대 1.2×0.8 — 청소기 밀어 보기","k":"flat2","H":0.8,"d":0.46,"room":3,"new":true}]},{"id":31,"who":"손님","title":"헤드폰 쓰고 혼자 리듬 타기","steps":"씀 → 고개 까딱 → 손가락 튕김 → 큰 소리로 말함 → 옆 사람 봄","sec":"30~60","change":"헤드셋이 머리로","score":4.5,"clip":"headphones","style":"music","items":["headphones"],"mode":"","tag":"청음","limit":"헤드폰 착용과 고개 리듬. 손가락 튕김과 대사는 생략","places":[{"i":71,"x":335.08,"z":-25.47,"r":1.5708,"c":-1,"h":0,"id":118,"label":"벽 진열장 0.9×0.4 — 헤드셋","k":"gond","H":2.1,"d":0.45,"room":5,"off":0.09}]},{"id":32,"who":"손님","title":"드라이어 켜서 머리카락 날리기","steps":"집음 → 켬 → 머리 확 날림 → 거울 봄 → 끔","sec":"8~14","change":"머리카락 흔들림","score":4,"clip":"tryOn","style":"dryer","items":["$dryer"],"mode":"","tag":"드라이","limit":"머리 근처로 드라이어를 옮김. 머리카락과 거울은 고정","places":[{"i":31,"x":331.08,"z":-35.65,"r":1.5708,"c":-1,"h":0,"id":56,"label":"벽 진열장 0.9×0.4 — 드라이어","k":"gond","H":2.1,"d":0.45,"room":3,"off":0.09}]},{"id":33,"who":"손님","title":"큰 카메라로 다리 쪽 당겨 찍기","steps":"들어 눈에 댐 → 렌즈 돌림 → 직원 찍음 → 화면 같이 봄","sec":"20~40","change":"카메라가 거치대→손","score":4,"clip":"photoFinder","style":"finder","items":["camera"],"mode":"","tag":"사진","limit":"카메라를 들어 구도를 잡고 내림. 대상 사진 저장과 직원 검토는 없음","places":[{"i":9,"x":309.78,"z":-52.35,"r":1.5708,"c":-1,"h":0,"id":16,"label":"벽 진열장 0.9×0.4 — 카메라","k":"gond","H":2.1,"d":0.45,"room":1,"off":0.09}]},{"id":34,"who":"손님","title":"초인종 화면에 얼굴 들이밀기","steps":"딩동 → 화면에 자기 얼굴 → 웃긴 표정 → 친구 부름","sec":"8~12","change":"작은 화면 켜짐","score":4,"clip":"kiosk","style":"bell","items":["$bell"],"mode":"","tag":"초인종","limit":"화면에 얼굴 그림이 나타남. 실시간 반사와 친구 호출은 없음","places":[{"i":3,"x":290.22,"z":-52.35,"r":-1.5708,"c":-1,"h":0,"id":3,"label":"벽 진열장 0.9×0.4 — 문 열쇠","k":"gond","H":2.1,"d":0.45,"room":0,"off":0.09}]},{"id":35,"who":"LG 부엌 직원","title":"인덕션에 물 끓여 보여 주기","steps":"냄비 올림 → 누름 → 김 → 손을 옆에 대 봄 → 안 뜨거움","sec":"60~120","change":"냄비에서 김","score":4,"clip":"cook","style":"steam","items":["pot"],"mode":"E","tag":"증기","limit":"냄비와 김, 손을 대보는 자세. 실제 가열과 음성 안내는 없음","places":[{"i":21,"x":271.85,"z":-35.24,"r":0,"c":-1,"h":0,"id":46,"label":"체험대 2.4×0.8 — 부엌 섬(인덕션)","k":"demo","H":0.9,"d":0.45,"room":2,"off":0.09}]},{"id":36,"who":"직원","title":"\"10분씩만 부탁드려요\" 모래시계 놓기","steps":"다가감 → 웃음 → 시계 놓음 → 아이 시무룩","sec":"10~15","change":"모래시계 놓임","score":3.5,"clip":"guide","style":"sand","items":["$sand"],"mode":"E","tag":"시간","limit":"모래시계를 뒤집어 놓는 구간. 아이 표정과 10분 흐름은 없음","places":[{"i":10194,"x":277.76,"z":0.25,"r":4.71239,"c":-1,"h":0,"id":178,"label":"TV + 낮은 장 1.6×0.4 — 게임 화면","k":"tvst","H":1.3,"d":0.46,"room":6,"new":true}]},{"id":38,"who":"손님","title":"산 TV 직접 들고 가려다 포기","steps":"상자 한쪽 듦 → 안 들림 → 다시 → 배송으로 바꿈","sec":"20~35","change":"상자 5cm 들렸다 내려감","score":3.33,"clip":"carryBox","style":"heavy","items":["largeCarton"],"mode":"","tag":"상자","limit":"상자 한쪽을 들어 보다 되놓음. 배송 접수 전환 없음","places":[{"i":133,"x":271.8,"z":0.91,"r":3.14159,"c":-1,"h":0,"id":172,"label":"TV + 낮은 장 1.6×0.4 — TV·스피커","k":"tvst","H":1.3,"d":0.48,"room":6,"off":0.1}]},{"id":39,"who":"아이","title":"김치냉장고에 머리 넣고 \"아~\" 소리치기","steps":"뚜껑 엶 → 머리 넣음 → 소리 → 부모가 꺼냄","sec":"6~10","change":"뚜껑 여닫힘","score":3,"clip":"lowShelf","style":"kimchi","items":[],"mode":"","tag":"살피기","limit":"냉장고 앞에서 숙여 보는 자세. 뚜껑은 문 담당이며 부모가 안아 올리기는 미구현","places":[{"i":48,"x":265.27,"z":-22.31,"r":-1.5708,"c":-1,"h":0,"id":82,"label":"큰 가전 칸 0.92×0.75 — 김치냉장고","k":"fridge","H":1.85,"d":0.45,"room":4,"off":0.09}]},{"id":40,"who":"아이","title":"그림 판에 낙서하면 큰 화면에 나오기","steps":"펜 잡음 → 쓱 → 화면에 괴물 → 부모 웃음","sec":"60~120","change":"화면 그림 늘어남","score":3,"clip":"sketchSeated","style":"sketch","items":["pencil","$panel"],"mode":"","tag":"그리기","limit":"작은 판에서 그린 선이 큰 판에도 나타남. 부모 반응과 어린이 지정은 없음","places":[{"i":77,"x":332.92,"z":-26,"r":-1.5708,"c":-1,"h":0,"id":124,"label":"벽 진열장 0.9×0.4 — 그림 판","k":"gond","H":2.1,"d":0.45,"room":5,"off":0.09}]},{"id":42,"who":"배송 직원","title":"냉장고 상자 손수레로 옮기기","steps":"상자 기울임 → 끈 조임 → 밈 → 승강기 앞 비켜 달라 손짓","sec":"60~120","change":"상자가 창고→승강기","score":2.67,"clip":"pushCart","style":"trolley","items":["platformCart","largeCarton"],"mode":"E","tag":"운반","limit":"상자를 실은 손수레를 짧게 미는 구간. 승강기까지 운행과 적재 고정은 없음","places":[{"i":60,"x":271.42,"z":-24.25,"r":-1.5708,"c":-1,"h":0,"id":106,"label":"벽 진열장 0.9×0.4 — 포장·쇼핑백(직원)","k":"gond","H":2.1,"d":0.45,"room":4,"off":0.09}]},{"id":43,"who":"손님","title":"의류 관리기에 자기 외투 넣어 보기","steps":"외투 벗음 → 직원이 걸어 줌 → 문 닫음 → 흔들리는 것 봄","sec":"120~300","change":"외투가 안에서 흔들림","score":2.25,"clip":"showClothes","style":"coat","items":["knit"],"mode":"","tag":"외투","limit":"외투를 대 보는 구간. 기기 문과 옷을 걸어 돌리는 단계는 미구현","places":[{"i":10197,"x":266.66,"z":-25.5,"r":1.5708,"c":-1,"h":0,"id":90,"label":"세탁·건조 탑 0.7×0.8 — 의류 관리","k":"wash","H":1.9,"d":0.46,"room":4,"new":true}]},{"id":44,"who":"손님","title":"세탁기 문 열고 빙글 손 돌려 보기","steps":"문 엶 → 통 돌림 → 소리 들음 → 닫음","sec":"8~14","change":"통이 돎","score":2,"clip":"rackCheck","style":"drum","items":[],"mode":"","tag":"세탁기","limit":"세탁기 앞에서 둥글게 손을 돌림. 문과 통이 고정되어 실제 회전 및 소리는 없음","places":[{"i":23,"x":271.09,"z":-37.7,"r":-1.5708,"c":-1,"h":0,"id":47,"label":"양면 낮은 섬 1.2×0.6 — 세탁기 여닫기","k":"isle","H":1.2,"d":0.45,"room":2,"off":0.09}]}],"omitted":[{"id":37,"who":"손님","title":"냉장고 문 다 열어 놓고 가기","steps":"왼쪽·오른쪽·아래 다 엶 → 그냥 감 → 직원이 하나씩 닫음","why":"문 담당. 냉장고 문들과 닫고 가는 직원의 순번 연동 필요"},{"id":41,"who":"손님","title":"냉장고 문 활짝 열어 보기","steps":"손잡이 당김 → 안 불 켜짐 → 칸 만짐 → 살살 닫음","why":"문 담당. 냉장고 문과 내장 조명이 함께 움직여야 함"}],"model":{"gamepad":{"v":[53,"/vyRAIYBFzQ4AgORAIYBFzQ4AgMXAoYBFzQ4/vwXAoYBFzQ4AgORAIYBFzQ5AgORAHr+FzQ5AgMXAnr+FzQ5AgMXAoYBFzQ5AgORAHr+FC4x/vyRAHr+FC4x/vwXAnr+FC4xAgMXAnr+FC4x/vyRAHr+FC0x/vyRAIYBFC0x/vwXAoYBFC0x/vwXAnr+FC0x/vwXAoYB+vr6AgMXAoYB+vr6AgMXAnr++vr6/vwXAnr++vr6/vyRAHr+EiksAgORAHr+EiksAgORAIYBEiks/vyRAIYBEiks9v2EAIIAGygsOf0NAZ4AGygrcfyVALD9GygrLv0MAJT9Gygsdv3qAWoAHSwwrvxyAXz9HSwwWf7qAS4AHy8zkf1yAUD9Hy8zqP4NATwAHSww4P2VAE79HSwwcfyVALD9GygsrvxyAXz9Gygskf1yAUD9Gygs4P2VAE79GygsCgKEAIIAGigrWAENATwAGicqIAKVAE79Gicq0gIMAJT9GigrpwHqAS4AHSwwbwJyAUD9HSwwigLqAWoAHy80UgNyAXz9Hy80xwINAZ4AHi0xjwOVALD9Hi0x0gIMAJT9HCotIAKVAE79HCotbwJyAUD9HCotUgNyAXz9HCotjwOVALD9HCotAAABAAIAAAACAAMABAAFAAYABAAGAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAGAAZABoAGAAaABsAGQAcAB0AGQAdABoAHAAeAB8AHAAfAB0AHgAgACEAHgAhAB8AIAAYABsAIAAbACEAGwAiACMAGwAjACQAGwAkACUAJgAnACgAJgAoACkAJwAqACsAJwArACgAKgAsAC0AKgAtACsALAAuAC8ALAAvAC0ALgAmACkALgApAC8AMAAxADIAMAAyADMAMAAzADQA"],"b":{"min":[-0.09113558318675137,0.0012348035076485755,-0.07041761058165517],"max":[0.09113558318675137,0.053500000000000006,0.039]},"g":[[-0.063,0.028,-0.027],[0.063,0.028,-0.027]],"source":28},"robotVacuum":{"v":[56,"JfsoAN8DGigr8vkoAJ7+GigrTv0oAGf6GigrsgIoAGf6GigrDgYoAJ7+Gigr2wQoAN8DGigrAAAoADYGGigrAAAoADYGHSww2wQoAN8DHi4yOQWeAioEHi4yAACeAq4GHSwwDgYoAJ7+Hi0xgwaeAoP+Hi0xsgIoAGf6HCou5gKeAvv5HCouTv0oAGf6GicrGv2eAvv5Gicr8vkoAJ7+GicrffmeAoP+GicrJfsoAN8DGyktx/qeAioEGyktAACeAq4G4unkOQWeAioE5u3pywQMA9MD5u3pAAAMAyIG4unkgwaeAoP+5Orm+wUMA6P+5Orm5gKeAvv53OLeqQIMA3n63OLeGv2eAvv51dvXV/0MA3n61dvXffmeAoP+1NrWBfoMA6P+1NrWx/qeAioE2uDcNfsMA9MD2uDcAAAMAyIG4OfjywQMA9MD4Ofj+wUMA6P+4OfjqQIMA3n64OfjV/0MA3n64OfjBfoMA6P+4OfjNfsMA9MD4OfjAAAHA+z/ZHiA5QEHA4z+Z3yE5QEpBIz+Z3yEAAApBOz/ZHiALAEHA1H8YXR7LAEpBFH8YXR71P4HA1H8WWtx1P4pBFH8WWtxG/4HA4z+W210G/4pBIz+W210AAApBOz/Z3yELAEpBFH8Z3yE1P4pBFH8Z3yEG/4pBIz+Z3yEAAABAAIAAAACAAMAAAADAAQAAAAEAAUAAAAFAAYABwAIAAkABwAJAAoACAALAAwACAAMAAkACwANAA4ACwAOAAwADQAPABAADQAQAA4ADwARABIADwASABAAEQATABQAEQAUABIAEwAHAAoAEwAKABQAFQAWABcAFQAXABgAFgAZABoAFgAaABcAGQAbABwAGQAcABoAGwAdAB4AGwAeABwAHQAfACAAHQAgAB4AHwAhACIAHwAiACAAIQAVABgAIQAYACIAIwAkACUAIwAlACYAIwAmACcAIwAnACgAIwAoACkAKgArACwAKgAsAC0AKwAuAC8AKwAvACwALgAwADEALgAxAC8AMAAyADMAMAAzADEAMgAqAC0AMgAtADMANAAsADUANAA1ADYANAA2ADcA"],"b":{"min":[-0.16671267298309186,0.004,-0.1540656764113137],"max":[0.16671267298309186,0.1065,0.171]},"g":[[-0.161,0.051,0],[0.161,0.051,0]],"source":28},"microphone":{"v":[60,"AAAAAHgAHSIqcgAAACUAHiMstQCMBTsAHiMsAACMBb4AHSIqRwAAAJ//HCEpcACMBWb/HCEpuf8AAJ//Gh4lkP+MBWb/Gh4ljv8AACUAGh8mS/+MBTsAGh8mjv8AACUAGigruf8AAJ//GigrRwAAAJ//GigrcgAAACUAGigrAAAAAHgAGigrAACMBb4A1JlJtQCMBTsA2p1LogDSBTUA2p1LAADSBaoA1JlJcACMBWb/zZRHZADSBXb/zZRHkP+MBWb/volCnP/SBXb/volCS/+MBTsAwo1DXv/SBTUAwo1DAADSBaoA5+fnogDSBTUA7e3tFAGQBloA7e3tAACQBiIB5+fnZADSBXb/39/fqgCQBhX/39/fnP/SBXb/z8/PVv+QBhX/z8/PXv/SBTUA1NTU7P6QBloA1NTUAACQBiIB9fX1FAGQBloA/f395AB2B0oA/f39AAB2B/AA9fX1qgCQBhX/7e3tjQB2Bz7/7e3tVv+QBhX/29vbc/92Bz7/29vb7P6QBloA4eHhHP92B0oA4eHhAAB2B/AA/Pz85AB2B0oA////QwDkBxYA////AADkB0YA/Pz8jQB2Bz7/+Pj4KQDkB8f/+Pj4c/92Bz7/7u7u1//kB8f/7u7uHP92B0oA8fHxvf/kBxYA8fHxAADkB0YAq7vBQwDkBxYAq7vBKQDkB8f/q7vB1//kB8f/q7vBvf/kBxYAq7vBAAABAAIAAAACAAMAAQAEAAUAAQAFAAIABAAGAAcABAAHAAUABgAIAAkABgAJAAcACAAAAAMACAADAAkACgALAAwACgAMAA0ACgANAA4ADwAQABEADwARABIAEAATABQAEAAUABEAEwAVABYAEwAWABQAFQAXABgAFQAYABYAFwAPABIAFwASABgAGQAaABsAGQAbABwAGgAdAB4AGgAeABsAHQAfACAAHQAgAB4AHwAhACIAHwAiACAAIQAZABwAIQAcACIAIwAkACUAIwAlACYAJAAnACgAJAAoACUAJwApACoAJwAqACgAKQArACwAKQAsACoAKwAjACYAKwAmACwALQAuAC8ALQAvADAALgAxADIALgAyAC8AMQAzADQAMQA0ADIAMwA1ADYAMwA2ADQANQAtADAANQAwADYANwA4ADkANwA5ADoANwA6ADsA"],"b":{"min":[-0.027580638972559458,0,-0.023461492836873477],"max":[0.027580638972559454,0.202,0.029]},"g":[[0,0.077,0],[0,0.077,0]],"source":28},"printSheet":{"v":[12,"5vsKAM0F+vr6GgQKAM0F+vr6GgQLAOYC+vr65vsLAOYC+vr6GgQWAAAA+vr65vsWAAAA+vr6GgRGABr9+vr65vtGABr9+vr65vtGABr9+/v7GgRGABr9+/v7GgTIADP6+/v75vvIADP6+/v7AAABAAIAAAACAAMAAwACAAQAAwAEAAUABQAEAAYABQAGAAcACAAJAAoACAAKAAsA"],"b":{"min":[-0.105,0.001,-0.1485],"max":[0.105,0.02,0.1485]},"g":[[-0.09,0.0011,0.061],[0.09,0.0011,0.061]],"source":29},"steelCup":{"v":[56,"AAACAEgBpLS6AAECAM0AqrrAOQFuA/kAqrrAAABuA5ABpLS6QAECALf/pra8hgFuA6f/pra8jgACANj+nKuxrgBuA5j+nKuxcv8CANj+k6CmUv9uA5j+k6CmwP4CALf/kp+lev5uA6f/kp+lAP8CAM0Amqiux/5uA/kAmqiuAABuA5AB4+rmOQFuA/kA4+rmLAGOA+8A4+rmAACOA4AB4+rmOQFuA/kA5evnhgFuA6f/5evndgGOA6v/5evnLAGOA+8A5evnhgFuA6f/3OLergBuA5j+3OLepwCOA6b+3OLedgGOA6v/3OLergBuA5j+z9XRUv9uA5j+z9XRWf+OA6b+z9XRpwCOA6b+z9XRUv9uA5j+yM7Kev5uA6f/yM7Kiv6OA6v/yM7KWf+OA6b+yM7Kev5uA6f/zdPPx/5uA/kAzdPP1P6OA+8AzdPPiv6OA6v/zdPPx/5uA/kA2d/bAABuA5AB2d/bAACOA4AB2d/b1P6OA+8A2d/bAAACAEgBq7vBAAECAM0Aq7vBQAECALf/q7vBjgACANj+q7vBcv8CANj+q7vBwP4CALf/q7vBAP8CAM0Aq7vBAAAPA2wBdKKkHQEPA+MAdKKkYwEPA6//dKKkngAPA7j+dKKkYv8PA7j+dKKknf4PA6//dKKk4/4PA+MAdKKkAAABAAIAAAACAAMAAQAEAAUAAQAFAAIABAAGAAcABAAHAAUABgAIAAkABgAJAAcACAAKAAsACAALAAkACgAMAA0ACgANAAsADAAAAAMADAADAA0ADgAPABAADgAQABEAEgATABQAEgAUABUAFgAXABgAFgAYABkAGgAbABwAGgAcAB0AHgAfACAAHgAgACEAIgAjACQAIgAkACUAJgAnACgAJgAoACkAKgArACwAKgAsAC0AKgAtAC4AKgAuAC8AKgAvADAAMQAyADMAMQAzADQAMQA0ADUAMQA1ADYAMQA2ADcA"],"b":{"min":[-0.03899711648727294,0.000182,-0.036038754716096764],"max":[0.03899711648727294,0.091,0.04]},"g":[[0,0.04368,0],[0,0.04368,0]],"source":27},"plate":{"v":[96,"1P4AAAcCubWx+f0AACwBubWxqP0AAAAAubWx+f0AANT+ubWx1P4AAPn9ubWxAAAAAKj9ubWxLAEAAPn9ubWxBwIAANT+ubWxWAIAAAAAubWxBwIAACwBubWxLAEAAAcCubWxAAAAAFgCubWxAAAAAFgCwLy3LAEAAAcCw7+6IQIiAbADw7+6AAAiAUIEwLy3BwIAACwBxMC7sAMiASECxMC7WAIAAAAAw7+6QgQiAQAAw7+6BwIAANT+v7y3sAMiAd/9v7y3LAEAAPn9u7ezIQIiAVD8u7ezAAAAAKj9t7OvAAAiAb77t7Ov1P4AAPn9tLCs3/0iAVD8tLCs+f0AANT+s6+rUPwiAd/9s6+rqP0AAAAAtLCsvvsiAQAAtLCs+f0AACwBt7SvUPwiASECt7Sv1P4AAAcCvLiz3/0iAbADvLizAAAiAUIExpBNIQIiAbADx5BNAwIsAXwDx5BNAAAsAQYExpBNsAMiASECx5BNfAMsAQMCx5BNQgQiAQAAx5BNBgQsAQAAx5BNsAMiAd/9xpBNfAMsAf39xpBNIQIiAVD8xY9MAwIsAYT8xY9MAAAiAb77xI5MAAAsAfr7xI5M3/0iAVD8w41L/f0sAYT8w41LUPwiAd/9w41LhPwsAf39w41LvvsiAQAAw45L+vssAQAAw45LUPwiASECxI5MhPwsAQMCxI5M3/0iAbADxY9M/f0sAXwDxY9MAAAsAQYE8+viAwIsAXwD8OjfcwGCAIIC8OjfAACCAOUC8+vifAMsAQMC7+feggKCAHMB7+feBgQsAQAA8Onf5QKCAAAA8OnffAMsAf398+ziggKCAI3+8+ziAwIsAYT8+PDmcwGCAH79+PDmAAAsAfr7/PTqAACCABv9/PTq/f0sAYT8//ftjf6CAH79//fthPwsAf39//jufv2CAI3+//ju+vssAQAA//ftG/2CAAAA//fthPwsAQMC+/Tqfv2CAHMB+/Tq/f0sAXwD9+/mjf6CAIIC9+/mAACCAOUC+vLocwGCAIIC+vLoggKCAHMB+vLo5QKCAAAA+vLoggKCAI3++vLocwGCAH79+vLoAACCABv9+vLojf6CAH79+vLofv2CAI3++vLoG/2CAAAA+vLofv2CAHMB+vLojf6CAIIC+vLoAAABAAIAAAACAAMAAAADAAQAAAAEAAUAAAAFAAYAAAAGAAcAAAAHAAgAAAAIAAkAAAAJAAoAAAAKAAsADAANAA4ADAAOAA8ADQAQABEADQARAA4AEAASABMAEAATABEAEgAUABUAEgAVABMAFAAWABcAFAAXABUAFgAYABkAFgAZABcAGAAaABsAGAAbABkAGgAcAB0AGgAdABsAHAAeAB8AHAAfAB0AHgAgACEAHgAhAB8AIAAiACMAIAAjACEAIgAMAA8AIgAPACMAJAAlACYAJAAmACcAJQAoACkAJQApACYAKAAqACsAKAArACkAKgAsAC0AKgAtACsALAAuAC8ALAAvAC0ALgAwADEALgAxAC8AMAAyADMAMAAzADEAMgA0ADUAMgA1ADMANAA2ADcANAA3ADUANgA4ADkANgA5ADcAOAA6ADsAOAA7ADkAOgAkACcAOgAnADsAPAA9AD4APAA+AD8APQBAAEEAPQBBAD4AQABCAEMAQABDAEEAQgBEAEUAQgBFAEMARABGAEcARABHAEUARgBIAEkARgBJAEcASABKAEsASABLAEkASgBMAE0ASgBNAEsATABOAE8ATABPAE0ATgBQAFEATgBRAE8AUABSAFMAUABTAFEAUgA8AD8AUgA/AFMAVABVAFYAVABWAFcAVABXAFgAVABYAFkAVABZAFoAVABaAFsAVABbAFwAVABcAF0AVABdAF4AVABeAF8A"],"b":{"min":[-0.109,0,-0.109],"max":[0.109,0.03,0.109]},"g":[[-0.08502,-0.027,-0.009],[0.08502,-0.027,-0.009]],"source":29},"laptop":{"v":[58,"xfkAAFEEZHiAOwYAAFEEZHiAOwaMAFEEZHiAxfmMAFEEZHiAOwYAAK/7ZHiAOwaMAK/7ZHiAOwYAAK/7V2lvxfkAAK/7V2lvxfmMAK/7V2lvOwaMAK/7V2lvxfkAAK/7V2hvxfkAAFEEV2hvxfmMAFEEV2hvxfmMAK/7V2hvxfmMAFEEZ3yEOwaMAFEEZ3yEOwaMAK/7Z3yExfmMAK/7Z3yExfkAAK/7Tl1kOwYAAK/7Tl1kOwYAAFEETl1kxfkAAFEETl1kb/qPACwB+vr6kQWPACwB+vr6kQWPAKT8+vr6b/qPAKT8+vr6xv2PAOgDq7vBOgKPAOgDq7vBOgKPAFQBq7vBxv2PAFQBq7vBxfl9CML4FzU5OwZ9CML4FzU5OwZcCG74FzU5xflcCG74FzU5OwZ9CML4FzQ5OwaeAM37FzQ5OwZ+AHn7FzQ5OwZcCG74FzQ5OwaeAM37FC0wxfmeAM37FC0wxfl+AHn7FC0wOwZ+AHn7FC0wxfmeAM37FC0xxfl9CML4FC0xxflcCG74FC0xxfl+AHn7FC0xxflcCG74FS8yOwZcCG74FS8yOwZ+AHn7FS8yxfl+AHn7FS8yxfmeAM37FS8zOwaeAM37FS8zOwZ9CML4FS8zxfl9CML4FS8zJPr8AKv7+Pj43AX8AKv7+Pj43AX7B/b4+Pj4JPr7B/b4+Pj4AAABAAIAAAACAAMAAQAEAAUAAQAFAAIABgAHAAgABgAIAAkACgALAAwACgAMAA0ADgAPABAADgAQABEAEgATABQAEgAUABUAFgAXABgAFgAYABkAGgAbABwAGgAcAB0AHgAfACAAHgAgACEAIgAjACQAIgAkACUAJgAnACgAJgAoACkAKgArACwAKgAsAC0ALgAvADAALgAwADEAMgAzADQAMgA0ADUANgA3ADgANgA4ADkA"],"b":{"min":[-0.1595,0,-0.19380838474340062],"max":[0.1595,0.21726440658872542,0.1105]},"g":[[-0.146,0.007,0.054],[0.146,0.007,0.054]],"source":28},"dishcloth":{"v":[122,"Gvq0AEwE9fX1EfzkANMD9fX1Y/x4AO4B9fX1Gvq0AEwE+vr6Y/x4AO4B+vr6bPqdAGcC+vr6zftdAAkA+vr6bPqdAGcC/f39zftdAAkA/f391vndAIIA/f39+PtkACT+/f391vndAIIA/Pz8+PtkACT+/Pz8AfrNAJ3+/Pz8avw5AD/8/Pz8AfrNAJ3++fn5avw5AD/8+fn5c/ptALj8+fn5EfzkANMD/f39Cf5mAEkD/f39W/5PAGQB/f39EfzkANMD+Pj4W/5PAGQB+Pj4Y/x4AO4B+Pj4Y/x4AO4B/Pz8W/5PAGQB/Pz8xf2BAH///Pz8xf2BAH//+Pj4zftdAAkA+Pj4zftdAAkA+/v7xf2BAH//+/v78P3uAJr9+/v7zftdAAkA9fX18P3uAJr99fX1+PtkACT+9fX1+PtkACT+8/Pz8P3uAJr98/PzYv7KALX78/Pzavw5AD/88/PzCf5mAEkD9vb2AADQAK8D9vb2UgDZAMoB9vb2Cf5mAEkD9fX1UgDZAMoB9fX1W/5PAGQB9fX1W/5PAGQB9vb2vP+6AOX/9vb2W/5PAGQB+fn5vP+6AOX/+fn5xf2BAH//+fn55//jAAD++fn55//jAAD++/v78P3uAJr9+fn5WQCEABv8+fn5WQCEABv8+/v7Yv7KALX7+/v7AADQAK8D+/v79wGcAEcE+/v7SQJ4AGIC+/v7AADQAK8D/f39SQJ4AGIC/f39UgDZAMoB/f39UgDZAMoB+/v7swFEAH0A+/v7UgDZAMoB/Pz8swFEAH0A/Pz8vP+6AOX//Pz8vP+6AOX//f39swFEAH0A/f393gHFAJj+/f39vP+6AOX/+/v73gHFAJj++/v7UALnALP8+/v75//jAAD+9vb2UALnALP89vb2WQCEABv89vb29wGcAEcE/v7+7wNRAPcD/v7+QQSrABIC/v7+9wGcAEcE9/f3QQSrABIC9/f3SQJ4AGIC9/f3SQJ4AGIC+fn5QQSrABIC+fn5qwPBAC0A+fn5SQJ4AGIC9vb2qwPBAC0A9vb2swFEAH0A9vb2swFEAH0A+fn51gNnAUj++fn5swFEAH0A9/f31gNnAUj+9/f33gHFAJj+9/f33gHFAJj+9PT01gNnAUj+9PT0SAR8AWP89PT03gHFAJj+9fX1SAR8AWP89fX1UALnALP89fX17wNRAPcD+Pj45gXBAFQD+Pj4OAb5AG8B+Pj47wNRAPcD+vr6OAb5AG8B+vr6QQSrABIC+vr6QQSrABIC9vb2OAb5AG8B9vb2ogW4AIr/9vb2QQSrABIC+/v7ogW4AIr/+/v7qwPBAC0A+/v7qwPBAC0A/f39ogW4AIr//f39zQUjAaX9/f39qwPBAC0A////zQUjAaX9////1gNnAUj+////1gNnAUj+/f39PwZjAcD7/f391gNnAUj++/v7PwZjAcD7+/v7SAR8AWP8+/v7AAABAAIAAwAEAAUABQAEAAYABwAIAAkACQAIAAoACwAMAA0ADQAMAA4ADwAQABEAEgATABQAFQAWABcAGAAZABoAFwAbABwAHQAeAB8AIAAhACIAIwAkACUAIwAlACYAJwAoACkAKgArACwALQApAC4ALwAwADEAMQAwADIAHgAzAB8ANAAyADUAHwA2ADcAOAA5ADoAOwA8AD0APgA6AD8AQABBAEIAQwBEAEUARgBHADMAMwBHAEgASQBKAEsATABNAE4ATwBQAFEAUgBTAFQAVQBWAFcAWABUAFkAWgBbAFwAXQBeAF8AYABhAGIAYwBkAGUAZgBnAGgAaQBqAGsAbABtAG4AbwBwAHEAcgBzAHQAdQBxAHYAdwB4AHkA"],"b":{"min":[-0.15781122245777135,0.005663727471418389,-0.10986990245580579],"max":[0.15990422421961042,0.03795232772117709,0.11]},"g":[[0,0.012,0],[0,0.012,0]],"source":27},"giftBox":{"v":[84,"ZvkAAPYEhzIzmgYAAPYEhzIzmgbsBPYEhzIzZvnsBPYEhzIzmgYAAAr7hzIzmgbsBAr7hzIzmgYAAAr7dSssZvkAAAr7dSssZvnsBAr7dSssmgbsBAr7dSssZvkAAPYEdSssZvnsBPYEdSssZvnsBPYE+vr6mgbsBPYE+vr6mgbsBAr7+vr6ZvnsBAr7+vr6ZvkAAAr7aScnmgYAAAr7aScnmgYAAPYEaScnZvkAAPYEaScnUf/2BPYE15tKrwD2BPYE15tKrwD2BAr715tKUf/2BAr715tKZvn6BL4A8s+Amgb6BL4A8s+Amgb6BEL/8s+AZvn6BEL/8s+AMgAeBZgA9rtMzv8eBWj/9rtMa/4YBpT/9rtM0P4YBsQA9rtM0P4YBsQA87lLa/4YBpT/87lLNf0iBkQA87lLmv0iBnQB87lLmv0iBnQBzJs/Nf0iBkQAzJs/l/4oBRkAzJs//P4oBUgBzJs//P4oBUgBz51Al/4oBRkAz51Azv8eBWj/z51AMgAeBZgAz51Azv8eBWj/6rJIMgAeBZgA6rJIlQEYBmwA6rJIMAEYBjz/6rJIMAEYBjz/87hLlQEYBmwA87hLywIiBrz/87hLZgIiBoz+87hLZgIiBoz+2qZEywIiBrz/2qZEaQEoBef/2qZEBAEoBbj+2qZEBAEoBbj+0J5AaQEoBef/0J5AMgAeBZgA0J5Azv8eBWj/0J5AAAAoBQAAuodBqgC0BQAAuodBAAC0BaoAuodBAABABgAA3J9MAAC0BaoA3J9MqgC0BQAA3J9MAAAoBQAAsoE+AAC0BVb/soE+qgC0BQAAsoE+AABABgAA1JlJqgC0BQAA1JlJAAC0BVb/1JlJAAAoBQAApHY5Vv+0BQAApHY5AAC0BVb/pHY5AABABgAAxo9FAAC0BVb/xo9FVv+0BQAAxo9FAAAoBQAArX08AAC0BaoArX08Vv+0BQAArX08AABABgAAz5ZIVv+0BQAAz5ZIAAC0BaoAz5ZIAAABAAIAAAACAAMAAQAEAAUAAQAFAAIABgAHAAgABgAIAAkABwAKAAsABwALAAgADAANAA4ADAAOAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AIAAhACIAIAAiACMAJAAlACYAJAAmACcAKAApACoAKAAqACsALAAtAC4ALAAuAC8AMAAxADIAMAAyADMANAA1ADYANAA2ADcAOAA5ADoAOAA6ADsAPAA9AD4APwBAAEEAQgBDAEQARQBGAEcASABJAEoASwBMAE0ATgBPAFAAUQBSAFMA"],"b":{"min":[-0.169,0,-0.127],"max":[0.169,0.16,0.127]},"g":[[-0.162,0.061,0],[0.162,0.061,0]],"source":27},"receipt":{"v":[20,"hP4IANQD+/v7fAEIANQD+/v7fAFFAEwC+/v7hP5DAEwC+/v7hP5DAEwC/Pz8fAFFAEwC/Pz8fAHDAMQA/Pz8hP6+AMQA/Pz8hP6+AMQA+/v7fAHDAMQA+/v7fAERATz/+/v7hP4KATz/+/v7hP4KATz/+fn5fAERATz/+fn5fAHrALT9+fn5hP7iALT9+fn5hP7iALT99vb2fAHrALT99vb2fAF2ACz89vb2hP5qACz89vb2AAABAAIAAAACAAMABAAFAAYABAAGAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8AEAARABIAEAASABMA"],"b":{"min":[-0.038,0.0008,-0.098],"max":[0.038,0.02734691727470228,0.098]},"g":[[-0.012,0.0018444049647190165,0.08232],[0.012,0.0018747207541927006,0.08232]],"source":27},"stickVacuum":{"v":[98,"0/oAAGwCZHiALQUAAGwCZHiALQXQAmwCZHiA0/rQAmwCZHiALQUAAJT9ZHiALQXQApT9ZHiALQUAAJT9V2lv0/oAAJT9V2lv0/rQApT9V2lvLQXQApT9V2lv0/oAAJT9V2hv0/oAAGwCV2hv0/rQAmwCV2hv0/rQApT9V2hv0/rQAmwCZ3yELQXQAmwCZ3yELQXQApT9Z3yE0/rQApT9Z3yE0/oAAJT9Tl1kLQUAAJT9Tl1kLQUAAGwCTl1k0/oAAGwCTl1kAABLAnL/LGp1YP+UAgAALGp1YP86IM7wLGp1AADxH0DwLGp1YP+UAgAAMneEAADdAo4AMneEAACDIFzxMneEYP86IM7wMneEAADdAo4ANoGPoACUAgAANoGPoAA6IM7wNoGPAACDIFzxNoGPoACUAgAAMXWCAABLAnL/MXWCAADxH0DwMXWCoAA6IM7wMXWCAADjGxPwFC4y5/11HCTxFC0x5/1LI4LtFC0xAAC5InHsFC4y5/2XHUjzFjE15/1tJKbvFjE1AAApHln0GDY6AAD/JLfwGDY6GQKXHUjzGDc7GQJtJKbvGDc7GQJ1HCTxFzM3GQJLI4LtFzM3AADjGxPwFTAz5/2XHUjzFTAz5/11HCTxFTAzAAApHln0FTAzGQKXHUjzFTAzGQJ1HCTxFTAzAAC5InHsFzU55/1LI4LtFzU55/1tJKbvFzU5AAD/JLfwFzU5GQJtJKbvFzU5GQJLI4LtFzU5AAAgI3nuGicqW/86JKHuGicqW//kJPHpGicqAADKI8npGicqW/86JKHuHy8zpQA6JKHuHy8zpQDkJPHpHy8zW//kJPHpHy8zpQA6JKHuHSwwAAAgI3nuHSwwAADKI8npHSwwpQDkJPHpHSwwAABZJCvpHSwwpQCdJEDqHSwwpQBnHsbrHSwwAAAjHrHqHSwwpQCdJEDqHi4yW/+dJEDqHi4yW/9nHsbrHi4ypQBnHsbrHi4yW/+dJEDqGicrAABZJCvpGicrAAAjHrHqGicrW/9nHsbrGicrAACdHarrHSwwpQCqHkrrHSwwpQCUIK7wHSwwAACHHw7xHSwwpQCqHkrrHi4yW/+qHkrrHi4yW/+UIK7wHi4ypQCUIK7wHi4yW/+qHkrrGicrAACdHarrGicrAACHHw7xGicrW/+UIK7wGicrAAABAAIAAAACAAMAAQAEAAUAAQAFAAIABgAHAAgABgAIAAkACgALAAwACgAMAA0ADgAPABAADgAQABEAEgATABQAEgAUABUAFgAXABgAFgAYABkAGgAbABwAGgAcAB0AHgAfACAAHgAgACEAIgAjACQAIgAkACUAJgAnACgAJgAoACkAJwAqACsAJwArACgAKgAsAC0AKgAtACsALAAuAC8ALAAvAC0ALgAwADEALgAxAC8AMAAmACkAMAApADEAMgAzADQAMgA1ADMAMgA2ADUAMgA3ADYAOAA5ADoAOAA6ADsAOAA7ADwAOAA8AD0APgA/AEAAPgBAAEEAQgBDAEQAQgBEAEUARgBHAEgARgBIAEkASgBLAEwASgBMAE0ATgBPAFAATgBQAFEAUgBTAFQAUgBUAFUAVgBXAFgAVgBYAFkAWgBbAFwAWgBcAF0AXgBfAGAAXgBgAGEA"],"b":{"min":[-0.1325,0,-0.584453006037864],"max":[0.1325,0.9470952484559113,0.062]},"g":[[0,0.8602700000000001,-0.54767],[0,0.565,-0.258]],"source":28},"headphones":{"v":[76,"mAPGArQAGigrPQPGBLQAGigrPQPGBEz/GigrmAPGAkz/GigrPQPGBLQAGicqPgJhBrQAGicqPgJhBkz/GicqPQPGBEz/GicqPgJhBrQAGiYqzQBEB7QAGiYqzQBEB0z/GiYqPgJhBkz/GiYqzQBEB7QAGigrM/9EB7QAGigrM/9EB0z/GigrzQBEB0z/GigrM/9EB7QAHCotwv1hBrQAHCotwv1hBkz/HCotM/9EB0z/HCotwv1hBrQAHSwww/zGBLQAHSwww/zGBEz/HSwwwv1hBkz/HSwww/zGBLQAHi0xaPzGArQAHi0xaPzGAkz/Hi0xw/zGBEz/Hi0xhf1SAOYAGDU6hf1SABr/GDU6hf3gATT+GDU6hf1uAxr/GDU6hf1uA+YAGDU6hf3gAcwBGDU6hf3gAcwBFzQ4hf1uA+YAGDY7r/tuA+YAGDY7r/vgAcwBFzQ4hf1uAxr/FzQ5r/tuAxr/FzQ5hf3gATT+FTA0r/vgATT+FTA0hf1SABr/FC4xr/tSABr/FC4xhf1SAOYAFTA0r/tSAOYAFTA0r/vgAcwBFS8zr/tuA+YAFS8zr/tuAxr/FS8zr/vgATT+FS8zr/tSABr/FS8zr/tSAOYAFS8zewJuA+YAFS8zewJuAxr/FS8zewLgATT+FS8zewJSABr/FS8zewJSAOYAFS8zewLgAcwBFS8zewLgAcwBFzQ4ewJSAOYAFTA0UQRSAOYAFTA0UQTgAcwBFzQ4ewJSABr/FC4xUQRSABr/FC4xewLgATT+FTA0UQTgATT+FTA0ewJuAxr/FzQ5UQRuAxr/FzQ5ewJuA+YAGDY7UQRuA+YAGDY7UQTgAcwBGDU6UQRSAOYAGDU6UQRSABr/GDU6UQTgATT+GDU6UQRuAxr/GDU6UQRuA+YAGDU6AAABAAIAAAACAAMABAAFAAYABAAGAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AHAAfACAAHAAgACEAIgAjACQAIgAkACUAIwAmACcAIwAnACQAJgAoACkAJgApACcAKAAqACsAKAArACkAKgAsAC0AKgAtACsALAAiACUALAAlAC0ALgAvADAALgAwADEALgAxADIALgAyADMANAA1ADYANAA2ADcANAA3ADgANAA4ADkAOgA7ADwAOgA8AD0AOwA+AD8AOwA/ADwAPgBAAEEAPgBBAD8AQABCAEMAQABDAEEAQgBEAEUAQgBFAEMARAA6AD0ARAA9AEUARgBHAEgARgBIAEkARgBJAEoARgBKAEsA"],"b":{"min":[-0.1105,0.008162831425915819,-0.04599999999999999],"max":[0.1105,0.18604149363745517,0.04599999999999999]},"g":[[0,0.188,0],[0,0.188,0]],"source":28},"camera":{"v":[49,"Nf0eAHcBHi0xywIeAHcBHi0xywKiA3cBHi0xNf2iA3cBHi0xywIeAIn+Hi0xywKiA4n+Hi0xywIeAIn+3t7eNf0eAIn+3t7eNf2iA4n+3t7eywKiA4n+3t7eNf0eAIn+GicqNf0eAHcBGicqNf2iA3cBGicqNf2iA4n+GicqNf2iA3cBHy4zywKiA3cBHy4zywKiA4n+Hy4zNf2iA4n+Hy4zNf0eAIn+FyMmywIeAIn+FyMmywIeAHcBFyMmNf0eAHcBFyMmiP9QADYBWGpx0ADuADYBYHR70ADuAEIEYHR7iP9QAEIEWGpxIQFRAjYBaHyEIQFRAkIEaHyEPgBuAzYBaX6GPgBuA0IEaX6G0v5uAzYBZHiA0v5uA0IEZHiA7/1RAjYBXG517/1RAkIEXG51QP7uADYBVmduQP7uAEIEVmduiP9QAEIEZHiA0ADuAEIEZHiAIQFRAkIEZHiAPgBuA0IEZHiA7/1RAkIEZHiAQP7uAEIEZHiAiP+MAEwE8vLyoQAUAUwE8vLy5wBEAkwE8vLyJAA4A0wE8vLy7P44A0wE8vLyKf5EAkwE8vLyb/4UAUwE8vLyAAABAAIAAAACAAMAAQAEAAUAAQAFAAIABgAHAAgABgAIAAkACgALAAwACgAMAA0ADgAPABAADgAQABEAEgATABQAEgAUABUAFgAXABgAFgAYABkAFwAaABsAFwAbABgAGgAcAB0AGgAdABsAHAAeAB8AHAAfAB0AHgAgACEAHgAhAB8AIAAiACMAIAAjACEAIgAWABkAIgAZACMAJAAlACYAJAAmACcAJAAnAB8AJAAfACgAJAAoACkAKgArACwAKgAsAC0AKgAtAC4AKgAuAC8AKgAvADAA"],"b":{"min":[-0.0715,0.0030000000000000027,-0.0375],"max":[0.0715,0.093,0.11]},"g":[[0.055,0.048,0.022],[-0.03,0.045,0.079]],"source":28},"pot":{"v":[388,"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FAAWABcAFAAXABUAFgAYABkAFgAZABcAGAAaABsAGAAbABkAGgAcAB0AGgAdABsAHAAeAB8AHAAfAB0AHgAgACEAHgAhAB8AIAAiACMAIAAjACEAIgAMAA8AIgAPACMAJAAlACYAJAAmACcAJQAoACkAJQApACYAKAAqACsAKAArACkAKgAsAC0AKgAtACsALAAuAC8ALAAvAC0ALgAwADEALgAxAC8AMAAyADMAMAAzADEAMgA0ADUAMgA1ADMANAA2ADcANAA3ADUANgA4ADkANgA5ADcAOAA6ADsAOAA7ADkAOgAkACcAOgAnADsAPAA9AD4APAA+AD8APQBAAEEAPQBBAD4AQABCAEMAQABDAEEAQgBEAEUAQgBFAEMARABGAEcARABHAEUARgBIAEkARgBJAEcASABKAEsASABLAEkASgBMAE0ASgBNAEsATABOAE8ATABPAE0ATgBQAFEATgBRAE8AUABSAFMAUABTAFEAUgA8AD8AUgA/AFMAVABVAFYAVABWAFcAVQBYAFkAVQBZAFYAWABaAFsAWABbAFkAWgBcAF0AWgBdAFsAXABeAF8AXABfAF0AXgBgAGEAXgBhAF8AYABiAGMAYABjAGEAYgBkAGUAYgBlAGMAZABmAGcAZABnAGUAZgBoAGkAZgBpAGcAaABqAGsAaABrAGkAagBUAFcAagBXAGsAbABtAG4AbABuAG8AbQBwAHEAbQBxAG4AcAByAHMAcABzAHEAcgB0AHUAcgB1AHMAdAB2AHcAdAB3AHUAdgB4AHkAdgB5AHcAeAB6AHsAeAB7AHkAegB8AH0AegB9AHsAfAB+AH8AfAB/AH0AfgCAAIEAfgCBAH8AgACCAIMAgACDAIEAggBsAG8AggBvAIMAhACFAIYAhACGAIcAhACHAIgAhACIAIkAhACJAIoAhACKAIsAhACLAIwAhACMAI0AhACNAI4AhACOAI8AkACRAJIAkACSAJMAkQCUAJUAkQCVAJIAlACWAJcAlACXAJUAlgCYAJkAlgCZAJcAmACaAJsAmACbAJkAmgCcAJ0AmgCdAJsAnACeAJ8AnACfAJ0AngCgAKEAngChAJ8AoACiAKMAoACjAKEAogCkAKUAogClAKMApACmAKcApACnAKUApgCQAJMApgCTAKcAqACpAKoAqACqAKsArACtAK4ArACuAK8AsACxALIAsACyALMAtAC1ALYAtAC2ALcAuAC5ALoAuAC6ALsAuQC8AL0AuQC9ALoAvAC+AL8AvAC/AL0AvgDAAMEAvgDBAL8AwAC4ALsAwAC7AMEAwgDDAMQAwgDFAMMAwgDGAMUAxwDIAMkAxwDJAMoAxwDKAMsAzADNAM4AzADOAM8A0ADRANIA0ADSANMA1ADVANYA1ADWANcA2ADZANoA2ADaANsA3ADdAN4A3ADeAN8A4ADhAOIA4ADiAOMA5ADlAOYA5ADmAOcA6ADpAOoA6ADqAOsA7ADtAO4A7ADuAO8A8ADxAPIA8ADyAPMA9AD1APYA9AD2APcA9QD4APkA9QD5APYA+AD6APsA+AD7APkA+gD8AP0A+gD9APsA/AD0APcA/AD3AP0A/gD/AAAB/gABAf8A/gACAQEBAwEEAQUBAwEFAQYBAwEGAQcBCAEJAQoBCAEKAQsBDAENAQ4BDAEOAQ8BEAERARIBEAESARMBFAEVARYBFAEWARcBGAEZARoBGAEaARsBHAEdAR4BHAEeAR8BIAEhASIBIAEiASMBIQFYACQBIQEkASIBWAAlASYBWAAmASQBJQEnASgBJQEoASYBJwEpASoBJwEqASgBKQErASwBKQEsASoBKwEtAS4BKwEuASwBLQEvATABLQEwAS4BLwExATIBLwEyATABMQEzATQBMQE0ATIBMwE1ATYBMwE2ATQBNQEgASMBNQEjATYBNwE4ATkBNwE5AToBOAE7ATwBOAE8ATkBOwE9AT4BOwE+ATwBPQE/AUABPQFAAT4BPwFBAUIBPwFCAUABQQFDAUQBQQFEAUIBQwFFAUYBQwFGAUQBRQFHAUgBRQFIAUYBRwFJAUoBRwFKAUgBSQFLAUwBSQFMAUoBSwFNAU4BSwFOAUwBTQE3AToBTQE6AU4BOgFPAVABOgFQAVEBTwFSAVMBTwFTAVABUgFUAVUBUgFVAVMBVAFWAVcBVAFXAVUBVgFYAVkBVgFZAVcBWAFaAVsBWAFbAVkBWgFcAV0BWgFdAVsBXAFeAV8BXAFfAV0BXgFgAWEBXgFhAV8BYAFiAWMBYAFjAWEBYgFOAWQBYgFkAWMBTgE6AVEBTgFRAWQBZQFmAWcBZQFnAWgBZQFoAVcBZQFXAVkBZQFZAWkBZQFpAWoBZQFqAWsBZQFrAWwBZQFsAW0BZQFtAWQBbgFvAXABbgFwAXEBbgFxAXIBbgFyAXMBdAF1AXYBdAF2AXcBdQF4AXkBdQF5AXYBeAF6AXsBeAF7AXkBegFvAXwBegF8AXsBbwF9AX4BbwF+AXwBfQF0AXcBfQF3AX4BfwF2AYABfwGAAYEBfwGBAYIBfwGCAYMB"],"b":{"min":[-0.157363734711837,0.002,-0.114],"max":[0.157363734711837,0.161,0.114]},"g":[[-0.145,0.089,0],[0.145,0.089,0]],"source":29},"largeCarton":{"v":[32,"lN8AAOwE8vLybCAAAOwE8vLybCBmJuwE8vLylN9mJuwE8vLybCAAAOwEtIJRbCAAABT7tIJRbCBmJhT7tIJRbCBmJuwEtIJRbCAAABT73t7elN8AABT73t7elN9mJhT73t7ebCBmJhT73t7elN8AABT7nHBGlN8AAOwEnHBGlN9mJuwEnHBGlN9mJhT7nHBGlN9mJuwEuoZUbCBmJuwEuoZUbCBmJhT7uoZUlN9mJhT7uoZUlN8AABT7jGU/bCAAABT7jGU/bCAAAOwEjGU/lN8AAOwEjGU/9eUAAPYE8ubMNecAAPYE8ubMNedmJvYE8ubM9eVmJvYE8ubMyxgAAPYE8ubMCxoAAPYE8ubMCxpmJvYE8ubMyxhmJvYE8ubMAAABAAIAAAACAAMABAAFAAYABAAGAAcACAAJAAoACAAKAAsADAANAA4ADAAOAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8A"],"b":{"min":[-0.83,0,-0.126],"max":[0.83,0.983,0.127]},"g":[[-0.83,0.45218,0],[0.83,0.45218,0]],"source":28},"pencil":{"v":[28,"AAAAAAIAsH9PAgAAAAAAtIJRLgC0AAAAtIJRAAC0AC4AsH9PAAAAAP7/onVJAAC0ANL/onVJ/v8AAAAAnnJH0v+0AAAAnnJHAAC0AC4A25EvLgC0AAAA4JUwLgAYBgAA4JUwAAAYBi4A25EvAAC0ANL/yoYrAAAYBtL/yoYr0v+0AAAAxIIq0v8YBgAAxIIqAAAYBi4A3l9oLgAYBgAA4mFqLgD+BgAA4mFqAAD+Bi4A3l9oAAAYBtL/zFdfAAD+BtL/zFdf0v8YBgAAxlVd0v/+BgAAxlVdAAD+Bi4A5WJrLgD+BgAA5WJrAAD+BtL/5WJr0v/+BgAA5WJrAAABAAIAAAACAAMAAQAEAAUAAQAFAAIABAAGAAcABAAHAAUABgAAAAMABgADAAcACAAJAAoACAAKAAsACQAMAA0ACQANAAoADAAOAA8ADAAPAA0ADgAIAAsADgALAA8AEAARABIAEAASABMAEQAUABUAEQAVABIAFAAWABcAFAAXABUAFgAQABMAFgATABcAGAAZABoAGAAaABsA"],"b":{"min":[-0.0046,0,-0.0046],"max":[0.0046,0.179,0.0046]},"g":[[0,0.053,0],[0,0.053,0]],"source":28},"platformCart":{"v":[192,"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DgAQABEADgARAA8AEAAGAAkAEAAJABEAEgATABQAEgAUABUAEgAVABYAEgAWABcAGAAZABoAGAAaABsAGAAbABwAGAAcAB0AHgAfACAAHgAgACEAHwAiACMAHwAjACAAIgAkACUAIgAlACMAJAAmACcAJAAnACUAJgAoACkAJgApACcAKAAeACEAKAAhACkAKgArACwAKgAsAC0AKgAtAC4AKgAuAC8AMAAxADIAMAAyADMAMAAzADQAMAA0ADUANgA3ADgANgA4ADkANwA6ADsANwA7ADgAOgA8AD0AOgA9ADsAPAA+AD8APAA/AD0APgBAAEEAPgBBAD8AQAA2ADkAQAA5AEEAQgBDAEQAQgBEAEUAQgBFAEYAQgBGAEcASABJAEoASABKAEsASABLAEwASABMAE0ATgBPAFAATgBQAFEATwBSAFMATwBTAFAAUgBUAFUAUgBVAFMAVABWAFcAVABXAFUAVgBYAFkAVgBZAFcAWABOAFEAWABRAFkAWgBbAFwAWgBcAF0AWgBdAF4AWgBeAF8AYABhAGIAYABiAGMAZABlAGYAZABmAGcAaABpAGoAaABqAGsAbABtAG4AbABuAG8AcABxAHIAcAByAHMAdAB1AHYAdAB2AHcAeAB5AHoAeAB6AHsAfAB9AH4AfAB+AH8AgACBAIIAgACCAIMAhACFAIYAhACGAIcAiACJAIoAiACKAIsAjACNAI4AjACOAI8AkACRAJIAkACSAJMAlACVAJYAlACWAJcAmACZAJoAmACaAJsAnACdAJ4AnACeAJ8AoAChAKIAoACiAKMApAClAKYApACmAKcAqACpAKoAqACrAKkArACtAK4ArACuAK8AsACxALIAsACyALMAtAC1ALYAtAC2ALcAuAC5ALoAuAC6ALsAvAC9AL4AvAC+AL8A"],"b":{"min":[-0.32,0.008842323350227048,-0.5],"max":[0.32,0.9500000000000001,0.5]},"g":[[-0.15,0.932,-0.459],[0.15,0.932,-0.459]],"source":27},"knit":{"v":[105,"AADSGYYBxWU5AADOFyYCxWU5KgjOFwAAxWU5AADSGYYByWc6KgjOFwAAyWc6PgPSGQAAyWc6PgPSGQAAu182KgjOFwAAu182AADOF9r9u182PgPSGQAAul81AADOF9r9ul81AADSGXr+ul81AADSGXr+sVozAADOF9r9sVoz1vfOFwAAsVozAADSGXr+uV411vfOFwAAuV41wvzSGQAAuV41wvzSGQAAwmM41vfOFwAAwmM4AADOFyYCwmM4wvzSGQAAvWA2AADOFyYCvWA2AADSGYYBvWA2AADOFyYCwWM3AAACEP4BwWM3PggCEAAAwWM3PggCEAAAwmM4KgjOFwAAwmM4KgjOFwAAs1szPggCEAAAs1szAAACEAL+s1szAADOF9r9s1szAADOF9r9rVgxAAACEAL+rVgxwvcCEAAArVgx1vfOFwAArVgx1vfOFwAAvGA2wvcCEAAAvGA2AAACEP4BvGA2AADOFyYCvGA2AAACEP4BwmM4AAAdBWICwmM4LgkdBQAAwmM4LgkdBQAAs1szAAAdBZ79s1szAAACEAL+rVgyAAAdBZ79rVgy0vYdBQAArVgywvcCEAAArVgy0vYdBQAAvGA2AAAdBWICvGA2wvcCEAAAvWA2AAAdBWICvWA2AAACEP4BvWA2AAAdBWICnVAtAAAAAHYCnVAtcAjY/wAAnVAtAAAdBWICnE8tcAjY/wAAnE8tLgkdBQAAnE8tLgkdBQAAkEkpcAjY/wAAkEkpAAAAAIr9kEkpLgkdBQAAkUopAAAAAIr9kUopAAAdBZ79kUopAAAdBZ79i0coAAAAAIr9i0cokPfY/wAAi0co0vYdBQAAi0co0vYdBQAAl00rkPfY/wAAl00rAAAAAHYCl00r0vYdBQAAmE0rAAAAAHYCmE0rAAAdBWICmE0r0vYIF0z/slszDvwIF7QAslszM/hyDLQAslsz9/JyDEz/slszYPNyDGD/slszyvdyDKAAslszefVtAqAAslszD/FtAmD/slsz8gMIF0z/tVw0LgkIF7QAtVw0CQ1yDLQAtVw0zQdyDEz/tVw0NghyDGD/tFw0oAxyDKAAtFw08Q5tAqAAtFw0hwptAmD/tFw0JQA+GwAAmGxF2//WGwAAmGxFofhSGAAAmGxF6/i6FwAAmGxFJQDWGwAAmGxF2/8+GwAAmGxFFQe6FwAAmGxFXwdSGAAAmGxFyf+KGwAApbW7NwCKGwAApbW7NwBoHwAApbW7yf9oHwAApbW7AAABAAIAAwAEAAUABgAHAAgACQAKAAsADAANAA4ADwAQABEAEgATABQAFQAWABcAGAAZABoAFAAbABwAHQAeAB8AHQAfACAAIQAiACMAIQAjACQAJQAmACcAJQAnACgAKQAqACsAKQArABsAHgAsAC0AHgAtAB8ALgAvADAALgAwADEAJgAyADMANAA1ADYANwA4ADkAOgA7ADwAPQA+AD8AQABBAEIAQwBEAEUAQwBFAEYARwBIAEkASgBLAEwATQBOAE8ATQBPAFAAUQBSAFMAUQBTAFQAVQBWAFcAVQBXAFgAWQBaAFsAWQBbAFwAXQBeAF8AXQBfAGAAYQBiAGMAYQBjAGQAZQBmAGcAZQBnAGgA"],"b":{"min":[-0.3825,-0.003966000000000003,-0.063],"max":[0.3825,0.804,0.063]},"g":[[0,0.768,0],[0,0.768,0]],"source":28}}}, {sin,cos,min,max,sqrt,abs,hypot,PI,atan2}=Math
const slots=D.slots, floor=parseInt(D.key), clip=x=>min(1,max(0,x)),smooth=x=>(x=clip(x),x*x*(3-2*x)),mix=(x,y,a)=>x+(y-x)*a
const add=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]],sub=(a,b)=>add(a,b,-1),mul=(a,k)=>a.map(x=>x*k),lerp=(a,b,k)=>add(a,sub(b,a),k)
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=(a)=>mul(a,1/max(.000001,hypot(...a))),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const rotate=(a,t)=>[a[0]*cos(t)+a[2]*sin(t),a[1],a[2]*cos(t)-a[0]*sin(t)]
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],O=[0,0,0],delta=t=>atan2(sin(t),cos(t))
// ci/30에서 가구와 겹치지 않고 통행 격자까지 닿는 체험 위치. 좌석은 그대로 쓴다.
const approaches38=new Map([[20179,[266.86,-4.2]],[20180,[266.86,-3.2]],[20181,[333.14,-3.2]],[20182,[333.14,-4.2]],[48,[265.47,-22.07]]])
// 90번 의류관리기 체험점도 새 열을 따른다.
const wash42=G.sectionFloors12?.[8]?.unit9?.items.find(([id])=>id===90)?.[1]?.box
if(wash42)approaches38.set(10197,[260+wash42[0]-.46,18-(wash42[1]+wash42[3])/2])
const needSpot38=new Set([10191])
for(const s of slots)for(const p of s.places){
 const q=approaches38.get(p.i)
 if(q){p.x=q[0];p.z=q[1];p.new=true}
 // 보행 경로가 없는 원본 위치는 재생성한 자리표에서 대응 지점이 확인될 때만 사용한다.
 if(needSpot38.has(p.i))p.new=false
}
const points=new Map()
for(const s of slots)for(const p of s.places)points.set(p.i,{p,s})
// 06 실행기는 각 행동을 독립 집계한다.
D.rows=slots.map((s,j)=>({rank:j+1,id:s.id,title:s.title,clips:[s.clip],style:'station'+s.id,prop:'',mode:(s.mode.includes('E')?'E':'')+(s.places[0].i<0?'S':''),r:s.places[0].i<0?.235:.135,points:s.places.slice(0,1).map(p=>[p.x,p.z,0,0])}))
D.models={}
function prepare(f){
 if(!f?.upper)throw Error('상층 자리표 필요 '+D.key)
 const addr=new Map(),choices=[]
 if(floor===10)for(const [x,z] of [[291.5,-49.708],[291.7,-51.758]]){const q=f.rests.find(q=>hypot(q[0]-x,q[1]-z)<.3);if(q)q[2]=PI/2}
 if(floor===8){for(const p of slots[0].places){const z=.65+(p.i+15.5)*.57; p.z=z;f.rests[-p.i-1][1]=z}D.rows[0].points[0][1]=slots[0].places[0].z}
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
const stay17=new Set('steam,laptop,wipe,greet,stop,chase,vacuum,crumbs,trolley,lamp'.split(',')),stays=(s,p)=>stay17.has(s.style)&&!(p.H>1.25&&!/^(greet|stop|chase|trolley|cat|again|lucky|glass|hide)$/.test(s.style))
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
    if(dist<.175*H){
      const a=smooth((.175*H-dist)/(.092*H))
      axis=unit(add(mul(axis,1-a),Y,a))
    }
    const palmNormal=unit(add(right,axis,-dot(right,axis)))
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
 const f=s.style,he=p.h||.45,X=(a,b)=>mix(a,b,l),q0=H*1.10
 const face=(q,x=0)=>{
  round(transform(q,[x,.07,-.82]),[.026,.026,.004],0xe2b892,q.rot)
  cube(transform(q,[x,-.082,-.86]),[.028,.013,.004],sky,q.rot)
 }
 const sheet=(v,z)=>{put('printSheet',[.014,v,z],.87);for(let i=0;i<4;i++)cube([0,v+.012,z+i*.026-.028],[.084+(i%2)*.035,.001,.004],navy)}
 const knob=(m,z)=>{let a=2*t;hand(m,.074*cos(a)*l,1.043+.074*sin(a)*l,z)}
 if(follow&&!['line','game','couch','contest','father','fees','wave','afraid'].includes(f)){
  if(f==='sleeve')g.look=-.5*l
  else{hand(0,-.19,y-.05+.024*b,.271);g.nod=.158*b}
  return
 }
 switch(f){
 case 'line':case 'afraid':
  hand(0,.124,1.061*H,.185);hand(1,-.118,1.147*H,.211)
  g.look=f==='afraid'?.41*b:.094*b;g.nod=f==='afraid'?.42*l:-.25*l;g.bend=(f==='afraid'?.21:-.139)*l;break
 case 'sleeve':
  hand(1,.194+.241*l,y-.076,.113);g.look=.48*l;g.bend=-.128*b;break
 case 'game':case 'father':case 'contest':{
  const yz=sit?he+.29:h,ys=sit?he+.301:y
  pad(yz,.241,.352,.202)
  const q=offer('gamepad',.052*b,ys+.009*b,.332,1.15,-.234,.124*b,.13*b,0,yz,.351)
  for(let i=0;i<2;i++)gripAt(i,q,[i?.065:-.065,.032,-.025])
  g.bend=.044*l+.078*b;g.nod=-.236*l;g.look=.16*b;break}
 case 'greet':case 'stop':case 'chase':{
  const x=f==='stop'?0:(.308*k*l),z=.586-.25*l
  put('robotVacuum',[x,.004,z],.89,[0,-1.77*l,0])
  g.look=x*1.7;g.nod=.35*l;g.bend=(f==='chase'?.569:.12)*l
  if(f==='chase')hand(0,-.12+x,.756,.267);else hand(1,.228,.925-.066*l,.153)
  break}
 case 'vista':case 'couch':case 'wait':
  g.bend=(f==='vista'?.228:-.176)*l;g.nod=f==='couch'?.292*l:f==='vista'?.323*l:-.14*b;g.look=.231*b
  if(f==='wait')hand(1,.048,1.133*H,.218);else together(.173,he+.148,.34)
  break
 case 'wave':
  g.high=true;hand(0,-.255+.115*b,1.202*H+.305*l,.201);g.nod=-.111*l;break
 case 'lost':{
  pad(h,.2,.4,.166,-.095)
  const q=offer('microphone',-.097,1.157*H,.181,1,.297,0,-.127,-.095,h,.384)
  gripAt(0,q,[0,.076,0]);point(1,.437,y);g.look=.42*b;break}
 case 'selfie':case 'teach':case 'surprise':case 'tablet':case 'bell':{
  const big=f==='tablet'||f==='bell',y0=f==='selfie'?1.398*H:y
  pad(h,.269,.418,.194)
  const q=big?cube([-.04,X(h+.081,y0),X(.402,.314)],[.218,.156,.018],ink,[-.226,.191*b,0]):phone(-.04,X(h+.078,y0),X(.404,f==='selfie'?.451:.284),false,.172*b)
  if(big)cube(transform(q,[0,0,-.61]),[.198,.136,.004],0xabc8d5,q.rot)
  if(f==='selfie'||f==='surprise'||f==='bell'){face(q,-.19);face(q,.19)}
  gripAt(0,q,[-.455,-.14,0]);if(f==='teach'||big)gripAt(1,q,[.271,.11+.136*b,-.62])
  g.high=f==='selfie';g.nod=f==='selfie'?-.242*l:.134*b;g.bend=f==='surprise'?-.246*pulse(.389,.51,.594,.725):.036*l;break}
 case 'list':case 'fees':{
  const v=he+.301
  pad(v,.52,.467,.29)
  sheet(v,.46)
  if(f==='list'){
    const q=offer('steelCup',-.117,he+.284,.314,.93,-.173,0,0,-.16,v,.405)
    gripAt(0,q,[-.031,.066,0]);hand(1,.073,v+.022,.318,true)
  }else{
    cube([-.143,v+.015,.421],[.099,.03,.13],navy)
    for(let i=0;i<9;i++)cube([-.169+i%3*.026,v+.032,.39+.031*Math.floor(i/3)],[.018,.008,.019],i===2?rose:white)
    hand(0,-.143+.026*b,v+.041+.041*l*(1+cos(t*5)),.418)
  }
  g.nod=.231*l;g.bend=.17*l;break}
 case 'snack':{
  g.high=false;const v=he+.28;pad(v,.286,.453,.265)
  put('plate',[0,v,.432],.87)
  const q=round([-.034,X(v+.027,he+.477),X(.417,.17)],[.062,.018,.056],0xb17a39,[.73*l,0,0])
  gripAt(0,q,[-.4,0,0]);g.nod=.251*l;g.bend=.108*l;break}
 case 'color':case 'compare':{
  pad(h,.35,.412,.177)
  for(let i of [-1,1]){
   let z=.408-.124*l+.041*l*i,x=i*(.093-.082*l),v=X(h+.087,y)
   let q=f==='color'?cube([x,v,z],[.093,.164,.014],i<0?sky:0xcc8a7c,[0,.55*b,0]):phone(x,v,z,false,.61*l)
   gripAt(i===1?1:0,q,[.478*i,0,0])
  }break}
 case 'lamp':case 'repeat':{
  pad(h,.322,.438,.181)
  const on=f==='repeat'?l*(.5+.5*cos(t*15)):l
  round([.082,h+.022,.444],[.13,.042,.136],navy)
  cube([.082,h+.137,.444],[.019,.231,.021],brass)
  round([.082,h+.264,.444],[.187,.156,.187],(0x473d39+Math.round(169*on)*0x10100+Math.floor(93*on)))
  const q=cube([-.083,h+.021,.393],[.07,.042,.065],ink)
  gripAt(0,q,[0,.5,-.1]);g.nod=-.216*l;g.bend=-.136*b;break}
 case 'laptop':case 'wipe':{
  pad(h,.391,.468,.32)
  if(f==='laptop'){
   put('laptop',[0,h,.524],.955,[0,.028*b,0])
   for(let i=0;i<2;i++)hand(i,i?.08:-.08,h+.026+.034*l*(1+sin(5*t+i*PI)),.394+.03*b)
  }else{
   cube([0,h+.156,.465],[.345,.284,.018],navy)
   cube([0,h+.156,.454],[.312,.252,.006],0x7ca4b6)
   const q=put('dishcloth',[-.08+.102*b,X(h+.029,1.18*H)+.049*b,.421],.534,[1.57*l,0,.213*b])
   gripAt(0,q,[0,.018,0])
  }g.bend=.121*l;break}
 case 'exchange':case 'heavy':{
  const heavy=f==='heavy',r=heavy?.304:1
  const low=heavy?.878:h
  pad(low,.579,.452,.258)
  const q=offer(heavy?'largeCarton':'giftBox',.025*b,low+.048,.371,r,-.046,.082*b,.107*b,0,low,.408)
  if(!heavy)put('receipt',[.203,h+.006,.409],.75)
  for(let m=0;m<2;m++)gripAt(m,q,[(heavy?.78:.146)*(m?1:-1),heavy?.376:.074,0])
  g.bend=.182*l;break}
 case 'vacuum':case 'crumbs':{
  const d=.766+.143*l*(1+.69*b)
  const q=put('stickVacuum',[-.134,.004,d],1.02)
  gripAt(0,q,[0,.859,-.549])
  if(f==='crumbs')for(let i=0;i<11;i++){let w=1-ramp(.218+i*.018,.328+i*.018);round([-.216+.04*(i%5),.009,.848+i*.009],[.018,.016,.012].map(r=>r*w),wood)}
  g.bend=.166*l;g.nod=.274*l;break}
 case 'music':{
  pad(h,.263,.416,.144)
  const q=put('headphones',[0,X(h,1.454*H),X(.36,.043)],1,[0,.112*b,.068*b])
  for(let i=0;i<2;i++)gripAt(i,q,[i?.094:-.094,.047,0])
  g.high=true;g.nod=.087*b;g.look=.137*b;break}
 case 'finder':{
  pad(h,.265,.437,.172)
  const q=offer('camera',0,1.399*H,.195,1,.069,.188*b,0,0,h,.407)
  gripAt(0,q,[-.055,.045,.023]);gripAt(1,q,[.033,.045,.064]);g.high=true;g.look=.194*b;g.nod=-.214*l;break}
 case 'dryer':{
  pad(h,.27,.412,.19,-.137)
  const q=cube([X(-.113,-.284),X(h+.082,1.254*H)+.025*b,X(.398,.186)],[.044,.164,.05],navy,[0,0,-.22*l])
  round(transform(q,[0,.515,0]),[.226,.099,.091],rose,q.rot)
  cube(transform(q,[2.017,.515,0]),[.101,.044,.058],ink,q.rot)
  gripAt(0,q,[0,-.09,0]);g.high=true;g.look=.112*b;break}
 case 'steam':{
  pad(h,.314,.473,.253);put('pot',[0,h,.469],.912)
  for(let i=0;i<5;i++){let w=(u*3+i*.2)%1;round([.034*cos(i*4+w),h+.103+.18*w,.495],[.033,.086,.031].map(j=>j*l*sin(PI*w)),0xe2e4eb)}
  hand(0,-.112,X(h+.09,1.181*H),.393);g.bend=.09*l;break}
 case 'sand':{
  pad(h,.239,.425,.17)
  const q=cube([-.068,X(h+.092,y),X(.412,.274)],[.016,.178,.013],brass,[PI*l,0,0])
  for(const sign of [-1,1]){
   cube(transform(q,[1.6,.51*sign,0]),[.082,.012,.073],wood,q.rot)
   round(transform(q,[1.6,.237*sign,0]),[.064,.082,.062],sign*b<0?brass:0xbbdbdf,q.rot)
  }
  gripAt(0,q,[0,0,0]);break}
 case 'kimchi':g.bend=.513*l;g.nod=.27*l;together(.14,.825,.306);break
 case 'sketch':{
  pad(h,.362,.445,.27)
  cube([0,h+.007,.423],[.251,.014,.166],ink)
  cube([0,h+.016,.423],[.237,.004,.152],white)
  cube([0,h+.247,.561],[.398,.306,.015],0xbad7df)
  let t=ramp(.209,.753)
  const q=put('pencil',[-.087+.174*t,h+.021,.411+.044*sin(PI*t*2)],.935,[.065,0,.426*l])
  gripAt(0,q,[0,.067,0])
  for(let i=0;i<18;i++){
   const r=ramp(.194+i*.03,.233+i*.03)*(1-ramp(.77,.866)),x=-.087+.174*i/18,z=.044*sin(PI*i/9)
   cube([x,h+.02,.411+z],[.011*r,.003,.012*r],rose)
   cube([x*1.8,h+.231+z*2,.55],[.022*r,.021*r,.004],rose)
  }g.bend=.123*l;break}
 case 'trolley':{
  let z=.703+.154*l
  const q=put('platformCart',[0,.005,z],.978)
  put('largeCarton',[0,.182,z],.298)
  gripAt(0,q,[-.152,.932,-.459]);gripAt(1,q,[.152,.932,-.459])
  g.bend=.135*l;break}
 case 'coat':{
  pad(h,.462,.414,.147)
  const q=put('knit',[0,X(h-.16,.761*H),X(.413,.233)],.571)
  for(let i=0;i<2;i++)gripAt(i,q,[i?.218:-.218,.514,0]);break}
 case 'drum':knob(0,.397);g.bend=.176*l;g.look=.11*b;break
 }
}

})(window);
