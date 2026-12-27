# AN’S 백화점 수정 인수인계서 · 19.13

작업 기준은 `lab/gpt/a19` 폴더다. 19.13은 19.12 커밋 `91209b6c152d870e667ea51bb8f966a92e7a4107`에서 출발했다. 다음 차수에서는 **실제로 채택한 마지막 판**과 그 판의 소스·실행 팩을 한 쌍으로 가져온다. 교체한 파일명, 해시, 확정된 도면 번호를 남긴다. 이번 판을 그대로 사용할 때는 패치 적용 후의 해시가 기준이다.

## 1. 작은 수정의 순서

1. 바뀔 층, 매장 ID, 도면 좌표, 허용 오차, 건드리지 않을 층을 적는다. 입력 폴더를 보존하고 복제본으로 일한다. 사진으로 짐작한 크기보다 치수가 적힌 도면을 우선한다.
2. 무수정 빌드와 배포 파일의 SHA-256을 비교한다. 다르면 줄바꿈·Node 버전·그림 원본·빌드 진입점부터 확인한다. 비교용 원본은 다시 굽지 않는다.
3. 아래 표의 카메라로 기존 화면을 찍는다. 같은 매장 안에서 용도와 방향이 같은 부품의 원본 행, 함수, 재질, 바닥 그림자, 조명, 막힘 판정을 함께 찾는다.
4. 원본 행의 좌표·회전·치수·문구·그림 키만 필요한 만큼 바꾼다. 같은 물건을 늘릴 때는 기존 생성 함수를 다시 부른다. 위치가 바뀌면 등, 의자, 사람, 안내·충돌 범위도 같이 옮긴다.
5. 좌표를 검사하고 해당 층만 굽는다. 같은 시각과 구도로 원경·근경·폰 세로를 비교한다. 문제가 있으면 원본의 생성 규칙 또는 확정 배치를 고치고 다시 굽는다.
6. 변경 목록과 보호 파일 해시를 확인한다. 원본 복제본에 패치를 풀어 다시 빌드하고 배포 해시가 같은지 본다. 2명이 독립 시험한 경우, 양쪽 결과를 확정한 뒤 표를 맞춰 보고 채택한 한 벌만 다음 판에 넘긴다.

기존 물건 이동·복제·치수 조절·문구·동일 비율 사진 교체는 이 절차로 처리한다. 새 브랜드, 새 기구, 새 빛·재질이나 구조 변경은 한 곳을 먼저 설계하고 같은 구도에서 승인을 받은 규칙을 나머지에 적용한다. 색·치수가 같은지 검증할 수 있는 범위와 사람이 분위기를 판단하는 범위를 구분한다.

## 2. 좌표와 회전

| 기준 | 위치와 방향 | 확인할 값 |
|---|---|---|
| 백화점 도면 | m 단위. 동쪽이 +X, 남쪽이 +Z, 북쪽이 −Z, 위가 +Y | B1의 렌더 좌표는 바닥 Y=0. 층 높이 −5를 소품에 다시 더하지 않는다. |
| B1/r1910의 fr | 로컬 가로 u, 앞 v. `X=x+u cos a−v sin a`, `Z=z+u sin a+v cos a` | 0은 남향, +π/2는 서향, π는 북향, −π/2는 동향. 각도는 라디안. |
| B1 확정 배치 | `[방,종류,이름,X,Z,평면폭,평면깊이,a,기존속성,막힘,…]` | 평면폭·깊이는 월드 축의 점유 범위. food1911은 10·11·12번 인덱스에 로컬 L,D,항목 번호 k가 있다. |
| B1 컴파일 결과 | B의 y는 밑면, 굽고 나면 인스턴스 행의 y는 중심 | `[X,Z,Y중심,w,d,h,색정수,a,벽표시,최대화면높이,…]`. Three 행렬의 Y회전은 -a. |
| 영화관·지상 PLAN | 로컬 x는 동쪽, y는 북쪽. `X=260+x`, `Z=18−y` | EX1912(20.24,12.60)는 백화점(280.24,5.40). 영화관 각도 +π/2는 동쪽. B1 각도와 부호를 확인한다. |
| 지상 도면 | `zones`·`cores` 윤곽은 PLAN, `doors` 등 백화점 좌표 행도 함께 존재 | 같은 층의 1개 문 중심과 벽 양끝을 대조하고 변환한다. 변환을 두 번 하지 않는다. |
| 주차선·횡단선 | 긴 축이 X면 표의 회전 0°, Z면 90°. 축 z는 건너는 방향이 Z | B1의 기존 가로 줄은 X와 나란하다. 동측 꺾임의 축 x만 반대다. |

로컬 직사각형 L×D의 점유 폭은 `|cos a|L+|sin a|D`, 깊이는 `|sin a|L+|cos a|D`다. 대각선에서는 이 범위로 후보를 거른 다음 실제 네 꼭짓점 다각형으로 재검사한다. 맞닿은 두 탁자의 경계선은 면적 겹침에서 제외한다.

## 3. 팔레트와 광원

