# 14층 v1 그림 — 전체 1장(모든 칸·코어 용도 글자 + 바뀐 곳 번호 + 가구 개수표 + 검사 한 줄) + 확대 3장(서쪽 여성 · 동쪽 남성 · 식당·주방)
# 폰에서 보이게 큰 글씨. 광수용 전체 그림은 /home/claude/review/14F_v1/ 에도 복사
import json, shutil, os
from shapely.geometry import Polygon
from shapely.ops import unary_union
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP, Rectangle, Circle, Arc
matplotlib.rcParams['font.family'] = 'Noto Sans CJK KR'
DIR = '/home/claude/factory-sim/lab/gpt/in/14F/도면/'
REV = '/home/claude/review/14F_v1/'
D = json.load(open(DIR + '14F_v1_안.json')); C = json.load(open(DIR + '14F_v1_검사결과.json'))
A26 = json.load(open('/home/claude/factory-sim/lab/gpt/a26/src/layout20/floor-14F.json'))
def pg(p): return Polygon(p) if isinstance(p[0][0], (int, float)) else unary_union([Polygon(q) for q in p])
BLUE, STONE, RED, NUM = '#1565C0', '#6E6E6E', '#D32F2F', '#C2185B'
FILL = dict(dining='#FCE8D2', kitchen='#E6E1D6', rest='#DDE3EE', lounge='#DDEBDD', locker_w='#F4DDE6', locker_m='#DCE6F0', wc='#9FD3D8', evhall='#F6D7A7', corridor='#FBF3D5')
NAME = {'직원 식당': '직원 식당 {a}㎡\n86석 + 휠체어 2\n(8인 탁자 9 · 창가 16)', '주방': '주방 {a}㎡\n(전기 전용)',
        '휴게실 2(서) 여성 수면·수유': '휴게실 2(서) {a}㎡\n여성 수면 3\n+ 수유 부스', '휴게실 2(동) 남성 수면': '휴게실 2(동) {a}㎡\n남성 수면 4',
        '휴게실 1(서) 커피': '휴게실 1(서) {a}㎡\n커피·짧은 쉼', '휴게실 1(동) 안마': '휴게실 1(동) {a}㎡\n안마·발 쉼',
        '여직원 탈의실': '여직원 탈의실 {a}㎡\n사물함 64 + 여분 8\n화장대 6 · 세면대 2\n(샤워 없음)', '남직원 탈의실': '남직원 탈의실 {a}㎡\n사물함 40 + 여분 8\n세면대 2 · 세면 거울 4\n(샤워 없음)',
        '장애인·가족 화장실 1(서)': '장애인\n화장실 1', '장애인·가족 화장실 2(동)': '장애인\n화장실 2', '직원 EV 홀(서)': '직원 EV 홀(서)', '직원 EV 홀(동)': '직원 EV 홀(동)',
        '직원 복도': '직원 복도 (U자, 중정 둘레) — 손님 안 옴'}
LPOS = {'직원 식당': (35.6, 67.1), '주방': (47.9, 68.4), '휴게실 2(서) 여성 수면·수유': (7.0, 70.8), '휴게실 2(동) 남성 수면': (73.0, 70.8), '휴게실 1(서) 커피': (11.9, 62.05),
        '휴게실 1(동) 안마': (68.0, 62.05), '여직원 탈의실': (13.0, 54.5), '남직원 탈의실': (65.6, 58.5), '장애인·가족 화장실 1(서)': (15.33, 56.26), '장애인·가족 화장실 2(동)': (64.68, 56.02),
        '직원 EV 홀(서)': (6.6, 61.0), '직원 EV 홀(동)': (73.4, 61.0), '직원 복도': (40.0, 64.05)}
