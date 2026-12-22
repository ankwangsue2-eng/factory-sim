# 13층 v1 그림 — 전체 1장(번호 = 바뀐 곳) · 지금(a26) 전체 1장 · 확대 4장(문화홀 · 서쪽 · 동쪽 · 코어) · 고를 것 전후 2장
import json, shutil, os
from shapely.geometry import Polygon
from shapely.ops import unary_union
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP, Rectangle, Circle, Arc, Ellipse
matplotlib.rcParams['font.family'] = 'Noto Sans CJK KR'
DIR = '/home/claude/factory-sim/lab/gpt/in/13F/도면/'
REV = '/home/claude/review/13F_v1/'
D = json.load(open(DIR + '13F_v1_안.json')); C = json.load(open(DIR + '13F_v1_검사결과.json')); V = C['값']
A26 = json.load(open('/home/claude/factory-sim/lab/gpt/a26/src/layout20/floor-13F.json'))
def pg(p): return Polygon(p) if isinstance(p[0][0], (int, float)) else unary_union([Polygon(q) for q in p])
BLUE, STONE, RED, NUM = '#1565C0', '#6E6E6E', '#D32F2F', '#C2185B'
FILL = dict(hall='#E9DCCB', cookroom='#FBE3CF', rest='#DDE3EE', info='#DDEBDD', wc='#9FD3D8', evhall='#F6D7A7', corridor='#FBF3D5')
FILL['class'] = '#FFF1C9'
NAME = {'문화홀': '문화홀 {a}㎡ · 150석 + 휠체어 4', '강좌실 1': '강좌실 1 · 6석 + 휠체어 1', '강좌실 2': '강좌실 2\n{a}㎡ 책상 강의\n16석 + 휠체어 1', '강좌실 3': '강좌실 3(그림·공예) · 16석 + 휠체어 1',
        '강좌실 4': '강좌실 4 · 6석 + 휠체어 1', '요리 교실': '요리 교실 {a}㎡ · 8명', '문화센터 안내·대기': '안내·대기 {a}㎡', '짧은 휴게(서)': '짧은 휴게\n(직원) 8석', '짧은 휴게(동)': '짧은 휴게\n(직원) 8석',
        '장애인·가족 화장실 1(서)': '장애인\n화장실 1', '장애인·가족 화장실 2(동)': '장애인\n화장실 2', '직원 EV 홀(서)': '직원 EV 홀', '직원 EV 홀(동)': '직원 EV 홀', '손님 복도': '손님 복도 (U자, 중정 둘레)'}
LPOS = {'문화홀': (40.0, 73.95), '강좌실 1': (11.6, 60.63), '강좌실 2': (10.55, 55.65), '강좌실 3': (68.7, 50.32), '강좌실 4': (69.0, 59.95), '요리 교실': (11.0, 59.85), '문화센터 안내·대기': (67.35, 61.7), '짧은 휴게(서)': (6.95, 69.2), '짧은 휴게(동)': (73.05, 69.2),
        '장애인·가족 화장실 1(서)': (13.3, 55.75), '장애인·가족 화장실 2(동)': (66.7, 55.75), '직원 EV 홀(서)': (6.6, 61.2), '직원 EV 홀(동)': (73.4, 61.2), '손님 복도': (40.0, 63.6)}
CORE = {'계단 A': '계단 A\n(17층까지)', '계단 B': '계단 B\n(17층까지)', '계단 W2': '계단 W2\n(14층까지)', '계단 E2': '계단 E2\n(14층까지)', '비상 승강장 A': '비상\n승강장', '비상 승강장 B': '비상\n승강장',
        '비상용 EV(서)': '비상용\nEV', '비상용 EV(동)': '비상용\nEV', '고객 EV 1(서)': '고객\nEV 1', '고객 EV 2(서)': '고객\nEV 2', '고객 EV 1(동)': '고객\nEV 1', '고객 EV 2(동)': '고객\nEV 2', '여자 화장실(서)': '여자\n화장실', '남자 화장실(서)': '남자\n화장실', '여자 화장실(동)': '여자\n화장실', '남자 화장실(동)': '남자\n화장실',
        '화물 EV W2': '화물 EV', '화물 EV E2': '화물 EV', '설비·배관 샤프트(서)': '샤프트', '설비·배관 샤프트(동)': '샤프트', '서쪽 EV 홀': '서쪽\nEV 홀', '동쪽 EV 홀': '동쪽\nEV 홀', '직원 EV W3': '직원 EV W3', '직원 EV E3': '직원 EV E3',
        '고객 EV W2 꼭대기': '고객 EV\n꼭대기\n(12층까지)', '고객 EV E2 꼭대기': '고객 EV\n꼭대기\n(12층까지)'}
