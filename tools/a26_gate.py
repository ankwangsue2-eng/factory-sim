#!/usr/bin/env python3
"""백화점 a26 올리기 전 문지기 (광수 12/25 "앞으로 내가 이런 거 찾지 못하게 한 번만 해").
  python3 tools/a26_gate.py [--기준 origin/main] [--다]
브라우저 없이 도는 검사를 한 번에(약 1~2분). 하나라도 기준을 넘으면 끝값 1 → push 막힘(tools/install_hooks.sh).
새 검사를 만들면 CHECKS 에 한 줄 더함. 늘 있는 예외는 '허용' 수로만 적고 이유를 옆에 씀 — 늘리지 말 것.
화면이 있어야 도는 검사(올리기 전 따로): wall_joint_check --seam · cut_check · edge_rail_check · niche_check · glass_fit_check"""
import re,subprocess,sys,os,tempfile,time
from concurrent.futures import ThreadPoolExecutor
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');os.chdir(R)
A='lab/gpt/a26'
# 이름, 명령, 무엇을, 세는 법(정규식 → 수), 허용
CHECKS=[
 ('시설',['python3','tools/facility_check.py'],'방마다 할 일에 필요한 물건, 채운 물건끼리·진열대와 겹침(12/28 부터 겹침도 막음)',None,0),
 ('표지·소화기',['python3','tools/exit_sign_check.py'],'유도등 색·화살표·방향·간격, 기댈 곳 없는 소화기',None,0),
 ('주방 기계',['python3','tools/kitchen_check.py'],'오븐·냉장고 문 앞, 진열대 방향',r'→ 막힘·등진 것 (\d+)개',0),
 ('혼자 선 문',['node','tools/lone_door_check.js'],'벽 없는 문, 에스컬 화살표',r'X (\d+)건',0),
 ('계단참',['node','tools/landing_check.js'],'첫 단 어긋남',r'어긋남 (\d+)',2), # 지하2 S·S동 0.48 m — 도면을 바꿔야 해서 광수 결정 전까지
 ('계단판',['node','tools/stair_plate_check.js'],'디딤판만 떠 있는 계단: 11·12층 안 계단의 콘크리트 판·바닥 끝 보, 모든 계단실·영화관·1→2층 6단·8층 둥근 계단의 단 이음, 미디어아트관 계단 밑 창고 벽·영상(장부 42·43)',r'밑판 없는 계단 (\d+)건',0),
 ('멀리·가까이',['python3','tools/lod_match_check.py'],'배율 따라 물건이 바뀌는 것',r'물건: (\d+) 건',0),
 ('벽 진열장',['python3','tools/shelf_fit_check.py'],'장 사이 틈·높이·폭',None,0),
 ('문·승강기 앞',['python3','tools/clear_front_check.py'],'앞을 막은 작은 물건, 매장 입구 안쪽 2 m 길 1.5 m(지하1~10층)',None,0),
 ('받침과 상품',['node','tools/goods_anchor_check.js'],'마네킹·상품이 받침 밖, 빈 받침',r'어긋남 (\d+)건',0),
 ('매대 앞',['node','tools/goods_front_check.js'],'마네킹 받침이 매대 손님 쪽 앞 0.9 m를 막은 곳(2~10층)',r'막힘 (\d+)곳',0),
 ('안팎 한 선',['node','tools/shell_fit_check.js'],'바닥 끝·층 높이·중정 난간이 밖의 곡선과 1 cm 안',r'안팎 어긋남 (\d+)건',0),
 ('유리 한 가지',['node','tools/glass_one_check.cjs'],'중정이 유리로 막혔나, 유리 색을 glass26.js 밖에서 따로 정한 곳',r'유리 어긋남 (\d+)건',0),
 ('계산대 보임',['python3','tools/till_sight_check.py'],'매장 입구에서 계산대가 안 보이는 매장(shapely 필요)',r'안 보이는 매장 (\d+)곳',0),
 ('뜬 상품',['python3','tools/shops26_rest.py','--보기'],'휜 매대 위에서 받침 없이 뜬 상품. 고치기 = shops26_rest.py 를 0건 될 때까지',r'뜬 상품 (\d+) 건',0),
 ('유리 덮개',['python3','tools/shops26_case.py','--보기'],'보석·시계 매장은 진열대 모두 유리, 다른 매장은 없음(광수 12/29), 상품이 유리를 안 뚫음',r'어긋난 것 (\d+) 건',0),
 ('중정 벽 옆 물건',['node','tools/court_fit_check.js'],'2~7층 벽 옆 의자·화분 겹침·뜸, 4층 마당 소화전함 앞 막힘',r'어긋남 (\d+)건',0),
 ('중정 계단실',['node','tools/court_stair_check.js'],'카페 계단실·바닥 조각이 휜 중정 벽선 밖으로 나간 곳',r'벽선 밖(?:으로 나간 것)? (\d+)건',0),
 ('맨벽',['node','tools/skin_bare_check.js'],'방 안에서 보이는 벽에 마감판이 안 붙은 토막(2~7·10층)',r'맨벽 모두 (\d+)곳',2), # 7층 남쪽 주방·창고 사이 6 cm 토막 벽(282·317) 옆 0.1~0.18 m — 구석이라 판이 설 자리가 없음
 ('승강기 겹침',['node','tools/lift_face_check.cjs'],'깜빡이는 겹친 면',r'모두 (\d+) 건',0),
 ('위아래 이음',['node','tools/vertical_check.js'],'계단·승강기·에스컬·샤프트·기둥·옥상이 층마다 같은 자리(1 cm). 예외는 그 파일 EXC 에 까닭과 함께',r'1 cm 넘는 어긋남 (\d+)건',0),
 ('지하 기둥·걷는 길',['python3','tools/basement_lane_check.py'],'지하 2~5층: 찻길·건널목·파란 길 위 기둥 0, 기둥이 층마다 같은 자리·줄 간격, 파란 길·건널목 너비 1.8 m 한 값(1 cm), 턱 0. 못 넓히는 곳은 그 파일 BAND_EXC 에 까닭',r'어긋남 (\d+)건',0),
 ('지하 차',['node','tools/cars38_check.cjs'],'지하 2~5층 차끼리·사람·기둥과 겹침, 칸 밖에 선 차, 갑자기 생기고 사라짐(시각 일곱 번 건너뛰고 세 번 흐름)',r'문제 (\d+)',0),
 ('유리 안 자료',['python3','tools/inside_bin_check.py'],'유리 안 실내 자료 칸 자리·깨진 유리 세모',r'어긋남 (\d+)건',0),
 ('실내 그림 때',['node','tools/inside_fresh_check.cjs'],'층 진열을 바꾸고 밖에서 보이는 실내(inside-<층>)를 안 구운 층(광수 12/25 안팎이 똑같게)',r'옛 실내 그림 (\d+)층',0),
 ('안팎 경사로',['node','tools/ramp_out_check.js'],'바깥 땅 경사로 구덩이와 지하 경사로의 폭(3곳), 직원 경사로 높이. 들어감·나감 높이는 위아래 이음 10번',r'어긋남 (\d+)건',0),
]
def one(c):
 n,cmd,what,rx,ok=c;t=time.time()
 try:p=subprocess.run(['nice','-n','10']+cmd,capture_output=True,text=True,timeout=400)
 except subprocess.TimeoutExpired:return n,what,False,'400초 넘음',''
 out=p.stdout+p.stderr
 if rx:
  m=re.findall(rx,out);k=int(m[-1]) if m else None
  good=k is not None and k<=ok;s=f'{k}건'+(f'(허용 {ok})' if ok else '') if m else '숫자를 못 읽음'
 else:good=p.returncode==0;s='합격' if good else '불합격'
 return n,what,good,s+f' · {time.time()-t:.0f}초','' if good else out[-900:]
