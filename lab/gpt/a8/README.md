# AN’S 백화점 8차 · 지하 2층

압축을 풀고 **index.html**을 여세요. 휴대폰에서는 이 파일 하나만 복사해도 외부와 지하 5층부터 2층까지 동작합니다. 인터넷 연결이 필요 없고 WebGL을 지원하는 브라우저에서 실행됩니다. 비교판과 보고서를 보려면 압축을 푼 폴더 구조를 유지하세요.

## 조작

건물을 가운데 두고 확대하고 오른쪽의 **지하2**를 누르세요. 층 목록이 접혀 있으면 **백화점 ▾ 층 고르기**를 엽니다. 층을 바꾸면 같은 지점을 유지합니다. **밖으로 ✕**를 누르면 지상에서 보던 위치로 돌아갑니다.

한 손가락으로 밀면 이동합니다. 두 손가락을 벌리면 확대하고 함께 움직이면 기울어집니다. 비틀면 회전합니다. 마우스 왼쪽 버튼으로 이동하고 오른쪽 버튼으로 회전합니다. 휠은 확대와 축소, 스페이스바는 일시 정지입니다.

## 먼저 볼 곳

- **01_Compare.html**에는 앱 내 브라우저에서 찍은 게임의 원본 평면과 원본 게임 도형에서 따로 추출한 대조도 6쌍이 있습니다. comparisons 폴더에서는 한 쌍씩 SVG 파일로 볼 수 있습니다.
- **3D 6곳**을 선택하면 원본 주차층 생성 코드와 8차를 같은 카메라로 차례로 실행합니다. 서쪽 광고 기둥, 두 팝업 매장, 발렛 라운지, 기계실, 전체 순서입니다. 각 쌍을 한 장으로 저장할 수 있습니다. 이동하는 차와 사람의 시각은 양쪽이 다를 수 있습니다.
- 앱 내 브라우저의 WebGL이 비활성화되어 공개 게임의 실시간 3D 화면을 직접 찍을 수 없었습니다. checks/iab.json에 해당 기록이 있습니다. 3D 비교판은 ZIP에 담은 게임 소스로 기기에서 생성합니다.
- **02_Report.html**에서 네 층의 수량, 검사 결과, 성능과 점수를 볼 수 있습니다. 00_Spec.md에는 초기 대조표, 03_Results.md에는 실행 수량과 여섯 구도가 있습니다.
- 모바일 결과는 CPU 속도를 4배 늦춘 390 × 844 모사 환경에서 얻었습니다. 실제 휴대폰에 따라 달라집니다. 간략 모형이 보인 시점과 세부 모형이 완성된 시점을 나누어 기록했습니다.

## 매크로

tools/gpt_compare_poses.json은 기존 B4와 B3 자리를 유지하고 B2 여섯 곳을 추가한 표입니다. 게임의 tools/gpt_compare.py가 읽는 형식을 사용합니다. checks/poses.json에는 B2만 담았습니다. 순서는 [x, 층 바닥 기준 y, z, 방위각, 내려다보는 각, 화면 세로 m]이며 각도는 라디안입니다. 이 주소로 광고 기둥부터 확인할 수 있습니다.

[index.html?debug&level=B2&pose=293.824,1.18,-26.7,-1.57079633,0.27,8.4](index.html?debug&level=B2&pose=293.824,1.18,-26.7,-1.57079633,0.27,8.4)

## 구현과 수정