CPOS = {'서쪽 EV 홀': (27.5, 74.1), '동쪽 EV 홀': (52.5, 74.1), '남자 화장실(서)': (10.05, 69.6), '남자 화장실(동)': (69.95, 69.6), '여자 화장실(서)': (13.05, 68.6), '여자 화장실(동)': (66.95, 68.6)}
SHORT = {'접는 탁자 카트': '탁자 카트', '여분 의자 카트 30개': '의자 카트', '출연자 거울 탁자 1.8 m': '거울 탁자', '옷걸이 줄 1.1 m': '옷걸이', '마이크·조명 장비 함': '장비 함', '조정석 탁자': '조정석', '프로그램·표 확인 탁자': '표 확인', '업라이트 피아노': '피아노', '강연대': '강연대',
         '무대 계단 4단': '계단', '무대 휠체어 승강대 1.1×1.4': '승강대', '교구장·가방 선반': '교구장', '작품 말리는 선반·교구장': '교구장', '씻는 곳 2': '씻는 곳', '개수대 2 + 재료 준비대': '개수대·준비대', '식기세척기': '세척', '전기 오븐': '오븐', '강사 시범대·칼 보관함': '시범대', '접수대 1.9 m': '접수대',
         '서류·교재 장': '서류장', '강좌 신청 기계': '신청', '강사 탁자': '강사', '강사 시범 탁자': '강사', '탕비': '탕비', '조리대 섬 300×90': '', '분리수거함 3칸': '분리수거', '모임 탁자 200×90': '모임 탁자', '모임 탁자 220×90': '모임 탁자', '모둠 탁자 90×160': '모둠 탁자', '휠체어 책상': '', '2인 책상 120×50': '', '청소 칸': '청소'}
def fillg(ax, g, fc, ec='#333', lw=0.8, z=1, **kw):
    for q in ([g] if g.geom_type == 'Polygon' else g.geoms):
        ax.add_patch(MP(list(q.exterior.coords), closed=True, fc=fc, ec=ec, lw=lw, zorder=z, **kw))
def T(ax, x, y, s, fs, c='#0D2A4A', w='bold', bg=True, z=30):
    ax.text(x, y, s, fontsize=fs, ha='center', va='center', color=c, weight=w, zorder=z, clip_on=True, linespacing=1.05,
            bbox=dict(fc='white', ec='none', alpha=0.8, pad=0.25) if bg else None)
def inside(xr, yr, x, y): return (not xr) or (xr[0] <= x <= xr[1] and yr[0] <= y <= yr[1])

