# 16층 정식 도면 v5c 그림 3장: 층 전체 / 서쪽 전망 카페 / 동쪽 전망 바 (모든 칸에 용도 글씨)
import json, math
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.patches import Polygon as MP, Rectangle, Circle
from shapely.geometry import Polygon, LineString, box
from shapely.ops import unary_union
FONT = '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
FONTB = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
fm.fontManager.addfont(FONT); fm.fontManager.addfont(FONTB)
plt.rcParams['font.family'] = fm.FontProperties(fname=FONT).get_name()
DIR = '/home/claude/review/16F_완성/정식도면/'
D = json.load(open(DIR + '16F_v5c_안.json'))
F = json.load(open('/home/claude/factory-sim/lab/gpt/a24/src/layout20/floor-16F.json'))
MX = 80.0; YW = 61.6; YK = 61.65
ZC = {'fnb': '#f6dcae', 'kitchen': '#cfe2f3', 'wc': '#ddd5ee', 'staff': '#ece6cf', 'wall': '#8a8a8a'}
CC = {'stair': '#c5e3c5', 'ev': '#c9c9c9', 'vest': '#dcebdc', 'shaft': '#a3a3a3', 'hall': '#f3eee2', 'wc': '#ddd5ee'}
REPLACED = {'16F-02', '16F-12', '16F-14', '16F-16', '16F-04', '16F-10'}
PL = Polygon(F['plate'][0])
def mir(pts): return [(MX - x, y) for x, y in pts]
def coords(g): return list(g.exterior.coords)
BAR = PL.intersection(unary_union([box(56, 57.7, 65.5, 63.8), box(65.5, 57.7, 76, YW)]))
CAFE = PL.intersection(unary_union([box(4, 57.7, 8, 62.6), box(8, 57.7, 12.1, 63.8), box(12.1, 57.7, 14.5, YW), box(14.5, 57.7, 18.4, 63.8), box(18.4, 57.7, 24, 61.7), box(20.9, 61.7, 24, 62.6)]))
TWE = [(65.5, YW), (67.9, YW), (67.9, 63.8), (65.5, 63.8)]
NEWROOMS = [  # (모양, 색, 이름, 글씨 자리, 크기 배율)
    (coords(BAR), '#f6dcae', '', None, 1),
    (coords(CAFE), '#f3e6cf', '', None, 1),
    ([(67.9, YK), (72, YK), (72, 63.8), (67.9, 63.8)], '#cfe2f3', '바 주방(줄임)\n4.1 × 2.15 m', (69.9, 62.7), 1),
    ([(72, YK), (75.99, YK), (75.99, 62.6), (72, 62.6)], '#d9d9d9', '바 창고(일자) 4.0 × 0.95 m', (74.0, 61.9), 0.8),
    ([(65.95, 60.7), (75.99, 60.7), (75.99, YK), (67.9, YK), (67.9, YW), (65.95, YW)], '#fff1d6', '', None, 1),
    (TWE, '#ddd5ee', '장애인·\n가족 화장실', (66.75, 63.4), 0.8),
    (mir(TWE), '#ddd5ee', '장애인·\n가족 화장실', (13.25, 63.4), 0.8),
    ([(18.4, 62.6), (24, 62.6), (24, 63.8), (18.4, 63.8)], '#cfe2f3', '카페 준비실', (22.3, 62.95), 0.9),
    ([(17.4, 61.7), (20.9, 61.7), (20.9, 62.6), (17.4, 62.6)], '#fff1d6', '', None, 1),
]

