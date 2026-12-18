# 층 도면 그림 + 가운데(중정) 마당·테라스동 카페 겹쳐 그리기 (부계정 12/18, 원본 /home/claude/scripts/door_plan.py 복사)
# 실행: python3 lab/gpt/duet3/2F14F/도면그림.py <층> <출력.png> [전체|위|아래|가운데]
#   위 = 북쪽 반(y 33 위), 아래 = 남쪽 반, 가운데 = 중정 확대.  출력 경로는 절대 경로로.
# 중정 자료 = 같은 폴더 중정마당.json (a19 cinema/plan.js·yard12.js·cafe12.js·service.js에서 뽑은 평면).
#   그 층 높이에 있는 것 = 진하게(이름·㎡·문), 아래층에 있는 것(4층 마당·아래층 테라스) = 흐리게 '내려다보임'.
# plan json·재조립.py는 고치지 않음(읽기만).
import sys, json, glob, math, os
fl = sys.argv[1]; out = os.path.abspath(sys.argv[2]); view = sys.argv[3] if len(sys.argv) > 3 else '전체'
sys.argv = ['x']
H = os.path.dirname(os.path.abspath(__file__))
os.chdir(H)
import importlib.util
spec = importlib.util.spec_from_file_location('R', '재조립.py'); R = importlib.util.module_from_spec(spec); spec.loader.exec_module(R)
from shapely.geometry import Point, Polygon, MultiPolygon, LineString
from shapely.ops import unary_union
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
f = [x for x in glob.glob('/usr/share/fonts/**/NotoSansCJK*', recursive=True)][0]; fm.fontManager.addfont(f); plt.rcParams['font.family'] = fm.FontProperties(fname=f).get_name()
d = json.load(open(f'{fl}/plan_{fl}.json'))['plan']
FN = int(fl[:-1]) if fl[:-1].isdigit() else 0
BIG = 1.0 if view == '전체' else 1.6   # 잘라 볼 때 글씨 크게(폰)

# plan json 모양 = [[바깥 고리, 구멍 고리…], …] (재조립.py to_json rings). 구멍 고리를 따로 칠하면 뚫린 곳(9층 가운데 중정)이 메워져 보임
#   → 고리마다 따로 다각형으로 만들지 않고 구멍째로 읽고 그림(부계정 12/18 19:2x, 광수 '가운데 뚫려 있으면 그렇게 표시해야지').
def polys(p):   # 다각형 목록: 다각형 = [바깥 고리, 구멍 고리…]
    if isinstance(p[0][0], (int, float)): return [[p]]           # 고리 하나
    if isinstance(p[0][0][0], (int, float)): return [p]          # 다각형 하나
    return [q for x in p for q in polys(x)]
def P(p): return unary_union([Polygon(q[0], q[1:]).buffer(0) for q in polys(p)] or [Polygon()])
from matplotlib.path import Path as MPath
from matplotlib.patches import PathPatch
def fillp(ax, p, **kw):   # 구멍 고리는 비워서 칠함
    for q in polys(p):
        vs, cs = [], []
        for r in q:
            r = [tuple(c) for c in r]
            if r[0] != r[-1]: r = r + [r[0]]
            vs += r; cs += [MPath.MOVETO] + [MPath.LINETO] * (len(r) - 2) + [MPath.CLOSEPOLY]
        ax.add_patch(PathPatch(MPath(vs, cs), **kw))
U = unary_union([P(z['poly']) for z in d['zones']] + [P(s['poly']) for s in d['skeleton']] + [P(c) for c in d['corridor']])
fig, ax = plt.subplots(figsize=(22, 22))
for c in d['corridor']: fillp(ax, c, fc='#fde9a0', ec='none', lw=0)
KC = {'wc': '#9adfe0', 'ev': '#555', 'stair': '#bbb', 'vest': '#d9d2c0', 'shaft': '#333', 'hall': '#e8e0f5'}
ZC = {'service': '#b9e3b0', 'fnb': '#9fd0ff', 'staff': '#ffd59a', 'wc': '#9adfe0', 'core': '#bbb'}