def shapes(ax, objs, fs, sw, xr, yr, flab):
    for o in objs:
        x0, y0, x1, y1 = o['box']; k = o['kind']; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; rect = lambda fc, ec='k', lw=0.5, z=4.5, **kw: ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc=fc, ec=ec, lw=lw, zorder=z, **kw))
        if k in ('chair', 'stool'): ax.add_patch(Circle((cx, cy), min(x1 - x0, y1 - y0) / 2, fc=o['col'], ec='k', lw=0.3, zorder=5))
        elif k == 'seat': rect(o['col'], '#0D1424', 0.3, 5)
        elif k == 'plant': ax.add_patch(Circle((cx, cy), (x1 - x0) / 2, fc='#4F7A3A', ec='#20401A', lw=0.6, zorder=5))
        elif k == 'wheel':
            rect('white', BLUE, 1.1 * sw, 5.2, ls='--'); ax.text(cx, cy, '휠', fontsize=fs * 0.6, ha='center', va='center', color=BLUE, zorder=6, clip_on=True)
        elif k == 'ext': ax.add_patch(Circle((cx, cy), 0.16, fc=o['col'], ec='k', lw=0.6, zorder=14))
        elif k == 'fire': rect('#C8102E', 'k', 0.6, 14); ax.add_patch(Circle((cx, cy), 0.14, fc='#C8102E', ec='white', lw=0.6, zorder=14.1))
        elif k in ('exitsign', 'guide'): rect('#1E9E55', 'none', 0, 14)
        elif k == 'turn': ax.add_patch(Circle((cx, cy), (x1 - x0) / 2, fc='none', ec=BLUE, lw=0.9 * sw, ls='--', zorder=6))
        elif k == 'grab': rect('#A88B5E', '#6B5530', 0.6, 7)
        elif k == 'toilet': rect('#F4F2EE'); ax.add_patch(Ellipse((cx, cy), (x1 - x0) * 0.7, (y1 - y0) * 0.7, fc='white', ec='#555', lw=0.5, zorder=5.1))
        elif k == 'stall':
            rect('#EFEBE3', '#555'); wx = 0.4 if o.get('face') == 'W' else -0.4
            ax.add_patch(Ellipse((cx + wx, cy), 0.55, 0.36, fc='white', ec='#555', lw=0.5, zorder=4.6)); ax.plot([x0 if o.get('face') == 'W' else x1] * 2, [y0 + 0.1, y1 - 0.1], color='#8D6E63', lw=1.4 * sw, zorder=4.7)
        elif k == 'urinal': rect('white', '#555')
        elif k == 'hood': rect('none', NUM, 1.6 * sw, 7, ls='--')
        elif k == 'curtain': rect(o['col'], '#0D1424', 0.8 * sw, 6)
        elif k == 'cook': rect(o['col'], 'k', 0.4, 6); [ax.add_patch(Circle((x0 + (x1 - x0) * t, cy), 0.12, fc='none', ec='#E57373', lw=0.8 * sw, zorder=6.1)) for t in (0.27, 0.73)]
        elif k == 'steps':
            rect(o['col']); n = 4
            for i in range(1, n): ax.plot([x0 + (x1 - x0) * i / n] * 2, [y0, y1], color='#5A4030', lw=0.7 * sw, zorder=4.7)
        else:
            rect(o['col'], z=4.2 if k == 'stage' else (6 if o.get('on') else 4.5))
            if o.get('cushion'): ax.add_patch(Rectangle((x0 + 0.06, y0 + 0.06), x1 - x0 - 0.12, y1 - y0 - 0.12, fc=o['cushion'], ec='none', zorder=4.6, alpha=0.7))
        if flab and inside(xr, yr, cx, cy) and (x1 - x0) * (y1 - y0) > 0.22 and k in ('desk', 'table', 'counter', 'equip', 'shelf', 'steel', 'sink', 'cold', 'steps', 'lift') and not o.get('src') and not o['room'].startswith('장애인'):
            t = o['label'].split('(')[0].split(' — ')[0].strip(); t = SHORT.get(t, t)
            if not t: continue
            vert = (y1 - y0) > (x1 - x0) * 1.15
            ax.text(cx, cy, t, fontsize=fs * 0.42, ha='center', va='center', rotation=90 if vert else 0, color='#222', zorder=9, clip_on=True, bbox=dict(fc='white', ec='none', alpha=0.65, pad=0.1))
def lounge(ax):
    for l in A26['lounge24']:
        k, x0, y0, x1, y1 = l[:5]
        if k in ('R', 'X'): continue
        fc = {'K': '#5A4030', 'C': '#2E3B55', 'S': '#2E3B55', 'T': '#D8C7A8', 'WT': '#D8C7A8', 'P': '#4F7A3A', 'W': 'white'}[k]
        ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc=fc, ec=BLUE if k == 'W' else 'k', lw=0.6, ls='--' if k == 'W' else '-', zorder=4))
