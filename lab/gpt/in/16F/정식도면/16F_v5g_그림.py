# 16층 정식 도면 v5e 그림(전체·카페·바·레스토랑) — v5d 그림 틀 그대로: 층 전체 / 서쪽 전망 카페 / 동쪽 전망 바 (모든 칸에 용도 글씨)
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
D = json.load(open(DIR + '16F_v5g_안.json'))
F = json.load(open('/home/claude/factory-sim/lab/gpt/a24/src/layout20/floor-16F.json'))
for _c in F['cores']:   # v5f(광수 12/20 20:26): 화물 EV 16층까지 연장 — 그림 칸 이름·색만 바꿈(floor-16F.json 3D는 ChatGPT a25 몫)
    if _c[2].startswith('화물 EV 승강로 상부'): _c[2] = '화물 EV(16층까지)'; _c[0] = 'ev'
MX = 80.0; YW = 61.6; YK = 61.65
ZC = {'fnb': '#f6dcae', 'kitchen': '#cfe2f3', 'wc': '#ddd5ee', 'staff': '#ece6cf', 'wall': '#8a8a8a'}
CC = {'stair': '#c5e3c5', 'ev': '#c9c9c9', 'vest': '#dcebdc', 'shaft': '#a3a3a3', 'hall': '#f3eee2', 'wc': '#ddd5ee'}
REPLACED = {'16F-02', '16F-12', '16F-14', '16F-16', '16F-04', '16F-10'}
PL = Polygon(F['plate'][0])
def mir(pts): return [(MX - x, y) for x, y in pts]
def coords(g): return list(g.exterior.coords)
BAR = PL.intersection(unary_union([box(56, 57.7, 65.5, 63.8), box(65.5, 57.7, 76, YW)]))
CAFE = PL.intersection(unary_union([box(4, 57.7, 8, 62.6), box(8, 57.7, 12.1, 63.8), box(12.1, 57.7, 14.5, YW), box(14.5, 57.7, 18.4, 63.8), box(18.4, 57.7, 24, 61.7), box(21.9, 61.7, 24, 62.6)]))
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
    ([(18.4, 61.7), (21.9, 61.7), (21.9, 62.6), (18.4, 62.6)], '#fff1d6', '', None, 1),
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
       'bin': ('#5b4636', '#a88b5e'), 'kiosk': ('#1f3a93', '#0b1a4a'), 'onc': ('#e8e0d0', '#5a2a10'), 'tablet': ('#111111', '#ffd54f'), 'sign': ('#e53935', '#8e0000'), 'wc': ('#ffffff', '#6a5a9a'), 'exitsign': ('#00c853', '#00491b'), 'guide': ('#69f0ae', '#00491b'), 'fire': ('#ff1744', '#7f0000')}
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
            ax.add_patch(Rectangle((x0, y0), w, h, fc=STY[k][0], ec=STY[k][1], lw=0.8, hatch='////' if k == 'zone' else None, zorder=5 if k == 'zone' else 7))
        if k in ('bench', 'sofa'): chair_back(ax, o['box'], o['face'], '#e0c08a')
        if k in ('chair', 'staffchair'): chair_back(ax, o['box'], o['face'])
        if k == 'locker':
            for i in range(1, 8): yy = y0 + h * i / 8; ax.plot([x0, x1], [yy, yy], color='#3b4248', lw=0.6, zorder=8)
        if k in ('exitsign', 'guide', 'fire'):
            ax.add_patch(Rectangle((x0 - 0.06, y0 - 0.06), w + 0.12, h + 0.12, fc='none', ec=STY[k][0], lw=2.2, zorder=12))
            continue
        if lab and o['label'] and k not in ('chair', 'table', 'sign', 'zone', 'tablet', 'onc') or (lab and k == 'table' and o['room'] == '식당 창고·직원 휴게'):
            rot = 90 if h > w * 1.6 and h > 0.9 else 0
            col = 'white' if k in ('equip', 'counter', 'table', 'bench', 'sofa', 'bin', 'kiosk') else 'black'
            ax.text((x0 + x1) / 2, (y0 + y1) / 2, o['label'], ha='center', va='center', fontsize=fs, rotation=rot, color=col, zorder=9, clip_on=True)

def draw_aisles(ax, names):
    for a in D['aisles']:
        if a.get('exc') or not any(n in a['name'] for n in names): continue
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
    T(ax, 37.3, 71.5, f'전망 레스토랑 1 ({S["레스토랑1"]}석)', fs * 1.1); T(ax, 47.65, 76.3, '주방 1(오픈형)', fs * 0.9)
    T(ax, 52.2, 76.6, '동쪽 EV 홀', fs * 0.85); T(ax, 27.8, 76.6, '서쪽 EV 홀', fs * 0.85)
    T(ax, 50.0, 61.3, '복도 대기(창가 벤치)', fs * 0.75, bold=False); T(ax, 30.0, 61.3, '복도 대기(창가 벤치)', fs * 0.75, bold=False)
    T(ax, 44.25, 71.6, '패스 앞\n1.5 m\n비움', fs * 0.7, '#2f6fd0', bold=False)
    T(ax, 49.45, 65.0, '주방 1 직원 뒷문(정면 창가 비움)', fs * 0.7, '#b00000', bold=False)

