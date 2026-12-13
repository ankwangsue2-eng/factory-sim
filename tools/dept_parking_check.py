#!/usr/bin/env python3
"""지하 주차층 체크리스트(docs/dept/주차층_체크리스트.md) 자동 검사 — 자료(floors.json)로 잴 수 있는 항목만 O/X.

  python3 tools/dept_parking_check.py          표로 보기(자동 항목 O/X + 사람이 볼 항목 목록)
  python3 tools/dept_parking_check.py --json   floor_gate용(마지막 줄 JSON)

X가 하나라도 있으면 끝 코드 1(올리지 않음). 사람이 볼 항목('눈')은 실패가 아니라 목록으로만 냄.
기준값은 아래 BASIS 한 곳에만. 예외는 EXC에 이유와 함께(부장 허락 기록).
"""
import json, math, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OX, OZ = 260.0, 18.0
PARK = ['B2', 'B3', 'B4', 'B5']
ROAD_W_EAST = -19.5          # 서쪽 도로 동쪽 끝(자료 x) — jyp.js 도로 X 231.5~240.5
BASIS = dict(road_gap=2.0, m2_per=40.0, legal=535, stall=(2.7, 5.3), dis=(3.3, 5.3), dis_ratio=.03, ev_ratio=.05, aisle=9.0, fr_ev=2)
EXC = {  # 항목 → (설명, 허락)
    'C1 a1': ('서쪽 차로 a1 한 줄만 7.1 m(서쪽 큰 로비를 에스컬레이터 동쪽으로 2.3 m 넓혀 옆 통로 확보, S 코어 때문에 차로를 못 밈 — 법 최소 6 m 이상)', '광수 2026-12-11 20:36 "가로에"(안 가)'),
    'C1 링서': ('서쪽 둘레 차로 8.4 m(서쪽 도로 2 m 띄움 + 뒷통로 2.0 m 확보, 8.4 m도 차 3대 폭 2.8 m×3)', '부장 2026-12-11 15:5x (가)'),
}
MANUAL = ['A1 위 건물 그대로(눈)', 'A6 구역 색(평면 그림)', 'B9 VIP', 'B10 칸 표시', 'C2 한 방향(그림·dept_ramp_check R10)', 'C7 높이',
          'C8 속도·안전', 'D7 완화(dept_ramp_check R4)', 'D11 대기 줄', 'D12 정산 게이트', 'D13 출구 시야·경보', 'D14 조도', 'D15 만차 표시',
          'E2 작은 로비 자동문', 'E3 로비 물건(정산기·주차 등록기)', 'E4 걷는 거리', 'E5 보행 띠', 'E6 로비 앞 광장', 'E7 조도', 'E8 표지',
          'F1 큰 뒷통로(B2)', 'F3 직원 EV·계단', 'F4 직원 에스컬레이터 없음', 'F5 방 목록', 'F6 하역 연결', 'F7 램프 뒤', 'G1~G6 소방·피난·환기']


def data(p): return [(x - OX, OZ - z) for x, z in p]
def bbox(pts):
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]; return min(xs), min(ys), max(xs), max(ys)


