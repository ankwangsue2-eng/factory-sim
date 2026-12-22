# 15층 v4 그림(12/22 03:07 고침: 7·8번 북쪽 줄 뺌, 번호 자리는 비움) — 전체(바뀐 곳 = v4 복도 의자 더 번호 + 추가 자리 표) + 복도 확대. 아래 v3 설명:
# 15층 v3 그림 — 전체 1장(모든 칸 용도 한글 + 바뀐 곳 번호, 유리 파랑·막힌 벽 회색) + 전망 쉼터 확대(서·동) (폰에서 보이게 큰 글씨)
import json, math
from shapely.geometry import Polygon, box
from shapely.ops import unary_union
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP, Rectangle, Circle, Arc
matplotlib.rcParams['font.family'] = 'Noto Sans CJK KR'
DIR = '/home/claude/factory-sim/lab/gpt/in/15F/도면/'
D = json.load(open(DIR + '15F_v4_안.json')); C = json.load(open(DIR + '15F_v4_검사결과.json'))
def pg(p): return Polygon(p) if isinstance(p[0][0], (int, float)) else unary_union([Polygon(q) for q in p])
BLUE, STONE, RED, NUM = '#1565C0', '#6E6E6E', '#D32F2F', '#C2185B'
FILL = dict(office='#DCE6F0', meeting='#E3DDF0', corridor='#FBF3D5', hall='#F3E3C3', store='#E6E1D6', pantry='#DDEBDD', tech='#E8D9D9', nook='#FFE9A8', wc='#9FD3D8', evhall='#F6D7A7')
NAME = {'입구 홀·출입 게이트': '입구 홀\n카드 게이트', '안전·보안 보조실': '안전·보안\n보조실\n(CCTV 보조)', '시설 당직·통신실': '시설 당직\n·통신실\n(서버)',
        '장애인·가족 화장실(서)': '장애인\n화장실', '장애인·가족 화장실(동)': '장애인\n화장실', '전망 쉼터(서)': '전망 쉼터\n(옛 계단)', '전망 쉼터(동)': '전망 쉼터\n(옛 계단)',
        '고객관리팀': '고객관리팀\n(VIP·상품권)', '영업지원팀': '영업지원팀', '비서·대기': '비서·대기', '문서고·복합기': '문서고\n복합기',
        '소회의실(6인)': '소회의실\n(6인)', '중회의실(8인)': '중회의실\n(8인)', '총무·시설팀': '총무·시설팀', '안 복도': '안 복도 1.6 m',
        '직원 EV 홀(서)': '직원 EV 홀', '직원 EV 홀(동)': '직원 EV 홀', 'MD팀(상품)': 'MD팀(상품)'}
