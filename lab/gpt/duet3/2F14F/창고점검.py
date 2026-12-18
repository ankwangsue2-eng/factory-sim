#!/usr/bin/env python3
"""백화점 2~10층 '매장별 창고' 독립 검사기 (창고 넣는 사람과 다른 눈).

쓰는 법:
  python3 창고점검.py <2F14F 폴더> [--out 결과폴더] [--floors 2F,3F,...]
                     [--base-rev 8dc4b47] [--base-repo /home/claude/factory-sim] [--base-dir 폴더]
  예) python3 창고점검.py /home/claude/wt_changgo/lab/gpt/duet3/2F14F --out /home/claude/ws/창고점검/changgo

검사(층마다 매장 하나씩):
  ① 창고: 이름이 맞는 창고('매장 창고(이름)' 또는 '창고(이름)') ≥1  (fnb는 '주방(이름)'이 있으면 통과)
  ② 문: 그 창고에 문이 있음
  ③ 이어짐: 창고 문이 직원 공간(kind staff: 직원 통로·뒷방) 또는 그 매장(갈린 칸·매장 안 통로·주방 포함)에 닿음
  ④ 뒷방 폭: '직원 뒷방'마다 모든 문을 잇는 남은 통로 폭 ≥0.9 m
  ⑤ 넓이: 매장 넓이(갈린 칸·매장 안 통로 합, fnb는 자기 주방까지)가 기준판(main 8dc4b47)과 같음(±0.5 ㎡)
결과: <out>/창고점검.md(층별 표), <out>/창고점검.json, <out>/<층>_창고점검.png(문제 칸 빨강)
plan json만 읽고 아무 파일도 고치지 않는다.
"""
import argparse, json, os, re, subprocess, sys, glob
from shapely.geometry import Point, Polygon, MultiPolygon
from shapely.ops import unary_union

SHOP_K = ('shop', 'lux', 'jew', 'fnb')       # 'store'는 이 자료에서 창고 종류라 매장 아님
STORE_RE = re.compile(r'^(매장 창고|주방 창고|창고)\((.+)\)$')
TOUCH = 0.35       # 문 점이 공간에 닿았다고 보는 거리(m)
MIN_W = 0.9        # 뒷방 남은 통로 최소 폭(m)
AREA_TOL = 0.5     # 넓이 같다고 보는 오차(㎡)


def G(p):
    """plan json의 poly = [[바깥 고리, 구멍 고리…], …] (재조립.py rings())"""
    ps = [Polygon(q[0], q[1:]) for q in p if len(q[0]) >= 3]
    return unary_union([x.buffer(0) for x in ps])


def fill(ax, g, **kw):
    from matplotlib.path import Path
    from matplotlib.patches import PathPatch
    for p in (g.geoms if hasattr(g, 'geoms') else [g]):
        if p.geom_type != 'Polygon' or p.is_empty: continue
        vs, cs = [], []
        for r in [p.exterior] + list(p.interiors):
            c = list(r.coords); vs += c; cs += [Path.MOVETO] + [Path.LINETO] * (len(c) - 2) + [Path.CLOSEPOLY]
        ax.add_patch(PathPatch(Path(vs, cs), **kw))


def base_name(n):
    return n.split('·서쪽 칸')[0]


def load_base(fl, a):
    rel = f'lab/gpt/duet3/2F14F/{fl}/plan_{fl}.json'
    if a.base_dir:
        f = os.path.join(a.base_dir, fl, f'plan_{fl}.json')
        return json.load(open(f))['plan'] if os.path.exists(f) else None
    try:
        s = subprocess.run(['git', '-C', a.base_repo, 'show', f'{a.base_rev}:{rel}'], capture_output=True, text=True, check=True).stdout
        return json.loads(s)['plan']
    except Exception:
        return None


def shop_groups(zones):
    """매장 이름 → {main, parts(갈린 칸·매장 안 통로), area}"""
    byid = {z['id']: z for z in zones}
    gr = {}
    for z in zones:
        if z['kind'] in SHOP_K and not z.get('split_of'):
            gr[z['name']] = dict(main=z, parts=[z], kind=z['kind'])
    for z in zones:
        if z['kind'] in SHOP_K + ('passage',) and z.get('split_of'):
            own = byid.get(z['split_of'])
            nm = own['name'] if own else base_name(z['name'])
            if nm in gr: gr[nm]['parts'].append(z)
    for g in gr.values():
        g['area'] = sum(p['area'] for p in g['parts'])
    return gr