def draw_base(ax, fs=7, view=None):
    VB = box(*view) if view else None
    def lp(pg):
        g = pg.intersection(VB) if VB is not None else pg
        if g.is_empty or g.area < 0.3: return None
        return g.representative_point()
    ax.add_patch(MP(F['plate'][0], closed=True, fc='#ffffff', ec='black', lw=1.2, zorder=1))
    for c in F['cores']:
        ax.add_patch(MP(c[3], closed=True, fc=CC.get(c[0], '#ddd'), ec='black', lw=1.0, zorder=2))
    for zid, z in zip(F['zoneIDs'], F['zones']):
        if zid in REPLACED: continue
        ax.add_patch(MP(z[2][0], closed=True, fc=ZC.get(z[0], '#eee'), ec='black', lw=1.0, zorder=2))
    for pts, col, nm, at, k in NEWROOMS:
        ax.add_patch(MP(pts, closed=True, fc=col, ec='none', zorder=2))
    done = set()
    for c in F['cores']:
        pg = Polygon(c[3])
        if pg.area < 1 or c[0] == 'hall': continue
        p = lp(pg)
        if p is None: continue
        kk = (c[2], round(p.x))
        if kk in done: continue
        done.add(kk)
        ax.text(p.x, p.y, c[2], ha='center', va='center', fontsize=fs, zorder=9, clip_on=True, bbox=dict(fc='white', ec='none', alpha=0.75, pad=0.6))
    for zid, z in zip(F['zoneIDs'], F['zones']):
        if z[0] == 'wall' or zid in REPLACED or zid in ('16F-05', '16F-09', '16F-07', '16F-15'): continue
        p = lp(Polygon(z[2][0]))
        if p is None: continue
        ax.text(p.x, p.y, z[1], ha='center', va='center', fontsize=fs, zorder=9, clip_on=True, bbox=dict(fc='white', ec='none', alpha=0.75, pad=0.6))
    for pts, col, nm, at, k in NEWROOMS:
        if nm: ax.text(*at, nm, ha='center', va='center', fontsize=fs * 1.25 * k, weight='bold', zorder=10, clip_on=True,
                       bbox=dict(fc='white', ec='#888', alpha=0.85, boxstyle='round,pad=0.2'))

def draw_door(ax, w, lwk=1.0):
    ax_, ay = w['a']; bx, by = w['b']; L = math.hypot(bx - ax_, by - ay)
    ax.plot([ax_, bx], [ay, by], color='white', lw=5 * lwk, zorder=6, solid_capstyle='butt')
    if not w.get('sv'):
        ax.plot([ax_, bx], [ay, by], color='#b00000', lw=2.4 * lwk, ls=(0, (3, 1.5)), zorder=6.5, solid_capstyle='butt'); return
    vx, vy = w['sv']; ux, uy = (bx - ax_) / L, (by - ay) / L
    leaves = [((ax_, ay), (ux, uy), L)] if L <= 1.2 else [((ax_, ay), (ux, uy), L / 2), ((bx, by), (-ux, -uy), L / 2)]
    for (hx, hy), (dx, dy), l in leaves:
        ax.plot([hx, hx + vx * l], [hy, hy + vy * l], color='#b00000', lw=2.4 * lwk, zorder=6.5, solid_capstyle='butt')
        a0 = math.atan2(dy, dx); a1 = math.atan2(vy, vx); d = (a1 - a0 + math.pi) % (2 * math.pi) - math.pi
        ts = [a0 + d * k / 20 for k in range(21)]
        ax.plot([hx + l * math.cos(t) for t in ts], [hy + l * math.sin(t) for t in ts], color='#b00000', lw=1.0 * lwk, ls=(0, (2, 1.5)), zorder=6.5)

def draw_walls(ax, lwk=1.0):
    st = {'glass_ext': dict(c='#00a6ff', lw=5), 'glass_int': dict(c='#7fd3ff', lw=3), 'wall': dict(c='black', lw=2.2),
          'pass': dict(c='#ff8c00', lw=3.5, ls=(0, (2, 1)))}
    for w in D['walls']:
        if w['kind'] == 'door': continue
        s = st[w['kind']]
        ax.plot([w['a'][0], w['b'][0]], [w['a'][1], w['b'][1]], color=s['c'], lw=s['lw'] * lwk, ls=s.get('ls', '-'), zorder=6, solid_capstyle='butt')
    pl = LineString(F['plate'][0] + [F['plate'][0][0]])
    for b in [box(56, 57.7, 59.8, 61.0), box(20.2, 57.7, 24, 61.0), box(29.3, 76.9, 45.157, 78.1)]:
        g = pl.intersection(b)
        for ln in (g.geoms if hasattr(g, 'geoms') else [g]):
            if ln.length > 0:
                x, y = ln.xy; ax.plot(x, y, color='#00a6ff', lw=5 * lwk, zorder=6, solid_capstyle='butt')
    for w in D['walls']:
        if w['kind'] == 'door': draw_door(ax, w, lwk)

def chair_back(ax, b, face, col='#222'):
    x0, y0, x1, y1 = b
    seg = {'N': ([x0, x1], [y0, y0]), 'S': ([x0, x1], [y1, y1]), 'E': ([x0, x0], [y0, y1]), 'W': ([x1, x1], [y0, y1])}[face]
    ax.plot(*seg, color=col, lw=2.4, zorder=8, solid_capstyle='butt')

