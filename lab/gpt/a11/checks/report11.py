from folio11 import *
q=load('r11.json');e=load('integration11.json');n=e['nav']
top=heading('11차 검수 기록','2026년 12월 14일　 ·　 Three.js r147　 ·　 10차 백화점에 영화관과 지하 1층 연결부를 추가했습니다.')
def table(header,*rows):
 return '<table><thead><tr>'+''.join('<th>'+a+'</th>'for a in header)+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+str(t)+'</td>' for t in r)+'</tr>' for r in rows)+'</tbody></table>'
def pair(a,b):
 return '<div class="pair">'+''.join(f'<a href="01_Compare.html#{k}"><img src="comparisons/a11/{k}.jpg" alt="{lookup[k]["title"]}"><div>{lookup[k]["title"]} ↗</div></a>'for k in [a,b])+'</div>'
body=top+'''<style>main{max-width:1240px;padding-bottom:76px}section{margin:46px 0;border-top:2px solid #212f42}h2{font-size:29px;margin:20px 0 13px}h2 i{font:italic 29px Georgia;color:#9a6d37;margin-right:15px}h3{font-size:21px;margin:28px 0 12px}.kpis,.pair,.three{display:grid;gap:16px;grid-template-columns:repeat(4,1fr);margin:28px 0}.kpis div{padding:16px 18px;background:#ebe5d8}.kpis b{display:block;font-size:33px;letter-spacing:-.04em}.kpis span{display:block;font-size:14px;color:#5e574a}.pair{grid-template-columns:1fr 1fr}.three{grid-template-columns:repeat(3,1fr)}.pair div,.three div{padding-top:8px;font-weight:630}main a{color:#805324;text-decoration:underline;text-underline-offset:4px}main p{max-width:920px}table{width:100%;border-spacing:0;font-size:15px}th,td{border-bottom:1px solid #cfcbbf;text-align:left;padding:10px;vertical-align:top}th{background:#eae4d8}td:first-child{font-weight:650;width:19%}aside{border-left:4px solid #a2783f;background:#eee7da;padding:16px 22px}code{overflow-wrap:anywhere}.small{color:#515e6c;font-size:14px}.pair a,.three a{text-decoration:none}@media(max-width:700px){.kpis{grid-template-columns:1fr 1fr}.pair,.three{grid-template-columns:1fr}th,td{font-size:13px;padding:7px 3px}h2{font-size:23px}.kpis b{font-size:26px}}@media print{section,figure,table,.pair{break-inside:avoid}}</style><main>'''
body+='<div class=kpis>'+''.join(f'<div><span>{k}</span><b>{v}</b></div>' for k,v in [('자체 평가','83 / 100'),('상영관 일반석','331석'),('시험 관객','10명'),('촬영 위치 대조','62 / 62')])+'</div>'
body+=pair('plaza','hall1')
body+='''<aside><b>먼저 확인할 세 가지</b><br>1층에서 ‘탭 → 4D관’을 누르면 2관과 시네마 거리가 보입니다. 4층은 +17m 빈 지붕입니다. 3·4관은 영상 파일을 받기 전이라 어두운 화면을 유지합니다.</aside>
<section><h2><i>01</i>층별 변경</h2>'''
body+=table(['위치','11차 결과','관련 사진'],
['지하 1층 식당','4열 × 7행, 긴 식탁 28개와 마주 보는 의자 224개. 좌석 사이 통로 1.52m와 1.20m. 12m 배식대와 줄 양쪽을 유지했다.','<a href="01_Compare.html#tables">식당</a>'],
['지하 1층 게이트','시간표 2개, 소파 4개, 직원실·비품 창고와 야간 유리 셔터를 배치했다. 코어 S, ESC-S, 매장 18곳은 유지했다.','<a href="01_Compare.html#gate">게이트</a>'],
['남동 계단','B1은 서쪽 11줄과 동쪽 9줄이다. B2~5의 빈 띠 5곳에 49줄을 넣었다. B5 계단 옆은 주차칸이 붙어 있어 비웠다.','<a href="01_Compare.html#hatch">빗금</a>'],
['주차장 출구','B2 5개와 B4 13개. 화살표는 좌 4, 우 14였다. 판 앞 3m의 검사선 54개가 벽에 막히지 않았다.','<a href="01_Compare.html#B2_exit">안내판</a>'],
['지하 5층','서쪽 로비 비교판의 가족과 유모차, 화분, 나무 살 벽을 옮기고 대리석 밝기를 낮췄다. 전경은 232,019 → 225,620△, 로비는 204,358 → 178,524△다.','<a href="01_Compare.html#B5_lobby">서쪽 로비</a>'],
['외벽과 정문','점 창 62개와 접합부 5곳을 검사했다. 캐노피 20×4.5×0.6m, 회전문과 바깥 자동문 두 쌍, 안쪽 자동문 세 쌍, 포스터 상자 4개다.','<a href="01_Compare.html#doorPM">밤 정문</a>'],
['쇼윈도','W2 HALVIQUE · W5 ORLAVIN · W11 VALDREN 사진을 적용했다. QUIVELLE는 기존 창 배정이 없어 파일만 포함했다.','<a href="01_Compare.html#W5">쇼윈도</a>'])
body+='<p><b>기존 좌석에 생긴 변화</b>　B1 게이트 홀을 만들면서 푸드홀 식탁 18개와 의자 84개, 대응 조명을 걷어냈다. 가장자리 4인용 한 세트는 1.30m 옮겼다. 식사 구역 두 곳은 각 140석에서 98석으로 줄었다. 별도 직원 식당은 기존 코드 기준 216석에서 224석으로 늘었다.</p>'
body+=pair('gate','B5_lobby')
body+='</section><section><h2><i>02</i>상영관과 관객 동선</h2>'
body+=table(['상영관','좌석','휠체어','화면 너비와 높이','방향과 상영 상태'],
['1관 IMAX',123,2,'20 × 11m','서쪽 · hall1.mp4'],['2관 4D',57,2,'12 × 6.5m','서쪽 · hall2.mp4'],['3관 리클라이너',55,2,'9 × 3.8m','서쪽 · 대기 화면'],['4관 프리미엄',96,2,'8.5 × 4.6m','북쪽 · 곡면 대기 화면'])
body+='''<p>4관 뒤에 접이식 동반석 2개가 따로 있다. 화장실은 네 곳이며 여자 30칸, 남자 대변기 8칸과 소변기 15개, 무장애 5칸이다. 광장에 키오스크 8대와 유인 창구 2곳, 둘레 화분 5개를 배치했다.</p><div class=three>'''
for k in ['family','pram','queue']:
 body+=f'<a href="comparisons/a11/{k}.jpg"><img src="comparisons/a11/{k}.jpg" alt="{k}"><div>{lookup[k]["title"]} ↗</div></a>'
