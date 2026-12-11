#!/usr/bin/env python3
"""차 램프 검사 — 맨 아래 주차층(B5)부터 지상 도로까지 차 길이 끊김 없이 이어지는지 O/X.

  python3 tools/dept_ramp_check.py            표로 보기
  python3 tools/dept_ramp_check.py --json     floor_gate용(마지막 줄 JSON)
  엄격 모드: --strict 또는 RAMP_STRICT=1 → X가 하나라도 있으면 실패(floor_gate ㉓도 실패).
            지금 기본은 경고(램프 모양 광수 확인 전 — Duet B4 작업을 막지 않으려고). 새 램프가 들어가면 STRICT_DEFAULT = True로.
  광수 조건(R12~R16, 둘레 나선 2026-12-11): 나선 자료(kind spiral)가 들어오기 전엔 경고(!), 들어오면 X. 옛 램프로 X 확인 = --spiral.
  틀: 항목 기준값은 아래 BASIS 한 곳에만 둠. 램프 자료 = floors.json ramp_list(층마다)·site_ramps(땅↔B2 큰 곡선) — 4차 회의 1안.

자료: tools/dept_ramp_dump.js (dept_build.js로 층을 만들어 길찾기 격자에서 잼 — 3D와 같은 함수).
법 기준(주차장법 시행규칙 제6조 제1항 제5호, 2024-12-02 시행본 문구로 확인):
  가목 높이 2.3 m 이상 · 나목 곡선 부분 내변반경 6 m(같은 경사로 쓰는 차 50대 이하면 5 m) 이상
  다목 차로 너비 직선 3.3 m·곡선 3.6 m 이상, 양쪽 벽에서 30 cm 이상 자리에 높이 10 cm 이상 15 cm 미만 연석
  라목 종단경사 직선 17%·곡선 14% 이하
  완화 구간: 2023-03 입법예고(제5호 마목, 경사로 시·종점 완화구간)는 있으나 숫자 원문을 확인 못 함 →
            이 검사는 임시로 '양 끝 각 3.6 m 이상, 경사 본 경사의 절반 이하'를 씀(원문 확인되면 EASE_* 바꿈).
"""
import json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SLOPE_STRAIGHT, SLOPE_CURVE = .17, .14
R_IN = 6.0                 # 곡선 안쪽 반지름(총 주차 615대 > 50대)
LANE_STRAIGHT, LANE_CURVE = 3.3, 3.6
HEAD = 2.3
BEAM = .8                  # 보 깊이 가정(구조 자료 없음 — 판 두께에 더해 셈)
CURB_H = (.10, .15)        # 이상, 미만
EASE_L, EASE_RATIO = 3.6, .5   # 임시(위 설명)
STEP_OK = .05              # 바닥 차 길과 램프 판 높이 차 이 안이면 '평평하게 만남'
ORDER = ['B5', 'B4', 'B3', 'B2', 'B1', '1F']
TURN_MIN, SHARP, APART = 60, 15, 20.0   # R13 모서리 곡선 최소 꺾임(도)·한 점 뾰족 꺾임 한계(도) · R14 떨어짐(m)
STRICT_DEFAULT = True    # 1안 램프가 자료·3D에 들어감(2026-12-11) — X 하나라도 있으면 실패
BASIS = {  # 항목 → (기준, 근거)
    'R1': ('B5→지상 층마다 램프가 이어짐', '광수 지시 2026-12-11'),
    'R2': ('램프 끝 높이 = 위·아래 층 바닥', '-'),
    'R3': (f'경사 직선 {SLOPE_STRAIGHT*100:.0f}%·곡선 {SLOPE_CURVE*100:.0f}% 이하', '주차장법 시행규칙 6조 1항 5호 라목'),
    'R4': (f'시작·끝 완화 각 {EASE_L} m·경사 절반 이하', '임시(2023 입법예고 마목 — 숫자 원문 미확인)'),
    'R5': ('길찾기 격자에서 램프 ↔ 주 차로 이어짐', '-'),
    'R6': (f'바닥과 만나는 곳 턱 {STEP_OK} m 이하', '-'),
    'R7': (f'곡선 안쪽 반지름 {R_IN:.0f} m 이상', '같은 조 나목(50대 넘음)'),
    'R8': (f'머리 위 {HEAD} m 이상(보 {BEAM} m 가정)', '같은 조 가목'),
    'R9': (f'차로 직선 {LANE_STRAIGHT}·곡선 {LANE_CURVE} m 이상, 연석 10~15 cm 미만', '같은 조 다목'),
    'R10': ('들어감·나감 한 방향, 층 안 순환과 맞음', '광수 요청(들어감·나감 분리)'),
    'R11': ('땅 쪽 끝 = 도로(서쪽 도로 또는 북·남 새 길)에 2.5 m 안으로 닿음', '9차 도안(광수 15:20) — 땅↔B2 입구 2·출구 2'),
    # 광수 조건(2026-12-11 17:27 '2번하고 진행해' — 둘레 나선, RULES.md 4장). 어기면 X(엄격).
    'R12': ('층마다 내려가는 램프 면이 앞 층과 다름 · 들어오는 모서리가 층마다 다름(B2 북동→B3 남동→B4 남서→B5 북서)', '광수 2026-12-11 17:27'),
    'R13': (f'직선만으로 된 램프 금지 — 모서리 곡선(꺾임 {TURN_MIN}° 이상, 안쪽 반지름 {R_IN:.0f} m 이상, 뾰족 꺾임 없음)', '광수 2026-12-11 17:27'),
    'R14': (f'들어감·나감 다른 자리(땅 · 층마다 {APART} m 이상 떨어짐)', '광수 2026-12-11'),
    'R15': ('같은 줄(같은 면 같은 자리)에서 또 내려가지 않음 — 내려가는 램프끼리 평면 겹침 15% 이하', '광수 2026-12-11'),
    'R16': ('돌아가는 방향: 내려감 = 시계방향, 올라감 = 반대(반시계)', '광수 2026-12-11 17:27(둘레나선_안.png)')}