CORE = {'계단 A': '계단 A\n(피난, 17층까지)', '계단 B': '계단 B\n(피난, 17층까지)', '계단 W2': '계단 W2\n14층이 꼭대기\n↓ 아래로만', '계단 E2': '계단 E2\n14층이 꼭대기\n↓ 아래로만',
        '부속실 A': '부속실', '부속실 B': '부속실', '부속실 W2': '부속실', '부속실 E2': '부속실', '비상 승강장 A': '비상\n승강장', '비상 승강장 B': '비상\n승강장',
        '비상용 EV(서)': '비상용\nEV', '비상용 EV(동)': '비상용\nEV', '고객 EV 1(서)': 'EV 1', '고객 EV 2(서)': 'EV 2', '고객 EV 1(동)': 'EV 1', '고객 EV 2(동)': 'EV 2',
        '여자 화장실(서)': '여자\n화장실', '남자 화장실(서)': '남자\n화장실', '여자 화장실(동)': '여자\n화장실', '남자 화장실(동)': '남자\n화장실',
        '화물 EV W2': '화물 EV\n(16층까지)', '화물 EV E2': '화물 EV\n(16층까지)', '설비·배관 샤프트(서)': '샤프트', '설비·배관 샤프트(동)': '샤프트\n(주방 덕트)',
        '서쪽 EV 홀': '서쪽\nEV 홀', '동쪽 EV 홀': '동쪽\nEV 홀', '직원 EV W3': '직원 EV W3\n(1~15층)', '직원 EV E3': '직원 EV E3\n(1~15층)'}
ROOF = [Polygon([(4.0, 45.3), (20.0, 45.3), (20.0, 47.55), (4.0, 47.55)]), Polygon([(60.0, 45.3), (76.0, 45.3), (76.0, 47.55), (60.0, 47.55)])]
def fillg(ax, g, fc, ec='#333', lw=0.8, z=1, **kw):
    for q in ([g] if g.geom_type == 'Polygon' else g.geoms):
        ax.add_patch(MP(list(q.exterior.coords), closed=True, fc=fc, ec=ec, lw=lw, zorder=z, **kw))
def T(ax, x, y, s, fs, c='#0D2A4A', w='bold', bg=True, z=30):
    ax.text(x, y, s, fontsize=fs, ha='center', va='center', color=c, weight=w, zorder=z, clip_on=True, linespacing=1.05,
            bbox=dict(fc='white', ec='none', alpha=0.8, pad=0.25) if bg else None)
def inside(xr, yr, x, y): return (not xr) or (xr[0] <= x <= xr[1] and yr[0] <= y <= yr[1])

