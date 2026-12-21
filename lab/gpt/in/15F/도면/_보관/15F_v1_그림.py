# 15층 v1 그림 — 전체 1장 + 서쪽 끝 확대 + 가운데(점장실·회의실 줄) 확대 + EV 홀 확대 (폰에서 보이게 큰 글씨)
import json, math
from shapely.geometry import Polygon, box
from shapely.ops import unary_union
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP, Rectangle, Circle, Arc
matplotlib.rcParams['font.family'] = 'Noto Sans CJK KR'
DIR = '/home/claude/factory-sim/lab/gpt/in/15F/도면/'
D = json.load(open(DIR + '15F_v1_안.json')); C = json.load(open(DIR + '15F_v1_검사결과.json'))
def pg(p): return Polygon(p) if isinstance(p[0][0], (int, float)) else unary_union([Polygon(q) for q in p])
BLUE, STONE, RED, NUM = '#1565C0', '#6E6E6E', '#D32F2F', '#C2185B'
FILL = dict(office='#DCE6F0', meeting='#E3DDF0', corridor='#FBF3D5', hall='#F3E3C3', store='#E6E1D6', pantry='#DDEBDD', tech='#E8D9D9', nook='#FFE9A8', wc='#9FD3D8')
NAME = {'입구 홀·출입 게이트': '입구 홀\n카드 게이트', '안전·보안 보조실': '안전·보안\n보조실\n(CCTV 보조)', '시설 당직·통신실': '시설 당직\n·통신실\n(서버)',
        '장애인·가족 화장실(서)': '장애인\n화장실', '장애인·가족 화장실(동)': '장애인\n화장실', '전망 쉼터(서)': '전망 쉼터\n(옛 계단)', '전망 쉼터(동)': '전망 쉼터\n(옛 계단)',
        '고객관리팀': '고객관리팀\n(VIP·상품권)', '영업지원팀': '영업지원팀', '비서·대기': '비서·대기', '문서고·복합기': '문서고\n복합기',
        '소회의실(6인)': '소회의실\n(6인)', '중회의실(8인)': '중회의실\n(8인)', '총무·시설팀': '총무·시설팀', '안 복도': '안 복도 1.6 m'}
LPOS = {'직원 복도': (40, 62.6), '안 복도': (34.0, 70.8), '점장실': (33.2, 77.0), '대회의실(18인)': (41.8, 77.1), '중회의실(8인)': (48.6, 76.6),
        '영업지원팀': (12.35, 62.85), '총무·시설팀': (67.65, 62.85), 'MD팀(상품)': (6.3, 59.5), '고객관리팀': (73.4, 59.5),
        '안전·보안 보조실': (6.4, 70.6), '시설 당직·통신실': (73.7, 70.0), '입구 홀·출입 게이트': (40.0, 68.75), '비서·대기': (31.3, 69.4),
        '소회의실(6인)': (35.65, 69.2), '문서고·복합기': (44.2, 68.4), '탕비실': (48.55, 69.4), '전망 쉼터(서)': (6.4, 55.5), '전망 쉼터(동)': (73.6, 55.5)}
CORE = {'계단 A(피난)': '계단 A\n(피난)', '계단 B(피난)': '계단 B\n(피난)', '부속실(서)': '부속실', '부속실(동)': '부속실', '비상 승강장(서)': '비상\n승강장',
        '비상 승강장(동)': '비상\n승강장', '비상용 EV(서)': '비상용\nEV', '비상용 EV(동)': '비상용\nEV', '고객 EV 1(서)': 'EV 1', '고객 EV 2(서)': 'EV 2',
        '고객 EV 1(동)': 'EV 1', '고객 EV 2(동)': 'EV 2', '여자 화장실(서)': '여자\n화장실', '남자 화장실(서)': '남자\n화장실', '여자 화장실(동)': '여자\n화장실',
        '남자 화장실(동)': '남자\n화장실', '화물 EV(서)': '화물 EV', '화물 EV(동)': '화물 EV', '설비·배관 샤프트(서)': '샤프트', '설비·배관 샤프트(동)': '샤프트',
        '서쪽 EV 홀': '서쪽\nEV 홀', '동쪽 EV 홀': '동쪽\nEV 홀'}
ROOF_W = Polygon([(4.0, 52.7), (20.0, 52.7), (20.0, 47.55), (9.8, 47.55), (9.8, 46.0), (4.05, 46.0), (4.05, 47.55), (4.0, 47.55)])
ROOF_E = Polygon([(80 - x, y) for x, y in ROOF_W.exterior.coords])

def fillg(ax, g, fc, ec='#333', lw=0.8, z=1, **kw):
    for q in ([g] if g.geom_type == 'Polygon' else g.geoms):
        ax.add_patch(MP(list(q.exterior.coords), closed=True, fc=fc, ec=ec, lw=lw, zorder=z, **kw))