# ───── 중정
Y = json.load(open('중정마당.json'))['items']
COURT_ON = fl in ('2F', '3F', '4F', '5F', '6F', '7F')
if COURT_ON:
    g = R.COURT0
    for p in (g.geoms if hasattr(g, 'geoms') else [g]):
        ax.fill(*zip(*p.exterior.coords), fc='#dfe9f3', ec='#5a8ac0', lw=1.5, hatch='//' if FN < 4 else None)
    if FN < 4:
        # 1~3층 높이: 옛 빛 골목 띠 = 위가 덮인 영화관 실내 피난 복도(서) (12/18 18:17)
        for it in json.load(open('중정마당.json'))['items']:
            if it['kind'] == 'corridor':
                ax.fill(*zip(*it['poly']), fc='#fde9a0', ec='#a07a00', lw=1.2, zorder=4)
                x, y = Polygon(it['poly']).centroid.coords[0]
                ax.text(x, y, it['name'] + ' — 위 덮임', fontsize=9 * BIG, rotation=90, ha='center', va='center', color='#6a4a00', zorder=9)
        cx, cy = g.representative_point().coords[0]
        ax.text(cx, cy, '영화관·중정\n(백화점 아님)', fontsize=14 * BIG, ha='center', color='#2a5a90', weight='bold')

YC = {'paving': '#e9e1d2', 'lawn': '#9fcf7a', 'path': '#c9a77e', 'ramp': '#c9a77e', 'landing': '#7fa7d8', 'tree': '#4f8a3a', 'planter': '#7fae55',
      'stage': '#b07a52', 'screen': '#333333', 'deck': '#a5825d', 'ev': '#555', 'void': '#ffffff', 'bridge': '#a88b5e', 'cafe': '#f3d9b0',
      'staff': '#ffd59a', 'core': '#bbb', 'stair': '#bbb', 'terrace': '#bcd99a', 'counter': '#8c6a43', 'door': '#c00'}
NOLAB = {'tree', 'door'}

def ylab(it):
    n = it['name']
    if it['kind'] == 'cafe': n = n.replace('테라스동 ', '').replace('(실내)', '')
    return n

