# a24 S24 ④ 지하1층 직원 휴게실 넓힘(광수 12/20 18:38): 옆 직원 탈의실(여) 북쪽 8 m(약 130㎡)를 휴게실에 붙임.
#  탈의실(여)·휴게실 사이 벽 z -12 → -20. 휴게실 163 → 293㎡, 탈의실(여) 325 → 195㎡.
#  휴게: 옛 줄(-8.45) 탁자·의자를 2.9 m 간격으로 세 줄 더(-11.35, -14.25, -17.15) — 의자 64 → 160석(자판기 앞 1.2 m 비움), 자판기 3은 새 벽(-20) 앞으로.
#  사물함: 넓어진 휴게 쪽 둘째 묶음(8칸×14줄)은 없어지고, 남은 첫 묶음 줄마다 1칸 더(8 → 9칸) — 224 → 126.
# 다시 돌려도 같은 결과(멱등). 끝나면 python3 rebuild.py → a24/packs/market.js
import json, copy
from pathlib import Path
w = Path(__file__).resolve().parent
L = json.loads((w / 'layout.json').read_text('utf-8-sig'))
NEW = -20.0
R = L['rooms']
if abs(R['B1-38']['p'][0][0][0][1] - (-12)) < 1e-6 or any(abs(q[1] + 12) < 1e-6 for q in R['B1-38']['p'][0][0]):
    R['B1-38']['p'] = [[[[357, NEW], [357, -32], [340.73, -32], [340.73, NEW], [357, NEW]]]]
    R['B1-38']['넓이'] = round(16.27 * 12, 1)
    R['B1-39']['p'] = [[[[357, -2], [357, NEW], [340.73, NEW], [340.73, -3.84], [340.44, -2], [357, -2]]]]
    R['B1-39']['넓이'] = round(163 + 16.27 * 8, 1)
    for wl in L['walls']:
        if wl[5] == 'B1-38' and abs(wl[1] + 12) < 1e-6 and wl[2] == 1 and wl[3] == 0:
            wl[1] = NEW
    fx = L['fixtures']
    lock = [f for f in fx if f[0] == 'B1-38' and f[1] == 'locker']
    keep = [f for f in lock if f[4] < -24]
    cols = sorted({f[3] for f in keep})
    add = []
    idx = max(f[10]['index'] for f in lock)
    for x in cols:
        last = max((f for f in keep if f[3] == x), key=lambda f: f[4])
        g = copy.deepcopy(last); g[4] = round(last[4] + 0.9, 2); idx += 1; g[10]['index'] = idx; g[10]['bay'] = 8; g[10]['run'] = 9
        add.append(g)
    rest = [f for f in fx if f[0] == 'B1-39']
    row = [f for f in rest if f[1] in ('table', 'chair') and -9.2 < f[4] < -7.7]
    more = []
    for dz in (-2.9, -5.8, -8.7):
        for f in row:
            g = copy.deepcopy(f); g[4] = round(f[4] + dz, 3); more.append(g)
    for f in rest:
        if f[1] == 'machine': f[4] = round(NEW + 0.4 + 0.02, 2)
    L['fixtures'] = [f for f in fx if not (f[0] == 'B1-38' and f[1] == 'locker' and f[4] >= -24)] + add + more
    (w / 'layout.json').write_text(json.dumps(L, ensure_ascii=False, separators=(',', ':')), 'utf-8')
    print('넓힘: 사물함', len(keep), '+', len(add), '=', len(keep) + len(add), '/ 휴게 의자', sum(1 for f in L['fixtures'] if f[0] == 'B1-39' and f[1] == 'chair'))
else:
    print('이미 넓힘: 사물함', sum(1 for f in L['fixtures'] if f[0] == 'B1-38' and f[1] == 'locker'), '/ 휴게 의자', sum(1 for f in L['fixtures'] if f[0] == 'B1-39' and f[1] == 'chair'))
