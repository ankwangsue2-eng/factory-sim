# B1 식품관 19.11

기존 경로와의 호환을 위해 폴더 이름은 r1910으로 유지한다. 게임은 a19/packs/market.js와 retail-market.js를 읽는다. 상위 B1.js 및 B1/food.gz는 구판용 보관본이다.

## 편집과 재빌드

1. 최종 좌표는 layout.json에 있다. X·Z는 평면 좌표, Y는 지하 1층 바닥 기준 높이다. 단위는 m다. plan_b1.json, 지시서_B1.md, changes.json, 집기수.json은 원본 도면과 앞 판의 기록으로 보관한다.
2. 이 폴더에서 Python 3와 Node.js로 `python rebuild.py`를 실행한다. build.cjs는 공용 좌표계 안에서 rooms1911.inc.js와 food1911.inc.js를 함께 컴파일하므로 rebuild.py를 진입점으로 사용한다. 원본의 B1/dept_food.js, B1/dept_b1back.js, B5/src/three.js와 src/stair1910.js가 필요하다. 그림과 텍스처는 plates.json에 들어 있다.
3. 스크립트는 이 폴더 안의 packs에 결과를 만들고 구문 검사를 통과한 두 파일을 본편 a19/packs에 복사한다. 같은 환경에서 reference match가 나오면 reference.json의 배포 SHA-256과 일치한다. stats.json에는 층별 계단, 의자와 대상, 조명, 감지기, 매대와 주차장 검사에 쓸 좌표가 기록된다.
4. 최종 배치를 직접 바꾸려면 layout.json을 편집한다. 19.10 원본에서 이번 배치를 다시 산출하려면 layout.json을 별도로 백업한 뒤 19.10의 layout.json으로 교체하고 다시 빌드한다. market1911.cjs, rooms1911.cjs, food1911.cjs가 차례로 적용되며 다음 빌드부터는 확정 좌표를 사용한다.
5. 직원 주차장과 차량 램프는 B1/dept_b1back.js, 보행로와 횡단 위치는 outdoors.json, 소방 기구 좌표는 mounts.json에 있다. EV-C 승강장 위치는 src/lift18.js의 B1 층과 동일하게 유지한다. 설비나 좌표를 바꾼 뒤에는 문 앞 여유, 보행로 연결, 승강로와 집기의 간섭 여부를 다시 확인한다.