def legend(fig, y=0.01, fs=9):
    t = ('범례:  파란 굵은 선 = 바깥 유리   하늘색 선 = 안쪽 유리   검은 선 = 벽   빨간 문짝+점선 호 = 여닫이 문(여는 쪽)   빨간 점선 = 미닫이 문   주황 점선 = 음식 내주는 오픈 선반   '
         '노란 띠 = 창가 선반   초록 테 = 피난구 유도등(문 위)·통로 유도등(바닥)   빨간 테 = 소화기·K급 소화기·옥내소화전(벽 매립)   진한 파랑 = 키오스크   작은 검은 네모(탁자 위) = 주문 단말   검은 동그라미(하늘색 화살표 = 보는 쪽) = 스툴   갈색 동그라미 = 둥근 탁자(카페 60 · 바 70 cm)   갈색 네모 = 탁자   회색 네모(굵은 쪽 = 등받이) = 의자   팥색 = 소파   '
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
    setup(ax, (3.3, 76.7), (57.2, 78.6), '16층 정식 도면 v5g — v5f + 카페·바 비상문(20:35) + 레스토랑 4인 2줄·줄 사이 1.25 m(20:38) + 소방 설비 자리', 19)
    fig.text(0.5, 0.055, f'손님 자리: 카페 {S["카페"]} + 레스토랑 1 {S["레스토랑1"]} + 바 {S["바"]} = {S["카페"] + S["레스토랑1"] + S["바"]}석   (+ EV 홀 대기 {S["EV홀"]}석, 직원 휴게 5+5)   |   '
             '가구 검사 0건(예외 1곳: 카페 입구 1.16 m 광수 승인) · 피난 통로 검사 O · 대칭 0건 · ㄱ자 모서리 0건', ha='center', fontsize=13, weight='bold')
    legend(fig, 0.008, 10)
    fig.subplots_adjust(left=0.005, right=0.995, top=0.95, bottom=0.09)
    fig.savefig(DIR + '16F_v5g_전체.png', dpi=130); plt.close(fig)

def fig_cafe():
    fig, ax = plt.subplots(figsize=(24, 13))
    draw_base(ax, 9, (3.6, 57.3, 26.4, 67.0)); draw_aisles(ax, AIS); draw_walls(ax, 1.3); draw_objs(ax, True, 8)
    T(ax, 6.0, 60.35, '구석 소파석 ×2 (8석)', 10, '#8a3a00')
    T(ax, 10.05, 61.7, '옛 주방 칸: 벽 소파 1줄 + 탁자 2 (8석)', 9.5, '#8a3a00')
    T(ax, 15.3, 62.35, '둥근 탁자 2 (4석)\n의자 뒤 0.45 m', 9, '#8a3a00')
    T(ax, 5.25, 59.25, '낮은 전망석 3\n(74 cm, 휠체어)', 9, '#1f3a93'); T(ax, 7.2, 60.0, '휠체어\n돌림 1.5', 7.5, '#2f6fd0', bold=False)
    T(ax, 22.2, 61.9, '키오스크 앞', 7, '#2f6fd0', bold=False); T(ax, 18.85, 60.55, '픽업 앞', 9, '#2f6fd0'); T(ax, 19.55, 60.45, '주문\n1.0 m', 8, '#2f6fd0')
    T(ax, 20.35, 60.75, '줄(2명)', 8, '#2f6fd0'); T(ax, 21.65, 60.75, '손님 안 섬', 7, '#b00000', bold=False); pass
    from shapely.geometry import Point as _P
    _gw = LineString([(24.0, 60.5767), (23.45, 60.48), (22.56, 60.24), (21.75, 59.81), (21.05, 59.21)]); _q = _gw.interpolate(_gw.project(_P(21.9, 61.2)))
    ax.annotate('', xy=(_q.x, _q.y), xytext=(21.9, 61.2), arrowprops=dict(arrowstyle='<->', color='#b00000', lw=2.2), zorder=13)
    T(ax, 23.0, 60.05, f'예외(광수 12/20 20:02)\n카운터 끝 ↔ 유리 {S["예외_카페입구통로_m"]} m', 8.5, '#b00000')
    T(ax, 23.3, 59.2, '키오스크 1대(서서 씀)\n= 입구 들어오자마자 왼쪽', 9, '#1f3a93')
    T(ax, 20.15, 62.15, '직원 서는 자리 0.9 m (3.5 m)', 9, bold=False)
    T(ax, 11.0, 59.15, f'창가 노란 선반 + 스툴 {S["카페_창가스툴"]}  ·  뒤 손님 통로 1.2 m (입구 → 서쪽 끝)', 11, '#2f6fd0')
    T(ax, 24.65, 61.8, '손님 문\n1.6 m', 10, '#b00000')
    T(ax, 21.0, 64.75, '통로(복도) — 피난 1.8 m', 11); T(ax, 10.0, 64.75, '뒤 통로', 10)
    T(ax, 10.9, 60.4, '둥근 탁자 2 (3 → 2, 등 맞댄 의자 0.9 m↑)', 8, bold=False)
    T(ax, 23.35, 64.2, '준비실 뒷문(미닫이)', 8, '#b00000', bold=False); T(ax, 19.45, 63.05, '준비실 문 미닫이\n정수 필터 0.35 m 뗌', 7.5, '#b00000', bold=False)
    T(ax, 13.3, 64.2, '화장실 문 1.0 m(미닫이, 벽 속으로 다 열림)', 8, '#b00000', bold=False)
    scalebar(ax, 4.2, 66.6, 10)
    setup(ax, (3.6, 26.4), (57.3, 67.0), f'16층 서쪽 = 전망 카페 {S["카페"]}석 — v5g: 비상문 · 준비실 미닫이 · 의자 뒤 여유 · 낮은 전망석 · 잔 반납 선반', 20)
    fig.text(0.01, 0.075, '· v5e 고침: 준비실 문·뒷문 미닫이(벽 속), 정수 필터 벽걸이로 개수대와 0.35 m(숨은 ㄱ자 없앰), 잔 반납 2단 선반 70×40 = 픽업 바로 서쪽 물건, 화장실 문 동쪽 끝으로(1.0 m 다 열림).\n'
             '· 의자: 등받이 뒤 0.15 m·앉은 뒤 0.45 m(등 맞댄 의자 0.9 m) → 둥근 탁자 7 → 4. 스툴은 선반 밑에 반쯤 넣고, 앉은 뒤 0.3 m 띄운 다음 통로 1.2 m.\n'
             '· 서쪽 끝 2.4 m = 낮은 전망석 3석(74 cm, 의자 빼면 휠체어) + 휠체어 돌림 1.5 m.  · 카운터·키오스크·입구 1.16 m 예외(광수 승인)는 v5d 그대로.\n'
             '· 카운터 순서(결정됨, 광수 12/20 20:40): 픽업 → 계산 단말 → 커피 기계 1.6 m → 작업 상판. 주문 자리 깊이 1.0 m(넓은 쪽), 줄 2명은 단말 동쪽 카운터 따라, 입구 좁은 곳엔 서는 사람 없음.', fontsize=12.5, va='bottom')
    legend(fig, 0.005, 9.5)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.95, bottom=0.12)
    fig.savefig(DIR + '16F_v5g_서쪽카페.png', dpi=110); plt.close(fig)

