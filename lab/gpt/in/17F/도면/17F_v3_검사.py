# 17층 v3 간단 검사: 겹침 / 기둥 / 통로 폭·막힘 / 문 앞 비움 / 바닥판 밖 / 코어 침범 / ㄱ자(tools/모서리검사.py)
import json, sys, subprocess
from shapely.geometry import Polygon, Point, box
from shapely.ops import unary_union
DIR = '/home/claude/review/17F_완성/도면/'
F = json.load(open('/home/claude/factory-sim/lab/gpt/a24/src/layout20/floor-17F.json'))
plate = Polygon(F['plate'][0]).buffer(0.002)
cores = unary_union([Polygon(c[3]).buffer(0) for c in F['cores'] if c[0] != 'hall'])
def geo(o):
    if o['shape'] == 'rect': return box(*o['box'])
    if o['shape'] == 'poly': return Polygon(o['pts'])
    return Point(*o['c']).buffer(o['r'], 32)
res = {}
for var in ('가', '나'):
    D = json.load(open(DIR + f'17F_v3_{var}_안.json'))
    col = Point(*D['기둥']['c']).buffer(D['기둥']['r_new'], 32)
    O = [o for o in D['objs'] if o['kind'] not in ('zone', 'rug', 'tv')]
    bad = {'겹침': [], '기둥': [], '통로': [], '문앞': [], '판밖': [], '코어': []}
    for i in range(len(O)):
        gi = geo(O[i])
        for j in range(i + 1, len(O)):
            if gi.intersection(geo(O[j])).area > 1e-6: bad['겹침'].append((O[i]['room'], O[i]['label'], O[j]['label']))
        if gi.distance(col) < 0.3 - 1e-6: bad['기둥'].append(O[i]['label'])
        if not plate.contains(gi): bad['판밖'].append((O[i]['room'], O[i]['label']))
        if gi.intersection(cores).area > 1e-6: bad['코어'].append(O[i]['label'])
    na = nd = 0; minw = {}
    for a in D['aisles']:
        ab = box(*a['box']); w = min(a['box'][2] - a['box'][0], a['box'][3] - a['box'][1])
        door = '문 앞' in a['name'] or '출구 앞' in a['name'] or '입구 앞' in a['name']
        nd += door; na += not door
        if a['minw'] and w + 1e-6 < a['minw']: bad['통로'].append((a['name'], round(w, 2)))
        for o in O:
            if geo(o).intersection(ab).area > 1e-6: bad['문앞' if door else '통로'].append((a['name'], o['label']))
    r = subprocess.run(['python3', '/home/claude/factory-sim/tools/모서리검사.py', DIR + f'17F_v3_{var}_안.json'], capture_output=True, text=True)
    corner = r.stdout.strip().splitlines()[-1] if r.stdout.strip() else r.stderr[-200:]
    res[var] = dict(물건=len(O), 통로수=na, 문앞수=nd, 문제={k: len(v) for k, v in bad.items()}, 모서리=corner, 자세히=bad)
    print(var, '물건', len(O), '통로', na, '문앞', nd, {k: len(v) for k, v in bad.items()}, 'ㄱ자:', corner)
    for k, v in bad.items():
        for x in v: print('  X', k, x)
json.dump({k: {kk: vv for kk, vv in v.items() if kk != '자세히'} for k, v in res.items()}, open(DIR + '17F_v3_검사결과.json', 'w'), ensure_ascii=False, indent=1)
