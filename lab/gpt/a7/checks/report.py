from pathlib import Path
from compare import css
from verify import read,d,sha,R
import json
keys=['B4','B3','B5']
m=read('mobile');pc=read('desktop');ref=read('spec')['floors'];r=read('ramps')
q={k:read(k) for k in keys}
result=read('results')
titles='벽 문 자동문 트임 직원문 방화문 화장실문 엘리베이터문 주차칸 일반 경차 전기차 장애인 임산부 횡단보도 화살표선 화살표 진입금지 과속방지턱 글씨 벽글씨 표지글씨 바닥글씨 매단판 벽부착물 대표물건 보호범위 화장실입구'.split()
fields='walls doors auto open staff fire wc ev stalls normal compact electric accessible expectant zebras arrowLines arrows noEntry speedBumps labels wall sign paint hangs wallAttach objs protect restroomEntries'.split()
score=[('도면과 표기',30,30,'벽과 문, 주차칸, 바닥 표시, 글씨, 매단 판과 부착물을 대조했습니다.'),('층 전환과 램프·문',18,20,'램프와 문짝을 수치로 확인했습니다. 한 번에 한 층이 보여 연결부를 양쪽에서 동시에 볼 수 없습니다.'),('주차 유도',14,15,'차체와 표시를 30개 시점에서 확인했습니다. 정해진 주차 동선을 사용합니다.'),('휴대폰 성능',12,15,'감속 시험에서 속도 기준을 통과했습니다. 세부 모형이 다 뜨기까지 기다리는 시간이 있고 실제 휴대폰 검증이 남았습니다.'),('표현과 가독성',6,10,'6차의 재질과 글꼴을 이어 썼습니다. 실제 휴대폰의 빛 번짐과 작은 표지 가독성은 미확인입니다.'),('같은 자리 비교',5,10,'층당 평면 사진 5장과 3D 구도 6개를 제공합니다. 공개 게임의 실시간 3D 화면 사진은 확보하지 못했습니다.')]
def table(head,rows):
 cols=lambda row,tag:'<tr>'+''.join('<'+tag+'>'+str(v)+'</'+tag+'>' for v in row)+'</tr>'
 return '<div class="tbl"><table><thead>'+cols(head,'th')+'</thead><tbody>'+''.join(cols(r,'td') for r in rows)+'</tbody></table></div>'
rows=[(t,*[f"{ref[k]['counts'][n]:,} / {result['counts'][k][n]:,}" for k in keys]) for t,n in zip(titles,fields)]
perf=[]
for k in keys:
 a=m['floors'][k]
 perf.append([k,round(a['timing']['preview'],2),round(a['timing']['full'],2),round(a['home']['fps'],1),round(a['close']['fps'],1)])
runs=[]
for k in keys:
 g=pc['floors'][k]['guide'];s=q[k]
 runs.append([k,ref[k]['y'],s['floor']['stripes'],s['doors']['actuators']['count'],f"{g['lights']:,}",f"{g['faces']:,}",s['floor']['pairs']])
