# 15층 v3 그림 — 전체 1장(모든 칸 용도 한글 + 바뀐 곳 번호, 유리 파랑·막힌 벽 회색) + 전망 쉼터 확대(서·동) (폰에서 보이게 큰 글씨)
import json, math
from shapely.geometry import Polygon, box
from shapely.ops import unary_union
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP, Rectangle, Circle, Arc
matplotlib.rcParams['font.family'] = 'Noto Sans CJK KR'
DIR = '/home/claude/factory-sim/lab/gpt/in/15F/도면/'
D = json.load(open(DIR + '15F_v3_안.json')); C = json.load(open(DIR + '15F_v3_검사결과.json'))
def pg(p): return Polygon(p) if isinstance(p[0][0], (int, float)) else unary_union([Polygon(q) for q in p])
BLUE, STONE, RED, NUM = '#1565C0', '#6E6E6E', '#D32F2F', '#C2185B'
FILL = dict(office='#DCE6F0', meeting='#E3DDF0', corridor='#FBF3D5', hall='#F3E3C3', store='#E6E1D6', pantry='#DDEBDD', tech='#E8D9D9', nook='#FFE9A8', wc='#9FD3D8', evhall='#F6D7A7')
NAME = {'입구 홀·출입 게이트': '입구 홀\n카드 게이트', '안전·보안 보조실': '안전·보안\n보조실\n(CCTV 보조)', '시설 당직·통신실': '시설 당직\n·통신실\n(서버)',
        '장애인·가족 화장실(서)': '장애인\n화장실', '장애인·가족 화장실(동)': '장애인\n화장실', '전망 쉼터(서)': '전망 쉼터\n(옛 계단)', '전망 쉼터(동)': '전망 쉼터\n(옛 계단)',
        '고객관리팀': '고객관리팀\n(VIP·상품권)', '영업지원팀': '영업지원팀', '비서·대기': '비서·대기', '문서고·복합기': '문서고\n복합기',
        '소회의실(6인)': '소회의실\n(6인)', '중회의실(8인)': '중회의실\n(8인)', '총무·시설팀': '총무·시설팀', '안 복도': '안 복도 1.6 m',
        '직원 EV 홀(서)': '직원 EV 홀', '직원 EV 홀(동)': '직원 EV 홀', 'MD팀(상품)': 'MD팀(상품)'}
LPOS = {'직원 복도': (40, 62.6), '안 복도': (34.0, 70.8), '점장실': (33.2, 77.0), '대회의실(18인)': (41.8, 77.1), '중회의실(8인)': (48.6, 76.6),
        '영업지원팀': (11.3, 62.45), '총무·시설팀': (68.7, 62.45), 'MD팀(상품)': (13.0, 59.45), '고객관리팀': (67.0, 59.45), '직원 EV 홀(서)': (5.55, 61.0), '직원 EV 홀(동)': (74.45, 61.0),
        '안전·보안 보조실': (6.4, 70.6), '시설 당직·통신실': (73.7, 70.0), '입구 홀·출입 게이트': (40.0, 68.75), '비서·대기': (31.3, 69.4),
        '소회의실(6인)': (35.65, 69.2), '문서고·복합기': (44.2, 68.4), '탕비실': (48.55, 69.4), '전망 쉼터(서)': (6.4, 55.5), '전망 쉼터(동)': (73.6, 55.5)}
