# AN’S 백화점 9차 · 지하 1층 식품관

압축을 풀고 `lab/gpt/a9/index.html`을 엽니다. 게임 실행에는 이 파일 하나만 있으면 됩니다. 외부에서 건물을 확대하고 오른쪽 **지하1**을 누릅니다. 한 손가락으로 이동하고 두 손가락으로 확대·회전·기울이기를 조작합니다. **밖으로 ✕**를 누르면 원래 외부 시점으로 돌아갑니다.

- [명세 대조표](00_Spec.md)에서 지하 1~5층 항목과 방 번호, 매장별 그림 위치를 확인할 수 있습니다.
- [사진 비교](01_Compare.html)는 게임과 9차를 나란히 또는 겹쳐 보여 줍니다. 메뉴에서 위치를 고르고 사진을 누르면 원본 크기로 열립니다. 방향키로도 다음 사진과 이전 사진을 봅니다.
- [검사 보고서](02_Report.html)에 실행 시간, 삼각형 수, 자체 평가, 매대 6개에 주방 브랜드 7개를 배치한 이유를 적었습니다. 비교판과 보고서를 볼 때는 하위 폴더도 유지하세요.
- [전경에서 바로 열기](index.html?debug&level=B1&pose=308.65,1,-10.45,0.168,0.816,150) · [푸드홀 한식 매대 비교](01_Compare.html#noodle)

## 제작 기준

2026년 12월 14일 확인한 [공개 저장소](https://github.com/ankwangsue2-eng/factory-sim)의 8차를 바탕으로 지하 1층만 추가했습니다. `B1`에는 평면도, 명세 2종, 게임 생성 코드, 그림 36장과 매장표가 있습니다. 매장 넓이와 매대 위치는 본 게임을 따릅니다. 그림판 위치는 [별도 표](B1/placements.json)에서 관리합니다. 새 층은 공간과 매장 표현용이며 B1 손님 AI와 문 작동은 포함하지 않았습니다.

실행 파일은 Three.js r147과 모든 모형, 그림, 글꼴을 포함합니다. `src/food9.py`가 지하 1층 자료를 합치고 `src/foodScene.js`가 층을 준비합니다. 8차의 나머지 층 자료는 `levels`, `B5/src` 및 `src`에 들어 있습니다. 9차의 추가 그림과 재료는 다른 층에서 그리지 않습니다.

## 재현과 검사

아래 명령은 `lab/gpt/a9` 폴더에서 실행합니다. 이미 만들어 둔 자료로 실행 파일을 만들 때는 Python 3.9 이상만 필요합니다. 원본 대조와 압축 검사는 Node.js 22 이상을 권장합니다.

```sh
python -B src/build.py
node checks/audit9.cjs
python -B checks/spec9.py
python -B checks/original9.py
node src/foodPack.cjs --verify
python -B checks/verify9.py
python -B checks/folio.py
```

검사기는 저장된 원본과 빌드 결과의 해시, 실측 기록, 비교 사진의 일치 여부를 확인합니다. 검사 로그는 배포 시점의 결과입니다. 변경된 빌드의 측정은 다시 해야 합니다. 오프라인 WebGL 실행 기록과 26쌍의 비교 사진을 갱신하려면 Playwright와 로컬 Chromium 계열 브라우저, 그림 대조에는 sharp가 필요합니다. 실행 환경에 따라 시간과 FPS는 달라집니다.

```sh
node checks/run9.cjs
node checks/run9.cjs mobile
node checks/render9.cjs
node checks/framePixels.cjs --write
python -B checks/verify9.py
python -B checks/folio.py
```

사진 좌표는 [촬영표](checks/poses.json)와 [매크로용 표](tools/gpt_compare_poses.json)에 있습니다. `?debug&level=B1&pose=x,y,z,az,el,h`에서 y는 층 바닥 기준 높이, az와 el은 라디안, h는 화면 세로 길이(m)입니다. 비교용 [원본 화면](checks/Original.html?debug&level=B1&pose=308.65,1,-10.45,0.168,0.816,150)은 본 게임의 B1 생성 코드를 동일한 카메라에 연결한 오프라인 페이지입니다.