def T(ax, x, y, s, fs, c='#0D2A4A', w='bold', bg=True, z=30):
    ax.text(x, y, s, fontsize=fs, ha='center', va='center', color=c, weight=w, zorder=z, clip_on=True, linespacing=1.05,
            bbox=dict(fc='white', ec='none', alpha=0.78, pad=0.25) if bg else None)

def plan(ax, fs=10, sw=1.0, numfs=13, furn_lab=False, xr=None, yr=None):
    for g in (ROOF_W, ROOF_E): fillg(ax, g, '#E4E0D6', ec='#9A968C', lw=1, hatch='///', z=0)
    fillg(ax, Polygon(D['판']), '#FFFFFF', ec='none', z=0.5)
    for n, c in D['코어'].items():
        g = pg(c['poly']); hall = c['kind'] == 'hall'
        fillg(ax, g, '#F3E3C3' if hall else ('#9FD3D8' if c['kind'] == 'wc' else '#B4B4B4'), z=1)
    for n, r in D['칸'].items():
        fillg(ax, pg(r['poly']), FILL.get(r['kind'], '#EEE'), z=1.2)
    # 가구
    for o in D['objs']:
        x0, y0, x1, y1 = o['box']
        if o['kind'] == 'chair': ax.add_patch(Circle(((x0 + x1) / 2, (y0 + y1) / 2), min(x1 - x0, y1 - y0) / 2, fc=o['col'], ec='k', lw=0.3, zorder=5))
        elif o['kind'] == 'plant': ax.add_patch(Circle(((x0 + x1) / 2, (y0 + y1) / 2), min(x1 - x0, y1 - y0) / 2, fc='#4F7A3A', ec='#20401A', lw=0.6, zorder=5))
        else:
            ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc=o['col'], ec='k', lw=0.4, zorder=4.5))
            if o.get('cushion'):
                ax.add_patch(Rectangle((x0 + 0.06, y0 + 0.06), x1 - x0 - 0.12, y1 - y0 - 0.12, fc=o['cushion'], ec='none', zorder=4.6, alpha=0.7))
    # 벽
    for w in D['walls']:
        pts = w.get('pts') or [w['a'], w['b']]
        xs, ys = zip(*pts)
        if w['kind'] == 'glass_ext': ax.plot(xs, ys, color=BLUE, lw=7 * sw, solid_capstyle='butt', zorder=12)
        elif w['kind'] == 'wall_ext': ax.plot(xs, ys, color=STONE, lw=7 * sw, solid_capstyle='butt', zorder=12)
        elif w['kind'] == 'wall_court': ax.plot(xs, ys, color='#444', lw=2.5 * sw, zorder=12)
        elif w['kind'] == 'wall': ax.plot(xs, ys, color='#111', lw=1.6 * sw, zorder=11)
    for w in D['walls']:
        if w['kind'] != 'door': continue
        (ax_, ay), (bx, by) = w['a'], w['b']
        ax.plot([ax_, bx], [ay, by], color=RED, lw=5 * sw, solid_capstyle='butt', zorder=13)
        if w.get('swing') and not w.get('slide'):
            r = w['w'] / 2 if w.get('double') else w['w']
            sgn = {'N': 1, 'S': -1, 'E': 1, 'W': -1}[w['swing']]
            hinges = [(w['a'], w['b'])] if not w.get('double') else [(w['a'], None), (w['b'], None)]
            for h, _ in hinges:
                if w['o'] == 'h':
                    other = w['b'] if h == w['a'] else w['a']
                    dirx = 1 if other[0] > h[0] else -1
                    a0 = 0 if dirx == 1 else 180; a1 = 90 * sgn
                    th = sorted([a0, a0 + (90 * sgn if dirx == 1 else -90 * sgn)])
                else:
                    other = w['b'] if h == w['a'] else w['a']
                    diry = 1 if other[1] > h[1] else -1
                    a0 = 90 if diry == 1 else 270
                    th = sorted([a0, a0 + (-90 * sgn if diry == 1 else 90 * sgn)])
                ax.add_patch(Arc(h, 2 * r, 2 * r, theta1=th[0], theta2=th[1], color=RED, lw=1.2 * sw, ls='--', zorder=13))
    # 글씨
    for n, r in D['칸'].items():
        g = pg(r['poly'])
        x, y = LPOS.get(n, (g.representative_point().x, g.representative_point().y))
        if xr and not (xr[0] <= x <= xr[1] and yr[0] <= y <= yr[1]): continue
        nm = NAME.get(n, n); ar = '' if r['kind'] in ('corridor', 'wc') else f"\n{r['면적']:.0f}㎡"
        if n == '직원 복도': nm, ar = '직원 복도 (U자, 중정 둘레) — 손님 안 옴', ''
        T(ax, x, y, nm + ar, fs * (1.15 if r['kind'] not in ('wc',) else 0.8))
    for n, c in D['코어'].items():
        g = pg(c['poly']); p = g.representative_point()
        if xr and not (xr[0] <= p.x <= xr[1] and yr[0] <= p.y <= yr[1]): continue
        T(ax, p.x, p.y + (3.0 if c['kind'] == 'hall' else 0), CORE.get(n, n), fs * 0.8, c='#222', w='normal', bg=c['kind'] == 'hall')
    # 바뀐 곳 번호
    for ch in D['바뀐곳']:
        x0, y0, x1, y1 = ch['box']
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        pos = {1: (42.0, 72.25), 2: (40.0, 70.25), 3: (44.0, 77.15), 4: (3.3, 59.3), 5: (76.7, 59.3), 6: (12.0, 51.6), 7: (68.0, 51.6),
               8: (10.5, 49.0), 9: (69.5, 49.0), 10: (27.8, 78.2), 11: (52.2, 78.2), 12: (6.2, 72.6), 13: (73.7, 72.6)}[ch['n']]
        if xr and not (xr[0] <= pos[0] <= xr[1] and yr[0] <= pos[1] <= yr[1]): continue
        ax.text(*pos, str(ch['n']), fontsize=numfs, ha='center', va='center', color='white', weight='bold', zorder=40, clip_on=True,
                bbox=dict(boxstyle='circle,pad=0.25', fc=NUM, ec='white', lw=1.5))
    ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([])
    for s in ax.spines.values(): s.set_visible(False)

