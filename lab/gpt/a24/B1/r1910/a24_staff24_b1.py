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

# ---- S24 ① 직원 EV(W3·E3) 지하1층 칸 — 수산 손질실(서)·반찬 조리실(동) 남쪽 절반(2.6 m)을 승강로로, 문은 바깥 둘레복도(R) 쪽.
#  손질실·조리실은 북쪽 2.4 m(9.6㎡)만 남음 — 북벽 줄 설비(개수대·제빙기 / 화구·육수·웍)는 그대로, 남벽 줄(냉장·작업대·상자 / 냉장·채소·개수대)은 자리 없어 뺌.
#  두 방 문(R 쪽·매장 쪽)은 z -41.5 → -42.8 로 옮김.
L = json.loads((w / 'layout.json').read_text('utf-8-sig'))
if 'W3.직원' not in L['rooms']:
    for side in ('W', 'E'):
        mx = (lambda x: x) if side == 'W' else (lambda x: round(600 - x, 4))
        sg = 1 if side == 'W' else -1
        kit, shop = ('B1-06', 'B1-07') if side == 'W' else ('B1-08', 'B1-09')
        evid = side + '3.직원'
        x0, x1 = sorted((mx(264.0), mx(268.0)))
        L['rooms'][kit]['p'] = [[[[x0, -41.6], [x0, -44], [x1, -44], [x1, -41.6], [x0, -41.6]]]]
        L['rooms'][kit]['넓이'] = 9.6
        e0, e1 = sorted((mx(264.05), mx(268.0)))
        L['rooms'][evid] = {'id': evid, 'n': '직원 EV(' + side + '3) B1~15F', 'k': 'ev', 'brand': '', 'old': '새로(S24)', 'to': ['R'], 'core': True, '넓이': 10.3,
                            'p': [[[[e0, -39], [e0, -41.6], [e1, -41.6], [e1, -39], [e0, -39]]]]}
        ww = []
        for wl in L['walls']:
            x, z, dx, dz, Ln, rid = wl
            if rid == kit and (abs(abs(dz) - 1) < .01 or abs(z + 39) < .01): continue      # 바깥(R)쪽 세로벽 2개·남벽
            if rid == shop and abs(x - mx(268)) < .02 and abs(dx) < .01: continue          # 매장 쪽 세로벽(문 자리 바뀜)
            ww.append(wl)
        X = mx(264.0); XE = mx(264.05); XS = mx(268.0)
        ww += [[X, -44, 0, 1, 0.6, kit], [X, -42.2, 0, 1, 0.6, kit],
               [XE, -41.6, 0, 1, 0.75, evid], [XE, -39.75, 0, 1, 0.75, evid],
               [X, -41.6, sg, 0, 4.0, evid], [mx(264.03), -39, sg, 0, 3.97, evid],
               [XS, -44, 0, 1, 0.6, shop], [XS, -42.2, 0, 1, 11.2, shop]]
        L['walls'] = ww
        for dr in L['doors']:
            if dr[0] == kit and abs(dr[3] + 41.5) < .01: dr[3] = -42.8
        L['doors'].append([evid, 'R', XE, -40.3, 0, sg, 1.1, 'ev'])
        L['fixtures'] = [f for f in L['fixtures'] if not (f[0] == kit and len(f) > 4 and isinstance(f[4], (int, float)) and f[4] > -41.6)]
    (w / 'layout.json').write_text(json.dumps(L, ensure_ascii=False, separators=(',', ':')), 'utf-8')
    print('직원 EV 칸(지하1층) 넣음')
else:
    print('직원 EV 칸(지하1층) 이미')
