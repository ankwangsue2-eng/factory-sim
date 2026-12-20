# 17층 (나)안 도면 ↔ ChatGPT 판(aN, 먼저 a24) 층 자료 대조 검사 — Duet D18 (2026-12-20, D10 16층 검사기와 같은 틀)
# 근거: lab/gpt/in/17F/00_최종결정.md(광수 12/20 21:13 (나) 확정) · 도면/17F_v3_나_안.json(원본) · 진행자_결과.md
# 쓰는 법(저장소 맨 위에서):
#   python3 tools/a25_17F_검사.py                        # 기본 a24(옛 배치라 X가 많은 게 당연)
#   python3 tools/a25_17F_검사.py --판 a25 [--자료 <floor-17F.json 또는 layout.json>] [--json 결과.json]
#   python3 tools/a25_17F_검사.py --자료 lab/gpt/in/17F/도면/17F_v3_나_안.json   # 도면 자체 → X 0이어야 함
# 보는 것(도면 = 기준, 판 자료 = 대상). 도면은 바뀐 곳(양 끝·라운지·복도·EV 홀)만 그려져 있어 그 물건·벽·문·통로만 봄.
#   ① 문 9곳 — 같은 자리(가운데 0.3 m 안)·같은 폭(±0.1 m)·같은 방향(문 선이 같은 벽 방향, 10° 안)
#   ② 벽 — 도면 벽·안 유리·칸막이 줄이 대상 벽으로 90% 넘게 덮이나
#   ③ 통로 24곳(복도 1.2 m·EV 앞 1.5 m·문 앞 0.9 m·천장 TV 밑 비움 …) — 대상 가구·벽이 통로 칸을 막지 않나, 칸 폭이 최소 폭 이상인가
#   ④ 가구 자리 — 도면 물건마다 같은 무리(의자·탁자·카운터·설비·화분·TV·러그)의 대상 물건이 0.3 m 안에 있나
#   ⑤ 가구 개수 — 방마다·무리마다 도면 개수 = 대상 개수(대상 물건은 가장 가까운 도면 물건의 방으로 침, 1 m 넘게 떨어지면 도면 밖)
#   ⑥ 천장 TV — 라운지 65형 3대 + 방 B 55형 1대 자리(0.3 m 안)
#   ⑦ 프라이빗 룸 칸막이 — 접이 방음 칸막이 선이 대상에서 90% 넘게 덮이고, 대상이 '접이(fold·partition·칸막이)'로 적었나
#   ⑧ 스프링클러·감지기 — 방 A·방 B·전실 3곳씩 자리(0.3 m 안)
#   ⑨ 문 앞 비움 — 문 양쪽 0.9 m 깊이에 대상 가구 없음(창고·팬트리 문 막힘 — 광수 12/20 21:13 질문)
#   ⑩ 자리 수 — 방마다 도면 '자리'(라운지 45·바 14·방 A 6·방 B 4 …)
#   ⑪ 도면에 없는 물건 — 도면 그린 곳 안에 있는데 도면 물건과 하나도 안 맞는 대상 물건
# 끝 코드: X가 하나라도 있으면 1. 대상 자료에서 못 읽은 항목은 '확인 못 함'(X로 안 셈).
import json, sys, os, glob, math, argparse, re
from shapely.geometry import box, Point, Polygon, LineString
from shapely.ops import unary_union
from shapely.affinity import rotate

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
# 원본 도면 = 도면/17F_v*_나_안.json 중 가장 새 판(v3 → v3b → v4 …), --기준 으로 바꿀 수 있음
REF = sorted(glob.glob(os.path.join(ROOT, 'lab/gpt/in/17F/도면/17F_v*_나_안.json')), key=lambda f: (len(os.path.basename(f)), os.path.basename(f)))[-1]
OX, OZ = 260.0, 18.0  # 세계 좌표(x, z) → 평면(x-260, 18-z)

ap = argparse.ArgumentParser()
ap.add_argument('--판', default='a24')
ap.add_argument('--자료', default=None)
ap.add_argument('--json', default=None)
ap.add_argument('--기준', default=None)
A = ap.parse_args()
if A.기준: REF = A.기준
D = json.load(open(REF, encoding='utf-8'))

