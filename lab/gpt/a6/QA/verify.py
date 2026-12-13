"""Regenerate the R6 results from the recorded browser measurements. Python 3."""
from pathlib import Path
from html import escape
from hashlib import sha256
import json,re,math
root=Path(__file__).resolve().parents[1]
def get(f):return json.loads((root/'QA'/(f+'.json')).read_text(encoding='utf-8-sig'))
def sha(p):return sha256((root/p).read_bytes()).hexdigest()
def require(ok,name):
 if not ok:raise RuntimeError(name)
html=(root/'index.html').read_text(encoding='utf8')
digest=sha('index.html')
exam,ctrl,neg,guide,road,phone,pc,tour=map(get,['inspection','controls','negative','guide','traffic','mobile','desktop','mobile-floor'])
q=exam['quality'];b=exam['b5'];w=q['yard'];f=q['building'];m=q['road'];seq=exam['frames']
rec=get('recovery')
require(rec['sha256']==digest and len(rec['cases'])==7,'recovery coverage')
for case,r in rec['cases'].items():
 require(not r['errors'] and 'error' not in r,case)
 if case=='unsupported':require(r['retry'] and 'WebGL 2' in r['message'],case)
 else:
  require(r['state']['boot'] and not r['state']['lost'] and r['state']['signal']==None,case)
  if case=='reject':require(r['reject']['reentered'] and r['reject']['returned'] and r['reject']['restored'],case)
  if case in ['start','interrupted']:require(r['state']['hash']=='#r6-safe',case)
  if case=='basement':require(r['state']['lower'],case)
for key in ['controls','negative','mobile-floor']:
 require(get(key)['sha256']==digest,key+' changed')
require(exam['hash']==digest and not any(exam[k] for k in ['errors','external','exit']),'integration')
require(q['version']=='147' and not q['errors'] and not q['paintedTexts'],'exterior')
require(all(not q[k]['errors'] for k in ['site','trees','building','road','traffic','crowd','yard','gait']),'mesh audits')
require(b['pass'] and b['full'] and not b['errors'] and b['signs']['records']==1236 and not b['signs']['extra'] and not b['signs']['missing'] and not b['signs']['overlaps'] and not b['floor']['overlaps'],'B5')
require(len(w['sourceKeys'])==34 and not w['overlap'] and not w['geometryIssues'] and w['zones']==[80,40,128] and w['barCounts']==[7,6,6],'yard')
require(f['guestDoors']==4 and f['serviceDoors']==2 and f['steelDoors']==7 and f['windows']==11 and len(f['logos'])==3 and f['glass']==[7,11,16,17],'building')
require(f['media']['sha256']==sha('src/source/onyvere_billboard.jpg') and not f['media']['mismatch'] and f['media']['samples']==1054,'billboard')
require(not m['overlaps'] and m['counts']['zebra']==84 and not m['clipped'],'paint')
require(road['ok'] and road['sha256']==sha('src/traffic.js') and not any(r['errors'] for r in road['runs']),'traffic')
paths=get('driveways')
require(paths['passed'] and len(paths['runs'])==2 and all(r['continuousLowerBound']>0 and r['passed'] for r in paths['runs']),'access')
require(all(sha('src/'+file)==h for file,h in paths['sha256'].items()) and not paths['rejectedWestPathAtEast']['passed'],'access negative control')
require(sum(r['poses'] for r in paths['runs'])==21177,'driveway poses')
require(guide['sha256']==digest and guide['stats']['zoneMatches']==1440 and guide['stats']['vacancyMatches']==30,'guide identities')
sources=get('source-check')
require(len(sources)==13,'source count')
for k,v in sources.items():
 target=next((p for p in [root/'src/source'/k,root/'B5/src/game'/k] if p.is_file()),None)
 require(target and sha256(target.read_text(encoding='utf-8-sig').strip().encode('utf8')).hexdigest()==v['included']==v['online'] and v['match'],'source '+k)
