# B1 식품관 19.10

이 디렉터리의 파일은 빌드할 때만 읽습니다. 게임은 a19/packs/market.js와 retail-market.js를 읽습니다. 상위 B1.js 및 B1/food.gz는 구판용 보관본입니다.

1. 원본 평면 plan_b1.json과 지시서_B1.md를 참고합니다. 적용 좌표는 layout.json입니다. 지상 좌표 X·Z, B1 바닥 기준 Y, 단위 m입니다. changes.json에는 통행을 위해 옮긴 집기의 원래 값과 새 값이 차례로 있습니다. outdoors.json은 직원 주차·램프, mounts.json은 벽 부착 소방 기구입니다.
2. build.cjs에서 칸·가구·사람·설비를 만들고 market.template.js에서 렌더러와 상호작용을 바꿀 수 있습니다. retail-market.js는 가까운 상품의 묶음과 거리별 표시입니다. plates.json은 가공 완료된 텍스처와 UV, art.json은 원본 이름·해시와 사용 픽셀입니다. 외부 다운로드가 필요 없습니다.
3. a19 본편과 함께 두고 Python 3, Node.js가 있는 PC에서 이 폴더의 python rebuild.py를 실행합니다. 원본 게임의 B1/dept_food.js, B5/src/three.js, 공통 src/stair1910.js가 필요합니다. 자체 검사 후 이 폴더 아래 packs에 두 파일을 씁니다. 동일 환경의 reference match는 배포본과 SHA-256이 같다는 뜻입니다.
4. 만들어진 market.js와 retail-market.js를 확인 후 a19/packs/에 함께 복사합니다. a19/index.html 변경은 필요 없습니다. 좌표 수정 후에는 출입구·EV·집기 겹침 검사를 새로 수행해야 합니다.