# 무리 — 이름(kind·label)에 이 말이 들어가면 그 무리. 순서대로 먼저 맞는 것.
GROUPS = [
    ('tv', ('tv', 'television', '티비', 'tv ')),
    ('rug', ('rug', '러그', 'carpet')),
    ('fire', ('sprinkler', 'detector', 'smoke', '스프링클러', '감지기')),
    ('wall', ('fold', 'partition', '칸막이', 'wall', 'glass')),
    ('counter', ('counter', 'ledge', 'desk', 'bar', 'info', '카운터', '데스크', '안내')),
    ('table', ('table', 'side', 'high', '탁자', '테이블')),
    ('seat', ('arm', 'chair', 'stool', 'sofa', 'bench', 'seat', 'suite', 'staffchair', '의자', '소파', '벤치', '스툴')),
    ('plant', ('plant', 'planter', '화분')),
    ('equip', ('equip', 'shelf', 'cart', 'panel', 'bin', 'console', 'sink', 'cold', 'prep', 'rack', 'fridge', 'cellar', 'trolley',
               '냉장', '선반', '작업대', '셀러', '트롤리', '수거', '백바', '장식벽')),
]
NICHE = {4: 'planter', 5: 'bench'}


SAFE_KINDS = ('exitsign', 'guide', 'fire')  # v3c부터 도면 objs에 들어온 소방 표시·매립 설비

def fire_rows(J):
    """소방 자리 → [(sp|det, 방, (x,y))]. v3·v3b 꼴 [{room, sp, det}] 과 v3c부터 꼴 {S:[{room,p}], D:[{room,p}]} 둘 다 (D32)"""
    F = J.get('소방', J.get('fire', []))
    out = []
    if isinstance(F, dict):
        for k, key in (('S', 'sp'), ('D', 'det')):
            for f in F.get(k, []) if isinstance(F.get(k), list) else []:
                if isinstance(f, dict) and 'p' in f: out.append((key, f.get('room', ''), tuple(f['p'])))
    else:
        for f in F:
            for key in ('sp', 'det'):
                if isinstance(f, dict) and key in f: out.append((key, f.get('room', ''), tuple(f[key])))
    return out

def group_of(kind, label=''):
    # 종류(kind)로 먼저 정하고, 종류로 못 정할 때만 이름(label)을 봄 — '카운터 바 의자'(stool)가 카운터로 가지 않게
    for s in (str(kind).lower(), str(label).lower()):
        for g, keys in GROUPS:
            if any(k in s for k in keys): return g
    return 'equip'


def geo(o):
    if o.get('shape') == 'poly' or 'pts' in o: return Polygon(o['pts']).buffer(0)
    if o.get('shape') == 'circ' or ('c' in o and 'r' in o): return Point(*o['c']).buffer(o['r'], 32)
    return box(*o['box'])


def to_plan(p):
    x, y = p[0], p[1]
    return (x - OX, OZ - y) if x > 150 else (x, y)


def wseg(cx, cz, a, L):
    dx, dz = math.cos(a) * L / 2, math.sin(a) * L / 2
    return [(cx - dx - OX, OZ - (cz - dz)), (cx + dx - OX, OZ - (cz + dz))]


def rbox(x, y, ang, w, d):
    return rotate(box(x - w / 2, y - d / 2, x + w / 2, y + d / 2), -ang, origin=(x, y), use_radians=True)


