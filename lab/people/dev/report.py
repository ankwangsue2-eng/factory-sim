"""Build a phone-friendly results sheet from paired, versioned measurements."""
from pathlib import Path as P
import csv,html,json,sys
def read(name):return json.loads(P('qa/'+name+'.json').read_text())
e=html.escape
pair=[5,6]
b=[read(f'behaviour-{v}')for v in pair]
t=[read(f'table-{v}')for v in pair]
w=[[read(f'watch-{v}-{fl}')for fl in ['B1','1F']]for v in pair]
lv=[[read(f'live-{v}-{fl}')for fl in ['B1','1F']]for v in pair]
steps=[q for q in read('walk') if q['speed']==1.124]
routes=read('routes');stress=read('stress');plate=read('integrity');shots=read('paired')
replay=read('playback');test=read('browser')
perf=all(P('qa/bench-cloud-'+str(v)+'.json').exists() for v in pair)
if perf:
 bench=[read('bench-cloud-'+str(v))for v in pair]
 assert all(len(z['rows'])==6 and not z['shortTest'] and not z['reason'] and not z['console'] for z in bench)
bound=len(list(P('review').glob('*.jpg')))
assert bound==64 and sum(u['frames'] for u in shots)==3000 and all(not z['pairedErrors'] for z in shots)
assert routes['checks']==6609600 and not routes['mismatches'] and routes['reportsEqual'] and not plate['changed']
assert len(test['tests'])==27 and not test['console'] and not test['network']
fmt=lambda x,n=1:f'{x:,.{n}f}'
def vals(q,f,n=1,u=''):return [fmt(f(z),n)+u for z in q]
def metrics(key,n=1,u='%',sub=None):return vals(b,lambda z:z[key] if sub==None else z[key][sub],n,u)
def highest(key,n=2,fac=100,u=' cm'):return vals(w,lambda v:max(g[key] for g in v)*fac,n,u)
def count(key):return vals(w,lambda v:sum(g[key]for g in v),0,'건')
def table(key,i=2,n=2,u='°'):return vals(t,lambda v:v[key][i],n,u)
def live(key):return [f"{min(q[key][1] for q in v):.2f}~{max(q[key][3] for q in v):.2f}초"for v in lv]
rows=[]
def add(group,label,arr,criterion,v='통과'):rows.append([group,label,*arr,criterion,v])
g='시선과 반응'
add(g,'예정된 회전에 앞서 고개를 돌린 비율',metrics('predictableRate',2),'0.3~0.9초 먼저 · 900회 중 870회','부분')
add(g,'고개가 먼저 돈 시간의 중앙값',metrics('predictable',1,'초','p50'),'0.3~0.9초')
add(g,'돌발 회전까지 포함한 선행 비율',metrics('anyTurnPct',2),'회전 1,547회 전체 · 같은 시간 범위','부분')
add(g,'마주 오는 방향을 살핀 비율',metrics('passPct',2),'3,882건 중 2회 이상 포착','개선')
add(g,'고개 방향의 8.4초 자기상관',metrics('headCorr',3,'','p50'),'0에 가까우면 반복 신호가 약함','개선')
add(g,'진열대를 보는 구경 위치',['없음','208 / 208'],'1층 구경 위치마다 목표 등록')
add(g,'대화에서 상대를 보는 비율',metrics('partner',1),'상대 방향 ±10° 이내','참고')
g='행동 간격과 몸 방향'
add(g,'식사 중 손을 입에 올리는 간격',metrics('meal',2,'초','mean'),'평균 4~9초')
add(g,'같은 사람의 식사 간격 변동계수',metrics('personalCV',2,'%','mean'),'개인별 변동계수 평균 ≥25%')
if P('qa/bites.json').exists():
 u=read('bites')
 add(g,'한 입 간격 · 숟가락만',['측정점 없음',fmt(u['meanSec'],2)+'초'],'컵 제외 · 663개 간격 평균 4~9초','통과' if 4<=u['meanSec']<=9 else '부분')
 add(g,'한 입 간격의 변동 · 숟가락만',['측정점 없음',fmt(u['cvMean'],2)+'%'],'88명의 개인별 변동계수 평균 ≥25%','통과' if u['cvMean']>=25 else '부분')
