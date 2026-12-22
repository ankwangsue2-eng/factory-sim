# 14층 v4 그림 — 광수용(폰) 4장: 층 전체 · 배식대 전·후(옆모습 포함) · 중정 의자·모서리 전·후 · 안 서는 엘리베이터 전·후 → /home/claude/review/14F_v4/
#   + ChatGPT용 확대 2장(식당주방 · 중정모서리). plan()은 v3 그림.py에서 이어받음(곡선 가구·기둥·열린 배식구 그리기 추가)
import json, shutil, os, textwrap
from shapely.geometry import Polygon
from shapely.ops import unary_union
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP, Rectangle, Circle, Arc
matplotlib.rcParams['font.family'] = 'Noto Sans CJK KR'
DIR = '/home/claude/factory-sim/lab/gpt/in/14F/도면/'
REV = '/home/claude/review/14F_v4/'
D = json.load(open(DIR + '14F_v4_안.json')); C = json.load(open(DIR + '14F_v4_검사결과.json'))
V3 = json.load(open(DIR + '_보관/14F_v3_안.json'))      # 전(v3)
A26 = json.load(open('/home/claude/factory-sim/lab/gpt/a26/src/layout20/floor-14F.json'))
def pg(p): return Polygon(p) if isinstance(p[0][0], (int, float)) else unary_union([Polygon(q) for q in p])
BLUE, STONE, RED, NUM = '#1565C0', '#6E6E6E', '#D32F2F', '#C2185B'
FILL = dict(dining='#FCE8D2', kitchen='#E6E1D6', rest='#DDE3EE', lounge='#DDEBDD', locker_w='#F4DDE6', locker_m='#DCE6F0', wc='#9FD3D8', evhall='#F6D7A7', corridor='#FBF3D5')
NAME = {'직원 식당': '직원 식당 {a}㎡\n86석 + 휠체어 2', '주방': '주방 {a}㎡\n(전기 전용)',
        '휴게실 2(서) 여성 수면·수유': '휴게실 2(서)\n여성 수면', '휴게실 2(동) 남성 수면': '휴게실 2(동)\n남성 수면',
        '휴게실 1(서) 커피': '휴게실 1(서)\n커피', '휴게실 1(동) 안마': '휴게실 1(동)\n안마',
        '여직원 탈의실': '여직원\n탈의실 {a}㎡', '남직원 탈의실': '남직원\n탈의실 {a}㎡',
        '장애인·가족 화장실 1(서)': '장애인\n화장실 1', '장애인·가족 화장실 2(동)': '장애인\n화장실 2', '직원 EV 홀(서)': '직원\nEV 홀', '직원 EV 홀(동)': '직원\nEV 홀',
        '직원 복도': '직원 복도 (U자)'}
LPOS = {'직원 식당': (34.5, 73.05), '주방': (47.3, 68.0), '휴게실 2(서) 여성 수면·수유': (7.0, 72.7), '휴게실 2(동) 남성 수면': (72.45, 67.2), '휴게실 1(서) 커피': (11.8, 61.5),
        '휴게실 1(동) 안마': (68.2, 61.4), '여직원 탈의실': (11.15, 55.9), '남직원 탈의실': (68.95, 57.6), '장애인·가족 화장실 1(서)': (15.33, 56.26), '장애인·가족 화장실 2(동)': (64.68, 56.02),
        '직원 EV 홀(서)': (6.6, 61.0), '직원 EV 홀(동)': (73.4, 61.0), '직원 복도': (40.0, 64.05)}
CORE = {'계단 A': '계단 A\n(피난, 17층까지)', '계단 B': '계단 B\n(피난, 17층까지)', '계단 W2': '계단 W2\n14층이 꼭대기\n↓ 아래로만', '계단 E2': '계단 E2\n14층이 꼭대기\n↓ 아래로만',
        '부속실 A': '부속실', '부속실 B': '부속실', '부속실 W2': '부속실', '부속실 E2': '부속실', '비상 승강장 A': '비상\n승강장', '비상 승강장 B': '비상\n승강장',
        '비상용 EV(서)': '비상용\nEV', '비상용 EV(동)': '비상용\nEV', '고객 EV 1(서)': 'EV 1', '고객 EV 2(서)': 'EV 2', '고객 EV 1(동)': 'EV 1', '고객 EV 2(동)': 'EV 2',
        '여자 화장실(서)': '여자\n화장실', '남자 화장실(서)': '남자\n화장실', '여자 화장실(동)': '여자\n화장실', '남자 화장실(동)': '남자\n화장실',
        '화물 EV W2': '화물 EV\n(16층까지)', '화물 EV E2': '화물 EV\n(16층까지)', '설비·배관 샤프트(서)': '샤프트', '설비·배관 샤프트(동)': '샤프트\n(주방 덕트)',
        '서쪽 EV 홀': '서쪽\nEV 홀', '동쪽 EV 홀': '동쪽\nEV 홀', '직원 EV W3': '직원 EV W3\n(1~15층)', '직원 EV E3': '직원 EV E3\n(1~15층)'}
ROOF = [Polygon([(4.0, 45.3), (20.0, 45.3), (20.0, 47.55), (4.0, 47.55)]), Polygon([(60.0, 45.3), (76.0, 45.3), (76.0, 47.55), (60.0, 47.55)])]
CORE4 = {'서쪽 EV 홀': '쉼 홀\n(서)', '동쪽 EV 홀': '쉼 홀\n(동)', '고객 EV 1(서)': 'EV 1\n(안 섬)', '고객 EV 2(서)': 'EV 2\n(안 섬)', '고객 EV 1(동)': 'EV 1\n(안 섬)', '고객 EV 2(동)': 'EV 2\n(안 섬)'}
def fillg(ax, g, fc, ec='#333', lw=0.8, z=1, **kw):
    for q in ([g] if g.geom_type == 'Polygon' else g.geoms):
        ax.add_patch(MP(list(q.exterior.coords), closed=True, fc=fc, ec=ec, lw=lw, zorder=z, **kw))