def plan(ax, fs=10, sw=1.0, numfs=13, xr=None, yr=None, flab=False):
    for g in ROOF: fillg(ax, g, '#E4E0D6', ec='#9A968C', lw=1, hatch='///', z=0)
    fillg(ax, Polygon(D['판']), '#8A8A8A', ec='none', z=0.4)       # 판(벽 메움 = 회색)
    for n, c in D['코어'].items():
        g = pg(c['poly']); fillg(ax, g, '#F3E3C3' if c['kind'] == 'hall' else ('#9FD3D8' if c['kind'] == 'wc' else ('#C9C9C9' if c['kind'] == 'stair' else '#B4B4B4')), z=1)
    for n, r in D['칸'].items(): fillg(ax, pg(r['poly']), FILL.get(r['kind'], '#EEE'), z=1.2)
    for l in A26['lounge24']:      # a24 복도 라운지(a26 그대로)
        if l[0] in ('B', 'T'): ax.add_patch(Rectangle((l[1], l[2]), l[3] - l[1], l[4] - l[2], fc='#DCD3C3' if l[0] == 'B' else '#D8C7A8', ec='k', lw=0.3, zorder=4))
    for o in D['objs']:
        x0, y0, x1, y1 = o['box']; k = o['kind']; nv = bool(o.get('new')) and o['new'] in (4, 5)
        ec_, lw_ = (NUM, 1.8 * sw) if nv else ('k', 0.4)
        if k in ('chair', 'stool'): ax.add_patch(Circle(((x0 + x1) / 2, (y0 + y1) / 2), min(x1 - x0, y1 - y0) / 2, fc=o['col'], ec='k', lw=0.3, zorder=5))
        elif k == 'plant': ax.add_patch(Circle(((x0 + x1) / 2, (y0 + y1) / 2), min(x1 - x0, y1 - y0) / 2, fc='#4F7A3A', ec='#20401A', lw=0.6, zorder=5))
        elif k == 'table_r': ax.add_patch(Circle(((x0 + x1) / 2, (y0 + y1) / 2), (x1 - x0) / 2, fc=o['col'], ec='k', lw=0.4, zorder=5))
        elif k == 'wheel':
            ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='white', ec=BLUE, lw=0.9, ls='--', zorder=5))
            ax.text((x0 + x1) / 2, (y0 + y1) / 2, '휠', fontsize=fs * 0.55, ha='center', va='center', color=BLUE, zorder=6, clip_on=True)
        elif k == 'ext': ax.add_patch(Circle(((x0 + x1) / 2, (y0 + y1) / 2), 0.16, fc=o['col'], ec='k', lw=0.6, zorder=8))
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
        if flab and inside(xr, yr, (x0 + x1) / 2, (y0 + y1) / 2) and k in ('locker', 'sink', 'vanity', 'booth', 'recliner', 'massage', 'serve', 'cold', 'cook', 'screen', 'equip', 'steel') and (x1 - x0) * (y1 - y0) > 0.25:
            t = o['label'].split('(')[0].split(' — ')[0]
            if k == 'locker': t = ('여분 사물함 ' if '여분' in o['label'] else '사물함 ') + f"{o['lockers']}칸"
            vert = (y1 - y0) > (x1 - x0) * 1.6
            ax.text((x0 + x1) / 2, (y0 + y1) / 2, t, fontsize=fs * 0.42, ha='center', va='center', rotation=90 if vert else 0, color='#222', zorder=9, clip_on=True,
                    bbox=dict(fc='white', ec='none', alpha=0.6, pad=0.1))
    for w in D['walls']:
        pts = w.get('pts') or [w['a'], w['b']]; xs, ys = zip(*pts)
        if w['kind'] in ('glass_ext', 'glass_court'): ax.plot(xs, ys, color=BLUE, lw=7 * sw, solid_capstyle='butt', zorder=12)
        elif w['kind'] in ('wall_ext', 'wall_court'): ax.plot(xs, ys, color=STONE, lw=7 * sw, solid_capstyle='butt', zorder=12)
        elif w['kind'] == 'skin_ext':
            ax.plot(xs, ys, color=STONE, lw=7 * sw, solid_capstyle='butt', zorder=12); ax.plot(xs, ys, color='#64B5F6', lw=2.6 * sw, solid_capstyle='butt', zorder=12.5)
        elif w['kind'] == 'wall': ax.plot(xs, ys, color='#111', lw=1.5 * sw, zorder=11)
    for w in D['walls']:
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
    for n, r in D['칸'].items():
        x, y = LPOS.get(n, (pg(r['poly']).representative_point().x, pg(r['poly']).representative_point().y))
        if not inside(xr, yr, x, y): continue
        small = r['kind'] in ('wc', 'evhall'); s = NAME.get(n, n).format(a=round(r['면적']))
        T(ax, x, y, s, fs * (0.75 if small else (0.85 if r['kind'] == 'rest' else 1.0)))
    for n, c in D['코어'].items():
        p = pg(c['poly']).representative_point()
        if not inside(xr, yr, p.x, p.y): continue
        yy = p.y + (3.4 if c['kind'] == 'hall' else 0)
        T(ax, p.x, yy, CORE.get(n, n), fs * 0.68, c='#222', w='normal', bg=c['kind'] == 'hall' or c['id'] in ('W2', 'E2', 'W3', 'E3'))
    for t, x, y in (('복도 남쪽 끝 = 막힌 벽 12 m\n(경사 지붕에 막힘, 유리 아님)', 14.0, 48.55), ('복도 남쪽 끝 = 막힌 벽 12 m\n(경사 지붕에 막힘)', 66.0, 48.55),
                    ('중정 쪽 유리 + 창 보는 벤치', 40.0, 59.3), ('줄\n↑\n배식', 42.4, 72.0), ('퇴식→', 42.5, 66.9), ('후드 6.0 m · 자동소화 · 덕트 → 동쪽 샤프트', 46.75, 76.0),
                    ('뒷문 앞\n비움', 52.2, 69.1), ('EV 문 앞\n2.2 m 비움', 27.6, 69.0), ('a24 라운지(그대로)', 13.0, 49.25), ('a24 라운지(그대로)', 67.0, 49.25)):
        if inside(xr, yr, x, y): T(ax, x, y, t, fs * 0.55, c='#5A2D00' if '퇴식' in t or '줄' in t or '뒷문' in t or 'EV 문' in t else ('#0D47A1' if '중정' in t else ('#C2185B' if '후드' in t else '#424242')))
    if inside(xr, yr, 40, 55.0): T(ax, 40.0, 55.0, '중정(뚫림)', fs * 1.1, c='#999', bg=False)
    for ch in D['바뀐곳']:
        x, y = ch['pos']
        if not inside(xr, yr, x, y): continue
        ax.text(x, y, str(ch['n']), clip_on=True, fontsize=numfs, ha='center', va='center', color='white', weight='bold', zorder=40,
                bbox=dict(boxstyle='circle,pad=0.25', fc=NUM, ec='white', lw=1.5))
    ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([])
    for s in ax.spines.values(): s.set_visible(False)

