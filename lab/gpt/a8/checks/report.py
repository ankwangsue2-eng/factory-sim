from pathlib import Path
from compare import css
from verify import read,d,sha,R
import json
K=['B2','B3','B4','B5']
m=read('mobile');pc=read('desktop');ref=read('spec')['floors'];r=read('ramps')
q={k:read(k) for k in K}
result=read('results')
exitCount={k:q[k]['exitBoards']['count'] for k in K}
pending=not any(exitCount.values())
xstatus='자리 대기' if pending else '배치 완료'
latest=read('latest')
names='벽 문 자동문 트임 직원문 방화문 화장실문 엘리베이터문 주차칸 발렛 일반 경차 전기차 장애인 임산부 횡단보도 화살표선 화살표 진입금지 과속방지턱 글씨 벽글씨 표지글씨 바닥글씨 매단판 벽부착물 대표물건 보호범위 화장실입구'.split()
fields='walls doors auto open staff fire wc ev stalls valet normal compact electric accessible expectant zebras arrowLines arrows noEntry speedBumps labels wall sign paint hangs wallAttach objs protect restroomEntries'.split()
score=[('원본 구조와 설비',30,30,'원본 데이터와 실행 기록을 대조하고 발렛과 기계실의 핵심 부품은 꼭짓점 위치까지 확인했습니다.'),('문·벽·경사로',18,20,'여덟 방위와 원거리, 경사로 접합부, 문짝 간섭을 검사했습니다. 지하와 지상의 출구 끝점에는 게임 자료 자체의 차이가 있습니다.'),('그림·표지',11 if pending else 14,15,'원본 그림과 지정 이름, 비율, 카메라에서 가려지는 부분을 검사했습니다. '+('출구 방향판 위치는 미발표 상태입니다.' if pending else '출구 방향판 위치와 방향을 대조했습니다.')),('주차 유도와 층 전환',14,15,'실제 차량 위치와 안내판을 시간대별로 확인했습니다. 차량은 정해진 시범 경로를 이용합니다.'),('모바일 성능',8,10,'감속 시험을 통과했습니다. B2 세부 준비 시간과 실기기 미검증을 감점했습니다.'),('비교 증거',5,10,'평면 사진 6장과 원본 게임 코드로 여는 3D 비교를 제공합니다. 공개 게임의 실시간 3D 화면 사진은 확보하지 못했습니다.')]
grade=sum(a[1] for a in score)
def table(head,rows):
 def cols(row,tag):return '<tr>'+''.join('<'+tag+'>'+str(v)+'</'+tag+'>' for v in row)+'</tr>'
 return '<div class="tbl"><table><thead>'+cols(head,'th')+'</thead><tbody>'+''.join(cols(r,'td') for r in rows)+'</tbody></table></div>'
rows=[(t,*[f"{ref[k]['counts'][n]:,} / {result['counts'][k][n]:,}" for k in K]) for t,n in zip(names,fields)]
perf=[];runs=[];parking=[];wall=[]
for k in K:
 a=m['floors'][k];b=pc['floors'][k];g=b['guide'];s=q[k];w=s['cameraWalls']
 h=a['home'];c=a['close']
 perf.append([k,round(a['timing']['preview'],2),round(a['timing']['full'],2),round(h['fps'],1),round(c['fps'],1),f"{h['baseTriangles']+h['movingTriangles']:,}",h['calls']])
 runs.append([k,s['doors']['actuators']['count'],s['doors']['actuators']['interlockTests'] if 'interlockTests' in s['doors']['actuators'] else s['doors']['actuators']['interlockSamples'],s['doors']['swing']['guardTests'],f"{g['spaces']:,}",f"{g['lights']:,}",f"{g['faces']:,}"])
 wall.append([k,w['count'],w['fullHeights'].get('2.4'),w['fullHeights'].get(str(int(ref[k]['h'])) if int(ref[k]['h'])==ref[k]['h'] else str(ref[k]['h'])),ref[k]['h'],w['textQuads'],round(b['walls']['duration'])])
 for i in range(0,len(g['samples']),3):
  sample=g['samples'][i:i+3]
  parking.append([k,sample[0]['num'],' → '.join({None:'없음','#4D8DFF':'파랑','#FF3B30':'빨강','#3BFF7A':'초록'}[v['color']]for v in sample) if k!='B2' else '개별 등 없음',' → '.join(str(v['free']) for v in sample)])