def fig_bar():
    fig, ax = plt.subplots(figsize=(24, 13))
    draw_base(ax, 9, (53.6, 57.3, 76.4, 67.0)); draw_aisles(ax, AIS); draw_walls(ax, 1.3); draw_objs(ax, True, 8)
    T(ax, 71.6, 61.18, '직원 서는 자리 0.95 m (전부 닫힘)', 10, bold=False)
    T(ax, 64.9, 62.6, '서빙 길\n1.2 m', 10, '#2f6fd0'); T(ax, 64.95, 60.75, '픽업대\n(ㄱ자)', 9, '#8a3a00')
    T(ax, 60.6, 62.65, f'둥근 탁자 {S["바_둥근탁자"]} (주문 단말)', 10, '#8a3a00')
    T(ax, 67.0, 59.25, f'창가 스툴 {S["바_창가스툴"]} · 스툴 뒤 0.3 + 손님 통로 1.2 m + 0.3 · 바 스툴 {S["바_카운터스툴"]}(간격 0.65 m)', 10, '#2f6fd0')
    T(ax, 74.7, 59.5, '낮은 전망석 3(74 cm, 휠체어)', 8.5, '#1f3a93')
    T(ax, 55.35, 61.8, '손님 문\n1.6 m', 10, '#b00000'); T(ax, 75.4, 61.45, '직원 문(안쪽으로)', 8, '#b00000')
    T(ax, 59.0, 64.75, '통로(복도) — 피난 1.8 m', 11); T(ax, 69.5, 64.7, '뒤 통로', 10);
    T(ax, 70.2, 64.2, '주방 뒷문 미닫이(복도 안 막음)', 8, '#b00000', bold=False); T(ax, 73.25, 62.05, '창고 문 미닫이', 7.5, '#b00000', bold=False); T(ax, 66.7, 64.2, '화장실 문 1.0 m(미닫이)', 8, '#b00000', bold=False)
    T(ax, 57.2, 63.55, '포디움(서서)', 8, bold=False)

    scalebar(ax, 54.0, 66.6, 10)
    setup(ax, (53.6, 76.4), (57.3, 67.0), f'16층 동쪽 = 전망 바 {S["바"]}석 — v5g: 비상문 · 문 다 열림 · 스툴 뒤 0.3 m · 의자 뒤 여유 · 낮은 전망석 · 포디움', 20)
    fig.text(0.01, 0.075, '· v5e 문: 창고 문·주방 뒷문 = 미닫이(벽 속, 선반·피난 복도 안 막음), 직원 문 = 안쪽(직원 자리)으로 열림, 화장실 문 1.0 m 다 열림. 창고(깊이 0.95 m)엔 얕은 벽 선반만, 케그 냉장고 → 동쪽 식당 창고, 제빙기 = 카운터 아래.\n'
             '· 스툴: 창가 선반·카운터 밑(턱 0.25 m)에 반쯤 넣어 두고, 앉으면 뒤로 0.3 m → 창가 스툴 뒤 0.3 + 통로 1.2 + 바 스툴 뒤 0.3 m. 스툴 간격 0.65 m(전 0.6).\n'
             '· 둥근 탁자 8 → 4(등 맞댄 의자 사이 0.9 m, 의자 뒤 0.45 m). 안내대 = 서서 쓰는 포디움(의자 없음), 문짝에서 0.5 m 떨어짐. 동쪽 끝 = 낮은 전망석 3석(휠체어).', fontsize=12.5, va='bottom')
    legend(fig, 0.005, 9.5)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.95, bottom=0.12)
    fig.savefig(DIR + '16F_v5g_동쪽바.png', dpi=110); plt.close(fig)

def fig_cand():
    from matplotlib.patches import Rectangle as RR
    fig, axs = plt.subplots(1, 2, figsize=(26, 11))
    for ax, nm in zip(axs, 'AB'):
        draw_base(ax, 9, (14.0, 57.4, 26.5, 64.6)); draw_aisles(ax, AIS); draw_walls(ax, 1.3); draw_objs(ax, True, 8)
        if nm == 'A':
            ax.add_patch(RR((24.05, 62.75), 0.45, 0.5, fc='#1f3a93', ec='#ffd54f', lw=3, zorder=13)); ax.add_patch(RR((24.5, 62.75), 0.5, 0.5, fc='#7fb8ff', ec='#2f6fd0', alpha=0.5, zorder=12))
            T(ax, 25.2, 63.55, '2번째 키오스크\n(복도, 카페 문 바로 옆 벽)', 9.5, '#1f3a93')
            t = '2번째 키오스크 후보 가 — 카페 문 밖 복도 벽\n들어오기 전에 주문. 복도 3.4 m 중 0.95 m 씀(피난 1.8 m는 남음). 대신 바 쪽과 대칭 아님'
        else:
            ax.add_patch(RR((17.95, 63.3), 0.45, 0.5, fc='#1f3a93', ec='#ffd54f', lw=3, zorder=13)); ax.add_patch(RR((17.45, 63.3), 0.5, 0.45, fc='#ff5252', alpha=0.4, zorder=12))
            T(ax, 17.6, 64.15, '2번째 키오스크(준비실 서쪽 벽)', 9.5, '#1f3a93'); T(ax, 16.6, 62.4, '서는 자리가 의자와 조금 겹침\n입구에서 안 보임', 9, '#b00000')
            t = '2번째 키오스크 후보 나 — 준비실 서쪽 벽 구석\n입구에서 안 보이고 의자와 부딪힘 → 추천 안 함'
        ax.set_xlim(14.0, 26.5); ax.set_ylim(57.4, 64.6); ax.set_aspect('equal'); ax.axis('off')
        ax.set_title(t, fontsize=14, weight='bold', fontproperties=fm.FontProperties(fname=FONTB, size=14))
    fig.text(0.01, 0.02, '지금 v5d = 키오스크 1대(카운터 끝 벽 ↔ 손님 문 사이). 카페 안에서 입구에서 보이고 길·줄·문을 안 막는 자리는 여기 하나뿐.', fontsize=12.5)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.9, bottom=0.07)
    fig.savefig(DIR + '16F_v5g_키오스크2번째_후보.png', dpi=100); plt.close(fig)