if COURT_ON and FN >= 4:
    lv = lambda it: int(it['floor'][:-1]) if it['floor'][:-1].isdigit() else -1
    # 아래층 것(흐리게) 먼저, 같은 높이 것은 위에 진하게. 아래층 테라스 중 같은 층 실내에 덮이는 것은 위에서 덮임.
    lower = [it for it in Y if 0 < lv(it) < FN and it['kind'] not in ('door',) and not it['id'].startswith(('cb_', 'store_', 'core_', 'wcore_', 'cafe_'))]
    here = [it for it in Y if lv(it) == FN and not (FN == 4 and it['id'] in ('cb_W4', 'cb_E4'))]   # 4층 y54 다리 = br_W54·br_E54와 같은 자리
    for it in lower:
        if it['kind'] == 'bridge': continue
        for pg in (it.get('parts') or [it['poly']]):
            ax.fill(*zip(*pg), fc=YC.get(it['kind'], '#ccc'), ec='#9aa', lw=.4, alpha=.35, zorder=3)
    if FN == 4:   # 12/18 18:17 옛 빛 골목 자리 표시(이제 마당 바닥)
        ax.text(21.25, 46.5, '옛 빛 골목 → 덮음(마당 바닥)', fontsize=8 * BIG, rotation=90, ha='center', va='center', color='#6a4a00', zorder=9)
    if lower:
        tag = f'아래 4층 마당(+17 m, 영화관 지붕)\n— 내려다보임' if FN > 4 else ''
        ax.text(40, 24, tag, fontsize=16 * BIG, ha='center', va='center', color='#2a5a90', weight='bold', zorder=9,
                bbox=dict(fc='white', ec='#5a8ac0', alpha=.8))
        for it in lower:
            if it['kind'] in ('lawn', 'stage') and lv(it) == 4:
                x, y = Polygon(it['poly']).centroid.coords[0]
                ax.text(x, y - (3 if it['kind'] == 'lawn' else 0), it['name'].split('(')[0], fontsize=10 * BIG, ha='center', color='#555', zorder=8)
            if it['kind'] == 'terrace' and lv(it) < FN:
                x, y = Polygon(it['poly']).centroid.coords[0]
                if any(Polygon(q).contains(Point(x, y)) for h_ in here if h_['kind'] in ('cafe', 'terrace') for q in (h_.get('parts') or [h_['poly']])): continue
                ax.text(x, y, f"{lv(it)}층 테라스", fontsize=8 * BIG, ha='center', color='#557', zorder=8)
    for it in here:
        k = it['kind']
        if k == 'door':
            dr = it['door']; x0, y0 = dr['x'], dr['y']
            ax.plot([x0 - dr['w'] / 2, x0 + dr['w'] / 2], [y0, y0], color='red', lw=6, solid_capstyle='butt', zorder=12)
            continue
        if k == 'void':
            pg = it['poly']; ax.fill(*zip(*pg), fc='white', ec='#5a8ac0', lw=1, hatch='..', zorder=4)
            x, y = Polygon(pg).centroid.coords[0]
            ax.text(x, y, '빛 골목(뚫림)', fontsize=9 * BIG, rotation=90, ha='center', va='center', color='#2a5a90', zorder=9)
            continue
        if k == 'cafe' and it.get('parts'):   # 12/18 18:53 광수 '이런 칸 왜 나눠 둔 거야': 3D 바닥판 조각 이음선 = 벽 아님 → 한 덩어리로 그림
            gu = unary_union([Polygon(q).buffer(0) for q in it['parts']])
            for gp in (gu.geoms if hasattr(gu, 'geoms') else [gu]):
                ax.fill(*zip(*gp.exterior.coords), fc=YC['cafe'], ec='#333', lw=1.0, zorder=6)
        else:
          for pg in (it.get('parts') or [it['poly']]):
            ax.fill(*zip(*pg), fc=YC.get(k, '#ccc'), ec='#333', lw=1.0 if k != 'paving' else .6, zorder=5 if k == 'paving' else 6)
        for s in it.get('sub', []):
            ax.fill(*zip(*s['poly']), fc='#555' if s['n'] == 'EV' else '#999', ec='#222', lw=.6, zorder=7)
            x, y = Polygon(s['poly']).centroid.coords[0]
            ax.text(x, y, s['n'], fontsize=8 * BIG, ha='center', va='center', color='white', zorder=10)
        if k == 'bridge':
            dr = it['door']; x0 = dr['x']; a = dr['y'] - dr['w'] / 2; b = dr['y'] + dr['w'] / 2
            ax.plot([x0, x0], [a, b], color='red', lw=6, solid_capstyle='butt', zorder=12)
            x, y = Polygon(it['poly']).centroid.coords[0]
            # 12/18 18:17 빛 골목 덮음: 4층은 양쪽 다 '문'(마당 바닥이 백화점에 바로 붙음), 5~7층 cb_ 만 '다리'(아래가 4층 마당)
            ax.text(x, y, '다리' if (it['id'].startswith('cb_') and FN > 4) else '문', fontsize=9 * BIG, ha='center', va='center', zorder=10, weight='bold')
            continue
        if k in NOLAB or k == 'paving': continue
        g = MultiPolygon([Polygon(q) for q in (it.get('parts') or [it['poly']])]).buffer(0)
        a = g.area; x, y = (Polygon(it['poly']).representative_point().coords[0] if not it.get('parts') else (40, (Polygon(it['parts'][2]).bounds[1] + 58.5) / 2))
        t = ylab(it) + (f"\n{a:.0f}㎡" if a >= 8 else '')
        if k in ('staff', 'core', 'stair'): t = ylab(it).replace('테라스동 ', '').replace('(', '\n(')
        if k in ('ramp', 'landing', 'path', 'ev', 'screen'): t = ylab(it).split('(')[0] + (f"\n{a:.0f}㎡" if a >= 8 else '')
        if k == 'planter': t = '꽃 화단'
        if k == 'counter': t = '테이크아웃 창'
        if k == 'cafe':
            t = '「' + (ylab(it).split('「')[-1].split('」')[0] if '「' in ylab(it) else '카페') + f'」\n가운데 칸\n(카운터·좌석)\n{Polygon(it["parts"][2]).area:.0f}㎡\n(카페 전체 {a:.0f}㎡)' if it.get('parts') else ylab(it) + f"\n실내 약 {a:.0f}㎡"
            # 12/18 18:50 광수 '다 용도 적어줘': 카페 양쪽 칸·북쪽 통로에도 용도 글자
            cn = ylab(it).split('「')[-1].split('」')[0] if '「' in ylab(it) else '카페'
            pp = it.get('parts') or []
            if len(pp) >= 5:
                for q, tt in ((pp[0], f'「{cn}」\n좌석(서쪽 칸)'), (pp[3], f'「{cn}」\n좌석(동쪽 칸)')):
                    qx, qy = Polygon(q).representative_point().coords[0]
                    ax.text(qx, qy, tt + f"\n{Polygon(q).area:.0f}㎡", fontsize=8 * BIG, ha='center', va='center', weight='bold', zorder=11)
                qx, qy = Polygon(pp[4]).centroid.coords[0]
                ax.text(qx - 6, qy, '카페 안 북쪽 통로(폭 3.5 m, 세 칸 이음)', fontsize=8 * BIG, ha='center', va='center', weight='bold', zorder=11)
        if k == 'terrace': t = (f"{FN}층 테라스 정원" if FN > 4 else '앞 테라스(차양)') + f"\n{a:.0f}㎡"
        fs = (13 if k in ('lawn', 'stage') else 10 if k == 'cafe' else 6 if k in ('planter', 'counter') else 8.5) * BIG
        rot = 90 if k in ('staff', 'core', 'stair', 'ramp', 'path') and k != 'stage' and Polygon(it['poly']).bounds[3] - Polygon(it['poly']).bounds[1] > 2.2 * (Polygon(it['poly']).bounds[2] - Polygon(it['poly']).bounds[0]) else 0
        if k == 'core': x, y = 46.6, 50; rot = 90
        ax.text(x, y, t, fontsize=fs, ha='center', va='center', weight='bold', rotation=rot, zorder=11)
    if FN == 4:
        ax.text(40, 30, '4층 마당(+17 m)\n= 영화관 지붕', fontsize=12 * BIG, ha='center', color='#2a5a90', weight='bold', zorder=11)
        for px_, py_ in ((23.2, 30), (56.8, 30)):
            ax.text(px_, py_, '마당 바닥\n(돌 포장, 걷는 곳)', fontsize=7.5 * BIG, ha='center', va='center', color='#6a5a40', zorder=11)