def T(ax, x, y, s, fs, c='#0D2A4A', w='bold', bg=True, z=30):
    ax.text(x, y, s, fontsize=fs, ha='center', va='center', color=c, weight=w, zorder=z, clip_on=True, linespacing=1.05,
            bbox=dict(fc='white', ec='none', alpha=0.8, pad=0.25) if bg else None)
def inside(xr, yr, x, y): return (not xr) or (xr[0] <= x <= xr[1] and yr[0] <= y <= yr[1])
SHORT = {'전기 취반기 3단': '취반기', '회전 국솥 150 L': '국솥', '틸팅 팬 80 L': '틸팅 팬', '인덕션 레인지 2구': '인덕션', '깨끗한 그릇대': '그릇대', '식기세척기': '세척기',
         '콤비 오븐 10단': '오븐', '냉장고 45박스': '냉장', '냉동고 45박스': '냉동', '식기 소독고': '소독고', '롤러 컨베이어·잔반통': '컨베이어', '애벌 세척 싱크': '애벌', '개수대': '개수대',
         '조리원 손 씻는 곳': '손', '퇴식 받는 선반': '퇴식 선반', '배식 보온대': '배식 보온대', '전처리 싱크 2조': '전처리', '작업대 섬': '작업대 섬', '자율 배식대 6.0 m': '자율 배식대 6.0 m',
         '식판·수저·물컵 대': '식판', '탕비': '탕비', '담요장': '담요', '수유 부스 160×160': '수유 부스', '전동 리클라이너': '리클라이너', '안마의자': '안마의자(눕힘)', '탈의 부스 2칸': '탈의 부스 2', '탈의 부스 1칸': '탈의 부스', '유니폼 반납함': '반납함', '분리수거함 3칸': '분리수거', '손님 퇴식대 2.0 m': '손님 퇴식대', '배식 보온대': '배식 보온대', '세면대 2석': '세면대 2', '화장대 6석': '화장대 6', '세면 거울 4석': '세면 거울 4'}

def curved(ax, o, sw):
    from shapely.geometry import LineString
    k = o['kind']; P_ = Polygon(o['poly'])
    ax.add_patch(MP(o['poly'], closed=True, fc=o['col'], ec='#5A4630', lw=0.9 * sw, zorder=4.5 if k != 'table_b' else 6))
    if k == 'bench': fillg(ax, P_.buffer(-0.07), '#6E7A86', ec='none', z=4.6, alpha=0.8)
    if k == 'planter':
        ln = LineString(o['curve']); n = max(3, round(ln.length / 0.32))
        for i in range(n):
            p = ln.interpolate((i + 0.5) / n, normalized=True); ax.add_patch(Circle((p.x, p.y), 0.17, fc='#4F7A3A', ec='#20401A', lw=0.5, zorder=4.7))
    if k == 'ring':
        ax.add_patch(Circle(o['c'], 0.34, fc='#8A6A45', ec='#5A4630', lw=0.8 * sw, zorder=4.6)); ax.add_patch(Circle(o['c'], 0.30, fc='#4F7A3A', ec='#20401A', lw=0.6, zorder=4.7))

