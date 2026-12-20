# a24 창가 라운지 B안 확정 배치(라운지배치 회의 결론 2026-12-20) → 층 자료 lounge24 + 같이 고칠 것(결론 6장).
#  원본 좌표: /home/claude/review/회의/라운지배치/최종/layout.json(서쪽 팔, 동쪽 = x→80−x 거울 + 층별 예외).
#  ① floor-NF.json 'lounge24' = [[종류, x0,y0,x1,y1, 'W'|'E'], ...]  (그리는 곳 = retail/lounge24.js → packs/lounge24.js)
#  ② 소화기(X) = lounge24 ['X',x0,y0,x1,y1,side,a,벽두께/2,벽x,y] — a20 층은 safety18을 안 그려서(확인 12/20) lounge24.js가 공용 함 모양 그대로 그림
#  ③ 11층 11F-L 소파 4 삭제, 16층 식탁 3·계산대·동쪽 높은 탁자 6 정리, 동쪽 바 뒤로, 16층 동쪽 주방 앞벽 58.8→59.4
# 다시 돌려도 같은 결과(멱등).
import json, os, math
R = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(os.path.dirname(R))
SRC = '/home/claude/review/회의/라운지배치/최종/layout.json'
here = os.path.join(R, 'lounge24_layout.json')
if os.path.exists(SRC) and not os.path.exists(here):   # 사본이 생긴 뒤로는 사본이 원본(12/20 부장 눈검사로 16층 식탁 간격 고침)
    open(here, 'w', encoding='utf-8').write(open(SRC, encoding='utf-8').read())
L = json.load(open(here, encoding='utf-8'))
r3 = lambda v: round(v + 0.0, 3)


def load(f): return json.load(open(f'{R}/floor-{f}F.json', encoding='utf-8'))


def save(f, d):
    txt = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    open(f'{R}/floor-{f}F.json', 'w', encoding='utf-8').write(txt)
    pk = f'{A}/packs/floor-{f}F.js'; old = open(pk, encoding='utf-8').read()
    open(pk, 'w', encoding='utf-8').write(old[:old.index('=') + 1] + txt + ';\n')


def side_items(v, side):
    F = [tuple(x) for x in v['F']]
    if side == 'E':
        drop = v.get('EAST_DROP', [])
        F = [x for x in F if x[1] not in drop and not any(isinstance(dv, float) and abs((x[2] + x[4]) / 2 - dv) < 0.01 for dv in drop)]
        F = [(x[0], x[1], r3(80 - x[4]), x[3], r3(80 - x[2]), x[5]) for x in F] + [tuple(x) for x in v.get('EAST_ADD', [])]
    return F