def fig_rest():
    fig, ax = plt.subplots(figsize=(24, 13))
    V = (28.6, 60.6, 76.4, 78.4)
    draw_base(ax, 9, V); draw_aisles(ax, AIS + ('비움', '입구', '창고', '사물함', '정면')); draw_walls(ax, 1.2); draw_objs(ax, True, 7.5)
    T(ax, 37.3, 71.5, f'전망 레스토랑 1 ({S["레스토랑1"]}석) — 줄 사이 1.25 m', 11, '#8a3a00'); T(ax, 42.6, 68.8, '서비스\n스테이션\n(비움)', 7.5, '#2f6fd0')
    T(ax, 49.45, 64.0, '주방 1 뒷문 정면 = 창가까지 비움\n(벤치·분리수거함 서쪽으로)', 9, '#b00000')
    T(ax, 40.0, 64.9, '입구 1.8 m 자동 양미닫이\n(계산 대기와 안 부딪침)', 8.5, '#b00000')
    T(ax, 73.2, 67.0, '식재료 창고', 8.5, '#1d3c5e'); T(ax, 74.75, 66.4, '화물 EV\n문 앞\n1.5 m', 7.5, '#2f6fd0'); T(ax, 72.9, 70.6, '직원 휴게·탈의', 9, '#5d4e30')
    T(ax, 72.0, 71.0, '사물함\n2단 32칸', 8, '#3b4248')
    setup(ax, (28.6, 76.4), (60.6, 78.4), f'16층 가운데 레스토랑 1 {S["레스토랑1"]}석(결정됨, 광수 12/20 20:38: 4인 2줄·줄 사이 1.25 m + 입구 쪽 2인 5) · 주방 1 · 식당 창고/직원 휴게 — v5g', 18)
    fig.text(0.01, 0.07, '· v5e(검토 #12): 주방 1 직원 뒷문 정면 창가 벤치·분리수거함을 서쪽으로 → 뒷문 앞 비움, 문은 불투명·저절로 닫힘 + 안쪽 비닐 발(영업 시간엔 재료·쓰레기 안 다님).\n'
             '· v5e(검토 #13): 식당 창고(남쪽: 식재료 선반·냉장·냉동고·케그 냉장고)와 직원 휴게·탈의(북쪽)를 칸막이 + 미닫이 문으로 나눔. 사물함 8칸 → 2단 32칸, 휴게실 문 미닫이. 휴게 자리 10 → 5(서쪽도 같음, 나머지는 14층 직원 식당).\n'
             '· 레스토랑 1(결정됨): 4인 탁자 2줄·팔걸이 의자 그대로, 줄 사이 1.25 m, 입구 쪽 빈 바닥 2인 5개, 남쪽 벽 2인 4개, 창가 2인 7개. 계산대 = 서서 쓰는 포디움, 입구 자동 양미닫이, 주방 패스 앞 1.75 m·계산 대기·서비스 스테이션 비움.', fontsize=12.5, va='bottom')
    legend(fig, 0.005, 9.5)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.95, bottom=0.12)
    fig.savefig(DIR + '16F_v5g_레스토랑_휴게.png', dpi=110); plt.close(fig)

def arrow(ax, pts, col, lw=3.5):
    for (x0, y0), (x1, y1) in zip(pts[:-1], pts[1:]):
        ax.annotate('', xy=(x1, y1), xytext=(x0, y0), arrowprops=dict(arrowstyle='-|>', color=col, lw=lw, mutation_scale=22), zorder=15)

def box_hl(ax, b, col, txt=None, fs=10):
    ax.add_patch(Rectangle((b[0], b[1]), b[2] - b[0], b[3] - b[1], fc=col, ec='black', lw=2, alpha=0.75, zorder=14))
    if txt: T(ax, (b[0] + b[2]) / 2, b[3] + 0.45, txt, fs, 'black')