| 용도 | 기준값 | 원본과 적용 |
|---|---|---|
| B1 가구 | 오크 #A88B6A, 호두 #5B4636, 브론즈 #A88B5E, 짙은 다리 #3A3836, 아이보리 #F4F1EA | `B1/r1910/build.cjs`의 oak, walnut, bronze, leg, ivory |
| B1 금속 | 강판 #C8C8C4, 금속 #A6A6A2, 주방 상판 #CAD4D4, 니켈 #949E9F | 일반 면은 Lambert. 금속 경계에 얇은 밝은 림과 어두운 이음부를 둔다. |
| B1 직원 공간 | 칸막이 #ACC1BF, 도기 #FCFBF4, 손잡이 #B6B9B7 | `rooms1911.inc.js`의 shower, ceramic, silver |
| B1 홀 | 기본 #E3DED4, 식품관 #D8CBB6, 식탁 구역 #E8DDD0, 테두리 #6D5941 | 바닥 Y=0.003, 밝은 면 0.004, 윤곽 0.005부터 폭 0.062·두께 0.002 |
| B1 주차 | 보행 띠 #6792A6(지하 2~5층과 같은 청회색으로 보임), 횡단 줄 #F2F4F7 | 띠 Y=0.009, 횡단 줄 0.011. 동색의 다른 도색은 일괄 치환하지 않는다. |
| 식탁 조명 | 바닥 빛 #FFD9A8, 타원 2.32×1.68, 세기 0.42. 발광판 #FFDBAC | 매단 등 하부 2.187, 반지름 0.177, 갓 반지름 0.197, 천장 3.60 |
| B1 환경 | 반구 위 #F4F7FF, 아래 #8896AD, 0.59. 주광 #FFECD3 0.91, 테두리광 #BCDFFF 0.21 | `market.template.js`의 sun (5,8.2,−4), rim (−6,3,4). 바닥 밝기·접지는 2048² 필드. |
| 1층 영화관 | 검정 #1C1D21, 짙은 벽 #23252A, 금속 #8E949C | `cinema/passages.js`의 cinema199. `cinema/kit.js`의 glass 기본 투명도 0.25 |
| 1~6층 패션 | 크림 #F6F0E5, 리넨 #E1D7C3, 우유색 #FFFCF4, 잉크 #25262A | `retail/fashion19.js`의 identities에서 해당 층과 매장 번호의 두 색과 로고를 찾는다. |
| 상층 집기 | 아이보리 #F3ECDE, 오크 #B78A5F, 브론즈 #A58352, 스틸 #B2BEC1 | `retail/upper.js`의 반복 물체 공통 Phong 광택 31, 반사색 0x211F1B |
| B2~5 참조 | 주차 #58606A, 거칠기 0.55, 금속성 0.05, 4000K, 150 lx. 로비 #D8CFC0, 0.42, 0.04, 3000K, 300 lx | `levels/parking1910.py`의 finishes 설계값. 화면에서 실측한 조도와 구분한다. |

r147의 `src/engine.js`는 출력에 sRGBEncoding을 쓴다. B1 배치 색은 #RRGGBB를 숫자로 저장하고 런타임의 material에서 선형색으로 한 번 바꾼다. 영화관은 linear11, 기존 사진은 R19Art가 담당한다. 이미 바뀐 색을 다시 변환하면 짙어진다. B1 유리는 opacity 0.102와 depthWrite=false, glow는 기본 발광 재질을 사용한다. 소품 하나를 맞추려고 전역 노출·광원·톤을 조절하지 않는다.

## 4. 치수와 조립 단위

| 조립품 | 값 | 함께 확인 |
|---|---|---|
| 4인 탁자 | 1.20×0.80, 상판 0.700~0.745 | 두 개를 묶음 중심 X±0.60에 둔다. 두 가운데 모서리의 틈은 0이다. |
| 의자 | 점유 0.43×0.44, 좌판 0.430~0.486 | X는 묶음 중심에서 −0.9, −0.3, +0.3, +0.9. Z는 ±0.625. 북쪽 줄은 0°, 남쪽 줄은 180°다. |
| 직원 상판 | 개구 0.760, 기본 틈 0.004, 경로 검사 0.712 | 일반 상판 높이·두께 0.903·0.061, 계량대 0.850·0.045, B1-12 계산대 0.922·0.042, 시식대 0.840·0.040 |
| 국솥 | 지름 0.830, 깊이 0.400, 받침 0.360, 하단 0.470, 상단 0.870 | 양측 축 높이 0.679. 솥 하단과 받침 사이 0.110은 비워 둔다. 작은 육수 솥은 설치 폭에 비례한다. |
| 물 시설 | 팝업 볼 0.40×0.34×0.20, 작은 손 씻는 장 0.45×0.40, 스쿱 장 0.75×0.60 | 앞 0.70, 수전 끝은 볼 내부 위. 장 안에 냉·온수와 트랩이 있다. 스쿱 통에는 연속 물줄기를 표시한다. |
| 샤워 칸 | 모듈 0.986×1.18, 반복 피치 1.000 | B1-43 각 줄 12칸. 소화기 전면 0.60, 실내 보행거리 20m 이내는 이 도면의 검사값이다. |
| 통로 | 가구 사이 1.20 이상, 대기 구역에서 1.80 이상, 영화관 EV 문 앞 1.50, 에스컬레이터 서측 하차부 3.00 | 식탁 위 에스컬레이터 밑면까지 2.30 이상. 안내도 앞은 사람과 가구가 가리지 않도록 별도 검사한다. |