for s in d['skeleton']:
    fillp(ax, s['poly'], fc=KC.get(s['kind'], '#888'), ec='#444', lw=.6)
for z in d['zones']:
    col = '#111' if z['kind'] == 'wall' else ZC.get(z['kind'], '#f3d9e3')
    if '넓힘' in z['name']: col = '#9adfe0' if '화장실' in z['name'] else '#bbb'
    fillp(ax, z['poly'], fc=col, ec=col if '넓힘' in z['name'] else '#444', lw=.6)
def cen(p):
    g = P(p).representative_point(); return g.x, g.y
NM = {'ev': lambda n: '손님\nEV' if '고객' in n else ('화물 EV' if '화물' in n else '비상\nEV'), 'stair': lambda n: '계단', 'vest': lambda n: '부속실' if n == '부속실' else '비상\n승강장',
      'wc': lambda n: '여자\n화장실' if '여자' in n else '남자\n화장실', 'shaft': lambda n: '배관\n샤프트', 'hall': lambda n: 'EV\n홀'}
for s in d['skeleton']:
    x, y = cen(s['poly']); ax.text(x, y, NM.get(s['kind'], lambda n: n[:4])(s['name']), fontsize=9 * BIG, ha='center', va='center', color='white' if s['kind'] in ('ev', 'shaft') else 'black', zorder=11)