# ---------- 대상 자료 읽기 ----------
def read_target():
    """→ dict(walls=[(LineString, kind)], doors=[(LineString, w, label)], furn=[dict(g, kind, label, grp, seats)], tv=[Point], sp=[Point], det=[Point], src, notes)"""
    notes = []
    path = A.자료
    if not path:
        cand = [c for c in sorted(glob.glob(os.path.join(ROOT, 'lab/gpt', A.판, '**/layout.json'), recursive=True)) if '17F' in c]
        path = cand[0] if cand else os.path.join(ROOT, 'lab/gpt', A.판, 'src/layout20/floor-17F.json')
    if not os.path.exists(path): sys.exit(f'대상 자료가 없음: {path} (--자료 로 경로를 주세요)')
    J = json.load(open(path, encoding='utf-8'))
    T = dict(walls=[], doors=[], furn=[], tv=[], sp=[], det=[], safe=[], src=os.path.relpath(os.path.abspath(path), ROOT), notes=notes)

    def add(g, kind, label, seats=0):
        if g is None or g.is_empty: return
        grp = group_of(kind, label)
        if grp == 'fire':
            (T['det'] if re.search('detector|smoke|감지', f'{kind}{label}', re.I) else T['sp']).append(g.centroid); return
        if grp == 'tv': T['tv'].append(g.centroid)
        T['furn'].append(dict(g=g, kind=str(kind), label=str(label), grp=grp, seats=seats or 0))

    if 'edges' in J and 'doors' in J and 'plate' in J:  # a24 꼴(floor-NF.json)
        for e in J['edges']: T['walls'].append((LineString(wseg(e[0], e[1], e[2], e[3])), 'wall'))
        for d in J['doors']: T['doors'].append((LineString(wseg(d[0], d[1], d[2], d[3])), d[3], f'{d[4]}·{d[5]}'))
        for z in J.get('zones', []):  # 가게 경계(유리 칸막이 등)가 edges에 없을 때가 있어 구역 테두리도 벽 후보로
            for ring in z[2]: T['walls'].append((LineString([to_plan(p) for p in ring] + [to_plan(ring[0])]), 'zone'))
        for u in J.get('units20', []):
            _, kind, x, y, ang, w, dp = u[:7]
            add(rbox(x, y, ang, w, dp), kind, u[0], u[7] if len(u) > 7 else 0)
        for s in J.get('support20', []):
            kind, x, y, ang, w, dp = s[:6]
            add(rbox(x, y, ang, w, dp), kind, 'support20')
        for n in J.get('niches20', []):
            kind, x, y, ang, w, dp = n[:6]
            add(rbox(x, y, ang, w, dp), NICHE.get(kind, f'niche{kind}'), 'niches20', 2 if kind == 5 else 0)
        for l in J.get('lounge24', []):
            add(box(*l[1:5]), l[0], 'lounge24')
        notes.append('a24 꼴 자료: 벽 = edges(+구역 테두리), 문 = doors, 가구 = units20·support20·niches20·lounge24 — 라운지 소파·바 의자 같은 그림 코드 안 가구(decor13 등)는 자료에 없어 못 봄')
        notes.append('a24 꼴엔 천장 TV·스프링클러·감지기·문 열림 방향 칸이 없음 → ⑥⑧은 X로 셈(새 판에 꼭 넣어야 할 것)')
        return T
    # a25 꼴 / 도면 꼴(walls[a,b,kind] · objs[] · 천장TV · 소방) — 필드 이름이 조금 달라도 읽게
    def seg_of(w):
        if 'a' in w and 'b' in w: return [to_plan(w['a']), to_plan(w['b'])]
        if 'x0' in w: return [to_plan((w['x0'], w['y0'])), to_plan((w['x1'], w['y1']))]
        if 'x' in w and ('len' in w or 'w' in w):
            L = w.get('len', w.get('w')); a = w.get('ang', w.get('angle', 0)); x, y = w['x'], w.get('y', w.get('z'))
            return [(x - math.cos(a) * L / 2, y - math.sin(a) * L / 2), (x + math.cos(a) * L / 2, y + math.sin(a) * L / 2)]
        return None
    for w in J.get('walls', []):
        s = seg_of(w)
        if not s: continue
        k = str(w.get('kind', 'wall'))
        if k == 'door': T['doors'].append((LineString(s), LineString(s).length, w.get('label', w.get('id', ''))))
        else: T['walls'].append((LineString(s), k if k != 'wall' else ('fold' if re.search('fold|partition|칸막이', str(w.get('label', '')), re.I) else k)))
    for d in J.get('doors', []):
        s = seg_of(d)
        if s: T['doors'].append((LineString(s), LineString(s).length, d.get('label', d.get('id', ''))))
    fpath = os.path.join(os.path.dirname(path), 'furniture.json')
    FJ = json.load(open(fpath, encoding='utf-8')) if os.path.exists(fpath) and fpath != path else J
    items = FJ.get('items', FJ.get('furniture', FJ.get('objs', []))) if isinstance(FJ, dict) else FJ
    for o in items:
        kind = str(o.get('kind', o.get('type', '')))
        if kind in SAFE_KINDS:  # 유도등·벽 매립 소화기/소화전 — 길을 안 막음, ⑧ 소방에서 자리만 봄 (D32, v3c부터)
            try: T['safe'].append((kind, geo(o).centroid if ('box' in o or 'pts' in o or ('c' in o and 'r' in o)) else Point(o['x'], o.get('y', o.get('z')))))
            except Exception: pass
            continue
        if kind in ('zone', 'sign', 'tablet'): continue  # 바닥 구역 표시·간판·탁자 위 단말은 물건으로 안 셈
        try:
            if 'box' in o or 'pts' in o or ('c' in o and 'r' in o): g = geo(o)
            elif 'x' in o and 'w' in o:
                g = rbox(o['x'], o.get('y', o.get('z')), o.get('ang', o.get('angle', 0)), o['w'], o.get('d', o.get('depth', o['w'])))
            else: continue
        except Exception:
            continue
        seats = o.get('seat', o.get('seats', 0))
        add(g, kind, o.get('label', o.get('id', '')), len(seats) if isinstance(seats, list) else (seats or 0))
    for t in J.get('천장TV', J.get('ceiling_tv', [])):
        T['tv'].append(Point(*t['c']) if 'c' in t else box(*t['box']).centroid)
    for key, _, p in fire_rows(J): T[key].append(Point(*p))
    if not T['walls']: notes.append('벽을 못 읽음')
    if not T['furn']: notes.append('가구를 못 읽음(furniture.json 없음?)')
    return T