## 5. 공용 부품 찾아 쓰기

예시는 해당 파일의 함수 안에서 인자가 어떤 순서로 들어가는지 보여 준다. 이미 있는 행을 옮길 때는 예시 호출을 추가하지 않는다. 수치를 생략한 선택 인자는 해당 함수의 기본값을 쓴다.

### 5.1 B1 바닥과 고정 집기

이 표의 파일은 모두 `B1/r1910/build.cjs`다. `fr`로 만든 로컬 좌표계를 g라 한다. 도형의 높이는 밑면부터 잰다.

| 함수와 주요 인자 | 예시 | 쓰는 곳 |
|---|---|---|
| `fr(x,z,a)`, `g.P(u,v)` | `fr(300,13,0).P(.6,-.625)` | 중심과 회전으로 자식 좌표 변환 |
| `B(x,z,y,w,d,h,c,a,k,F,ls)` | `B(300,13,.7,1.2,.8,.045,oak)` | 상자. k는 배치, F는 벽 연동 표식, ls는 표시할 최대 화면 세로 m |
| `g.B(u,v,y,w,d,h,c,k,F,ls)` | `g.B(0,.02,.1,.4,.03,.7,oak)` | 회전하는 몸체와 함께 가는 판 |
| `cyl(x,z,y,r,h,c,k,l)`, `g.C(u,v,y,r,h,c,k)` | `g.C(.1,0,.85,.025,.13,steel)` | 다리·수전·병. r은 반지름 |
| `rod(x,z,y,u,v,Y,r,c)` | `rod(300,13,.1,300.2,13,.5,.012,steel)` | 봉의 양 끝과 반지름 |
| `line(x,z,X,Z,y,d,h,c,k,F,ls)` | `line(298,2,299,2,.005,.062,.002,edge)` | 수평 띠, 윤곽 |
| `surface(kind,pts,c,n,F)` | `surface('prop',[[0,0,0],[0,0,1],[1,0,0]],steel)` | 꼭짓점은 Three 순서 X,Y,Z. 법선과 표면 방향을 확인 |
| `rect(x,z,X,Z)`, `plane(p,y,c,kind,holes)` | `plane(rect(298,1,299,2),.004,'#E8DDD0')` | 평면 다각형. 내부 빈 곳은 외곽 고리 다음에 둔다. |
| `shade(x,z,w,d,opacity,angle)`, `spot(x,z,w,d,c,n,a)` | `shade(300,13,1.2,.8,.16)` · `spot(300,13,2.32,1.68,'#FFD9A8',.42)` | 접지와 등 아래 빛. 기존 table과 pend가 이미 호출한다. |
| `chair(x,z,angle,c)`, `table(x,z,w,d)` | `chair(300.3,12.375,0,walnut)` · `table(300.6,13,1.2,.8)` | 실제 배치를 할 때는 layout의 table·chair 행을 통해 호출 |
| `seatedAt(rec)` | `seatedAt(['B1-26','chair','의자',300.3,12.375])` | 같은 방에서 가장 가까운 탁자 모서리를 보고 앉게 함 |
| `desk(g,L,D,pos)`, `stock(g,L,D,y,lv,pal)` | `desk(g,1.82,.71,false)` · `stock(g,1.2,.42,.1,3,foods)` | 카운터와 상품 진열. pos=false는 별도 단말기를 쓸 때 |
| `pastries(g,L,D,y,warm,scale)`, `display(g,L,D,id,theme,extra)` | `pastries(g,1.1,.51,.91)` · 기존 매대에서 `display(g,L,D,id,theme)` | 해당 종류의 원래 색·간격 유지 |
| `cart(g,L,D,n)`, `truck(g)`, `sensor(x,z,a,L,count,kind)` | `cart(g,4,1,14)` · `truck(g)` · `sensor(300,-16.3,0,3.86,4,'출구')` | 카트, 대차, 도난 방지 센서 |
| `old(type,x,z,L,D,a,pal,rid,nm)` | `old('tasting',x,z,L,D,a,'GOODS',r)` | `B1/dept_food.js`의 기존 상품·집기 호출. segAt 경계에서 라디안을 도로 변환 |
| `text(t,x,z,y,w,h,a,fg,bg,layer,F)`, `floorTag(t,x,z,y,w,h,a,fg,bg)` | `text('소화기',x,z,.79,.24,.12,a,white,'#B33A32')` · `floorTag(t,x,z,.012,2.36,.32,a)` | 벽 글자·바닥 글자. 도면의 문구만 사용 |
| `image(t,x,z,y,w,h,a,layer,F)`, `suspended(key,x,z,y,w,h,a,c)` | `image('MAP',x,z,1.06,.84,.75,0)` · `suspended('MENU1',x,z,2.95,2.2,.35,a)` | 그림 키가 plates 또는 등록된 아틀라스에 있어야 한다. |
| `sign(t,x,z,y,L,H,a,c,fg)`, `signDoor(s,x,z,y,L,a,fg,bg)` | `sign('노을 마당',290,2.12,3.188,2.58,.42)` · `signDoor(s,x,z,2.56,1.2,a)` | 매단 글자와 문 위 이름 |
| `brassFrame(t,x,z,a)`, `vent(x,z)` | `brassFrame('S',300,15.6)` · `vent(288,2)` | 안내도·천장 그릴. 양면 안내도 앞을 비운다. |