def fig_dec_exit():
    fig, axs = plt.subplots(2, 1, figsize=(24, 17))
    for ax, side in zip(axs, 'WE'):
        V = (3.6, 57.3, 26.4, 67.2) if side == 'W' else (53.6, 57.3, 76.4, 67.2)
        draw_base(ax, 9, V); draw_walls(ax, 1.2); draw_objs(ax, True, 7)
        if side == 'W':
            box_hl(ax, (14.6, 63.7, 15.6, 63.9), '#00c853'); T(ax, 15.1, 64.5, '가: 앞면 유리에 비상문 1.0 m\n(자동 미닫이, 비상 때 열림 고정) → 복도', 10, '#006b2c')
            arrow(ax, [(5.5, 59.6), (14.0, 60.4), (15.1, 63.5), (15.1, 65.0)], '#00c853')
            box_hl(ax, (8.05, 63.7, 9.05, 63.9), '#ff9100'); T(ax, 8.6, 64.95, '나: 옛 주방 칸 북벽 비상문 1.0 m → 뒤 통로\n(벽 소파 4인 → 3인)', 10, '#a64b00')
            arrow(ax, [(5.0, 60.4), (8.55, 62.4), (8.55, 65.0)], '#ff9100')
            arrow(ax, [(5.0, 59.3), (20.0, 59.3), (23.5, 61.8), (24.6, 61.8)], '#d50000', 2.5); T(ax, 12.0, 58.7, '지금: 출구 1곳(손님 문) — 서쪽 끝에서 약 22 m', 10, '#d50000')
            ttl = '#4·#7 카페 두 번째 출구 후보 — 가(추천): 앞면 유리 비상문(손님 문에서 9 m 떨어짐) / 나: 북벽 비상문(뒤 통로로, 13 m 떨어짐)'
        else:
            box_hl(ax, (64.4, 63.7, 65.4, 63.9), '#00c853'); T(ax, 64.9, 64.5, '가: 서빙 길 끝 앞면 유리에\n비상문 1.0 m → 복도', 10, '#006b2c')
            arrow(ax, [(74.5, 59.3), (66.0, 59.3), (64.9, 60.5), (64.9, 65.0)], '#00c853')
            arrow(ax, [(74.5, 60.9), (70.0, 61.2), (69.3, 62.6), (70.95, 63.6), (70.95, 65.2)], '#ff9100'); T(ax, 72.6, 64.6, '나: 직원 자리 → 바 주방 → 주방 뒷문\n(화기 옆 지나감 — 추천 안 함)', 10, '#a64b00')
            arrow(ax, [(75.5, 59.0), (60.0, 59.4), (56.6, 61.8), (55.4, 61.8)], '#d50000', 2.5); T(ax, 68.0, 58.6, '지금: 출구 1곳(손님 문) — 동쪽 끝에서 약 24 m', 10, '#d50000')
            ttl = '#4·#7 바 두 번째 출구 후보 — 가(추천): 서빙 길 끝 앞면 유리 비상문(손님 문에서 8.4 m) / 나: 바 주방 지나 뒷문'
        ax.set_xlim(V[0], V[2]); ax.set_ylim(V[1], V[3]); ax.set_aspect('equal'); ax.axis('off')
        ax.set_title(ttl, fontsize=14, weight='bold', fontproperties=fm.FontProperties(fname=FONTB, size=14))
    fig.text(0.01, 0.012, '· 소방(검토 #7②): 소화기·옥내소화전·유도등·주방 K급 소화기 자리는 아직 도면에 0개 → 광수가 고른 출구가 정해지면 같이 넣음(출구 따라 유도등 방향이 바뀜).\n'
             '· 가는 두 출구가 같은 복도로 나가지만 손님 문과 8~9 m 떨어짐(방 대각선 절반 10 m엔 조금 모자람). 나는 더 떨어지지만 카페는 소파 1석 줄고, 바는 주방을 지나야 함.', fontsize=12.5)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.96, bottom=0.06, hspace=0.12)
    fig.savefig(DIR + '16F_v5g_결정_두번째출구.png', dpi=100); plt.close(fig)

def fig_dec_log():
    fig, ax = plt.subplots(figsize=(30, 10.8))
    draw_base(ax, 7); draw_aisles(ax, ('화물 EV 문 앞', '식재료 창고 안')); draw_walls(ax); draw_objs(ax, False)
    for b in ((4.0, 62.6, 8.0, 65.6), (72.0, 62.6, 75.99, 65.6)): ax.add_patch(Rectangle(b[:2], b[2] - b[0], b[3] - b[1], fc='none', ec='#00c853', lw=4, zorder=13))
    T(ax, 74.0, 63.4, '화물 EV\n16층까지 연장', 10, '#006b2c'); T(ax, 6.0, 63.4, '화물 EV\n16층까지 연장', 10, '#006b2c')
    # 동쪽: 화물 EV → 식재료 창고 → 휴게실 입구 → 뒤 통로 → 바 주방 뒷문 / → 복도 → 주방 1 뒷문(영업 밖 시간)
    arrow(ax, [(74.75, 65.0), (74.75, 66.7), (72.6, 66.7), (71.55, 66.1), (71.5, 64.7), (70.95, 64.0)], '#00c853')
    arrow(ax, [(71.5, 64.7), (60.0, 64.7), (49.45, 64.7), (49.45, 65.7)], '#ff9100')
    arrow(ax, [(5.25, 65.0), (5.25, 66.7), (7.4, 66.7), (8.45, 66.1), (8.5, 64.7), (23.35, 64.7), (23.35, 63.9)], '#00c853')
    T(ax, 66.0, 66.2, '바 재료: 창고 → 뒤 통로 → 바 주방 뒷문(언제나)', 9.5, '#006b2c')
    T(ax, 14.0, 66.2, '카페 재료: 창고 → 뒤 통로 → 준비실 뒷문(언제나)', 9.5, '#006b2c')
    T(ax, 52.0, 63.6, '주방 1 재료·쓰레기: 창고 → 손님 복도 → 주방 1 뒷문\n= 영업 전(~10:30)·마감 뒤에만(영업 시간엔 손님 복도 안 지남)', 9.5, '#a64b00')
    setup(ax, (3.3, 76.7), (57.2, 78.6), '결정됨(광수 12/20 20:26): 16층 물류 = 화물 EV(서·동) 16층까지 연장 — 문은 승강로 북쪽 면에서 식당 창고로, 평면 그대로', 19)
    fig.text(0.01, 0.02, '· 머리 공간: 기계실 없는 낮은 머리 화물 EV(카 높이 2.3 m, 머리 약 3.6 m) → 16층 층고 4.2 m − 바닥판 0.3 m = 3.9 m 안. 17층 바로 위(동 = 전망 바 17F-08, 서 = VIP 라운지 팬트리 17F-07) 바닥 안 뚫음.\n'
             '· 3D(lift18.js 정거장·문) 고침은 ChatGPT a25 몫 — 이 그림은 도면 자료만. 카페·바 직원 밥은 14층 직원 식당.', fontsize=13)
    fig.subplots_adjust(left=0.005, right=0.995, top=0.95, bottom=0.08)
    fig.savefig(DIR + '16F_v5g_결정_물류_결정됨.png', dpi=110); plt.close(fig)

