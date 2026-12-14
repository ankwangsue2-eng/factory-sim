# AN’S 백화점 · 13차

1. 압축을 풀고 `lab/gpt/a13/index.html`을 연다. 모형과 영상·글꼴이 한 파일에 들어 있다.
2. 건물 가까이에서 오른쪽 층을 선택한다. 바닥 위 1.8m에서 자른 단면이 나온다. `안쪽 보기`와 `천장 보기`를 전환하거나 `둘러보기`로 세부 시점을 순회한다. 고정 시점에서 드래그하면 자유 조작으로 돌아온다.
3. `01_Compare.html`에서 사진을 누르면 원본이 열린다. 비교 자료는 `comparisons`를 함께 둔다. 휴대폰에서는 `comparisons/boards`의 번호별 JPG를 바로 볼 수 있다.
4. `00_Spec.md`는 수량·위치 대조, `02_Report.md`는 측정 환경·점수·한계다. 자동 검사 결과는 `checks/r13.json`에 있다.

## 재현

이 폴더에서 Python 3로 `python -B src/build.py`를 실행하면 같은 `index.html`이 생성된다. `python -B checks/verify13.py`는 프레임·좌표·성능 검사 결과를 대조한다. 원본 좌표만 확인하려면 `python -B checks/wc13.py`를 쓴다.

Node.js에서 `node checks/gate13.cjs`, `node checks/upper13.cjs`, `node checks/decor13.cjs`, `node checks/yard13.cjs`, `node checks/nav13.cjs`로 독립 검사를 할 수 있다. 사진 재생성에는 Playwright와 sharp가 필요하다. `CHROME_PATH`에는 로컬 테스트용 Chromium 계열 실행 파일을 지정한다. `node checks/capture13.cjs --software`와 `node checks/integration13.cjs --compat`는 인터넷 연결을 차단한 채 전체 모형을 로컬에서 실행한다. 12차 원본까지 다시 찍을 때만 이웃 폴더 a12와 `--before`가 필요하다.

비교판은 `python checks/folio13.py`와 `node checks/plates13.cjs` 순으로 생성한다. 명세·그림·영상의 원출처는 사용자가 지정한 factory-sim 저장소다. 과거 명세는 변경 이력 확인용으로 보관했다.