CORE = {'계단 A(피난)': '계단 A\n(피난)', '계단 B(피난)': '계단 B\n(피난)', '부속실(서)': '부속실', '부속실(동)': '부속실', '비상 승강장(서)': '비상\n승강장',
        '비상 승강장(동)': '비상\n승강장', '비상용 EV(서)': '비상용\nEV', '비상용 EV(동)': '비상용\nEV', '고객 EV 1(서)': 'EV 1', '고객 EV 2(서)': 'EV 2',
        '고객 EV 1(동)': 'EV 1', '고객 EV 2(동)': 'EV 2', '여자 화장실(서)': '여자\n화장실', '남자 화장실(서)': '남자\n화장실', '여자 화장실(동)': '여자\n화장실',
        '남자 화장실(동)': '남자\n화장실', '화물 EV(서)': '화물 EV', '화물 EV(동)': '화물 EV', '설비·배관 샤프트(서)': '샤프트', '설비·배관 샤프트(동)': '샤프트',
        '서쪽 EV 홀': '서쪽\nEV 홀', '동쪽 EV 홀': '동쪽\nEV 홀', '직원 EV(서)': '직원 EV\n(W3)', '직원 EV(동)': '직원 EV\n(E3)'}
ROOF_W = Polygon([(4.0, 52.7), (20.0, 52.7), (20.0, 47.55), (4.0, 47.55)])   # a25 14층 판이 15층 밖으로 나온 띠(16 × 5.15 m) — 위는 경사 지붕
ROOF_E = Polygon([(80 - x, y) for x, y in ROOF_W.exterior.coords])

def fillg(ax, g, fc, ec='#333', lw=0.8, z=1, **kw):
    for q in ([g] if g.geom_type == 'Polygon' else g.geoms):
        ax.add_patch(MP(list(q.exterior.coords), closed=True, fc=fc, ec=ec, lw=lw, zorder=z, **kw))
def T(ax, x, y, s, fs, c='#0D2A4A', w='bold', bg=True, z=30):
    ax.text(x, y, s, fontsize=fs, ha='center', va='center', color=c, weight=w, zorder=z, clip_on=True, linespacing=1.05,
            bbox=dict(fc='white', ec='none', alpha=0.78, pad=0.25) if bg else None)

def plan(ax, fs=10, sw=1.0, numfs=13, furn_lab=False, xr=None, yr=None, skip=()):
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
        if w['kind'] in ('glass_ext', 'glass_court'): ax.plot(xs, ys, color=BLUE, lw=7 * sw, solid_capstyle='butt', zorder=12)
        elif w['kind'] in ('wall_ext', 'wall_court'): ax.plot(xs, ys, color=STONE, lw=7 * sw, solid_capstyle='butt', zorder=12)
        elif w['kind'] == 'skin_ext':
            ax.plot(xs, ys, color=STONE, lw=7 * sw, solid_capstyle='butt', zorder=12)
            ax.plot(xs, ys, color='#64B5F6', lw=2.6 * sw, solid_capstyle='butt', zorder=12.5)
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
        if n in skip or (xr and not (xr[0] <= x <= xr[1] and yr[0] <= y <= yr[1])): continue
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
        pos = {1: (42.0, 72.25), 2: (40.0, 70.25), 3: (44.0, 77.15), 4: (2.9, 61.1), 5: (77.1, 61.1), 6: (12.0, 51.6), 7: (68.0, 51.6),
               8: (27.8, 78.2), 9: (52.2, 78.2), 10: (6.2, 72.6), 11: (73.7, 72.6), 12: (17.4, 58.0), 13: (62.6, 58.0), 14: (17.0, 75.9), 15: (40.0, 59.6)}[ch['n']]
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

LEG = '파랑 굵은 선 = 유리(보임)   회색 굵은 선 = 막힌 벽(경사 지붕·지붕 테두리 띠에 막힘)   회색+하늘 줄 = 겉 유리 띠 + 안 막힌 벽(화장실·코어)   검정 = 안쪽 벽(유리 아님)   빨강 = 문   분홍 번호 = 바뀐 곳   빗금 = 14층 띠(위는 경사 지붕)'
# ============ 전체 ============
fig = plt.figure(figsize=(30, 18.5))
ax = fig.add_axes([0.01, 0.31, 0.98, 0.62])
plan(ax, fs=11, sw=1.0, numfs=16)
for x in (12.0, 68.0): T(ax, x, 49.0, '14층 띠(바닥 아님 — 위는 경사 지붕)', 11, c='#5A5040', w='bold')
ax.set_xlim(2.0, 78.0); ax.set_ylim(46.8, 79.3)
ax.set_title('15층 v3 도면 — 보이는 곳만 유리(파랑) · 경사 지붕에 막히는 곳 = 막힌 벽(회색) · 위 = 북, 사람 0명', fontsize=27, weight='bold')
fig.text(0.5, 0.295, LEG, ha='center', fontsize=15)
fig.text(0.02, 0.265, '바뀐 곳 (지금 게임 a25와 비교)', fontsize=19, weight='bold', color=NUM)
CL = D['바뀐곳']; half = (len(CL) + 1) // 2
for i, c in enumerate(CL):
    col, row = divmod(i, half)
    fig.text(0.02 + col * 0.49, 0.24 - row * 0.023, f"{c['n']:>2}. {c['t']}", fontsize=14, weight='bold', color='#222')
