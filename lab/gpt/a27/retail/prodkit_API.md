# prodkit.js — 상품·진열장 부품 공장 (p80 시범, three.js r147 전용)

처음 쓰는 사람용 한 줄: **상품을 하나씩 모델로 만들지 않고, "모양 틀 몇 개 + 숫자표(진열표)"로 InstancedMesh에 찍어 낸다.** (남산 디오라마 방식, `lab/gpt/spec/남산디오라마_분석.md`)

파일
- `prodkit.js` — 부품 공장(이 문서). 장면·층을 모름. `window.PRODKIT`.
- `tables.js` — 시범 3곳 진열표(숫자표). `window.P80_TABLES`.
- `apply.js` — a15 층(B1·1F)에 끼우는 쪽. 옛 진열장 지우기(삼각형 잘라 내기) + 새 진열장·상품 넣기. `window.P80`.
- `index.html` — a15 실행 파일을 흘려 받아(스트리밍) 차례로 실행하는 껍데기. a15 폴더는 안 고침.

## 1. 만들기
```js
const kit = PRODKIT.create(THREE, {seed: 9})   // seed: 색 흔들기·배치 난수 고정
```

## 2. 기본 도형 (모두 BufferGeometry, 바닥 가운데가 원점, +Z가 앞. box·cyl·tube·panel은 1 m 단위 → 인스턴스 s로 크기, wine*는 실제 m)
`kit.geo(name, lod)` — lod: `0`=가까이, `1`=중간, `2`=멀리. 같은 이름·LOD는 한 번만 만들고 다시 씀.

| 이름 | 무엇 | LOD0 / 1 / 2 삼각형(대략) |
|---|---|---|
| `box` | 1×1×1 상자 | 12 / 12 / 12 |
| `wineGlass` | 와인병 유리(보르도 750 mL: 높이 0.25 + 캡, 지름 0.075, 둥근 몸통·어깨·목) | 70 / 36 / 8 |
| `wineCap` | 와인병 캡(포일, 0.244~0.300) | 20 / 8 / 없음 |
| `wineLabel` | 몸통 앞쪽 띠(라벨, 아틀라스 칸) | 8 / 4 / 없음 |
| `cyl` | 원기둥(병·팩트·뚜껑) | 48 / 32 / 16 |
| `tube` | 튜브(위 납작 크림프, 아래 캡은 cyl) | 60 / 24 / 12 |
| `boxC` | 가운데가 원점인 상자(기울인 가새) | 12 |
| 사용자 `kit.define(name, lod=>geometry)` | 예: `pallet`(상자 10개 합친 한 모양 = 120 / 12) | |
| `panel` | 앞면만 있는 판(라벨·거울·조명 띠) | 2 / 2 / 2 |

## 3. 인스턴스 묶음 (그리기 1번 = 재질 1개)
```js
const batch = kit.batch({
  name: 'wine-wall-glass',     // 이름(검사·디버그용)
  parts: [                     // 같은 물건의 부품들: 부품마다 InstancedMesh 1개(LOD마다 따로)
    {geo:'wineGlass', mat:'glass'},
    {geo:'wineCap',   mat:'foil'},
    {geo:'wineLabel', mat:'label', atlas:'wine'}],
  items: [ {p:[x,y,z], r:ry, s:[sx,sy,sz], color:'#3b4a2e', color2:'#7d1f2b', slot:3, shadow:false}, … ],
  lod: [6, 20],                // 화면 세로(m) ≤6 = LOD0, ≤20 = LOD1, 그 위 = LOD2 (아래 5장)
  chunkKey: it=>it.unit,       // (단계 4) 진열장 하나 = 한 덩어리(화면 밖 빼기). 없으면 chunks·chunkAxis로 나눔
  midChunks: 3,                // 중간 LOD 덩어리 수(기본 1)
  spot: 'wine', role: 'product' // userData.p80 = {spot, role} 로 붙음
})
scene.add(batch.group)
batch.setLod(h)                // 화면 세로(m)를 넣으면 LOD를 바꿈. 바뀌었으면 true
batch.triangles(lod)           // 그 LOD에서 그리는 삼각형 수
batch.dispose()
```
- `color` = 부품 0(몸통) 색, `color2` = 부품 1(캡 등) 색. 없으면 재질 기본색.
- `slot` = 라벨 그림 칸 번호(아틀라스). 라벨 부품은 칸마다 UV를 옮기는 작은 셰이더(onBeforeCompile, r147에서 시험함)를 씀 → 라벨 종류가 많아도 그리기 1번.
- 상품 실시간 그림자 끔(castShadow=false, receiveShadow=false).