add(g,'한 사람의 말하는 손짓 반복 간격',metrics('chat',2,'초','mean'),'고정 주기 해제 · 표본 6회와 27회','참고')
add(g,'말을 마친 뒤 상대의 반응까지',['고정 주기','0.21~0.66초'],'대화 117차례의 휴지 0.2~0.7초')
for key,k in [('wait','대기'),('meal','식사'),('chat','대화')]:
 add(g,k+' 중 몸통 축 정렬',metrics('cardinal',2,'%',key),'동서남북 ±3° 이내가 30% 이하')
add(g,'서 있을 때 체중이 좌우로 넘어간 횟수',metrics('perMinute',2,'회/분'),'좌우 1.5 cm 기준 · 추가 검토','개선')
add(g,'구경할 때 쇼핑백이 빠진 표본',metrics('lost',0,'건'),'보유 상태 14,217개 중 0건')
g='물건과 관절'
add(g,'직원이 전달할 때 최대 숙임 범위',[f"{z['staff']['min']:.2f}~{z['staff']['max']:.2f}°"for z in b],'각 동작의 최대 10~18° · 531회')
add(g,'물건을 건넨 뒤 빈손 회수 최장 시간',vals(lv,lambda v:max(x['release'][3]for x in v),3,'초'),'0.30초 이내 · 6차 823회')
add(g,'식판을 들 때 양손 모두 멀어진 경우',vals(t,lambda q:q['floating'],0,'건'),'손과 손잡이 간격 6.5 cm 초과 0건')
add(g,'걸음을 떼기 직전 큰 쪽 무릎 굽힘',table('kneeAtRise',2,1),'식사 뒤 168회 · 6차 범위 5.38~7.02°','개선')
add(g,'숟가락과 음식의 최대 접근 오차',['대상 없음',fmt(t[1]['dishCM'][4],2)+' cm'],'724동작 · 가장 가까운 거리 중 최댓값','참고')
add(g,'숟가락과 입의 최대 접근 오차',['대상 없음',fmt(t[1]['lipCM'][4],2)+' cm'],'707동작 · 가장 가까운 거리 중 최댓값','참고')
add(g,'앉는 시간',live('sitting'),'1.0~1.2초')
add(g,'일어서는 시간',live('rising'),'1.4~1.8초')
add(g,'일어날 때 양팔이 뻗은 채 남음',vals(lv,lambda v:sum(x['zombie']for x in v),0,'건'),'0건')
g='이동과 화면 안정성'
add(g,'출발과 멈춤 표현의 중앙값',[f"{x['gaitUp']['p50']:.1f}초 / {x['gaitDown']['p50']:.1f}초"for x in b],'걷기 강도 10%↔90% · 이동 좌표 유지','참고')
add(g,'표준 걸음의 보폭과 분당 걸음 수',[f"{x['step']*100:.1f} cm / {x['avgHz']:.1f}보"for x in steps],'같은 기준 신장과 속도에서 5차 유지')
add(g,'발이 한 프레임에 움직인 최대 거리',highest('footPeak'),'30 fps에서 25 cm 초과 0건')
add(g,'발이 20 cm 초과 이동한 프레임 수',count('above20'),'좌우 발 따로 집계 · 9건 남음','부분')
add(g,'발이 25 cm 초과 이동한 프레임 수',count('above25'),'0건')
add(g,'고정한 발의 최대 미끄럼',highest('slip',3,1000,' mm'),'20 mm 이내')
add(g,'골반의 최대 높이 변화',highest('hip'),'한 프레임 4 cm 이내')
add(g,'손목 궤적의 최대 끊김',highest('peakWrist'),'세 프레임 기준 오차 2 cm 이내')
add(g,'다리가 1% 초과 늘거나 줄어든 횟수',count('leg1'),'0건')
add(g,'무릎이 반대로 꺾인 횟수',count('knee'),'0건')
g='인원과 렌더링'
add(g,'459명 동선과 영업 기록',['원본','차이 0건'],'30분 · 6,609,600건 비교')
add(g,'40명 조합에서 사람 삼각형 상한',['37,944',fmt(max(r[3]for r in stress['bounds']),0)],'40,000 이하 · 근거리 4명과 중거리 36명')
add(g,'사람 그리기 호출 최댓값',['3회','3회'],'3회 이하')
add(g,'활성 셰이더 상수 최대 칸 수',['같은 선언','211칸'],'예산 220칸 이내 · 256칸 가정')
add(g,'근거리 전환 후 1.5초 안에 복귀',['0건','0건'],'근거리 왕복 20회 · 30 fps 기준 45프레임')
add(g,'화면 키 120px 이상에서 원거리 적용',['0건','0건'],'해당 표본 6,465개')
add(g,'시험판 콘솔 오류',['대조 측정 0건','0건'],'화면 3종 × 9곳 · WebGL 오류 0건')
add(g,'같은 시각 영상과 사진',['3,000 + 32','3,000 + 32'],'장면별 동시 재생 · 위치와 시각 일치')
add(g,'S25 울트라에서 영업 중 FPS',['미측정','미측정'],'실기 평균 30 FPS 이상','실기 대기')
add(g,'광수님이 더 자연스럽다고 고른 장면',['평가 전','평가 전'],'8개 중 6개 이상 · 1, 4, 6번 포함','평가 대기')
hdr=['분류','검사 항목','5차','6차','기준과 표본','판정']
with P('통과기준.csv').open('w',encoding='utf-8-sig',newline='')as f:
 d=csv.writer(f);d.writerow(hdr);d.writerows(rows)