STY = {'table': ('#8b5a2b', '#4a2d10'), 'chair': ('#5a5a5a', '#222'), 'staffchair': ('#2e7d32', '#1b4d1e'),
       'ledge': ('#f2c14e', '#8a6a10'), 'counter': ('#a0522d', '#5a2a10'), 'shelf': ('#b9a684', '#5d4e30'),
       'equip': ('#4a78a8', '#1d3c5e'), 'locker': ('#9aa4ad', '#3b4248'), 'pass': ('#ffc27a', '#ff8c00'),
       'zone': ('#fff6c8', '#d4a000'), 'bench': ('#2b2a28', '#5b4636'), 'sofa': ('#7a2e2e', '#3a1010'),
       'bin': ('#5b4636', '#a88b5e'), 'kiosk': ('#1f3a93', '#0b1a4a'), 'flip': ('#d7a86e', '#b00000'), 'onc': ('#e8e0d0', '#5a2a10'), 'tablet': ('#111111', '#ffd54f'), 'sign': ('#e53935', '#8e0000'), 'wc': ('#ffffff', '#6a5a9a')}
def draw_objs(ax, lab=True, fs=5.5):
    for o in D['objs']:
        k = o['kind']
        if o['shape'] == 'poly':
            fc, ec = STY[k]; ax.add_patch(MP(o['pts'], closed=True, fc=fc, ec=ec, lw=0.8, zorder=7)); continue
        if o['shape'] == 'circ':
            x, y = o['c']
            if k == 'table':
                ax.add_patch(Circle((x, y), o['r'], fc='#8b5a2b', ec='#4a2d10', lw=1.0, zorder=7)); continue
            ax.add_patch(Circle((x, y), o['r'], fc='#2b2b2b', ec='#555', lw=1.0, zorder=7))
            ang = o.get('ang', {'N': math.pi / 2, 'S': -math.pi / 2, 'E': 0, 'W': math.pi}.get(o['face'], 0))
            ax.annotate('', xy=(x + 0.19 * math.cos(ang), y + 0.19 * math.sin(ang)), xytext=(x, y),
                        arrowprops=dict(arrowstyle='->', color='#7ecbff', lw=0.8), zorder=8)
            continue
        x0, y0, x1, y1 = o['box']; w, h = x1 - x0, y1 - y0
        if o.get('style') == 'arm':
            ax.add_patch(Rectangle((x0, y0), w, h, fc='#24304a', ec='#5b4636', lw=1.0, zorder=7))
        else:
            ax.add_patch(Rectangle((x0, y0), w, h, fc=STY[k][0], ec=STY[k][1], lw=0.8, hatch='////' if k == 'zone' else ('\\\\' if k == 'flip' else None), zorder=5 if k == 'zone' else 7))
        if k in ('bench', 'sofa'): chair_back(ax, o['box'], o['face'], '#e0c08a')
        if k in ('chair', 'staffchair'): chair_back(ax, o['box'], o['face'])
        if k == 'locker':
            for i in range(1, 8): yy = y0 + h * i / 8; ax.plot([x0, x1], [yy, yy], color='#3b4248', lw=0.6, zorder=8)
        if lab and o['label'] and k not in ('chair', 'table', 'sign', 'zone', 'tablet', 'onc', 'flip') or (lab and k == 'table' and o['room'] == '식당 창고·직원 휴게'):
            rot = 90 if h > w * 1.6 and h > 0.9 else 0
            col = 'white' if k in ('equip', 'counter', 'table', 'bench', 'sofa', 'bin', 'kiosk') else 'black'
            ax.text((x0 + x1) / 2, (y0 + y1) / 2, o['label'], ha='center', va='center', fontsize=fs, rotation=rot, color=col, zorder=9, clip_on=True)

def draw_aisles(ax, names):
    for a in D['aisles']:
        if not any(n in a['name'] for n in names): continue
        if 'poly' in a: ax.add_patch(MP(a['poly'], closed=True, fc='#7fb8ff', ec='#2f6fd0', alpha=0.25, lw=0.8, zorder=4))
        else:
            b = a['box']; ax.add_patch(Rectangle((b[0], b[1]), b[2] - b[0], b[3] - b[1], fc='#7fb8ff', ec='#2f6fd0', alpha=0.25, lw=0.8, zorder=4))