def plan(ax, fs=10, sw=1.0, numfs=13, xr=None, yr=None, flab=False, DD=None, fire=False, nums=True, now=False, skip=()):
    DD = DD or D
    fillg(ax, Polygon(DD['판']), '#8A8A8A', ec='none', z=0.4)
    for n, c in DD['코어'].items():
        fillg(ax, pg(c['poly']), '#F3E3C3' if c['kind'] == 'hall' else ('#9FD3D8' if c['kind'] == 'wc' else ('#C9C9C9' if c['kind'] == 'stair' else '#B4B4B4')), z=1, **(dict(hatch='xx') if '꼭대기' in n else {}))
    for n, r in DD['칸'].items(): fillg(ax, pg(r['poly']), FILL.get(r['kind'], '#EEE'), z=1.2)
    if not now:
        for n, p in DD['배관칸'].items():
            g = pg(p['poly']); fillg(ax, g, '#9A9A9A', ec='#444', lw=0.8, z=3, hatch='xx')
            x = (g.bounds[0] + g.bounds[2]) / 2 + (0.35 if g.bounds[0] < 40 else -0.35)
            if inside(xr, yr, x, g.bounds[1] + 0.5): T(ax, x, g.bounds[1] + 0.5, '배관', fs * 0.42, c='#222', w='normal')
    lounge(ax)
    if now:
        obs = []
        for r_, t, x, y, a, w, d, s in A26['units20']:
            if abs(__import__('math').sin(a)) > 0.5: w, d = d, w
            col = {'aud': '#2E3B55', 'stage': '#8A6A4C', 'island': '#CFC8BC'}.get(t, '#D8C7A8'); obs.append(dict(box=[x - w / 2, y - d / 2, x + w / 2, y + d / 2], kind={'aud': 'seat', 'stage': 'stage'}.get(t, 'table'), col=col, label='', room=''))
        for q in A26['support20']:
            t, x, y, a, w, d = q[:6]
            if abs(__import__('math').sin(a)) > 0.5: w, d = d, w
            obs.append(dict(box=[x - w / 2, y - d / 2, x + w / 2, y + d / 2], kind='chair' if t == 'chair' else 'table', col='#5B7894' if t == 'chair' else '#D8C7A8', label='', room=''))
        shapes(ax, obs, fs, sw, xr, yr, False)
    else: shapes(ax, DD['objs'], fs, sw, xr, yr, flab)
    WL = DD['walls'] if not now else [dict(kind='wall', a=[x - 260 - __import__('math').cos(a) * l / 2, 18 - z + __import__('math').sin(a) * l / 2], b=[x - 260 + __import__('math').cos(a) * l / 2, 18 - z - __import__('math').sin(a) * l / 2]) for x, z, a, l, *_ in A26['edges']] + [w for w in DD['walls'] if w['kind'] in ('wall_ext', 'wall_court')]
    for w in WL:
        pts = w.get('pts') or [w['a'], w['b']]; xs, ys = zip(*pts)
        if w['kind'] == 'glass_court': ax.plot(xs, ys, color=BLUE, lw=8 * sw, solid_capstyle='butt', zorder=12)
        elif w['kind'] in ('wall_ext', 'wall_court'): ax.plot(xs, ys, color=STONE, lw=7 * sw, solid_capstyle='butt', zorder=12)
        elif w['kind'] == 'wall': ax.plot(xs, ys, color=NUM if '새 벽' in w.get('label', '') else '#111', lw=(3.5 if '새 벽' in w.get('label', '') else 1.5) * sw, zorder=11)
    if now:
        for x, z, a, w, t, rm in A26['doors']:
            x, y = x - 260, 18 - z; h = abs(__import__('math').sin(a)) < 0.5
            ax.plot([x - w / 2, x + w / 2] if h else [x, x], [y, y] if h else [y - w / 2, y + w / 2], color=RED, lw=5 * sw, solid_capstyle='butt', zorder=13)
    for w in DD['walls']:
        if now or w['kind'] != 'door': continue
        (ax_, ay), (bx, by) = w['a'], w['b']
        ax.plot([ax_, bx], [ay, by], color='#F9A825' if '트인 입구' in w['label'] else RED, lw=5 * sw, solid_capstyle='butt', zorder=13)
        if w.get('swing') and not w.get('slide'):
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
        x, y = LPOS[n]
        if not inside(xr, yr, x, y) or n in skip: continue
        s = NAME[n].format(a=round(r['면적'])); k = r['kind']
        if now: s = {'문화홀': '문화홀 261㎡ · 150석 + 휠체어 0', '강좌실 1': '강좌실 1\n2석', '강좌실 2': '강좌실 2\n16석', '강좌실 3': '강좌실 3\n16석', '강좌실 4': '강좌실 4\n4석', '요리 교실': '요리 교실\n탁자 1개뿐', '문화센터 안내·대기': '안내·대기\n접수대 없음'}.get(n, s)
        T(ax, x, y if not now or n not in ('강좌실 1', '강좌실 4', '요리 교실') else y - 0.2, s, fs * {'wc': 0.62, 'evhall': 0.7, 'rest': 0.62, 'hall': 1.05, 'corridor': 0.95}.get(k, 0.68))
    for n, c in DD['코어'].items():
        q = pg(c['poly']).representative_point(); x, y = CPOS.get(n, (q.x, q.y))
        if not inside(xr, yr, x, y): continue
        T(ax, x, y, CORE.get(n, '부속실'), fs * 0.62, c='#222', w='normal', bg=c['kind'] in ('hall', 'wc') or '꼭대기' in n)
    tx = [('a24 남색 살롱 라운지(그대로)', 15.6, 42.62, 0.5), ('a24 남색 살롱 라운지(그대로)', 64.4, 42.62, 0.5), ('중정(뚫림)', 40.0, 56.5, 1.1)]
    if not now: tx += [('무대 10 × 2.65 m (높이 0.6)', 40.0, 76.1, 0.85), ('막 뒤 = 출연자\n준비' if DD['안'] != '고를것1' else '대기실(새 방)\n10㎡', 31.35, 75.45, 0.55), ('막 뒤 = 의자·장비' if DD['안'] != '고를것1' else '홀 창고(새 방)\n10㎡', 48.55, 76.2, 0.55), ('조리대 섬', 11.62, 58.95, 0.36), ('LED 화면', 40.0, 77.15, 0.5), ('흩어지는 곳 — 벤치 0', 40.0, 62.65, 0.55)]
    else: tx += [('무대 11 × 2.1 m', 40.0, 76.15, 0.85)]
    for t, x, y, k in tx:
        if inside(xr, yr, x, y): T(ax, x, y, t, fs * k, c='#999' if '중정' in t else '#3A2A1A', bg='중정' not in t)
    if fire:
        for q in DD['소방']['S']:
            if inside(xr, yr, *q['p']): ax.plot(*q['p'], marker='x', ms=3 * sw, mew=0.9, color='#D32F2F', zorder=15)
        for q in DD['소방']['D']:
            if inside(xr, yr, *q['p']): ax.plot(*q['p'], marker='o', ms=3.6 * sw, mfc='none', mew=1.0, color='#1565C0', zorder=15)
    if nums and not now:
        for ch in DD['바뀐곳']:
            x, y = ch['pos']
            if inside(xr, yr, x, y): ax.text(x, y, str(ch['n']), clip_on=True, fontsize=numfs, ha='center', va='center', color='white', weight='bold', zorder=40, bbox=dict(boxstyle='circle,pad=0.22', fc=NUM, ec='white', lw=1.5))
    ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([])
    for s in ax.spines.values(): s.set_visible(False)