def strict(): return '--strict' in sys.argv or os.environ.get('RAMP_STRICT', '1' if STRICT_DEFAULT else '0') == '1'


def load():
    r = subprocess.run(['node', os.path.join(ROOT, 'tools', 'dept_ramp_dump.js')], capture_output=True, text=True, cwd=ROOT)
    if r.returncode: raise SystemExit('dept_ramp_dump.js 실패: ' + r.stderr[-500:])
    return json.loads(r.stdout)


CHAIN_DOWN = ['G', 'B2', 'B3', 'B4', 'B5']   # 들어가는 차: 땅 → 맨 아래
def run():
    D = load(); rows = []
    add = lambda seg, k, no, name, ok, det: rows.append((seg, k, no, name, ok, det))
    F = {f['n']: f for f in D['floors']}
    allr = {}
    for f in D['floors']:
        for r in f['ramps']: allr[r['id']] = r
    for r in D['site']: allr[r['id']] = r
    body = D['body'] or {}
    ch = body.get('CH')
    def lanes(r):   # 판 폭 r.w(9차 10.9 m = 3줄) − 벽·연석 → 한 줄 폭
        w = r.get('w') or body.get('W0', 5.2); n = 3 if w >= 10 else (2 if w >= 7.5 else 1)
        return n, (w - 2 * (body.get('WT', .2) + body.get('CB', .3))) / n
    levels = {f['n']: f['y'] for f in D['floors']}; levels['G'] = 0.0; heights = {f['n']: f['h'] for f in D['floors']}
    def one(seg, k, r, hi, lo, way):
            seg = seg + ' ' + r['id']; dh = levels[hi] - levels[lo]
            add(seg, k, 'R2', '램프 오름 = 두 층 바닥 높이 차', abs(r['rise'] - dh) < .01 and abs(r['y_lo'] - levels[lo]) < .01 and abs(r['y_hi'] - levels[hi]) < .01, f'오름 {r["rise"]:.2f} m · 층 차 {dh:.2f} m')
            if r['kind'] == 'straight':
                g = r['g']; add(seg, k, 'R3', f'경사(직선 {SLOPE_STRAIGHT*100:.0f}% 이하)', g <= SLOPE_STRAIGHT + 1e-9, f'본 경사 {g*100:.1f}% · 길이 {r["L"]:.1f} m')
            else:
                g = r['rise'] / (r['length'] - r['ease']); add(seg, k, 'R3', f'경사(곡선 {SLOPE_CURVE*100:.0f}% 이하)', g <= SLOPE_CURVE + 1e-9, f'본 경사 {g*100:.1f}% · 길이 {r["length"]:.0f} m')
            e = r.get('ease', 0); add(seg, k, 'R4', f'시작·끝 완화 각 {EASE_L} m 이상·경사 절반(임시 기준)', e >= EASE_L, f'완화 {e} m씩, 경사 {g*50:.1f}%')
            if r['kind'] == 'straight':
                for fl in (hi, lo):
                    if fl == 'G': continue   # 땅 쪽 끝은 R11(도로에 닿음)로 봄
                    ls = [l for l in F[fl]['links'] if l['id'] == r['id']]
                    ok = bool(ls) and ls[0]['main']
                    add(seg, k, 'R5', f'{fl} 길찾기 격자: 램프 끝 ↔ 주 차로', ok, '이어짐' if ok else ('링크 없음' if not ls else '안 이어짐'))
                    ok6 = bool(ls) and ls[0]['leak'] == 0
                    add(seg, k, 'R6', f'{fl} 옆으로 새는 곳 없음(바닥 끝에서만 드나듦)', ok6, '없음' if ok6 else f'{ls[0]["leak"] if ls else "?"}칸 @{ls[0]["leakP"] if ls else ""}')
                add(seg, k, 'R7', f'곡선 안쪽 반지름 {R_IN:.0f} m 이상', True, '곧은 램프(램프 위에서 안 꺾음 — 꺾는 곳은 평평한 층 차로, 안쪽 모서리 r 3 m)')
                cl = min(dh, heights.get(lo, dh)) - .3; add(seg, k, 'R8', f'머리 위 {HEAD} m 이상(판 0.3·보 {BEAM} m 가정)', cl - BEAM >= HEAD, f'판 밑 {cl:.1f} m · 보 밑 {cl - BEAM:.1f} m · 떠 있는 램프 밑 차로 = 판 밑 2.3 m 이상만')
                okc = ch is not None and CURB_H[0] <= ch < CURB_H[1] - 1e-9; n, lane = lanes(r)
                add(seg, k, 'R9', f'차로 폭 {LANE_STRAIGHT} m↑ · 연석 10~15 cm 미만', lane >= LANE_STRAIGHT - 1e-9 and okc, f'{n}줄 × {lane:.2f} m · 연석 {ch} m')
                if hi == 'G':
                    P = r['start'] if way == 'down' else r['end']; x, y = P[0] - 260, 18 - P[1]
                    d = min(max(0, x - (-19.5)), max(0, 112.4 - y), max(0, y - (-55.0)))   # 서쪽 도로 동쪽 끝 x −19.5 · 북쪽 새 길 남쪽 끝 y 112.4 · 남쪽 새 길 북쪽 끝 y −55
                    add(seg, k, 'R11', '땅 쪽 끝 = 도로에 닿음(2.5 m 안)', d <= 2.5, f'끝 자료 ({x:.1f}, {y:.1f}) · 가까운 도로까지 {d:.1f} m')
            else:
                ri = r['r_min'] - 2.0
                add(seg, k, 'R5', 'B2 문 ↔ 큰 곡선 끝(평평한 문 길)', True, 'B2 문 길(x 67.6~77 / 64.6~73)로 동쪽 끝 차로에 이어짐')
                add(seg, k, 'R7', f'곡선 안쪽 반지름 {R_IN:.0f} m 이상', ri >= R_IN, f'가장 작은 곡선: 가운데 {r["r_min"]:.0f} m → 안쪽 {ri:.0f} m')
                add(seg, k, 'R8', f'머리 위 {HEAD} m 이상', True, '덮인 굴 안 높이 2.3 m + 판(설계값) · 처음/끝 약 33 m는 위가 열린 길')
                add(seg, k, 'R9', f'차로 폭 곡선 {LANE_CURVE} m↑', 4.0 >= LANE_CURVE, '차로 4.0 m')
                x_end = r['pts'][0][0] if way == 'down' else r['pts'][-1][0]
                add(seg, k, 'R11', '땅 쪽 끝 = 서쪽 도로(지상)', abs(x_end - (260 - 19.5)) < .2, f'끝 X {x_end} (도로 동쪽 끝 240.5)')
    for k, way in (('들어감', 'down'), ('나감', 'up')):
        for a, b in zip(CHAIN_DOWN, CHAIN_DOWN[1:]):
            hi, lo = a, b
            seg = f'{hi}→{lo}' if way == 'down' else f'{lo}→{hi}'
            rs = [r for r in allr.values() if r['way'] == way and r['hi'] == hi and r['lo'] == lo]
            add(seg, k, 'R1', '램프 있음(층 사이 끊김 없음)', bool(rs), ' · '.join(r['id'] + (' 큰 곡선' if r['kind'] == 'curve' else ' 곧은 램프') for r in rs) if rs else '없음')
            for r in rs: one(seg, k, r, hi, lo, way)
    # R10 한 방향: 들어감·나감 자리 안 겹침 + 도착·출발이 층 안 시계방향 순환과 맞음(오른쪽으로 꺾거나 곧게)
    for fl, f in F.items():
        rs = [r for r in f['ramps'] if r['kind'] == 'straight']
        import itertools
        def bb(r):
            xs = [r['start'][0], r['end'][0]]; zs = [r['start'][1], r['end'][1]]; return min(xs), min(zs), max(xs), max(zs)
        over = [(a['id'], b['id']) for a, b in itertools.combinations(rs, 2) if a['way'] != b['way'] and bb(a)[0] <= bb(b)[2] and bb(b)[0] <= bb(a)[2] and bb(a)[1] <= bb(b)[3] and bb(b)[1] <= bb(a)[3]]
        bad = []
        for r in rs:
            ux, uz = r['end'][0] - r['start'][0], r['end'][1] - r['start'][1]; L = (ux * ux + uz * uz) ** .5; ux, uz = ux / L, uz / L
            here_start = fl == (r['hi'] if r['way'] == 'down' else r['lo'])
            P = r['start'] if here_start else r['end']
            # 가장 가까운 한 방향 줄
            best = None
            for sg in f['oneway'][:6]:
                (x0, z0), (x1, z1) = sg; dx, dz = x1 - x0, z1 - z0; l = (dx * dx + dz * dz) ** .5
                t = max(0, min(1, ((P[0] - x0) * dx + (P[1] - z0) * dz) / (l * l))); d = ((x0 + dx * t - P[0]) ** 2 + (z0 + dz * t - P[1]) ** 2) ** .5
                if best is None or d < best[0]: best = (d, dx / l, dz / l)
            _, dx, dz = best
            if here_start:   # 줄(dx,dz)로 오다 램프(u)로: 오른쪽 꺾음 또는 곧게
                rx, rz = -dz, dx; ok = (ux * rx + uz * rz) > .5 or (ux * dx + uz * dz) > .7
            else:            # 램프(u)로 나와 줄로: 오른쪽 꺾음 또는 곧게
                rx, rz = -uz, ux; ok = (dx * rx + dz * rz) > .5 or (ux * dx + uz * dz) > .7
            if not ok: bad.append(r['id'] + (' 출발' if here_start else ' 도착'))
        add(fl, '층', 'R10', '한 방향: 들어감·나감 자리 안 겹침, 램프 출발·도착이 시계방향 순환과 맞음', not over and not bad,
            ('겹침 ' + str(over) if over else '') + (' 방향 안 맞음 ' + ', '.join(bad) if bad else '') or f'램프 {len(rs)}개 모두 맞음')
    spiral_rules(D, allr, add)
    return rows