for fs, v in L.items():
    f = int(fs); d = load(f)
    items, safety = [], []
    for side in ('W', 'E'):
        for k, lab, x0, y0, x1, y1 in side_items(v, side):
            if k == 'Q': continue                      # 계산대 = 기존 units20 pos를 옮김(아래)
            if k == 'X':                               # 벽 소화기: 결론 좌표 = 벽 앞 0.18 m 상자
                cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
                wall_left = (x0 if side == 'W' else 80 - x1) in (8.0, 10.5, 12.0)   # 서쪽 팔 기준 벽이 왼쪽(x0)이면 앞 = +x
                if side == 'E': wall_left = not wall_left
                face, wx = ((1, 0), x0) if wall_left else ((-1, 0), x1)
                a = math.atan2(face[0], -face[1])          # 앞 = (sin a, −cos a) — wallCabinets18과 같은 약속
                half = 0.06 if f == 11 else 0.08           # 벽 두께 절반(11층 화장실 벽 0.11, 나머지 0.16)
                items.append(['X', r3(x0), r3(y0), r3(x1), r3(y1), side, round(a, 6), half, r3(wx), r3(cy)])
                continue
            items.append([k, r3(x0), r3(y0), r3(x1), r3(y1), side])
    d['lounge24'] = items
    # 라운지 가구 자리와 겹치는 옛 화분(niches20 종류 4)은 뺌(11층 서·동 각 2 — 결론의 큰 화분·러그 자리)
    from shapely.geometry import box as _b
    from shapely.affinity import rotate as _r, translate as _t
    def _rect(x, y, a, w, dd): return _t(_r(_b(-w / 2, -dd / 2, w / 2, dd / 2), a, origin=(0, 0), use_radians=True), x, y)
    G = [_b(*it[1:5]) for it in items]
    if d.get('niches20'):
        d['niches20'] = [n for n in d['niches20'] if not any(g.intersection(_rect(n[1], n[2], n[3], n[4], n[5])).area > 1e-4 for g in G)]
    d['safety18'] = [s for s in d.get('safety18', []) if s[4] != 24]   # 10~16층 a20 판은 safety18을 그리지 않음 → 소화기는 lounge24 'X'로 그림
    if f == 11:
        n0 = len(d['units20'])
        keep = [i for i, u in enumerate(d['units20']) if u[0] != '11F-L']
        d['units20'] = [d['units20'][i] for i in keep]
        if d.get('shape21'): d['shape21'] = [d['shape21'][i] for i in keep if i < len(d['shape21'])]
    if f == 16:
        U = d['units20']; S = d.get('shape21') or []
        keep = []
        for i, u in enumerate(U):
            if u[0] == '16F-12' and u[1] == 'meal' and u[3] < 58.65: continue        # 앞 띠 4인 식탁 3 → lounge24 나란히 식탁
            if u[0] == '16F-02' and u[1] == 'high': continue                         # 동쪽 높은 탁자 6 → lounge24 나란히 식탁(같은 자리 다른 옷)
            keep.append(i)
        d['units20'] = [U[i] for i in keep]
        if S: d['shape21'] = [S[i] for i in keep if i < len(S)]
        for u in d['units20']:
            if u[0] == '16F-12' and u[1] == 'pos': u[2:7] = [16.41, 59.40, -1.570796, 1.30, 0.62]     # 계산대 x 16.10~16.72 y 58.75~60.05
            if u[0] == '16F-02' and u[1] == 'bar': u[2:8] = [73.45, 62.02, 0.0, 2.6, 1.09, 4]          # 바: 식탁 줄 뒤 1.7 m, 남쪽 벽에 붙임
        if not any(u[0] == '16F-02' and u[1] == 'pos' for u in d['units20']):
            d['units20'].append(['16F-02', 'pos', 63.59, 59.40, 1.570796, 1.30, 0.62, 0])   # 동쪽 계산대(서쪽 거울, 끝에 붙여 shape21 줄 안 흔듦)
        # 동쪽 주방 앞벽 58.8 → 59.4 (서쪽과 같게)
        for z in d['zones']:
            if z[1] in ('주방(전망 레스토랑 3 · 전망 바)', '전망 레스토랑 3 · 전망 바'):
                for ring in z[2]:
                    for p in ring:
                        if abs(p[1] - 58.8) < 1e-6 and p[0] in (68.0, 72.0): p[1] = 59.4
        for e in d['edges']:
            x, y = r3(e[0] - 260), r3(18 - e[1])
            if (x, y) == (70.0, 58.8): e[1] = r3(18 - 59.4)
            if (x, y) == (68.0, 59.825): e[1] = r3(18 - 60.125); e[3] = 1.45
            if (x, y) == (72.0, 60.69): e[1] = r3(18 - 60.98975); e[3] = 3.1795
        for s in d.get('support20', []):
            if s[0] == 'oven' and abs(s[1] - 70.9252) < 1e-3 and s[2] < 59.8: s[2] = 59.82
    save(f, d)
    print(f, 'lounge24', len(items), 'safety18', len(d['safety18']), 'units20', len(d.get('units20', [])))