재질 이름: glass(좁은 반짝임)·foil·matte·satin·gloss·metal·glow·mirror·film(랩, 반투명)·upright(랙 기둥 구멍 줄 그림).

## 4. 색 흔들기
```js
kit.jitter('#5a1f2b', {h:0.015, s:0.06, l:0.05})   // → '#rrggbb' (seed 고정 난수)
kit.pick(palette, prevList)                        // 같은 색 4개 연속이 안 나오게 고름
```

## 5. LOD 기준 (왜 '화면 세로'인가)
a15 B1·1F 카메라는 **직교 카메라**(멀어져도 크기가 안 변함)라 "카메라 거리" 대신 **화면 세로 길이 h(m)** 로 나눈다. 회의 기준 6 m / 20 m를 그대로 h 6 m / 20 m로 씀(직교 h 6 m ≈ 원근 45° 카메라 약 7 m 거리와 같은 크기).
- h ≤ 6: LOD0(진짜 두께·모양) / 6 < h ≤ 20: LOD1 / h > 20: LOD2(상자 한 개 수준, 캡·라벨 없음).

## 6. 라벨 아틀라스 (가짜 영어 이름, 광수 12/15 10:54 OK)
```js
kit.atlas('wine', names, style)   // 1024×512 캔버스, 8×4 = 32칸. names = 짧은 가짜 영어 이름 목록
```
- 제미나이 그림이 오면 `kit.atlasImage('wine', img)`로 같은 칸 배치 그대로 바꿔 끼움.

## 7. 진열장 (tables.js가 부름)
진열장은 apply.js의 `buildWine / buildRack / buildCosme`가 진열표 숫자로 상자(`kit.boxes`)를 찍어 만든다(재질마다 그리기 1번).
- 와인 벽(2 m 단 ×4: 나무 옆판·가운데 칸막이·선반 5단·가격 띠·LED 띠·걸레받이·위 머리판)
- 와인 섬(2.4×1.0 계단식 3단 양면 + 금색 테·가격 띠)
- 화장품 벽(화장품 1 = paleyne: 아이보리 몸체·로즈 하부장·로즈골드 테·뒤 조명판·유리 선반 3단·립스틱·틴트·쿠션·튜브·크림·돌 상판·테스터 판·탁상 거울·간판)
- 팔레트 랙(파란 기둥·가새·주황 보·데크·바닥 받침·끝 보호대·나무 팔레트·종이 상자)

## 7-1. 옛것 지우기
a15 B1은 모양이 굳혀져(한 덩어리) 있어서, 진열표 `cut` 상자 안에 가운데가 들어가는 삼각형만 잘라 낸다(`cutGroup`). 벽·바닥은 상자 밖이라 남음. 1F 화장품 벽은 빈 벽이라 지울 것 없음.

## 7-2. 껍데기(index.html) 바꿀 때
`python3 lab/gpt/p80/build_index.py` — a15 앞쪽 화면 틀(12 KB)만 복사하고 loader.js를 붙임. a15 스크립트 글자 바꾸기는 apply.js `PATCHES`(못 찾으면 `P80.errors`에 남음).

## 8. 검사용 (검사 직원 약속, 팀장 12/15)
```js
P80.spots            // [{id:'wine'|'cosme'|'rack', floor:'B1'|'1F', pose:[x,y,z,방위,내려다봄,화면세로m], box:[x0,y0,z0,x1,y1,z1]}]
P80.items(spotId)    // [{role:'product'|'shelf'|'fixture', box:[x0,y0,z0,x1,y1,z1], color:'#rrggbb', shelf:n}]  LOD0 기준
P80.stats()          // {floor, status(화면 글: 실제 그린 삼각형·그리기), added:{calls,triangles}(이 층에 넣은 것 전부, 화면 밖 포함)}
```
모든 InstancedMesh에 `userData.p80 = {spot, role}`.
