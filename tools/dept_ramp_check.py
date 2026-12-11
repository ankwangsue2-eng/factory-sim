#!/usr/bin/env python3
"""차 램프 검사 — 맨 아래 주차층(B5)부터 지상 도로까지 차 길이 끊김 없이 이어지는지 O/X.

  python3 tools/dept_ramp_check.py            표로 보기
  python3 tools/dept_ramp_check.py --json     floor_gate용(마지막 줄 JSON)
  엄격 모드: --strict 또는 RAMP_STRICT=1 → X가 하나라도 있으면 실패(floor_gate ㉓도 실패).
            지금 기본은 경고(램프 모양 광수 확인 전 — Duet B4 작업을 막지 않으려고). 새 램프가 들어가면 STRICT_DEFAULT = True로.
  틀: 항목 기준값은 아래 BASIS 한 곳에만 둠. 램프 모양(곧은·원형·꺾인 등)이 바뀌어도 dept_ramp_dump.js가
      같은 모양의 자료(구간마다 오름·길이·곡선 여부·폭·연결 자리·턱)를 내면 R1~R10 검사는 그대로 씀.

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
STRICT_DEFAULT = False   # 새 램프 모양이 3D에 들어가면 True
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
    'R10': ('들어감·나감 한 방향, 층 안 순환과 맞음', '광수 요청(들어감·나감 분리)')}
def strict(): return '--strict' in sys.argv or os.environ.get('RAMP_STRICT', '1' if STRICT_DEFAULT else '0') == '1'


def r_in_max(a, b, w):
    """곧은 두 길(폭 a·b)이 직각으로 만나는 모서리(안쪽 모서리 각짐)에서, 폭 w 차 길이 돌 수 있는 가장 큰 안쪽 반지름.
    바깥 반지름 R의 원이 두 바깥 벽에 닿고, 안쪽 모서리 점이 안쪽 원(R−w) 안에 있어야 함 → 가장 큰 R을 찾음."""
    best = 0.0
    R = w
    while R < 60:
        if ((R - a) ** 2 + (R - b) ** 2) ** .5 <= R - w + 1e-9: best = R - w
        R += .01
    return best


def load():
    r = subprocess.run(['node', os.path.join(ROOT, 'tools', 'dept_ramp_dump.js')], capture_output=True, text=True, cwd=ROOT)
    if r.returncode: raise SystemExit('dept_ramp_dump.js 실패: ' + r.stderr[-500:])
    return json.loads(r.stdout)


def run():
    D = load(); F = {f['n']: f for f in D['floors']}
    rows = []  # (구간, 램프, 항목번호, 항목, ok, 설명)
    add = lambda seg, k, no, name, ok, det: rows.append((seg, k, no, name, ok, det))
    curb, slabT = D['curb'], D['slabT'] or .3
    for k in ('들어감', '나감'):
        for lo, hi in zip(ORDER, ORDER[1:] + ['지상']):
            seg = f'{lo}→{hi}'
            L_ = F[lo]; U = F.get(hi)
            rl = L_['ramps'].get(k)
            if hi == '지상':
                add(seg, k, 'R1', '램프 있음', False, '1층에 지상 도로로 나가는 램프·입구 없음(3D에도 없음)'); continue
            ru = U['ramps'].get(k) if U else None
            if not rl or not ru:
                miss = [n for n, r in ((lo, rl), (hi, ru)) if not r]
                add(seg, k, 'R1', '램프 있음(아래·위 층 둘 다)', False, f'{",".join(miss)}에 램프 없음')
                if rl:  # 아래층에는 위로 올라가는 판이 그려져 있음 — 경사만이라도 잼
                    sl = rl['rise'] / rl['L']
                    add(seg, k, 'R3', f'경사(직선 {SLOPE_STRAIGHT*100:.0f}% 이하) — {lo}에 그려진 판', sl <= SLOPE_STRAIGHT + 1e-9, f'{rl["rise"]:.1f} m / {rl["L"]:.0f} m = {sl*100:.1f}% (위 끝이 이어질 곳 없음)')
                continue
            add(seg, k, 'R1', '램프 있음(아래·위 층 둘 다)', True, f'{lo}·{hi} 둘 다 · 같은 자리 {rl["rect"]}')
            dh = U['y'] - L_['y']
            okh = abs((L_['ya'] or 0) - U['y']) < .01 and abs((U['yb'] if U['yb'] is not None else 1e9) - L_['y']) < .01 and abs(rl['rise'] - dh) < .01
            add(seg, k, 'R2', '램프 끝 높이 = 위·아래 층 바닥', okh, f'오름 {rl["rise"]:.2f} m · 층 차 {dh:.2f} m')
            sl = rl['rise'] / rl['L']
            add(seg, k, 'R3', f'경사(직선 {SLOPE_STRAIGHT*100:.0f}% 이하)', sl <= SLOPE_STRAIGHT + 1e-9, f'{rl["rise"]:.1f} m / {rl["L"]:.0f} m = {sl*100:.1f}%')
            add(seg, k, 'R4', f'시작·끝 완화 구간(각 {EASE_L} m·경사 절반 이하 — 임시 기준)', False, '판이 한 장 평면 — 바닥과 바로 꺾여 만남(완화 0 m)')
            # 차 길 연결(격자) — 램프 칸과 바닥 차로가 실제로 붙은 자리
            for fl, r_ in ((lo, rl), (hi, ru)):
                good = [c for c in r_['contacts'] if c['main'] and c['stepMax'] <= STEP_OK]
                tz = '; '.join(f'z {c["za"]:.0f}~{c["zb"]:.0f} 턱 {c["stepMin"]:.2f}~{c["stepMax"]:.2f} m' for c in r_['touch'])
                add(seg, k, 'R5', f'{fl} 차 길 연결(격자: 램프 ↔ 주 차로)', bool(good),
                    (f'{len(good)}곳 이어짐' if good else f'이어진 곳 0 — 램프 옆벽(1.1 m)이 연결 띠를 막음') + (f' · 연결 띠 {tz}' if tz else ''))
                bad = [c for c in r_['touch'] if c['stepMax'] > STEP_OK]
                add(seg, k, 'R6', f'{fl} 끝은 평지에서 만남(경사 중간 옆으로 안 붙음)', not bad,
                    ('띠가 경사 중간에 붙음: ' + '; '.join(f'z {c["za"]:.0f}~{c["zb"]:.0f} 높이 차 최대 {c["stepMax"]:.2f} m' for c in bad)) if bad else '평지에서 만남')
            # 곡선(꺾임) 안쪽 반지름: 램프 차로 폭 a, 연결 띠 폭 b
            a = rl['rect'][2] - rl['rect'][0] - 2 * (curb['inset'] or .5)
            bw = max([c['zb'] - c['za'] + .25 for c in rl['touch']] or [0])
            ri = r_in_max(a, bw, LANE_CURVE) if bw else 0
            add(seg, k, 'R7', f'램프↔차로 꺾임 안쪽 반지름 {R_IN:.0f} m 이상(둥글게)', ri >= R_IN,
                f'직각 꺾임(안쪽 모서리 각짐) — 차로 {a:.1f} m·띠 {bw:.1f} m에서 낼 수 있는 안쪽 반지름 최대 {ri:.1f} m')
            # 머리 위: 같은 자리 위 램프 판 밑까지(판 {slabT} + 보 가정 {BEAM})
            up_r = F[hi]['ramps'].get(k, {}).get('rise') if hi in F else None
            if up_r is None:
                add(seg, k, 'R8', f'머리 위 {HEAD} m 이상', 'warn', f'{hi} 위 램프 없음 — 위 판 모름(위 층 바닥 밑 기준 {dh - slabT - BEAM:.1f} m)')
            else:
                cl = min(dh, up_r) - slabT; cb = cl - BEAM
                add(seg, k, 'R8', f'머리 위 {HEAD} m 이상(위 램프 판 밑, 보 {BEAM} m 가정)', cb >= HEAD, f'판 밑 {cl:.1f} m · 보 밑 {cb:.1f} m')
            lw = a
            ch = curb['h']; okc = ch is not None and CURB_H[0] <= ch < CURB_H[1] - 1e-9
            add(seg, k, 'R9', f'차로 폭 {LANE_STRAIGHT} m↑ · 연석 높이 10~15 cm 미만', lw >= LANE_STRAIGHT and okc, f'차로 {lw:.1f} m · 연석 폭 {curb["w"]} m 높이 {ch} m' + ('' if okc else ' (15 cm "미만"이어야 함)'))
        # 한 방향(층 안 순환 방향이 도착 끝 → 떠날 끝으로 감)
        for fl in ORDER:
            f = F[fl]; r_ = f['ramps'].get(k)
            if not r_ or not f['oneway']: continue
            x0, z0, x1, z1 = r_['rect']; xc = (x0 + x1) / 2
            need = -1 if k == '들어감' else 1   # 들어감: 남(도착) → 북(떠남) / 나감: 북(도착) → 남(떠남)
            segs = [s for s in f['oneway'] if abs(s[0][0] - s[1][0]) < .01 and abs(s[0][0] - xc) < 25]
            ok = any((s[1][1] - s[0][1]) * need > 0 for s in segs)
            first, last = fl == ORDER[0], not F.get(ORDER[ORDER.index(fl) + 1], {}).get('ramps', {}).get(k)
            add(fl, k, 'R10', '한 방향: 들어감=내려감만·나감=올라감만, 층 안 순환이 도착 끝→떠날 끝', ok,
                ('서쪽 차로 북쪽으로' if need < 0 else '동쪽 차로 남쪽으로') + (' 맞음' if ok else ' 아님') + (' (맨 아래층)' if first else '') + (' (위 램프 없음 — 여기서 끊김)' if last else ''))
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
