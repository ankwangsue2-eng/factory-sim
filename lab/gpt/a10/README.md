# AN’S 백화점 10차

압축을 풀고 `lab/gpt/a10/index.html`을 엽니다. 실행은 이 파일 하나로 가능합니다. 건물을 확대하고 오른쪽에서 **지하1**을 선택합니다. 외부와 지하 2~5층은 9차와 같은 방식으로 둘러볼 수 있습니다.

[네 곳 전후 사진](03_Before_After.jpg)　[같은 각도 비교판](01_Compare.html)　[대조표](00_Spec.md)　[검사 보고서](02_Report.html)

비교판에서는 이전·다음 또는 방향키로 위치를 고릅니다. **겹쳐 보기**를 누른 다음 경계를 밀어 차이를 확인합니다. **이 위치에서 3D 열기**를 누르면 해당 층과 각도로 바로 이동합니다. 비교 사진 원본 38장은 comparisons 폴더에 있으므로 비교할 때는 폴더 구성을 유지하세요.

| 위치 | 바로 보기 |
|---|---|
| 12m 배식대 | [전체](01_Compare.html#line) · [배식 줄](01_Compare.html#queue) |
| 36개 식탁 | [위에서](01_Compare.html#grid) · [의자](01_Compare.html#chairs) |
| SE 계단 | [위에서](01_Compare.html#core) · [방화문](01_Compare.html#door) |
| 델리 | [이동 전후](01_Compare.html#market) · [새 매대](01_Compare.html#counter) · [조리실](01_Compare.html#prep) |

## 소스

B1에 10차 방·경계·코어 데이터와 각 공간의 모형 생성 코드가 있습니다. 작성 기준으로 쓴 9차 도면과 매장표는 당시 상태로 남겼습니다. 최신 좌표는 B1/B1.js, B1/B1_walls_doors.json, B1/B1_signs_objects.json, B1/placements.json에 있습니다. 원래 벽과 문, 그림 위치는 checks/R9에 있습니다. 9차와 10차의 실제 게임 생성 결과 차이는 checks/changes.json과 checks/preserve10.json을 참고하세요.

세부 모형과 그림자가 이미 생성되어 있습니다. 재빌드는 이 폴더에서 Python 3.9 이상으로 `python -B src/build.py`를 실행합니다. 정지 장면 비교는 `index.html?debug&level=B1&pose=338.25,0.85,33,0,1.568,19.9` 형식으로 엽니다. pose는 X, 바닥 기준 Y, Z, 방위각, 하향각, 화면 높이입니다. 단위는 m와 라디안입니다.

## 검사 재현

Node.js 22 이상과 Python으로 같은 소스에서 검사와 실행 파일을 재생성할 수 있습니다.

```sh
node checks/survey10.cjs
node checks/stairs-audit.cjs
node checks/deli-audit.cjs
node src/foodPack.cjs --verify
node src/light9.cjs
python -B src/build.py
python -B checks/verify10.py
python -B checks/folio.py
```

새로 모델을 바꿀 때는 `node checks/survey10.cjs --extract`로 벽·문·표지 자료를 추출하고 `node src/foodPack.cjs`로 다시 압축합니다. 위의 재현 검사는 배포한 빌드와 사진, 측정값의 해시를 확인합니다. 이후 다른 버전에 맞춰 검사하려면 변경 사항을 검토하고 그 빌드의 측정값을 새로 만들어야 합니다.

- `node checks/preserve10.cjs`는 옆 폴더의 a9 원본과 영역 밖 변경을 검사합니다. 9차 원본은 별도이며 기존 측정 결과를 함께 넣었습니다.
- `node checks/run10.cjs`와 `node checks/run10.cjs mobile`은 오프라인 PC·휴대폰 모의 측정입니다. 로컬 Playwright와 호환 브라우저가 필요합니다. 수치는 환경에 따라 달라집니다.
- `node checks/render10.cjs a9`와 `node checks/render10.cjs a10`은 각 실행 파일의 3D 캔버스에서 같은 시점으로 출력합니다. `node checks/sheet10.cjs`는 sharp와 맑은 고딕으로 비교 사진을 묶습니다. `node checks/photo10.cjs 경로`는 최적화 전 동일한 지하 1층의 원본 렌더링 폴더를 따로 받아 대조합니다. 배포본에는 이 중복 모형 대신 검사 결과를 담았습니다.
