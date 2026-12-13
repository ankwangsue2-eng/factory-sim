#!/usr/bin/env python3
"""층 완료 검사 매크로(백화점) — 광수가 정한 기준을 사람이 기억하지 않아도 기계가 지키게.

쓰는 법 (저장소 맨 위에서)
  python3 tools/floor_gate.py check <층> [--fast]   # 기계 검사 ①~⑯·⑲ — 하나라도 X면 끝 코드 1. --fast = 화면(브라우저) 검사 빼고(약 3초)
  python3 tools/floor_gate.py ready <층>            # 기계 검사 + 눈검사(⑰ docs/dept/검사/<층>_눈검사.json 모든 물건 80 이상) → '광수 확인 요청' 단계로
  python3 tools/floor_gate.py start <층>            # 다음 층 시작해도 되나(⑱ 앞층 광수 OK 기록 docs/dept/승인/<앞층>.md)
  python3 tools/floor_gate.py plan-ok <날짜>        # 평면(floors.json·평면 그림)이 바뀐 뒤 광수 허락 기록(docs/dept/승인/평면_<날짜>.md)을 쓰고 기준을 새로 잡음
  pre-push 자동: sh tools/install_hooks.sh <이름> 하면 dept 파일이 바뀐 push 때 check(전체)가 돌고 실패하면 push 막힘(급할 때 FLOOR_GATE_FAST=1 이면 --fast)
눈검사 기록 형식 docs/dept/검사/<층>_눈검사.json (별도 눈검사 에이전트가 씀 — 만든 쪽 아님):
  {"층":"B5","검사자":"눈검사 에이전트(Fable) 이름","날짜":"2026-12-11 14:00","사진폴더":"/home/claude/ws/dept_photos/B5",
   "사진":["obj_B5_냉동기.png", …],"점수":{"냉동기":82, …(nav.objs의 모든 물건 키)},"인상":82,"메모":{"냉동기":"…"}}
  → 모든 물건 점수 ≥80, 빠진 물건 없음, 검사자·날짜 있음이면 ⑰ 통과.
광수 OK 기록 docs/dept/승인/<층>.md: '날짜: …' 줄과 '광수: (말 원문)' 줄이 있어야 ⑱ 통과.
순서: 기계 검사(check) 통과 → 눈검사 80↑(ready) → 폰에 올림 → 광수 OK 기록(docs/dept/승인/<층>.md) → 다음 층(start)

이 검사가 지키는 광수 규칙(번호 = 출력 줄):
 ①  길찾기 검사(dept_check) — 만든 층 전부 다시(회귀): 문마다 사람 길, 손님 1.8 m·직원 1.2 m 폭, 서는 곳, 주차 칸마다 보행 띠, 걷는 곳 한 덩어리, 칸 크기
 ②  평면은 허락받은 것 그대로(docs/dept/floors.json에서 다시 만든 층 자료 = 저장소 dept/<층>.js), 평면이 바뀌었으면 광수 허락 기록 있어야
 ③  표지는 실제 건물에 있는 종류만(디자인 기준서 17종 + 광수가 넣으라 한 키오스크), 떠 있는 방 이름표 없음(DEPT.debugLabels 기본 false)
 ④  차·사람은 아직 안 넣음(세운 차·사람 = 인스턴스 0) — 맨 마지막 단계에
 ⑤  글씨 아틀라스 넘침 0(넘치면 엉뚱한 글자가 찍혔던 버그)
 ⑥  폰 속도: 층 하나 그리기 +20·삼각형 +12만 이하(12/12 8만→9만→12만), 공장 기본 화면은 백화점을 끈 것(?nodept)과 같음
 ⑦  콘솔 오류 0(시험 환경에서 막힌 웹폰트·헤드리스 GL 알림은 뺌)
 ⑧  색: 마감재(문·벽·바닥·칸막이)는 팔레트 밖 진한 색이면 실패(⑧a), 그 밖의 물건은 경고만
 ⑨  HANDOFF.md에 그 층 기록 한 줄
 ⑩  차 모델 4종(car_models.js — sedan·suv·compact·van) 그대로 보관
 ⑪  작업 잠금: 이 작업자가 dept 잠금을 갖고 있음
 ⑫  사람 길 1.8 m(①의 결과) · 주 동선 3.0 m(매장층부터 — 주차층은 보행 띠 1.8 m)
 ⑬  기둥에 노랑·검정 띠 금지(노랑은 높이 제한 봉·과속방지턱·멈춤턱 반사 띠·계단 논슬립·후방만)
 ⑭  반투명 덩어리 금지(투명 재질 opacity<1은 유리·바닥 그늘 띠만)
 ⑮  물건별 가까이 사진 세트가 nav.objs 모든 종류에 있음(광수 확인용, 저장소 밖 DEPT_PHOTOS/<층>/)
 ⑯  표지 글자에 화살표 글자(↑↓←→▲▼◀▶ 등) 금지 — 화살표는 도형으로(폰에서 일자로 보였음)
 ⑰  (ready) 별도 눈검사 에이전트 결과 모든 물건 80점 이상
 ⑱  (start) 앞층을 광수가 폰으로 보고 OK한 기록(날짜·광수 말 원문)
 ⑳  원색 불 금지: 빛나는 색은 기준.json '허용_빛' 목록만(비상구·소화전·신호등·만차등·경광등·따뜻한 흰 등)
 ㉑  진한 색(층 색·차콜·월넛) 면적 ≤15%, 금속(샴페인·스테인리스) ≤5%, 기준.json 금지 색(하늘색 칸·형광 초록·주황 빛·원색 파랑·분홍 등) 0
 ㉒  층 색 = 기준.json 층색(그 층)
 ㉕  벽 보기 심즈식(FLOORVIEW.walls): 켠 층(dept.js WALLV)은 벽 묶음 등록 · 4방위마다 카메라 쪽 묶음만 낮아지고 뒤쪽은 제 높이 · 멀리 보기는 전부 낮춤 · 벽에 붙은 표지가 묶음에 같이 묶임(안 켠 층은 경고)
 ㉖~㉙ 모양 검사(tools/dept_geom_check.js): ㉖ 뒤집힌 면 0(반전 물건 포함) · ㉗ 매단 표지 겹침·가림 0 · ㉘ 벽 부착물↔문 열린 폭+0.3 m 0 · ㉙ 주차층 쇼핑카트 0
 ㉛  에스컬레이터 양 끝 승강장끼리 옆 통로(폭 2 m↑, 주차장 빼고) 이어짐
 ㉜  승강기 문 = 승강로 앞벽 가운데 · 승강로 4면 닫힘 / ㉝ 승강로 ≤ 카+1 m / ㊷ 고객 EV 카에 캐릭터(0.61×0.66) 18명(W1·E1 2호기 15) — 광수 12/12 EV 넓히기
 57  화살표: 블록(교차로~교차로)마다 n = ceil(L/50 m)개, L/(n+1) 자리(걸리면 블록 안 가장 가까운 곳), 교차로 안·건널목 위·빈 블록·3 m 안 붙음 0 / 56 과속방지턱 20 m↑ 블록만·교차로·건널목 5 m 밖·침범 0 / 57b B2 발렛 찾는 줄(tools/dept_geom_check.js)
 62  천장 줄조명이 로고 매단판·층 큰 숫자 판 앞(카메라 쪽)을 가리지 않음 — 그 구간 줄조명 끊음(tools/dept_geom_check.js, 눈검사 12/12)
 59  장애인 칸 = 손님 로비에서 걸어서 가까운 곳(tools/dept_geom_check.js, 광수 12/12 12:09): 모두 20 m 안 · 평균 ≤ 가장 가까운 칸 N개 평균 + 7 m
 58  한 방향 차로 이어짐 + 진입금지 표지(tools/dept_geom_check.js — 회의 2026-12-12 ⑤⑥)
 66~69 벽: 문 앞 벽 막음·혼자 선 문틀·둥근 벽 이음 어긋남·문 앞 물건 막힘 0(tools/dept_wall_check.js — 광수 12/12 21:49, 평면 자료 문제 = tools/dept_wall_plan.json)
53  건널목 줄 잇기(tools/dept_geom_check.js — 회의 2026-12-12 규칙①): 띠 줄이 차로 건너 맞은편 띠에 닿는 곳마다 건널목(예외 램프·마당·발렛 찾는 줄), 건널목 모두 격자에 찍힘
 ㉚  각도 검사(tools/dept_angle_check.py): 바닥 칠·바닥 그림(장애인·전기차·임산부)이 위·4방위 비스듬·낮게에서 모두 같은 색·같은 그림(가림 빼고)
 ⑲  디자인 기준(docs/dept/기준.json — 층 종류별 문·벽·바닥·칸막이·기둥·천장 허용 재질·오차, 금속 포인트 비율 상한): 만든 마감 색이 목록 밖이면 실패(부위·색 출력)
"""
import colorsys, datetime, glob, hashlib, json, os, re, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
PALETTE = set()
NAMES = ['B5', 'B4', 'B3', 'B2', 'B1', '1F', '2F', '3F', '4F', '5F', '6F', '7F', '8F', '9F', '10F', '11F', '12F', '13F', '14F', '15F', '16F', '17F', 'RF']
LABEL = lambda n: '옥상' if n == 'RF' else ('지하 ' + n[1] + '층' if n[0] == 'B' else n[:-1] + '층')
PHOTOS = os.environ.get('DEPT_PHOTOS', '/home/claude/ws/dept_photos')
BUDGET_CALLS, BUDGET_TRIS = 20, 120000   # 광수 12/12 19:33 '12만 올리고' (17:45 8만→9만, 19:33 9만→12만, RULES.md 4장)