- src는 외부 모형, 조작과 빌드 코드입니다. B5/src는 지하 네 층의 공통 엔진입니다. levels에는 명세, 게임 코드와 원본 그림을 담았습니다. Three.js r147과 Pretendard, 기존 로고를 내장했습니다. 모바일 DPR 상한은 2입니다. 정적 굽기는 1배로 시작하며 느릴 때만 최저 0.75배까지 낮춥니다.
- B2는 139칸 전부 발렛입니다. 게임과 같이 개별 유도등은 없고 층 판은 실제 주차 위치로 계산합니다. 발렛 라운지와 기계실에 원본 dept_food.js를 함께 씁니다. 자동차와 사람은 기존 시범 경로를 이용합니다.
- B5/src/art8.js 상단의 **DIRECTORY**가 서 있는 안내판 목록입니다. null은 현재 층입니다. 원본대로 B5, B4, B3에 각 2개씩 있습니다. B2에는 이 안내판을 추가하지 않았습니다. 지정된 팝업 간판은 게임 기본 글씨 790건과 별도로 검증합니다. 그림 원본은 levels/art에 있습니다.
- **출구 방향판은 자리 대기**입니다. checks/latest.json에 마지막으로 내려받은 파일의 시각과 해시를 기록했습니다. 기존 출구 표지는 유지했습니다. B5/src/directions.js의 DirectionBoards.fit()이 levels/exit_rows.json의 해당 층 자료를 읽습니다. 승인된 배치가 없으면 표지가 생기지 않습니다.
- 자리 표는 B5, B4, B3, B2 키별 배열입니다. 각 행에 판 앞면 중심 x와 z, 정면을 향하는 단위 벡터 fx와 fz, 판을 정면에서 봤을 때 화살표 arrow(left 또는 right)가 필요합니다. y는 바닥에서 앞면 중심까지 높이, w는 폭, h는 세로입니다. 기본값은 각각 2.2 m, 2.7 m, 0.9 m입니다. 좌표와 방향에 기본값은 없습니다. 승인 자료를 반영한 후 src/build.py로 단일 파일을 다시 만들면 됩니다.
- 검사 자료는 이번 배포의 해시와 연결됩니다. 원본이나 표를 교체하면 바뀐 자료로 검사도 다시 실행해야 합니다.

### 문 제어

```js
await window.ready
await PARKING.open('B2')
const door = PARKING.doors.find(d => d.type === 'auto' && d.side === 'inner')
door.setOpen(0.5)
door.setOpen(1)
door.setOpen(0)
door.release()
```

setOpen은 0이면 닫힘, 1이면 열림입니다. release()로 기존 동작으로 돌아갑니다. 전실은 동일한 index의 outer와 inner가 한 쌍입니다. 반대쪽을 먼저 닫고 엽니다. B2 트임 6개는 문짝이 없습니다. 화장실 칸막이문 20개는 cabin입니다. 층을 바꾸고 나면 PARKING.doors에서 다시 찾으세요. PARKING.exit()는 지상으로 돌아갑니다.

### 빌드와 검사

Python 3.10 이상과 Node.js를 사용합니다. ZIP을 푼 폴더에서 실행합니다. 저장된 측정값 검증에는 외부 네트워크가 필요 없습니다.

```
python -B src/build.py
python -B checks/spec.py
python -B checks/original.py
python -B checks/drawings.py
python -B checks/pairs.py
python -B checks/compare.py
node checks/exit.cjs
python -B checks/verify.py
python -B checks/report.py
```

속도와 투영, 가림을 새로 측정하려면 Playwright와 브라우저가 필요합니다. PW_MODULE 환경 변수로 Playwright 모듈 위치를 지정할 수 있습니다. checks/ramps.py는 Node.js에서 게임 경사면을 생성하고 검사한 결과를 JSON으로 출력합니다. 이전 버전과 비교하려면 두 버전의 index.html이 있는 폴더를 순서대로 지정합니다. 아래 예시에서 ../r7은 이전 버전 폴더입니다.

```
node checks/run.cjs
node checks/run.cjs mobile
node checks/projection.cjs
node checks/visibility.cjs
node checks/geometry.cjs ../r7 .
node checks/book.cjs
python -B checks/verify.py
python -B checks/report.py
```

이 스크립트는 수치를 측정하며 화면 사진을 수집하지 않습니다. 일반 실행은 무거운 진단을 생략하고 ?debug에서 전체 검사와 시점 도구를 활성화합니다.
