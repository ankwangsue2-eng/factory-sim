# 16층 v5 동·서 대칭 검사(틀만): frame=True 인 벽(바깥 유리·손님 문·장애인 화장실)과 가구(화장실 기구·복도 대기·EV 홀·직원 휴게)를
# x' = 80 - x 로 비춘 것이 0.05 m 안에서 1:1로 맞는지. 카페·바 안 가구는 일부러 다름(검사 밖).
import json, sys
D = json.load(open('/home/claude/review/16F_완성/정식도면/16F_v5c_안.json'))
TOL = 0.05; MX = 80.0
bad = []
def key(o): return (o['kind'], o['shape'], o['label'], o['room'], o['seat'])
def mc(o):
    if o['shape'] == 'poly': return [v for x, y in o['pts'] for v in (MX - x, y)]
    if o['shape'] == 'rect': b = o['box']; return [MX - b[2], b[1], MX - b[0], b[3]]
    return [MX - o['c'][0], o['c'][1], o['r']]
def cc(o):
    if o['shape'] == 'poly': return [v for x, y in o['pts'] for v in (x, y)]
    return o['box'] if o['shape'] == 'rect' else [o['c'][0], o['c'][1], o['r']]
E = [o for o in D['objs'] if o['side'] == 'E' and o['frame']]; Wl = [o for o in D['objs'] if o['side'] == 'W' and o['frame']]
used = set()
for o in E:
    m = mc(o); hit = None
    for j, w in enumerate(Wl):
        if j in used or key(w) != key(o): continue
        if max(abs(a - b) for a, b in zip(m, cc(w))) <= TOL: hit = j; break
    if hit is None: bad.append(('가구 짝 없음', o['room'], o['kind'], o['label'], cc(o)))
    else: used.add(hit)
for j, w in enumerate(Wl):
    if j not in used: bad.append(('서쪽에만 있는 틀 가구', w['room'], w['kind'], w['label'], cc(w)))
WE = [w for w in D['walls'] if w['side'] == 'E' and w['frame']]; WW = [w for w in D['walls'] if w['side'] == 'W' and w['frame']]
usedw = set()
for w in WE:
    ma = [MX - w['a'][0], w['a'][1]]; mb = [MX - w['b'][0], w['b'][1]]; hit = None
    for j, v in enumerate(WW):
        if j in usedw or v['kind'] != w['kind']: continue
        d1 = max(abs(ma[0]-v['a'][0]), abs(ma[1]-v['a'][1]), abs(mb[0]-v['b'][0]), abs(mb[1]-v['b'][1]))
        d2 = max(abs(ma[0]-v['b'][0]), abs(ma[1]-v['b'][1]), abs(mb[0]-v['a'][0]), abs(mb[1]-v['a'][1]))
        if min(d1, d2) <= TOL: hit = j; break
    if hit is None: bad.append(('벽 짝 없음', w['kind'], w['label'], w['a'], w['b']))
    else: usedw.add(hit)
for j, v in enumerate(WW):
    if j not in usedw: bad.append(('서쪽에만 있는 틀 벽', v['kind'], v['label'], v['a'], v['b']))
print(f'틀 가구 동 {len(E)} / 서 {len(Wl)}, 틀 벽 동 {len(WE)} / 서 {len(WW)}')
for b in bad: print('X', *b)
print('대칭 검사(틀) 문제', len(bad), '건')
sys.exit(1 if bad else 0)
