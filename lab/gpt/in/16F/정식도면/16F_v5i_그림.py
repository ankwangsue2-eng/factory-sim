# v5i 가·나 비교 그림 — v5g 그림 틀을 그대로 불러 씀. 결과 = /home/claude/review/16F_벽쪽자리/
import json, os, math
H = os.path.dirname(os.path.abspath(__file__)) + '/'; OUT = '/home/claude/review/16F_벽쪽자리/'
src = open(H + '16F_v5g_그림.py').read().split('def fig_all():')[0].replace("DIR = '/home/claude/review/16F_완성/정식도면/'", f"DIR = '{H}'")
src = src.replace("[box(56, 57.7, 59.8, 61.0), box(20.2, 57.7, 24, 61.0), box(29.3, 76.9, 45.157, 78.1)]", "CURVE")
src = src.replace("c='black', lw=2.2", "c='black', lw=4")
exec(src)
STY['plant'] = ('#2e8b57', '#145a32')
NOW = [box(56, 57.7, 59.8, 61.0), box(20.2, 57.7, 24, 61.0), box(29.3, 76.9, 45.157, 78.1)]
NEW = [box(56, 58.65, 59.37, 61.0), box(20.81, 58.89, 24, 61.0), box(29.3, 76.9, 45.157, 78.1)]
NEWROOMS[:] = [(p, c, '', a, k) for p, c, n, a, k in NEWROOMS]
J = {'지금': '16F_v5h_안.json', '가': '16F_v5i_가.json', '나': '16F_v5i_나.json'}
def use(k):
    global D, S, CURVE
    D = json.load(open(H + J[k])); S = D['합계']; CURVE = NOW if k == '지금' else NEW
    draw_walls.__globals__.update(D=D, CURVE=CURVE)
RED = '#c00000'; BLUE = '#1557b0'; GREEN = '#0b6b34'
def redwall(ax, side, lw):
    for w in D['walls']:
        if '막힌' in w['label'] and w['side'] == side: ax.plot([w['a'][0], w['b'][0]], [w['a'][1], w['b'][1]], color=RED, lw=lw, zorder=6.4, solid_capstyle='butt')
def plants(ax):
    for o in D['objs']:
        if o['kind'] == 'plant': ax.add_patch(Circle(o['c'], o['r'], fc='#2e8b57', ec='#145a32', lw=2, zorder=8))
SEAT = {('W', '지금'): '벽 앞 긴 탁자 22 + 낮은 자리 3', ('E', '지금'): '벽 앞 긴 탁자 26 + 낮은 자리 3'}
def plan(ax, side, k, title, col):
    use(k); xl = (3.4, 24.9) if side == 'W' else (55.1, 76.6)
    draw_base(ax, 1, (0, 0, 1, 1)); draw_aisles(ax, ('앞 손님 통로', '창가 스툴 뒤')); draw_walls(ax, 1.6); draw_objs(ax, False); plants(ax)
    if k != '지금': redwall(ax, side, 11)
    f = 21
    if side == 'W':
        T(ax, 10.9, 61.6, '전망 카페', 24, '#8a3a00'); T(ax, 13.3, 63.0, '장애인·\n가족\n화장실', f - 4); T(ax, 20.2, 63.45, '카페 준비실', f - 2); T(ax, 20.1, 62.2, '직원 자리', f - 3, bold=False)
        T(ax, 20.0, 61.42, '카운터(주문·픽업)', f - 3); T(ax, 23.55, 61.85, '손님\n문', f - 3, RED); T(ax, 15.1, 63.95, '비상문', f - 3, GREEN); T(ax, 6, 63.5, '화물 EV', f - 2); T(ax, 20.5, 64.4, '복도', f - 2)
        T(ax, 22.95, 59.0, '중정 쪽 진짜 유리\n(입구 길이라 자리 없음)', f - 4, BLUE); T(ax, 4.95, 60.52, '서쪽 끝 유리', f - 4, BLUE)
        T(ax, 12.5, 59.55 if k == '나' else 59.3, '손님 통로 1.2 m', f, BLUE)
    else:
        T(ax, 60.3, 62.65, '전망 바(와인바)', 22, '#8a3a00'); T(ax, 66.7, 62.95, '장애인·\n가족\n화장실', f - 4); T(ax, 69.9, 63.0, '바 주방', f - 1); T(ax, 74, 62.12, '바 창고', f - 3); T(ax, 74, 63.5, '화물 EV', f - 2)
        T(ax, 70.4, 61.2, '직원 자리', f - 3, bold=False); T(ax, 70.4, 60.55, '긴 바 카운터 (의자 11)', f - 3); T(ax, 56.75, 61.8, '손님\n문', f - 3, RED); T(ax, 64.9, 63.95, '비상문', f - 3, GREEN); T(ax, 60, 64.4, '복도', f - 2)
        T(ax, 57.1, 59.35, '중정 쪽\n진짜 유리', f - 3, BLUE); T(ax, 75.3, 59.72, '동쪽 끝 유리', f - 5, BLUE); T(ax, 67.5, 59.25, '손님 통로 1.2 m', f, BLUE)
    c = 12.6 if side == 'W' else 67.2
    if k == '지금':
        T(ax, c, 57.3, '빨간 테 = 남쪽 유리 → 지붕에 막혀 벽이 될 곳', f, RED)
        ax.add_patch(Rectangle((3.9 if side == 'W' else 59.6, 57.62), 16.45, 1.1, fc='none', ec=RED, lw=4, zorder=12))
    elif k == '가': T(ax, c, 57.3, '막힌 벽 + 긴 탁자 그대로 (손님이 벽을 봄)', f, RED)
    else: T(ax, c, 57.3, '막힌 벽 + 붙박이 긴 의자 20석 + 작은 탁자 10 (손님이 가게 안을 봄)', f, GREEN)
    ax.set_xlim(*xl); ax.set_ylim(56.9, 64.75); ax.set_aspect('equal'); ax.axis('off')
    ax.set_title(title, fontproperties=fm.FontProperties(fname=FONTB, size=30), color=col, loc='left', pad=12)
