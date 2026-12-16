# B1 지하 1층 도면 8장 + 공간번호 + 집기수.json 다시 만들기
# 실행: python3 lab/gpt/duet3/B1/그림코드/render_b1.py        (그림 하나만: ... render_b1.py 3)
# 읽는 것: lab/gpt/duet3/B1/plan_b1.json (방 모양은 안 바꿈)
# 그림 모양·범례는 1층 19.9 도면(참고_1층/그림코드_19_9 render.py·figs.py)을 따름.
import sys, os, json, math, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.patches import Arc, Patch, PathPatch
from matplotlib.path import Path as MPath
from matplotlib.lines import Line2D
from shapely.geometry.polygon import orient
from geo import *
import fix as FX
import fire as FR

import logging; logging.getLogger('matplotlib.font_manager').setLevel(logging.ERROR)
for f in fm.findSystemFonts():
    if 'NanumGothic' in f and f.endswith('.ttf'): fm.fontManager.addfont(f)
plt.rcParams['font.family'] = 'NanumGothic'
plt.rcParams['hatch.linewidth'] = .4
OUT = B1DIR + '/'

# ---------- 바닥 재질 ----------
FLOOR = {'cor': ('#EFEAE2', '', '손님 복도: 흰 대리석 #ECE8E1, 1.2 m 줄눈'),
         'plaza': ('#EADFCB', '..', '좌석 광장: 우드톤 포세린 타일 0.6×1.2 m'),
         'market': ('#E4E6DF', '++', '마켓: 밝은 테라조 타일 0.6 m #E4E6DF'),
         'wet': ('#D6DEE0', '||', '수산·델리: 미끄럼 방지 자기질 타일(물 빠짐)'),
         'wine': ('#D9C3A5', '\\\\', '와인: 오크 원목 마루'),
         'bake': ('#F1E3CC', 'xx', '베이커리·디저트: 테라코타 타일'),
         'stall': ('#C9CFC9', '++', '푸드홀 주방: 미끄럼 방지 타일 + 배수로'),
         'kitchen': ('#BFC8C8', '||', '손질실·조리실: 에폭시 + 배수'),
         'svc': ('#E3DDD1', '', '고객 서비스: 밝은 대리석 #E3DDD1'),
         'wc': ('#CFC8BC', '||', '화장실: 그리지 돌 M2 #CFC8BC'),
         'evh': ('#D8D2C8', '--', 'EV 홀·부속실·승강장: M3 0.6×1.2 m'),
         'back': ('#AEB0AC', '', '직원실·뒤 공간: 회색 에폭시 #9FA19E'),
         'store': ('#B9BBB6', '..', '창고·검수장: 무진동 에폭시(대차·지게차)'),
         'fnb': ('#D9CDB8', '++', '직원식당: 자기질 타일'),
         'park': ('#C9C9C9', '', '주차장: 주차 에폭시 + 흰 주차선'),
         'ring': ('#DADAD4', '', '직원 둘레 복도: 회색 에폭시 + 노란 보행선')}


def floor_key(k, v):
    kk = v['k']
    if k in ('B1-07', 'B1-09'): return 'wet'
    if k == 'B1-12': return 'market'
    if k in ('B1-05', 'B1-13'): return 'svc'
    if k == 'B1-21': return 'wine'
    if k in ('B1-22', 'B1-23', 'B1-24'): return 'bake'
    return {'stall': 'stall', 'kitchen': 'kitchen', 'service': 'svc', 'wc': 'wc', 'lobby': 'evh', 'hall': 'evh', 'staff': 'back',
            'store': 'store', 'dock': 'store', 'fnb': 'fnb', 'park': 'park'}.get(kk, 'back')


FC = {'counter': ('#6D4C41', '#3E2723'), 'staff': ('#1E88E5', '#0D47A1'), 'chair': ('#90CAF9', '#0D47A1'), 'seat': ('#1F3A6B', '#0B1A33'),
      'table': ('#BDBDBD', '#424242'), 'staffzone': ('none', '#1E88E5'), 'queue': ('none', '#C62828'), 'shelf': ('#A1887F', '#4E342E'),
      'island': ('#D7CCC8', '#4E342E'), 'poster': ('#FFD54F', '#E65100'), 'ice': ('#E1F5FE', '#0277BD'), 'tank': ('#4FC3F7', '#01579B'),
      'fridge': ('#B2EBF2', '#006064'), 'chest': ('#80DEEA', '#006064'), 'freezer': ('#90CAF9', '#0D47A1'), 'hot': ('#FFAB91', '#BF360C'),
      'showcase': ('#E0F7FA', '#00838F'), 'produce': ('#AED581', '#33691E'), 'gondola': ('#FFE082', '#8D6E00'), 'impulse': ('#FFCC80', '#E65100'),
      'gift': ('#F8BBD0', '#880E4F'), 'tasting': ('#CE93D8', '#4A148C'), 'wine': ('#A0525F', '#4A0D24'), 'cellar': ('#5D4037', '#1B0000'),
      'bread': ('#FFE0B2', '#E65100'), 'work': ('#CFD8DC', '#455A64'), 'prep': ('#CFD8DC', '#455A64'), 'sink': ('#90A4AE', '#263238'),
      'range': ('#424242', '#000000'), 'fryer': ('#757575', '#000000'), 'kfridge': ('#E0F2F1', '#004D40'), 'machine': ('#B0BEC5', '#37474F'),
      'hood': ('none', '#757575'), 'menu': ('none', '#6A1B9A'), 'pos': ('#000000', '#000000'), 'cartbay': ('#ECEFF1', '#546E7A'),
      'basket': ('#FF8A65', '#BF360C'), 'locker': ('#90A4AE', '#37474F'), 'room': ('#B3E5FC', '#01579B'), 'bench': ('#1F3A6B', '#0B1A33'),
      'partition': ('#212121', '#212121'), 'wcstall': ('#F5F5F5', '#616161'), 'toilet': ('#FFFFFF', '#424242'), 'urinal': ('#FFFFFF', '#424242'),
      'basin': ('#E3F2FD', '#1565C0'), 'grab': ('#000000', '#000000'), 'turn': ('none', '#1565C0'), 'rack': ('#BCAAA4', '#4E342E'),
      'office': ('#D7CCC8', '#5D4037'), 'pallet': ('#D7B98E', '#6D4C41'), 'park': ('none', '#FFFFFF'), 'shower': ('#B3E5FC', '#0277BD'),
      'bin': ('#81C784', '#1B5E20'), 'kiosk': ('#111111', '#000000'), 'station': ('#BCAAA4', '#3E2723'),
      'person': ('#FF7043', '#BF360C'), 'walker': ('#66BB6A', '#1B5E20')}