### 5.2 B1 방·주방·출입문

| 파일 | 함수와 인자 | 예시와 주의점 |
|---|---|---|
| `rooms1911.cjs` | `put(id,t,n,x,z,L,D,a,properties)` | `put('43','shower','샤워 부스',366.9,-47.22,.986,1.18,0)`. 방 접두어는 함수 내부에서 붙인다. |
| 같은 파일 | `row(id,style,x,z,L,D,n,a,t,step)`, `bank(id,x,z,n,a)`, `pair(id,x,z,n,vertical)` | `bank('10',264.47,-26.91,4,E)`. 반복 사물함은 문 궤적과 양면 간격도 확인 |
| 같은 파일 | `basin(id,x,z,L,a,count,style)`, `screen(id,x,z,L,a,n,D)`, `wc(id,x,z,a,sex,L,D)`, `ur(id,x,z,a)` | `basin('43',364.09,-42.29,2.413,Math.PI,3)` · `screen('43',361.73,-42,2,E)` · `wc(id,x,z,a,'여')` · `ur(id,x,z,a)` |
| `rooms1911.inc.js` | `rooms1911fixture(q)`의 `b(dx,dz,y,l,dd,h,c,maxspan,k)` | `b(0,0,.1,.5,.03,.8,silver,30)`. 이 함수의 maxspan과 g.B의 k 순서는 다르다. |
| `food1911.cjs` | `put(r,n,x,z,L,D,a,k)`, `line(r,x,z,a,d,devices)` | `put(22,'shopPOS',318.17,21.21,1.2,.76,E)` · `line(14,x,z,0,.68,[['sink',1.2],['prep',1]])`. line의 첫 좌표는 시작 끝점이며 다음 기구까지 0.025를 더한다. |
| 같은 파일 | `staff(r,x,z,a)`, `gate(r,x,z,D,a)`, `addWater1913(layout)` | `gate(22,318.17,23.15,.7,W)`. 개구의 −u 쪽에 실제 카운터가 있어야 한다. 기존 확정 배치는 layout에서 편집한다. |
| `food1911.inc.js` | `bench(height,clr,top)`, `hood(width,v,depth)`, `pan(u,v,y,W,H,fill)` | `bench(.85,nickel,cold)` · `hood(1.72,0,.541)` · `pan(0,0,.85,.4,.32,coal)` |
| 같은 파일 | `wash(U,W,BW,BD,Y,style)` | `wash(1.01,.67,.40,.34,.85,'popup')`. U는 장 중심, W는 장 폭, BW·BD는 볼 안쪽, Y는 상단. hand·scoop·existing도 지원 |
| 같은 파일 | `tileRows(span,count,fn,off)`, `spread(w,d,nx,nz,fn,X,Z)`, `gn(u,v,y,W,H,nx,nz,pal)` | `tileRows(.8,3,u=>pile(u,0,.85,.07))` · `spread(.6,.3,4,2,(u,v)=>bottle(u,v,.85,red))` · `gn(0,0,.85,.64,.38,3,2,dishes)` |
| 같은 파일 | `tub(u,v,y,R,H,fill,clr)`, `bowl(u,v,y,R,color)`, `samples(k,u,v,Y)` | `tub(0,0,.85,.069,.12,cream,ivory)` · `bowl(0,0,.85,.071,green)` · `samples(4,-.42,0,.906)`. k는 메뉴 종류 |
| `market.template.js` | `B5.counters1913.states()`, `setAgents(rows)` | 각 행에 x,z,vx,vz,staff,gate,radius를 넣는다. gate는 G 번호를 포함한 완전한 ID다. 이전 위치는 매 틱 갱신한다. |

**직원 이동 연동** — 현재 B1 직원은 정지 모델이라 기본 상태는 전부 닫힘이다. 이후 직원 이동을 붙일 때는 지나려는 문 ID와 속도를 가진 직원을 게이트 앞까지 이동시킨다. 매 프레임 손님을 포함한 주변 사람 전원을 넘긴다. 위쪽 판과 아래 두 짝이 모두 열린 `clear=true`부터 문턱으로 이동한다. 다 지난 사람은 목록에서 지운다. `step`은 debug 모드 시험 전용이며 실제 장면은 render가 시간을 진행한다.

```js
const ctl = B5.counters1913
const g = ctl.states().find(row => row.id === 'B1-G09')
const staff = { x:g.x, z:g.z-.76, vx:0, vz:1, staff:true, gate:g.id, radius:.235 }
ctl.setAgents([staff])
// 실제 이동 루프에서는 위치와 속도를 계속 갱신하고 통과가 끝나면 ctl.setAgents([])를 호출한다.
```