# ③ 표지 종류 표(디자인 기준서 1-2 — 코드로 지키는 목록). (코드, 이름, 글자 규칙). 여기 없는 글자판이 생기면 실패
SIGNS = [
    ('S1', '비상구 유도등', r'^@run$'),
    ('S3', '화장실·수유실 픽토그램(+그림판 아래 작은 글자)', r'^@(man|woman|baby)$|^(남자|여자|수유실|장애인)$'),
    ('S4', '엘리베이터 홀 매단 판', r'^엘리베이터 [A-Z0-9]+$'),
    ('S6', '문 옆 실명판·설비 이름표', r'^(B\d|\d+F) 계단 [A-Z0-9]+$|(실|창고|조|반|랙|탱크|호|보일러|냉동기|경유)(\(.*\))?$|^입주 매장|^배수 펌프 제어반$'),
    ('S7', '기둥 번호판', r'^[WENS]-\d{2,3}$'),   # 9차: 한 구역 100칸 넘음
    ('S8', '천장 구역판·빈자리 전광판', r'^[WENS]$|^빈자리 \d+$'),
    ('S9', '차로 안내판', r'^나가는 길$'),
    ('S10', '램프 진입 표지', r'^@noentry$|^진입 금지$|주차장 · 높이 [\d.]+ m$|^나가는 길 · 높이 [\d.]+ m$'),
    ('S11', '바닥 칸 번호·VIP', r'^[WENS]-\d{2,3}$|^VIP$'),
    ('S12', '장애인·전기차·경차 표시', r'^@(wheel|ev)$|^EV$|^경차$'),
    ('S13', '층 큰 숫자·기둥 층 글자', r'^(B\d|\d+F|RF)$'),
    ('S14', '층 안내판', r'^층 안내$|^(RF|\d+F|B\d)  \S'),
    ('S15', '매장 위 작은 매단 판(식품관 코너·푸드홀 가게)', r'^(신선식품|가공식품|과일 · 채소|정육|수산|베이커리|베이커리 · 커피|디저트|와인 · 주류|전통식품|반찬 · 델리|계산대|한식|분식|일식|중식|양식|아시안|면 요리|푸드홀|푸드홀 좌석)$'),  # 면 요리·푸드홀·푸드홀 좌석 = 지하1층 리모델링(주방 7곳·구역 간판, 12/12)
    ('S15', '매장 간판 금속 글자(지상 1층 화장품·명품 잡화 브랜드 6개 — 지어낸 이름, 본계정 팀장 12/12 20:34)', r'^(LUMIÈRE|NOIR SÉRÉNITÉ|ORBE VERT|MAISON BELLE|NORTÉ|ATELIER LOU)$'),
    ('S16', '직원 전용', r'관계자'),
    ('S17', '소화전·소화기 표시', r'^소화(전|기)$'),
    ('S18', '방화문·방화셔터 표지(문짝·셔터 레일 양면 작은 스티커, 광수 12/12 07:56 · 셔터 12/12 팀장)', r'^방화(문|셔터)$'),
    ('S19', '진입금지(한 방향 차로 나오는 쪽 입구 — 매단 빨간 원 도형 + 바닥 글씨, 회의 12/12 ⑥·광수 OK 11:15)', r'^진입금지$|^진입$|^금지$'),
    ('S20', '발렛 전용(지하2층 발렛 찾는 줄 꺾인 곳 바닥 글씨 — 광수 12/12 13:37 안2)', r'^발렛 전용$'),
    ('S21', '쓰레기 반출(지하1층 쓰레기실 → 화물 EV 길 바닥 글씨, 팀장 12/12 광수 16:59)', r'^쓰레기 반출$'),
    ('S22', '직원 전용(지하1층 직원 램프 아래 끝 바닥 글씨, 광수 12/12 18:43 3안)', r'^직원 전용$'),
    ('S23', '램프 출구 표지(천장 판 + 출구 옆 벽, 출구·영어·한자 — 광수 12/12 19:31·21:39·21:42)', r'^출 ?구\u200b?$|^EXIT · 出口$'),
    ('S24', '지하 하역장 높이 제한 표지·도크 번호판(실제 하역장 — 광수 12/13 18:12 하역 지하 1안)', r'^하역장 · 높이 [\d.]+ m$|^도크 \d$'),
    ('K', '주차 위치 키오스크(광수 요청)', r'^주차 위치 확인 · 정산$|^차 번호 4자리$'),
]
ARROWS = re.compile('[←-⇿▲-◅➔➡⬅-⬇]')
PALETTE0 = {'#F4F1EA', '#CFC8BC', '#2B2D30', '#B89B6A', '#A9ADB0', '#1E9E55', '#B23A2E', '#D9B23A', '#4E8C88', '#BE9C4C', '#8FA582', '#6F8FA8', '#8A6E55',
           '#3F6FA8', '#4E9A7A', '#F2F0EA', '#DAD5CA'}