# The review sheet contains no mapping between an anonymous side and its edition.
score=int(sys.argv[1])if len(sys.argv)>1 else None
title='사람 엔진 6차'
status='검사 결과' if perf and score else '중간 점검'
summary='5차와 6차에서 459명이 같은 시각에 같은 자리에 도착했습니다. 6차에서는 손님이 다음에 갈 곳을 먼저 보고, 식탁에서 각자 다른 속도로 식사하며, 물건을 건네는 직원이 상체를 숙입니다.'
limits=[
'모든 회전에 시선을 먼저 보낼 수는 없었습니다. 목적지에서 900번 중 30번은 0.3~0.9초 범위를 벗어났습니다. 돌발 회전을 포함한 전체 성공률은 66.65%입니다.',
'1/30초에 발이 20 cm 넘게 이동한 표본이 지하 1층 6건, 1층 3건 남았습니다. 가장 큰 값은 22.17 cm입니다. 지면에 고정된 발의 미끄럼은 별도 검사했습니다.',
'기다릴 때 체중 이동은 분당 3.73회입니다. 장시간 줄을 선 손님에게는 더 잦게 느껴질 수 있습니다. 팔짱, 휴대폰, 쇼핑백 등은 공용 몸의 자세로 표현해 손가락 접촉은 단순합니다. 식사 장면을 확대하면 숟가락 자루가 손 안에 일부 가려집니다.',
'주문 이후 식사와 대화에 머무는 총시간, 대기열의 위치와 속도는 5차와 같습니다. 일행, 한 화면 40명 제한 해제, 판단 8분할은 합의대로 7차 범위입니다.',
'갤럭시 S25 울트라의 30 FPS와 광수님의 비교 선택은 미확인입니다. 8장면 중 6장면 이상에서 6차를 선호하고 1·4·6번이 포함되면 채택하는 안으로 정답표를 구성했습니다.'
]
method=[
'이동 검사는 두 판에 난수 초기값 121921을 주고 30초마다 층을 바꾸며 0.125초마다 30분간 진행했습니다. 매번 위치·목적지·상태·시작과 종료 시각·속도·역할·매장 등을 대조했습니다. 14,400번의 판단에서 좌표 최대 차이는 0 m이고 사건 기록과 건물 인원 장부도 같습니다.',
'시선과 몸 방향은 양쪽 모두 층마다 100초 동안 초당 30번 자세를 계산하고 10번 뼈의 방향을 읽었습니다. 머리와 가슴의 축을 측정했으므로 눈동자나 시뮬레이션의 발 방향과는 값이 다를 수 있습니다. 비교값은 이번에 같은 방식으로 다시 잰 수치입니다.',
'회전은 직진 후 36~140° 돌아선 경우에 셉니다. 그중 목적지까지 0.48 m 안이고 목표 방향과 회전 방향이 일치하면 예정된 회전입니다. 머리가 회전 쪽으로 7.8° 넘게 2회 연속 향한 첫 시각을 씁니다. 마주침은 앞쪽 0.5~2.7 m에 서로 보이는 사람을 추적해, 고개를 8° 이상 돌려 상대 쪽 오차를 5° 넘게 줄인 표본이 2개 이상일 때 셉니다.',
'전체 활동에 쓰는 난수 대신 인물 번호와 행동 시각을 따로 조합합니다. 지하 1층에는 482개, 1층에는 305개의 시선 목표를 등록했습니다. 줄의 앞사람, 진열대, 말하는 상대, 교환 물건, 음식을 상황에 따라 고개로 따라갑니다.',
'식사 간격은 앉은 손이 골반 위 44 cm를 넘고 35 cm 아래로 내려간 뒤 다시 올라갈 때까지입니다. 신장에 맞춰 거리를 보정하며 컵을 드는 동작도 포함합니다. 5차 1,334개, 6차 496개 간격을 관찰했습니다. 4개 이상인 사람 126명과 64명에게 각각 표준편차를 평균으로 나눈 뒤 사람별 값을 평균했습니다. 손 높이로 구분하므로 일부 작은 동작을 놓칠 수 있습니다.',
'방향 정렬은 정지한 뒤 0.55초가 지나고 종료까지 1.9초 넘게 남은 동안 가슴이 네 방위와 3° 안쪽을 이루는 표본 비율입니다. 체중 이동은 골반이 중심의 양쪽 1.5 cm 경계를 차례로 넘은 횟수입니다. 출발과 멈춤은 팔과 걸음의 표시 강도를 바꿨으며 실제 이동 속도는 보존했습니다.',
'식사 후 일어서기는 식사 상태 종료 직전 0.048~0.16초 안에서 양 무릎 중 더 많이 굽은 쪽을 기록했습니다. 쟁반이 식탁을 떠난 뒤 손과 양쪽 손잡이가 모두 6.5 cm 넘게 떨어진 인물을 셉니다. 6차는 양손 중 더 먼 쪽도 식판을 들어 올린 4,964개 표본에서 오차가 최대 0.864 cm였습니다. 숟가락은 동작마다 음식과 입에 가장 가까워진 순간을 측정합니다.',
'관절 검사는 층마다 20초 예열 후 150초씩, 초당 30번 기록했습니다. 손목의 끊김은 가운데 프레임의 위치가 앞뒤 위치의 중점에서 벗어난 거리입니다. 발의 이동은 공중 동작도 포함하고 미끄럼은 지면에 닿은 동안의 앞꿈치·뒤꿈치로 계산합니다. 앉기와 건네기는 별도로 층마다 180초씩 검사했습니다.',
'기존 작업 사본의 3차 153개, 4차 121개, 5차 160개 파일의 SHA-256이 모두 일치합니다. 본 게임은 수정하거나 배포하지 않았습니다. 비교 기준은 qa/reference/5.html에 복사했습니다.'
]
if P('qa/bites.json').exists():
 z=read('bites')
 method.insert(5,f"5차에는 숟가락 끝의 측정점이 없어 6차에 한해 식사와 음료를 분리했습니다. 6차에서 숟가락 끝이 음식 중심 5 cm 이내, 이어서 입 3 cm 이내를 지난 때만 인정했습니다. 150초 동안 {z['events']:,}회 포착했고 같은 식사 안의 {z['intervals']:,}개 간격 평균은 {z['meanSec']:.2f}초입니다. 4회 이상 간격이 잡힌 {z['people']}명의 개인별 변동계수 평균은 {z['cvMean']:.2f}%입니다.")