T = read_target()
X, OK, NA = [], [], []
def bad(cat, *msg): X.append((cat, ' '.join(str(m) for m in msg)))
def good(cat, msg): OK.append((cat, msg))
def na(cat, msg): NA.append((cat, msg))

WALLS = [w for w in T['walls']]
W_T = unary_union([w[0] for w in WALLS]) if WALLS else None
DOOR_T = T['doors']
FURN = [f for f in T['furn'] if f['grp'] != 'wall']
REF_OBJS = [o for o in D['objs'] if o['kind'] != 'zone' and o['kind'] not in SAFE_KINDS]
REF_SAFE = [o for o in D['objs'] if o['kind'] in SAFE_KINDS]
for o in REF_OBJS: o['_g'] = geo(o); o['_grp'] = group_of(o['kind'], o['label'])


def ang(L):
    (x0, y0), (x1, y1) = L.coords[0], L.coords[-1]
    return math.atan2(y1 - y0, x1 - x0) % math.pi


# ① 문
REF_DOORS = [w for w in D['walls'] if w['kind'] == 'door']
hit = 0
for w in REF_DOORS:
    L = LineString([w['a'], w['b']]); c = L.interpolate(.5, normalized=True)
    best = None
    for s, wd, lab in DOOR_T:
        dd = s.interpolate(.5, normalized=True).distance(c)
        if best is None or dd < best[0]: best = (dd, wd, lab, s)
    if not best or best[0] > .3: bad('① 문', f"{w['label']} (가운데 {c.x:.2f},{c.y:.2f})", f'→ 가장 가까운 대상 문 {best[0]:.2f} m 떨어짐' if best else '→ 대상 문 없음'); continue
    da = abs(ang(L) - ang(best[3])); da = min(da, math.pi - da)
    if abs(best[1] - L.length) > .1: bad('① 문', f"{w['label']}: 폭 {best[1]:.2f} m (도면 {L.length:.2f})"); continue
    if da > math.radians(10): bad('① 문', f"{w['label']}: 방향이 다름(문 선이 {math.degrees(da):.0f}° 돌아감 — 다른 벽에 붙음)"); continue
    hit += 1
good('① 문', f'도면 문 {len(REF_DOORS)}곳 중 {hit}곳 자리·폭·방향 맞음')

# ② 벽
if W_T is None: na('② 벽', '대상 벽 자료 없음')
else:
    nw = 0
    for w in D['walls']:
        if w['kind'] not in ('wall', 'glass_int', 'fold'): continue
        L = LineString([w['a'], w['b']]); n = max(2, int(L.length / .1)); cov = 0
        for i in range(n + 1):
            if L.interpolate(i / n, normalized=True).distance(W_T) <= .15: cov += 1
        r = cov / (n + 1); nw += 1
        if r < .9: bad('② 벽', f"{w['side']} {w['label']} {tuple(round(v, 2) for v in w['a'])}→{tuple(round(v, 2) for v in w['b'])} 덮임 {r * 100:.0f}%")
    good('② 벽', f'도면 벽·안 유리·칸막이 줄 {nw}개 대조')

# ③ 통로
n_block = 0
REAL_W = [w[0] for w in WALLS if w[1] != 'zone']
for a in D['aisles']:
    if '의자 빼면' in a['name']: continue  # v3c 룸 A 휠체어 자리 = 평소엔 의자가 있는 칸(일부러)
    ab = box(*a['box']); w = min(a['box'][2] - a['box'][0], a['box'][3] - a['box'][1])
    if a['minw'] and w + 1e-6 < a['minw']: bad('③ 통로', f"{a['name']} 칸 폭 {w:.2f} m < 최소 {a['minw']} m (도면 자체)")
    hits = [f for f in FURN if f['grp'] != 'rug' and f['g'].intersection(ab).area > .01]
    inner = ab.buffer(-.03)
    wh = [l for l in REAL_W if l.intersection(inner).length > .15]  # 비스듬한 바깥벽이 칸 모서리를 살짝(0.15 m 미만) 스치는 건 막힘으로 안 침(v3b 바 팬트리 작업대 앞)
    if hits or wh:
        n_block += 1
        bad('③ 통로', f"{a['side']} {a['name']}(최소 {a['minw']} m) 막힘:",
            ', '.join(f"{f['kind']}({f['label']})" for f in hits[:4]) + (f' 외 {len(hits) - 4}' if len(hits) > 4 else '') + (f' · 벽 {len(wh)}줄' if wh else ''))