DASH = {'staffzone', 'queue', 'hood', 'menu', 'turn', 'cartbay'}


def P(ax, g, fc, ec, lw=.6, z=2, h=None, ls='-', alpha=1):
    if h and ec == 'none' and lw == 0: ec = '#0000002A'   # 바닥 무늬는 옅게
    for q in polys(g):
        q = orient(q, 1.0); vs = []; cs = []
        for ring in [q.exterior] + list(q.interiors):
            pts = list(ring.coords); vs += pts; cs += [MPath.MOVETO] + [MPath.LINETO] * (len(pts) - 2) + [MPath.CLOSEPOLY]
        ax.add_patch(PathPatch(MPath(vs, cs), fc=fc, ec=ec, lw=lw, zorder=z, hatch=h, ls=ls, alpha=alpha))


def T(ax, x, z, s, fs, col='k', w='normal', z_=30, box_=False, rot=0, ha='center', alpha=.9):
    kw = dict(fontsize=fs, color=col, weight=w, ha=ha, va='center', zorder=z_, rotation=rot, clip_on=True)
    if box_: kw['bbox'] = dict(fc='white', ec=col, lw=.5, pad=.12, alpha=alpha)
    ax.text(x, z, s, **kw)


def dim(ax, x1, z1, x2, z2, off, txt, fs):
    L = math.hypot(x2 - x1, z2 - z1); nx, nz = -(z2 - z1) / L * off, (x2 - x1) / L * off
    a, b = (x1 + nx, z1 + nz), (x2 + nx, z2 + nz)
    ax.annotate('', xy=a, xytext=b, arrowprops=dict(arrowstyle='<|-|>', color='#00695C', lw=.8, mutation_scale=7), zorder=40)
    ax.plot([x1, a[0]], [z1, a[1]], color='#00695C', lw=.4, zorder=40); ax.plot([x2, b[0]], [z2, b[1]], color='#00695C', lw=.4, zorder=40)
    ang = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))
    if ang > 90: ang -= 180
    if ang < -90: ang += 180
    ax.text((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, txt, fontsize=fs, color='#00695C', ha='center', va='center', rotation=-ang, zorder=41,
            bbox=dict(fc='white', ec='none', pad=.05, alpha=.85))


DIMS = [(264, -63.0, 336, -63.0, 0, '건물 72.0 m'), (288, -47.6, 288, -44, 0, '3.6 m'), (277, -37.5, 280, -37.5, 0, '3.0 m'),
        (272, -20, 275, -20, 0, '3.0 m'), (279, -26, 280, -26, 0, '1.0'), (275, -28, 275, -13, .8, '에스컬 15.0 m'), (275, -29.6, 279, -29.6, 0, '4.0 m'),
        (276.5, 0, 280, 0, 0, '3.5 m'), (290, 14, 290, 18.2, 0, '4.2 m'), (280, -43.0, 300, -43.0, 0, '20.0 m'), (299.0, -44, 299.0, -16.3, 0, '27.7 m'),
        (268, -30.4, 277, -30.4, 0, '9.0 m'), (268.4, -44, 268.4, -31, -.0, ''), (264.6, -6, 264.6, -2, 0, '4.0 m'), (264.3, -4, 276.5, -4, 0, '12.5 m'),
        (323.5, -6, 323.5, 18.2, .8, '24.2 m'), (323.5, 0, 336, 0, 0, '12.5 m'), (280, 13.5, 320, 13.5, 0, '광장 40.0 m'), (281, -11.7, 281, 14, 0, '25.7 m'),
        (289.3, -48.4, 310.7, -48.4, 0, '21.4 m'), (286.3, -50, 289.3, -50, 0, '3.0 m'), (269, -48.3, 275.2, -48.3, 0, '6.2 m'),
        (264, -16.6, 272, -16.6, 0, '8.0 m'), (315.5, 17.8, 323.5, 17.8, 0, '8.0 m'), (295.05, 17.8, 300, 17.8, 0, '4.95 m'),
        (285.6, 11.3, 288.6, 11.3, 0, '3.0 m 비움'), (320, -37.5, 323, -37.5, 0, '3.0 m'), (321, -20, 320, -20, 0, ''), (325, -20, 328, -20, 0, '3.0 m'),
        (323.5, -16.3, 323.5, -6, 0, '10.3 m')]
DIMS = [d for d in DIMS if d[5]]
HANG = [(277, -30.5, '매단 간판(수산·마켓 →)'), (277, -11.5, '매단 간판(푸드홀 →)'), (323, -30.5, '매단 간판(델리·마켓 →)'), (323, -11.5, '매단 간판(와인 →)'),
        (300, -14.2, '매단 간판(좌석 광장 · 한상마루 푸드홀)'), (287.0, 6.6, '매단 간판(영화관 에스컬 내리는 곳)'), (300, 16.6, '매단 간판(디저트·베이커리)'),
        (288.0, -45.8, '매단 간판(화장실 A·EV)'), (312.0, -45.8, '매단 간판(화장실 B·EV)')]
BOARD = [(287.8, -49.2, '층 안내도'), (312.2, -49.2, '층 안내도'), (272.6, -12.4, '층 안내도'), (327.4, -12.4, '층 안내도'), (300, 12.8, '층 안내도'),
         (281.0, -46.4, '피난 안내도'), (319.0, -46.4, '피난 안내도'), (271.2, -5.6, '피난 안내도'), (328.8, -5.6, '피난 안내도'),
         (288.8, 17.4, '피난 안내도'), (311.2, 17.4, '피난 안내도'), (269.3, -30.2, '피난 안내도'), (330.7, -30.2, '피난 안내도')]
SIGNS = []
for rid, s in FRONT.items():
    m = s.interpolate(.5, normalized=True); SIGNS.append((m.x, m.y, SP[rid]['n']))


# ---------- 계단·EV·에스컬 그림 ----------
def draw_stair(ax, rid, sc):
    g = SP[rid]['g']; x0, z0, x1, z1 = g.bounds
    ds = [d for d in DOORS if d['room'] == rid]
    dc = ds[0]['c'] if ds else (x0, z0)
    if (x1 - x0) >= (z1 - z0):
        a_end = x0 if abs(dc[0] - x0) < abs(dc[0] - x1) else x1; sgn = 1 if a_end == x0 else -1; L = x1 - x0; W = z1 - z0
        Pt = lambda s, u: (a_end + sgn * s, z0 + u)
    else:
        a_end = z0 if abs(dc[1] - z0) < abs(dc[1] - z1) else z1; sgn = 1 if a_end == z0 else -1; L = z1 - z0; W = x1 - x0
        Pt = lambda s, u: (x0 + u, a_end + sgn * s)
    l1, l2 = 1.3, 1.3
    s = l1
    while s <= L - l2 + 1e-6:
        (ax_, az_), (bx_, bz_) = Pt(s, .15), Pt(s, W - .15); ax.plot([ax_, bx_], [az_, bz_], color='#424242', lw=.5, zorder=4); s += .28
    (ax_, az_), (bx_, bz_) = Pt(l1, W / 2), Pt(L - l2, W / 2); ax.plot([ax_, bx_], [az_, bz_], color='#212121', lw=1.6 * sc ** .5, zorder=4)
    for u, a, b, t in ((W / 4, l1 + .2, L - l2 - .2, 'UP 1층'), (3 * W / 4, L - l2 - .2, l1 + .2, 'DN B2')):
        ax.annotate('', xy=Pt(b, u), xytext=Pt(a, u), arrowprops=dict(arrowstyle='-|>', color='#B71C1C', lw=1.0, mutation_scale=8), zorder=5)
        p = Pt((l1 + L - l2) / 2, u)
        if sc > 1.2: T(ax, p[0], p[1], t, 6, '#B71C1C', 'bold', 6, True, rot=0)


def draw_ev(ax, rid):
    g = SP[rid]['g']; x0, z0, x1, z1 = g.bounds
    ds = [d for d in DOORS if d['room'] == rid and d['kind'] == 'ev']
    boxes = [g.bounds]
    if len(ds) == 2:
        tx, tz = ds[0]['t']
        if abs(tx) > abs(tz): xm = (x0 + x1) / 2; boxes = [(x0, z0, xm, z1), (xm, z0, x1, z1)]
        else: zm = (z0 + z1) / 2; boxes = [(x0, z0, x1, zm), (x0, zm, x1, z1)]
    for (a, b, c, d) in boxes:
        ax.plot([a + .2, c - .2], [b + .2, d - .2], color='white', lw=.6, zorder=4); ax.plot([a + .2, c - .2], [d - .2, b + .2], color='white', lw=.6, zorder=4)
        ax.plot([a + .2, c - .2, c - .2, a + .2, a + .2], [b + .2, b + .2, d - .2, d - .2, b + .2], color='#BDBDBD', lw=.4, zorder=4)


def draw_esc(ax, sc):
    for k in ('ESC-W', 'ESC-E'):
        x0, z0, x1, z1 = ESC[k].bounds; P(ax, ESC[k], '#9E9E9E', '#212121', .7, 3, '////')
        cx = (x0 + x1) / 2
        ax.plot([cx, cx], [z0 + .2, z1 - .2], color='#212121', lw=.8, zorder=3)
        ax.annotate('', xy=(cx - .95, z1 - 1), xytext=(cx - .95, z0 + 1), arrowprops=dict(arrowstyle='-|>', color='#FFEB3B', lw=2.0, mutation_scale=12), zorder=13)
        ax.annotate('', xy=(cx + .95, z0 + 1), xytext=(cx + .95, z1 - 1), arrowprops=dict(arrowstyle='-|>', color='white', lw=2.0, mutation_scale=12), zorder=13)
    x0, z0, x1, z1 = ESC['ESC-C'].bounds; P(ax, ESC['ESC-C'], '#9E9E9E', '#212121', .7, 3, '////')
    ax.annotate('', xy=(x0 + .8, (z0 + z1) / 2), xytext=(x1 - .8, (z0 + z1) / 2), arrowprops=dict(arrowstyle='-|>', color='white', lw=2.0, mutation_scale=12), zorder=13)
    P(ax, ESC['ESC-C2'], 'none', '#C62828', 1.0 * sc ** .5, 13, None, (0, (4, 2)))
    for i, L in enumerate(FX.LAND):
        P(ax, L, 'none', '#C62828' if i else '#2E7D32', .9 * sc ** .5, 13, None, (0, (2, 2)))


def draw_doors(ax, sc):
    for d in DOORS:
        cx, cz = d['c']; tx, tz = d['t']; nx, nz = d['n']; w = d['w']; k = d['kind']
        a = (cx - tx * w / 2, cz - tz * w / 2); b = (cx + tx * w / 2, cz + tz * w / 2)
        if k in ('swing', 'double'):
            col = '#C62828' if d['fire'] else '#1565C0'
            leaves = [(a, (tx, tz), w)] if k == 'swing' and d['hinge'] < 0 else [(b, (-tx, -tz), w)] if k == 'swing' else [(a, (tx, tz), w / 2), (b, (-tx, -tz), w / 2)]
            for h, v, r in leaves:
                ax.plot([h[0], h[0] + nx * r], [h[1], h[1] + nz * r], color=col, lw=1.0 * sc ** .5, zorder=12)
                a1 = math.degrees(math.atan2(v[1], v[0])); a2 = math.degrees(math.atan2(nz, nx))
                if (a2 - a1) % 360 > 180: a1, a2 = a2, a1
                ax.add_patch(Arc(h, 2 * r, 2 * r, theta1=a1, theta2=a2, color=col, lw=.6 * sc ** .5, zorder=12))
        elif k == 'slide':
            ax.plot([a[0], b[0]], [a[1], b[1]], color='#2E7D32', lw=2.2 * sc ** .5, zorder=12)
        elif k == 'ev':
            ax.plot([a[0], b[0]], [a[1], b[1]], color='#F9A825', lw=2.6 * sc ** .5, zorder=12, solid_capstyle='butt')
        elif k == 'open':
            ax.plot([a[0], b[0]], [a[1], b[1]], color='#D81B60', lw=1.3 * sc ** .5, ls=(0, (2, 1.5)), zorder=12)


def draw(ax, view, sc, ceiling=False):
    P(ax, ALL, '#FAFAF7', 'none', 0, 0)
    fk = (lambda k: ('#FFFFFF', None))
    P(ax, RING, '#FFFFFF' if ceiling else FLOOR['ring'][0], 'none', 0, 1)
    P(ax, EC, '#FFFFFF' if ceiling else FLOOR['ring'][0], 'none', 0, 1)
    P(ax, CORR, '#FFFFFF' if ceiling else FLOOR['cor'][0], 'none', 0, 1)
    if not ceiling:
        for k, g in OPENA.items(): P(ax, g, FLOOR['plaza'][0], 'none', 0, 1, FLOOR['plaza'][1])
        ax.plot(*zip(*[(x, -45.8) for x in (268.5, 331.5)]), color='#FBC02D', lw=0) if False else None
    for k, v in SP.items():
        if v['k'] in CORE_KIND: continue
        f = FLOOR[floor_key(k, v)]
        P(ax, v['g'], '#FFFFFF' if ceiling else f[0], 'none', 0, 1, None if ceiling else (f[1] or None))
    for k, v in SP.items():
        kk = v['k']
        if kk == 'stair': P(ax, v['g'], '#E0E0E0', 'none', 0, 2)
        elif kk == 'ev': P(ax, v['g'], '#616161', 'none', 0, 2)
        elif kk == 'pipe': P(ax, v['g'], '#BDBDBD', 'none', 0, 2, 'xxx')
    draw_esc(ax, sc)
    P(ax, WALLS, '#212121', 'none', 0, 8)
    for o in OPENS:
        q = o['seg']
        if o['kind'] == 'glass':
            ax.plot(*q.xy, color='#00ACC1', lw=2.8 * sc ** .5, zorder=9, solid_capstyle='butt'); ax.plot(*q.xy, color='white', lw=.8 * sc ** .5, zorder=9)
        else:
            ax.plot(*q.xy, color='#D81B60', lw=1.3 * sc ** .5, ls=(0, (2, 1.5)), zorder=9)
    draw_doors(ax, sc)
    for k, v in SP.items():
        if v['k'] == 'stair': draw_stair(ax, k, sc)
        elif v['k'] == 'ev': draw_ev(ax, k)
    if not ceiling:
        for f in FX.FIX:
            if f['g'].is_empty or f['t'] == 'none': continue
            fc, ec = FC[f['t']]
            ls = '--' if f['t'] in DASH else '-'
            z = 14 if f['t'] not in ('staff', 'chair', 'seat', 'toilet', 'pos', 'grab') else 15
            if f['t'] in ('person', 'walker'): z = 16
            if f['t'] == 'poster': z = 16
            if f['t'] in ('menu', 'hood'): z = 17
            lw = .45 if f['t'] not in DASH else .7
            if f['t'] == 'park': P(ax, f['g'], 'none', '#FFFFFF', .8, 14); continue
            P(ax, f['g'], fc, ec, lw, z, None, ls)
    # 소방
    for l in FR.SHUT: ax.plot(*l.xy, color='#D32F2F', lw=1.4 * sc ** .5, ls=(0, (4, 2)), zorder=19)
    for p in FR.SPR: ax.plot(p.x, p.y, 'o', ms=1.6 * sc, mfc='#D32F2F', mec='none', zorder=20)
    for p in FR.DET: ax.plot(p.x, p.y, '^', ms=2.6 * sc, mfc='none', mec='#6A1B9A', mew=.6, zorder=20)
    for p in FR.EMG: ax.plot(p.x, p.y, 's', ms=2.4 * sc, mfc='#FFF176', mec='#F57F17', mew=.5, zorder=20)
    for d in FR.EXITS: ax.plot(d['c'][0], d['c'][1], 's', ms=3.4 * sc, mfc='#1E9E55', mec='#0B5E2C', mew=.5, zorder=21)
    if True:
        for p in FR.EXT: ax.plot(p.x, p.y, 'D', ms=3.0 * sc, mfc='#E53935', mec='#7F0000', mew=.5, zorder=21)
        for p in FR.HYD: ax.plot(p.x, p.y, 'h', ms=5.0 * sc, mfc='white', mec='#B71C1C', mew=1.0, zorder=21)
    else:
        cols = ['#8E24AA', '#3949AB', '#00897B', '#F4511E', '#6D4C41', '#C0CA33', '#D81B60', '#1E88E5', '#43A047', '#757575', '#FB8C00']
        for i, (n, g, a) in enumerate(FR.ZONES):
            for q in polys(g):
                P(ax, q, 'none', cols[i % len(cols)], 1.4 * sc ** .5, 23, None, (0, (6, 3)))
        for p in FR.EXT + FR.HYD: pass


def draw_lights(ax, sc):
    for kind, g in FR.LIGHTS:
        if g is None: continue
        if kind == 'dl': ax.plot(g.x, g.y, 'o', ms=3.2 * sc, mfc='#FFE6C7', mec='#8D6E63', mew=.5, zorder=22)
        elif kind == 'pend': ax.plot(g.x, g.y, 'o', ms=6 * sc, mfc='#FFCC80', mec='#E65100', mew=.6, zorder=22)
        elif kind == 'panel': ax.plot(g.x, g.y, 's', ms=4 * sc, mfc='#E3F2FD', mec='#1565C0', mew=.5, zorder=22)
        elif kind == 'tube': ax.plot([g.x - .6, g.x + .6], [g.y, g.y], color='#1565C0', lw=1.4 * sc, zorder=22)
        elif kind == 'lin_h': ax.plot([g.x - .9, g.x + .9], [g.y, g.y], color='#FB8C00', lw=1.6 * sc, zorder=22)
        elif kind == 'lin_v': ax.plot([g.x, g.x], [g.y - .9, g.y + .9], color='#FB8C00', lw=1.6 * sc, zorder=22)
        elif kind == 'line': ax.plot(*g.xy, color='#FB8C00', lw=1.2 * sc, zorder=22)
        elif kind == 'cove': ax.plot(*g.xy, color='#FFB74D', lw=1.0 * sc, ls=(0, (3, 1)), zorder=22)


def M_(m, **k): return Line2D([], [], marker=m, ls='', **k)


LEG_PLAN = [Patch(fc='#212121', label='벽 (방 0.2 m · 바깥 곡벽·흙막이 0.4 m)'), Line2D([], [], color='#00ACC1', lw=3, label='유리 앞면'),
            Line2D([], [], color='#D81B60', ls='--', lw=1.5, label='트인 입구 (매장 앞면, 문짝 없음)'),
            Line2D([], [], color='#1565C0', lw=1, label='여닫이 문 0.9~1.0 m + 여는 방향 호'), Line2D([], [], color='#C62828', lw=1, label='방화문 (계단·부속실·승강장·뒷문) + 호'),
            Line2D([], [], color='#2E7D32', lw=2.5, label='자동 미닫이 (장애인 화장실)'), Line2D([], [], color='#F9A825', lw=3, label='EV 문'),
            Patch(fc='#616161', label='EV (흰 X = 1대)'), Patch(fc='#E0E0E0', ec='#424242', label='계단 (디딤판 0.28 m + 오르내림 화살표)'),
            Patch(fc='#BDBDBD', hatch='xxx', label='설비 샤프트 DS·PS'),
            Patch(fc='#9E9E9E', hatch='////', label='에스컬 (노랑 = 1층으로 올라감, 흰 = 1층에서 내려옴)'),
            Line2D([], [], color='#C62828', ls='--', lw=1.2, label='영화관 에스컬 3 m 동쪽으로 옮긴 안 (점선)'),
            Line2D([], [], color='#2E7D32', ls=':', lw=1.2, label='영화관 에스컬 내리는 곳 3 m 비움'),
            Patch(fc='#A1887F', ec='#4E342E', label='벽 선반·벽 진열장'), Patch(fc='#D7CCC8', ec='#4E342E', label='섬 진열대'),
            Patch(fc='#B2EBF2', ec='#006064', label='오픈 냉장 진열대 (벽)'), Patch(fc='#80DEEA', ec='#006064', label='평형 오픈 냉장 섬'),
            Patch(fc='#90CAF9', ec='#0D47A1', label='유리문 냉동 다단'), Patch(fc='#E1F5FE', ec='#0277BD', label='얼음 진열대·대면 얼음 쇼케이스'),
            Patch(fc='#4FC3F7', ec='#01579B', label='활어 수조'), Patch(fc='#FFAB91', ec='#BF360C', label='온장 쇼케이스'),
            Patch(fc='#E0F7FA', ec='#00838F', label='유리 쇼케이스'), Patch(fc='#AED581', ec='#33691E', label='과일·채소 섬'),
            Patch(fc='#FFE082', ec='#8D6E00', label='양면 곤돌라 (한쪽 1칸)'), Patch(fc='#FFCC80', ec='#E65100', label='계산대 사이 낮은 진열대'),
            Patch(fc='#A0525F', ec='#4A0D24', label='와인 벽장·와인 섬'), Patch(fc='#5D4037', label='정온 와인 셀러장'),
            Patch(fc='#FFE0B2', ec='#E65100', label='빵 진열 탁자'), Patch(fc='#CE93D8', ec='#4A148C', label='시식대·시음 카운터'),
            Patch(fc='#6D4C41', label='계산대·주문 카운터·데스크'), Patch(fc='none', ec='#C62828', ls='--', label='줄 서는 자리'),
            M_('o', mfc='#1E88E5', mec='#0D47A1', ms=8, label='직원 서는 자리'), M_('o', mfc='#FF7043', mec='#BF360C', ms=7, label='손님 (앉은·줄 선)'),
            M_('o', mfc='#66BB6A', mec='#1B5E20', ms=7, label='걷는 손님'), M_('o', mfc='#90CAF9', mec='#0D47A1', ms=6, label='직원 의자·손님 의자'),
            Patch(fc='none', ec='#1E88E5', ls='--', label='직원 자리·직원 길'), M_('o', mfc='#FFD54F', mec='#E65100', ms=8, label='포스터·제품 빛상자'),
            Patch(fc='#424242', label='레인지·웍·철판 (뜨거운 줄)'), Patch(fc='#757575', label='튀김기·면 솥'), Patch(fc='#CFD8DC', ec='#455A64', label='작업대'),
            Patch(fc='#90A4AE', ec='#263238', label='싱크·식기 세척기'), Patch(fc='#E0F2F1', ec='#004D40', label='업소용 냉장고'),
            Patch(fc='none', ec='#757575', ls='--', label='후드 (천장 아래)'), Patch(fc='none', ec='#6A1B9A', ls='--', label='메뉴판·전광 띠 (위에 매달림, 빛상자)'),
            Patch(fc='#BDBDBD', ec='#424242', label='탁자'), Patch(fc='#1F3A6B', label='손님 의자·소파'), Patch(fc='#ECEFF1', ec='#546E7A', ls='--', label='카트·유모차 보관 줄'),
            Patch(fc='#F5F5F5', ec='#616161', label='화장실 칸'), Patch(fc='#E3F2FD', ec='#1565C0', label='세면대'), Patch(fc='#212121', label='칸막이·나눔벽'),
            Patch(fc='#B3E5FC', ec='#01579B', label='작은 방 (수유 칸·워크인 냉장)'), Patch(fc='#90A4AE', ec='#37474F', label='물품 보관함·사물함'),
            Patch(fc='#BCAAA4', ec='#4E342E', label='랙·선반 (창고)'), Patch(fc='#111111', label='키오스크'), Patch(fc='#B0BEC5', ec='#37474F', label='기계 (제빙기·자판기·저울)'),
            M_('o', mfc='#D32F2F', mec='none', ms=4, label='스프링클러 (3.08 m 격자)'), M_('^', mfc='none', mec='#6A1B9A', ms=6, label='연기 감지기 (6.16 m)'),
            M_('s', mfc='#FFF176', mec='#F57F17', ms=6, label='비상조명 (복도 10 m마다)'), M_('s', mfc='#1E9E55', ms=7, label='피난구 유도등 (문 위)'),
            M_('D', mfc='#E53935', ms=6, label='소화기 (보행 20 m 안)'), M_('h', mfc='white', mec='#B71C1C', ms=9, label='옥내소화전 + 발신기·경종 (보행 25 m)'),
            Line2D([], [], color='#D32F2F', ls='--', lw=1.5, label='방화셔터 줄 (에스컬 둘레 1 m, 세 면)'),
            M_('s', mfc='#FFFFFF', mec='#6A1B9A', ms=8, label='간판 자리 (매장 앞면 가운데)'), M_('v', mfc='#6A1B9A', ms=8, label='천장 매단 간판'),
            M_('P', mfc='#00897B', ms=8, label='안내도 (층·피난)'), Line2D([], [], color='#00695C', lw=1, label='치수선 (m)')]
for k, (fc, h, lab) in FLOOR.items(): LEG_PLAN.append(Patch(fc=fc, hatch=h or None, ec='#555', label='바닥: ' + lab))
LEG_CEIL = [M_('o', mfc='#FFE6C7', mec='#8D6E63', ms=7, label='다운라이트 Ø0.15 (매장)'), Line2D([], [], color='#FB8C00', lw=3, label='선형 등 1.8 m (복도 4.25 m 간격)'),
            Line2D([], [], color='#FB8C00', lw=1.5, label='선형 등 줄 (마켓 통로 위 3.0 m 간격)'), M_('o', mfc='#FFCC80', mec='#E65100', ms=9, label='펜던트 (좌석 광장 3.6 m)'),
            Line2D([], [], color='#FFB74D', lw=1.5, ls='--', label='둘레 간접등 (EV 홀·부속실·화장실)'),
            M_('s', mfc='#E3F2FD', mec='#1565C0', ms=8, label='평판 등 0.6×0.6 (주방·뒤 공간·직원 복도)'), Line2D([], [], color='#1565C0', lw=2, label='LED 직관등 (주차장 6 m)'),
            M_('o', mfc='#D32F2F', mec='none', ms=4, label='스프링클러 3.08 m (EV·계단·에스컬 빈 곳 뺌)'), M_('^', mfc='none', mec='#6A1B9A', ms=6, label='연기 감지기 6.16 m'),
            M_('s', mfc='#FFF176', mec='#F57F17', ms=6, label='비상조명 (복도 10 m마다)'), M_('s', mfc='#1E9E55', ms=7, label='피난구 유도등 (계단·부속실·승강장·뒷문 위)'),
            M_('D', mfc='#E53935', ms=6, label='소화기 (보행 20 m 안, 벽 아래쪽)'), M_('h', mfc='white', mec='#B71C1C', ms=9, label='옥내소화전 + 발신기·경종 (보행 25 m)'),
            Line2D([], [], color='#D32F2F', ls='--', lw=1.5, label='방화셔터 줄'), Line2D([], [], color='#8E24AA', ls='--', lw=1.5, label='제연구역 경계 (1,000 ㎡ 이하, 색마다 1구역)')]


def labels(ax, view, sc, ceiling=False, zoom=False):
    x0, x1, z0, z1 = view
    inside = lambda x, z: x0 + .5 < x < x1 - .5 and z0 + .5 < z < z1 - .5
    place = {'B1-12': (300, -36.0), 'B1-13': (306.85, -55.0), 'B1-05': (293.15, -55.0), 'B1-48': (300, -54.0), 'B1-21': (330.0, 3.0), 'B1-22': (321.0, 25.0),
             'B1-03': (273.6, -46.9), 'B1-04': (326.4, -46.9), 'B1-07': (273.4, -38.0), 'B1-09': (326.6, -38.0), 'B1-10': (266.0, -21.0),
             'B1-11': (330.0, -25.2), 'B1-23': (296.5, 27.2), 'B1-24': (303.5, 27.2), 'B1-19': (276.9, 20.9), 'B1-20': (282.6, 22.4)}
    for n, v in SP.items():
        g = v['g']; p = g.representative_point() if not g.centroid.within(g) else g.centroid
        x, z = place.get(n, (p.x, p.y))
        if not inside(x, z): continue
        core = v['core']
        if zoom: txt = (n + '\n' + (v['n'] if g.area > 40 else short(v['n'].split('·')[-1].strip()))) if not core else n.replace('.', ' ')
        else: txt = n + ('\n' + short(v['n']) if not core and g.area > 60 else '') if not core else n.split('.')[1] if '.' in n else n
        fs = (9 if g.area > 100 else 7.5 if g.area > 40 else 6.5) if zoom else (6.5 if g.area > 150 else 5)
        T(ax, x, z, txt, fs, '#B00020' if not core else '#0D47A1', 'bold', 35, True, alpha=.85)
    for k, g in OPENA.items():
        c = g.centroid
        if inside(c.x, c.y - 5): T(ax, c.x, -3.0 if zoom else -4.5, k.split(' (')[0].replace('(', '\n('), 10 if zoom else 7, '#7A5A00', 'bold', 35, True, alpha=.8)
    for nm, k in (('ESC-W ↑1층', 'ESC-W'), ('ESC-E ↑1층', 'ESC-E'), ('ESC-C 영화관 로비 → B1', 'ESC-C')):
        p = ESC[k].centroid
        if inside(p.x, p.y): T(ax, p.x, p.y, nm, 8 if zoom else 6, '#0D47A1', 'bold', 36, True, rot=90 if k != 'ESC-C' else 0)
    p = ESC['ESC-C2'].centroid
    if zoom and inside(p.x, p.y + 1.9): T(ax, p.x + 1.5, p.y + 1.9, '3 m 동쪽으로 옮긴 경우 (점선)', 7, '#C62828', z_=36, box_=True)
    if not ceiling:
        for x, z, t in SIGNS:
            if inside(x, z): ax.plot(x, z, 's', ms=5 * sc ** .6, mfc='white', mec='#6A1B9A', mew=1.2, zorder=33)
        for x, z, t in HANG:
            if inside(x, z): ax.plot(x, z, 'v', ms=6 * sc ** .6, mfc='#6A1B9A', mec='k', mew=.4, zorder=33)
        for x, z, t in BOARD:
            if inside(x, z): ax.plot(x, z, 'P', ms=6 * sc ** .6, mfc='#00897B', mec='k', mew=.4, zorder=33)
        if zoom:
            for x, z, t in HANG:
                if inside(x, z): T(ax, x, z + .8, t, 6.5, '#4A148C', z_=34)
            for x, z, t in BOARD:
                if inside(x, z): T(ax, x, z + .7, t, 6, '#004D40', z_=34)
            grp = collections.defaultdict(list)
            for f in FX.FIX:
                if f['t'] in ('person', 'walker', 'chair', 'seat', 'staff', 'table', 'toilet', 'urinal', 'wcstall', 'park', 'pos', 'grab', 'turn', 'none', 'partition') or not f['n']: continue
                grp[(f['sp'], f['n'])].append(f['g'])
            for (sp_, n), gs in grp.items():
                cx = sum(g.centroid.x for g in gs) / len(gs); cz = sum(g.centroid.y for g in gs) / len(gs)
                g = min(gs, key=lambda q: q.centroid.distance(Point(cx, cz)))
                c = g.centroid
                if not inside(c.x, c.y): continue
                t = n + (' ×%d' % len(gs) if len(gs) > 1 else '')
                T(ax, c.x, c.y, t, 5.6, '#3E2723', z_=34, box_=True, alpha=.7)
            for d in DOORS:
                if inside(*d['c']) and d['kind'] in ('swing', 'double', 'slide') and d['fire']:
                    pass
    for d in DIMS:
        x1_, z1_, x2_, z2_, off, t = d
        if inside(x1_, z1_) and inside(x2_, z2_): dim(ax, x1_, z1_, x2_, z2_, off, t, 7 if zoom else 5.5)


def fig(view, title, fname, ceiling=False, zoom=False):
    x0, x1, z0, z1 = view; w = x1 - x0; h = z1 - z0
    sc = 84 / w
    W = 16; Hh = W * h / w + .2
    f = plt.figure(figsize=(W + 7.5, max(Hh, 10) + 1.2))
    ax = f.add_axes([0.01, 0.02, W / (W + 7.5), (Hh / (max(Hh, 10) + 1.2)) * .97 if Hh >= 10 else .9])
    draw(ax, view, sc, ceiling)
    if ceiling: draw_lights(ax, max(sc, 1.0))
    labels(ax, view, max(sc, 1.6) if zoom else sc, ceiling, zoom)
    if ceiling:
        for n, g, a in FR.ZONES:
            c = g.representative_point()
            if x0 < c.x < x1 and z0 < c.y < z1: T(ax, c.x, c.y + (3 if 'B1' not in n else 0), '%s\n%d ㎡' % (n, a), 6.5, '#4A148C', 'bold', 37, True)
    ax.set_xlim(x0, x1); ax.set_ylim(z1, z0); ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([])
    for a in ax.texts:
        a.set_clip_on(True)
        if getattr(a, 'arrow_patch', None) is not None: a.arrow_patch.set_clip_on(True); a.arrow_patch.set_clip_box(ax.bbox)
    ax.text(x0 + .3, z0 + .3, '↑ 북쪽\n좌표 X(동+) Z(남+) m', fontsize=8, va='top', zorder=50, bbox=dict(fc='white', ec='k', lw=.5))
    f.suptitle(title, fontsize=15, weight='bold', y=.995)
    lax = f.add_axes([W / (W + 7.5) + .005, 0.02, 7.3 / (W + 7.5), 0.95]); lax.axis('off')
    H_ = max(Hh, 10) + 1.2; hs = LEG_CEIL if ceiling else LEG_PLAN
    fs_ = min(13, max(7, H_ * 72 * .9 / len(hs) / 1.75)); nc = 1
    if fs_ < 8: nc = 2; fs_ = min(8, H_ * 72 * .9 / ((len(hs) + 1) // 2) / 1.75)
    lax.legend(handles=hs, loc='upper left', fontsize=fs_, ncol=nc, frameon=True, title='범례', title_fontsize=11,
               handlelength=2.2, labelspacing=.5)
    f.savefig(OUT + fname, dpi=130); plt.close(f)


VIEWS = [((250, 378, -82, 72), 'B1 지하 1층 전체 평면 (새 평면 · 1층 19.9 v5 위층 맞춤) — 건물 + 건물 밖 직원 구역', '도면_01_B1전체.png'),
         ((256, 284, -50, 20), '확대 ① 서쪽 — 물비늘 수산·손질실 · W2/W1 코어 · 물품 보관함 · ESC-W · 푸드홀 주방 1~5', '도면_02_서쪽.png'),
         ((316, 344, -50, 20), '확대 ② 동쪽 — 오늘찬 델리·반찬 조리실 · E2/E1 코어 · 수유실 · ESC-E · CAVELIAN 와인', '도면_03_동쪽.png'),
         ((262, 338, -66, -40), '확대 ③ 북쪽 띠 — 화장실 A/B · A/B 코어 · EV 홀 · 한결 발효식품·다온 차·건강식품 · 마켓 보충 창고 · 화물 EV', '도면_04_북쪽.png'),
         ((262, 338, 12, 36), '확대 ④ 남쪽 — S 코어 · 보드레 과자점 · CRÉMOLLE · 밀결 베이커리·커피 · 주방 6·7', '도면_05_남쪽.png'),
         ((277, 323, -47, -13), '확대 ⑤ 마켓 — 푸른장 마켓 (한 매장 · 유리 앞면 · 입구 서·동 · 출구 남쪽 · 섬 같은 크기·간격)', '도면_06_마켓.png'),
         ((276, 324, -16, 20), '확대 ⑥ 좌석 광장 — 먹거리 팝업 줄 16칸(북쪽 띠) · 바둑판 식탁 · 영화관 에스컬 ESC-C 내리는 곳(두 자리)', '도면_07_좌석광장.png')]


def number_map():
    f = plt.figure(figsize=(10, 12.5)); ax = f.add_axes([0.02, 0.02, 0.96, 0.92])
    P(ax, ALL, '#FAFAF7', 'none', 0, 0); P(ax, RING, FLOOR['ring'][0], 'none', 0, 1); P(ax, EC, FLOOR['ring'][0], 'none', 0, 1); P(ax, CORR, FLOOR['cor'][0], 'none', 0, 1)
    for k, g in OPENA.items(): P(ax, g, FLOOR['plaza'][0], '#C9A86A', .5, 1)
    for k, v in SP.items():
        c = '#616161' if v['k'] in ('ev',) else '#E0E0E0' if v['k'] == 'stair' else FLOOR[floor_key(k, v)][0]
        P(ax, v['g'], c, '#212121', .6, 2)
    for k, g in ESC.items():
        if k != 'ESC-C2': P(ax, g, '#9E9E9E', '#212121', .5, 3, '////')
    P(ax, ESC['ESC-C2'], 'none', '#C62828', .8, 3, None, '--')
    P(ax, FP.exterior.buffer(.3), '#000', 'none', 0, 4)
    place = {'B1-12': (300, -32), 'B1-13': (306.85, -54), 'B1-05': (293.15, -54), 'B1-48': (300, -52), 'B1-21': (329.5, 4), 'B1-22': (320.5, 22), 'B1-19': (277.6, 20.6), 'B1-20': (281.8, 21.5),
             'B1-03': (272.1, -51), 'B1-04': (327.9, -51), 'B1-23': (296.5, 25), 'B1-24': (303.5, 25)}
    for k, v in SP.items():
        g = v['g']; p = g.representative_point() if not g.centroid.within(g) else g.centroid
        x, z = place.get(k, (p.x, p.y))
        if v['core']:
            T(ax, x, z, k.split('.')[0] + '\n' + k.split('.')[1], 5, 'white' if v['k'] == 'ev' else '#0D47A1', 'bold', 6)
        else:
            fs = 15 if g.area > 200 else 11 if g.area > 60 else 8
            T(ax, x, z, k.replace('B1-', ''), fs, '#B00020', 'bold', 6)
    for k, g in OPENA.items():
        c = g.centroid; T(ax, c.x, c.y - 4, k.split()[0].replace('B1-', ''), 15, '#7A5A00', 'bold', 6)
    for nm, k in (('ESC-W', 'ESC-W'), ('ESC-E', 'ESC-E'), ('ESC-C', 'ESC-C')):
        c = ESC[k].centroid; T(ax, c.x, c.y, nm, 6, '#0D47A1', 'bold', 7, True, rot=90 if k != 'ESC-C' else 0)
    ax.set_xlim(250, 378); ax.set_ylim(72, -82); ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([])
    f.suptitle('B1 공간 번호 (숫자 = B1-번호, 파랑 = 코어)', fontsize=14, weight='bold')
    f.savefig(OUT + 'B1_공간번호.png', dpi=130); plt.close(f)


# ---------- 집기수.json ----------
SELL = ('shop', 'stall')


def write_counts():
    import math as m_
    out = {}
    ids = [k for k in SP if not SP[k]['core']] + ['B1-25', 'B1-26']
    for rid in ids:
        c, tot, occ, area = FX.count_space(rid)
        if not c: continue
        name = SP[rid]['n'] if rid in SP else [k for k in OPENA if k.startswith(rid)][0].split(' ', 1)[1]
        kind = SP[rid]['k'] if rid in SP else 'plaza'
        d = dict(name=name, kind=kind, area_m2=area, fixtures=dict(c), total=tot, density=round(tot / area, 3), floor_occupancy=round(occ / area, 3))
        if kind in SELL:
            need = m_.ceil(.341 * area); d['min_required'] = need
            ok = d['density'] >= .341 or d['floor_occupancy'] >= .24
            d['verdict'] = 'O' if ok else 'X'
            if ok: d['reason'] = ('밀도 %.3f ≥ 0.341' % d['density']) if d['density'] >= .341 else ('밀도 %.3f < 0.341 이지만 점유율 %.2f ≥ 0.24' % (d['density'], d['floor_occupancy']))
            else: d['reason'] = '밀도 %.3f < 0.341 이고 점유율 %.2f < 0.24 (필요 %d개, 지금 %d개)' % (d['density'], d['floor_occupancy'], need, tot)
        else:
            d['verdict'] = '해당 없음(판매 공간 아님)'
        if rid in ('B1-25', 'B1-26'): d['tables'] = FX.SEATS[rid]
        if rid in FR.LSUM: d['조명'] = FR.LSUM[rid]
        out[rid] = d
    tot_lights = {k: v for k, v in FR.LSUM.items()}
    res = dict(설명='집기 수 = 진열 집기 + 계산대·주문 카운터 + 빛상자(메뉴판). 의자·탁자·직원·칸막이·줄 표시는 빼고 셈. 점유율 = 집기 바닥 넓이(의자·직원 뺌) ÷ 공간 넓이. 판정 O = 밀도 ≥ 0.341 또는 점유율 ≥ 0.24 (판매 공간만).',
               공간=out, 소방=FR.FIRE_COUNT, 제연구역=[dict(이름=n, 넓이_m2=a) for n, g, a in FR.ZONES], 조명=tot_lights)
    json.dump(res, open(OUT + '집기수.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    return res


# ---------- 겹침 검사 ----------
def check():
    bad = []
    solid = [f for f in FX.FIX if f['t'] not in FX.OVERLAY and f['t'] not in ('none', 'partition', 'park') and not f['g'].is_empty]
    W = WALLS
    escs = FX.U([ESC['ESC-W'], ESC['ESC-E'], ESC['ESC-C']])
    doors = FX.U([door_clear(d, .6) for d in DOORS if d['kind'] in ('swing', 'double')])
    for f in solid:
        g = f['g']
        if f['t'] in ('toilet', 'urinal', 'basin', 'grab', 'wcstall') and f['sp'] in ('B1-03', 'B1-04') or f['t'] in ('room',): a = 0
        else: a = g.intersection(W).area
        if a > .01: bad.append('벽 %s %s %.2f' % (f['sp'], f['n'], a))
        if g.intersection(escs).area > .01: bad.append('에스컬 %s %s' % (f['sp'], f['n']))
        if f['t'] not in ('staff', 'chair', 'seat') and g.intersection(doors).area > .02: bad.append('문 %s %s %.2f' % (f['sp'], f['n'], g.intersection(doors).area))
    from shapely.strtree import STRtree
    gs = [f['g'] for f in solid]; tr = STRtree(gs)
    for i, f in enumerate(solid):
        for j in tr.query(f['g']):
            if j <= i: continue
            o = solid[j]
            if {f['t'], o['t']} & {'staff', 'chair', 'seat'} and {f['t'], o['t']} & {'staff', 'chair', 'seat', 'table', 'toilet'}: pass
            if f['t'] in ('toilet', 'basin', 'urinal') or o['t'] in ('toilet', 'basin', 'urinal', 'poster') or f['t'] == 'poster': continue
            if 'wcstall' in (f['t'], o['t']) or 'room' in (f['t'], o['t']): continue
            a = f['g'].intersection(o['g']).area
            if a > .005: bad.append('겹침 %s %s × %s %.2f' % (f['sp'], f['n'], o['n'], a))
    return bad


if __name__ == '__main__':
    which = sys.argv[1:] or [str(i) for i in range(len(VIEWS) + 2)]
    for i, (v, t, fn) in enumerate(VIEWS):
        if str(i) in which: fig(v, t, fn, zoom=i > 0); print('그림', fn)
    if str(len(VIEWS)) in which: fig((250, 378, -82, 72), 'B1 지하 1층 천장도 (조명·소방·제연구역)', '도면_08_천장조명.png', ceiling=True); print('그림 도면_08_천장조명.png')
    if str(len(VIEWS) + 1) in which: number_map(); print('그림 B1_공간번호.png')
    r = write_counts()
    b = check()
    print('겹침·벽·문 검사', len(b)); [print(' ', x) for x in b[:80]]
    print(json.dumps(r['소방'], ensure_ascii=False))