def fig_door():
    fig, axs = plt.subplots(1, 2, figsize=(24, 11))
    for ax, side in zip(axs, 'WE'):
        V = (3.4, 61.6, 10.4, 72.9) if side == 'W' else (69.6, 61.6, 76.6, 72.9)
        draw_base(ax, 9, V); draw_aisles(ax, ('화물 EV 문 앞', '식재료 창고 안', '휴게실 입구', '사물함 앞')); draw_walls(ax, 1.4); draw_objs(ax, True, 8.5)
        dx = (74.75 if side == 'E' else 80 - 74.75)
        ax.add_patch(Rectangle((dx - 0.55, 65.5), 1.1, 0.2, fc='#00c853', ec='black', lw=2, zorder=14))
        T(ax, dx, 64.9, '화물 EV 문 1.1 m\n(승강로 북쪽 면)', 10, '#006b2c')
        T(ax, dx, 66.45, '문 앞\n1.5 m 비움', 9, '#2f6fd0')
        T(ax, (73.2 if side == 'E' else 80 - 73.2), 66.75, '식재료 창고', 10, '#1d3c5e')
        T(ax, (72.9 if side == 'E' else 80 - 72.9), 70.8, '직원 휴게·탈의', 10, '#5d4e30')
        ax.set_xlim(V[0], V[2]); ax.set_ylim(V[1], V[3]); ax.set_aspect('equal'); ax.axis('off')
        ax.set_title(('서쪽' if side == 'W' else '동쪽') + ' 화물 EV 16층 문 자리 — 식재료 창고 쪽(카페·바 쪽 면엔 문 없음)', fontsize=14, weight='bold', fontproperties=fm.FontProperties(fname=FONTB, size=14))
    fig.text(0.01, 0.02, '· v5f: 창고 칸막이 0.1 m 북쪽으로(67.45 → 67.55). 냉장·냉동고·케그 냉장고(동쪽만)는 문 서쪽 남벽, 식재료 선반(35 cm)은 칸막이 벽에. 창고 안 통로 0.95 m, 휴게 탁자·전자레인지·벤치 0.15 m 북쪽으로.\n'
             '· 카트: 화물 EV → 창고 → 창고 문(미닫이) → 휴게실 입구 복도 → 뒤 통로. 동·서 거울(서쪽은 케그 자리 빈칸).', fontsize=12.5)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.92, bottom=0.08)
    fig.savefig(DIR + '16F_v5g_화물EV문_확대.png', dpi=110); plt.close(fig)

def fig_dec_rest():
    import copy as _cp
    global D
    D0 = D
    fig, axs = plt.subplots(1, 2, figsize=(26, 11))
    for ax, nm in zip(axs, ('가', '나')):
        D = _cp.deepcopy(D0)
        keep = []
        for o in D['objs']:
            if o['room'] == '전망 레스토랑 1' and o['kind'] in ('table', 'chair') and o['shape'] == 'rect' and 67.9 < o['box'][1] < 75.0:
                continue
            keep.append(o)
        D['objs'] = keep
        xs = [29.5 + 2.1 * i for i in range(7)]
        if nm == '가': rows = [73.25, 70.21]; arm = True; w = 0.52; d1, d2 = 0.24, 1.51
        else: rows = [73.25, 70.6, 67.95]; arm = False; w = 0.45; d1, d2 = 0.275, 1.475
        for y0 in rows:
            for x in xs:
                D['objs'].append(dict(side='C', room='전망 레스토랑 1', kind='table', shape='rect', box=[x, y0 + 0.5, x + 1.2, y0 + 1.25], label='4인', seat=0, face=None, win=False))
                for dx in (0.3, 0.9):
                    for yy, f in ((y0 + d1, 'N'), (y0 + d2, 'S')):
                        o = dict(side='C', room='전망 레스토랑 1', kind='chair', shape='rect', box=[x + dx - w / 2, yy - w / 2, x + dx + w / 2, yy + w / 2], label='', seat=1, face=f, win=False)
                        if arm: o['style'] = 'arm'
                        D['objs'].append(o)
        n = sum(o['seat'] for o in D['objs'] if o['room'] == '전망 레스토랑 1')
        V = (28.8, 64.6, 46.0, 78.3)
        draw_base(ax, 8, V); draw_walls(ax, 1.1); draw_objs(ax, False)
        if nm == '가':
            gap = (73.25 - 0.02) - (70.21 + 1.77)
            ax.annotate('', xy=(36.5, 73.23), xytext=(36.5, 71.98), arrowprops=dict(arrowstyle='<->', color='#d50000', lw=2.5), zorder=15)
            T(ax, 37.9, 72.6, f'줄 사이 {gap:.2f} m', 11, '#d50000')
            t = f'가: 4인 탁자 3줄 → 2줄, 팔걸이 의자 그대로 — {n}석\n줄 사이 1.25 m(서빙 카트·휠체어 지나감, 고급 식당 기준)'
        else:
            gap = (73.25 + 0.275 - 0.225) - (70.6 + 1.475 + 0.225)
            ax.annotate('', xy=(36.5, 73.3), xytext=(36.5, 72.3), arrowprops=dict(arrowstyle='<->', color='#d50000', lw=2.5), zorder=15)
            T(ax, 37.9, 72.8, f'줄 사이 {gap:.2f} m', 11, '#d50000')
            t = f'나: 3줄 그대로, 팔걸이 없는 45 cm 의자로 — {n}석\n줄 사이 1.0 m(의자 뒤 0.45씩 겨우, 휠체어·카트는 못 지나감)'
        ax.set_xlim(V[0], V[2]); ax.set_ylim(V[1], V[3]); ax.set_aspect('equal'); ax.axis('off')
        ax.set_title(t, fontsize=14, weight='bold', fontproperties=fm.FontProperties(fname=FONTB, size=14))
    D = D0
    fig.text(0.01, 0.02, '#11 지금 v5e = 3줄·팔걸이 의자 106석, 줄 사이 0.86 m(앉으면 0.2~0.3 m만 남음 — 도안팀 검토 과밀). 가 = 넓고 고급(78석), 나 = 자리 수 유지(106석) 대신 의자 작게·통로 빡빡.', fontsize=12.5)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.88, bottom=0.07)
    fig.savefig(DIR + '16F_v5g_결정_레스토랑.png', dpi=100); plt.close(fig)

