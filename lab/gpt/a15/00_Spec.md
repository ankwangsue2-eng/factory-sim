# AN’s 백화점 15차 · 지하 2층 발렛

압축을 풀고 **lab/gpt/a15/index.html**을 엽니다. 백화점에서 지하 2층을 선택한 뒤 E-14에서 E-24 사이를 확대하면 여덟 대가 보입니다. 실행 파일 안에 경량화한 차량을 모두 넣었습니다. 인터넷이나 원본 모델 파일이 필요하지 않습니다.

- [비교 사진 8장](R15_Comparison.pdf)과 [화면 크기에 맞춰 보는 비교판](compare/index.html)
- [수정 내역과 검사 결과](02_Report.md)
- [차량별 교체 내역과 삼각형 수](00_Vehicles.md)
- [모델·사진 원작자, 라이선스와 순정 색 자료](01_Credits.md)
- [휴대폰에서 직접 재는 선택 도구](checks/phone15.html)

## 14차와의 차이

실행 소스에서 달라진 파일은 **B5/src/valet14.js** 하나입니다. 기존 주차 엔진이 부르는 이름은 유지했습니다. 14차에서 코드로 생성하던 발렛 차체를 없애고, 외부 GLB에서 추출한 위치·법선·UV·재질·인덱스를 이 파일에 넣었습니다. B2에 들어갈 때만 발렛 장면을 만들며, 카메라가 가까워질 때 필요한 정밀 모형을 풀어 씁니다. 정차 목록, 주차선, 건물과 다른 층은 그대로입니다.

## 다시 실행할 때

소스 재빌드는 a15에서 Python 3으로 `python -B src/build.py`를 실행합니다. `python -B checks/verify15.py`는 실행 파일과 모델, 비교 사진, 저장된 검사 자료의 일치 여부를 확인합니다. `node checks/bay15.cjs`와 `node checks/overlap15.cjs`는 배치를 다시 측정합니다. `node checks/integration15.cjs --compat`는 로컬 Playwright와 Chromium이 있는 Windows 기준 화면 검사입니다. 모형을 다시 만들 때 사용한 원본 GLB는 포함하지 않았습니다. 현재 경량화된 모델은 빌드 소스에 들어 있습니다.