def backroom_width(z, zones, skd, geo):
    """뒷방 모든 문을 하나로 잇는 통로의 최대 폭(m). 문 2개 미만이면 방 자체 폭."""
    P = geo[z['id']]
    pts = []
    if z.get('door'): pts.append(Point(z['door']['x'], z['door']['y']))
    for o in zones:
        if o is z or not o.get('door') or o['kind'] == 'wall': continue
        q = Point(o['door']['x'], o['door']['y'])
        if P.distance(q) < TOUCH: pts.append(q)
    for d in skd:
        q = Point(d['x'], d['y'])
        if P.distance(q) < TOUCH: pts.append(q)
    def ok(w):
        r = w / 2; e = P.buffer(-r)
        if e.is_empty: return False
        comps = list(e.geoms) if hasattr(e, 'geoms') else [e]
        if not pts: return True
        for c in comps:
            if all(c.distance(q) <= r + 0.15 for q in pts): return True
        return False
    lo, hi = 0.0, 6.0
    if not ok(0.05): return 0.0, len(pts)
    for _ in range(25):
        m = (lo + hi) / 2
        (lo, hi) = (m, hi) if ok(m) else (lo, m)
    return round(lo, 2), len(pts)


def check_floor(root, fl, a):
    f = os.path.join(root, fl, f'plan_{fl}.json')
    if not os.path.exists(f): return None
    d = json.load(open(f))['plan']
    zones = [z for z in d['zones'] if z['kind'] != 'wall']
    geo = {z['id']: G(z['poly']) for z in zones}
    gr = shop_groups(zones)
    base = load_base(fl, a)
    bgr = shop_groups([z for z in base['zones'] if z['kind'] != 'wall']) if base else None
    stores = {}
    for z in zones:
        m = STORE_RE.match(z['name'])
        if m and z['kind'] == 'store': stores.setdefault(m.group(2), []).append(z)
    kitchens = {}
    for z in zones:
        if z['kind'] == 'kitchen' and z['name'].startswith('주방('):
            kitchens.setdefault(base_name(z['name'][3:-1]), []).append(z)
    staff_ids = {z['id'] for z in zones if z['kind'] == 'staff'}
    rows = []; bad_ids = set(); ok_ids = set()
    for nm, g in gr.items():
        own_ids = {p['id'] for p in g['parts']} | {k['id'] for k in kitchens.get(nm, [])}
        st = stores.get(nm, [])
        kit = kitchens.get(nm, [])
        r = dict(층=fl, 매장=nm, id=g['main']['id'], 종류=g['kind'], 넓이=round(g['area'], 1))
        # ① 창고
        if st: r['창고'] = ', '.join(f"{s['id']} {s['area']:.1f}㎡" for s in st); r['c1'] = True
        elif g['kind'] == 'fnb' and kit: r['창고'] = '주방 있음(' + ', '.join(k['id'] for k in kit) + ')'; r['c1'] = True
        else: r['창고'] = '없음'; r['c1'] = False
        # ② 문 ③ 이어짐
        doors, links = [], []
        c2 = c3 = True
        for s in st:
            if not s.get('door'):
                doors.append(f"{s['id']} 문 없음"); c2 = False; c3 = False; bad_ids.add(s['id']); continue
            doors.append(f"{s['id']} {s['door']['w']:.1f}m")
            q = Point(s['door']['x'], s['door']['y'])
            touch = [o for o in zones if o['id'] != s['id'] and geo[o['id']].distance(q) < TOUCH]
            hit_own = [o for o in touch if o['id'] in own_ids]
            hit_staff = [o for o in touch if o['id'] in staff_ids]
            if hit_own: links.append(f"{s['id']}→매장({hit_own[0]['id']})")
            elif hit_staff: links.append(f"{s['id']}→직원({hit_staff[0]['name']})")
            else:
                links.append(f"{s['id']}→" + ('/'.join(o['name'] for o in touch) or '손님 복도/바깥') + ' ✗')
                c3 = False; bad_ids.add(s['id'])
            if c3: ok_ids.add(s['id'])
        if not st: c2 = c3 = r['c1']
        r['문'] = '; '.join(doors) or ('-' if r['c1'] else '창고 없음')
        r['이어짐'] = '; '.join(links) or ('-' if r['c1'] else '창고 없음')
        r['c2'], r['c3'] = c2, c3
        # ⑤ 넓이
        if bgr is None: r['기준넓이'] = None; r['c5'] = True; r['넓이차'] = '기준 없음'
        elif nm in bgr:   # fnb는 홀 + 자기 주방을 합쳐 견줌(주방은 가게 칸을 나눈 것 — 10층 반려동물 카페 작은 주방, 광수 12/18 19:31)
            bk = sum(z['area'] for z in base['zones'] if z['kind'] == 'kitchen' and z['name'].startswith('주방(') and base_name(z['name'][3:-1]) == nm) if g['kind'] == 'fnb' else 0
            nk = sum(k['area'] for k in kit) if g['kind'] == 'fnb' else 0
            b = bgr[nm]['area'] + bk; r['기준넓이'] = round(b, 1); dd = g['area'] + nk - b
            r['c5'] = abs(dd) <= AREA_TOL; r['넓이차'] = f"{dd:+.1f}"
        else: r['기준넓이'] = None; r['c5'] = False; r['넓이차'] = '기준판에 없는 매장'
        r['통과'] = all(r[k] for k in ('c1', 'c2', 'c3', 'c5'))
        if not r['통과']: bad_ids |= {p['id'] for p in g['parts']}
        rows.append(r)
    # 기준판에 있었는데 사라진 매장
    gone = [n for n in (bgr or {}) if n not in gr]
    # ④ 뒷방
    backs = []
    for z in zones:
        if z['kind'] == 'staff' and '뒷방' in z['name']:
            w, nd = backroom_width(z, zones, d.get('skeleton_doors', []), geo)
            okb = w >= MIN_W
            backs.append(dict(id=z['id'], 이름=z['name'], 넓이=round(z['area'], 1), 문수=nd, 남은폭=w, 통과=okb))
            (ok_ids if okb else bad_ids).add(z['id'])
    return dict(층=fl, 이름=d.get('name', ''), rows=rows, backs=backs, gone=gone, plan=d, bad=bad_ids, ok=ok_ids)