def fig_dec_order():
    fig, axs = plt.subplots(1, 2, figsize=(26, 10))
    for ax, nm in zip(axs, ('가', '나')):
        V = (14.0, 57.4, 26.0, 64.4)
        draw_base(ax, 9, V); draw_aisles(ax, AIS); draw_walls(ax, 1.3); draw_objs(ax, True, 8)
        if nm == '가':
            for b, c, t in (((18.4, 61.2, 19.3, 61.7), '#a0522d', '픽업'), ((19.3, 61.2, 19.8, 61.7), '#ffd54f', '계산 단말'), ((19.8, 61.2, 21.9, 61.7), '#a0522d', '커피 기계 1.6 + 여유')):
                ax.add_patch(Rectangle(b[:2], b[2] - b[0], b[3] - b[1], fc=c, ec='black', lw=2, zorder=14)); T(ax, (b[0] + b[2]) / 2, 61.45, t, 8.5, 'black', bg=False)
            ax.add_patch(Rectangle((19.3, 60.2), 0.5, 1.0, fc='#7fb8ff', ec='#2f6fd0', lw=2, alpha=0.6, zorder=13)); T(ax, 19.55, 59.95, '주문 자리\n깊이 1.0 m', 9, '#2f6fd0')
            arrow(ax, [(24.6, 61.8), (22.6, 60.6), (20.5, 60.4), (19.6, 60.6)], '#00c853')
            t = '가: 계산 단말을 픽업 바로 옆(동쪽)으로 — 주문 자리 깊이 1.0 m↑\n커피 기계 2.1 → 1.6 m. 입구 좁은 곳에 서는 사람 없음'
        else:
            ax.add_patch(Rectangle((21.4, 60.85), 0.5, 0.35, fc='#ff5252', ec='#b00000', lw=2, alpha=0.6, zorder=13)); T(ax, 22.4, 60.3, '주문 자리 0.35 m\n(입구 1.16 m 안)', 9, '#b00000')
            t = '나: 그대로(v5d 광수 OK 순서) — 키오스크 주문 위주\n계산 단말 앞 0.35 m는 예외로 둠'
        ax.set_xlim(V[0], V[2]); ax.set_ylim(V[1], V[3]); ax.set_aspect('equal'); ax.axis('off')
        ax.set_title(t, fontsize=14, weight='bold', fontproperties=fm.FontProperties(fname=FONTB, size=14))
    fig.text(0.01, 0.02, '검토 #9: 주문 자리 깊이 1.0 m는 지금 순서(픽업 → 커피 기계 → 계산 단말)에선 입구 좁은 곳(1.16 m 예외)을 막아 못 넣음. 광수가 정한 순서를 바꾸는 일이라 고르는 것으로 둠.', fontsize=12.5)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.86, bottom=0.07)
    fig.savefig(DIR + '16F_v5g_결정_카페주문자리.png', dpi=100); plt.close(fig)

def fig_dec_hours():
    fig, ax = plt.subplots(figsize=(16, 5))
    for i, (nm, segs, t) in enumerate((('가(지금)', [(17, 23, '#3949ab', '칵테일 바')], '낮 10:30~17:00 동쪽 전망 자리 비어 있음(어둡게)'),
                                       ('나(도안팀 추천)', [(11.5, 17, '#ffb300', '티·디저트 라운지'), (17, 23, '#3949ab', '칵테일 바')], '낮에도 전망 자리 씀, 직원 교대 1번 더'))):
        y = 1 - i
        for a, b, c, l in segs:
            ax.add_patch(Rectangle((a, y - 0.3), b - a, 0.6, fc=c, ec='black')); ax.text((a + b) / 2, y, l, ha='center', va='center', color='white', fontsize=12, weight='bold')
        ax.text(9.6, y, nm, ha='right', va='center', fontsize=13, weight='bold'); ax.text(23.3, y, t, va='center', fontsize=11)
    ax.axvline(20, color='#d50000', ls='--'); ax.text(20, 1.55, '백화점 문 닫음 20:00 → 뒤엔 16층 직통 손님 EV 1대만(야간 모드)', color='#d50000', ha='center', fontsize=10)
    ax.set_xlim(7, 31); ax.set_ylim(-0.6, 1.8); ax.set_xticks(range(10, 24)); ax.set_xticklabels([f'{h}시' for h in range(10, 24)]); ax.set_yticks([])
    for sp in ('left', 'right', 'top'): ax.spines[sp].set_visible(False)
    ax.set_title('#15 바 영업 시간 — 가: 17:00~23:00 / 나: 11:30~23:00(낮 라운지 → 17시 칵테일)', fontsize=14, fontproperties=fm.FontProperties(fname=FONTB, size=14))
    fig.subplots_adjust(left=0.02, right=0.99, top=0.85, bottom=0.15)
    fig.savefig(DIR + '16F_v5g_결정_바영업시간.png', dpi=100); plt.close(fig)