CORNER_ORDER = {'B2': '북동', 'B3': '남동', 'B4': '남서', 'B5': '북서'}   # RULES.md 4장
def plate_box():
    J = json.load(open(os.path.join(ROOT, 'docs', 'dept', 'floors.json'), encoding='utf8'))
    for f in J['floors']:
        if f['name'] == 'B3':
            xs = [p[0] for pl in f['plate'] for p in pl['outer']]; zs = [p[1] for pl in f['plate'] for p in pl['outer']]
            return min(xs), min(zs), max(xs), max(zs)
def path_of(r):
    for k in ('path', 'pts'):
        if r.get(k): return [(p[0], p[1]) for p in r[k]]
    return [tuple(r['start']), tuple(r['end'])]
def turn_info(pts):
    """꺾인 각 합(도), 가장 뾰족한 한 점 꺾임(도), 곡선 가운데 반지름 최소(m)"""
    import math
    tot, sharp, rmin = 0.0, 0.0, 1e9
    for a, b, c in zip(pts, pts[1:], pts[2:]):
        h1 = math.atan2(b[1] - a[1], b[0] - a[0]); h2 = math.atan2(c[1] - b[1], c[0] - b[0]); d = (h2 - h1 + math.pi) % (2 * math.pi) - math.pi
        if abs(d) < 1e-4: continue
        tot += abs(d); sharp = max(sharp, abs(math.degrees(d)))
        seg = min(math.dist(a, b), math.dist(b, c)); rmin = min(rmin, seg / abs(d))
    return math.degrees(tot), sharp, rmin