def plan(ax, fs=10, sw=1.0, numfs=13, xr=None, yr=None, flab=False, DD=None, notes=False, fire=False, names=True, nums=None, corefs=0.68, flow=True):
    DD = DD or D; new4 = bool(DD.get('배식구'))
    for g in ROOF: fillg(ax, g, '#E4E0D6', ec='#9A968C', lw=1, hatch='///', z=0)
    fillg(ax, Polygon(DD['판']), '#8A8A8A', ec='none', z=0.4)       # 판(벽 메움 = 회색)
    for n, c in DD['코어'].items():
        g = pg(c['poly']); fillg(ax, g, '#F3E3C3' if c['kind'] == 'hall' else ('#9FD3D8' if c['kind'] == 'wc' else ('#C9C9C9' if c['kind'] == 'stair' else '#B4B4B4')), z=1)
    for n, r in DD['칸'].items(): fillg(ax, pg(r['poly']), FILL.get(r['kind'], '#EEE'), z=1.2)
    for n, p in (DD.get('배관칸') or {}).items():      # v3 E3: 배관 점검칸
        g = pg(p['poly']); fillg(ax, g, '#9A9A9A', ec='#444', lw=0.8, z=3, hatch='xx')
        q = g.representative_point()
        if inside(xr, yr, q.x, q.y): T(ax, (g.bounds[0] + g.bounds[2]) / 2 + (0.35 if g.bounds[0] < 40 else -0.35), g.bounds[1] + 0.62, '배관', fs * 0.42, c='#222', w='normal')
    bs = (DD.get('배식') or {}) if flow else {}
    if bs:      # 동선: 파랑 = 들어와 줄 서는 길, 갈색 = 퇴식하고 나가는 길
        new_ = bool(bs.get('대기줄'))
        pin = [(40.45, 65.8)] + ([(40.45, 67.55), (42.4, 67.55), (42.4, 69.6)] if new_ else [(40.45, 66.6), (42.4, 68.1), (42.4, 69.6)])
        outs = [[(39.45, 70.1), (39.45, 67.1), (38.2, 66.55)], [(36.3, 67.1), (37.3, 66.55)], [(38.75, 66.5), (39.5, 66.5), (39.5, 65.8)]] if new_ else [[(39.45, 70.1), (39.45, 66.75), (43.5, 66.75)], [(34.8, 67.1), (39.45, 66.6), (43.5, 66.6)]]
        if inside(xr, yr, 40, 67):
            for pth, c_ in [(pin, '#0D47A1')] + [(o_, '#8A4B00') for o_ in outs]:
                ax.annotate('', xy=pth[-1], xytext=pth[-2], arrowprops=dict(arrowstyle='-|>', color=c_, lw=2.4 * sw, mutation_scale=14 * sw), zorder=20)
                ax.plot(*zip(*pth[:-1]), color=c_, lw=2.4 * sw, zorder=20, solid_capstyle='round')
    for cx_, cy_ in ((31.9, 64.3), (49.9, 64.3)):      # 게임 기둥 + 둥근 의자(a26) — v3 도면엔 안 그렸던 것
        ax.add_patch(Circle((cx_, cy_), 0.635, fc='#C9A877', ec='#5A4630', lw=0.9 * sw, zorder=5)); ax.add_patch(Circle((cx_, cy_), 0.32, fc='#F0EEE8', ec='#5A4630', lw=0.9 * sw, zorder=5.1))
    for l in A26['lounge24']:      # a24 복도 라운지(a26 그대로)
        if l[0] in ('B', 'T'): ax.add_patch(Rectangle((l[1], l[2]), l[3] - l[1], l[4] - l[2], fc='#DCD3C3' if l[0] == 'B' else '#D8C7A8', ec='k', lw=0.3, zorder=4))
    for o in DD['objs']:
        x0, y0, x1, y1 = o['box']; k = o['kind']; nv = bool(o.get('new')) and o['new'] in (4, 5)
        ec_, lw_ = (NUM, 1.8 * sw) if nv else ('k', 0.4)
        if o.get('poly') and k in ('bench', 'planter', 'ring', 'table_b'): curved(ax, o, sw); continue
        if k in ('chair', 'stool'): ax.add_patch(Circle(((x0 + x1) / 2, (y0 + y1) / 2), min(x1 - x0, y1 - y0) / 2, fc=o['col'], ec='k', lw=0.3, zorder=5))
        elif k == 'plant': ax.add_patch(Circle(((x0 + x1) / 2, (y0 + y1) / 2), min(x1 - x0, y1 - y0) / 2, fc='#4F7A3A', ec='#20401A', lw=0.6, zorder=5))
        elif k == 'table_r': ax.add_patch(Circle(((x0 + x1) / 2, (y0 + y1) / 2), (x1 - x0) / 2, fc=o['col'], ec='k', lw=0.4, zorder=5))
        elif k == 'wheel':
            ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='white', ec=BLUE, lw=0.9, ls='--', zorder=5))
            ax.text((x0 + x1) / 2, (y0 + y1) / 2, '휠', fontsize=fs * 0.55, ha='center', va='center', color=BLUE, zorder=6, clip_on=True)
        elif k == 'ext': ax.add_patch(Circle(((x0 + x1) / 2, (y0 + y1) / 2), 0.16, fc=o['col'], ec='k', lw=0.6, zorder=14))
        elif k == 'fire': ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='#C8102E', ec='k', lw=0.6, zorder=14)); ax.add_patch(Circle(((x0 + x1) / 2, (y0 + y1) / 2), 0.13, fc='#C8102E', ec='white', lw=0.6, zorder=14.1))
        elif k == 'exitsign': ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='#1E9E55', ec='#0B4F28', lw=0.6, zorder=14))
        elif k == 'guide': ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='#1E9E55', ec='none', zorder=14))
        elif k == 'turn': ax.add_patch(Circle(((x0 + x1) / 2, (y0 + y1) / 2), (x1 - x0) / 2, fc='none', ec=BLUE, lw=0.9 * sw, ls='--', zorder=6))
        elif k == 'grab': ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='#A88B5E', ec='#6B5530', lw=0.6, zorder=7))
        elif k == 'toilet':
            ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='#F4F2EE', ec='k', lw=0.5, zorder=5))
            ax.add_patch(matplotlib.patches.Ellipse(((x0 + x1) / 2, (y0 + y1) / 2), (x1 - x0) * 0.7, (y1 - y0) * 0.7, fc='white', ec='#555', lw=0.5, zorder=5.1))
        elif k == 'stall':
            ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='#EFEBE3', ec='#555', lw=0.6, zorder=4.5))
            cx_, cy_ = (x0 + x1) / 2, (y0 + y1) / 2; wx = 0.45 if o.get('face') == 'W' else -0.45
            ax.add_patch(matplotlib.patches.Ellipse((cx_ + wx * 0.9, cy_), 0.55, 0.36, fc='white', ec='#555', lw=0.5, zorder=4.6))
            ax.plot([x0 if o.get('face') == 'W' else x1] * 2, [y0 + 0.1, y1 - 0.1], color='#8D6E63', lw=1.4 * sw, zorder=4.7)
        elif k == 'urinal': ax.add_patch(matplotlib.patches.FancyBboxPatch((x0, y0), x1 - x0, y1 - y0, boxstyle='round,pad=0,rounding_size=0.12', fc='white', ec='#555', lw=0.6, zorder=5))
        elif k == 'hood': ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='none', ec=NUM, lw=1.6 * sw, ls='--', zorder=7))
        elif k == 'locker':
            ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc=o['col'], ec=ec_, lw=max(lw_, 0.5), zorder=4.5))
            vert = (x1 - x0) < (y1 - y0); L = (y1 - y0) if vert else (x1 - x0); n = round(L / 0.3)
            for i in range(1, n):
                if vert: ax.plot([x0, x1], [y0 + i * 0.3] * 2, color='#777', lw=0.3, zorder=4.6)
                else: ax.plot([x0 + i * 0.3] * 2, [y0, y1], color='#777', lw=0.3, zorder=4.6)
            if o.get('faces') == 2: ax.plot([(x0 + x1) / 2] * 2, [y0, y1], color='#555', lw=0.6, zorder=4.6)
        else:
            ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc=o['col'], ec=ec_, lw=lw_, zorder=4.5))
            if o.get('cushion'): ax.add_patch(Rectangle((x0 + 0.06, y0 + 0.06), x1 - x0 - 0.12, y1 - y0 - 0.12, fc=o['cushion'], ec='none', zorder=4.6, alpha=0.7))
        if flab and inside(xr, yr, (x0 + x1) / 2, (y0 + y1) / 2) and k in ('locker', 'sink', 'vanity', 'booth', 'recliner', 'massage', 'serve', 'cold', 'cook', 'screen', 'equip', 'steel', 'stall') and (x1 - x0) * (y1 - y0) > 0.25 and not o.get('src'):
            t = o['label'].split('(')[0].split(' — ')[0]
            t = SHORT.get(t, t)
            if k == 'locker': t = ('여분 사물함 ' if '여분' in o['label'] else '사물함 ') + f"{o['lockers']}칸"
            vert = (y1 - y0) > (x1 - x0) * 1.2
            ax.text((x0 + x1) / 2, (y0 + y1) / 2, t, fontsize=fs * 0.42, ha='center', va='center', rotation=90 if vert else 0, color='#222', zorder=9, clip_on=True,
                    bbox=dict(fc='white', ec='none', alpha=0.6, pad=0.1))
    for w in DD['walls']:
        pts = w.get('pts') or [w['a'], w['b']]; xs, ys = zip(*pts)
        if w['kind'] in ('glass_ext', 'glass_court'): ax.plot(xs, ys, color=BLUE, lw=7 * sw, solid_capstyle='butt', zorder=12)
        elif w['kind'] in ('wall_ext', 'wall_court'): ax.plot(xs, ys, color=STONE, lw=7 * sw, solid_capstyle='butt', zorder=12)
        elif w['kind'] == 'skin_ext':
            ax.plot(xs, ys, color=STONE, lw=7 * sw, solid_capstyle='butt', zorder=12); ax.plot(xs, ys, color='#64B5F6', lw=2.6 * sw, solid_capstyle='butt', zorder=12.5)
        elif w['kind'] == 'wall': ax.plot(xs, ys, color='#111', lw=1.5 * sw, zorder=11)
    for w in DD['walls']:
        if w['kind'] == 'opening': ax.plot([w['a'][0]] * 2, [w['a'][1], w['b'][1]], color='#2E7D32', lw=3.2 * sw, ls=(0, (3, 2)), zorder=11)
        if w['kind'] not in ('door', 'hatch'): continue
        (ax_, ay), (bx, by) = w['a'], w['b']
        ax.plot([ax_, bx], [ay, by], color='#FF8F00' if w['kind'] == 'hatch' else RED, lw=5 * sw, solid_capstyle='butt', zorder=13)
        if w['kind'] == 'door' and w.get('swing') and not w.get('slide'):
            r = w['w'] / 2 if w.get('double') else w['w']; sgn = {'N': 1, 'S': -1, 'E': 1, 'W': -1}[w['swing']]
            for h in ([w['a']] if not w.get('double') else [w['a'], w['b']]):
                other = w['b'] if h == w['a'] else w['a']
                if w['o'] == 'h':
                    dirx = 1 if other[0] > h[0] else -1; a0 = 0 if dirx == 1 else 180
                    th = sorted([a0, a0 + (90 * sgn if dirx == 1 else -90 * sgn)])
                else:
                    diry = 1 if other[1] > h[1] else -1; a0 = 90 if diry == 1 else 270
                    th = sorted([a0, a0 + (-90 * sgn if diry == 1 else 90 * sgn)])
                ax.add_patch(Arc(h, 2 * r, 2 * r, theta1=th[0], theta2=th[1], color=RED, lw=1.1 * sw, ls='--', zorder=13))
    for n, r in (DD['칸'].items() if names else ()):
        x, y = LPOS.get(n, (pg(r['poly']).representative_point().x, pg(r['poly']).representative_point().y))
        if not inside(xr, yr, x, y): continue
        small = r['kind'] in ('wc', 'evhall'); s = NAME.get(n, n).format(a=round(r['면적']))
        T(ax, x, y, s, fs * (0.75 if small else (0.85 if r['kind'] == 'rest' else 1.0)))
    for n, c in (DD['코어'].items() if names else ()):
        p = pg(c['poly']).representative_point()
        if not inside(xr, yr, p.x, p.y): continue
        yy = p.y + (3.4 if c['kind'] == 'hall' else 0)
        T(ax, p.x, yy, (CORE4.get(n) if new4 else None) or CORE.get(n, n), fs * corefs, c='#222', w='normal', bg=c['kind'] == 'hall' or c['id'] in ('W2', 'E2', 'W3', 'E3'))
    for t, x, y in () if not notes else (('복도 남쪽 끝 = 막힌 벽 12 m\n(경사 지붕에 막힘, 유리 아님)', 14.0, 48.55), ('복도 남쪽 끝 = 막힌 벽 12 m\n(경사 지붕에 막힘)', 66.0, 48.55),
                    ('중정 쪽 유리 + 창 보는 벤치', 40.0, 59.3), (('줄 ↑\n식판\n→ 배식\n→ 북쪽\n나감', 42.4, 71.6) if DD.get('배식') else ('줄\n↑\n배식', 42.4, 72.0)), (('← 자리로', 41.6, 75.0) if DD.get('배식') else ('', 0, 0)), (('퇴식→', 42.5, 66.9) if not DD.get('배관칸') else ('직원만\n그릇 창', 43.05, 66.75)), ('후드 6.0 m · 자동소화 · 덕트 → 동쪽 샤프트', 46.75, 76.0),
                    ('뒷문 앞\n비움', 52.5, 69.1), ('EV 문 앞\n2.2 m 비움', 27.6, 69.0), ('a24 라운지(그대로)', 13.0, 49.25), ('a24 라운지(그대로)', 67.0, 49.25)):
        if t and inside(xr, yr, x, y): T(ax, x, y, t, fs * 0.55, c='#5A2D00' if '퇴식' in t or '줄' in t or '자리로' in t or '뒷문' in t or 'EV 문' in t else ('#0D47A1' if '중정' in t else ('#C2185B' if '후드' in t else '#424242')))
    if names and inside(xr, yr, 40, 55.0): T(ax, 40.0, 56.6, '중정(뚫림)', fs * 1.1, c='#999', bg=False)
    if fire and DD.get('소방'):
        for q in DD['소방']['S']:
            if inside(xr, yr, *q['p']): ax.plot(*q['p'], marker='x', ms=2.6 * sw, mew=0.8, color='#D32F2F', zorder=15)
        for q in DD['소방']['D']:
            if inside(xr, yr, *q['p']): ax.plot(*q['p'], marker='o', ms=3.2 * sw, mfc='none', mew=0.9, color='#1565C0', zorder=15)
    for t, x, y in (nums or ()):
        if inside(xr, yr, x, y): ax.text(x, y, str(t), fontsize=numfs, ha='center', va='center', color='white', weight='bold', zorder=40, clip_on=True, bbox=dict(boxstyle='circle,pad=0.22', fc=NUM, ec='white', lw=1.8))
    ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([])
    for s in ax.spines.values(): s.set_visible(False)