fig.text(0.02, 0.03, C['한줄'], fontsize=12.5, color='#006400', weight='bold', wrap=True)
fig.savefig(DIR + '15F_v3_전체.png', dpi=80); plt.close(fig)

# ============ 전망 쉼터 확대(서·동) ============
fig = plt.figure(figsize=(24, 11))
for k, (xr, nm) in enumerate((((2.3, 21.3), '서쪽 전망 쉼터 + 복도 남쪽 끝'), ((58.7, 77.7), '동쪽 전망 쉼터 + 복도 남쪽 끝'))):
    ax = fig.add_axes([0.01 + k * 0.5, 0.27, 0.48, 0.62])
    yr = (51.2, 58.6)
    plan(ax, fs=15, sw=1.7, numfs=24, xr=xr, yr=(53.0, 58.6), skip=('전망 쉼터(서)', '전망 쉼터(동)'))
    X = (lambda x: x) if k == 0 else (lambda x: 80 - x)
    for x, y, t in ((5.5, 54.3, '턱 벤치\n(옆 유리 앞)'), (5.9, 56.55, '기대는 선반\n+ 스툴'), (5.9, 53.75, '등받이 벤치 + 액자'),
                    (12.0, 51.8, '막힌 벽 16 m (경사 지붕에 막힘)'), (18.0, 56.4, '중정 쪽 유리\n+ 창 보는 벤치'), (6.6, 55.45, '전망 쉼터\n(옛 계단) 17㎡'), (12.4, 54.6, '복도(a25 라운지 자리)')):
        T(ax, X(x), y, t, 13.5, c='#333')
    T(ax, X(2.95), 55.4, '옆 유리\n(경치)', 14, c=BLUE)
    ax.set_xlim(*xr); ax.set_ylim(*yr); ax.set_title(nm, fontsize=25, weight='bold')
fig.suptitle('15층 v3 전망 쉼터 — 남쪽은 막힌 벽, 옆(서·동) 유리로 경치를 봄', fontsize=32, weight='bold')
fig.text(0.5, 0.215, LEG, ha='center', fontsize=12.5, wrap=True)
for i, t in enumerate(['남쪽 유리 16 m(쉼터 4 + 복도 12) × 2 → 막힌 벽: 밖이 14층 경사 지붕 밑면이라 안 보이고, 아래 14층 탈의실이 보이는 곳(주황)도 있었음',
                       '쉼터 옆 유리(지도 파랑, 약 3.3 m)에 턱 벤치 1.8 m(턱 0.45) + 기대는 선반 1.25 m + 높은 스툴, 남쪽 막힌 벽엔 등받이 벤치 2인 + 액자',
                       '복도 다리의 a25 라운지(벤치·탁자)는 그대로 — 앞이 막힌 벽이라 복도 쉼 자리로. 중정 쪽 유리 앞 2인 벤치(통로 2.85 m 남음)']):
    fig.text(0.02, 0.15 - i * 0.05, t, fontsize=16, weight='bold', color='#222')
fig.savefig(DIR + '15F_v3_쉼터확대.png', dpi=80); plt.close(fig)
print('그림 2장 저장')
