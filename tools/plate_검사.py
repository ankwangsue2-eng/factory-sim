#!/usr/bin/env python3
"""plate 검사 — 방·코어가 바닥판(plate) 안에 있는지 (a24 M, 2026-12-20).

쓰는 법:  python3 tools/plate_검사.py [판=a24] [층...] [--한도 0.5] [--기준 origin/main] [--판들]
  --기준 <git 참조>: 그 참조의 json과 비교해 새로 생긴 X만 실패(원래 있던 X는 경고) — push 전 자동 검사(install_hooks.sh)가 씀.
  --판들: 이번 push에 바뀐 lab/gpt/<판>/src/layout20/floor-*.json의 판을 모두(--기준과 같이).
  - 층 평면 json(lab/gpt/<판>/src/layout20/floor-<층>.json)에 plate가 있는 층만 봄.
  - zones(방)·cores(코어) 하나하나 바닥판 합친 모양 밖 넓이를 잼.
  - 밖 넓이 > 한도(기본 0.5㎡)면 X. X가 하나라도 있으면 끝 코드 1.
"""
import json, os, subprocess, sys
from shapely.geometry import Polygon
from shapely.ops import unary_union

# 예외(밖 넓이가 있어도 O) — (층, 종류, 이름 일부): 이유
EXCEPT = {
    ('13F', 'ev', 'W2 고객 EV'): '승강로 꼭대기 여유 공간(12층이 맨 위 정지) — 승강로는 지하5~12층 한 줄이라 못 옮김, '
        '12층 앞 경사 지붕 밑(12층 바닥 위 8.28 m), 13층에선 문 없는 막힌 상자(꼭대기 59.3 < 지붕 59.77). 부장 12/20',
    ('13F', 'ev', 'E2 고객 EV'): '위와 같음(동쪽 거울). 부장 12/20',
}

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def poly_zone(rings):
    rings = [r for r in rings if len(r) >= 3]
    if not rings:
        return None
    p = Polygon(rings[0], rings[1:]).buffer(0)
    return p


def _load(ver, f, ref):
    rel = 'lab/gpt/%s/src/layout20/floor-%s.json' % (ver, f)
    if ref:
        r = subprocess.run(['git', 'show', '%s:%s' % (ref, rel)], cwd=ROOT, capture_output=True)
        return json.loads(r.stdout.decode('utf-8')) if r.returncode == 0 else None
    fn = os.path.join(ROOT, rel)
    return json.load(open(fn, encoding='utf-8')) if os.path.exists(fn) else None


def check(ver, floors, lim, ref=None, quiet=False):
    xs = []
    seen = 0
    for f in floors:
        d = _load(ver, f, ref)
        if d is None:
            continue
        if not d.get('plate'):
            continue
        seen += 1
        plate = unary_union([Polygon(r).buffer(0) for r in d['plate']])
        items = []
        for z in d.get('zones', []):
            items.append(('방', z[0], z[1], poly_zone(z[2])))
        for c in d.get('cores', []):
            items.append(('코어', c[0], '%s %s' % (c[1], c[2]), Polygon(c[3]).buffer(0)))
        n = 0
        for kind, k, name, p in items:
            if p is None or p.is_empty:
                continue
            out = p.difference(plate).area
            ex = [v for (ef, ek, en), v in EXCEPT.items() if ef == f and ek == k and en in name]
            if out > lim and ex:
                if not quiet: print('- %-4s %s %-6s %-28s 밖 %.1f㎡ 예외: %s' % (f, kind, k, name, out, ex[0]))
                continue
            if out > lim:
                b = p.difference(plate).bounds
                xs.append((f, kind, k, name, out))
                if not quiet: print('X %-4s %s %-6s %-28s 밖 %.1f㎡  (x %.1f~%.1f, y %.1f~%.1f)' % (
                    f, kind, k, name, out, b[0], b[2], b[1], b[3]))
                n += 1
        if n == 0 and not quiet:
            print('O %-4s 방 %d·코어 %d 모두 바닥판 안' % (
                f, len(d.get('zones', [])), len(d.get('cores', []))))
    if not quiet: print('— 판 %s, plate 있는 층 %d개, X %d건 (한도 %.1f㎡)' % (ver, seen, len(xs), lim))
    return xs


if __name__ == '__main__':
    a = sys.argv[1:]
    lim = 0.5; ref = None; many = False
    if '--한도' in a:
        i = a.index('--한도'); lim = float(a[i + 1]); del a[i:i + 2]
    if '--기준' in a:
        i = a.index('--기준'); ref = a[i + 1]; del a[i:i + 2]
    if '--판들' in a:
        a.remove('--판들'); many = True
    vers = ['a24']
    if a and a[0].startswith('a'):
        vers = [a.pop(0)]
    if many:
        r = subprocess.run(['git', 'diff', '--name-only', (ref or 'origin/main') + '...HEAD'], cwd=ROOT, capture_output=True, text=True)
        import re
        vers = sorted(set(re.findall(r'^lab/gpt/(a\d+)/src/layout20/floor-', r.stdout, re.M)))
        if not vers:
            sys.exit(0)
    floors = a or ['B5', 'B4', 'B3', 'B2', 'B1', '1F'] + ['%dF' % i for i in range(2, 18)]
    bad = 0
    for v in vers:
        xs = check(v, floors, lim)
        if ref:
            # 기준에 이 판이 아직 없으면(새 판 첫 push) 기준의 바로 앞 판(aN-1, 없으면 더 앞)과 비교 — 물려받은 X는 '새로 생긴 X'가 아님
            cmp_v = v
            if subprocess.run(['git', 'cat-file', '-e', '%s:lab/gpt/%s/src/layout20' % (ref, v)], cwd=ROOT, capture_output=True).returncode:
                n = int(v[1:]) - 1
                while n > 0 and subprocess.run(['git', 'cat-file', '-e', '%s:lab/gpt/a%d/src/layout20' % (ref, n)], cwd=ROOT, capture_output=True).returncode:
                    n -= 1
                if n > 0:
                    cmp_v = 'a%d' % n
                    print('— %s: 기준(%s)에 아직 없는 새 판 → 앞 판 %s와 비교' % (v, ref, cmp_v))
            old = {(f, kd, k, nm) for f, kd, k, nm, _ in check(cmp_v, floors, lim, ref, quiet=True)}
            new = [x for x in xs if tuple(x[:4]) not in old]
            print('— %s: 기준(%s)보다 새로 생긴 X %d건' % (v, ref, len(new)) + (' (원래 있던 X %d건은 경고)' % (len(xs) - len(new)) if len(xs) > len(new) else ''))
            bad += len(new)
        else:
            bad += len(xs)
    sys.exit(1 if bad else 0)