LPOS = {'직원 복도': (40, 64.3), '안 복도': (34.0, 70.8), '점장실': (33.2, 77.0), '대회의실(18인)': (41.8, 77.1), '중회의실(8인)': (48.6, 76.6),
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
        nv = bool(o.get('v4')); ec_ = NUM if nv else 'k'; lw_ = 1.6 * sw if nv else 0.4
        if o['kind'] == 'chair' and nv: ax.add_patch(Rectangle((x0 + 0.05, y0 + 0.05), x1 - x0 - 0.1, y1 - y0 - 0.1, fc=o['col'], ec=ec_, lw=lw_, zorder=5))   # 1인 라운지 의자(네모)
        elif o['kind'] == 'chair': ax.add_patch(Circle(((x0 + x1) / 2, (y0 + y1) / 2), min(x1 - x0, y1 - y0) / 2, fc=o['col'], ec='k', lw=0.3, zorder=5))
        elif o['kind'] == 'plant': ax.add_patch(Circle(((x0 + x1) / 2, (y0 + y1) / 2), min(x1 - x0, y1 - y0) / 2, fc='#4F7A3A', ec=NUM if nv else '#20401A', lw=lw_ if nv else 0.6, zorder=5))
        elif o['kind'] == 'table' and nv: ax.add_patch(Circle(((x0 + x1) / 2, (y0 + y1) / 2), (x1 - x0) / 2, fc=o['col'], ec=ec_, lw=lw_, zorder=5))
        else:
            ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc=o['col'], ec=ec_, lw=lw_, zorder=4.5))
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
        pos = {1: (18.7, 56.4), 2: (61.3, 56.4), 3: (18.4, 59.1), 4: (61.6, 59.1), 5: (26.3, 59.6), 6: (53.7, 59.6),
               7: (33.6, 63.7), 8: (46.4, 63.7), 9: (40.0, 61.0)}[ch['n']]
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
V4 = D['v4추가']; tot_n = sum(1 for o in D['objs'] if o.get('v4')); tot_s = sum(r['자리'] for r in V4)
W = C['값']['북쪽 복도 남은 폭(중정 가구 ↔ 북쪽 벽, m)']
LEG4 = '분홍 테두리 = v4에 새로 넣은 가구(애쉬 2인 벤치 · 청회 네모 = 1인 라운지 의자 · 애쉬 동그라미 = 작은 탁자 · 초록 동그라미 = 화분)   ' + LEG
fig = plt.figure(figsize=(30, 19.5))
ax = fig.add_axes([0.01, 0.34, 0.98, 0.60])
plan(ax, fs=11, sw=1.0, numfs=18)
for x in (12.0, 68.0): T(ax, x, 49.0, '14층 띠(바닥 아님 — 위는 경사 지붕)', 11, c='#5A5040', w='bold')
ax.set_xlim(2.0, 78.0); ax.set_ylim(46.8, 79.3)
ax.set_title(f'15층 v4 도면 — 직원 복도 라인에 의자 더(광수 12/22): {tot_n}개 · 자리 {tot_s}석 추가, 주 복도 통로 1.8 m 이상 · 위 = 북, 사람 0명', fontsize=26, weight='bold')
fig.text(0.5, 0.322, LEG4, ha='center', fontsize=12.5)
fig.text(0.02, 0.29, '바뀐 곳 (v3와 비교) — 분홍 번호 = 추가한 자리', fontsize=19, weight='bold', color=NUM)
hdr = ['번호', '자리', '2인 벤치', '1인 라운지 의자', '작은 탁자', '화분', '앉는 자리']
cx = [0.02, 0.06, 0.40, 0.47, 0.57, 0.64, 0.70]
for x, h in zip(cx, hdr): fig.text(x, 0.262, h, fontsize=15, weight='bold', color='#333')
for i, r in enumerate(V4 + [dict(번호='합', 곳='합계', 벤치2인=sum(r['벤치2인'] for r in V4), 라운지의자=sum(r['라운지의자'] for r in V4), 작은탁자=sum(r['작은탁자'] for r in V4), 화분=sum(r['화분'] for r in V4), 자리=tot_s)]):
    y = 0.238 - i * 0.0215; last = r['곳'] == '합계'
    vals = [str(r['번호']), r['곳'], str(r['벤치2인'] or '-'), str(r['라운지의자'] or '-'), str(r['작은탁자'] or '-'), str(r['화분'] or '-'), f"{r['자리']}석"]
    for x, v in zip(cx, vals): fig.text(x, y, v, fontsize=14.5, weight='bold', color=NUM if last else '#222')
fig.text(0.78, 0.262, '지킨 것', fontsize=15, weight='bold', color='#333')
for i, t in enumerate([f'북쪽 복도 남은 폭 {W} m (1.8 m 이상, 북쪽 벽 앞 비움)', '다리 쪽 남은 폭 2.85 m 이상', '문 앞 0.9 m · EV 문 앞 2.2 m 비움', f"피난 가장 먼 곳 {C['값']['계단 A·B까지 가장 먼 곳(m)']} m (50 m 이하)",
                      'a24 라운지(복도 팔) 그대로, 안 겹침', '16·17층 복도 벤치와 같은 종류', '색 = 애쉬 + 청회 #5B7894']):
    fig.text(0.78, 0.238 - i * 0.0215, '· ' + t, fontsize=13.5, weight='bold', color='#222')
