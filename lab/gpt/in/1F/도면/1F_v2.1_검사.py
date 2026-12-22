# 1층 v2.1 검사. python3 1F_v2.1_검사.py — 결과 1F_v2.1_검사결과.json
import os, sys, copy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from 아래층_공통_검사 import *
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'; J = json.load(open(HERE + '1F_지금.json')); A = J['data']
CINR = ['1관(IMAX, 119석+휠체어 2)', '2관(4D, 57석+휠체어 2)', '영화관 서쪽 나가는 길', '영화관 안전용품 창고', '1관 뒤 길', '영화관 비품 창고', '가족 화장실(영화관)', '여자 화장실(영화관 북)', '남자 화장실(영화관 북)', '여자 화장실(영화관 남)', '남자 화장실(영화관 남)', '매점 안쪽', '매점 창고', '영화관 직원 사무', '영화관 로비·매표·카페', '2관 앞 홀', '영화관 계단 C-ST']
CFG = dict(큰입구=True, 상품종류=('wallc', 'flat', 'island', 'figure', 'stage'), 등=.36, 점유=dict(pop=12), 천장=5.0, 고를것방=CINR, 앞길=1.2, 섬길=1.2, 화장실={'남자 화장실(서)': (4, 5, 3), '여자 화장실(서)': (6, 0, 2), '남자 화장실(동)': (4, 5, 3), '여자 화장실(동)': (6, 0, 2), '남자 화장실(영화관 북)': (6, 13, 5), '여자 화장실(영화관 북)': (14, 0, 4), '남자 화장실(영화관 남)': (2, 2, 2), '여자 화장실(영화관 남)': (5, 0, 3)},
           더=['쇼룸그대로', '객석그대로', '북쪽일반문', '바깥문그대로', '게임방그대로', '영화관피난50', '비상문', '안서는승강기'])