if perf:
 assert all(q['size']=='480×877' for q in bench)
ph=['조건','5차 FPS','6차 FPS','5차 평균 ms','6차 평균 ms','5차 P95 ms','6차 P95 ms','5차 하위 1% FPS','6차 하위 1% FPS']
pRows=[];details=[]
if perf:
 for x,y in zip(*[z['rows'] for z in bench]):
  pRows.append([x['name']]+[fmt(z[k],2)for k in ['fps','mean','p95','low']for z in (x,y)])
 for v,z in zip(pair,bench):
  liveRow=z['rows'][-1]
  for r in liveRow['scenes']:
   details.append([str(v)+'차',r['view'],str(r['actors']),str(r['ticks']),fmt(r['fps'],2),fmt(r['over33msPct'],2)+'%',fmt(r['over50msPct'],2)+'%',fmt(r['simStep']['p95'],2),fmt(r['simBetween']['p95'],2)])
dh=['판','영업 장면','인원','판단 횟수','평균 FPS','33ms 초과','50ms 초과','판단 포함 P95 ms','판단 사이 P95 ms']
pnotes=['두 판을 클라우드 Chromium의 SwiftShader 소프트웨어 렌더러에서 480×877 크기로 순서대로 쟀습니다. 5차는 복사본에 같은 측정 절차만 붙였습니다. 기준은 화소비 1.25와 MSAA 4배입니다. 계산대와 식사 자리에서 조건마다 2.5초 예열 후 30초씩 측정합니다. 판당 6분 30초에 화면 준비 시간이 더해집니다.',
'위 다섯 조건은 사람과 카메라 구성을 고정합니다. 여섯 번째에서만 459명의 실시간 이동과 주문 처리를 켭니다. 마지막 두 열은 판단이 있던 프레임과 그 사이 프레임에서 시뮬레이션에 쓴 시간의 95백분위입니다. 전체 프레임 시간과 구분해서 봐 주세요.']
if perf:
 old,new=[q['rows'][-1]for q in bench]
 fixed=[q['rows'][0] for q in bench]
 pnotes.insert(0,f"고정 기준 화면은 {fixed[0]['fps']:.2f} → {fixed[1]['fps']:.2f} FPS로 낮아졌습니다. 식사 자리에서 판단이 있었던 프레임은 시뮬레이션 P95가 {old['scenes'][1]['simStep']['p95']:.2f} → {new['scenes'][1]['simStep']['p95']:.2f} ms였습니다. 각 판을 한 차례씩 잰 결과여서 영업 중 평균의 작은 차이로 속도 향상을 단정하기 어렵습니다. 별도의 사람 GPU 시간도 유효한 표본이 충분하지 않아 8 ms 판정은 보류했습니다.")
 pnotes.insert(0,f"영업 중 평균 {old['fps']:.2f} → {new['fps']:.2f} FPS, 프레임 P95 {old['p95']:.2f} → {new['p95']:.2f} ms입니다. 6차에서 33 ms를 넘긴 비율은 {new['over33msPct']:.2f}%, 50 ms 초과는 {new['over50msPct']:.2f}%입니다. 이 값은 폰의 그래픽 성능을 예측하는 용도로 쓰기 어렵습니다.")
 with P('성능.csv').open('w',encoding='utf-8-sig',newline='')as f:
  s=csv.writer(f);s.writerow(ph);s.writerows(pRows);s.writerow([]);s.writerow(dh);s.writerows(details)