fig.text(0.02, 0.012, C['한줄'], fontsize=11.5, color='#006400', weight='bold', wrap=True)
fig.savefig(DIR + '15F_v4_전체.png', dpi=80); plt.close(fig)

# ============ 복도 확대(서쪽 반 · 동쪽 반) ============
from matplotlib.patches import FancyArrowPatch
def dim(ax, p, q, t, fs):
    ax.add_patch(FancyArrowPatch(p, q, arrowstyle='<->', mutation_scale=22, color='#E65100', lw=2.4, zorder=45))
    T(ax, (p[0] + q[0]) / 2 + (0.0 if p[0] == q[0] else 0), (p[1] + q[1]) / 2, t, fs, c='#E65100', z=46)
obj = D['objs']
def top_of(lbl, xa, xb):
    return max(o['box'][3] for o in obj if lbl in o['label'] and o['box'][0] < xb and o['box'][2] > xa)
def bot_of(lbl, xa, xb):
    return min(o['box'][1] for o in obj if lbl in o['label'] and o['box'][0] < xb and o['box'][2] > xa)
fig = plt.figure(figsize=(22, 24))
for k, (xr, nm) in enumerate((((13.0, 41.0), '서쪽 반 (다리 · 서쪽 EV 홀 앞 · 가운데)'), ((39.0, 67.0), '동쪽 반 (가운데 · 동쪽 EV 홀 앞 · 다리)'))):
    ax = fig.add_axes([0.02, 0.51 - k * 0.47, 0.96, 0.42])
    yr = (53.0, 66.6)
    plan(ax, fs=14, sw=1.6, numfs=26, xr=xr, yr=yr)
    ax.set_xlim(*xr); ax.set_ylim(*yr); ax.set_title(nm, fontsize=26, weight='bold')
    m = (lambda x: x) if k == 0 else (lambda x: 80 - x)
    # 북쪽 복도: 중정 쪽 가구 ↔ 북쪽 벽(벽 쪽 줄 7·8번 뺌, 광수 12/22 03:07)
    xa = m(36.5); t0 = top_of('중정 유리 앞', xa - 1.1, xa + 1.1); b0 = 65.6
    dim(ax, (xa, t0), (xa, b0), f'{b0 - t0:.2f} m', 17)
    # EV 홀 앞: 중정 쪽 가구 ↔ 북쪽 벽(트임)
    xa = m(26.6); t1 = top_of('중정 유리 앞', xa - 1.0, xa + 1.0)
    dim(ax, (xa, t1), (xa, 65.6), f'{65.6 - t1:.2f} m', 17)
    # 다리: 벽 쪽 벤치 ↔ 중정 유리
    xb = m(17.1); yb = 58.6
    from shapely.geometry import LineString as LS
    cl = [w for w in D['walls'] if w['kind'] == 'glass_court'][0]
    hit = LS(cl['pts']).intersection(LS([(10, yb), (70, yb)]))
    gx = sorted([p.x for p in (hit.geoms if hasattr(hit, 'geoms') else [hit])])
    gx = gx[0] if k == 0 else gx[-1]
    dim(ax, (xb, yb), (gx, yb), f'{abs(gx - xb):.2f} m', 17)
    # 서쪽 팔(a24 라운지 앞) — 이번에 손대지 않음
    T(ax, m(14.0), 53.6, '복도 팔: a24 라운지 그대로\n(통로 1.85 m)', 13, c='#555')
fig.suptitle(f'15층 v4 직원 복도 확대 — 분홍 테두리 = 새로 넣은 의자·벤치·화분 ({tot_n}개, 자리 {tot_s}석) · 주황 = 남은 통로 폭', fontsize=25, weight='bold', y=0.985)
fig.text(0.5, 0.012, '2인 벤치 120×45(애쉬 + 방석) · 1인 라운지 의자 70×70(청회 #5B7894) + 작은 탁자 Ø50(애쉬) · 화분 Ø44 — 16·17층 복도 벤치와 같은 종류', ha='center', fontsize=16, weight='bold')
fig.savefig(DIR + '15F_v4_복도확대.png', dpi=72); plt.close(fig)
print('그림 2장 저장')