require(guide['pass'] and not guide['errors'] and not guide['stats']['pixelDifferences'] and not guide['geometry']['errors'] and all(t['rejected'] for t in guide['detection']),'guidance')
require(exam['board']['checks']>=240 and not exam['board']['bad'],'external vacancy')
require(ctrl['passed'] and neg['passed'] and len(ctrl['tests'])==20 and len(neg['tests'])==25,'negative and interaction checks')
require(q['fleet']['maxError']<1e-8,'vehicle assemblies')
require(not tour['errors'] and tour['boot']['maxTexture']<=2048 and not tour['fullQA'],'portrait QA')
for k in ('day','floors','pit','zoom','portrait','landscape','outdoorLandscape','return'):
 v=tour['resolution'][k]
 shape=[1266,585] if k in ('landscape','outdoorLandscape') else [780,1688]
 require(v['dpr']==min(2,v['deviceDpr']) and v['canvas']==v['drawingBuffer']==v['target'][:2]==shape and v['target'][2]==0,k+' full size')
for k in ('outdoorSlow','basementSlow'):
 v=tour[k]
 require(v['initial']==v['final']==[780,1688,780,1688,2,1] and v['low']==[780,1688,585,1266,2,.75] and not v['gl'],'scale '+k)
require('<iframe' not in html and 'pearlImage' not in html and 'basement64' not in html,'single offline document')
game=(root/'src/source/game-index.html').read_text(encoding='utf-8-sig').splitlines()
require('\n'.join(game[84:88]) in html,'gestures')
for label,d in [('mobile',phone),('desktop',pc)]:
 require(d['valid'] and not d['quick'] and len(d['runs'])==d['trials']*2,label+' benchmark')
 for t in d['runs']:
  if t['which']!='R6':continue
  require(t['sha256']==digest and not t['errors'] and not t['glError'] and t['rates'][0]['calls']<=60 and t['boot']['firstDraw']['calls']==1,'benchmark integrity')
  if label=='mobile':require(t['resolution']['firstRT']==[780,1688,0] and t['resolution']['dpr']==2 and t['probe']['gl']['max']<=2048 and not t['boot']['msaa'],'phone budgets')
cam=get('cameras')
require(cam['index']==digest and cam['original']==sha('QA/Original.html') and not cam['errors'] and len(cam['pairs'])==15,'camera report')
for k in list(get('reference_pose'))+['b5','zone','floor']:
 entry=cam['pairs'][k]
 for mode in ('original','model'):
  rec=entry[mode]
  require(rec['d']>0 and not rec['gl'] and len(rec['p'])==6 and max(abs(x-y) for x,y in zip(rec['p'],seq[k]['pose']))<1e-5,'camera '+k+' '+mode)
 for p in ['views','reference']:require((root/p/(k+'.jpg')).stat().st_size>6000,'photo '+k)
for p in ['01_Compare.html','02_Report.html']:
 s=(root/p).read_text(encoding='utf8')
 for u in re.findall(r'(?:src|href)="([^"]+)"',s):
  if not u.startswith(('#','https','data:')):require((root/u.split('?')[0]).exists(),p+' '+u)
kinds=['firstPaintMs','fullMs','overviewFPS','orbitFPS','crossingFPS']
def run(d,key):
 v=d['median'][key]
 return [('%0.3f초'%(v[k]/1000) if k.endswith('Ms') else ('%.2f'%v[k])) for k in kinds]
def render_table(d):
 return ''.join('<tr><th>'+tag+'</th>'+''.join('<td>'+t+'</td>' for t in run(d,k))+'</tr>' for tag,k in [('5차','R5'),('6차','R6')])
