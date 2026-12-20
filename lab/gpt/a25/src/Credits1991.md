# AN’S • 1층 B13 / B14   |   19.9.1

## 차량 원본 및 가공

- Aventador SVJ — SDC PERFORMANCE, [Lamborghini Aventador SVJ SDC (FREE)](https://sketchfab.com/models/784e4656aca649cca55d6b18740a19b2). AN’S 차량판에서 차체 경량화, 문·제동계·조명 분리, 실내와 조작 기능을 추가했습니다.
- Revuelto — ALIEEEN, [Free Lamborghini Revuelto](https://sketchfab.com/models/cf52245eb68f48daa909c7ad2a8deaa3). AN’S E-14에서 차체 곡면, 문 경첩, 바퀴와 반사를 조정한 전시판입니다.
- Huracán EVO / Urus / Centenario — AN’S 차량팀이 제작한 차체와 부품입니다.
- 차량판 표기 기준으로 모델은 [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/)을 따릅니다. 출고색은 제작자가 정한 화면용 근삿값을 사용했습니다.
- 19.9.1은 AN’S Lambo5의 세 거리별 모형과 재질을 독립 파일로 나누고, 매장 안과 밖에서 공유하게 했습니다. 진열장 속 작은 레부엘토는 전시용 축소 모형입니다. 공식 차량 사진이나 비교판 속 배경 사진은 들어 있지 않습니다.
- 벽·입구·바닥의 방패는 기존 E-14 원작 GLB의 방패 그림을 사용했습니다. 표면 방향과 외곽 마스크를 맞추고 간접 조명을 더했습니다. 브랜드명과 상표는 해당 권리자에게 귀속됩니다. 개인용 전시 시범이며 제조사의 공식 제품이 아닙니다.
- Three.js r147, MIT. 기존 배포본의 저작권 고지와 라이선스를 유지합니다.



---

# 전시차 출처 및 변경 기록

차량 모델에 적용한 라이선스는 [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/)입니다. 프로젝트 밖에서 공유하는 경우 원작자, 작품 및 라이선스 링크, 변경 내역을 표시해 주세요. 차종별로 아래 기록과 링크를 보존합니다. 로고·상표와 차량 디자인에 대한 제3자 권리는 별개입니다. 제조사 또는 모델 제작자의 공식 승인이나 후원을 의미하지 않습니다.

## 사용한 외부 원본 두 종

| 차종 | 저작자와 모델 | 변경 및 이용 조건 |
|---|---|---|
| Aventador SVJ | [SDC PERFORMANCE™️](https://sketchfab.com/Lambo_SC04) · [Lamborghini Aventador SVJ SDC ( FREE )](https://sketchfab.com/3d-models/lamborghini-aventador-svj-sdc-free-784e4656aca649cca55d6b18740a19b2) | CC BY 4.0. 치수 보정, 양쪽 도어·거울·등화·회전부 분리, 실내와 조향계 제작, 휠과 브레이크 정렬, 그릴 단순화, 3단계 경량화, 도장·셰이더와 승하차 제어 추가. [상세 내역](svj/CREDITS.md) · [원본 검사](svj/audit.json) |
| Revuelto | [ALIEEEN](https://sketchfab.com/ALIEEEN) · [Free Lamborghini Revuelto](https://sketchfab.com/3d-models/free-lamborghini-revuelto-cf52245eb68f48daa909c7ad2a8deaa3) | CC BY 4.0. AN’S a19 기존 E-14에 적용한 차량을 독립 JSON으로 분리한 뒤 5B에서 차체·미러·축간거리·경첩·휠·디퓨저·도장 반사를 수정. [상세 내역](rev/CREDITS.md) · [모델 검사](rev/asset_audit.json) |

SVJ의 공개 보존본은 Sketchfab 식별자, 저작자, 라이선스와 삼각형 수가 일치합니다. 메시 62개와 재질 30개, 노드 79개와 내장 이미지 한 장을 조사했습니다. 레부엘토는 기사용 배포본의 파일 해시와 출처 표기를 대조했습니다. 두 모델에서 직접적인 게임 추출 표식을 찾지 못했습니다. 업로드 전의 제작 과정을 모두 확인할 수는 없습니다.

## 새로 만든 세 종과 후보 제외 기록

다음 세 모델의 형상 및 새 부품은 AN’S Lambo 5용으로 직접 만들었습니다. 모델 기여 표기는 AN’S Lambo 5, 이용 조건은 CC BY 4.0입니다.

- **[우라칸 EVO AWD](evo/CREDITS.md)**. Ricardo_PG 후보의 소개에는 2015년형이라고 적혀 있고 미리보기의 앞 범퍼도 EVO와 달랐습니다. 인증 없이 내부를 확인할 수 없어서 후보를 사용하지 않았습니다. 전면 Y자 흡기구와 상단 배기구 두 개, 차체, 등화와 실내를 설계했습니다.
- **[우루스](urus/SOURCES.md)**. Siddharth K의 Urus Performance 후보는 인증이 필요해 원본 내부를 검사할 수 없었습니다. 2018년형 1세대 양산형을 기준으로 네 개의 문과 차체, 실내와 제동 부품을 제작했습니다. 후보 모델의 데이터는 사용하지 않았습니다.
- **[센테나리오](cent/AUDIT.md)**. SDC PERFORMANCE 원본의 조향 노드 46번은 `movsteer_1.0_7`입니다. 게임 모드에서 쓰인 이름과 일치해 제작 경로에 의문이 남았습니다. 이 이름만으로 게임 추출을 확정할 수는 없습니다. 후보의 형상, 좌표, 이미지, 애니메이션과 재질을 모두 제외했습니다. 차체, 도어, 디퓨저, 중앙 배기구 세 개와 제동 부품을 새로 만들었습니다.

## 프로그램과 비교 자료

- 차량 제어는 AN’S 기존 a19의 조작 방식을 따릅니다. 레부엘토와 공용 운전자 동작의 근거는 [a19 발렛 제어](https://github.com/ankwangsue2-eng/factory-sim/blob/main/lab/gpt/a19/packs/parking.js)입니다. 새 차에는 개별 운전석·경첩 기준점, 차체별 착석과 문 당김 자세 및 묶음 렌더링을 추가했습니다.
- [Three.js r147](https://github.com/mrdoob/three.js/tree/r147)과 내장본은 [MIT](LICENSE-Three.txt)입니다. 재생성용 Python 라이브러리는 외부 의존성으로 별도 설치합니다.
- Automobili Lamborghini의 [SVJ](https://www.lamborghini.com/en-en/history/aventador-svj), [EVO](https://www.lamborghini.com/en-en/history/huracan-evo), [Urus](https://www.lamborghini.com/en-en/history/urus), [Centenario](https://www.lamborghini.com/en-en/history/few-off/centenario), [Revuelto](https://www.lamborghini.com/en-en/models/revuelto) 자료는 형상 비교에 참고했습니다. 제조사 사진, 후보의 미리보기, 겹침 비교 그림은 이 묶음에 없습니다.


## 5B 수정 기록

승인된 SVJ 원본을 유지하고, 우라칸 EVO와 우루스는 앞서 승인된 5B 형상을 사용했습니다. 센테나리오는 지붕, 측창, 펜더, 뒷면, 배기구와 디퓨저, 휠과 노출 카본을 재구성했습니다. 레부엘토는 전후 차축과 차체 비례를 맞추고 도어·펜더 곡면 및 표면 반사와 하단 공력 부품을 다듬었습니다. 두 차량 모두 출고 마감과 동작을 유지했습니다. 자세한 변경 기록은 [센테나리오](cent/AUDIT.md)와 [레부엘토](rev/CREDITS.md)에 있습니다. 도면 US D791,019 S 및 US D1,119,686 S와 제조사 자료는 대조에만 썼습니다.
