# 18차 소스와 재검사

실행에는 별도 설치가 필요 없다. 압축 해제 후 a18 폴더 전체를 유지한다. 아래 명령은 수정하거나 다시 검사할 때만 사용한다. 작업 기준은 lab/gpt/a18이다.

- 빌드 명령은 python -B src/build.py 이다. Python, Pillow의 WebP 지원, Node.js를 사용하는 제작 환경에서 실행한다. 산출물 index.html과 packs를 함께 갱신한다.
- node tools/audit_doors18.cjs 로 지상 출입구를 확인한다.
- node tools/qa18/current-checkView.cjs 와 node tools/qa18/current-check-overlap.cjs 로 단면과 집기를 확인한다.
- node tools/qa18/bathcheck.cjs 로 화장실, node tools/qa18/verifyLift.cjs 와 node tools/qa18/verifyLiftCinema.cjs 로 승강로, node tools/qa18/audithall.cjs 로 관객 이동을 확인한다. 일부 검사는 checks의 기존 기록을 갱신한다.
- 브라우저 시험은 로컬 Playwright와 대응 브라우저가 있는 경우에만 실행한다. node tools/qa18/full.cjs 로 전 층을 순차로 연다. node tools/qa18/mobile.cjs v7_http v7-valet_http v7_http_slow v7-valet_http_slow 로 지연 조건을 비교한다. node tools/qa18/mobile.cjs fail_http fail_http_valet hang gpu lose_http 는 의도적으로 실패 상황을 만든다. 브라우저 재측정 파일은 tools/qa18/repeat에 남는다. 브라우저 버전과 그래픽 옵션에 따라 수치는 달라진다.
- 57번은 본판 소스 트리와 분리했다. tools/57_main.patch는 변경 예시다. python tools/exclude_esc18.py 경로/docs/dept/tools/build.py 를 실행하면 차이만 보여 준다. 해당 조건이 하나일 때만 --apply 옵션으로 바꿀 수 있다. 두 방법을 중복 적용하지 않는다.
- 촬영값은 checks/poses18.json에 있다. 예를 들어 index.html?debug&level=B4&pose=347.29,0.86,50.65,-0.93,0.78,8.85 로 60번을 볼 수 있다. 저장된 구도에는 층과 애니메이션 시간도 포함된다.