LEG = ('파랑 굵은 선 = 유리(보임)   회색 = 막힌 벽(경사 지붕에 막힘)   회색+하늘 줄 = 겉 유리 띠 + 안 막힌 벽(화장실·코어·주방)   검정 = 안쪽 벽(유리 아님)   '
       '빨강 = 문(점선 = 열리는 쪽)   주황 = 퇴식창   분홍 점선 = 후드   노랑 점 = K급 소화기 · 빨강 점 = ABC   분홍 테두리 = 옛 샤워 자리(세면대·여분 사물함)   분홍 번호 = 바뀐 곳   빗금 = 아래 13층 지붕')
os.makedirs(REV, exist_ok=True)
# ============ 전체 ============
fig = plt.figure(figsize=(30, 22))
ax = fig.add_axes([0.01, 0.40, 0.98, 0.555])
plan(ax, fs=11, sw=1.0, numfs=16)
ax.set_xlim(2.0, 78.0); ax.set_ylim(45.3, 79.6)
S = D['식당좌석']; L = D['사물함']
ax.set_title(f"14층 v1 정식 도면 — 직원 시설 층 · 안 가(서 = 여성 / 동 = 남성) · 샤워실 없음 · 식당 {S['의자'] + S['창가']}석 + 휠체어 {S['휠체어']} · 위 = 북, 사람 0명", fontsize=25, weight='bold')
fig.text(0.5, 0.385, LEG, ha='center', fontsize=12)
fig.text(0.02, 0.355, '바뀐 곳 (지금 게임 a26 14층 대비)', fontsize=18, weight='bold', color=NUM)
CHs = D['바뀐곳']; half = (len(CHs) + 1) // 2
for i, ch in enumerate(CHs):
    col, row = divmod(i, half)
    fig.text(0.02 + col * 0.285, 0.33 - row * 0.0185, f"{ch['n']}. {ch['t']}", fontsize=10.5, weight='bold', color='#222')
# 가구 개수표
TOT = D['가구개수표']['합계']; RM = D['가구개수표']['방별']
fig.text(0.585, 0.355, '가구 개수표 (방별 → 합계)', fontsize=18, weight='bold', color=NUM)
cats = [c for c in TOT if TOT[c]]
short = {'직원 식당': '식당', '주방': '주방', '여직원 탈의실': '여 탈의', '남직원 탈의실': '남 탈의', '직원 복도': '복도', '서쪽 EV 홀': 'EV홀 서', '동쪽 EV 홀': 'EV홀 동',
         '직원 EV 홀(서)': '직원EV 서', '직원 EV 홀(동)': '직원EV 동', '휴게실 2(서) 여성 수면·수유': '휴게2 서', '휴게실 2(동) 남성 수면': '휴게2 동', '휴게실 1(서) 커피': '휴게1 서', '휴게실 1(동) 안마': '휴게1 동'}
rms = [r for r in short if r in RM]
x0 = 0.585; cw = 0.0225; y = 0.33
fig.text(x0, y, '종류', fontsize=10.5, weight='bold')
for j, r in enumerate(rms): fig.text(x0 + 0.085 + j * cw, y, short[r], fontsize=8.5, weight='bold', rotation=35)
fig.text(x0 + 0.085 + len(rms) * cw, y, '합계', fontsize=10.5, weight='bold', color=NUM)
for i, c in enumerate(cats):
    yy = y - 0.0175 * (i + 1)
    fig.text(x0, yy, c, fontsize=10.5, weight='bold')
    for j, r in enumerate(rms): fig.text(x0 + 0.088 + j * cw, yy, str(RM[r].get(c, '·')), fontsize=10.5)
    fig.text(x0 + 0.088 + len(rms) * cw, yy, str(TOT[c]), fontsize=10.5, weight='bold', color=NUM)