def _palette():
    try:
        K = json.load(open(os.path.join(ROOT, 'docs/dept/기준.json'), encoding='utf-8'))
        s_ = {m['hex'].upper() for m in K['공통']['재질'].values()} | {v.upper() for v in K['공통']['층색'].values()}
        for sp in K['종류'].values():
            for ms in sp['부위'].values(): s_ |= {m['hex'].upper() for m in ms if m['hex'].startswith('#')}
        return s_ | PALETTE0
    except Exception: return PALETTE0
YELLOW_OK = {'코어', '설비', '주차칸', '바닥표시', '램프'}  # ⑬ 노랑 허용 구역(계단 논슬립·후방 설비·멈춤턱 반사 띠·과속방지턱·높이 제한 봉)

R = []  # (번호, 이름, 결과 'O'|'X'|'!', 설명)


def add(no, name, ok, detail=''):
    R.append((no, name, 'O' if ok is True else ('!' if ok == 'warn' else 'X'), detail))


def sh(cmd, **kw):
    return subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, **kw)


def ready_floors():
    s = open(os.path.join(ROOT, 'dept.js'), encoding='utf-8').read()
    m = re.search(r"const READY=new Set\(\[([^\]]*)\]\)", s)
    return re.findall(r"'([^']+)'", m.group(1)) if m else []


