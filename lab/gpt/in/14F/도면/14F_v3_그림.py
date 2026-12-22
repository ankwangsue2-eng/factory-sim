# 14층 v3 그림 — 전체 1장(모든 칸·코어 용도 글자 + 바뀐 곳 번호 + v2 재검토 고친 곳 E1~E6 + 가구 개수표 + 검사 한 줄) + 확대 3장(서쪽 여성 · 동쪽 남성 · 식당·주방)
#   + 폰용 전후(같은 자리, 왼쪽 v2 · 오른쪽 v3) E1~E6 → /home/claude/review/14F_v3/전후_*.png
# 폰에서 보이게 큰 글씨. 광수용 그림은 /home/claude/review/14F_v3/ 에도 복사
import json, shutil, os, textwrap
from shapely.geometry import Polygon
from shapely.ops import unary_union
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP, Rectangle, Circle, Arc
matplotlib.rcParams['font.family'] = 'Noto Sans CJK KR'
DIR = '/home/claude/factory-sim/lab/gpt/in/14F/도면/'
REV = '/home/claude/review/14F_v3/'
D = json.load(open(DIR + '14F_v3_안.json')); C = json.load(open(DIR + '14F_v3_검사결과.json'))
D1_ = json.load(open(DIR + '_보관/14F_v2_안.json'))      # 전(v2)
A26 = json.load(open('/home/claude/factory-sim/lab/gpt/a26/src/layout20/floor-14F.json'))
def pg(p): return Polygon(p) if isinstance(p[0][0], (int, float)) else unary_union([Polygon(q) for q in p])
BLUE, STONE, RED, NUM = '#1565C0', '#6E6E6E', '#D32F2F', '#C2185B'
FILL = dict(dining='#FCE8D2', kitchen='#E6E1D6', rest='#DDE3EE', lounge='#DDEBDD', locker_w='#F4DDE6', locker_m='#DCE6F0', wc='#9FD3D8', evhall='#F6D7A7', corridor='#FBF3D5')
NAME = {'직원 식당': '직원 식당 {a}㎡\n86석 + 휠체어 2\n(8인 탁자 7 · 7인+휠체어 탁자 2 · 창가 16)', '주방': '주방 {a}㎡\n(전기 전용)',
        '휴게실 2(서) 여성 수면·수유': '휴게실 2(서) {a}㎡\n여성 수면 3\n+ 수유 부스', '휴게실 2(동) 남성 수면': '휴게실 2(동) {a}㎡\n남성 수면 4',
        '휴게실 1(서) 커피': '휴게실 1(서) {a}㎡\n커피·짧은 쉼', '휴게실 1(동) 안마': '휴게실 1(동) {a}㎡\n안마·발 쉼',
        '여직원 탈의실': '여직원 탈의실 {a}㎡\n사물함 64 + 여분 8\n화장대 6 · 세면대 2\n(샤워 없음)', '남직원 탈의실': '남직원 탈의실 {a}㎡\n사물함 40 + 여분 8\n세면대 2 · 세면 거울 4\n(샤워 없음)',
        '장애인·가족 화장실 1(서)': '장애인\n화장실 1', '장애인·가족 화장실 2(동)': '장애인\n화장실 2', '직원 EV 홀(서)': '직원 EV 홀(서)', '직원 EV 홀(동)': '직원 EV 홀(동)',
        '직원 복도': '직원 복도 (U자, 중정 둘레) — 손님 안 옴'}
