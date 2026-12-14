# 14차 · 지하 2층 발렛 차량

동쪽 벽을 따라 **E-14부터 E-24까지** 기존에 주차된 차 8대를 교체했다. 모두 서쪽 통로를 향한다. 칸 위치와 수, 입출차 시연 경로를 유지했다. E-16, E-19, E-21은 비어 있다. E-25는 기존 입출차 시연 칸이다.

## 제작 방법과 이용 범위

8대의 출처와 제작 방법은 같다. 이 판을 위해 `B5/src/valet14.js`에서 차종별 단면과 유리·휠·내장재를 직접 모델링했다. 아래의 공개 제원과 색상 자료로 비율을 잡았다. 제삼자가 만든 3D 파일이나 사진·로고 파일은 포함하지 않았다. 별도 외부 차량 모델 이용 약관은 적용할 항목이 없다. 표장과 차명은 해당 자동차 회사의 것이다. 제조사에서 게임용으로 제공하거나 허가한 공식 자산은 아니다. 요청받은 개인 감상용으로 제작했으며, 재배포 허가 여부는 확인하지 않았다.

## 차종별 참고 자료와 결과

차종 링크에는 제원 자료, 색상 링크에는 색과 외관 참고 자료를 연결했다. 치수는 전장 × 본체 폭 × 전고, 괄호 안은 축거이며 단위는 mm다. 각 삼각형 수는 실제 버퍼에서 센 값이다.

|칸|차종·제원|색상·외관|적용 치수 (축거)|조감|근접|
|---|---|---|---:|---:|---:|
|E-14|[Lamborghini Aventador SVJ](https://www.auto-brochures.com/makes/Lamborghini/aventador/Lamborghini_int%20Aventador_2019-svj.pdf#page=43)|[Verde Alceo](https://preowned.lamborghini.com/ko_kr/vdp/30005303-2021-Aventador-LP-770-4-SVJ)|4943 × 2098 × 1136 (2700)|862|9532|
|E-15|[Lamborghini Urus Performante](https://www.lamborghini.com/original/DAM/lamborghini/facelift_2019/model_detail/gateway_urus/performante/2024/brochure/07_22/URUS%20PERFORMANTE_DIGITAL_BROCHURE_WCAG_EN_2024.pdf#page=27)|[Arancio Borealis](https://preowned.lamborghini.com/en_gb/vdp/30004988-2024-Urus-Performante)|5137 × 2026 × 1618 (3006)|896|10098|
|E-17|[Ferrari 488 GTB](https://www.motorshow.me/uploadImages/GalleryDocs/Doc5936.pdf#page=13)|[Rosso Corsa](https://store.ferrari.com/it-it/cavallino/modello-ferrari-488-gtb-in-scala-118-L7597f09.html)|4568 × 1952 × 1213 (2650)|848|9446|
|E-18|[Porsche Cayenne Turbo E-Hybrid](https://newsroom.porsche.com/dam/jcr%3A206666cc-177b-4fd7-bfdb-c085bb373fe0/2024_Cayenne_Turbo_E-Hybrid_TechSpecs.pdf#page=1)|[Chalk](https://finder.porsche.com/us/en-US/details/porsche-cayenne-turbo-ehybrid-preowned-E646L0)|4930 × 1995 × 1687 (2895)|898|10020|
|E-20|[Rolls-Royce Wraith](https://www.rolls-roycemotorcarsoc.com/wp-content/uploads/2021/01/WRAITH.pdf#page=20)|[English White](https://pre-owned.rolls-roycemotorcars.com/ko_kr/vdp/25376485-2017-Wraith-Consort-Red-English-White)|5285 × 1947 × 1507 (3112)|896|9250|
|E-22|[Mercedes-Maybach S 680 4MATIC](https://www.mercedes-benz-mena.com/iraq/en/services/manuals/s-class-saloon-2024-03-z223-mbux/vehicle-data/vehicle-dimensions/)|[Obsidian Black / Mojave Silver](https://dam.oneweb.mercedes-benz.com/api/public/content/india-passengercars-buy-brochures-brochures-pdf-limousines-pdf-the_mercedes-maybach_s-class_1.pdf#page=52)|5469 × 1921 × 1510 (3396)|882|10205|
|E-23|[Bentley Continental GT V8](https://downloads.regulations.gov/NHTSA-2023-0022-0060/attachment_9.pdf#page=1)|[Sequin Blue](https://cdn.bentleymotors.com/downloads/e-brochures/Continental%20GT%20Range%20Customer%20Book_v5.pdf#page=62)|4850 × 1966 × 1405 (2849)|976|9804|
|E-24|[Porsche 911 Carrera (992.1)](https://download.newsroom.porsche.com/dam/jcr%3A5f3af6f6-7e71-41c1-85ed-51f215261b42/PAG_911Carrera_EN.pdf.PDF#page=3)|[Racing Yellow](https://finder.porsche.com/kr/ko-KR/search/911?category=911-carrera-4-coupe&model=911)|4519 × 1852 × 1298 (2450)|920|9382|
|합계|8대|||7178|77737|

- 람보르기니의 Y자 조명과 아벤타도르 윙, 911의 둥근 렌즈, 카이엔의 네 점 조명, 488의 옆 흡기구, 벤틀리 네 개의 원형 렌즈, 레이스의 수직 그릴, 마이바흐의 두 색을 차종별로 구분했다. 엠블럼은 작은 크기에서 읽히도록 단순화한 직접 그린 도형이다. 접지와 투영, 조명 반사, 차체를 따르는 범퍼, 렌즈와 실내를 각각 모델에 적용했다.
- 실차 순정 색상 이름을 기준으로 화면의 RGB를 맞췄다. 마이바흐 두 색의 조합은 이 모형을 위해 골랐다. 제조사의 도료 실측값이나 CAD 파일을 확보하지 않아 반사·색·곡률·실내의 작은 부품은 근사치다.
- 정사영 화면 세로 폭이 29 m 이상이면 조감용, 더 가까이 가면 세부 모형으로 바뀐다. 화면 안에 있는 차만 정적 렌더링에 그리며 매 프레임 차체를 다시 계산하지 않는다. 수치는 8대가 모두 보인 경우의 상한으로, 기존 다른 차 및 공통 접지 그림자는 제외했다.
- 차 길이에 맞춰 E-20과 E-22의 중심을 통로 방향으로 각각 7 cm, 17 cm 옮겼다. 앞 범퍼가 칸 앞쪽 기준선을 약 6 cm, 25 cm 지나는 것을 허용해 뒷벽과 차체 사이를 띄웠다. 통행 차량과의 간격은 기존 경로 검사에서 사이드미러까지 포함한 외곽으로 계산한다.

## 검사 방법

`node checks/vehicles14.cjs`는 오프라인으로 두 단계 모형을 다시 만들어 `vehicles14.json`과 대조한다. 바닥 접지, 높이, 축거, 전장, 인덱스·좌표 유효성, 칸 중복과 8대의 회전 상자 간격을 확인한다. 외곽 상자에는 양쪽 거울까지 포함했다. 가장 가까운 벽까지 7.75 cm, 기둥까지 3.65 cm, 다른 주차 차량까지 62.8 cm 남는다. 기존 일반차는 안내 시스템의 4.40 × 2.13 m 외곽으로 대조했다. 각 차의 좌표와 표시 단계는 런타임의 `valet` 속성에서 읽을 수 있다.