def hexsat(h):
    h = h.lstrip('#')
    if len(h) != 6: return 0, 0, 0
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    return colorsys.rgb_to_hsv(r, g, b)


def plan_hash():
    hs = hashlib.sha256()
    for f in [os.path.join(ROOT, 'docs/dept/floors.json')] + sorted(glob.glob(os.path.join(ROOT, 'docs/dept/평면/*.png'))):
        hs.update(os.path.basename(f).encode()); hs.update(open(f, 'rb').read())
    return hs.hexdigest()[:16]


def check(n, fast=False, name=None):
    global PALETTE; PALETTE = _palette()
    built = ready_floors()
    floors = sorted(set(built + [n]), key=NAMES.index)
    # ① 길찾기 검사(만든 층 전부)
    r = sh(['node', 'tools/dept_check.js'] + floors)
    add('①', '길찾기 검사(만든 층 전부: ' + ','.join(floors) + ')', r.returncode == 0, (r.stdout.strip().splitlines() or ['?'])[0] if r.returncode == 0 else r.stdout[-600:])
    # 자료 뽑기
    g = sh(['node', 'tools/dept_gate.js'] + floors)
    try: D = json.loads(g.stdout)
    except Exception: add('-', '자료 뽑기(dept_gate.js)', False, g.stderr[-400:]); return
    d = D.get(n) or {}
    # ② 평면 대조 + 평면 바뀜
    tmp = '/tmp/floor_gate_pack'; os.makedirs(tmp, exist_ok=True)
    sh(['node', 'tools/dept_pack.js', 'docs/dept/floors.json', tmp])
    diff = []
    for f in floors:
        a = open(os.path.join(ROOT, 'dept', f + '.js'), encoding='utf-8').read().split('\n', 1)[1]
        b = open(os.path.join(tmp, f + '.js'), encoding='utf-8').read().split('\n', 1)[1]
        if a != b: diff.append(f)
    base = os.path.join(ROOT, 'docs/dept/승인/평면_기준.json')
    bj = json.load(open(base)) if os.path.exists(base) else {}
    ph = plan_hash()
    if bj.get('hash') != ph:
        add('②', '평면 = 허락받은 평면', False, f'평면 자료가 기준({bj.get("hash")})과 다름({ph}) — 광수 허락 기록 docs/dept/승인/평면_<날짜>.md 쓰고 plan-ok')
    else:
        add('②', '평면 = 허락받은 평면(floors.json에서 다시 만든 층 자료와 같음)', not diff, ('다름: ' + ','.join(diff)) if diff else f'기준 {ph} ({bj.get("기록")})')
    # ③ 표지 종류
    bad = sorted({L['t'] for L in d.get('labels', []) if not any(re.search(p, L['t']) for _, _, p in SIGNS)})
    ds = re.search(r'DEPT\.debugLabels=(\w+)', open(os.path.join(ROOT, 'dept.js'), encoding='utf-8').read())
    add('③', '표지는 실제 건물 종류만(기준서 17종 + 키오스크), 떠 있는 이름표 기본 꺼짐', not bad and ds and ds.group(1) == 'false',
        ('목록에 없는 글자판: ' + ', '.join(bad[:12])) if bad else f'글자판 {len(d.get("labels", []))}개 모두 목록 안 · debugLabels={ds.group(1) if ds else "?"}')
    # ④ 차·사람
    add('④', '세운 차·사람 없음(맨 마지막 단계)', d.get('inst', 1) == 0, f'인스턴스 {d.get("inst")}')
    # ⑤ 아틀라스
    at = d.get('atlas', {})
    add('⑤', '글씨 아틀라스 넘침 0', at.get('over', 1) == 0, f'칸 {at.get("used")} 씀 · 넘침 {at.get("over")}')
    # ⑥⑦ 화면(브라우저)
    if fast:
        add('⑥', '폰 속도 예산(층 그리기 +20·삼각형 +12만)', d.get('calls', 99) <= BUDGET_CALLS and d.get('tris', 1e9) <= BUDGET_TRIS, f'층 만들 때 그리기 {d.get("calls")}·삼각형 {d.get("tris")} (화면 재기는 --fast라 뺌)')
        add('⑦', '콘솔 오류 0', 'warn', '--fast: 브라우저 안 돌림')
    else:
        b = sh([sys.executable, 'tools/dept_gate_browser.py', n], timeout=600)
        try: W = json.loads(b.stdout.strip().splitlines()[-1])
        except Exception: W = None
        if not W:
            add('⑥', '폰 속도 예산', False, '브라우저 검사 실패: ' + b.stderr[-300:]); add('⑦', '콘솔 오류 0', False, '브라우저 검사 실패')
        else:
            hd, hn = W['home'].get('dept', []), W['home'].get('&nodept', [])
            same = bool(hd and hn and min(map(tuple, hd)) == min(map(tuple, hn)))
            ab = W.get('ab')  # 같은 장면 켬/끔(흔들림 없음) — 있으면 이것으로 판정, 두 페이지 비교는 참고
            if ab: same = ab[0] == ab[1]
            fc = (W['floors'].get(n) or {}).get('cnt') or {}
            opened = (W['floors'].get(n) or {}).get('cur') == n  # 브라우저에서 그 층이 실제로 열렸나(안 열리면 화면 검사가 빈 채로 통과했음 — 2026-12-12)
            ok6 = opened and same and d.get('calls', 99) <= BUDGET_CALLS and d.get('tris', 1e9) <= BUDGET_TRIS
            add('⑥', '폰 속도 예산(층 그리기 +20·삼각형 +12만, 공장 기본 화면 = 백화점 끈 것)', ok6,
                ('' if opened else '브라우저에서 층이 안 열림(DEPT.cur ≠ 층) · ') + f'층 {d.get("calls")}그리기·{d.get("tris")}삼각형(가까이 다 보일 때) · 멀리 보기 {fc.get("calls")}·{fc.get("tris")} · 공장 기본 같은 장면 켬 {ab[0] if ab else "?"} vs 끔 {ab[1] if ab else "?"} (백화점 물건 {len(ab[2]) if ab else "?"}개) · 참고: 두 페이지 {min(map(tuple, hd)) if hd else "?"} vs {min(map(tuple, hn)) if hn else "?"}')
            add('⑦', '콘솔 오류 0(스모크 ERR [])', not W['errors'], ('ERR ' + ' | '.join(W['errors'][:5])) if W['errors'] else 'ERR []')
            fv = (W['floors'].get(n) or {}).get('fv'); wv = re.search(r"WALLV=new Set\(\[([^\]]*)\]", open(os.path.join(ROOT, 'dept.js'), encoding='utf-8').read())
            on = bool(wv and f"'{n}'" in wv.group(1))
            if not on: add('㉕', '벽 보기 심즈식(카메라 쪽 벽만 낮춤)', 'warn', '이 층은 아직 안 켬(dept.js WALLV)')
            elif not fv: add('㉕', '벽 보기 심즈식(카메라 쪽 벽만 낮춤)', False, 'WALLV에 있는데 벽 묶음 등록 안 됨(DEPT.walls 없음)')
            else:
                bad = []
                for nm, x in fv['dirs'].items():
                    fr = x['front']; cur = x['cur']
                    if not fr: bad.append(nm + ' 앞쪽 없음'); continue
                    if any(cur[g - 1] > .05 for g in fr) or any(cur[k] < .95 for k in range(4) if k + 1 not in fr): bad.append(f'{nm} 높이 {cur}')
                if len({tuple(x['front']) for x in fv['dirs'].values()}) < 4: bad.append('4방위 앞쪽 묶음이 서로 같음')
                if not (fv['far']['isFar'] and fv['far']['max'] < .05): bad.append('멀리 보기 안 낮춤')
                if not fv['tag']: bad.append('붙은 표지 0')
                add('㉕', '벽 보기 심즈식(4방위 앞쪽만 낮춤·멀리 전부·붙은 표지 같이)', not bad, ' / '.join(bad) if bad else
                    f"4방위 O · 멀리 O · 붙은 표지 삼각형 {fv['tag']} · 벽 글씨판 {fv['lab']} · 그리기/삼각형 " + ' '.join(f"{k}{v['cnt'][0]}/{v['cnt'][1]}" for k, v in fv['dirs'].items()))
            rec = os.path.join(ROOT, 'docs/dept/검사'); os.makedirs(rec, exist_ok=True)
            json.dump({'층': n, '날짜': datetime.datetime.now().strftime('%Y-%m-%d %H:%M'), '층_그리기': d.get('calls'), '층_삼각형': d.get('tris'), '멀리보기': fc,
                       '공장기본': hd, '백화점끔': hn, '같은장면_켬끔': ab, '아틀라스': (W['floors'].get(n) or {}).get('atlas'), '벽보기': (W['floors'].get(n) or {}).get('fv'), '오류': W['errors']},
                      open(os.path.join(rec, f'{n}_기계검사.json'), 'w'), ensure_ascii=False, indent=1)
    # ⑧ 색 경고
    loud = sorted({c for sec in d.get('colors', {}).values() for c in sec if c.upper() not in PALETTE and hexsat(c)[1] > .6 and hexsat(c)[2] > .55})
    finall = [c for cs in (d.get('finish') or {}).values() for c in cs]
    finbad = sorted({c for c in finall if c.upper() not in PALETTE and hexsat(c)[1] > .25 and 'GLASS' not in c.upper()})
    add('⑧a', '마감재(문·벽·바닥·칸막이) 색은 기준서 팔레트 안 — 원색·파스텔 금지(광수 12/11)', not finbad, ('팔레트 밖 마감 색: ' + ', '.join(finbad)) if finbad else f'마감 색 {len(set(finall))}가지 모두 무채색·팔레트')
    add('⑧', '기준서 팔레트 밖 진한 색(마감재 아닌 것 — 경고만)', 'warn' if loud else True, ', '.join(loud[:14]) + (f' …외 {len(loud) - 14}' if len(loud) > 14 else '') if loud else '없음')
    # ⑲ 디자인 기준 파일
    kj = os.path.join(ROOT, 'docs/dept/기준.json')
    if not os.path.exists(kj): add('⑲', '디자인 기준(기준.json)', False, kj + ' 없음')
    else:
        K = json.load(open(kj, encoding='utf-8')); kind = d.get('kind') or ''; spec = K['종류'].get(kind)
        if not spec: add('⑲', '디자인 기준(기준.json)', False, f'층 종류 "{kind}"가 기준.json에 없음(dept/{n}.js kind)')
        else:
            rgb = lambda h: tuple(int(h.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4))
            dist = lambda a, b: sum((x - y) ** 2 for x, y in zip(rgb(a), rgb(b))) ** .5
            badm = []
            for part, cols in (d.get('finish') or {}).items():
                mats = spec['부위'].get(part)
                if part.endswith('(후방)'): mats = (K['종류'].get('직원후방') or {}).get('부위', {}).get(part[:-4])  # 손님 층 안 창고·설비 바닥 = 직원후방 기준(2026-12-11 Duet2)
                if mats is None: continue
                for c in cols:
                    ok = any(dist(c, (m['hex'].replace('{층색}', d.get('floorColor') or '#000000'))) <= m['오차'] for m in mats)
                    if not ok: badm.append(f'{part} {c}')
            A = d.get('area') or {}; tot = sum(A.values()) or 1; metal = sum(v for k, v in A.items() if k.upper() in {x.upper() for x in K['공통']['금속_포인트']}) / tot
            lim = K['공통']['금속_비율_상한']
            add('⑲', f'디자인 기준(기준.json {K.get("판", "").split("(")[0]} · 층 종류 {kind}): 마감 재질·금속 비율', not badm and metal <= lim,
                (('기준 밖 마감: ' + ', '.join(badm)) if badm else '마감 색 모두 허용 재질 안') + f' · 금속 포인트 {metal * 100:.1f}% (상한 {lim * 100:.0f}%)')
    # ⑳㉑㉒ 기준.json 2판 공통 규칙
    if os.path.exists(kj):
        K = json.load(open(kj, encoding='utf-8')); fc = K['공통']['층색'].get(n, '')
        rgb = lambda h: tuple(int(h.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4))
        dist = lambda a, b: sum((x - y) ** 2 for x, y in zip(rgb(a), rgb(b))) ** .5
        ok_l = {h.replace('{층색}', fc or '#000000').upper() for g_ in K['공통']['허용_빛'] for h in g_['hex']}
        badl = sorted({c for c in d.get('glow', []) if len(c) == 7 and c.upper() not in ok_l})
        add('⑳', '원색 불 금지(빛 색은 허용 목록만)', not badl, ('목록 밖 빛: ' + ', '.join(badl)) if badl else f'빛 색 {len(d.get("glow", []))}가지 모두 허용')
        A = {k: v for k, v in (d.get('area') or {}).items() if len(k) == 7}; tot = sum(A.values()) or 1
        dk = [h.replace('{층색}', fc or '#000000').upper() for h in K['공통']['진한_색']]
        dr = sum(v for k, v in A.items() if k.upper() in dk) / tot; mr = sum(v for k, v in A.items() if k.upper() in {x.upper() for x in K['공통']['금속_포인트']}) / tot
        chk = {c for cs in (d.get('finish') or {}).values() for c in cs} | set(d.get('glow', []))
        forb = sorted({f'{c}({fb["이름"]})' for c in chk if len(c) == 7 for fb in K['공통']['금지_색'] if dist(c, fb['hex']) <= fb['오차']})
        add('㉑', f'진한 색 ≤{K["공통"]["진한_비율_상한"] * 100:.0f}% · 금속 ≤{K["공통"]["금속_비율_상한"] * 100:.0f}% · 금지 색 0', dr <= K['공통']['진한_비율_상한'] and mr <= K['공통']['금속_비율_상한'] and not forb,
            f'진한 색 {dr * 100:.1f}% · 금속 {mr * 100:.1f}% · 금지 색 ' + (', '.join(forb) if forb else '없음'))
        flc = (d.get('floorColor') or '').upper()
        add('㉒', '층 색 = 기준.json 층색', (not fc) or flc == fc.upper(), f'코드 {flc or "-"} · 기준 {fc or "(층 색 없는 층)"}')
    # ㉓ 차 램프(B5→지상 이어짐·경사·완화·꺾임 반지름·머리 위·폭·한 방향) — 평면 고치기(광수 허락) 전까지 경고만
    if (d.get('kind') or '') == '주차':
        rr = sh([sys.executable, 'tools/dept_ramp_check.py', '--json'])
        try: RJ = json.loads(rr.stdout.strip().splitlines()[-1])
        except Exception: RJ = None
        if not RJ: add('㉓', '차 램프 검사(tools/dept_ramp_check.py)', False, rr.stderr[-300:])
        else:
            xs = sorted({f'{r[2]}' for r in RJ['rows'] if r[4] is False})
            strict = RJ.get('strict', False)
            add('㉓', '차 램프 B5→지상 이어짐(dept_ramp_check.py) — ' + ('엄격' if RJ.get('strict') else '경고만(램프 모양 확인 전, RAMP_STRICT=1이면 실패)'), True if RJ['ok'] else (False if strict else 'warn'),
                f'O {RJ["n"] - RJ["x"]} · X {RJ["x"]} / {RJ["n"]}' + (f' — X 항목 {",".join(xs)}' if xs else ''))
    # ㉔ 주차층 체크리스트(docs/dept/주차층_체크리스트.md) 자동 항목 — X 하나라도 있으면 실패
    if (d.get('kind') or '') == '주차':
        pr = sh([sys.executable, 'tools/dept_parking_check.py', '--json'])
        try: PJ = json.loads(pr.stdout.strip().splitlines()[-1])
        except Exception: PJ = None
        if not PJ: add('㉔', '주차층 체크리스트 자동 검사(tools/dept_parking_check.py)', False, pr.stderr[-300:])
        else:
            xs = [f'{r[0]} {r[1]}' for r in PJ['rows'] if r[2] is False]
            add('㉔', '주차층 체크리스트 자동 항목(dept_parking_check.py)', PJ['ok'], f'O {PJ["n"] - PJ["x"]} / {PJ["n"]}' + (' — X ' + ' / '.join(xs[:5]) if xs else '') + f' · 사람이 볼 항목 {len(PJ["manual"])}개')
    # ㉖~㉙ 모양 검사(tools/dept_geom_check.js — 광수 12/11): 뒤집힌 면(반전 물건 포함)·매단 표지 겹침·벽 부착물↔문·주차층 카트
    gr = sh(['node', 'tools/dept_geom_check.js', '--json', n])
    try: GJ = json.loads(gr.stdout.strip().splitlines()[-1]).get(n, {})
    except Exception: GJ = None
    if not GJ or 'rows' not in GJ: add('㉖', '모양 검사(tools/dept_geom_check.js)', False, (gr.stderr or gr.stdout)[-300:])
    else:
        for no_, nm_, ok_, det_ in GJ['rows']: add(no_, nm_, bool(ok_), det_)   # ㉝ 경고 풀림 — 카 상한 없앰(광수 12/12 EV 넓히기)
    # ㉚ 각도 검사(tools/dept_angle_check.py — 광수 12/11 '방향·각도 상관없이 똑같이'): 바닥 칠·바닥 그림이 4방위×위·낮게에서 같게
    if fast: add('㉚', '각도 검사(바닥 칠·그림 4방위×높낮이)', 'warn', '--fast: 브라우저 안 돌림')
    else:
        ar = sh([sys.executable, 'tools/dept_angle_check.py', n, '--json'])
        try: AJ = json.loads(ar.stdout.strip().splitlines()[-1])
        except Exception: AJ = None
        if not AJ: add('㉚', '각도 검사(tools/dept_angle_check.py)', False, (ar.stderr or ar.stdout)[-300:])
        else: add('㉚', '각도 검사(바닥 칠·그림 4방위×높낮이 같게)', AJ['ok'], ((f'표본 {AJ["samples"]} 모두 같게' if AJ['samples'] else '표본 없음(장애인·전기차·임산부 칸 없는 층)') if AJ['ok'] else ' / '.join(AJ['bad'][:5])))
    # ⑨ HANDOFF
    hs = open(os.path.join(ROOT, 'HANDOFF.md'), encoding='utf-8').read()
    add('⑨', 'HANDOFF.md에 그 층 기록', LABEL(n) in hs, LABEL(n) + (' 있음' if LABEL(n) in hs else ' 없음'))
    # ⑩ 차 모델
    c = sh(['node', '-e', "global.window=global;const T=require('./vendor/three.min.js');const C=require('./car_models.js');const k=['sedan','suv','compact','van'];for(const n of k){const m=C.make(T,n);if(!m.body||!m.dark)throw n}console.log(k.join(','))"])
    add('⑩', '차 모델 4종 보관(car_models.js)', c.returncode == 0, c.stdout.strip() or c.stderr[-200:])
    # ⑪ 잠금
    who = name or sh(['git', 'config', 'worklock.name']).stdout.strip()
    st = sh([sys.executable, 'tools/worklock.py', 'status']).stdout
    ms = [m for m in re.finditer(r'^dept(?::\S+)?: (\S+) .*\((.*)\)$', st, re.M)]
    m = next((x for x in ms if x.group(1) == who and '유효' in x.group(2)), ms[0] if ms else None)
    add('⑪', 'dept 작업 잠금(dept 또는 dept:맡은것)을 이 작업자가 가짐', bool(m and who and m.group(1) == who and '유효' in m.group(2)), f'작업자 {who or "?"} · 잠금 ' + (m.group(0) if m else '없음'))
    # ⑫ 폭
    items = {i['name']: i for i in d.get('check', {}).get('items', [])}
    w18 = next((i for k, i in items.items() if '1.8' in k), None)
    park = any('주차' in k for k in items) and any(i['detail'] != '주차 없음' for k, i in items.items() if '주차' in k)
    add('⑫', '사람 길 1.8 m(①) · 주 동선 3.0 m', bool(w18 and w18['ok']), (w18['detail'] if w18 else '검사 없음') + (' · 주 동선 3.0 m: 주차층은 보행 띠 1.8 m라 매장층부터 검사' if park else ''))
    # ⑬ 기둥 노랑
    yel = {sec: [x for x in cs if 38 / 360 < hexsat(x)[0] < 62 / 360 and hexsat(x)[1] > .6 and hexsat(x)[2] > .5] for sec, cs in d.get('colors', {}).items()}
    try: _fc = json.load(open(os.path.join(ROOT, 'docs/dept/기준.json'), encoding='utf-8'))['공통']['층색'].get(n, '').upper()
    except Exception: _fc = ''
    yel = {sec: [x for x in v if x.upper() != _fc] for sec, v in yel.items()}   # 층 색(기준서 2판 — B2 겨자)은 노랑·검정 띠가 아님
    badY = {s: v for s, v in yel.items() if v and s not in YELLOW_OK}
    add('⑬', '노랑·검정 띠는 정해진 곳만(기둥 금지)', not badY, ('노랑이 있는 구역: ' + json.dumps(badY, ensure_ascii=False)) if badY else '기둥 노랑 0 · 노랑 쓰는 구역 ' + ','.join(s for s, v in yel.items() if v))
    # ⑭ 반투명
    add('⑭', '반투명 덩어리 없음', not d.get('trans'), ', '.join(d.get('trans', [])) or '없음')
    # ⑮ 사진 세트
    objs = sorted((d.get('objs') or {}).keys())
    miss = [k for k in objs if not os.path.exists(os.path.join(PHOTOS, n, f'obj_{n}_{k}.png'))]
    add('⑮', f'물건별 가까이 사진 세트({PHOTOS}/{n}/)', not miss, ('빠짐: ' + ', '.join(miss[:12])) if miss else f'{len(objs)}종 모두')
    # ⑯ 화살표 글자
    arr = sorted({L['t'] for L in d.get('labels', []) if ARROWS.search(L['t'])})
    add('⑯', '표지 글자에 화살표 글자 없음(화살표는 도형)', not arr, ', '.join(arr) or '없음')