### 5.3 지상·영화관·주차장

| 파일 | 함수와 인자 | 사용 예 |
|---|---|---|
| `cinema/kit.js` | `box(x,y,h,w,d,H,c,a,o)`, `cyl(x,y,h,r,H,c,n,rTop)`, `sphere(x,y,h,rx,ry,rh,c,n)` | `C.box(21,12,0,.3,.4,.9,coal)` · `C.cyl(x,y,.9,.04,.12,steel,12)` · `C.sphere(x,y,h,.2,.2,.1,coal)` |
| 같은 파일 | `bar(x,y,h,u,v,z,r,c,n)`, `wall(x,y,u,v,h,H,c,t)`, `obstacle(x,y,w,d)` | `C.bar(x,y,.9,u,v,.9,.02,steel)` · `C.wall(22.5,11.3,22.5,13,0,3.5,coal,.14)`. 벽은 자동 충돌 등록 여부를 확인한다. |
| 같은 파일 | `text(str,x,y,h,w,H,face,ink,bg)`, `art(name,x,y,h,w,H,face)`, `exit(x,y,h,face)` | `C.text(t,x,y,2.5,1,.2,'S')` · `C.art(key,x,y,1.4,.7,.5,'E')` · `C.exit(x,y,2.35,'S')` |
| 같은 파일 | `door(id,x,y,h,w,face,kind,neutral1911)`, `light(x,y,h,w,d,c,o)`, `ao(x,y,h,w,d,o)` | `C.door(id,x,y,0,1.2,'E','hall')` · `C.light(x,y,.01,2,1)` · `C.ao(x,y,.01,1,.5,.3)`. EX1912는 passages의 전용 portal을 유지 |
| `cinema/plan.js` | `shape11(C,contour,holes,h,depth,color)` | `shape11(C,outline,[],0,.018,coal)`. 두께는 h에서 아래로 내려간다. |
| `retail/fashion19.js` | `frame(x,y,a,W,D,shop,style)`, `b(x,y,z,w,H,d,col,lim,kind,ry,rx,rz)`, `c(…)` | `frame(x,y,a,W,D,shop,style)` 후 `b(0,.7,0,1.2,.04,.6,cream)`. 지상 1~6층. 여기서 두 번째 숫자는 높이다. |
| 같은 파일 | `model1910(shop,x,y,z,scale,yaw,tint,hand,carry,high)`, `branding(shop,x,y,z,W,H,angle,lim)` | `model1910(shop,x,y,z,1,yaw,tint)` · `branding(shop,x,y,z,W)`. 매장 이름·색·높이를 기존 shop에서 받는다. |
| `retail/upper.js` | `frame(x,y,a)`의 box, tube, art, bar, sub, ao, text | `frame(x,y,a).box(0,0,.74,1.2,.8,.04,oak)`. 7~11층과 16~17층에서 사용. u,v 다음이 높이 |
| `retail/prodkit.js` | `PRODKIT.create(T,{seed})`, `geo(name,lod)`, `batch({parts,items,lod})` | `kit.geo('wineGlass',0)` · `batch.setLod(8)`. 기존 이름, 아틀라스 slot, 묶음 재사용. 자세한 목록은 `retail/prodkit_API.md` |
| `retail/art19.js` | `R19Art.use(key)`, `R19Art.plane(parent,key,x,y,z,width,height,yaw)` | `R19Art.use('1F_쇼윈도_W2_HALVIQUE')`. 이미지 사각형을 바꿀 때 유효 화소·비율·해시도 갱신 |
| `levels/1910/furniture1910.js` | `cub(x,z,w,d,y,h,c,blk)`, `pay(x,z,nx,nz)`, `seat(x,z,nx,nz)` | `cub(x,z,.5,.3,0,.8,wo,true)` · `pay(x,z,0,-1)` · `seat(x,z,1,0)`. 출입 방향은 법선 벡터다. |

## 6. 입력과 다시 굽는 방법

아래 명령의 작업 폴더는 a19다. Python 3.12.16과 Node.js 24.24.0에서 이번 B1·1F를 검증했다. 사용자가 지정한 층만 실행한다. 이번 19.13에서 B2~5와 2~17층은 읽기 전용 대조만 했다.