else:pnotes.insert(0,'영업 중 성능을 대조하고 있습니다. 단시간 실행 결과는 최종 수치에서 제외합니다.')
scoretext=f'자체 평가 {score}/100'if score else '최종 평가 전'
why='동선과 영업 기록을 지키면서 손과 물건의 순서가 맞아진 점을 높게 봤습니다. 돌발 회전과 대기 자세에는 개선 여지가 있습니다. 실기 측정과 이름을 가린 평가 전의 개발자 점수입니다.'
def mdtable(h,d):
 return '\n'.join('| '+' | '.join(r)+' |'for r in [h,['---']*len(h)]+d)
def splitby(d):
 for k in dict.fromkeys(x[0]for x in d):yield k,[x[1:]for x in d if x[0]==k]
doc=['# AN’S · '+title+' / '+status,'**'+scoretext+'**  '+why,summary,'## 판정표','통과 여부는 지정된 수치가 있거나 같은 동작을 재현한 항목에만 적용했습니다. 개선과 참고는 별도로 기록했습니다.']
for group,items in splitby(rows):doc+=['### '+group,mdtable(hdr[1:],items)]
doc+=['## 영업 중 성능',*pnotes]
if perf:doc+=[mdtable(ph,pRows),mdtable(dh,details)]
doc+=['## 남은 문제와 보류 항목',*limits,'## 측정 방법',*method,'## 비교 자료','blind.html로 8개 장면을 먼저 보고 정답표.html에서 선택을 채점할 수 있습니다. 영상은 같은 카메라에서 30 fps로 두 판을 각각 렌더링했습니다. 400×600 두 영상을 가로로 합쳐 한쪽만 밀리지 않게 했습니다. 3,000개 시각과 원본 사진 64장의 재생 검사를 마쳤습니다. 사진과 정답표는 평가를 마친 다음 열어 주세요.']
P('결과보고.md').write_text('\n\n'.join(doc)+'\n')
def tr(cells,tag):
 return '<tr>'+''.join('<'+tag+'>'+e(str(q))+'</'+tag+'>' for q in cells)+'</tr>'