from matplotlib.patches import FancyArrowPatch
GR, RD = '#2E7D32', '#D32F2F'
os.makedirs(REV, exist_ok=True)
def hl(ax, b, col, lw=5): ax.add_patch(Rectangle((b[0], b[1]), b[2] - b[0], b[3] - b[1], fc='none', ec=col, lw=lw, ls='--', zorder=45))
def note(ax, x, y, s_, fs, c='#0D2A4A', fc='white', ha='center', **kw): ax.text(x, y, s_, fontsize=fs, ha=ha, va='center', color=c, weight='bold', zorder=50, linespacing=1.15, bbox=dict(fc=fc, ec=c, lw=1.4, boxstyle='round,pad=0.22'), **kw)
def dim(ax, a, b, t, fs, c='#111', off=(0, 0.28)):
    ax.annotate('', xy=b, xytext=a, arrowprops=dict(arrowstyle='<|-|>', color=c, lw=2.4, mutation_scale=17, shrinkA=0, shrinkB=0), zorder=48)
    ax.text((a[0] + b[0]) / 2 + off[0], (a[1] + b[1]) / 2 + off[1], t, fontsize=fs, ha='center', va='center', weight='bold', color=c, zorder=49, bbox=dict(fc='white', ec='none', alpha=0.9, pad=0.8))
