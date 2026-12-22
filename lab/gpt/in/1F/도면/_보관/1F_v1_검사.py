# 1층 v1 검사. python3 1F_v1_검사.py — 결과 1F_v1_검사결과.json
import os, sys, copy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from 아래층_공통_검사 import *
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'; J = json.load(open(HERE + '1F_지금.json')); A = J['data']
CINR = ['1관(IMAX, 119석+휠체어 2)', '2관(4D, 57석+휠체어 2)', '영화관 서쪽 나가는 길', '1관 뒤 길', '영화관 비품 창고', '가족 화장실(영화관)', '여자 화장실(영화관 북)', '남자 화장실(영화관 북)', '여자 화장실(영화관 남)', '남자 화장실(영화관 남)', '매점 안쪽', '매점 창고', '영화관 직원 사무', '영화관 로비·매표·카페', '2관 앞 홀', '영화관 계단 C-ST']
CFG = dict(등=.36, 점유=dict(pop=12), 천장=5.0, 고를것방=CINR, 앞길=1.2, 섬길=1.2, 화장실={'남자 화장실(서)': (4, 5, 3), '여자 화장실(서)': (6, 0, 2), '남자 화장실(동)': (4, 5, 3), '여자 화장실(동)': (6, 0, 2), '남자 화장실(영화관 북)': (6, 13, 5), '여자 화장실(영화관 북)': (14, 0, 4), '남자 화장실(영화관 남)': (2, 2, 2), '여자 화장실(영화관 남)': (5, 0, 3)},
           더=['쇼룸그대로', '객석그대로', '북쪽일반문', '바깥문그대로', '게임방그대로', '고를것켬'])