def eyecheck(n):
    f = os.path.join(ROOT, f'docs/dept/검사/{n}_눈검사.json')
    if not os.path.exists(f):
        add('⑰', '눈검사 80↑', False, f + ' 없음'); return
    j = json.load(open(f, encoding='utf-8'))
    g = sh(['node', 'tools/dept_gate.js', n]); objs = sorted((json.loads(g.stdout)[n].get('objs') or {}).keys())
    sc = j.get('점수', {}); low = {k: v for k, v in sc.items() if v < 80}; miss = [k for k in objs if k not in sc]
    ok = bool(j.get('검사자')) and bool(j.get('날짜')) and not low and not miss
    add('⑰', '눈검사(별도 에이전트) 모든 물건 80↑', ok, f'검사자 {j.get("검사자")} {j.get("날짜")} · 80 미만 {low or "없음"} · 점수 없는 물건 {miss or "없음"}')


def start(n):
    i = NAMES.index(n)
    if i == 0: add('⑱', '앞층 광수 OK 기록', True, '첫 층'); return
    p = NAMES[i - 1]; f = os.path.join(ROOT, f'docs/dept/승인/{p}.md')
    t = open(f, encoding='utf-8').read() if os.path.exists(f) else ''
    f2 = os.path.join(ROOT, f'docs/dept/승인/{n}_먼저시작.md')  # 광수가 앞층 OK 전에 먼저 시작을 허락한 기록(2026-12-11 B4)
    if not t and os.path.exists(f2): f, t = f2, open(f2, encoding='utf-8').read()
    ok = bool(re.search(r'날짜\s*[:：]', t) and re.search(r'광수\s*[:：]', t))
    add('⑱', f'앞층({LABEL(p)}) 광수 OK 기록', ok, (f + ' 있음') if ok else (f + (' 에 날짜:·광수: 줄이 없음' if t else ' 없음 — 광수가 폰으로 보고 OK한 날짜·말 원문을 적어야 시작')))