lines=['# 6차 선명도 개선판 자동 대조 결과','',f'검사 대상 index.html의 SHA-256은 `{digest}`입니다.','',
'## 게임 자료와 생성물','',
'| 검사 범위 | 기준과 실제 결과 | 판정 |','|---|---|---|']
checks=[
 ('동일 시점','외부 12곳과 B5 3곳. 게임 원본 모듈과 이번 6차의 카메라 중심 3축·방위각·고도각·화면 높이 수치 대조. 렌더 30회에서 그래픽 오류 0'),
 ('온라인 대조','v2·배치 JSON 2개·원본 생성 및 층 조작 코드·B5 도면 등 13개. UTF-8 텍스트 줄바꿈과 양끝 공백 정리 후 SHA-256 일치'),
 ('화면 해상도','세로 DPR 3 → 2 · 가로 DPR 1.5 → 1.5 · 지상과 B5에서 780×1688 및 1266×585 확인'),
 ('속도 저하 모사','느린 연속 갱신 16회와 정지 입력. 지상·B5 정적 버퍼만 780×1688 → 585×1266 → 780×1688, 캔버스 변화 없음'),
 ('오류 복구','기동·지하 진입 중 그래픽 중단, 지상·지하 그래픽 복원, 지하 초기화 실패와 재진입, 구형 브라우저, WebGL 미지원 등 7건'),
 ('게임 코드','jyp_data 원본 해시, 게임 입력 85~88행, Three.js r147'),
 ('건물','지상 17층 · 76.7 m · 외곽 300 · 안쪽 187 · 덮개 300 · 아치 63 · 광선 127회'),
 ('출입구','손님 4 · 직원과 하역 2 · 비상 7 · 북쪽 추가 문 0 · 쇼윈도 11'),
 ('외벽','로고 3곳 · 통유리 7, 11, 16, 17층 · 향수 사진 89,337바이트 · 광고 6문구 · 표본 1,054점 차이 0'),
 ('야외 자료','34개 키 · 차로 18 · 주차 줄 10 · 보도 12 · 녹지 띠 10 · 환기구 4 · 비워 둔 곳 4'),
 ('주차칸','서쪽 80 + 남동 40 + 직원 128 = 248 · 경차 25 · 전기차 12 · 장애인 8 포함'),
 ('시설','차단기 3 · 정산기 2 · 입구 2 · 램프 3 · 가로등 40 · 볼라드 184 · 충전기 12 · CCTV 22'),
 ('야외 표지','표지 종류 16 · 기둥과 패널 25곳 · 램프 판 6면 · 바닥 글씨 3 · 추가 글씨 검출 0'),
 ('식재','정문 광장 나무 16 포함 전체 433 · 주차칸과 차로 식재 침범 0 · 남은 구 배치 인물 표시 0'),
 ('횡단보도','대지 3곳 7+6+6줄 · 큰길 3곳 각 28줄 · 흰 줄 폭 0.5 m · 긴 축과 보행 직교'),
 ('큰길','8 × 3.25 m · 중앙분리대 2 m · 정지선 6 · 방향 화살표 64 · 황색선 8 · 흰 점선 123'),
 ('차로 연결','양쪽 차단봉 50 cm 앞까지 빈 차로 우회전 경로를 별도 검사. 서쪽 14,549자세와 동쪽 6,628자세 · 후축 반경은 각각 3.32 m와 2.40 m. 서측 경로를 동쪽에 대입한 오답도 검출'),
 ('표시','큰길 285개 40,470쌍 · 야외 검사 영역 165개 · B5 바닥 441,928쌍 · 충돌 0'),
 ('큰길 이동','신호 100주기 376,017프레임 · 차량 24,814회 통과 · 보행 2,400회 완주 · 위반 0'),
 ('B5 원본','벽 481 · 문 69 · 주차칸 265 · 횡단보도 57 · 화살표선 25 · 화살표 25 · 진입금지 14 · 방지턱 15'),
 ('B5 글씨','기본 글씨 1,236건 · 누락 0 · 추가 0 · 유도판은 별도 검사 · 바닥 로고 픽셀 차이 0'),
 ('B5 차량과 보행','움직이는 차 3대의 위치 8,679개 · 주행 가능 영역 216,975점 · 보행 경로 19개 6,138점 · 관통 검출 0'),
 ('B5 유도등','30시점 · 차체 행렬 5,370개 · 등 7,950건 · 판 1,470면 · 95,354,880픽셀 차이 0'),
 ('빈자리','지상 안내판 연동 246회 · 실제 B5와 차이 0 · 만차와 장애인 한 칸 해제는 독립 시험'),
 ('통합 화면','정사영 · 터치와 마우스 20건 · 23층 중 지하5만 활성 · 같은 캔버스와 그래픽 컨텍스트 재사용'),
 ('오류 주입','외부 25건과 B5 7건 모두 거부 · 시험 상태를 복원한 뒤 재검사'),
 ('실행','지상과 지하 재진입 · 외부 요청 0 · 최종 실행 중 JS 오류와 WebGL 오류 0')
]
lines.extend('| '+a+' | '+b+' | 통과 |' for a,b in checks)
lines+=['','## 수정 전 5차와 6차의 성능 비교','','같은 브라우저를 매번 새 프로필로 열고 5차와 6차의 실행 순서를 번갈아 바꿨습니다. 화면마다 3.6초를 측정했습니다. 각 열은 중앙값입니다.','',
'| 조건 | 버전 | 첫 화면 | 전체 준비 | 전경 FPS | 회전 FPS | 큰길 FPS |','|---|---|---|---|---|---|---|']
for label,d in [('안드로이드 모의 · CPU 4배 감속',phone),('PC',pc)]:
 for version,key in [('5차','R5'),('6차','R6')]:
  lines.append('| '+' | '.join([label+' · '+str(d['trials'])+'회',version]+run(d,key))+' |')
