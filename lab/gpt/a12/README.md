# AN’S 백화점 12차

ZIP을 풀고 `lab/gpt/a12/index.html`을 여세요. 영상과 글꼴, 로고 및 3D 데이터가 이 파일에 들어 있어 로컬에서 실행할 수 있습니다. 사진과 비교판은 같은 폴더에 둡니다.

## 먼저 볼 곳

- `01_Compare.html`에서 수정 번호를 고르면 같은 자리에서 찍은 전후 사진이 나옵니다. 사진을 누르고 전·후 버튼이나 화살표 키로 번갈아 볼 수 있습니다. 마당·카페 사진에는 해당 카메라를 여는 링크가 있습니다.
- 건물을 화면 가운데 두고 확대하면 오른쪽에 층 선택이 나타납니다. 1층에서 매표소와 시네마 거리를 보고, 4D관과 3·4관을 전환할 수 있습니다. ‘안쪽 보기’에서 벽의 윗부분을 확인하고, ‘천장 보기’에서 조명 기구를 확인하세요.
- 4층은 마당과 테라코타 카페, 5층은 서재, 6층은 디저트, 7층은 노을 바입니다. 4층에서 밤으로 바꾸면 야외 영상을 볼 수 있습니다. ‘가볍게’는 굽기 해상도를 0.75배로 줄이고 동시 영상 수를 1개로 제한합니다.
- `00_Spec.md`는 26개 항목 대조표, `02_Report.md`는 점수와 미완료 목록입니다. `comparisons/boards`에 번호를 붙인 JPG 비교판이 있고, `comparisons/floors`에는 8~17층 추가 사진이 있습니다.

## 재현

이 폴더에서 Python 3.9 이상으로 `python -B src/build.py`를 실행하면 단일 파일을 다시 만듭니다. `python -B checks/verify12.py`는 동봉된 검사 기록, 미디어 및 사진을 대조합니다.

실제 재검사는 Node.js에서 `node checks/auditHalls.cjs`, `node checks/nav12.cjs`, `node checks/integration12.cjs` 순서로 합니다. 브라우저 검사는 Playwright가 필요합니다. `CHROME_PATH`로 실행 파일을 지정할 수 있습니다. 전후 재촬영에는 옆 폴더 `../a11/index.html`과 sharp도 필요합니다. `node checks/capture12.cjs --before`, `node checks/capture12.cjs`, `python -B checks/folio12.py`, `node checks/plates12.cjs` 순서입니다. 사진 파일만 보려면 이 과정은 필요 없습니다.

`cinema/sources/R12`에 이번 지시와 명세, 스케치 및 공간표 적용본을 넣었습니다. `cinema/package11.py`와 일부 함수명에 남은 11은 빌드 호환을 위해 유지한 기존 이름입니다.