good('③ 통로', f"통로 {len(D['aisles'])}곳 중 막힘 {n_block}곳")

# ④ 가구 자리 · ⑪ 도면에 없는 물건
used = set(); miss = 0
for o in REF_OBJS:
    c = o['_g'].centroid
    cand = [(f['g'].centroid.distance(c), i) for i, f in enumerate(FURN) if f['grp'] == o['_grp'] and i not in used]
    cand = [t for t in cand if t[0] <= .3]
    if cand: used.add(min(cand)[1])
    else:
        miss += 1; bad('④ 가구 자리', f"{o['side']} {o['room']} · {o['label']} ({c.x:.2f},{c.y:.2f}) — 0.3 m 안에 같은 무리({o['_grp']}) 물건 없음")
good('④ 가구 자리', f'도면 물건 {len(REF_OBJS)}개 중 {len(REF_OBJS) - miss}개 자리 맞음')
DRAWN = unary_union([o['_g'].buffer(.6) for o in REF_OBJS] + [box(*a['box']) for a in D['aisles']])


def room_of(g):
    c = g.centroid; best = None
    for o in REF_OBJS:
        d = o['_g'].distance(c)
        if best is None or d < best[0]: best = (d, o['room'])
    return best[1] if best and best[0] <= 1.0 else None


extra = [f for i, f in enumerate(FURN) if i not in used and DRAWN.contains(f['g'].centroid) and f['grp'] != 'wall']
for f in extra[:40]:
    c = f['g'].centroid
    bad('⑪ 도면에 없는 물건', f"{room_of(f['g']) or '?'} · {f['kind']}({f['label']}) ({c.x:.2f},{c.y:.2f})")
if len(extra) > 40: bad('⑪ 도면에 없는 물건', f'… {len(extra) - 40}개 더')
good('⑪ 도면에 없는 물건', f'도면 그린 곳 안 대상 물건 {sum(1 for f in FURN if DRAWN.contains(f["g"].centroid))}개 중 안 맞는 것 {len(extra)}개')

# ⑤ 가구 개수(방·무리마다)
want, got = {}, {}
for o in REF_OBJS: want[(o['room'], o['_grp'])] = want.get((o['room'], o['_grp']), 0) + 1
for f in FURN:
    r = room_of(f['g'])
    if r: got[(r, f['grp'])] = got.get((r, f['grp']), 0) + 1
for k in sorted(set(want) | set(got)):
    if want.get(k, 0) != got.get(k, 0): bad('⑤ 가구 개수', f'{k[0]} · {k[1]}: 대상 {got.get(k, 0)}개 (도면 {want.get(k, 0)})')
good('⑤ 가구 개수', f'방·무리 {len(want)}칸 대조')

# ⑥ 천장 TV
for t in D['천장TV']:
    c = Point(*t['c'])
    if any(p.distance(c) <= .3 for p in T['tv']): good('⑥ 천장 TV', f"{t['label']} ({c.x:.2f},{c.y:.2f}) 있음")
    else: bad('⑥ 천장 TV', f"{t['label']} ({c.x:.2f},{c.y:.2f}) — 0.3 m 안에 TV 없음")

# ⑦ 프라이빗 룸 칸막이
for w in [w for w in D['walls'] if w['kind'] == 'fold']:
    L = LineString([w['a'], w['b']]); n = max(2, int(L.length / .1))
    folds = [l for l, k in WALLS if re.search('fold|partition|칸막이', k, re.I)]
    FW = unary_union(folds) if folds else None
    cov = sum(1 for i in range(n + 1) if W_T is not None and L.interpolate(i / n, normalized=True).distance(W_T) <= .15) / (n + 1)
    fcov = sum(1 for i in range(n + 1) if FW is not None and L.interpolate(i / n, normalized=True).distance(FW) <= .15) / (n + 1)
    if fcov >= .9: good('⑦ 칸막이', f"{w['label']}: 접이 칸막이로 덮임 {fcov * 100:.0f}%")
    elif cov >= .9: bad('⑦ 칸막이', f"{w['label']}: 선은 있지만 고정 벽으로 적힘(접이·열림 표시 없음)")
    else: bad('⑦ 칸막이', f"{w['label']}: 없음(덮임 {cov * 100:.0f}%)")