| 대상 | 고칠 원본 | 명령과 결과 |
|---|---|---|
| B1 | `B1/r1910/layout.json`, `outdoors.json`, `mounts.json`, `build.cjs`, 두 inc.js, `market.template.js` | `python -B B1/r1910/rebuild.py` → `packs/market.js`와 `packs/retail-market.js`. 이번에는 market만 달라진다. |
| 1F와 영화관 | `cinema/*.js`, `src/layout198/floor-1F.json`, `src/*.tpl`, `retail/fashion19.js` | `python -B src/build.py`. 진입점은 19.12의 build1912.py다. 이번에는 commons만 달라진다. |
| B2, B3, B4, B5 | `levels/1910/plan_Bn.json`, `base_Bn.json`과 주차장 모듈 | `python -B levels/parking1910.py`가 B2~5 네 팩과 parking을 함께 만든다. 복제본에서 다른 층 차이를 검사한다. |
| 2~11F, 13~16F 도면 | `src/layout198/floor-nF.json`과 같은 이름의 .tail | 아래 단일 층 조립법 사용. 7·11·16층의 .tail도 보존한다. |
| 12F, 17F 도면 | 19.12에 별도 입력 JSON이 없어 배포 팩의 첫 JSON만 분리해 사용 | 아래 조립법의 추출 단계를 먼저 사용한다. 17층에는 뒷부분의 별도 데이터가 길게 남는다. |
| 2~6F 패션 | `retail/fashion19.js`와 층별 도면 | `python -B src/build.py`가 retail-fashion도 갱신한다. 실제 공유 범위가 1~6층이므로 코드 변경 시 f 조건과 해시·촬영 범위를 명시한다. |
| 7~11F, 16~17F 상층 집기 | `retail/upper.js` | 이 판은 `packs/retail-upper.js`와 바이트가 같다. 해당 층 집기 수정 때만 `python -c "import shutil;shutil.copyfile('retail/upper.js','packs/retail-upper.js')"` 후 구문과 전체 소비 층을 확인한다. |
| 공통 도형·그림 | `retail/prodkit.js`, `tables.js`, `catalogue.json`, `plates/`, `art19.js` | 일반적인 층별 위치 조절에서는 유지한다. 모든 그림을 묶는 compile19.py는 split18 문맥에서 쓰인다. 단독 실행용이 아니다. |

`src/build.py`에서 조립하는 이름은 commons, theatres, plaza, retail-fashion, floor-1F, r19-1F-2다. 이름에 1F가 없는 공용 팩은 다른 층도 읽는다. `src/build198.py`는 이전 버전의 해시를 고정해 둔 조립 코드다. 최신 진입점이 위층 도면까지 전부 재생성한다고 가정하면 변경이 화면에 나타나지 않는다. 레거시 전체 빌드는 별도 자료 복원용으로만 남겨 둔다.

### 지상 단일 층 도면 조립

19.12의 실제 팩에서 도면을 읽어 원본 복제본에만 적용하는 Python 예다. 먼저 write=False로 확인한다. 아래의 n은 대상 층으로 바꾼다. 2~11·13~16층은 원본 JSON이 있는 상태로 아래 조립식을 메모리에서 대조했다. 12·17층은 첫 JSON과 나머지를 분리했다가 다시 합쳐 원문 보존을 확인했다. 문과 집기 스크립트는 별개일 수 있다.

```python
from pathlib import Path
import json
n = 2
write = False
assert 2 <= n <= 17
src = Path(f"src/layout198/floor-{n}F.json")
out = Path(f"packs/floor-{n}F.js")
prefix = f"window.sectionFloors12[{n-1}]="
raw = out.read_bytes().decode("utf-8")
assert raw.startswith(prefix)
old, end = json.JSONDecoder().raw_decode(raw[len(prefix):])
tail = raw[len(prefix)+end:]
if src.exists():
    data = json.loads(src.read_text("utf-8-sig"))
    ext = src.with_suffix(".tail")
    if ext.exists():
        tail = ext.read_text("utf-8-sig")
else:
    assert n in (12, 17)
    data = old
    # 12·17층은 data의 지정 항목만 여기서 편집한다.
body = json.dumps(data, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
new = (prefix + body + tail).encode("utf-8")
print(n, "same" if new == out.read_bytes() else "changed")
if write and new != out.read_bytes():
    out.write_bytes(new)
```

실제 수정 전에 한 번, 수정한 뒤 한 번 실행한다. 도면에 `zones`만 손보면 `doors`, `access18`, `safety18`, `plan197.customerDoors`와 전면선이 어긋날 수 있다. 점포 1곳마다 출입구·직원 위치·안전 설비·점유 다각형을 함께 대조한다. 2~4층 신규 도면의 수량과 좌표는 그 차수의 배치표를 따른다.

### B1의 확정본과 중간 파일

- `layout.json`은 최종 자료다. marketRevision과 roomFitout의 19.11은 해당 변환을 마쳤다는 표식이다. fitout1913은 추가 변환이 끝났다는 표식이다. 기존 배치를 읽으면 변환 함수가 다시 좌석을 추가하지 않는다. 옛 생성 함수만 고치면 확정본에 반영되지 않는다.
- 19.12에서 복구할 때는 원본 layout을 복제하고 새 `revision1913.cjs`를 포함해 굽는다. 19.13에서 작은 좌표만 조정할 때는 확정 행과, 재현해야 하는 변환 규칙을 함께 관리한다. 표식을 지우고 중복 생성하지 않는다.
- `rebuild.py`가 임시 build.run.cjs를 조립하고 stats.json, food.gz, meta.json, records.json, 내부 packs를 만든다. 배포본은 a19 바로 아래 packs다. `B1/B1.js`, `B1/food.gz`, `src/foodScene.js`는 현재 B1 배포 입력이 아니다.
- 출력 첫 검사에서 recompiled with changes가 나오면 의도한 변경인지 먼저 확인한다. 새 배포 파일 SHA-256을 reference.json에 반영한 뒤 다시 구워 두 줄 모두 reference match를 확인한다. `node --check packs/market.js`, `node --check packs/commons.js`도 실행한다.
- 19.13은 19.12의 index와 loader를 유지했다. 같은 URL로 교체한 직후에는 캐시를 끄고 새로고침해 실제 응답의 해시와 B1의 `B5.counters1913` 유무를 확인한다.