LEG = '빨강 줄 = 문(점선 = 열리는 쪽)   노랑 줄 = 트인 입구   회색 굵은 줄 = 막힌 바깥벽   검정 = 안쪽 벽   남색 네모 = 객석   파랑 점선 = 휠체어 자리·도는 곳   분홍 점선 = 후드\n빨강 네모 = 소화전함   빨강 점 = 소화기 · 노랑 점 = K급 소화기   초록 = 유도등   확대 그림: 빨강 × = 스프링클러 · 파랑 ○ = 감지기   ×무늬 = 배관칸·막힌 EV 꼭대기'
os.makedirs(REV, exist_ok=True)
def save(fig, fn, dpi):
    fig.savefig(DIR + fn, dpi=dpi); plt.close(fig)
    shutil.copy(DIR + fn, REV + fn)
XR, YR = (2.0, 78.0), (41.2, 79.4)
# ===== 전체 =====
fig = plt.figure(figsize=(30, 25)); ax = fig.add_axes([0.005, 0.345, 0.99, 0.61])
plan(ax, fs=14, sw=1.1, numfs=17, xr=XR, yr=YR); ax.set_xlim(*XR); ax.set_ylim(*YR)
fig.suptitle('13층 문화층 — 정식 도면 v1 (분홍 번호 = 지금 게임에서 바뀐 곳, 위 = 북, 사람 0명)', fontsize=28, weight='bold', y=0.985)
fig.text(0.5, 0.318, LEG, ha='center', fontsize=13)
CHs = D['바뀐곳']; half = (len(CHs) + 1) // 2
for i, ch in enumerate(CHs):
    c_, r_ = divmod(i, half); fig.text(0.02 + c_ * 0.49, 0.285 - r_ * 0.0205, f"{ch['n']}. {ch['t']}", fontsize=15, weight='bold', color='#222')