def main():
 a=sys.argv[1:];base=a[a.index('--기준')+1] if '--기준' in a else 'origin/main'
 if '--다' not in a and not subprocess.run(['git','diff','--name-only',base+'...HEAD','--',A],capture_output=True,text=True).stdout.strip():
  print('a26 바뀐 것 없음');return 0
 bad=0
 # 합치다 만 표시, 문법
 js=[f'{A}/packs/'+f for f in os.listdir(f'{A}/packs') if f.endswith('.js')]
 for f in js+[f'{A}/index.html']:
  if re.search(r'^(<{7} |>{7} )',open(f,encoding='utf-8',errors='ignore').read(),re.M):print('X 합치다 만 표시:',f);bad=1
 for f in js:
  if subprocess.run(['node','--check',f],capture_output=True).returncode:print('X 문법:',f);bad=1
 with tempfile.NamedTemporaryFile('w',suffix='.html',delete=False) as t:t.write(subprocess.run(['git','show',f'{base}:{A}/index.html'],capture_output=True,text=True).stdout)
 p=subprocess.run(['python3','tools/packs_check.py',t.name,f'{A}/index.html'],capture_output=True,text=True);os.unlink(t.name)
 if '합격' not in p.stdout or '불합격' in p.stdout:print('X 묶음 번호:',p.stdout[-400:]);bad=1
 with ThreadPoolExecutor(2) as ex:
  for n,what,good,s,out in ex.map(one,CHECKS):
   print(('O ' if good else 'X ')+f'{n}: {s} — {what}',flush=True)
   if not good:bad=1;print(out)
 print('합격' if not bad else '불합격 — 고친 뒤 다시');return bad
sys.exit(main())