def main(src='1F_v1_안.json', out='1F_v1_검사결과.json'):
    D = json.load(open(HERE + src)); CFG['가족화장실'] = [n for n in {**D['칸'], **D['코어']} if '장애인' in n or '가족 화장실' in n]; s = Check(D, CFG); s.run(); bad = s.bad; O = D['objs']
    # 이 층만
    want = {(300, -53.6), (293.1, -56.7), (307, -56.9), (293.5, -51), (306.5, -51)}; got = {(round(260 + (o['box'][0] + o['box'][2]) / 2, 1), round(18 - (o['box'][1] + o['box'][3]) / 2, 1)) for o in O if o['kind'] == 'car'}
    if want != got: bad('쇼룸그대로', str(want ^ got))
    for h, n in ((1, 119), (2, 57)):
        c = sum(o['label'] == '객석' and o['room'].startswith(f'{h}관') for o in O)
        if c != n or sum(bool(o.get('wheel')) and o['room'].startswith(f'{h}관') for o in O) != 2: bad('객석그대로', f'{h}관 {c}')
    for d in s.DO:      # 영화관 북쪽 = y 58 줄과 서쪽 길 북쪽 끝(y 62)
        if 20 <= d['x'] <= 60 and abs(d['y'] - 58) < .3 or 20 <= d['x'] <= 22.5 and abs(d['y'] - 62) < .3: bad('북쪽일반문', d['label'])
        if d['x'] in (20.11, 59.93): bad('북쪽일반문', '비상 전용 문이 기본에서 켜짐')
    outs = [d for d in s.DO if d.get('밖')]
    if len(outs) != 12: bad('바깥문그대로', len(outs))
    for q in A['outerDoors199']:
        x, y = q['center'][0] - 260, 18 - q['center'][1]
        if not any(math.hypot(d['x'] - x, d['y'] - y) < .25 and d['w'] >= q['w'] - .01 for d in outs): bad('바깥문그대로', q['id'])
    for q in A['zones']:
        g = pg([q[2][0]]); b = q[3]['bid']; m = unary_union([pg(r['poly']) for r in D['칸'].values() if r['zone'] == b]) if any(r['zone'] == b for r in D['칸'].values()) else None
        if m is not None and m.symmetric_difference(g).area > .3: bad('방넓이', f'{b} {m.symmetric_difference(g).area:.2f}')
        if m is None and b not in ('B17', 'B18'): bad('게임방그대로', b)
    T = {k: v for k, v in json.load(open(REPO + 'lab/gpt/a26/retail/매장_브랜드표.json')).items()} if 0 else None
    for n in ('VALDREN', 'paleyne', 'ONYVÈRE', 'QUIVELLE', 'FERNOLÉ', 'TALVÉO', 'HALVIQUE', 'ORLAVIN', 'ESKAVÉ', '팝업존 서', '팝업존 동'):
        if not any(k.startswith(n) for k in s.RM): bad('매장이름', n)
    U = json.load(open(REPO + 'lab/gpt/a26/src/layout20/floor-2F.json')); up = {}; low = {}      # 2층과 코어 맞음(승강기·계단·배관)
    for k, i, n, p in U['cores']: up[(k, i, n)] = up.get((k, i, n), Polygon()).union(pg(p))
    for k, i, n, p in A['cores']: low[(k, i, n)] = low.get((k, i, n), Polygon()).union(pg(p))
    for k in low:
        if k[0] in ('ev', 'shaft', 'stair', 'esc') and k in up and up[k].symmetric_difference(low[k]).area > .3: s.V.setdefault('2층과 다른 코어(게임 그대로 둠)', []).append([*k, round(up[k].symmetric_difference(low[k]).area, 2)])
    for n, r in D['코어'].items():
        q = [low[k] for k in low if k[1] == r['id'] and k[0] == r['kind']]
        if q and min(g.symmetric_difference(pg(r['poly'])).area for g in q) > .1: bad('코어맞음', n)
    for w3 in ('W3', 'E3'):
        if not any(r['id'] == w3 for r in D['코어'].values()) or not any(d['typ'] == 'ev' and abs(d['y'] - 59.6) < .05 for d in s.DO): bad('직원EV', w3)
    # 고를 것 1: 켰을 때 영화관
    def cin(D2):
        t = Check(D2, CFG); t.G = None; b = t.PL.bounds; G = Grid((b[0], b[1] - 2, b[2], b[3])); W = Walk(G, free_of(D2, G, [b for o, b in zip(t.O, t.B) if solid(o) and not o.get('wall')]), .35); E = np.sort(np.stack([W.dist(p) for p in D2['나가는곳'].values()]), 0); r = {}
        Q = np.sort(np.stack([W.dist(p) for p in list(D2['나가는곳'].values()) + list(D2['안전한계단'].values())]), 0)
        for n in CINR:
            m = G.mask(pg({**D2['칸'], **D2['코어']}[n]['poly']).buffer(-.05)) & W.ok; f = lambda X: round(float(X[m][np.isfinite(X[m])].max()), 1); r[n] = [f(E[0]), f(Q[1])]
        return r
    off = cin(D); D2 = copy.deepcopy(D); opt = D['옵션']['영화관 비상 전용 문']['doors']; D2['walls'] = [w for w in D2['walls']]
    for d in opt: D2['walls'].append(d); D2['나가는곳'][d['label']] = [[d['x'], d['y']]]
    # 켠 안의 나가는 곳은 "건물 밖"까지 다시 잼(비상 문을 지나 W1·W2·E2 밖 문까지)
    for d in opt: D2['나가는곳'].pop(d['label'])
    on = cin(D2); mx = lambda r, i: max(v[i] for v in r.values()); rm1 = CINR[0]
    s.V['고를 것 1'] = dict(가=f'가장 먼 자리에서 나가는 문까지 {mx(off, 0)} m · 그 길이 막히면 {mx(off, 1)} m  (1관 안쪽 {off[rm1][0]} m)', 나=f'가장 먼 자리에서 나가는 문까지 {mx(on, 0)} m · 그 문이 막히면 {mx(on, 1)} m  (1관 안쪽 {on[rm1][0]} m)', 끔=off, 켬=on, 설명='[밖으로 나가는 문·부속실 방화문까지, 그곳이 막혔을 때 둘째 곳까지]')
    if mx(on, 0) > 50 or mx(on, 1) > 60: bad('고를것켬', [mx(on, 0), mx(on, 1)])
    t = Check(D2, CFG)
    for d in opt:      # 켰을 때 문 앞·문짝
        for v in (dn(d), -dn(d)):
            q = dfront(d, v, 1.1).buffer(-.02)
            for i in t.near(q):
                if solid(O[i]) and t.B[i].intersection(q).area > 4e-3: bad('고를것켬', f"{d['label'][:24]} ← {t.nm(O[i])}")
    V = s.V; st = D['자리']; cs = sum(o.get('seat', 0) for o in O if o['kind'] == 'seatc'); wk = sum(o.get('seat', 0) for o in O if o.get('staffonly')); V['자리'] = dict(객석=cs, 손님=sum(st.values()) - cs - wk, 직원=wk); V['소방 개수'] = {k: sum(o['kind'] == k for o in O) for k in ('fire', 'ext', 'exitsign', 'guide')} | {k: len(D['소방'][k]) for k in ('셔터', 'S', 'D', '비상조명', '시각경보기')}
    s.line = f"앉는 자리 {V['자리']['손님']} + 객석 {cs}  |  밖까지 걸어서 가장 먼 곳 {V['가까운 나가는 곳까지 걸어서 가장 먼(m)']} m, 그 문이 막히면 {V['둘째 나가는 곳까지(m)']} m (영화관 빼고)  |  영화관 {mx(off, 0)} m → 고를 것 1  |  소화기까지 {V['소화기까지 걸어서 가장 먼(m)']} m  |  검사 {len(s.ISS)}가지, 문제 {sum(len(v) for v in s.ISS.values())}건"
    report(s, HERE + out, '1층 v1 검사')
if __name__ == '__main__': main(*sys.argv[1:])