def draw(res, out):
    import matplotlib; matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    from matplotlib import font_manager as fm
    fs = glob.glob('/usr/share/fonts/**/NotoSansCJK*', recursive=True) or glob.glob('/usr/share/fonts/**/*CJK*', recursive=True)
    if fs:
        fm.fontManager.addfont(fs[0]); plt.rcParams['font.family'] = fm.FontProperties(fname=fs[0]).get_name()
    d = res['plan']; bad = res['bad']; ok = res['ok']
    fig, ax = plt.subplots(figsize=(18, 18))
    fill(ax, G(d['corridor']), fc='#fbf3d0', lw=0)
    for s in d['skeleton']: fill(ax, G(s['poly']), fc='#cfcfcf', ec='#777', lw=.5)
    shop_ok = {r['id'] for r in res['rows'] if r['통과']}
    for z in d['zones']:
        if z['kind'] == 'wall': fc, ec = '#222', '#222'
        elif z['id'] in bad: fc, ec = '#ff5a5a', '#a00'
        elif z['kind'] == 'store' and z['id'] in ok: fc, ec = '#7fb3ff', '#225'
        elif z['kind'] in SHOP_K or z['kind'] == 'passage': fc, ec = '#d7f0cf', '#444'
        elif z['kind'] == 'staff': fc, ec = '#ffd59a', '#444'
        else: fc, ec = '#eee', '#444'
        fill(ax, G(z['poly']), fc=fc, ec=ec, lw=.7)
    for z in d['zones']:
        if z['kind'] == 'wall': continue
        dr = z.get('door')
        if dr:
            import math
            L = math.hypot(dr['dx'], dr['dy']) or 1; ux, uy = dr['dx'] / L * dr['w'] / 2, dr['dy'] / L * dr['w'] / 2
            ax.plot([dr['x'] - ux, dr['x'] + ux], [dr['y'] - uy, dr['y'] + uy], color='#c00' if z['id'] in bad else '#000', lw=4, solid_capstyle='butt')
        if z['area'] >= 3:
            p = G(z['poly']).representative_point()
            nm = z['name'] if z['area'] >= 20 else z['id'].split('-')[-1]
            ax.text(p.x, p.y, nm.replace('(', '\n('), fontsize=8 if z['area'] < 100 else 10, ha='center', va='center')
    from matplotlib.patches import Patch
    ax.legend(handles=[Patch(fc='#ff5a5a', label='문제(창고 없음·문 없음·안 이어짐·넓이 바뀜·뒷방 좁음)'),
                       Patch(fc='#d7f0cf', label='매장 통과'), Patch(fc='#7fb3ff', label='창고 통과'),
                       Patch(fc='#ffd59a', label='직원 공간')], loc='lower left', fontsize=12)
    nbad = sum(not r['통과'] for r in res['rows'])
    ax.set_title(f"{res['층']} 창고점검 — 매장 {len(res['rows'])}곳 중 문제 {nbad}곳 (빨강), 검은 막대 = 문", fontsize=16, loc='left')
    ax.autoscale_view(); ax.set_aspect('equal'); ax.axis('off')
    plt.savefig(os.path.join(out, f"{res['층']}_창고점검.png"), dpi=90, bbox_inches='tight'); plt.close(fig)