def save(fig, name, also=False):
    fig.savefig(REV + name, dpi=100)
    if os.path.exists(REV + name):       # 빈 흰 줄이 길면 줄임(폰에서 글씨가 크게 보이게)
        import numpy as np; from PIL import Image
        a = np.array(Image.open(REV + name).convert('RGB')); w = (a > 250).all(axis=(1, 2)); keep = np.ones(len(a), bool); run = 0
        for i, v in enumerate(w):
            run = run + 1 if v else 0
            if run > 55: keep[i] = False
        Image.fromarray(a[keep]).save(REV + name)
    if also: shutil.copy(REV + name, DIR + also)
    plt.close(fig)
V = C['값']
# ============ 1. 전체 ============
fig = plt.figure(figsize=(26, 21)); ax = fig.add_axes([0.005, 0.40, 0.99, 0.53])
NUMS = [(1, 45.05, 75.75), (2, 36.2, 63.2), (2, 45.2, 63.2), (3, 20.9, 62.0), (3, 59.1, 62.0), (4, 27.8, 69.15), (4, 52.2, 70.9)]
plan(ax, fs=20, sw=1.3, numfs=25, nums=NUMS, corefs=0.66, flow=False)
ax.set_xlim(3.4, 76.6); ax.set_ylim(46.9, 78.6)
fig.text(0.5, 0.955, '14층 직원 층 — 고친 도면 v4 (위 = 북)', ha='center', fontsize=46, weight='bold')
TX = [('1', '배식대: 뒤 벽 6 m를 틈. 직원이 주방 안쪽(1.2 m)에 서서 바로 내놓음.'),
      ('2', '중정 의자: 유리를 따라 둥글게 이어진 의자. 문·기둥 앞은 같은 줄의 화분 상자.'),
      ('3', 'U자 두 모서리: 둥근 화분 의자·작은 탁자·분리수거함. 좌우 똑같이.'),
      ('4', "안 서는 엘리베이터 4대: 문·글씨 없이 벽으로 막고, 양쪽 벽에 의자.")]
for i, (n, t) in enumerate(TX):
    fig.text(0.035, 0.35 - i * 0.062, n, fontsize=36, weight='bold', color='white', ha='center', va='center', bbox=dict(boxstyle='circle,pad=0.25', fc=NUM, ec='none'))
    fig.text(0.065, 0.35 - i * 0.062, t, fontsize=36, weight='bold', va='center', color='#222')
