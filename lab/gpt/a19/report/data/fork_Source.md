# 원게임의 지게차

12월 15일 14:34~14:37에 원본 확인과 시험 렌더를 마쳤습니다. 내려받은 main ZIP에 기록된 커밋은 `6af47af404cb7cf0e80bd28360173098e030280c`입니다.

- [assets/mach_forklift.json](https://github.com/ankwangsue2-eng/factory-sim/blob/6af47af404cb7cf0e80bd28360173098e030280c/assets/mach_forklift.json)에는 Blender에서 내보낸 glTF 2.0 부품 12개, 도장과 금속 등 재질 16개가 있습니다. SHA256은 `ed1f8d704d838c000208c421776d666503f4dcd5a3015cc2fbf790d899263aa4`입니다.
- [machines.js](https://github.com/ankwangsue2-eng/factory-sim/blob/6af47af404cb7cf0e80bd28360173098e030280c/machines.js#L10-L69)는 환경 반사, 글씨와 휠을 담은 그림, 바퀴 4개와 마스트를 조립합니다. SHA256은 `8a5f8ed81806da251b93e1182885a2461ef7015134c33752e53a726fb7a1a0ee`입니다.
- [forklift.js](https://github.com/ankwangsue2-eng/factory-sim/blob/6af47af404cb7cf0e80bd28360173098e030280c/forklift.js)는 경로, 차체 회전, 짐 승강과 하역을 맡습니다. SHA256은 `d63a80e752832843cfd3b68acf44ecce1e33196c267feff03f6a389f4d62aafd`입니다.
- [index.html](https://github.com/ankwangsue2-eng/factory-sim/blob/6af47af404cb7cf0e80bd28360173098e030280c/index.html#L943-L952)의 마스트 위치와 회전등 재질을 썼습니다.

게임 전체를 띄운 화면 대신 원본 지게차를 따로 불러 밝은 바닥 위에 놓았습니다. 내장 glTF 좌표·면·노멀·UV와 재질을 로컬로 읽고 원게임 조립 함수를 그대로 실행했습니다. 조립 후 보이는 부분은 메시 42개, 삼각형 4,872개입니다. 원게임의 빛 색·방향·노출값을 유지하고 그림자 범위를 한 대에 맞췄습니다. 운전원과 짐은 제외했습니다.

| 사진 | 방위각 | 내려다보는 각 | 세로 폭 | 포크 방향 |
|---|---:|---:|---:|---|
| forklift1.jpg | 0.46 | 0.385 | 3.86 m | +Z |
| forklift2.jpg | 1.17 | 0.385 | 3.86 m | +Z |
| forklift3.jpg | 0.46 | 0.385 | 3.86 m | +X |