def label(k):return f'<a href="checks/{k}.json">{k}</a>'
links=' · '.join(map(label,['results','spec','B4','B3','B5','ramps','desktop','mobile','exterior','projection','iab','book']))
status='통과' if result['passed'] else '다시 확인'
grade=sum(i[1] for i in score)
html=f'''<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>지하 주차층 검사 기록 · AN’S R7</title>
<style>{css}
.tbl{{overflow:auto;margin:19px 0}}table{{width:100%;border-collapse:collapse;background:#fff;font-size:15px;font-variant-numeric:tabular-nums}}th,td{{text-align:right;white-space:nowrap;padding:9px 16px;border-bottom:1px solid #dfe4df}}td:first-child,th:first-child{{text-align:left}}th{{font-size:14px;background:#1d453e;color:white}}tr:nth-child(even){{background:#edf1eb}}#score td:last-child,#score th:last-child{{text-align:left;white-space:normal;min-width:260px}}section{{margin:36px 0}}.heading{{margin:0}}.metrics{{display:grid;grid-template-columns:repeat(auto-fit,minmax(144px,1fr));gap:12px}}.metrics div{{background:#e1ebe3;border-radius:8px;padding:15px 20px}}strong{{font-size:30px;display:block;letter-spacing:-.05em}}h2{{margin:8px 0}}code{{overflow-wrap:anywhere;word-break:break-all;font-size:12px}}@media(max-width:600px){{th,td{{padding:8px;font-size:13px}}}}
</style><main><nav><b>AN’S &nbsp; / &nbsp; R7 &nbsp; · &nbsp; 02</b><div class="row"><a href="index.html">모형 열기</a><a href="01_Compare.html">같은 자리 비교</a></div></nav>
<div class="heading"><small>지하 4층 · 지하 3층 / 지하 5층 재검사</small><h1>주차층 검사 기록</h1><p>명세의 개수와 실행 중 생성된 모형을 대조했습니다. 기기 성능은 Android 모바일 화면을 모사한 수치입니다.</p></div>
<div class="metrics"><div>주차칸 추가<strong>611칸</strong></div><div>자동 검사<strong>{result['assertions']}건 {status}</strong></div><div>첫 화면<strong>{m['boot']['first']/1000:.2f}초</strong></div><div>자체 평가<strong>{grade} / 100</strong></div></div>
<section><small>01 / 수량</small><h2>명세와 실행값</h2><p>각 칸은 명세 / 실행 순서입니다. 주차칸은 원본 게임의 크기별 종류 보정까지 반영했습니다. 자동문에는 이중문 전실 세 곳이 포함됩니다.</p>
{table(['항목',*keys],rows)}
<p>층별로 동일한 층 표기 72쌍이 원본에 있어 원본 개수대로 집계했습니다. 글씨 추가·누락, 검사한 글씨와 노면 도형의 의도하지 않은 겹침은 0건입니다. 정지선이 모서리에서 이어지는 곳과 원본의 중복 표기는 보존합니다. B3 글씨 1385번의 회전각 차이 1.08 × 10⁻¹⁹ rad는 계산기 반올림 범위에서 원본값으로 맞췄습니다. 문자열과 좌표는 그대로입니다.</p></section>
<section><small>02 / 작동</small><h2>문과 주차 유도</h2>
{table(['층','바닥 높이 m','흰 줄','문 손잡이','유도등 대조','안내판 대조','바닥 비교 쌍'],runs)}
<p>이중문 안팎을 각각 제어하고, 화장실 칸막이문 20개도 따로 움직일 수 있습니다. 트임은 문짝이 없습니다. 층별 300번의 이중문 시험에서 동시 열림은 0회였습니다. 차체 좌표와 유도등 색을 층마다 30시점에서 대조했습니다. 일반 빈칸은 초록, 장애인 빈칸은 파랑, 차량이 자리 잡으면 빨강입니다.</p>
{table(['층 · 예시','주차 전','주차 중','출차 뒤','변화한 빈칸 수'],[[k+' · '+g[0]['num'],*['파랑' if i['color']=='#4D8DFF' else '빨강' if i['color']=='#FF3B30' else '초록' for i in g[:3]],' → '.join(str(i['free']) for i in g[:3])] for k in keys for g in [pc['floors'][k]['guide']['samples']]])}
<p>B3에서는 다른 차의 출차와 주차가 겹치면 등색이 바뀌어도 층 전체 빈칸 수가 같을 수 있습니다. 같은 시각의 지하 구역·층 안내판과 지상 안내판을 대조했습니다. 차와 사람의 검사는 모형에 설정된 경로에 한정됩니다. 이번 범위는 문 제어 함수와 기존 동작의 연결까지입니다.</p></section>
<section><small>03 / 경사로</small><h2>층간 연결</h2>
{table(['경로','방향','길이 m','높이 차 m','경사','좌표 수','면 구간'],[[a['id'],a['start']+' → '+a['end'],a['length'],a['rise'],f"{a['grade']*100:.1f}%",a['points'],a['panels']] for a in r['paths']])}
<p>중심선 362점, 경사 구간 66개 중 양쪽 층이 공유하는 47개를 포함해 검사했습니다. 도면 좌표 차이는 0 m입니다. 그래픽 좌표를 32비트로 저장할 때 최대 차이는 {r['maxLocalFloat32DeltaM']*1000000:.3f} μm입니다. 각 층이 내려가는 만큼 구덩이를 더 깊게 만들어 경사면이 가려지지 않습니다. B3의 B2 방향 표기는 원본에 있는 글씨입니다. 지하 2층은 선택할 수 없습니다.</p></section>
<section><small>04 / 속도</small><h2>감속한 모바일 환경</h2><p>오프라인으로 첫 화면 {m['boot']['first']/1000:.2f}초, 지상 세부 모형 준비 {m['boot']['full']/1000:.2f}초입니다. 아래 시간은 해당 층 버튼을 누른 순간부터 측정했습니다.</p>
{table(['층','간략 화면 초','세부 완성 초','조감 FPS','근접 FPS'],perf)}
<p>390 × 844, 기기 DPR 3에서 렌더 DPR 2, 780 × 1688 정적 화면 1배, 텍스처 최대 2048, CPU 4배 감속, 소프트웨어 WebGL입니다. 완성 후 조감 5초와 근접 3.3초의 실제 그린 횟수를 나눴습니다. 같은 위치의 초당 그림 수로, 카메라를 돌리는 중이나 실기기의 최저 속도를 보장하지 않습니다. 외부로 나간 뒤 12프레임에서 지하 렌더 0회, 복귀한 카메라 위치 차이 0입니다.</p></section>
<section id="score"><small>05 / 자체 평가</small><h2>{grade}점</h2>{table(['부문','점수','근거'],[[a,f'{b} / {c}',t] for a,b,c,t in score])}
<div class="note">앱 내 브라우저의 WebGL이 비활성화돼 공개 게임에서 실시간 3D 화면을 촬영하지 못했습니다. <a href="01_Compare.html">비교판</a>에 앱 내 브라우저에서 찍은 원본 평면 10장과 도면을 담았습니다. 3D 탭은 기기에서 원본 게임의 주차층 코드와 7차를 실행해 12쌍을 만듭니다. 24개 카메라의 중심·방향·배율과 렌더 오류를 검사했습니다. 비교용 원본은 게임 전체를 실행하는 대신 해당 층 모듈을 따로 불러옵니다.</div></section>
<section><h2>검사 원자료</h2><div>{links}</div><br><code>index.html SHA-256　{sha(R/'index.html')}</code></section></main></html>'''
(R/'02_Report.html').write_bytes(html.encode())
(R/'03_Results.md').write_bytes(('''# 7차 대조 결과와 자체 평가

''' + f"자동 검사 {result['assertions']}개 {status}. 자체 평가 {grade}/100.\n\n" + '|항목|B4 명세 / 실행|B3 명세 / 실행|B5 명세 / 실행|\n|---|---:|---:|---:|\n' + ''.join('|'+'|'.join(row)+'|\n' for row in rows)+'\n|항목|자체 평가|근거|\n|---|---:|---|\n'+''.join(f'|{a}|{b} / {c}|{t}|\n' for a,b,c,t in score)+'\n세부 기록은 [검사 보고서](02_Report.html)와 [대조 원자료](checks/results.json)에 있습니다.\n').encode())