def report(title):
    print('== ' + title)
    for no, name, r, det in R:
        print(f' {r} {no} {name}' + (f' — {det}' if det else ''))
    fail = [x for x in R if x[2] == 'X']
    print('== 결과: ' + ('통과' if not fail else f'실패 {len(fail)}개'))
    return 1 if fail else 0


def main():
    a = sys.argv[1:]
    if len(a) < 2 or a[0] not in ('check', 'ready', 'start', 'plan-ok'):
        print(__doc__); return 2
    cmd, n = a[0], a[1]
    name = a[a.index('--name') + 1] if '--name' in a else None
    if cmd == 'plan-ok':
        rec = os.path.join(ROOT, f'docs/dept/승인/평면_{n}.md')
        if not os.path.exists(rec): print(rec + ' 없음 — 광수 허락(날짜·말 원문)을 먼저 적을 것'); return 1
        json.dump({'hash': plan_hash(), '기록': os.path.relpath(rec, ROOT)}, open(os.path.join(ROOT, 'docs/dept/승인/평면_기준.json'), 'w'), ensure_ascii=False, indent=1)
        print('평면 기준 새로 잡음:', plan_hash()); return 0
    if n not in NAMES: print('층 이름:', ' '.join(NAMES)); return 2
    if cmd == 'start':
        start(n); return report(f'{LABEL(n)} 시작 검사')
    check(n, fast='--fast' in a, name=name)
    if cmd == 'ready': eyecheck(n)
    return report(f'{LABEL(n)} {"광수 확인 요청 단계" if cmd == "ready" else "층 완료 기계"} 검사')


if __name__ == '__main__':
    sys.exit(main())