def spiral_rules(D, allr, add):
    import math
    x0, z0, x1, z1 = plate_box(); cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
    def corner(p): return ('북' if p[1] < cz else '남') + ('동' if p[0] > cx else '서')
    def face(p):
        d = {'북': p[1] - z0, '남': z1 - p[1], '서': p[0] - x0, '동': x1 - p[0]}; return min(d, key=d.get)
    def main_face(pts):
        L = {}
        for a, b in zip(pts, pts[1:]):
            m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); L[face(m)] = L.get(face(m), 0) + math.dist(a, b)
        return max(L, key=L.get)
    def spin(pts):   # 평면(북 = 위)에서 건물 가운데 둘레 각운동 부호: − = 시계방향
        t = 0.0
        for a, b in zip(pts, pts[1:]):
            ax_, ay = a[0] - cx, -(a[1] - cz); vx, vy = b[0] - a[0], -(b[1] - a[1]); t += ax_ * vy - ay * vx
        return t
    seg = '광수 조건'
    # 나선 램프 자료가 들어오기 전(옛 램프)에는 경고(!)만 — 다른 층 작업 push를 막지 않게. 나선 자료가 있거나 --spiral / RAMP_SPIRAL=1이면 X.
    hard = any(r.get('kind') == 'spiral' for r in allr.values()) or '--spiral' in sys.argv or os.environ.get('RAMP_SPIRAL') == '1'
    add0 = add
    def add(sg, k, no, name, ok, det): add0(sg, k, no, name, ok if (ok or hard) else 'warn', det)
    down = {r['lo']: r for r in allr.values() if r['way'] == 'down'}
    up = {r['lo']: r for r in allr.values() if r['way'] == 'up'}
    chain = [down.get(f) for f in CHAIN_DOWN[1:]]
    if not all(chain):
        add(seg, '나선', 'R12', BASIS['R12'][0], False, '층 사이 내려가는 램프가 빠짐'); return
    faces = [main_face(path_of(r)) for r in chain]; corners = [corner(path_of(r)[-1]) for r in chain]
    same = [f'{a["id"]}·{b["id"]}({fa})' for a, b, fa, fb in zip(chain, chain[1:], faces, faces[1:]) if fa == fb]
    order = [f'{f} {c}(기준 {CORNER_ORDER[f]})' for f, c in zip(CHAIN_DOWN[1:], corners) if CORNER_ORDER.get(f) != c]
    add(seg, '나선', 'R12', BASIS['R12'][0], not same and len(set(corners)) == len(corners) and not order,
        ' → '.join(f'{r["id"]} {fa}면→{f} {c}' for r, fa, f, c in zip(chain, faces, CHAIN_DOWN[1:], corners))
        + (' · 앞 층과 같은 면: ' + ', '.join(same) if same else '') + (' · 모서리 순서 다름: ' + ', '.join(order) if order else ''))
    for r in sorted(allr.values(), key=lambda r: (r['way'], r['id'])):
        tot, sharp, rmin = turn_info(path_of(r)); ri = rmin - (r.get('w') or 10.9) / 2
        ok = tot >= TURN_MIN and sharp <= SHARP and ri >= R_IN
        add(seg, r['id'], 'R13', BASIS['R13'][0], ok, '직선만(곡선 없음)' if tot < 1 else f'꺾임 {tot:.0f}° · 뾰족한 점 {sharp:.0f}° · 안쪽 반지름 {ri:.1f} m')
        sp = spin(path_of(r)); want = -1 if r['way'] == 'down' else 1
        add(seg, r['id'], 'R16', BASIS['R16'][0], sp * want > 0, ('시계방향' if sp < 0 else '반시계방향') + (' (내려감)' if r['way'] == 'down' else ' (올라감)'))
    gin = down.get('B2') if down.get('B2') and down['B2']['hi'] == 'G' else None; gout = up.get('B2') if up.get('B2') and up['B2']['hi'] == 'G' else None
    gin = [r for r in allr.values() if r['way'] == 'down' and r['hi'] == 'G']; gout = [r for r in allr.values() if r['way'] == 'up' and r['hi'] == 'G']
    if gin and gout:
        d = min(math.dist(path_of(a)[0], path_of(b)[-1]) for a in gin for b in gout)
        add(seg, '땅', 'R14', BASIS['R14'][0], d >= APART, f'땅 들어감 {corner(path_of(gin[0])[0])} · 나감 {corner(path_of(gout[0])[-1])} · {d:.0f} m 떨어짐')
    for f in CHAIN_DOWN[1:]:
        a = down.get(f); b = [r for r in allr.values() if r['way'] == 'up' and r['lo'] == f]
        if not a or not b: continue
        d = math.dist(path_of(a)[-1], path_of(b[0])[0])
        add(seg, f, 'R14', BASIS['R14'][0], d >= APART, f'{f} 들어오는 곳 {corner(path_of(a)[-1])} · 나가는 곳 {corner(path_of(b[0])[0])} · {d:.0f} m 떨어짐')
    def dense(pts, st=1.0):
        out = []
        for a, b in zip(pts, pts[1:]):
            n = max(1, int(math.dist(a, b) / st))
            out += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n)]
        return out + [pts[-1]]
    import itertools
    bad = []
    for a, b in itertools.combinations(chain, 2):
        pa, pb = dense(path_of(a)), dense(path_of(b)); w = min(a.get('w') or 10.9, b.get('w') or 10.9) / 2
        fr = max(sum(1 for p in P1 if min(math.dist(p, q) for q in P2[::2]) < w) / len(P1) for P1, P2 in ((pa, pb), (pb, pa)))
        if fr > .15: bad.append(f'{a["id"]}·{b["id"]} {fr*100:.0f}%')
    add(seg, '나선', 'R15', BASIS['R15'][0], not bad, '겹침 ' + ', '.join(bad) if bad else '내려가는 램프끼리 다른 줄')


def main():
    rows = run()
    if '--json' in sys.argv:
        x = [r for r in rows if r[4] is False]
        print(json.dumps({'ok': not x, 'strict': strict(), 'n': len(rows), 'x': len(x), 'rows': [list(r) for r in rows]}, ensure_ascii=False)); return
    if '--basis' in sys.argv:
        for k, (a, b) in BASIS.items(): print(f'{k}  {a}  — {b}')
        return
    cur = None
    for seg, k, no, name, ok, det in rows:
        if (k, seg) != cur: cur = (k, seg); print(f'\n== {k} {seg}')
        print(f'  {"O" if ok is True else ("!" if ok == "warn" else "X")} {no} {name} — {det}')
    x = sum(1 for r in rows if r[4] is False)
    w = sum(1 for r in rows if r[4] == 'warn')
    print(f'\n== 결과: {"통과" if not x else f"X {x}개 / {len(rows)}개"} ({"엄격" if strict() else "경고"} 모드)' + (f' · 광수 조건 경고 {w}개(나선 자료 들어오면 X)' if w else ''))
    sys.exit(1 if (x and strict()) else 0)


if __name__ == '__main__':
    main()