def elev(ax, side, k):   # 벽 정면(좌우 = 위 도면과 같게)
    cafe = side == 'W'; xl = (3.4, 24.9) if cafe else (55.1, 76.6); X0, X1 = (4, 20.2) if cafe else (59.8, 76)
    wallc, wood, slat, seat = ('#f4ead8', '#c79a63', '#b98a54', '#93a78a') if cafe else ('#1f4d47', '#5a3a26', '#c6a04a', '#7a2437')
    R_ = lambda x, y, w, h, c, **q: ax.add_patch(Rectangle((x, y), w, h, fc=c, ec=q.get('ec', 'none'), lw=q.get('lw', 1), zorder=q.get('z', 3)))
    R_(X0, 0, X1 - X0, 2.7, wallc, ec='black', lw=2); R_(X0, 2.55, X1 - X0, .15, '#ffd97a', z=4)
    R_(X0, 0, X1 - X0, 1.0, wood, z=3.2)
    for i in range(5):                                   # 나무(놋쇠) 살 5묶음, 사이에 그림 4점
        cx = X0 + .8 + i * (X1 - X0 - 1.6) / 4
        for j in range(9): R_(cx - .6 + j * .14, 1.0, .06, 1.55, slat, z=4)
    for i, c in enumerate(['#d98b5f', '#7fa3b5', '#9bb07c', '#d9b75f']):
        cx = X0 + .8 + (i + .5) * (X1 - X0 - 1.6) / 4
        R_(cx - .75, 1.35, 1.5, .95, '#fffaf0', ec='#3a2a1a', lw=3, z=5); R_(cx - .6, 1.47, 1.2, .3, c, z=6); ax.add_patch(Circle((cx + .25, 1.98), .16, fc=c, zorder=6))
    def pot(x, y): R_(x - .09, y, .18, .14, '#a0522d', z=8); ax.add_patch(Circle((x, y + .26), .16, fc='#2e8b57', zorder=8))
    if k == '가':
        a, b = (6.45, 20.2) if cafe else (59.85, 74.15); R_(a, 1.0, b - a, .07, '#e0a53a', ec='#6b4a10', z=7)
        for o in D['objs']:
            if o['side'] == side and o['kind'] == 'stool' and o['c'][1] < 58.3: x = o['c'][0]; R_(x - .2, .68, .4, .09, '#2b2b2b', z=9); R_(x - .03, 0, .06, .68, '#2b2b2b', z=9)
        for i in range(5): pot(a + 1.2 + i * (b - a - 2.4) / 4, 1.07)
    else:
        sf = [o for o in D['objs'] if o['side'] == side and o['kind'] == 'sofa' and o['box'][1] < 58][0]['box']
        R_(sf[0], .45, sf[2] - sf[0], .5, seat, ec='#333', z=6); R_(sf[0], 0, sf[2] - sf[0], .45, seat, ec='#333', z=6)
        for o in D['objs']:
            if o['side'] == side and '작은 탁자' in o['label']: q = o['box']; R_(q[0], .7, q[2] - q[0], .06, '#5b3314', z=8); R_((q[0] + q[2]) / 2 - .04, 0, .08, .7, '#3a2a1a', z=8)
        for i in range(5): pot(X0 + .8 + i * (X1 - X0 - 1.6) / 4, 1.0)
    tx, al = (20.5, 'left') if cafe else (59.5, 'right')
    ax.text(tx, 1.4, '벽을 앞에서\n본 모습\n(대강 그림)', fontsize=21, weight='bold', va='center', ha=al)
    ax.set_xlim(*xl); ax.set_ylim(-.15, 2.8); ax.set_aspect('equal'); ax.axis('off')