bl = V['F2 벤치 길이·화분 상자 길이(m)·자리']
fig.text(0.02, 0.075, f"중정 의자 {bl[0]} m(약 {bl[2]}명) + 화분 상자 {bl[1]} m · 식당 자리 86 + 휠체어 2 그대로\n파란 선 = 유리   회색 = 막힌 벽   빨강 = 문   초록 점선 = 열린 배식구   검사 문제 {C['합계']}건", fontsize=28, weight='bold', color='#444', va='center', linespacing=1.5)
save(fig, '1_층전체_v4.png', '14F_v4_전체.png')
# ============ 2. 배식대 전·후 ============
fig = plt.figure(figsize=(18, 27)); fig.text(0.5, 0.975, '14층 배식대 — 전 · 후', ha='center', fontsize=48, weight='bold')
for j, (DD_, tag, col) in enumerate(((V3, '전: 뒤가 막힌 벽', RD), (D, '후: 벽을 튼 배식구', GR))):
    ax = fig.add_axes([0.01 + j * 0.5, 0.425, 0.48, 0.505]); xr, yr = (40.2, 50.9), (65.0, 78.2)
    plan(ax, fs=26, sw=2.0, xr=xr, yr=yr, DD=DD_, names=False, flow=False); ax.set_xlim(*xr); ax.set_ylim(*yr); ax.set_title(tag, fontsize=38, weight='bold', color=col, pad=12)
    ix = 46.75 if j == 0 else 47.05
    note(ax, 47.0, 76.9, '조리 줄', 24); note(ax, ix, 71.8, '작업대', 24); note(ax, 43.3 if j else 42.6, 71.0 if j else 72.4, '배\n식\n대', 24)
    note(ax, 41.4, 67.0, '식당', 28); note(ax, 47.2, 67.8, '주방', 28)
    if j == 0:
        hl(ax, (43.45, 69.2, 44.65, 75.6), RD); note(ax, 45.2, 74.3, '막힌\n벽', 26, RD); note(ax, 44.12, 70.9, '보\n온\n대', 20)
        ax.annotate('', xy=(42.4, 68.2), xytext=(45.4, 75.9), arrowprops=dict(arrowstyle='-|>', lw=5, color=RD, connectionstyle='arc3,rad=-0.38', mutation_scale=30), zorder=44)
    else:
        ax.add_patch(Rectangle((43.95, 69.4), 1.2, 6.0, fc='#A5D6A7', ec=GR, lw=3, alpha=0.75, zorder=5)); ax.text(44.55, 72.0, '직원 서는 자리', rotation=90, fontsize=25, weight='bold', color='#1B5E20', ha='center', va='center', zorder=50)
        dim(ax, (43.95, 69.05), (45.15, 69.05), '1.2 m', 22, GR, (0.0, -0.42)); dim(ax, (45.15, 70.0), (46.3, 70.0), '1.15 m', 20, '#333', (0, 0.4))
        for y_ in (73.2, 74.4): ax.annotate('', xy=(42.6, y_ ), xytext=(44.2, y_), arrowprops=dict(arrowstyle='-|>', lw=5, color=GR, mutation_scale=30), zorder=51)
        ax.annotate('', xy=(44.6, 75.0), xytext=(45.6, 76.3), arrowprops=dict(arrowstyle='-|>', lw=6, color=GR, mutation_scale=34), zorder=51)
# 옆에서 본 모습(남쪽에서 북쪽을 봄, y = 72)
def side(ax, new):
    ax.add_patch(Rectangle((41.0, -0.12), 7.6, 0.12, fc='#8D8D8D')); ax.add_patch(Rectangle((41.0, 3.2), 7.6, 0.12, fc='#C9C6BE'))
    ax.add_patch(Rectangle((42.95, 0), 0.75, 0.9, fc='#D8C7A8', ec='k', lw=2))
    ax.plot([43.0, 43.2], [1.2, 1.55], color='#4FA3C7', lw=7, solid_capstyle='round'); ax.plot([43.24, 43.24], [0.9, 1.55], color='#777', lw=3); note(ax, 42.1, 1.5, '가림 유리', 21, '#1F6F8F')
    ax.add_patch(Rectangle((43.08, 0.9), 0.5, 0.07, fc='#C96A3A', ec='k', lw=1))
    if new:
        ax.add_patch(Rectangle((43.7, 0), 0.25, 0.9, fc='#B9BBBD', ec='k', lw=2)); ax.add_patch(Rectangle((43.64, 2.1), 0.12, 1.1, fc='#C9765A', ec='k', lw=2)); ax.add_patch(Rectangle((43.56, 2.31), 0.07, 0.675, fc='#22303C'))
        ax.add_patch(Rectangle((43.78, 2.15), 0.45, 0.4, fc='#B9BBBD', ec='k', lw=2)); ax.add_patch(Rectangle((43.78, 2.62), 0.34, 0.34, fc='#8E9396', ec='k', lw=2)); ax.plot([43.7, 43.7], [0.97, 2.1], color=GR, lw=3, ls=(0, (3, 3)))
        ax.add_patch(Rectangle((43.95, 0), 1.2, 1.75, fc='#A5D6A7', ec=GR, lw=3, ls='--', alpha=0.6)); ax.text(44.55, 0.62, '직원\n서는 자리\n1.2 m', fontsize=23, weight='bold', color='#1B5E20', ha='center', va='center')
        ax.annotate('', xy=(42.75, 1.07), xytext=(44.4, 1.32), arrowprops=dict(arrowstyle='-|>', lw=6, color=GR, mutation_scale=32), zorder=30)
        ax.add_patch(Rectangle((46.3, 0), 1.5, 0.9, fc='#B9BBBD', ec='k', lw=2)); ax.text(47.05, 0.45, '작업대', fontsize=23, weight='bold', ha='center', va='center')
        note(ax, 42.35, 2.65, '메뉴 화면', 22); note(ax, 45.55, 2.92, '셔터(평소 열림)', 21); note(ax, 45.35, 2.32, '김 빼는 배기', 21); note(ax, 46.6, 1.55, '뚫려서 바로 내놓음', 22, GR)
    else:
        ax.add_patch(Rectangle((43.64, 0), 0.12, 3.2, fc='#C9765A', ec='k', lw=2)); ax.add_patch(Rectangle((43.56, 1.76), 0.07, 0.675, fc='#22303C'))
        ax.add_patch(Rectangle((43.76, 0), 0.74, 0.9, fc='#B9BBBD', ec='k', lw=2)); ax.text(44.13, 0.45, '보온대', fontsize=20, weight='bold', ha='center', va='center')
        ax.add_patch(Rectangle((46.0, 0), 1.5, 0.9, fc='#B9BBBD', ec='k', lw=2)); ax.text(46.75, 0.45, '작업대', fontsize=23, weight='bold', ha='center', va='center')
        note(ax, 45.3, 2.2, '벽이 막아\n바로 못 내놓음', 24, RD); note(ax, 42.35, 2.5, '메뉴 화면', 22)
    ax.text(41.6, 0.25, '식당', fontsize=26, weight='bold', ha='center'); ax.text(48.1, 1.1, '주방', fontsize=26, weight='bold', ha='center')
    ax.set_xlim(41.0, 48.6); ax.set_ylim(-0.15, 3.35); ax.set_aspect('equal'); ax.axis('off')