def deadend(ax, fs):
    for sx in (1, -1):
        X = (lambda x: x) if sx == 1 else (lambda x: 80 - x)
        pts = [(X(4.6), 53.9), (X(18.6), 53.9), (X(18.6), 64.6), (X(21.2), 64.6), (X(21.2), 65.4)]
        ax.plot([p[0] for p in pts], [p[1] for p in pts], color='#AD1457', lw=2.5, ls='--', zorder=20)
        T(ax, X(13.0), 54.5, f"막다른 길 약 {C['값']['예외 대기 — 막다른 길(쉼터 끝 → 계단, m)']['서']:.0f} m → 계단 {'A' if sx == 1 else 'B'}\n(예외 대기: 광수 질문 ③)", fs, c='#AD1457')

LEG = '파랑 굵은 선 = 바깥 유리(고정 접합 강화)   회색 굵은 선 = 돌판(막힌 바깥벽)   검정 = 안쪽 벽(유리 아님)   빨강 = 문(점선 호 = 여닫이 도는 자리)   분홍 번호 = 바뀐 곳   빗금 = 아래 14층 지붕(사람 안 나감)'
# ============ 전체 ============
fig = plt.figure(figsize=(30, 17.5))
ax = fig.add_axes([0.01, 0.30, 0.98, 0.63])
plan(ax, fs=11, sw=1.0, numfs=16); deadend(ax, 10)
ax.set_xlim(2.5, 77.5); ax.set_ylim(46.0, 79.3)
ax.set_title('15층 v1 정식 도면 — 안 가 「칸막이 방」 (위 = 북, 사람 0명 · 가구만)', fontsize=28, weight='bold')
fig.text(0.5, 0.285, LEG, ha='center', fontsize=15)
fig.text(0.02, 0.255, '바뀐 곳', fontsize=19, weight='bold', color=NUM)
CL = D['바뀐곳']; half = (len(CL) + 1) // 2
for i, c in enumerate(CL):
    col, row = divmod(i, half)
    fig.text(0.02 + col * 0.49, 0.225 - row * 0.027, f"{c['n']:>2}. {c['t']}", fontsize=15, weight='bold', color='#222')
fig.text(0.02, 0.022, C['한줄'], fontsize=13, color='#006400', weight='bold', wrap=True)
fig.savefig(DIR + '15F_v1_전체.png', dpi=80); plt.close(fig)

# ============ 확대 ============
def zoom(xr, yr, fname, title, size, notes, fs=21, numfs=26, sw=1.6, dead=False, furnlab=None):
    fig = plt.figure(figsize=size)
    ax = fig.add_axes([0.01, 0.13, 0.98, 0.79])
    plan(ax, fs=fs, sw=sw, numfs=numfs, xr=xr, yr=yr)
    if dead: deadend(ax, fs * 0.85)
    for x, y, s in (furnlab or []): T(ax, x, y, s, fs * 0.8, c='#5A2D00', w='bold')
    ax.set_xlim(*xr); ax.set_ylim(*yr)
    ax.set_title(title, fontsize=fs * 1.6, weight='bold')
    fig.text(0.5, 0.095, LEG, ha='center', fontsize=fs * 0.62, wrap=True)
    for i, s in enumerate(notes): fig.text(0.02, 0.06 - i * 0.03, s, fontsize=fs * 0.72, color='#222', weight='bold')
    fig.savefig(DIR + fname, dpi=80); plt.close(fig)