def T(ax, x, y, t, fs=9, col='black', bold=True, bg=True):
    ax.text(x, y, t, ha='center', va='center', fontsize=fs, weight='bold' if bold else 'normal', color=col, zorder=11, clip_on=True,
            bbox=dict(fc='white', ec='#888', alpha=0.85, boxstyle='round,pad=0.2') if bg else None)

def common_labels(ax, fs=9):
    T(ax, 40.0, 63.3, '통로(복도)', fs)
    T(ax, 59.6, 64.75, '통로(복도) — 피난 1.8 m', fs * 0.85); T(ax, 20.4, 64.75, '통로(복도) — 피난 1.8 m', fs * 0.85)
    T(ax, 70.0, 64.7, '뒤 통로', fs * 0.85); T(ax, 10.0, 64.7, '뒤 통로', fs * 0.85)
    T(ax, 73.2, 71.9, '식당 창고·\n직원 휴게(동)', fs * 0.85); T(ax, 6.8, 71.9, '식당 창고·\n직원 휴게(서)', fs * 0.85)
    T(ax, 37.3, 72.0, '전망 레스토랑 1 (106석)', fs * 1.1); T(ax, 47.65, 76.3, '주방 1(오픈형)', fs * 0.9)
    T(ax, 52.2, 76.6, '동쪽 EV 홀', fs * 0.85); T(ax, 27.8, 76.6, '서쪽 EV 홀', fs * 0.85)
    T(ax, 50.0, 61.3, '복도 대기(창가 벤치)', fs * 0.75, bold=False); T(ax, 30.0, 61.3, '복도 대기(창가 벤치)', fs * 0.75, bold=False)
    T(ax, 44.25, 71.6, '패스 앞\n1.5 m\n비움', fs * 0.7, '#2f6fd0', bold=False)
    T(ax, 49.45, 65.0, '주방 1 직원 뒷문(새)', fs * 0.7, '#b00000', bold=False)

def legend(fig, y=0.01, fs=9):
    t = ('범례:  파란 굵은 선 = 바깥 유리   하늘색 선 = 안쪽 유리   검은 선 = 벽   빨간 문짝+점선 호 = 여닫이 문(여는 쪽)   빨간 점선 = 미닫이 문   주황 점선 = 음식 내주는 오픈 선반   '
         '노란 띠 = 창가 선반   빨간 테 빗금 = 들어 올리는 카운터 판   진한 파랑 = 키오스크   작은 검은 네모(탁자 위) = 주문 단말   검은 동그라미(하늘색 화살표 = 보는 쪽) = 스툴   갈색 동그라미 = 둥근 탁자(지름 70 cm)   갈색 네모 = 탁자   회색 네모(굵은 쪽 = 등받이) = 의자   팥색 = 소파   '
         '남색 = 레스토랑 팔걸이 의자   초록 = 직원 의자   빗금 = 직원 서는 자리   파랑 칸 = 주방·설비   옅은 파랑 = 비워 두는 통로·줄 서는 곳')
    fig.text(0.01, y, t, fontsize=fs, va='bottom', wrap=True)

def scalebar(ax, x, y, fs=8):
    ax.plot([x, x + 2], [y, y], color='black', lw=3); ax.text(x + 1, y + 0.2, '2 m', ha='center', fontsize=fs)

def setup(ax, xl, yl, title, fs=13):
    ax.set_xlim(*xl); ax.set_ylim(*yl); ax.set_aspect('equal'); ax.axis('off')
    ax.set_title(title, fontsize=fs, weight='bold', fontproperties=fm.FontProperties(fname=FONTB, size=fs))

S = D['합계']
AIS = ('통로', '줄', '픽업', '비움', '자리 0.9', '주문하는', '문 앞', '사이', '서빙', '대변기', '직원 길')