def main(src='1F_v2.1_안.json', out='1F_v2.1_검사결과.json'):
    D = json.load(open(HERE + src)); CFG['표지방'] = [n for n, r in {**D['칸'], **D['코어']}.items() if r['kind'] in ('wc', 'wcf')]; CFG['여자방'] = [n for n in CFG['표지방'] if n.startswith('여자')]
    for o in D['objs']:
        if o['kind'] == 'stage' and '쇼윈도' not in o['label']: o['빈진열'] = True
    CFG['가족화장실'] = [n for n in {**D['칸'], **D['코어']} if '장애인' in n or '가족 화장실' in n]; s = Check(D, CFG); s.run(); bad = s.bad; O = D['objs']
    # 이 층만
    want = {(300, -53.6), (293.1, -56.7), (307, -56.9), (293.5, -51), (306.5, -51)}; got = {(round(260 + (o['box'][0] + o['box'][2]) / 2, 1), round(18 - (o['box'][1] + o['box'][3]) / 2, 1)) for o in O if o['kind'] == 'car'}
    if want != got: bad('쇼룸그대로', str(want ^ got))
    for h, n in ((1, 119), (2, 57)):
        c = sum(o['label'] == '객석' and o['room'].startswith(f'{h}관') for o in O)
        if c != n or sum(bool(o.get('wheel')) and o['room'].startswith(f'{h}관') for o in O) != 2: bad('객석그대로', f'{h}관 {c}')
    for d in s.DO:      # 영화관 북쪽 = y 58 줄과 서쪽 길 북쪽 끝(y 62)
        if 20 <= d['x'] <= 60 and abs(d['y'] - 58) < .3 or 20 <= d['x'] <= 22.5 and abs(d['y'] - 62) < .3: bad('북쪽일반문', d['label'])
    outs = [d for d in s.DO if d.get('밖')]
    if len(outs) != 12: bad('바깥문그대로', len(outs))
    for q in A['outerDoors199']:
        x, y = q['center'][0] - 260, 18 - q['center'][1]
        if not any(math.hypot(d['x'] - x, d['y'] - y) < .25 and d['w'] >= (2.4 if q['w'] == 3 else q['w']) - .01 for d in outs): bad('바깥문그대로', q['id'])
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
    on = cin(D); mx = lambda i: max(v[i] for v in on.values()); s.V['영화관 피난'] = dict(가장먼곳=mx(0), 가까운문이막히면=mx(1), 관1안쪽=on[CINR[0]][0], 방마다=on)
    if mx(0) > 50 or mx(1) > 60: bad('영화관피난50', [mx(0), mx(1)])
    # 비상 전용 문 3
    em = [d for d in s.DO if d.get('비상전용')]; has = lambda k, d, sg, hi: [o for o in O if o['kind'] == k and abs((o['box'][1] + o['box'][3]) / 2 - d['y']) < hi and 0 < ((o['box'][0] + o['box'][2]) / 2 - d['x']) * sg < .4]
    if len(em) != 3: bad('비상문', f'{len(em)}개')
    for d in em:
        o_ = d['sv'][0]; t = d['label'][15:24]
        if d['w'] < 2 or not d['exit'] or not s.ALL[d['frm']].buffer(.02).contains(Point(d['x'] - o_ * .5, d['y'])) or not s.ALL[d['to']].buffer(.02).contains(Point(d['x'] + o_ * .5, d['y'])): bad('비상문', t + ' 폭·여는 쪽·방 이름')
        if len(has('panic', d, -o_, .6)) != 2: bad('비상문', t + ' 손잡이')
        if not has('exitsign', d, -o_, .1): bad('비상문', t + ' 안쪽 유도등')
        if not any('비상문' in o['label'] for o in has('sign', d, o_, .1)): bad('비상문', t + ' 바깥 표지')
        for sg, dep in ((-o_, 2.), (o_, 1.5)):
            q = box(*sorted((d['x'] + sg * .13, d['x'] + sg * dep))[:1], d['y'] - 1, sorted((d['x'] + sg * .13, d['x'] + sg * dep))[1], d['y'] + 1)
            for i in s.near(q):
                if not O[i].get('mark') and s.B[i].intersection(q).area > 1e-3: bad('비상문', t + ' 앞 ← ' + s.nm(O[i]))
    # 이 층에 서지 않는 승강기는 문이 없어야 함. 승강기_서는층.json = 게임 lift18.js
    L = json.load(open(HERE + '승강기_서는층.json'))['1F']; ev = [d for d in s.DO if d['typ'] == 'ev']
    for q in L:
        m = [d for d in ev if any(math.hypot(d['x'] - x, d['y'] - y) < .3 for x, y in q['문'])]
        if q['섬'] != (len(m) == 1): bad('안서는승강기', f"{q['id']} 섬={q['섬']} 문 {len(m)}")
    if len(ev) != sum(q['섬'] for q in L): bad('안서는승강기', f'문 {len(ev)} ≠ 서는 승강기')
    s.V['승강기'] = f"{len(L)}대 모두 확인, 이 층에 안 서는 것 {sum(not q['섬'] for q in L)}대"
    V = s.V; st = D['자리']; cs = sum(o.get('seat', 0) for o in O if o['kind'] == 'seatc'); wk = sum(o.get('seat', 0) for o in O if o.get('staffonly')); V['자리'] = dict(객석=cs, 손님=sum(st.values()) - cs - wk, 직원=wk); V['소방 개수'] = {k: sum(o['kind'] == k for o in O) for k in ('fire', 'ext', 'exitsign', 'guide')} | {k: len(D['소방'][k]) for k in ('셔터', 'S', 'D', '비상조명', '시각경보기')}
    s.line = f"앉는 자리 {V['자리']['손님']} + 객석 {cs}  |  밖까지 걸어서 가장 먼 곳 {V['가까운 나가는 곳까지 걸어서 가장 먼(m)']} m, 그 문이 막히면 {V['둘째 나가는 곳까지(m)']} m (영화관 빼고)  |  영화관 {mx(0)} m(비상문 3개), 가까운 문이 막히면 {mx(1)} m  |  소화기까지 {V['소화기까지 걸어서 가장 먼(m)']} m  |  검사 {len(s.ISS)}가지, 문제 {sum(len(v) for v in s.ISS.values())}건"
    report(s, HERE + out, '1층 v2.1 검사')
if __name__ == '__main__': main(*sys.argv[1:])