def compare(side, name, fn):
    n = {k: json.load(open(H + J[k]))['합계']['카페' if side == 'W' else '바'] for k in J}
    fig = plt.figure(figsize=(20, 35.5), facecolor='white')
    gs = fig.add_gridspec(5, 1, height_ratios=[7.85, 7.85, 2.95, 7.85, 2.95], left=.01, right=.99, top=.94, bottom=.075, hspace=.12)
    A = [fig.add_subplot(gs[i]) for i in range(5)]
    plan(A[0], side, '지금', f'지금 — {n["지금"]}석', '#333')
    plan(A[1], side, '가', f'가 안 — 긴 탁자 그대로 + 벽 꾸밈 : {n["가"]}석', RED); elev(A[2], side, '가')
    plan(A[3], side, '나', f'나 안 — 붙박이 긴 의자 + 작은 탁자 : {n["나"]}석  (팀 추천)', GREEN); elev(A[4], side, '나')
    fig.text(.5, .972, f'16층 {name} — 벽이 되는 자리, 어떻게 할까?', ha='center', fontsize=38, weight='bold', fontproperties=fm.FontProperties(fname=FONTB, size=38))
    low = '끝 유리 앞 낮은 자리(휠체어)는 두 안 모두 유리 쪽으로 돌림.' + ('' if side == 'W' else ' 직원 문 앞을 비우려고 3 → 2석.')
    fig.text(.02, .012, '빨강 굵은 선 = 막힌 벽    하늘·파랑 선 = 진짜 유리    옅은 파랑 = 손님 통로 1.2 m\n' + low + '\n팀 추천 = 나: 벽을 보고 앉는 자리가 거의 없어지고 2석만 줄어듦. 통로·의자 뒤·비상문 검사 문제 0', fontsize=23, va='bottom', linespacing=1.5)
    fig.savefig(OUT + fn, dpi=75); plt.close(fig)
def whole():
    use('나'); fig, ax = plt.subplots(figsize=(34, 15))
    draw_base(ax, 14); draw_walls(ax, 1.1); draw_objs(ax, False); redwall(ax, 'W', 8); redwall(ax, 'E', 8)
    f = 19
    for x, y, t in [(40, 63.6, '복도'), (20.4, 64.7, '복도'), (59.6, 64.7, '복도'), (70, 64.7, '뒤 통로'), (10, 64.7, '뒤 통로'), (73.4, 71.8, '식당 창고·\n직원 휴게'), (6.6, 71.8, '식당 창고·\n직원 휴게'), (37.3, 74, '전망 레스토랑 (88석)'),
                    (47.9, 71.5, '주방 1'), (52.2, 75.6, '동쪽\nEV 홀'), (27.8, 75.6, '서쪽\nEV 홀'), (30, 60.6, '복도 대기'), (50, 60.6, '복도 대기'), (69.9, 62.8, '바 주방'), (74, 62.1, '바 창고'), (20.9, 63.2, '카페 준비실')]: T(ax, x, y, t, f - 3)
    for x in (13.3, 66.7): T(ax, x, 62.8, '장애인·\n가족\n화장실', 12)
    T(ax, 10, 60.3, '전망 카페', 24, '#8a3a00'); T(ax, 62, 61.4, '전망 바', 24, '#8a3a00')
    for x0, t in ((3.6, '① 카페 남쪽: 유리 → 막힌 벽'), (59.2, '② 바 남쪽: 유리 → 막힌 벽')):
        ax.add_patch(Rectangle((x0, 57.35), 17.2, 1.75, fc='none', ec=RED, lw=6, zorder=13)); T(ax, x0 + 8.6, 56.5, t, 28, RED)
    ax.set_xlim(3, 77); ax.set_ylim(54.6, 78.4); ax.set_aspect('equal'); ax.axis('off')
    ax.set_title('16층 전체 — 바뀌는 곳은 빨간 네모 2곳뿐', fontproperties=fm.FontProperties(fname=FONTB, size=40), pad=12)
    ax.text(40, 55.1, '굵은 빨강 = 막힌 벽   하늘·파랑 = 진짜 유리   (그림 속 자리 = 나 안)', fontsize=24, ha='center')
    fig.subplots_adjust(left=.005, right=.995, top=.93, bottom=.01); fig.savefig(OUT + '1_층전체_어디인지.png', dpi=80); plt.close(fig)
whole(); compare('W', '전망 카페(서쪽 끝)', '2_카페_지금_가_나.png'); compare('E', '전망 바(동쪽 끝)', '3_바_지금_가_나.png')