fig.text(0.02, 0.05, f"자리: 식당 의자 {S['의자']} + 창가 {S['창가']} + 휠체어 {S['휠체어']} · 수면 리클라이너 서 3 / 동 4 · 안마의자 2 · EV 홀 벤치 서 9 / 동 9석 · 직원 EV 홀 6석씩 · 중정 창 벤치 16석\n"
         f"사물함: 여 {L['여직원 탈의실']['기본']} + 여분 {L['여직원 탈의실']['여분']} · 남 {L['남직원 탈의실']['기본']} + 여분 {L['남직원 탈의실']['여분']} = {sum(v['기본'] + v['여분'] for v in L.values())}칸 (기본 104칸 + 옛 샤워 자리 16칸)\n"
         f"피난: 가장 먼 곳 → 계단 {C['값']['계단(A·B·W2·E2)까지 가장 먼 곳(m)']} m (50 m 이하) · 식당 출구 2(D5·E1, 사이 {C['값']['식당 출구 수 · 두 문 사이 · 대각선 절반(m)'][1]} m) · 퇴식창 ↔ D5 {C['값']['퇴식창 ↔ D5(m)']} m\n"
         f"유리: 진짜 유리 {C['값']['길이(m) 진짜 유리·겉 유리 띠·막힌 벽·중정 유리·중정 막힌 벽']['glass_ext']} m · 겉 유리 띠 {C['값']['길이(m) 진짜 유리·겉 유리 띠·막힌 벽·중정 유리·중정 막힌 벽']['skin_ext']} m · 막힌 벽 {C['값']['길이(m) 진짜 유리·겉 유리 띠·막힌 벽·중정 유리·중정 막힌 벽']['wall_ext']} m · 중정 유리 {C['값']['길이(m) 진짜 유리·겉 유리 띠·막힌 벽·중정 유리·중정 막힌 벽']['glass_court']} m (a26 남쪽 멈춤 자리와 같음)",
         fontsize=12.5, weight='bold', color='#222', linespacing=1.45)
fig.text(0.02, 0.012, C['한줄'], fontsize=10.5, color='#006400', weight='bold', wrap=True)
fig.savefig(DIR + '14F_v1_전체.png', dpi=80); plt.close(fig)
# ============ 확대 3장 ============
for fn, title, xr, yr, size in (('서쪽여성', '서쪽 = 여성 구역 (여 탈의실 · 휴게실 1·2(서) · 직원 EV 홀 · 계단 W2)', (2.5, 21.5), (45.3, 74.0), (18, 26)),
                                ('동쪽남성', '동쪽 = 남성 구역 (남 탈의실 · 휴게실 1·2(동) · 직원 EV 홀 · 계단 E2)', (58.5, 77.5), (45.3, 74.0), (18, 26)),
                                ('식당주방', '직원 식당 86석 + 휠체어 2 · 주방(전기) · 고객 EV 홀 서·동', (25.8, 54.2), (64.3, 79.4), (26, 15.5))):
    fig = plt.figure(figsize=size); ax = fig.add_axes([0.01, 0.07, 0.98, 0.86])
    plan(ax, fs=19, sw=1.7, numfs=24, xr=xr, yr=yr, flab=True); ax.set_xlim(*xr); ax.set_ylim(*yr)
    ax.set_title(f'14층 v1 확대 — {title}', fontsize=24 if fn != '식당주방' else 28, weight='bold')
    fig.text(0.5, 0.03, LEG, ha='center', fontsize=10, wrap=True)
    fig.savefig(DIR + f'14F_v1_확대_{fn}.png', dpi=70); plt.close(fig)
for f in ('14F_v1_전체.png', '14F_v1_확대_서쪽여성.png', '14F_v1_확대_동쪽남성.png', '14F_v1_확대_식당주방.png'): shutil.copy(DIR + f, REV + f)
print('그림 4장 저장 + review 복사')