def md(all_, a, root):
    O = lambda b: 'O' if b else '**✗**'
    L = [f'# 매장별 창고 점검 — 2~10층', '', f'- 검사한 폴더: `{root}`',
         f"- 넓이 기준: {('폴더 ' + a.base_dir) if a.base_dir else ('git ' + a.base_rev + ' (' + a.base_repo + ')')}",
         f'- 기준: 이름 맞는 창고 ≥1 · 창고 문 · 문이 직원 공간/그 매장에 닿음 · 뒷방 남은 폭 ≥{MIN_W} m · 매장 넓이 ±{AREA_TOL} ㎡', '']
    tot = sum(len(r['rows']) for r in all_); nb = [x for r in all_ for x in r['rows'] if not x['c1']]
    L += [f'## 요약', '', f'- 매장 {tot}곳, 창고 없는 매장 {len(nb)}곳, 전체 문제 매장 {sum(not x["통과"] for r in all_ for x in r["rows"])}곳, '
          f'좁은 뒷방 {sum(not b["통과"] for r in all_ for b in r["backs"])}곳', '']
    if nb:
        L += ['### 창고 없는 매장 (= 고칠 목록)', ''] + [f"- {x['층']} {x['id']} {x['매장']} ({x['종류']}, {x['넓이']}㎡)" for x in nb] + ['']
    for r in all_:
        L += [f"## {r['층']} {r['이름']}", '', f"![{r['층']}]({r['층']}_창고점검.png)", '',
              '| 매장 | 종류 | 넓이㎡ | 창고 | ①창고 | 문 | ②문 | 이어짐 | ③이어짐 | 넓이 차(기준) | ⑤넓이 | 통과 |',
              '|---|---|---|---|---|---|---|---|---|---|---|---|']
        for x in r['rows']:
            L.append(f"| {x['id']} {x['매장']} | {x['종류']} | {x['넓이']} | {x['창고']} | {O(x['c1'])} | {x['문']} | {O(x['c2'])} | {x['이어짐']} | {O(x['c3'])} | {x['넓이차']} ({x['기준넓이']}) | {O(x['c5'])} | {O(x['통과'])} |")
        L += ['', '| 뒷방 | 넓이㎡ | 닿은 문 수 | 남은 통로 폭 m | ④폭≥0.9 |', '|---|---|---|---|---|']
        for b in r['backs']:
            L.append(f"| {b['id']} {b['이름']} | {b['넓이']} | {b['문수']} | {b['남은폭']} | {O(b['통과'])} |")
        if r['gone']: L += ['', '기준판에 있었는데 사라진 매장: ' + ', '.join(r['gone'])]
        L.append('')
    return '\n'.join(L)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('root', help='2F14F 폴더(층 폴더 2F..10F 안에 plan_<층>.json)')
    ap.add_argument('--out', default='/home/claude/ws/창고점검/out')
    ap.add_argument('--floors', default='2F,3F,4F,5F,6F,7F,8F,9F,10F')
    ap.add_argument('--base-rev', default='8dc4b47')
    ap.add_argument('--base-repo', default='/home/claude/factory-sim')
    ap.add_argument('--base-dir', default=None, help='넓이 기준을 git 대신 이 2F14F 폴더에서')
    ap.add_argument('--no-png', action='store_true')
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    all_ = [r for r in (check_floor(a.root, fl, a) for fl in a.floors.split(',')) if r]
    if not a.no_png:
        for r in all_: draw(r, a.out)
    open(os.path.join(a.out, '창고점검.md'), 'w').write(md(all_, a, a.root))
    js = [dict(층=r['층'], rows=r['rows'], backs=r['backs'], gone=r['gone']) for r in all_]
    json.dump(js, open(os.path.join(a.out, '창고점검.json'), 'w'), ensure_ascii=False, indent=1)
    nb = sum(not x['c1'] for r in all_ for x in r['rows']); bad = sum(not x['통과'] for r in all_ for x in r['rows'])
    nbk = sum(not b['통과'] for r in all_ for b in r['backs'])
    for r in all_:
        miss = [x['매장'] for x in r['rows'] if not x['c1']]
        print(f"{r['층']}: 매장 {len(r['rows'])} / 창고 없음 {len(miss)} {miss} / 문제 {sum(not x['통과'] for x in r['rows'])} / 좁은 뒷방 {sum(not b['통과'] for b in r['backs'])}")
    print(f'합계: 창고 없는 매장 {nb}, 문제 매장 {bad}, 좁은 뒷방 {nbk} → {a.out}')
    return 1 if (bad or nbk) else 0


if __name__ == '__main__':
    sys.exit(main())
