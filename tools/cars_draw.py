#!/usr/bin/env python3
"""주차장을 위에서 본 그림(D46). 층마다 한 장.
  node lab/people/dev/cars_check.cjs shot 1226 14400 /tmp/shot.json
  python3 tools/cars_draw.py /tmp/shot.json <낼 폴더>
회색 차 = 서 있음, 파랑 = 들어옴, 주황 = 나감, 보라 = 발렛 직원이 몰고 있음. 줄 = 지난 40초 지나온 길.
빨강 점 = 손님, 보라 점 = 발렛 직원, 초록 = 보행로, 노랑 = 횡단보도, 흰 화살표 = 일방통행."""
import json, math, os, sys
from PIL import Image, ImageDraw
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
D = json.load(open(os.path.join(ROOT, 'lab/people/data/cars_floor.json')))
shot, out = json.load(open(sys.argv[1])), sys.argv[2]
S, A = 12, 2                                   # 1 m = 12 점, 두 배로 그려 줄임(계단 무늬 없애기)
GX, GZ, CG, NX, NZ = 238, -94, .25, 560, 680
os.makedirs(out, exist_ok=True)
for key, f in D['floors'].items():
    xs = [q[0] for p in f['solid'] for q in p] + [s['x'] for s in f['stalls']]; zs = [q[1] for p in f['solid'] for q in p] + [s['z'] for s in f['stalls']]
    x0, x1, z0, z1 = min(xs) - 4, max(xs) + 4, min(zs) - 5, max(zs) + 5
    k = S * A; im = Image.new('RGB', (int((x1 - x0) * k), int((z1 - z0) * k)), (52, 56, 62)); d = ImageDraw.Draw(im)
    P = lambda x, z: ((x - x0) * k, (z - z0) * k)
    B = lambda a, b, c, e, **o: d.rectangle([P(a, b), P(c, e)], **o)
    # 걷는 자리
    t = [int(v, 36) for v in f['walk'].split()]; q = 0
    col = {1: (120, 190, 130), 2: (240, 210, 90), 3: (205, 205, 215), 4: (205, 205, 215), 5: (235, 160, 90)}
    for p in f['solid']: d.polygon([P(*a) for a in p], fill=(150, 153, 160), outline=(90, 92, 98))
    for v, n in zip(t[::2], t[1::2]):
        while n > 0:
            i, j = q % NX, q // NX; m = min(n, NX - i)
            if v: B(GX + i * CG, GZ + j * CG, GX + (i + m) * CG, GZ + (j + 1) * CG, fill=col.get(v, (205, 205, 215)))
            q += m; n -= m
    for c in f['cross']:
        n = max(2, int(c['L'] / .9))
        for i in range(n):
            u = (i + .25) / n * c['L'] - c['L'] / 2; w = c['L'] / n * .5
            if c['ux']: B(c['x'] + u, c['z'] - c['W'] / 2, c['x'] + u + w, c['z'] + c['W'] / 2, fill=(255, 255, 250))
            else: B(c['x'] - c['W'] / 2, c['z'] + u, c['x'] + c['W'] / 2, c['z'] + u + w, fill=(255, 255, 250))
    def rect(x, z, ux, uz, l, w): return [P(x + ux * a + uz * b, z + uz * a - ux * b) for a, b in ((l, w), (l, -w), (-l, -w), (-l, w))]
    for s in f['stalls']: d.polygon(rect(s['x'], s['z'], s['fx'], s['fz'], s['d'] / 2, s['w'] / 2), fill={'발렛': (70, 66, 92), '승차': (110, 70, 90)}.get(s['t'], (64, 70, 80)), outline=(190, 195, 205))
    for c in f['cols']: B(*c, fill=(215, 120, 60))
    for l in f['lines']:
        a = 5
        while a < l['L']:
            x, z = l['x'] + l['ux'] * a, l['z'] + l['uz'] * a; ux, uz = l['ux'], l['uz']
            d.polygon([P(x + ux * .9, z + uz * .9), P(x - ux * .5 - uz * .45, z - uz * .5 + ux * .45), P(x - ux * .5 + uz * .45, z - uz * .5 - ux * .45)], fill=(235, 238, 242)); a += 9
    C = {'in': (70, 160, 255), 'out': (255, 150, 40), 'move': (200, 110, 255)}
    state = {str(c['id']): c['state'] for c in shot['cars']}
    for i, tr in shot['trail'].items():
        r = [P(a, b) for a, b, y in tr if abs(y - f['y']) < .6]
        if len(r) > 1: d.line(r, fill=C.get(state.get(i), (160, 160, 160)), width=int(.28 * k), joint='curve')
    for tr in shot['walk'].values():
        r = [P(a, b) for a, b, g in tr if g == key]
        if len(r) > 1: d.line(r, fill=(255, 120, 130), width=int(.1 * k))
    for c in shot['cars']:
        if abs(c['y'] - f['y']) > .6: continue
        ux, uz = math.sin(c['yaw']), math.cos(c['yaw']); m = c['l'] / 2 - c['ro']; x, z = c['x'] + ux * m, c['z'] + uz * m
        d.polygon(rect(x, z, ux, uz, c['l'] / 2, c['w'] / 2), fill=C.get(c['state'], (176, 182, 192)), outline=(20, 22, 26))
        d.polygon(rect(x + ux * c['l'] * .17, z + uz * c['l'] * .17, ux, uz, c['l'] * .06, c['w'] * .4), fill=(30, 36, 46))   # 앞유리
        for g in (1, -1):                                                                                                     # 앞바퀴
            wx, wz = c['x'] + ux * c['wb'] + uz * g * c['w'] * .42, c['z'] + uz * c['wb'] - ux * g * c['w'] * .42; h = c['yaw'] + c['steer']
            d.polygon(rect(wx, wz, math.sin(h), math.cos(h), .34, .12), fill=(10, 10, 10))
        if c['trunk'] > .1: d.polygon(rect(x - ux * c['l'] * .47, z - uz * c['l'] * .47, ux, uz, .12, c['w'] * .45), fill=(255, 235, 60))
    n = 0
    for p in shot['people']:
        if p['floor'] != key: continue
        n += 1; r = .3; d.ellipse([P(p['x'] - r, p['z'] - r), P(p['x'] + r, p['z'] + r)], fill=(190, 60, 255) if '직원' in p['role'] else (235, 40, 60), outline=(255, 255, 255), width=A)
    im = im.resize((im.width // A, im.height // A), Image.LANCZOS); im.save(os.path.join(out, f'{key}.png'))
    print(key, im.size, '차', sum(abs(c['y'] - f['y']) < .6 for c in shot['cars']), '사람', n)