zoom((2.5, 22.5), (46.0, 73.5), '15F_v1_서쪽확대.png', '15층 서쪽 끝 확대 — 전망 쉼터·바깥 유리·팀 방 (동쪽은 좌우만 뒤집은 같은 모양)', (20, 25),
     ['쉼터 = 옛 W2 계단 자리 17㎡ · 바깥 유리 2면(서·남) · 남쪽 유리 16 m(쉼터 + 복도 끝), 밑 턱 0.45 m = 벤치 · 옆 유리 안쪽 1.05 m 기대는 선반',
      '보안 보조실·화장실·화물 EV 바깥벽 = 돌판(회색) · 판 밖 옛 계단 가는 길 조각 지움(8번) · 막다른 길은 광수 질문 ③ 대기'],
     dead=True, furnlab=[(6.6, 53.0, '턱 벤치 0.45'), (4.9, 53.85, '기대는 선반 1.05'), (6.3, 62.25, '← 매출 상황판(벽)')])
zoom((27.0, 53.0), (64.8, 79.0), '15F_v1_가운데확대.png', '15층 가운데 확대 — 점장실·회의실 줄 + 입구 홀 → 안 복도 문', (26, 17.5),
     ['입구 홀: 복도 → 카드 게이트 → 위쪽 문(1.2 m 자동 미닫이, 2번) → 안 복도 1.6 m → 점장실·회의실·비서·탕비 / 안 복도 양 끝 = EV 홀',
      '북쪽 곡면(점장실·대·중회의실·EV 홀 끝) = 바깥 유리 · 방↔복도 벽은 보통 벽 · 대회의실 문 2개는 밖여닫이, 0.95 m 들여서 안 복도 안 막음'],
     furnlab=[(40.0, 67.2, '카드 게이트 2대'), (41.8, 74.6, '탁자 600×150 · 의자 17'), (31.8, 76.3, '애쉬 책상')])
# EV 홀: 서·동 두 칸 나란히
fig = plt.figure(figsize=(22, 21))
for k, (xr, nm) in enumerate((((24.6, 31.0), '서쪽 EV 홀'), ((49.0, 55.4), '동쪽 EV 홀'))):
    ax = fig.add_axes([0.01 + k * 0.5, 0.15, 0.48, 0.78])
    plan(ax, fs=20, sw=1.6, numfs=26, xr=xr, yr=(64.6, 78.4))
    hx = 27.8 if k == 0 else 52.2
    T(ax, hx, 77.0, nm, 26, c='#5A2D00')
    T(ax, hx - (0.4 if k == 0 else -0.4), 68.5, 'EV 문 앞\n2.2 m 비움', 18, c='#5A2D00')
    xb = 28.25 if k == 0 else 51.75
    for y, t in ((66.2, '분리\n수거함'), (67.0, '화분'), (68.2, '벤치\n3인'), (72.6, '벤치\n3인'), (74.5, '벤치\n3인'), (76.0, '분리\n수거함'), (70.8, '안 복도\n문 앞\n비움')):
        T(ax, xb, y, t, 15, c='#333')
    ax.set_xlim(*xr); ax.set_ylim(64.6, 78.4); ax.set_title(nm + ' (끝 = 바깥 유리)', fontsize=28, weight='bold')
fig.suptitle('15층 EV 홀 확대 — 16·17층과 같은 꾸밈 + 끝 바깥 유리', fontsize=34, weight='bold')
fig.text(0.5, 0.11, LEG, ha='center', fontsize=13, wrap=True)
for i, t in enumerate(['EV 홀마다: 벤치 3인 × 3(애쉬 + 방석) · 분리수거함 3칸 × 2 · 화분 1 — 16층 v5h·17층 v3f와 같은 크기(50×180·45×90·Ø44), 벽에 붙임',
                       'EV 문 앞 2.2 m 비움 · 안 복도 끝 문(포켓 미닫이) 앞 0.9 m 비움 · 북쪽 끝 = 바깥 유리(가리던 벽판 뺌, 10·11번) · 색만 15층(애쉬·청회)']):
    fig.text(0.02, 0.07 - i * 0.03, t, fontsize=16, weight='bold', color='#222')
fig.savefig(DIR + '15F_v1_EV홀확대.png', dpi=80); plt.close(fig)
print('그림 4장 저장')