def run():
    J = json.load(open(os.path.join(ROOT, 'docs', 'dept', 'floors.json'), encoding='utf-8'))
    F = {f['name']: f for f in J['floors']}
    rows = []
    add = lambda no, name, ok, det: rows.append((no, name, ok, det))
    # A2 서쪽 도로와 2 m
    xs = [bbox(data(pg['outer']))[0] for n in PARK for pg in F[n]['plate']]
    gap = min(xs) - ROAD_W_EAST
    add('A2', f'지하 벽 ↔ 서쪽 도로 {BASIS["road_gap"]} m 이상', gap >= BASIS['road_gap'] - 1e-6, f'{gap:.1f} m (벽 x {min(xs):.1f}, 도로 동쪽 끝 x {ROAD_W_EAST})')
    # A3·A4
    tot = 0
    for n in PARK:
        p = F[n]['parking']; c = p['count']; tot += c; a = float(F[n]['area'])
        add('A3', f'{n} 넉넉함 {BASIS["m2_per"]:.0f} m²/대 이상', a / c >= BASIS['m2_per'], f'{a:,.0f} m² ÷ {c}대 = {a / c:.1f} m²/대')
    add('A4', f'법정 대수 {BASIS["legal"]}대 이상(B2~B5)', tot >= BASIS['legal'], f'{tot}대 (' + ' · '.join(f'{n} {F[n]["parking"]["count"]}' for n in reversed(PARK)) + ')')
    # B1·B2 칸 크기·방향, B6~B8
    for n in PARK:
        p = F[n]['parking']; bad = []; badd = []
        for i, s in enumerate(p['stalls']):
            x0, y0, x1, y1 = bbox(data(s['poly']['outer'] if isinstance(s['poly'], dict) else s['poly'][0]['outer'] if isinstance(s['poly'][0], dict) else s['poly']))
            w, l = sorted([x1 - x0, y1 - y0]); want = BASIS['dis'] if s['t'] == '장애인' else BASIS['stall']
            if s.get('fill') and s['t'] in ('', '발렛') and 2.48 <= w < 2.7 and abs(l - 5.3) <= .02: continue   # 빈 바닥 채운 일반형 칸(법 2.5×5.0) — 폭 2.5~2.7 띠는 경차가 아니라 일반(광수 12/13 11:07)
            if s['t'] == '경차' and not (w < 2.5 or l < 5.0): bad.append(f'{i + 1}(일반 크기 {w:.2f}×{l:.2f}인데 경차)'); continue
            if s['t'] == '경차' or str(s.get('size', '')).startswith('경차'):   # (+ 지하2층 발렛 경차 칸 — 광수 12/13 06:44 빗금 칸 주차) 빈 바닥 채운 경차 칸(회의 12/12 ②): 법 경형 2.0×3.6 이상, 문 여유 + 0.3 → 2.3~2.6 × 3.6~5.3
                if not (2.28 <= w <= 2.62 and 3.58 <= l <= 5.32): bad.append(f'{i + 1}(경차 {w:.2f}×{l:.2f})')
                continue
            if not (want[0] - .02 <= w <= max(want[0] + .25, 3.7)) or abs(l - want[1]) > .02: bad.append(f'{i + 1}({w:.2f}×{l:.2f})')   # 폭은 기준 이상 +0.25 m 안(블록마다 끝까지 꽉 채워 나눔 — 광수 12/12 06:57)
            along_x = (x1 - x0) > (y1 - y0); face = s.get('face', '')
            if face and ((face in 'EW') != along_x): badd.append(str(i + 1))
        add('B1', f'{n} 칸 크기(일반 2.7~3.7×5.3 · 장애인 3.3~3.7×5.3 — 블록 끝까지 꽉 채워 나눔 · 빈 바닥 일반형 2.5~2.7×5.3 · 경차 = 일반형 2.5×5.0 미만만)', not bad, '모두 맞음' if not bad else '다름 ' + ', '.join(bad[:8]))
        add('B2', f'{n} 칸 방향 = 차로에 직각', not badd, '모두 직각' if not badd else '안 맞음 ' + ', '.join(badd[:8]))
        if n != 'B2':
            c = p['count']; d = p['disabled']; e = p['ev_charge']; m = p['pregnant']
            add('B6', f'{n} 장애인 {BASIS["dis_ratio"] * 100:.0f}% 이상', d >= math.ceil(c * BASIS['dis_ratio']) and d > 0, f'{d}칸 / {c} = {d / c * 100:.1f}%')
            add('B7', f'{n} 임산부·가족 칸 있음', m > 0, f'{m}칸')
            add('B8', f'{n} 전기차 {BASIS["ev_ratio"] * 100:.0f}% 이상', e >= math.ceil(c * BASIS['ev_ratio']), f'{e}칸 / {c} = {e / c * 100:.1f}%')
        else:
            add('B6', 'B2 발렛 전용(장애인·전기차 칸은 B3~B5)', p['valet'] == p['count'], f'발렛 {p["valet"]} / {p["count"]}')
    # B11 빗금 섬 = 벽·기둥·방 경계에서 0.1 m 이상 띄움, 0.4 m보다 얇은 조각 0(팀장 12/12 — 빗금이 벽 밑으로 들어가 보임·길게 그은 선)
    try:
        from shapely.geometry import Polygon as _Pg
        from shapely.ops import unary_union as _uu
        for n in PARK:
            fl = F[n]; p = fl['parking']; bad = []
            pg = lambda g: _Pg(g['outer'], g.get('holes', []))
            zone = _uu([pg(g) for r in fl['rooms'] if r['cat'] == 'parking' for g in r['poly']])
            corr = _uu([pg(g) for g in fl['corridors']['polys']])
            walls = zone.boundary.difference(corr.buffer(0.3))
            for i, g in enumerate(p.get('islands', [])):
                q = pg(g); d = q.distance(walls); r = q.minimum_rotated_rectangle; xs = list(r.exterior.coords)
                th = min(math.dist(xs[0], xs[1]), math.dist(xs[1], xs[2]))
                if d < 0.09: bad.append(f'{i + 1} 벽까지 {d:.2f} m')
                if th < 0.39: bad.append(f'{i + 1} 두께 {th:.2f} m')
            add('B11', f'{n} 빗금 섬 벽에서 0.1 m·두께 0.4 m 이상', not bad, f'빗금 {len(p.get("islands", []))}개 모두' if not bad else ', '.join(bad[:8]))
    except ImportError:
        pass
    # C1 차로 폭·C3 막다른 길 — 평면 원본(plan9)으로
    sys.path.insert(0, os.path.join(ROOT, 'docs', 'dept', 'tools'))
    import plan9 as P9
    try: import spec as _SP   # spec.py가 plan9.floor를 고친 것(둘레 나선·서쪽 로비)까지 보게 — 원본만 보면 바뀐 차로 폭을 못 잡음(B5 고침 12/11)
    except Exception: pass
    for n in PARK:
        F9 = P9.floor('B5x' if n == 'B5' else n); A = F9['A']; bad = []; exc = []
        for k, g in A.items():
            x0, y0, x1, y1 = g.bounds; w = min(x1 - x0, y1 - y0)
            if '줄' in k: continue   # 발렛 맡기는·찾는 줄은 따로(D11)
            if k.startswith('링동 앞'): continue   # 링동을 칸 줄 앞만 넓힌 조각(차로 폭은 링동+조각 = 11.1 m)
            if w < BASIS['aisle'] - 1e-6:
                (exc if (k == '링서' or (k == 'a1' and n in ('B3', 'B4', 'B5') and w >= 7.1 - 1e-6)) else bad).append(f'{k} {w:.1f} m')
        add('C1', f'{n} 차로 폭 {BASIS["aisle"]:.0f} m 안팎', not bad, ('모두 9 m 이상' if not bad else '좁음 ' + ', '.join(bad)) + (f' · 예외 {", ".join(exc)}(' + ' / '.join(f'{EXC[k_][0]} — {EXC[k_][1]}' for k_ in ('C1 링서', 'C1 a1') if any(e.startswith(k_[3:]) for e in exc)) + ')' if exc else ''))
        # C6 꺾는 모서리 둥글게(광수 12/11 21:30 ③안): 차가 꺾는 칸 줄 모서리마다 차로가 안쪽 반지름 6 m 곡선까지 들어와 있고(floors.json 차로), 곡선 안에 칸이 없음
        try:
            import spec as _SP
            from shapely.geometry import Polygon as _PG
            from shapely.ops import unary_union as _UU
            _J = json.load(open(os.path.join(ROOT, 'docs', 'dept', 'floors.json'))); _Fl = [q for q in _J['floors'] if q['name'] == n][0]
            _cor = _UU([_PG([(x - 260, 18 - z) for x, z in p_['outer']]) for p_ in _Fl['corridors']['polys']])
            _st = [_PG([(x - 260, 18 - z) for x, z in s_['poly']['outer']]) for s_ in _Fl['parking']['stalls']]
            fl = _SP.FILLETS.get(n, []); badc = []
            for q in fl:
                if q['cut'].difference(_cor.buffer(.05)).area > .1: badc.append(f"{q['corner']} 곡선 자리가 차로 아님")
                if any(s_.intersection(q['cut']).area > .2 for s_ in _st): badc.append(f"{q['corner']} 곡선 안 칸")
            if n in ('B3', 'B4', 'B5') and not getattr(_SP, 'TURN_FILLETS_ON', True): add('C6', f'{n} 안쪽 칸 줄 구역·층 안 차로 = 직각 네모(광수 12/12 06:22), 곡선은 둘레 램프 구간만', not fl, '안쪽 둥근 자리 0' if not fl else f'안쪽 둥근 자리 {len(fl)}곳 남음')
            elif n in ('B3', 'B4', 'B5'): add('C6', f'{n} 차가 꺾는 칸 줄 모서리 안쪽 반지름 ≥ 6 m', not badc and len(fl) > 0, (f'{len(fl)}곳 둥금' + (f' · 건물 모서리(못 깎음) {len(_SP.TURN_SKIP.get(n, []))}곳' if _SP.TURN_SKIP.get(n) else '')) if not badc else ' / '.join(badc[:5]))
        except Exception as e_:
            add('C6', f'{n} 꺾는 모서리 검사', False, str(e_)[:200])
        from shapely.ops import unary_union
        dead = []
        for k, g in A.items():
            oth = unary_union([h for kk, h in A.items() if kk != k] + [F9['doors'][d] for d in P9.DOORS_USED['B5x' if n == 'B5' else n] if d in F9['doors']])
            x0, y0, x1, y1 = g.bounds; vert = (y1 - y0) > (x1 - x0)
            from shapely.geometry import box
            # 끝 9 m 안에서 다른 차로·문과 6 m 이상 맞닿으면(끝에서 곧게 또는 옆으로 꺾어) 이어짐
            ends = [box(x0 - .05, y0 - .05, x1 + .05, min(y1, y0 + 9) + .05), box(x0 - .05, max(y0, y1 - 9) - .05, x1 + .05, y1 + .05)] if vert else [box(x0 - .05, y0 - .05, min(x1, x0 + 9) + .05, y1 + .05), box(max(x0, x1 - 9) - .05, y0 - .05, x1 + .05, y1 + .05)]
            for e in ends:
                if e.difference(g).intersection(oth).area < .3: dead.append(k)
        add('C3', f'{n} 막다른 길 0', not dead, '없음' if not dead else '막힘 ' + ', '.join(sorted(set(dead))))
    # D 램프: dept_ramp_check 결과 + 입·출구 수, 층마다 문 자리 다름
    rr = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'dept_ramp_check.py'), '--json'], capture_output=True, text=True, cwd=ROOT)
    try: RJ = json.loads(rr.stdout.strip().splitlines()[-1])
    except Exception: RJ = None
    add('D6·D8·D10', '램프 경사·폭·연석·머리 위·이어짐(dept_ramp_check 엄격)', bool(RJ) and RJ['ok'], f'O {RJ["n"] - RJ["x"]} / {RJ["n"]}' if RJ else rr.stderr[-200:])
    RL = {r['id']: r for n in PARK for r in F[n]['parking'].get('ramp_list', [])}
    ins = [r for r in RL.values() if r['hi'] == 'G' and r['way'] == 'down']; outs = [r for r in RL.values() if r['hi'] == 'G' and r['way'] == 'up']
    gin = {tuple(round(v) for v in r['start']) for r in ins}; gout = {tuple(round(v) for v in r['end']) for r in outs}
    nd = 1 if any(r.get('kind') == 'spiral' for r in RL.values()) else 2   # 나선(광수 12/11 17:42 '오케이 고' — 동쪽 들어감2·나감2 없앰): 서쪽 도로 1곳씩
    far = min((math.dist(a, b) for a in gin for b in gout), default=0)
    add('D3', f'땅 입구 {nd}·출구 {nd} 이상(자리 다름 20 m↑)', len(gin) >= nd and len(gout) >= nd and not (gin & gout) and far >= 20, f'입구 {len(gin)}({", ".join(r["id"] for r in ins)}) · 출구 {len(gout)}({", ".join(r["id"] for r in outs)})')
    ext = [bbox(data(pg['outer'])) for pg in F['B3']['parking']['field']] if isinstance(F['B3']['parking']['field'], list) else []
    for n in PARK:
        pts = []
        for r in F[n]['parking'].get('ramp_list', []):
            here = (r['hi'] if r['way'] == 'down' else r['lo']) == n
            kind = ('내려감' if here else '내려옴') if r['way'] == 'down' else ('올라감' if here else '올라옴')
            pts.append((r['id'], r['start'] if here else r['end'], kind, r.get('kind')))
        # 나선(RULES.md 4장): 내려옴→내려감(올라옴→올라감)은 같은 마당을 지나 다음 면으로 이어짐 — 면이 바뀌는지는 dept_ramp_check R12·R15. 그 밖의 짝은 10 m 이상
        ok_pair = lambda a, b: a[3] == 'spiral' and b[3] == 'spiral' and {a[2], b[2]} in ({'내려옴', '내려감'}, {'올라옴', '올라감'})
        close = [(a[0], b[0]) for i, a in enumerate(pts) for b in pts[i + 1:] if math.dist(a[1], b[1]) < 10 and not ok_pair(a, b)]
        add('D4·D5', f'{n} 램프 문 자리 다름(들어옴·나감 10 m 이상, 나선은 이어지는 길 빼고)', not close, f'{len(pts)}곳' + (' · 가까움 ' + str(close) if close else ''))
    # D1 주차장 안 램프 0
    for n in PARK:
        fld = F[n]['parking']['field']; fb = bbox(data(fld['outer'] if isinstance(fld, dict) else fld[0]['outer'] if isinstance(fld[0], dict) else fld))
        def rpoly(r):   # 곧은 램프 = 판(poly), 나선 램프 = 이 층에서 차가 쓰는 부분(ramp_polys) — 다른 층 높이로 지나가는 부분은 주차장 밑·위라 셈 안 함
            if 'poly' in r: return r['poly']['outer'] if isinstance(r['poly'], dict) else r['poly'][0]['outer'] if isinstance(r['poly'][0], dict) else r['poly']
            q = F[n]['parking']['ramp_polys'][r['id']]; return q['outer'] if isinstance(q, dict) else q[0]['outer']
        def inside(r):
            pts = data(rpoly(r)); return sum(1 for x, y in pts if fb[0] + .1 < x < fb[2] - .1 and fb[1] + .1 < y < fb[3] - .1) > len(pts) * .2
        ins_ = [r['id'] for r in F[n]['parking'].get('ramp_list', []) if (inside(r) if 'poly' not in r else (lambda b: b[0] < fb[2] - .1 and b[2] > fb[0] + .1 and b[1] < fb[3] - .1 and b[3] > fb[1] + .1)(bbox(data(rpoly(r)))))]
        add('D1', f'{n} 주차장 안 램프 0(둘레 띠만)', not ins_, '없음' if not ins_ else ', '.join(ins_))
    # E1 큰 로비 에스컬레이터 · E9 화장실 · F2 화물 EV · G7 집수정
    for n in PARK:
        parts = [(c['id'], p['name'], p['kind']) for c in F[n]['cores'] for p in c['parts']]
        esc = [c for c, nm, k in parts if k == 'esc']; wc = [c for c, nm, k in parts if k == 'wc']; fr = [f'{c}.{nm}' for c, nm, k in parts if k == 'ev' and '화물' in nm]
        add('E1', f'{n} 큰 로비 에스컬레이터 서·동', {'ESC-W', 'ESC-E'} <= set(esc), ', '.join(esc) or '없음')
        add('E9', f'{n} 코어 A·B 화장실', {'A', 'B'} <= set(wc), ', '.join(sorted(set(wc))) or '없음')
        add('F2', f'{n} 화물 EV {BASIS["fr_ev"]}대 이상', len(fr) >= BASIS['fr_ev'], ', '.join(fr))
    add('G7', 'B5 집수정·배수 펌프실', any('집수정' in r['name'] for r in F['B5']['rooms']), '있음' if any('집수정' in r['name'] for r in F['B5']['rooms']) else '없음')
    return rows


def main():
    rows = run(); x = [r for r in rows if r[2] is False]
    if '--json' in sys.argv:
        print(json.dumps({'ok': not x, 'n': len(rows), 'x': len(x), 'rows': [list(r) for r in rows], 'manual': MANUAL}, ensure_ascii=False)); sys.exit(1 if x else 0)
    for no, name, ok, det in rows: print(f'  {"O" if ok else "X"} {no} {name} — {det}')
    print('\n  사람이 볼 항목(자동 아님): ' + ' · '.join(MANUAL))
    print(f'\n== 결과: {"통과" if not x else f"X {len(x)}개"} / 자동 {len(rows)}개')
    sys.exit(1 if x else 0)


if __name__ == '__main__':
    main()