fig.text(0.02, 0.066, f"자리: 문화홀 150 + 휠체어 4 · 강좌실 6+16+16+6 (+휠체어 4) · 요리 8명 + 휠체어 자리 1 · 안내 5 + 휠체어 1 · 라운지 a24 그대로\n피난: 가장 먼 곳 → 계단 {V['계단(A·B·W2·E2)까지 가장 먼 곳(m)']} m · 문화홀 출구 3곳, 다 나오는 데 약 {V['방에서 다 나오는 시간(초, 1 m에 1.3명/초)']['문화홀']}초(계산) · 소화기까지 걸어서 최대 {V['E5 소화기까지 걸어서 가장 먼(m, 20 이하)']} m\n소방: 스프링클러 {V['소방 개수']['S']} · 감지기 {V['소방 개수']['D']} · 소화전·소화기 {V['소방 개수']['소화기·소화전']}", fontsize=14, weight='bold', va='center', linespacing=1.5)
fig.text(0.02, 0.018, f"검사: 문제 합계 {C['합계']}건 ({len(C['문제'])}가지 항목)", fontsize=15, weight='bold', color='#006400')
save(fig, '13F_v1_전체.png', 80)
# ===== 지금 =====
fig = plt.figure(figsize=(30, 17)); ax = fig.add_axes([0.005, 0.02, 0.99, 0.9])
plan(ax, fs=14, sw=1.1, xr=XR, yr=YR, now=True); ax.set_xlim(*XR); ax.set_ylim(*YR)
fig.suptitle('13층 — 지금 게임(a26) 그대로 (화장실 기구는 게임에 있지만 이 그림엔 뺌)', fontsize=30, weight='bold', y=0.975); save(fig, '13F_v1_지금.png', 80)
# ===== 확대 =====
for fn, title, xr, yr, size, f_ in (('문화홀', '문화홀 150석 + 휠체어 4 · 무대 · 옆 출구 2', (25.9, 54.1), (61.4, 78.6), (26, 17.3), 19), ('서쪽', '서쪽 — 강좌실 1·2 · 요리 교실 · 직원 EV', (3.4, 20.6), (45.7, 65.9), (18, 22.6), 23),
                                    ('동쪽', '동쪽 — 안내·대기 · 강좌실 3·4 · 직원 EV', (59.4, 76.6), (45.7, 65.9), (18, 22.6), 23), ('서쪽코어', '서쪽 코어 — 화장실 · 짧은 휴게 · 계단 A · EV 홀 (동쪽은 거울)', (3.4, 29.6), (62.3, 78.0), (26, 17), 21)):
    fig = plt.figure(figsize=size); ax = fig.add_axes([0.01, 0.055, 0.98, 0.885])
    plan(ax, fs=f_, sw=1.8, numfs=22, xr=xr, yr=yr, flab=True, fire=True, nums=False); ax.set_xlim(*xr); ax.set_ylim(*yr)
    ax.set_title(f'13층 v1 확대 — {title}', fontsize=27, weight='bold'); fig.text(0.5, 0.012, LEG, ha='center', fontsize=10.5)
    save(fig, f'13F_v1_확대_{fn}.png', 70)
# ===== 광수가 고를 것(전·후 같은 자리) =====
for i, (fn, tt, xr, yr, a_, b_) in enumerate((('고를것1', '고를 것 1 — 문화홀 무대 옆: 막(커튼) 또는 벽(대기실·창고 새 방)', (25.9, 54.1), (70.6, 78.4), '가) 지금 v1 = 막 뒤 준비 자리(벽 안 세움)', '나) 분홍 벽을 세워 대기실 10㎡ · 창고 10㎡ (출연자는 EV 홀에서 바로 들어감)'),
                                           ('고를것2', '고를 것 2 — 중정 쪽 복도 벽: 돌벽 그대로 또는 유리', (17.0, 63.0), (41.6, 66.2), '가) 지금 = 막힌 돌벽', '나) 파랑 = 14·15층처럼 유리, 벤치는 창밖을 봄'))):
    w_, h_ = xr[1] - xr[0], yr[1] - yr[0]; ph = 20 * h_ / w_; fig = plt.figure(figsize=(20.4, ph * 2 + 3.4)); HH = ph * 2 + 3.4
    DB = json.load(open(DIR + f'13F_v1_{fn}.json'))
    for j, (dd, t) in enumerate(((D, a_), (DB, b_))):
        ax = fig.add_axes([0.01, (0.15 + (1 - j) * (ph + 1.0)) / HH, 0.98, ph / HH]); plan(ax, fs=20 if i == 0 else 15, sw=1.8, xr=xr, yr=yr, flab=i == 0, DD=dd, nums=False); ax.set_xlim(*xr); ax.set_ylim(*yr)
        ax.set_title(t, fontsize=27, weight='bold', color='#37474F' if j == 0 else NUM)
    fig.suptitle(tt, fontsize=29, weight='bold', y=0.993); save(fig, f'13F_v1_{fn}_전후.png', 72)
print('그림 저장')