## 7. 난수·번호와 보호 범위

- B1의 시작 seed는 20261216이다. 고정식은 `(Math.imul(1664525,seed)+1013904223)>>>0`이다. 같은 seed라도 앞에서 pick 한 번을 더 부르면 뒤의 의자·머리·옷 색이 바뀐다. 같은 물건의 좌표를 그 자리에서 고치고, 새 묶음은 끝에 추가한다. 19.13 좌석은 yard1913 표식으로 별도 seed 19130014를 쓰고, 기존 사람 채색 전에 원래 상태를 복원한다.
- 푸드홀은 묶음별 왼쪽 탁자부터 의자를 좌우·북남 순으로 찍는다. 기존 240번 다음에서 `(++chair*73)%240<93`을 이어 써 31명이 추가됐다. 지상 패션 PRODKIT은 1055+f, 상층은 211+f다.
- 기존 방 ID, stall 번호, 샤워 index, 점포 키, 메뉴 k, 문 ID, 아틀라스 key와 slot을 재번호하지 않는다. 19.13의 빠진 샤워 칸은 기존 23개의 순서를 유지하고 24번으로 추가했다. 상판 번호도 기존 gate 행 순서를 따른다.
- 보호 대상은 폴더 이름만으로 정하지 않는다. B2~5의 levels, B5, 전용 팩·그림과 2~17층의 floor 팩, layout198 원본·tail, 상층 집기·그림을 대조한다. 공유 코드에서는 허용한 층의 분기만 바꾼다. `src/lift18.js`, `cinema/service.js`의 승강로·에스컬레이터, 공용 엔진을 단순 가구 수정 때 움직이면 여러 층 정렬과 동선이 함께 달라진다.
- 쇼윈도는 bay ID → 매장 → 사진 키 → 실제 이미지 사각형 순으로 연결한다. `retail/case19.js`의 photos와 labels, `src/show18.js`의 campaign1912를 대조한다. 원본 위에 글자판을 덮거나 전역 아틀라스 순서를 변경하지 않는다.
- 사진 한 장을 교체할 때는 같은 비율과 키를 유지하고 해당 타일만 바꾼다. `retail/catalogue.json`의 사각형·그림 해시와 팩의 R19Art.receive 인수도 맞춰야 한다. 1층의 새 9장은 r19-1F-2, 기존 6장은 이전 팩들에 있다.

## 8. LOD와 폰 성능

직교 카메라의 여섯 번째 값은 화면의 세로 범위(m)다. 작을수록 크게 보인다.

| 부분 | 실제 기준 |
|---|---|
| B1 일반 상자 | 최대 변 0.09·0.22·0.36·0.65·1.00m 미만에서 기본 표시 한도는 각각 11·16·22·36·70m. 그 이상은 240m. 별도 ls와 면적별 추가 생략 조건이 우선한다. |
| B1 소품과 등 | 둥근 소품은 9.4m부터 성긴 망, 솥은 19m부터 12각 원통 근사. 천장 매달림은 고도각 0.99 미만, 세로 52m 미만이며 원경·낮은 사양 예외가 있다. 6×6m 셀과 화면 범위로 제외한다. |
| 패션·상층 | fashion19는 세로 9m와 34m, 1층 추가 축약 15·29m. upper는 8m와 30m. 일반 prodkit 예시의 6·20m는 각 호출에서 바뀔 수 있다. |
| 실제 폰 목표 | 30fps 이상이면 한 프레임 약 33.3ms 이내. 실제 기기에서 첫 진입과 안정화 후를 구분해 화면 이동·회전·확대와 3회 층 전환을 확인한다. |

이번 판의 비교 기준은 1200×800에서 정적 장면과 후처리·동작 패스 합계로 국솥 24회/24,206삼각형, 팝업 26회/25,546, 푸드홀 42회/98,620이다. 390×844 세로 구도 여섯 곳의 정적 패스 최댓값은 31회와 40,032삼각형이었다. 이 값은 장면별 회귀 대조용이다. 기기·브라우저가 달라지면 같은 구도를 다시 잰다. 작은 작업은 같은 재질의 기존 배치에 넣고, 호출·삼각형 수가 늘면 어느 부품과 구도 때문인지 보고한다. 상판 54개는 화면에 보이는 물체만 한 배치로 그린다. 폰 실기기 속도는 따로 측정한다.

## 9. 표준 촬영값

지하 1층은 `[X,Y,Z,방위각,고도각,세로m]` 순서다. 회전 두 값은 라디안이다. 1200×800, 배율 1, 일시 정지, 시각 인수 0.97로 맞춘다. 같은 폰을 비교할 때는 390×844를 별도 사용한다. 사진 묶음의 poses.json에는 전체 값이 있다.