body+='</div>'
body+=f'''<p>영화관에서 보행자 10명이 움직인다. 그중 4명은 매표 줄에서 차례를 지켜 발권하고 1관 D8a를 통과해 착석한 뒤 퇴장한다. 관객 한 명의 손, 아이와의 접점, 유모차의 손잡이와 바퀴를 따로 움직인다. <a href="cinema/PERSON.md">makePerson 사용법</a></p>
<aside><b>600초 · 18,000회 계산</b>　발권 {n["tickets"]}회, 입장 {n["entered"]}회, 착석 {n["sittings"]}회, 퇴장 {n["departed"]}회. 시험 종료 때 진행 중인 관객이 있어 횟수가 다르다. 벽·문·사람 충돌과 길찾기 실패는 각각 0회였다.</aside>
<p class=small>0.25m 격자에서 보행 가능한 칸 {n["grid"]["walkable"]:,}개를 확인했다. 몸의 충돌 경계 사이 최소 여유는 {n["minSpacing"]*100:.1f}cm, 장애물과의 최소 여유는 {n["minClearance"]*100:.1f}cm다. 유모차는 앞쪽 세 지점까지 확인했다. 외투, 쇼핑백, 손가락의 모든 표면 충돌 및 다른 관의 관객 운영은 검증 범위 밖이다.</p>'''
body+='</section><section><h2><i>03</i>실행 검사와 한계</h2>'
body+=f'''<p><b>자동 검사 {q["total"]}건 중 실패 {len(q["failed"])}건.</b> 촬영·파일 일치와 반복 측정이 포함된 수치다. 전후 62쌍, 관객 사진 3장, 사진당 1280×800이다. 콘솔 및 WebGL 오류 0건이었다. 10차에 영화관이 없는 장면은 동일 월드 좌표에서 +17m 위를 가리고 기존 중정을 촬영했다.</p>'''
body+=table(['구분','결과','측정 조건'],
['1층 기하',f'{q["max1F"][0]:,}△ · {q["max1F"][1]}회 이하',f'{q["samples"]}개 표본에서 항목별 최댓값이다. 후처리도 포함했다.'],
['2·3·4층','각 2회','층별 윤곽 또는 지붕 1회, 후처리 1회다.'],
['외부 첫 화면',f'PC {e["pc"]["boot"]["ms"]/1000:.2f}초 · 모바일 모의 {e["phone"]["boot"]["ms"]/1000:.2f}초','파일을 연 뒤 첫 가벼운 화면까지 한 차례 측정했다. PC는 디버그 모드다.'],
['1층 구성',f'PC {e["pc"]["cinema"]["ready"]["ms"]/1000:.2f}초 · 모바일 모의 {e["phone"]["cinema"]["ready"]["ms"]/1000:.2f}초','폰 화면 390×844, DPR 2, 실제 캔버스 780×1688. PC의 소프트웨어 렌더링이다. 실기기 FPS는 측정하지 않았다.'],
['재생 전환','2편 → 1편 → 0편','실제 시간 경과와 조명 반응을 별도로 검사했다. 상부를 켜면 2관이 멈추고 매표소로 이동하면 둘 다 멈춘다.'],
['터치와 이동','두 손가락 유지 · 한 번 탭 전환','버튼 전환, 4층, 지상 복귀, B1 에스컬레이터의 움직임 및 pose 링크를 확인했다.'])
body+='<p><a href="checks/r11.json">최종 검사 항목</a>　<a href="checks/actual-check.json">보행 수치</a>　<a href="checks/play11.json">실시간 상영 기록</a>　<a href="checks/parking11.json">주차층 검사</a>　<a href="checks/poses11.json">촬영 좌표</a></p>'
body+='</section><section><h2><i>04</i>12차 연결 위치</h2>'
body+=pair('roof','notes')
body+='''<p><code>cinema/plan.js</code>의 <code>window.CINEMA_PLAN</code>과 빈 <code>buildRoofYard(scene,opts)</code>를 사용한다. 평면 x는 동쪽, y는 북쪽이며 월드 좌표는 [260+x, h, 18−y]다. 지붕 윗면은 +17m, 밑면은 +16.4m다. 4층 버튼은 그대로 쓸 수 있다.</p>'''
body+=table(['대상','영화관 평면 m','연결 방식'],
['서쪽 3곳','x 20, y 54·34·17','폭 3.0·3.6·3.0m'],['동쪽 2곳','x 60, y 45·25','폭 각 2.4m'],['전용 EV','(55.1,12.8), (57.3,12.8)','북쪽 폭 1.1m, +17 위쪽 비움'],['코어','문 (50.5,44) · 폭 1.8m','계단과 승강로 관통'],['회랑','x 50.5~59.5, y 14~56','시공 영역만 확보'])
body+='''<aside><b>도면 확인이 필요한 부분</b>　3관 서문과 스크린 사이가 0.30m다. 문을 여는 시험에서는 화면 하단이 먼저 올라가도록 가정했다. 2관은 화면이 천장보다 0.35m 높아 아래를 매입했다. ① 화장실의 동쪽 무장애 칸은 남쪽에 문을 냈다. 4관 뒤쪽 EV 정차 높이는 +10.75m를 적용했다. 피난·방화 관련 수치는 도면 가안이며 시공 적합성 판정은 포함하지 않는다.</aside>
<p>받은 자료에 3·4관 영상, 4관 포스터, 예정작 05가 없어서 대기 화면과 빈 판을 유지했다. 새 파일은 해당 폴더에 넣고 다시 빌드한다. <a href="00_Spec.md">연결 목록과 명세 1의 26개 항목 판정</a></p></section>
<section><h2><i>05</i>평가</h2>'''
body+=table(['자체 평가','점수','판단 근거'],
['배치와 연결','27 / 30','중정·수직 연결을 확인했다. 화면 하부와 문 위치를 함께 확정해야 한다.'],
['재질과 빛','20 / 25','석재와 목재, 관별 색조는 구분된다. 광장 바닥이 밝고 야간 차체의 면이 뭉개진다.'],
['인물과 동선','20 / 25','줄과 출입, 착석의 연속성은 확인했다. 손과 어깨가 각지고 단일 관의 반복 시험에 한정된다.'],
['실행과 검증','16 / 20','측정한 장면은 예산 안이다. 실기기 FPS와 모든 방의 모서리 실측은 미확인이다.'],
['합계','83 / 100','설계 전 항목이 확정됐다는 의미는 아니다.'])
body+='''<p><b>별도 익명 사진 평가 79 / 100</b>　파일 이름과 제작 이력을 가린 결과 사진 20장을 다른 AI가 평가했다. 미술·조명 23/30, 인물 18/25, 공간 22/25, 마감 16/20이었다. 정문 차량 대비, 손·팔꿈치의 각진 모양, 에스컬레이터를 가리는 나뭇잎이 주요 감점 사유였다. 광수님의 도안팀 점수는 받지 않았다.</p>
<p class=small>저장소 압축 다운로드가 시간 초과돼 main의 대상 파일을 나누어 받았다. 원본 a10 실행 파일의 해시 일치를 확인했다. 이번 입력 기준은 8748a11e1b02b0a4005c92603f6826b306389dbd다.</p>
<p class=small>실행 파일 SHA-256　<code>'''+q['sha256']+'</code></p></section></main></body></html>'
save('02_Report.html',body)