LPOS = {'직원 식당': (34.5, 73.05), '주방': (47.3, 68.0), '휴게실 2(서) 여성 수면·수유': (7.0, 72.7), '휴게실 2(동) 남성 수면': (72.45, 67.2), '휴게실 1(서) 커피': (13.05, 61.95),
        '휴게실 1(동) 안마': (68.78, 61.4), '여직원 탈의실': (11.15, 55.9), '남직원 탈의실': (68.95, 57.6), '장애인·가족 화장실 1(서)': (15.33, 56.26), '장애인·가족 화장실 2(동)': (64.68, 56.02),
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
SHORT = {'전기 취반기 3단': '취반기', '회전 국솥 150 L': '국솥', '틸팅 팬 80 L': '틸팅 팬', '인덕션 레인지 2구': '인덕션', '깨끗한 그릇대': '그릇대', '식기세척기': '세척기',
         '콤비 오븐 10단': '오븐', '냉장고 45박스': '냉장', '냉동고 45박스': '냉동', '식기 소독고': '소독고', '롤러 컨베이어·잔반통': '컨베이어', '애벌 세척 싱크': '애벌', '개수대': '개수대',
         '조리원 손 씻는 곳': '손', '퇴식 받는 선반': '퇴식 선반', '배식 보온대': '배식 보온대', '전처리 싱크 2조': '전처리', '작업대 섬': '작업대 섬', '자율 배식대 6.0 m': '자율 배식대 6.0 m',
         '식판·수저·물컵 대': '식판', '탕비': '탕비', '담요장': '담요', '수유 부스 160×160': '수유 부스', '전동 리클라이너': '리클라이너', '안마의자': '안마의자(눕힘)', '탈의 부스 2칸': '탈의 부스 2', '탈의 부스 1칸': '탈의 부스', '유니폼 반납함': '반납함', '분리수거함 3칸': '분리수거', '손님 퇴식대 2.0 m': '손님 퇴식대', '배식 보온대': '배식 보온대', '세면대 2석': '세면대 2', '화장대 6석': '화장대 6', '세면 거울 4석': '세면 거울 4'}

def plan(ax, fs=10, sw=1.0, numfs=13, xr=None, yr=None, flab=False, DD=None, rv=True, fire=False):
    DD = DD or D
    for g in ROOF: fillg(ax, g, '#E4E0D6', ec='#9A968C', lw=1, hatch='///', z=0)
    fillg(ax, Polygon(DD['판']), '#8A8A8A', ec='none', z=0.4)       # 판(벽 메움 = 회색)
    for n, c in DD['코어'].items():
        g = pg(c['poly']); fillg(ax, g, '#F3E3C3' if c['kind'] == 'hall' else ('#9FD3D8' if c['kind'] == 'wc' else ('#C9C9C9' if c['kind'] == 'stair' else '#B4B4B4')), z=1)
    for n, r in DD['칸'].items(): fillg(ax, pg(r['poly']), FILL.get(r['kind'], '#EEE'), z=1.2)
    for n, p in (DD.get('배관칸') or {}).items():      # v3 E3: 배관 점검칸
        g = pg(p['poly']); fillg(ax, g, '#9A9A9A', ec='#444', lw=0.8, z=3, hatch='xx')
        q = g.representative_point()
        if inside(xr, yr, q.x, q.y): T(ax, (g.bounds[0] + g.bounds[2]) / 2 + (0.35 if g.bounds[0] < 40 else -0.35), g.bounds[1] + 0.62, '배관', fs * 0.42, c='#222', w='normal')
    bs = DD.get('배식') or {}
    if bs:      # 동선: 파랑 = 들어와 줄 서는 길, 갈색 = 퇴식하고 나가는 길
        new_ = bool(bs.get('대기줄'))
        pin = [(40.45, 65.8)] + ([(40.45, 67.55), (42.4, 67.55), (42.4, 69.6)] if new_ else [(40.45, 66.6), (42.4, 68.1), (42.4, 69.6)])
        outs = [[(39.45, 70.1), (39.45, 67.1), (38.2, 66.55)], [(36.3, 67.1), (37.3, 66.55)], [(38.75, 66.5), (39.5, 66.5), (39.5, 65.8)]] if new_ else [[(39.45, 70.1), (39.45, 66.75), (43.5, 66.75)], [(34.8, 67.1), (39.45, 66.6), (43.5, 66.6)]]
        if inside(xr, yr, 40, 67):
            for pth, c_ in [(pin, '#0D47A1')] + [(o_, '#8A4B00') for o_ in outs]:
                ax.annotate('', xy=pth[-1], xytext=pth[-2], arrowprops=dict(arrowstyle='-|>', color=c_, lw=2.4 * sw, mutation_scale=14 * sw), zorder=20)
                ax.plot(*zip(*pth[:-1]), color=c_, lw=2.4 * sw, zorder=20, solid_capstyle='round')
    for l in A26['lounge24']:      # a24 복도 라운지(a26 그대로)
        if l[0] in ('B', 'T'): ax.add_patch(Rectangle((l[1], l[2]), l[3] - l[1], l[4] - l[2], fc='#DCD3C3' if l[0] == 'B' else '#D8C7A8', ec='k', lw=0.3, zorder=4))
    for o in DD['objs']:
        x0, y0, x1, y1 = o['box']; k = o['kind']; nv = bool(o.get('new')) and o['new'] in (4, 5)
        ec_, lw_ = (NUM, 1.8 * sw) if nv else ('k', 0.4)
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
    for n, r in DD['칸'].items():
        x, y = LPOS.get(n, (pg(r['poly']).representative_point().x, pg(r['poly']).representative_point().y))
        if not inside(xr, yr, x, y): continue
        small = r['kind'] in ('wc', 'evhall'); s = NAME.get(n, n).format(a=round(r['면적']))
        T(ax, x, y, s, fs * (0.75 if small else (0.85 if r['kind'] == 'rest' else 1.0)))
    for n, c in DD['코어'].items():
        p = pg(c['poly']).representative_point()
        if not inside(xr, yr, p.x, p.y): continue
        yy = p.y + (3.4 if c['kind'] == 'hall' else 0)
        T(ax, p.x, yy, CORE.get(n, n), fs * 0.68, c='#222', w='normal', bg=c['kind'] == 'hall' or c['id'] in ('W2', 'E2', 'W3', 'E3'))
    for t, x, y in (('복도 남쪽 끝 = 막힌 벽 12 m\n(경사 지붕에 막힘, 유리 아님)', 14.0, 48.55), ('복도 남쪽 끝 = 막힌 벽 12 m\n(경사 지붕에 막힘)', 66.0, 48.55),
                    ('중정 쪽 유리 + 창 보는 벤치', 40.0, 59.3), (('줄 ↑\n식판\n→ 배식\n→ 북쪽\n나감', 42.4, 71.6) if DD.get('배식') else ('줄\n↑\n배식', 42.4, 72.0)), (('← 자리로', 41.6, 75.0) if DD.get('배식') else ('', 0, 0)), (('퇴식→', 42.5, 66.9) if not DD.get('배관칸') else ('직원만\n그릇 창', 43.05, 66.75)), ('후드 6.0 m · 자동소화 · 덕트 → 동쪽 샤프트', 46.75, 76.0),
                    ('뒷문 앞\n비움', 52.5, 69.1), ('EV 문 앞\n2.2 m 비움', 27.6, 69.0), ('a24 라운지(그대로)', 13.0, 49.25), ('a24 라운지(그대로)', 67.0, 49.25)):
        if t and inside(xr, yr, x, y): T(ax, x, y, t, fs * 0.55, c='#5A2D00' if '퇴식' in t or '줄' in t or '자리로' in t or '뒷문' in t or 'EV 문' in t else ('#0D47A1' if '중정' in t else ('#C2185B' if '후드' in t else '#424242')))
    if inside(xr, yr, 40, 55.0): T(ax, 40.0, 55.0, '중정(뚫림)', fs * 1.1, c='#999', bg=False)
    if fire and DD.get('소방'):
        for q in DD['소방']['S']:
            if inside(xr, yr, *q['p']): ax.plot(*q['p'], marker='x', ms=2.6 * sw, mew=0.8, color='#D32F2F', zorder=15)
        for q in DD['소방']['D']:
            if inside(xr, yr, *q['p']): ax.plot(*q['p'], marker='o', ms=3.2 * sw, mfc='none', mew=0.9, color='#1565C0', zorder=15)
    if rv and DD.get('검토고침'):
        for r_ in DD['검토고침']:
            b = r_['box']; x, y = (b[0] + b[2]) / 2, b[3] - 0.6
            x, y = {'E1': (39.85, 69.2), 'E2': (48.0, 74.4), 'E3': (11.6, 75.35), 'E4': (32.8, 70.15), 'E5': (12.0, 66.3), 'E6': (66.2, 53.75)}[r_['id']]
            if not inside(xr, yr, x, y): continue
            ax.text(x, y, r_['id'], clip_on=True, fontsize=numfs * 0.85, ha='center', va='center', color='white', weight='bold', zorder=41,
                    bbox=dict(boxstyle='round,pad=0.25', fc='#2E7D32', ec='white', lw=1.5))
    for ch in DD['바뀐곳']:
        x, y = ch['pos']
        if not inside(xr, yr, x, y): continue
        ax.text(x, y, str(ch['n']), clip_on=True, fontsize=numfs, ha='center', va='center', color='white', weight='bold', zorder=40,
                bbox=dict(boxstyle='circle,pad=0.25', fc=NUM, ec='white', lw=1.5))
    ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([])
    for s in ax.spines.values(): s.set_visible(False)

LEG = ('파랑 굵은 선 = 유리(보임)   회색 = 막힌 벽(경사 지붕에 막힘)   회색+하늘 줄 = 겉 유리 띠 + 안 막힌 벽(화장실·코어·주방)   검정 = 안쪽 벽(유리 아님)   '
       '빨강 = 문(점선 = 열리는 쪽)   주황 = 퇴식창   분홍 점선 = 후드   노랑 점 = K급 소화기 · 빨강 점 = ABC 소화기 · 빨강 네모 = 소화전함(+소화기·비상벨)   초록 = 피난구·통로 유도등   '
       '파랑 점선 원 = 휠체어 회전 Ø1.5 · 점선 네모 = 휠체어 자리   분홍 테두리 = 옛 샤워 자리   분홍 번호 = 바뀐 곳(a26 대비)   초록 글자판 E1~E6 = v2 재검토 고친 곳   파란 화살 = 들어와 줄 서는 길 · 갈색 화살 = 퇴식하고 나가는 길   ×무늬 = 배관 점검칸   (확대 그림: 빨강 × = 스프링클러, 파랑 ○ = 감지기)   빗금 = 아래 13층 지붕')
os.makedirs(REV, exist_ok=True)
S = D['식당좌석']; L = D['사물함']; V = C['값']; GL = V['길이(m) 진짜 유리·겉 유리 띠·막힌 벽·중정 유리·중정 막힌 벽']
# ============ 전체 ============
fig = plt.figure(figsize=(30, 25))
ax = fig.add_axes([0.01, 0.455, 0.98, 0.50])
plan(ax, fs=11, sw=1.0, numfs=16)
ax.set_xlim(2.0, 78.0); ax.set_ylim(45.3, 79.6)
ax.set_title(f"14층 v3 정식 도면 — 직원 시설 층 · 안 가(서 = 여성 / 동 = 남성) · 샤워실 없음 · 식당 {S['의자'] + S['창가']}석 + 휠체어 {S['휠체어']} · 위 = 북, 사람 0명", fontsize=25, weight='bold')
fig.text(0.5, 0.44, LEG, ha='center', fontsize=11.5, wrap=True)
fig.text(0.02, 0.415, 'v2 → v3 고친 곳 (도안팀 재검토 85점 합격, 남은 지적 — 초록 글자판)', fontsize=18, weight='bold', color='#2E7D32')
for i, r_ in enumerate(D['검토고침']):
    fig.text(0.02, 0.393 - i * 0.026, '\n      '.join(textwrap.wrap(f"{r_['id']}. {r_['t']}", 78)), va='top', linespacing=1.25, fontsize=11, weight='bold', color='#1B3A1B')
fig.text(0.02, 0.232, '검사기 = v2 32항목 + 새 6항목(E1 동선 · E2 접근 · E3 화장실 끝 · E4 휠체어 · E5 걷는 길 · E6 마감·글씨) → v2 안에 돌리면 걸리고 v3는 0건', fontsize=11, weight='bold', color='#1B3A1B')
fig.text(0.02, 0.205, '바뀐 곳 (지금 게임 a26 14층 대비, 분홍 번호)', fontsize=15, weight='bold', color=NUM)
CHs = D['바뀐곳']; half = (len(CHs) + 1) // 2
for i, ch in enumerate(CHs):
    col, row = divmod(i, half)
    fig.text(0.02 + col * 0.285, 0.187 - row * 0.0152, f"{ch['n']}. {ch['t']}", fontsize=9.5, weight='bold', color='#222')
TOT = D['가구개수표']['합계']; RM = D['가구개수표']['방별']
fig.text(0.575, 0.415, '가구 개수표 (방별 → 합계)', fontsize=17, weight='bold', color=NUM)
cats = [c for c in TOT if TOT[c]]
short = {'직원 식당': '식당', '주방': '주방', '여직원 탈의실': '여 탈의', '남직원 탈의실': '남 탈의', '직원 복도': '복도', '서쪽 EV 홀': 'EV홀 서', '동쪽 EV 홀': 'EV홀 동',
         '직원 EV 홀(서)': '직원EV 서', '직원 EV 홀(동)': '직원EV 동', '휴게실 2(서) 여성 수면·수유': '휴게2 서', '휴게실 2(동) 남성 수면': '휴게2 동', '휴게실 1(서) 커피': '휴게1 서', '휴게실 1(동) 안마': '휴게1 동',
         '장애인·가족 화장실 1(서)': '장애인WC 서', '장애인·가족 화장실 2(동)': '장애인WC 동', '남자 화장실(서)': '남WC 서', '여자 화장실(서)': '여WC 서', '남자 화장실(동)': '남WC 동', '여자 화장실(동)': '여WC 동'}
rms = [r for r in short if r in RM]
x0 = 0.575; cw = 0.0145; y = 0.392
fig.text(x0, y, '종류', fontsize=10, weight='bold')
for j, r in enumerate(rms): fig.text(x0 + 0.075 + j * cw, y, short[r], fontsize=7.5, weight='bold', rotation=40)
fig.text(x0 + 0.075 + len(rms) * cw, y, '합계', fontsize=10, weight='bold', color=NUM)
for i, c in enumerate(cats):
    yy = y - 0.0145 * (i + 1)
    fig.text(x0, yy, c, fontsize=9.5, weight='bold')
    for j, r in enumerate(rms): fig.text(x0 + 0.078 + j * cw, yy, str(RM[r].get(c, '·')), fontsize=9.5)
    fig.text(x0 + 0.078 + len(rms) * cw, yy, str(TOT[c]), fontsize=9.5, weight='bold', color=NUM)
FXc = V['소방 개수']
fig.text(0.575, 0.035, f"자리: 식당 의자 {S['의자']} + 창가 {S['창가']} + 휠체어 {S['휠체어']}(0.90×1.30) · 수면 리클라이너 서 3 / 동 4 · 안마의자 2 · EV 홀 벤치 서 9 / 동 9석 · 직원 EV 홀 6석씩 · 중정 창 벤치 16석\n"
         f"사물함: 여 {L['여직원 탈의실']['기본']} + 여분 {L['여직원 탈의실']['여분']} · 남 {L['남직원 탈의실']['기본']} + 여분 {L['남직원 탈의실']['여분']} = {sum(v['기본'] + v['여분'] for v in L.values())}칸\n"
         f"피난: 가장 먼 곳 → 계단 {V['계단(A·B·W2·E2)까지 가장 먼 곳(m)']} m (50 m 이하) · 식당 출구 2(D5·E1, 사이 {V['식당 출구 수 · 두 문 사이 · 대각선 절반(m)'][1]} m) · 퇴식창 ↔ D5 {V['퇴식창 ↔ D5(m)']} m\n"
         f"소방: 스프링클러 {FXc['S']} · 감지기 {FXc['D']} · 소화기·소화전 {FXc['소화기·소화전']} · 피난구 유도등 {FXc['피난구유도등']} · 통로 유도등 {FXc['통로유도등']} · 소화기까지 걸어서 가장 먼 곳 {V['E5 소화기까지 걸어서 가장 먼(m, 20 이하)']} m · 재질표 = 14F_v3_재질표.md\n"
         f"유리: 진짜 유리 {GL['glass_ext']} m · 겉 유리 띠 {GL['skin_ext']} m · 막힌 벽 {GL['wall_ext']} m · 중정 유리 {GL['glass_court']} m (a26 남쪽 멈춤 자리와 같음)",
         fontsize=10.5, weight='bold', color='#222', linespacing=1.45)
fig.text(0.02, 0.008, C['한줄'], fontsize=9.5, color='#006400', weight='bold', wrap=True)
fig.savefig(DIR + '14F_v3_전체.png', dpi=80); plt.close(fig)
# ============ 확대 3장 ============
for fn, title, xr, yr, size in (('서쪽여성', '서쪽 = 여성 구역 (여 탈의실 · 휴게실 1·2(서) · 직원 EV 홀 · 계단 W2 · 서쪽 화장실)', (2.5, 21.5), (45.3, 76.0), (18, 27.5)),
                                ('동쪽남성', '동쪽 = 남성 구역 (남 탈의실 · 휴게실 1·2(동) · 직원 EV 홀 · 계단 E2 · 동쪽 화장실)', (58.5, 77.5), (45.3, 76.0), (18, 27.5)),
                                ('식당주방', '직원 식당 86석 + 휠체어 2 · 배식 남 → 북 · 주방(전기) · 고객 EV 홀 서·동', (25.8, 54.2), (64.3, 79.4), (26, 15.5))):
    fig = plt.figure(figsize=size); ax = fig.add_axes([0.01, 0.07, 0.98, 0.86])
    plan(ax, fs=19, sw=1.7, numfs=24, xr=xr, yr=yr, flab=True, fire=True); ax.set_xlim(*xr); ax.set_ylim(*yr)
    ax.set_title(f'14층 v3 확대 — {title}', fontsize=22 if fn != '식당주방' else 28, weight='bold')
    fig.text(0.5, 0.03, LEG, ha='center', fontsize=9, wrap=True)
    fig.savefig(DIR + f'14F_v3_확대_{fn}.png', dpi=70); plt.close(fig)
for f in ('14F_v3_전체.png', '14F_v3_확대_서쪽여성.png', '14F_v3_확대_동쪽남성.png', '14F_v3_확대_식당주방.png'): shutil.copy(DIR + f, REV + f)
# ============ 폰용 전후(같은 자리 · 왼쪽 v1 · 오른쪽 v2) ============
HL = {'E1': ([[39.0, 65.6, 43.7, 68.3]], [[36.7, 65.6, 39.95, 67.3], [40.0, 65.6, 42.95, 68.7]], (36.2, 64.8, 44.6, 71.2)),
      'E2': ([[49.55, 76.1, 50.7, 77.5], [50.0, 67.4, 50.75, 68.35], [43.65, 75.85, 44.35, 76.5]], [[43.65, 75.42, 44.95, 76.48], [50.0, 67.3, 50.75, 68.4], [43.65, 68.8, 44.35, 69.4]], (43.3, 65.3, 51.2, 78.0)),
      'E3': ([[9.0, 72.6, 12.4, 74.7], [12.4, 74.02, 15.25, 75.4]], [[9.0, 72.6, 12.4, 74.7], [12.4, 74.02, 15.25, 75.4]], (8.6, 69.6, 15.8, 75.8)),
      'E4': ([[29.6, 67.4, 31.1, 68.8], [33.0, 67.4, 34.5, 68.8]], [[29.85, 67.4, 31.4, 68.8], [33.25, 67.4, 34.8, 68.8]], (29.0, 66.2, 36.6, 70.6)),
      'E5': ([[4.2, 65.7, 9.0, 72.6], [4.0, 47.55, 8.0, 49.0]], [[11.3, 65.2, 11.95, 65.85], [9.0, 47.4, 9.65, 47.95]], (3.6, 46.6, 17.6, 73.4)),
      'E6': ([[65.3, 51.5, 65.7, 53.4]], [[65.3, 51.35, 65.7, 53.42]], (62.6, 50.0, 70.2, 57.6))}
RVT = {r_['id']: r_['t'] for r_ in D['검토고침']}
for k_, (hb1, hb2, cb) in HL.items():
    x0_, y0_, x1_, y1_ = cb; w_, h_ = x1_ - x0_, y1_ - y0_
    pw = 9.0; ph = pw * h_ / w_
    fig = plt.figure(figsize=(pw * 2 + 0.6, ph + 3.4))
    for j, (DD_, hb, col, tag) in enumerate(((D1_, hb1, '#D32F2F', '전 (v2)'), (D, hb2, '#2E7D32', '후 (v3)'))):
        ax = fig.add_axes([0.01 + j * 0.5, 0.17, 0.48, (ph / (ph + 3.4)) * 0.92])
        plan(ax, fs=26, sw=1.6, numfs=24, xr=(x0_, x1_), yr=(y0_, y1_), flab=True, DD=DD_, rv=False); ax.set_xlim(x0_, x1_); ax.set_ylim(y0_, y1_)
        for b in hb: ax.add_patch(Rectangle((b[0], b[1]), b[2] - b[0], b[3] - b[1], fc=col, alpha=0.13, ec=col, lw=3.5, ls='--', zorder=45))
        ax.set_title(tag, fontsize=30, weight='bold', color=col)
    fig.suptitle(f'14층 {k_} — 같은 자리 전·후', fontsize=32, weight='bold', y=0.995)
    fig.text(0.5, 0.085, '\n'.join(textwrap.wrap(RVT[k_], 62)), ha='center', va='center', linespacing=1.3, fontsize=19, weight='bold', wrap=True, color='#1B3A1B')
    fig.savefig(REV + f'전후_{k_}.png', dpi=72); plt.close(fig)
print('그림 4장 + 전후', len(HL), '장 저장 + review 복사')