fig.text(0.5, 0.405, '옆에서 자른 모습', ha='center', fontsize=36, weight='bold')
for j, nw in enumerate((False, True)): side(fig.add_axes([0.01 + j * 0.5, 0.245, 0.48, 0.15]), nw)
fig.text(0.05, 0.13, '· 조리 줄 → 배식대 → 손님이 한 줄로 짧게 이어짐\n· 배식대 뒤 벽 6 m를 트고, 자리 차지하던 보온대는 배식대 아래로\n· 작업대는 동쪽으로 30 cm 옮김(뒤로 카트가 지나감)\n· 손님 줄·그릇 놓는 길은 그대로(서로 안 만남)', fontsize=33, weight='bold', va='center', linespacing=1.55, color='#222')
save(fig, '2_배식대_전후.png')
# ============ 3. 중정 의자 · 모서리 전·후 ============
fig = plt.figure(figsize=(18, 33)); fig.text(0.5, 0.982, '14층 중정 의자 · U자 모서리', ha='center', fontsize=48, weight='bold')
xr, yr = (14.3, 65.7), (48.6, 65.9)
for j, (DD_, tag, col) in enumerate(((V3, '전: 네모 의자 6개, 모서리는 빔', RD), (D, '후: 유리를 따라 이어진 둥근 의자', GR))):
    ax = fig.add_axes([0.01, 0.755 - j * 0.225, 0.98, 0.185]); plan(ax, fs=20, sw=1.6, xr=xr, yr=yr, DD=DD_, names=False, flow=False); ax.set_xlim(*xr); ax.set_ylim(*yr); ax.set_title(tag, fontsize=38, weight='bold', color=col, pad=10)
    T(ax, 40, 55.5, '중정(뚫림)', 34, c='#777', bg=False); note(ax, 40, 64.9, '식당 문', 24)
    for b in ((16.7, 57.2, 24.0, 63.0), (56.0, 57.2, 63.3, 63.0)): hl(ax, b, col)
    if j: note(ax, 31.9, 60.2, '기둥 앞\n= 화분', 22, GR); note(ax, 49.9, 60.0, '기둥 앞\n= 화분', 22, GR); note(ax, 40, 60.9, '식당 문 앞은 비움', 22, GR); note(ax, 24.2, 52.6, '문 맞은편 = 화분', 22, GR); note(ax, 55.8, 52.6, '문 맞은편 = 화분', 22, GR)
xr, yr = (14.4, 25.2), (56.6, 65.9)
for j, (DD_, tag, col) in enumerate(((V3, '모서리(서쪽) 전', RD), (D, '모서리(서쪽) 후', GR))):
    ax = fig.add_axes([0.01 + j * 0.5, 0.19, 0.48, 0.285]); plan(ax, fs=24, sw=2.4, xr=xr, yr=yr, DD=DD_, names=False, flow=False); ax.set_xlim(*xr); ax.set_ylim(*yr); ax.set_title(tag, fontsize=36, weight='bold', color=col, pad=10)
    T(ax, 23.2, 58.0, '중정', 30, c='#777', bg=False); note(ax, 15.5, 59.2, '여\n탈의실', 22)
    if j == 0: note(ax, 19.3, 61.6, '빈 바닥', 32, RD)
    else:
        r1 = V['F3 둥근 의자(서)']; r2 = V['F3 분리수거함(서)']
        note(ax, 18.95, 63.35, '둥근 화분 의자', 25, GR); note(ax, 23.3, 62.0, '둥근 의자 + 작은 탁자', 21, GR); note(ax, 18.0, 58.65, '분리수거함', 22, GR)
        dim(ax, (17.13, 59.75), (20.02, 59.35), f"{r2['벤치까지']} m", 23, '#333', (0.2, 0.38)); dim(ax, (19.45, 61.46), (21.02, 59.9), f"{r1['벤치까지']} m", 22, '#333', (0.75, 0.3)); dim(ax, (17.6, 62.65), (17.6, 65.55), '2.95 m', 22, '#333', (-0.75, 0.0))