def fig_exit():
    fig, axs = plt.subplots(1, 2, figsize=(24, 10.5))
    for ax, side in zip(axs, 'WE'):
        V = (11.6, 58.8, 19.6, 66.0) if side == 'W' else (60.4, 58.8, 68.4, 66.0)
        draw_base(ax, 9, V); draw_aisles(ax, ('피난 통로', '비상문 앞', '창가 스툴')); draw_walls(ax, 1.5); draw_objs(ax, True, 8.5)
        dx = 15.1 if side == 'W' else 64.9
        T(ax, dx, 64.6, '비상문 1.0 m(유리 자동 미닫이,\n비상 때 열림 고정) → 복도', 10, '#006b2c')
        T(ax, dx, 63.15, '앞 1.2 m 비움', 8.5, '#2f6fd0')
        T(ax, dx, 61.0, '피난 통로\n1.2 m', 9, '#2f6fd0')
        arrow(ax, [(dx + (2.5 if side == 'W' else -2.5), 59.3), (dx, 59.6), (dx, 62.4), (dx, 64.2)], '#00c853')
        T(ax, (15.35 if side == 'W' else 64.65), 62.2, '소화기\n(벽 매립)', 8, '#d50000')
        ax.set_xlim(V[0], V[2]); ax.set_ylim(V[1], V[3]); ax.set_aspect('equal'); ax.axis('off')
        ax.set_title(('서쪽 카페' if side == 'W' else '동쪽 바') + ' 두 번째 출구(결정됨, 광수 12/20 20:35) — 앞면 유리 비상문', fontsize=14, weight='bold', fontproperties=fm.FontProperties(fname=FONTB, size=14))
    fig.text(0.01, 0.02, '· 손님 문 ↔ 비상문 8.5 m. 폭 0.9 m 이상 피난 길이 두 문을 잇고 손님 자리 전부 그 길 1 m 안(소파 1.6 m) — 가구검사_v5g.py 기계 검사. 카페 화장실 옆 둥근 탁자 2개는 0.05 m 동쪽으로.\n'
             '· 소방: 피난구 유도등 = 실제 피난 문(손님 문·비상문·레스토랑 입구)에만, 통로 유도등 바닥 4, 소화기 카페·바 각 1(20 m 안), K급 = 바 주방·카페 준비실·주방 1, 옥내소화전 복도 3(호스 25 m).', fontsize=12.5)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.92, bottom=0.08)
    fig.savefig(DIR + '16F_v5g_비상문_확대.png', dpi=110); plt.close(fig)

def fig_counter():
    fig, ax = plt.subplots(figsize=(18, 10))
    V = (16.8, 58.4, 25.4, 64.2)
    draw_base(ax, 9, V); draw_aisles(ax, ('주문', '줄', '픽업', '키오스크', '비움', '창가 스툴')); draw_walls(ax, 1.5); draw_objs(ax, True, 9)
    T(ax, 19.55, 60.0, '주문 자리\n깊이 1.0 m', 9, '#2f6fd0'); T(ax, 20.35, 60.1, '줄 2명 →', 9, '#2f6fd0'); T(ax, 18.85, 60.0, '픽업 앞', 9, '#2f6fd0')
    T(ax, 21.65, 60.75, '손님 안 섬', 8, '#b00000'); T(ax, 23.0, 59.6, '입구 좁은 곳 1.16 m\n(예외 — 지나가기만)', 9, '#b00000')
    arrow(ax, [(24.6, 61.8), (22.8, 60.9), (21.2, 60.3), (20.0, 60.3)], '#00c853', 2.5)
    ax.set_xlim(V[0], V[2]); ax.set_ylim(V[1], V[3]); ax.set_aspect('equal'); ax.axis('off')
    ax.set_title('카페 카운터(결정됨, 광수 12/20 20:40) — 픽업 → 계산 단말 → 커피 기계 1.6 m → 작업 상판', fontsize=15, weight='bold', fontproperties=fm.FontProperties(fname=FONTB, size=15))
    fig.text(0.01, 0.02, '· 들어와서 카운터 따라 서쪽으로 → 계산 단말에서 주문(깊이 1.0 m) → 바로 옆 픽업. 줄 2명은 단말 동쪽 카운터 따라 섬. 키오스크·잔 반납 선반(픽업 서쪽)·창가 통로와 안 겹침.', fontsize=12.5)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.93, bottom=0.07)
    fig.savefig(DIR + '16F_v5g_카페카운터_확대.png', dpi=110); plt.close(fig)

def fig_hours():
    fig, ax = plt.subplots(figsize=(16, 5))
    segs = [(11.5, 17, '#ffb300', '티·디저트 라운지(3000K)'), (17, 23, '#3949ab', '칵테일 바(2200K·탁상등)')]
    for a, b, c, l in segs:
        ax.add_patch(Rectangle((a, 0.2), b - a, 0.6, fc=c, ec='black')); ax.text((a + b) / 2, 0.5, l, ha='center', va='center', color='white', fontsize=12, weight='bold')
    ax.axvline(17, color='black', ls=':'); ax.text(17, 1.0, '17시 전환: 조명·탁상등·메뉴판, 직원 교대 1번', ha='center', fontsize=10)
    ax.axvline(20, color='#d50000', ls='--'); ax.text(20, -0.2, '20:00 백화점 닫음 → 16층 직통 손님 EV 1대 야간 모드', color='#d50000', ha='center', fontsize=10)
    ax.set_xlim(10, 24); ax.set_ylim(-0.5, 1.3); ax.set_xticks(range(10, 25)); ax.set_xticklabels([f'{h}시' for h in range(10, 25)]); ax.set_yticks([])
    for sp in ('left', 'right', 'top'): ax.spines[sp].set_visible(False)
    ax.set_title('바 영업 시간(결정됨, 광수 12/20 20:42) — 11:30~23:00', fontsize=14, fontproperties=fm.FontProperties(fname=FONTB, size=14))
    fig.subplots_adjust(left=0.02, right=0.99, top=0.85, bottom=0.15)
    fig.savefig(DIR + '16F_v5g_바영업시간_결정됨.png', dpi=100); plt.close(fig)

if __name__ == '__main__':
    fig_all(); fig_cafe(); fig_bar(); fig_rest(); fig_exit(); fig_counter(); fig_hours()