for z in d['zones']:
    if z['kind'] == 'wall' or z['area'] < 1.5: continue   # 12/18 19:0x 광수 '다 용도 적어줘': 작은 칸(1.5㎡↑)도 글자
    t = z['name'].replace(' · ', '\n').replace('(', '\n(')[:24] + f"\n{z['area']:.0f}㎡"
    x, y = cen(z['poly']); ax.text(x, y, t, fontsize=(6 if z['area'] < 4 else 9 if z['area'] < 120 else 12) * BIG, ha='center', va='center', weight='bold', zorder=11)
if FN >= 8:   # 바닥판에 둘러싸인 뚫린 곳(9층 가운데) = 난간 선(파란 테두리) + 연한 하늘색, 그 둘레를 지나는 다리엔 이름·폭
    for q in polys(d['corridor']):
        for h in q[1:]:
            hp = Polygon(h)
            if hp.area > 300 and not U.buffer(-0.05).intersects(hp.buffer(-0.5)):
                ax.add_patch(PathPatch(MPath([tuple(c) for c in h] + [tuple(h[0])], [MPath.MOVETO] + [MPath.LINETO] * (len(h) - 1) + [MPath.CLOSEPOLY]), fc='#eef4fb', ec='#5a8ac0', lw=2.0, ls='--', zorder=2))
    for b in (R.J(fl).get('bridges') or []):
        bp = Polygon(b).buffer(0); x0, y0, x1, y1 = bp.bounds; xs = x0 + (x1 - x0) * 0.3
        sec = bp.intersection(LineString([(xs, y0 - 1), (xs, y1 + 1)])); w = sec.length
        if not U.buffer(0.05).contains(bp.representative_point()): continue
        nm = '중정 다리' if bp.centroid.y < 40 else '아치 다리(북쪽)'
        ax.text((x0 + x1) / 2, (y0 + y1) / 2 - (0.6 if bp.centroid.y < 40 else 0), f'{nm} — 폭 {w:.1f} m', fontsize=10 * BIG, ha='center', va='center', color='#6a4a00', weight='bold', zorder=11)
if FN >= 8 and not U.buffer(0.1).contains(Point(40, 40)) and view in ('전체', '가운데'):
    ax.text(40, 40, '가운데 = 하늘로 뚫린 곳\n(아래로 7층 카페 지붕·4층 마당이 보임)', fontsize=14 * BIG, ha='center', va='center', color='#2a5a90', weight='bold', zorder=11)
def door(x, y, w, vert):
    if vert: ax.plot([x, x], [y - w / 2, y + w / 2], color='red', lw=5, solid_capstyle='butt', zorder=12)
    else: ax.plot([x - w / 2, x + w / 2], [y, y], color='red', lw=5, solid_capstyle='butt', zorder=12)
for dd in d.get('skeleton_doors', R.SKDOORS0):
    if U.buffer(0.3).contains(Point(dd['x'], dd['y'])): door(dd['x'], dd['y'], dd['w'], abs(abs(dd['a']) - math.pi / 2) < 0.1)
for z in d['zones']:
    dr = z.get('door')
    if dr: door(dr['x'], dr['y'], dr['w'], abs(dr['dy']) > abs(dr['dx']))
ax.plot([], [], color='red', lw=5, label='문'); ax.legend(loc='lower left', fontsize=12 * BIG)
ax.set_aspect('equal'); ax.axis('off')
for t_ in ax.texts: t_.set_clip_on(True)
VW = {'위': (0, 80, 33, 80), '아래': (0, 80, -13, 35), '가운데': (14, 66, 1, 66)}
if view in VW:
    x0, x1, y0, y1 = VW[view]; ax.set_xlim(x0, x1); ax.set_ylim(y0, y1)
T = {'전체': '', '위': ' — 북쪽 반', '아래': ' — 남쪽 반', '가운데': ' — 가운데(중정) 확대'}[view]
ax.set_title(f'새 {fl}{T} — 빨간 막대 = 문 (북쪽 위)', fontsize=18 * BIG, loc='left')
plt.savefig(out, dpi=110 if view == '전체' else 90, bbox_inches='tight'); print('ok', out)