def label(k):return f'<a href="checks/{k}.json">{k}</a>'
links=' · '.join(map(label,['results','spec',*K,'latest','ramps','desktop','mobile','baseline','efficiency','exterior','projection','visibility','iab','book']))
status='통과' if result['passed'] else '다시 확인'
base=read('baseline')
def total(k):return sum(base[k]['d'][n]['triangles'] for n in ('base','moving'))
old,new=total('R7'),total('R8')
art=q['B2']['art']
poses=read('poses')
def url(p):return 'index.html?debug&amp;level=B2&amp;pose='+','.join(map(str,p))
prows=[[f'<a href="{url(v)}">{title} ↗</a>',*v] for name,title,v in poses]
artRows=[]
for tag,img in art['images'].items():
 file=img['file'];upload=m['floors']['B2']['art'][tag]['upload']
 artRows.append([f'<a href="levels/art/{file}">{file}</a>',' × '.join(map(str,img['source'])),' × '.join(map(str,upload)), '일치' if img['verified'] else '확인'])
style=(R/'checks'/'report.css').read_text('utf8')
html=f'''<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>발렛 주차층 검사 기록 · AN’S R8</title>
<style>{css}{style}</style><main><nav><b>AN’S &nbsp; / &nbsp; R8 &nbsp; · &nbsp; 02</b><div class="row"><a href="index.html">모형 열기</a><a href="01_Compare.html">같은 자리 비교</a></div></nav>
<div class="heading"><small>지하 2층 / 지하 3~5층 재검사</small><h1>발렛 주차층 검사 기록</h1><p>B2에 발렛 주차장과 라운지, 설비실, 서쪽 로비를 연결했습니다. 위치와 수량은 게임 도면과 실행 중 생성된 모형에서 가져왔습니다.</p></div>
<div class="metrics"><div>발렛 전용<strong>139칸</strong></div><div>자동 검사<strong>{result['assertions']}건 {status}</strong></div><div>출구 방향 표지<strong>{xstatus}</strong></div><div>자체 평가<strong>{grade} / 100</strong></div></div>
<section><small>01 / 최신 표지</small><h2>출구 방향 표지 · {xstatus}</h2>
<p>{latest['time']}에 main의 네 층 벽·문과 글씨·물건 파일 8개를 다시 읽었습니다. {('새로운 출구방향표지 위치가 없어 네 층의 자리 표는 비워 두었습니다. 이 항목은 배치 성공으로 채점하지 않았습니다. 좌우 표지 부품과 배치 함수를 넣었으며 기존 출구벽표지는 그대로입니다.' if pending else '기존 램프 출구벽표지와 구분해 원본에 등록된 위치와 방향을 반영했습니다.')}</p>
{table(['층','B2','B3','B4','B5'],[['새 방향판',*[exitCount[k] for k in K]]])}
<div class="row"><a href="levels/exit.jpg">승인 시안</a><a href="levels/exit_rows.json">자리 표</a><a href="checks/latest.json">최종 원본 확인</a></div></section>
<section><small>02 / 수량</small><h2>명세와 실행값</h2><p>각 칸은 명세 / 실행 순서입니다. 주차칸은 게임의 크기별 종류 보정까지 반영합니다.</p>
{table(['항목',*K],rows)}
<p>도면 제목에 남아 있는 예전 발렛 수량 124와 달리 주차칸 배열과 실제 게임은 139칸입니다. 원본의 같은 층 표기 B2 24쌍, B3~5 각각 72쌍은 그대로 집계했습니다. 글씨·도형 검사에서는 원래 정지선 모서리 이음과 원본 중복을 구분했습니다. B3 램프 글씨 하나의 각도 차이 약 10⁻¹⁹ rad는 부동소수점 반올림 범위에서 명세값으로 맞췄습니다.</p></section>
<section><small>03 / 발렛과 설비</small><h2>접수에서 출차까지</h2>
<p>맡기는 줄 3개, 찾는 줄 2개, 대기선 5개, 줄 화살표 8개와 꺾임 화살표 1개, 승하차 경계 2개를 별도로 확인했습니다. 도로 화살표 18개에 더하지 않습니다. 각 설비의 주요 꼭짓점을 실제 그리기 자료에서 찾았습니다.</p>
{table(['실제 형상','수량','확인한 기준점'],[[n,v,q['B2']['architecture']['geometry'][j]['matched']] for j,n,v in [('valetDesk','발렛 접수대',1),('valetTerminals','접수 단말',2),('valetKeyTags','키 번호표',36),('valetScreen','차 나옴 화면',1),('valetStatusRows','화면 표시 행',4),('chillerBases','냉동기',2),('boilerBases','보일러',2),('generatorBases','발전기',2)]])}
<p>게임은 B2에서 개별 유도등을 설치하지 않습니다. 입구의 층 안내판과 지상 안내판에서 실제 남은 대수를 확인할 수 있습니다. B3~5의 장애인 빈칸은 파랑, 나머지 빈칸은 초록, 차가 선 자리는 빨강입니다. 한 칸의 주차와 다른 칸의 출차가 겹치면 전체 숫자는 같을 수 있습니다.</p>
{table(['층','입출차 예시','주차 전 → 주차 → 출차 후','층 전체 빈칸 수'],parking)}
{table(['층','문 제어 수','전실 시험','여닫이 시험','칸 대조','유도등 대조','판 대조'],runs)}
<p>층마다 30시점에서 차체 위치와 표시를 확인했습니다. 이중문 안팎과 화장실 칸막이문 20개를 각각 제어할 수 있습니다. 트임에는 문짝이 없습니다. 서로 간섭할 수 있는 여닫이문은 반대쪽 문을 먼저 닫습니다. 차량과 보행자 검사는 설정된 시범 경로를 대상으로 합니다.</p></section>
<section><small>04 / 공간</small><h2>카메라와 함께 움직이는 벽</h2><p>최신 벽 명세와 게임의 FLOORVIEW 코드를 적용했습니다. 가까이에서는 앞쪽 벽만 1.2 m까지 내리고 멀리서는 전체를 내립니다. 실제 게임의 본래 높이는 바깥쪽은 층고, 칸막이는 최대 2.4 m입니다. 방위는 45° 단위로 전환하며 10°의 여유가 있습니다. 0.2초 보간을 사용합니다. 표의 완료 시간은 렌더링 간격을 포함합니다.</p>
{table(['층','전체','칸막이','외곽','층고 m','글씨 면','전환 ms'],wall)}
<p>네 층 × 여덟 방위에서 GPU로 전달된 벽 높이 값을 확인하고, 원거리에서는 모든 방향이 낮아지는지 확인했습니다.</p>
<h2>경사로 연결</h2>{table(['경로','방향','길이 m','높이 차 m','경사','좌표 수','면 구간'],[[a['id'],a['start']+' → '+a['end'],a['length'],a['rise'],f"{a['grade']*100:.1f}%",a['points'],a['panels']] for a in r['paths']])}
<p>지하 6경로의 511점과 경사 구간 100개, 두 층에서 함께 쓰는 구간 75개를 대조했습니다. 최대 32비트 좌표 차이는 {r['maxLocalFloat32DeltaM']*1e6:.3f} μm입니다. 지상 입출구는 각각 108점의 원본 경로를 사용합니다. 지상 출구의 지면 개구부는 램프 끝보다 남쪽으로 12.01 m 더 이어집니다. 두 자료의 원래 형상을 유지했습니다.</p></section>
<section><small>05 / 미디어</small><h2>서쪽 로비와 팝업</h2>
{table(['원본 JPEG','원본 픽셀','모바일 업로드','SHA-256'],artRows)}
<p>발광 기둥 두 곳에 2 대 5 원본을 적용했습니다. 팝업 벽은 이미지 비율을 유지하고 남는 폭을 승인된 색으로 채웠습니다. CRUMVEL과 ESKAVÉ 이름은 기존 두 간판의 앞뒤에 넣었습니다. 별도 승인된 그림과 간판은 본체 글씨 790건과 분리해 검사했습니다. 층 목록은 B5/src/art8.js의 DIRECTORY에서 함께 읽습니다. 실제 서 있는 층 안내판은 B3~5에 각 두 곳이며 B2에는 없습니다.</p></section>
<section><small>06 / 속도</small><h2>모바일 모사 측정</h2><p>오프라인 첫 간략 화면 {m['boot']['first']/1000:.2f}초, 지상 세부 모형 준비 {m['boot']['full']/1000:.2f}초입니다. 아래 시간은 해당 층 버튼을 누른 순간부터입니다.</p>
{table(['층','간략 화면 초','세부 완성 초','조감 FPS','근접 FPS','조감 삼각형','동적 호출'],perf)}
<p>Android 화면 390 × 844, 기기 배율 3에서 렌더 DPR 2, 정적 화면 780 × 1688 1배, 텍스처 최대 2048, CPU 4배 감속, 소프트웨어 WebGL 조건입니다. 완성 후 조감 5초와 근접 3.3초의 평균입니다. 회전하며 화면을 새로 굽는 중이나 실제 기기의 최저 속도는 미측정입니다.</p>
<div class="note">같은 시각·구도에서 그림자 재생성까지 포함한 B3의 삼각형 수는 7차 {old:,}개에서 8차 {new:,}개로 {100*(1-new/old):.1f}% 줄었습니다. 정차 차량은 표면과 꼭짓점을 유지하며 카메라에 보이지 않는 면을 먼저 걸러냅니다. 방향별로 묶어 B3 정적 굽기 때 호출 수는 {base['R7']['d']['base']['calls']}회에서 {base['R8']['d']['base']['calls']}회로 늘었습니다. 평상시 동적 호출은 두 판 모두 15회입니다.</div></section>
<section><small>07 / 같은 자리</small><h2>매크로 좌표 6곳</h2>
<p>Y는 B2 바닥을 기준으로 한 높이입니다. 각도는 라디안입니다. 각 이름을 누르면 해당 시점으로 열립니다.</p>
{table(['구도','X','Y','Z','방위각','내려다보는 각','세로 m'],prows)}
<div class="row"><a href="tools/gpt_compare_poses.json">매크로용 자리 표</a><a href="01_Compare.html#3d">3D 비교 실행</a><a href="01_Compare.html">원본 평면 사진 6쌍</a></div>
<div class="note">앱 내 브라우저의 WebGL 비활성화로 공개 게임의 실시간 3D 화면은 직접 촬영하지 못했습니다. 앱 내 브라우저로 찍은 원본 평면 사진과 게임의 윗면 도형을 추출한 대조도를 넣었습니다. 3D 비교판은 WebGL이 가능한 기기에서 원본 주차층 모듈과 8차를 같은 카메라로 실행합니다. 12개 카메라의 실제 투영값을 대조하고 광고·그림·간판 6면의 54개 표본 지점에서 촬영 구도에 가림이 없는지 검사했습니다.</div></section>
<section id="score"><small>08 / 자체 평가</small><h2>{grade}점</h2>{table(['항목','점수','근거'],[[a,f'{b} / {c}',t] for a,b,c,t in score])}</section>
<section><h2>검사 원자료</h2><div>{links}</div><br><code>index.html SHA-256　{sha(R/'index.html')}</code></section></main></html>'''
(R/'02_Report.html').write_bytes(html.encode())
def md(head,rows):return '| '+' | '.join(head)+' |\n|'+('---|'*len(head))+'\n'+''.join('| '+' | '.join(map(str,row))+' |\n'for row in rows)
(R/'03_Results.md').write_bytes(('# 8차 · 지하 2층\n\n'+f"자동 검사 {result['assertions']}개 {status}. 출구 방향판은 {xstatus}. 자체 평가 {grade}/100.\n\n"+md(['명세 / 실행',*K],rows)+'\n## 같은 자리 비교\n\n'+md(['항목','X','Y','Z','방위각','내려다보는 각','세로 m'],[[a,*p]for k,a,p in poses])+'\n## 평가\n\n'+md(['부문','점수','근거'],[[a,f'{b} / {c}',t] for a,b,c,t in score])+'\n[검사 보고서](02_Report.html) · [비교판](01_Compare.html)\n').encode())
print('Score',grade,'/ 100')