| 대상 | 카메라 배열 |
|---|---|
| 직원 통로 | [267,0.35,11,-0.52,1.13,15.2] |
| 주차장 서쪽 | [261,0.28,46.5,0,1.54,13.8] |
| 주차장 동쪽 | [368.25,0.25,43.25,0,1.5,19.3] |
| 솥 4대 | [354.2,0.75,25,0,0.84,5.3] |
| 샤워 칸 | [367,0.8,-47,0.25,0.82,4.7] |
| 상판 G09 | [286.692,0.76,-6.33,0.53,0.77,2.45] |
| 팝업 볼 | [286.803,0.9,-7.93,0.37,1.08,1.39] |
| 푸드홀 전체 | [300,0.46,4.72,0,1.566,25.2] |
| 푸드홀 아래 줄 | [299.5,0.4,11.44,0,1.41,24.1] |
| 1층 EX1912 | [280.4,1.45,5.8,-1.025,0.51,4.22]. inside=true, reach=2.47, 비상 모드 |

브라우저에서 `index.html?debug=1`을 연 다음 검사용 콘솔에서 예를 들어 아래를 수행한다. 촬영과 계측은 원본과 결과에 똑같이 적용한다.

```js
await window.ready
await enterFloor('B1')
paused = true
armed = false
view = -2
follow = null
const p = [300, .46, 4.72, 0, 1.566, 25.2]
setPose(p)
const frameInfo = B5.shot(p, .97)
console.log(B5.quality.errors, frameInfo.base, frameInfo.moving)
```

## 10. 검사와 합격 기준

1. 지정 위치와 치수의 차이는 0.010m 이하로 한다. 회전은 같은 로컬 기준에서 360° 주기를 제거하고 방향과 실제 모서리를 확인한다. 색·재질·그림 키와 개수는 같아야 한다. 좌우 대칭인 직사각형도 의자 앞뒤는 구분한다.
2. 사진 묶음의 검사 폴더에서 `python verify1913.py <a19경로>`를 실행한다. 먼저 B1을 빌드해 stats.json과 food.gz를 만든다. Python의 shapely 2가 필요하다. 배치 행, 구운 면의 색과 면적, 가구·사람 겹침, 통로, 소화기, 물 시설, 솥 등을 검사하고 B1.json을 쓴다.
3. B1을 연 상태에서 counter-test.js에 있는 함수를 호출하면 54개 상판에 정지, 손님, 통과 의도, 접근 거리, 양방향 개방, 사람 감지, 복귀를 시험한다. `debug=1`에서 쓴다. 정지 화면은 모두 0°여야 한다.
4. `node regression/run.cjs <a19경로> --built`로 1층과 영화관의 기존 열 가지 검사를 실행한다. 의자 방향, 사물함, 선반, 문 앞, 주차장 출구, 횡단보도, 초록 화살표, 화장실 칸, 에스컬레이터, 직원 출구를 포함한다. 이 검사만으로 B1까지 통과했다고 판단하지 않는다.
5. 1층에서 ground.js를 호출해 4개 관 8석의 왕복과 사진 15개를 확인한다. 3관 리프트는 출발 정류장에 도착한 다음 이동한다. EX1912의 평상·비상·복귀와 벽 간섭은 probe.js·sweep.js로 나눠 본다.
6. 모델을 가린 동일 구도 두 장을 임의 순서로 비교한다. 사용자가 구별하는지, 실제 좌표 표가 일치하는지 따로 기록한다. 같은 소스의 재빌드 성공과 독립 제작물의 일치 판정은 별개다. 창작 판단이 남은 항목은 설계자로 돌린다.

## 11. 실제로 발견한 문제와 해결

| 증상 | 원인과 조치 |
|---|---|
| 샤워 칸 하나가 비어 있음 | 소화기 위치 때문에 북쪽 i=5를 건너뛰었다. 서쪽 벽으로 소화기를 옮기고 전면·거리·24개 중심을 다시 계산했다. |
| 1층 둥근 벽 바깥에 검은 세로 부재가 보임 | 중심선의 타원점만 사용해 0.18m 칸막이 모서리가 나왔다. 두께를 0.06m씩 세 구간으로 나눠 각 구간 끝과 하단 마감재를 안으로 넣었다. 닫힘과 개방을 별도 촬영했다. |
| 발효식품 매장의 첫 싱크안이 소화기 앞을 가림 | 벽면 좌표만 맞춰서는 놓치는 문제다. 진열대 끝에서 직원 쪽으로 향하게 바꾸고 소방함 돌출부와 여유 0.60m까지 포함해 재검사했다. |
| 상판이 늘 세워져 있음 | 고정 판을 동작 배치로 교체했다. 계산대·시식대·계량대의 서로 다른 마감과 기존 틈을 확인하고 이음재를 추가했다. |
| 화면에서 등이나 후드가 사라짐 | 위에서 보는 각도에서는 천장 물건을 숨긴다. 수직 사진으로 바닥을, 낮은 각도로 매단 부품을 비교한다. |
| 3관 리프트 길에서 높이차 1.65m가 검출됨 | 처음 검사할 때 승강대가 위에 있는 상태로 아래층 접근로를 읽었다. 정류장을 호출해 도착을 확인한 후 같은 경로를 다시 재면 계단 오차는 0건이다. |