# ⑧ 스프링클러·감지기
for o in REF_SAFE:  # 유도등·매립 소화기/소화전(v3c부터)
    c = geo(o).centroid
    if any(kk == o['kind'] and q.distance(c) <= .3 for kk, q in T['safe']): good('⑧ 소방', f"{o['room']} {o['label']} 있음")
    else: bad('⑧ 소방', f"{o['room']} {o['label']} ({c.x:.2f},{c.y:.2f}) — 0.3 m 안에 같은 종류 없음")
for key, room, p in fire_rows(D):
    nm, pts = ('스프링클러', T['sp']) if key == 'sp' else ('감지기', T['det'])
    c = Point(*p)
    if any(q.distance(c) <= .3 for q in pts): good('⑧ 소방', f"{room} {nm} 있음")
    else: bad('⑧ 소방', f"{room} {nm} ({c.x:.2f},{c.y:.2f}) — 0.3 m 안에 없음")

# ⑨ 문 앞 비움(양쪽 0.9 m)
nd = 0
for w in REF_DOORS:
    L = LineString([w['a'], w['b']]); (x0, y0), (x1, y1) = L.coords[0], L.coords[-1]
    ux, uy = (x1 - x0) / L.length, (y1 - y0) / L.length; nx, ny = -uy, ux
    for s in (1, -1):
        dep = .9
        q = Polygon([(x0, y0), (x1, y1), (x1 + s * nx * dep, y1 + s * ny * dep), (x0 + s * nx * dep, y0 + s * ny * dep)])
        hits = [f for f in FURN if f['grp'] != 'rug' and f['g'].intersection(q).area > .01]
        if hits:
            nd += 1
            bad('⑨ 문 앞 비움', f"{w['label']} {'한쪽' if s > 0 else '다른 쪽'} 0.9 m 안:", ', '.join(f"{f['kind']}({f['label']})" for f in hits[:4]))
good('⑨ 문 앞 비움', f'문 {len(REF_DOORS)}곳 양쪽 중 막힘 {nd}곳')

# ⑩ 자리 수
seated = [f for f in FURN if f['seats']]
if seated:
    cnt = {}
    for f in seated:
        r = room_of(f['g'])
        if r: cnt[r] = cnt.get(r, 0) + f['seats']
    for r, n in D['자리'].items():
        (good if cnt.get(r, 0) == n else bad)('⑩ 자리 수', f'{r} {cnt.get(r, 0)}석(도면 {n})')
else: na('⑩ 자리 수', '대상 가구에 자리 수(seat·seats) 칸이 없어 못 셈')

print(f'== 17층 (나)안 도면({os.path.basename(REF)}) ↔ {A.판 if not A.자료 else '주어진 자료'} 대조 — 대상 자료 {T["src"]}')
for n in T['notes']: print('  ※', n)
order = ['① 문', '② 벽', '③ 통로', '④ 가구 자리', '⑤ 가구 개수', '⑥ 천장 TV', '⑦ 칸막이', '⑧ 소방', '⑨ 문 앞 비움', '⑩ 자리 수', '⑪ 도면에 없는 물건']
for c in order:
    xs = [m for cc, m in X if cc == c]
    if not xs and not any(cc == c for cc, _ in OK + NA): continue
    print(f'\n[{c}] ' + ('X ' + str(len(xs)) if xs else 'O'))
    for cc, m in OK:
        if cc == c and not (xs and c in ('⑥ 천장 TV', '⑧ 소방')): print('   ·', m)
    for m in xs[:25]: print('   X', m)
    if len(xs) > 25: print(f'   … X {len(xs) - 25}개 더(--json 에 전부)')
    for cc, m in NA:
        if cc == c: print('   ? 확인 못 함:', m)
print(f'\n합계: X {len(X)}건 · 확인 못 함 {len(NA)}건')
if A.json:
    json.dump(dict(판=A.판, 기준=os.path.relpath(REF, ROOT), 자료=T['src'], X=X, OK=OK, 확인못함=NA, notes=T['notes']), open(A.json, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
sys.exit(1 if X else 0)