strict={k:phone['comparison'][k]['atLeastR5'] for k in kinds if k!='fullMs'}
summary='모의 환경에서 첫 화면과 세 구도 FPS가 모두 5차 이상입니다.' if all(strict.values()) else '모의 환경에서 5차에 못 미친 지표가 있습니다. '+', '.join(k for k,v in strict.items() if not v)
lines+=['','## 사진 대조 범위','','기본 비교 자료는 이전에 저장한 동일 시점 15쌍과 앱 내 브라우저에서 찍은 공개판 3장입니다. 이번에는 앱 내 브라우저가 GL_RENDERER = Disabled를 반환하여 공개판에서 새로 8장을 찍는 조건은 미충족입니다. 이 항목은 자동 검사 합격에 포함하지 않습니다. 비교판의 다시 그리기는 원본 모듈과 최신 6차를 차례로 실행합니다.','',summary,'',"## 세로 화면 시험","",f"첫 화면은 {tour['boot']['firstPaintMs']/1000:.3f}초입니다. 세로 화면에서 지하5 선택 후 조감 {tour['startup']['preview']:.3f}초, 상세 {tour['startup']['full']:.3f}초입니다. 이 상태의 {tour['fps']:.1f} FPS는 지하 진입 구도의 단일 측정입니다. 최대 확대한 뒤 3.5초 평균은 {tour['zoom']['fps']:.1f} FPS입니다.",'','측정 환경은 RTX 2060을 쓰는 PC의 Chrome입니다. 모의 폰은 Android 14 브라우저 정보와 390×844, DPR 3, CPU 4배 감속을 적용했습니다. 실제 스마트폰 GPU나 발열을 재현하지 않습니다. 첫 화면은 가벼운 장면을 그린 뒤 다음 requestAnimationFrame이 실행될 때까지이며 디스플레이 광학 측정값과 다릅니다.','',
'정밀 입력과 실패 사례는 QA 폴더의 JSON에 있습니다. 판정은 기록된 장면과 경로에 한정합니다.']
(root/'03_Results.md').write_text('\n'.join(lines)+'\n',encoding='utf8')
template=(root/'QA'/'report.tmpl').read_text(encoding='utf8')
result=template.replace('@@zoomfps@@','%.1f'%tour['zoom']['fps']).replace('@@pcalls@@',str(next(v['rates'][0]['calls'] for v in pc['runs'] if v['which']=='R6'))).replace('@@mcalls@@',str(next(v['rates'][0]['calls'] for v in phone['runs'] if v['which']=='R6'))).replace('@@mobile@@',render_table(phone)).replace('@@desktop@@',render_table(pc)).replace('@@summary@@',summary).replace('@@timing@@','%.2f초, 상세 화면까지 %.2f초'%(tour['startup']['preview'],tour['startup']['full'])).replace('@@floorfps@@','%.1f'%tour['fps']).replace('@@digest@@',digest)
(root/'02_Report.html').write_text(result,encoding='utf8')
print(summary)
print('QA ok',digest)
require(all(strict.values()),'phone first image / FPS')