def fig_all():
    fig, ax = plt.subplots(figsize=(30, 10.8))
    draw_base(ax, 7); draw_aisles(ax, ('창가 스툴', '서빙 길', '주문 줄', '패스 앞')); draw_walls(ax); draw_objs(ax, True, 4.6)
    common_labels(ax, 10)
    T(ax, 11.0, 59.15, f'서쪽 = 전망 카페 {S["카페"]}석', 15, '#8a3a00'); T(ax, 69.5, 59.15, f'동쪽 = 전망 바 {S["바"]}석', 15, '#8a3a00')
    scalebar(ax, 4.5, 77.4)
    setup(ax, (3.3, 76.7), (57.2, 78.6), '16층 정식 도면 v5c — 서쪽 전망 카페(v8 + 카운터 3.5 m·키오스크 2) · 가운데 전망 레스토랑 1(v4) · 동쪽 전망 바(v11 + 탁자 주문 단말)', 19)
    fig.text(0.5, 0.055, f'손님 자리: 카페 {S["카페"]} + 레스토랑 1 {S["레스토랑1"]} + 바 {S["바"]} = {S["카페"] + S["레스토랑1"] + S["바"]}석   (+ EV 홀 대기·복도 벤치 {S["EV홀"]}석, 직원 휴게 10+10)   |   '
             '가구 검사 0건 · 대칭(틀) 검사 0건 · ㄱ자 모서리 검사 0건', ha='center', fontsize=13, weight='bold')
    legend(fig, 0.008, 10)
    fig.subplots_adjust(left=0.005, right=0.995, top=0.95, bottom=0.09)
    fig.savefig(DIR + '16F_v5c_전체.png', dpi=130); plt.close(fig)

def fig_cafe():
    fig, ax = plt.subplots(figsize=(24, 13))
    draw_base(ax, 9, (3.6, 57.3, 26.4, 67.0)); draw_aisles(ax, AIS); draw_walls(ax, 1.3); draw_objs(ax, True, 8)
    T(ax, 6.0, 60.35, '구석 소파석 ×2 (8석)', 10, '#8a3a00')
    T(ax, 10.05, 61.7, '옛 주방 칸: 벽 소파 1줄 + 탁자 2 (8석)', 9.5, '#8a3a00')
    T(ax, 16.15, 62.35, '둥근 탁자 4 (7석)', 10, '#8a3a00')
    T(ax, 17.72, 60.15, '들어 올리는 판\n(직원 출입)\n앞 비움', 8, '#b00000')
    T(ax, 18.23, 61.92, '잔 반납 2단', 7, '#5a2a10', bold=False)
    T(ax, 21.58, 61.8, '키오스크 앞', 8, '#2f6fd0', bold=False); T(ax, 18.5, 60.55, '픽업 앞', 9, '#2f6fd0'); T(ax, 20.45, 61.0, '주문', 9, '#2f6fd0')
    T(ax, 19.8, 60.1, '주문 줄\n(2명 기다림)', 8.5, '#2f6fd0')
    T(ax, 23.3, 59.3, '키오스크 2대(서서 씀)\n= 입구 들어오자마자 왼쪽', 9, '#1f3a93')
    T(ax, 19.65, 62.15, '직원 서는 자리 0.9 m (3.5 m)', 9, bold=False)
    T(ax, 11.0, 59.15, f'창가 노란 선반 + 스툴 {S["카페_창가스툴"]}  ·  뒤 손님 통로 1.2 m (입구 → 서쪽 끝)', 11, '#2f6fd0')
    T(ax, 24.65, 61.8, '손님 문\n1.6 m', 10, '#b00000')
    T(ax, 21.0, 64.75, '통로(복도) — 피난 1.8 m', 11); T(ax, 10.0, 64.75, '뒤 통로', 10)
    T(ax, 13.3, 60.4, '새 둥근 탁자', 8, bold=False)
    T(ax, 23.35, 64.2, '준비실 뒷문(미닫이)', 8, '#b00000', bold=False)
    T(ax, 13.3, 64.2, '화장실 문 1.0 m(미닫이)', 8, '#b00000', bold=False)
    scalebar(ax, 4.2, 66.6, 10)
    setup(ax, (3.6, 26.4), (57.3, 67.0), f'16층 서쪽 = 전망 카페 {S["카페"]}석 — v5c: 카운터 서쪽 1 m → 3.5 m · 들어 올리는 판 · 키오스크 2대', 20)
    fig.text(0.01, 0.075, '· 카운터 3.5 m(서쪽으로 1 m 늘림) 왼쪽부터 들어 올리는 판 0.65(직원 출입, 닫으면 상판) → 픽업 0.9(잔 반납 2단 선반) → 커피 기계·그라인더 1.45 → 계산 단말 0.5 m. 카페 쪽 직원 문 없앰, 준비실 뒷문은 복도로.\n'
             '· 입구 안쪽 주문 줄 칸은 없애고 키오스크 2대(0.5 × 0.45 m) — 문 여는 자리·들어오는 길·1.2 m 통로와 안 겹침. 줄은 계산 단말 앞에서 남쪽으로 한 줄(주문 1 + 기다림 2).\n'
             '· 카운터를 늘린 자리 때문에 둥근 탁자 옆 의자 1개 뺌(56 → 55석). 줄 5명은 카운터 앞~창가 통로 사이 1.47 m라 안 들어감 → 키오스크가 나눠 받음.  · 장애인·가족 화장실 2.4 × 2.2 m.\n'
             '· 곡선 유리에는 스툴 없음(통로), 곧은 남쪽 유리는 노란 선반 + 스툴 끝까지.  · 둥근 탁자 지름 70 cm.', fontsize=12.5, va='bottom')
    legend(fig, 0.005, 9.5)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.95, bottom=0.12)
    fig.savefig(DIR + '16F_v5c_서쪽카페.png', dpi=110); plt.close(fig)

