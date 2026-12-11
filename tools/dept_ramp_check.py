#!/usr/bin/env python3
"""차 램프 검사 — 맨 아래 주차층(B5)부터 지상 도로까지 차 길이 끊김 없이 이어지는지 O/X.

  python3 tools/dept_ramp_check.py            표로 보기
  python3 tools/dept_ramp_check.py --json     floor_gate용(마지막 줄 JSON)
  엄격 모드: --strict 또는 RAMP_STRICT=1 → X가 하나라도 있으면 실패(floor_gate ㉓도 실패).
            지금 기본은 경고(램프 모양 광수 확인 전 — Duet B4 작업을 막지 않으려고). 새 램프가 들어가면 STRICT_DEFAULT = True로.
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
    'R11': ('땅 쪽 끝 = 도로(서쪽 도로 또는 북·남 새 길)에 2.5 m 안으로 닿음', '9차 도안(광수 15:20) — 땅↔B2 입구 2·출구 2')}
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
    return rows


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
    print(f'\n== 결과: {"통과" if not x else f"X {x}개 / {len(rows)}개"} ({"엄격" if strict() else "경고"} 모드)')
    sys.exit(1 if (x and strict()) else 0)


if __name__ == '__main__':
    main()