w1 = V['F3 기둥 의자 ↔ 유리 쪽 벤치·화분(서, 동 m)']; lg = V['F3 다리 복도 폭(벽 ↔ 벤치, 서·동 m)']
fig.text(0.05, 0.095, f"· 의자 {bl[0]} m(약 {bl[2]}명) + 같은 줄 화분 상자 {bl[1]} m\n· 두 모서리는 좌우 거울처럼 똑같음\n· 길 폭: 다리 복도 {min(lg)} m, 모서리 둘레 {min(r1.values())} m 넘게\n· 가장 좁은 곳은 기둥 옆 {min(w1)} m (전에는 1.42 m)", fontsize=34, weight='bold', va='center', linespacing=1.55, color='#222')
save(fig, '3_중정의자_모서리_전후.png')
# ============ 4. 안 서는 엘리베이터 전·후 ============
fig = plt.figure(figsize=(18, 26)); fig.text(0.5, 0.975, '14층 안 서는 엘리베이터(서쪽) — 전 · 후', ha='center', fontsize=46, weight='bold')
xr, yr = (22.9, 30.0), (65.0, 77.2)
for j, (DD_, tag, col) in enumerate(((V3, "전: 문 + '이 층 안 섬'", RD), (D, '후: 매끈한 벽 + 의자', GR))):
    ax = fig.add_axes([0.01 + j * 0.5, 0.42, 0.48, 0.505]); plan(ax, fs=24, sw=2.4, xr=xr, yr=yr, DD=DD_, names=False, flow=False); ax.set_xlim(*xr); ax.set_ylim(*yr); ax.set_title(tag, fontsize=37, weight='bold', color=col, pad=12)
    note(ax, 24.6, 67.4, 'EV 1\n(안 섬)', 26); note(ax, 24.6, 70.9, 'EV 2\n(안 섬)', 26); note(ax, 24.6, 74.3, '샤프트', 24); note(ax, 27.8, 76.2, '유리창', 22, BLUE); note(ax, 27.8, 65.35, '↓ 복도', 24)
    if j == 0:
        for y_ in (67.375, 70.925): hl(ax, (25.95, y_ - 0.8, 26.65, y_ + 0.8), RD); note(ax, 27.55, y_, '문', 24, RD)
    else:
        note(ax, 27.5, 74.6, '의자 양쪽', 26, GR); dim(ax, (26.86, 72.3), (28.75, 72.3), f"{V['F4 서쪽 EV 홀 벤치 사이 길(m)']} m", 24, '#333')
def elev(ax, new):      # 벽을 앞에서 본 모습(홀에서 서쪽을 봄, y 65.6 ~ 72.7, 왼쪽 = 남)
    ax.add_patch(Rectangle((65.6, 0), 7.1, 3.2, fc='#EDE8DF', ec='#777', lw=2)); ax.add_patch(Rectangle((65.6, -0.1), 7.1, 0.1, fc='#8D8D8D'))
    if not new:
        for y_ in (67.375, 70.925):
            ax.add_patch(Rectangle((y_ - 0.72, 0), 1.44, 2.2, fc='#8F877D', ec='k', lw=1.5)); ax.add_patch(Rectangle((y_ - 0.625, 0), 1.25, 2.1, fc='#5A5F61', ec='k', lw=1.5)); ax.add_patch(Rectangle((y_ - 0.405, 1.38), 0.81, 0.22, fc='#1F2A44')); ax.text(y_, 1.49, '이 층 안 섬', fontsize=16, color='white', ha='center', va='center', weight='bold')
    else:
        for y0 in (66.475, 70.025):
            ax.add_patch(Rectangle((y0, 0.36), 1.8, 0.1, fc='#6E7A86', ec='k', lw=1.2)); ax.add_patch(Rectangle((y0, 0.28), 1.8, 0.08, fc='#DCD3C3', ec='k', lw=1.2))
            for q in (0.15, 1.57): ax.add_patch(Rectangle((y0 + q, 0), 0.08, 0.28, fc='#2B2D30'))
        ax.add_patch(Rectangle((68.95, 0), 0.4, 0.4, fc='#C9B48F', ec='k', lw=1.2)); ax.add_patch(matplotlib.patches.Ellipse((69.15, 0.8), 0.6, 0.85, fc='#4F7A3A', ec='#20401A'))
        ax.text(69.15, 2.1, '문·버튼·글씨 없는 벽', fontsize=26, weight='bold', color=GR, ha='center', va='center')
    ax.set_xlim(65.5, 72.8); ax.set_ylim(-0.12, 3.3); ax.set_aspect('equal'); ax.axis('off')
fig.text(0.5, 0.385, '벽을 앞에서 본 모습', ha='center', fontsize=36, weight='bold')
for j, nw in enumerate((False, True)): elev(fig.add_axes([0.01 + j * 0.5, 0.215, 0.48, 0.155]), nw)
fig.text(0.05, 0.10, '· 동쪽 엘리베이터 홀도 거울처럼 똑같이\n· 비상용·화물·직원 엘리베이터는 그대로 섬\n· 가운데 길 1.89 m, 비상문·소화전 앞은 비움\n· 같은 자리가 있는 층: 14·15·17층', fontsize=34, weight='bold', va='center', linespacing=1.55, color='#222')
save(fig, '4_안서는엘리베이터_전후.png')
# ============ ChatGPT용 확대 ============
for fn, xr, yr, size in (('식당주방', (25.8, 54.2), (64.3, 79.0), (26, 14.5)), ('중정모서리', (14.0, 66.0), (47.3, 66.2), (26, 10.6))):
    fig = plt.figure(figsize=size); ax = fig.add_axes([0.005, 0.005, 0.99, 0.93]); plan(ax, fs=17, sw=1.7, xr=xr, yr=yr, flab=True, fire=True, flow=True); ax.set_xlim(*xr); ax.set_ylim(*yr)
    ax.set_title(f'14층 v4 확대 — {fn}(초록 점선 = 열린 배식구)', fontsize=24, weight='bold'); fig.savefig(DIR + f'14F_v4_확대_{fn}.png', dpi=80); plt.close(fig)
print('그림 끝')