def fig_bar():
    fig, ax = plt.subplots(figsize=(24, 13))
    draw_base(ax, 9, (53.6, 57.3, 76.4, 67.0)); draw_aisles(ax, AIS); draw_walls(ax, 1.3); draw_objs(ax, True, 8)
    T(ax, 71.6, 61.18, '직원 서는 자리 0.95 m (전부 닫힘)', 10, bold=False)
    T(ax, 64.9, 62.6, '서빙 길\n1.2 m', 10, '#2f6fd0'); T(ax, 64.95, 60.75, '픽업대\n(ㄱ자)', 9, '#8a3a00')
    T(ax, 61.8, 62.57, '둥근 탁자 8 (16석, 주문 단말 8)', 10, '#8a3a00')
    T(ax, 67.0, 58.95, f'창가 노란 선반 + 스툴 {S["바_창가스툴"]}  ·  뒤 손님 통로 1.2 m  ·  바 스툴 {S["바_카운터스툴"]}', 11, '#2f6fd0')
    T(ax, 55.35, 61.8, '손님 문\n1.6 m', 10, '#b00000'); T(ax, 75.4, 59.2, '직원 문(남쪽)', 9, '#b00000')
    T(ax, 59.0, 64.75, '통로(복도) — 피난 1.8 m', 11); T(ax, 69.5, 64.7, '뒤 통로', 10);
    T(ax, 71.0, 64.2, '주방 뒷문', 8, '#b00000', bold=False); T(ax, 66.7, 64.2, '화장실 문 1.0 m(미닫이)', 8, '#b00000', bold=False)
    T(ax, 53.0, 62.3, '복도 대기 벤치\n(1.6 m 서쪽으로)', 8, bold=False)
    T(ax, 61.8, 63.65, '탁자마다 검은 네모 = 주문 단말(태블릿 받침) · 바 의자 손님은 바텐더에게 직접 주문', 9, '#1f3a93', bold=False)
    T(ax, 71.2, 63.55, '튀김기 ↔ 작업대 0.3 m 뗌', 7.5, '#b00000', bold=False)
    scalebar(ax, 54.0, 66.6, 10)
    setup(ax, (53.6, 76.4), (57.3, 67.0), f'16층 동쪽 = 전망 바 {S["바"]}석 — v5c: 탁자 주문 단말 · ㄱ자 모서리 빈칸 · 튀김기 0.3 m', 20)
    fig.text(0.01, 0.075, '· 손님 쪽으로 열린 곳은 긴 바 카운터(8.9 m) + ㄱ자 픽업대(화장실 벽까지)뿐, 바 주방(4.1 × 2.15 m)·바 창고(4.0 × 0.95 m, 일자)·직원 서는 자리(0.95 m)는 전부 닫힘.\n'
             '· 문 4개: 주방 뒷문 → 뒤 통로, 주방 문, 창고 문, 카운터 같은 줄 끝 직원 문(남쪽 = 정문 쪽을 봄).  · 장애인 화장실 아래 끝 y 61.6(안 2.3 × 2.1 m), 그 아래 직원 길 0.9 m.\n'
             '· 안내대는 입구 벽(서쪽)에 붙임 — 끝 탁자 의자까지 1.75 m(전 0.7 m). 그래서 손님 문을 조금 남쪽으로, 복도 벤치는 1.6 m 서쪽으로.  · 둥근 탁자 지름 70 cm, 픽업대 앞 서빙 길 1.2 m.', fontsize=12.5, va='bottom')
    legend(fig, 0.005, 9.5)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.95, bottom=0.12)
    fig.savefig(DIR + '16F_v5c_동쪽바.png', dpi=110); plt.close(fig)