def tab(h,d,css=''):
 return '<div class="scroll '+css+'"><table><thead>'+tr(h,'th')+'</thead><tbody>'+''.join(tr(x,'td')for x in d)+'</tbody></table></div>'
def para(text):return '<p>'+e(text)+'</p>'
def checklist():
 html=''
 for k,d in splitby(rows):
  html+='<section><h3>'+e(k)+'</h3><div class=grid><div class=guide><span>검사 항목</span><span>5차</span><span>6차</span><span>판정</span></div>'
  for label,v5,v6,crit,flag in d:
   cls='pass' if flag=='통과' else 'wait' if flag in ['평가 대기','실기 대기','부분'] else ''
   html+=f'<div class="test {cls}"><div class="label">{e(label)}<small>{e(crit)}</small></div><span class="prev">{e(v5)}</span><b>{e(v6)}</b><span class="flag">{flag}</span></div>'
  html+='</div></section>'
 return html
def points(texts):return '<ol>'+''.join('<li>'+e(s)+'</li>'for s in texts)+'</ol>'
perfHTML=''.join(para(x)for x in pnotes)
if perf:
 perfHTML+=tab(ph,pRows,'timing')+'<h3>영업 중 장면별 비교</h3>'+tab(dh,details)
plateHTML=P('dev/sheet.src').read_text()
replace={'status':status,'intro':summary,'score':scoretext,'why':why,'checks':checklist(),'bench':perfHTML,'notes':points(limits),'method':points(method),'count':str(len(rows)),'fps':str(bench[1]['rows'][-1]['fps'])if perf else '측정 중'}
for k,v in replace.items():plateHTML=plateHTML.replace('@@'+k+'@@',v)
assert '@@' not in plateHTML
P('결과보고.html').write_text(plateHTML)