def fig_cand():
    # 카운터 3.5 m로 늘리는 두 길 — 자리 문제를 그림에 표시(광수 확인용)
    from shapely.geometry import Point
    from matplotlib.patches import Rectangle as RR
    GWc = LineString([(24.0, 60.5767), (23.45, 60.48), (22.56, 60.24), (21.75, 59.81), (21.05, 59.21), (20.51, 58.46), (20.21, 57.75)])
    fig, axs = plt.subplots(1, 2, figsize=(26, 11))
    for ax, nm in zip(axs, 'AB'):
        draw_base(ax, 9, (14.0, 57.4, 25.0, 64.6)); draw_aisles(ax, AIS); draw_walls(ax, 1.3); draw_objs(ax, True, 8)
        if nm == 'A':
            ax.add_patch(RR((20.9, 61.2), 1.0, 1.4, fc='#ff5252', ec='#b00000', alpha=0.35, hatch='xx', lw=2, zorder=12))
            T(ax, 21.4, 62.95, '동쪽 1 m 늘림', 10, '#b00000')
            q = GWc.interpolate(GWc.project(Point(21.9, 61.2)))
            ax.annotate('', xy=(q.x, q.y), xytext=(21.9, 61.2), arrowprops=dict(arrowstyle='<->', color='#b00000', lw=2.5), zorder=13)
            T(ax, 22.9, 60.75, f'카운터 끝 ↔ 유리 {Point(21.9, 61.2).distance(GWc):.2f} m\n(손님 통로 1.2 m 모자람)', 9.5, '#b00000')
            ax.add_patch(RR((21.0, 60.75), 0.9, 0.45, fc='none', ec='#b00000', lw=2.5, ls='--', zorder=13))
            T(ax, 21.45, 60.3, '계산 단말 앞 주문 자리가\n들어오는 길 위에 섬', 9, '#b00000')
            ax.plot([21.0, 22.15], [62.1, 62.55], color='#b00000', lw=3, zorder=13); ax.plot([21.0, 22.15], [62.55, 62.1], color='#b00000', lw=3, zorder=13)
            T(ax, 21.55, 63.5, '키오스크 자리 없어짐', 9, '#b00000')
            t = '후보 A — 동쪽으로 1 m (지시대로): 안 됨\n입구 쪽 곡선 유리 통로와 부딪힘. 줄 5명 서는 곳도 없음.'
        else:
            ax.add_patch(RR((17.4, 61.2), 1.0, 1.4, fc='#ffb74d', ec='#e65100', alpha=0.4, hatch='xx', lw=2, zorder=12))
            T(ax, 17.9, 62.95, '서쪽 1 m 늘림', 10, '#e65100')
            for cy in (61.55,):
                ax.plot([17.35, 17.8], [cy - 0.225, cy + 0.225], color='#b00000', lw=3, zorder=13); ax.plot([17.35, 17.8], [cy + 0.225, cy - 0.225], color='#b00000', lw=3, zorder=13)
            T(ax, 17.6, 60.75, '의자 1개 빠짐 + 직원 문(카페 쪽)을\n둘 벽이 탁자와 부딪힘 → 준비실 뒷문으로만', 9, '#b00000')
            t = '후보 B — 서쪽으로 1 m: 할 수는 있음\n키오스크·입구 통로 그대로. 대신 의자 1개·카페 쪽 직원 문 잃음. 줄은 그대로 3명(주문 1 + 2).'
        ax.set_xlim(14.0, 25.0); ax.set_ylim(57.4, 64.6); ax.set_aspect('equal'); ax.axis('off')
        ax.set_title(t, fontsize=14, weight='bold', fontproperties=fm.FontProperties(fname=FONTB, size=14))
    fig.text(0.01, 0.02, '지금 v5c(정식) = 카운터 2.5 m 그대로 + 키오스크 2대. 줄 5명(남쪽 한 줄 3 m)은 카운터 앞~창가 통로 사이가 1.47 m뿐이라 어느 후보에도 안 들어감 → 키오스크 2대가 주문을 나눠 받음.', fontsize=12.5)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.9, bottom=0.07)
    fig.savefig(DIR + '16F_v5c_카페_카운터늘리기_후보.png', dpi=100); plt.close(fig)

if __name__ == '__main__':
    fig_all(); fig_cafe(); fig_bar()
