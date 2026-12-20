# 17층 v3d 그림: 비상문 비교 서쪽·동쪽(① 지금 | ② 비상문 추가) + v3d 전체(비상문 = 광수 확인 중 점선)
import json, copy
DIR0 = '/home/claude/review/17F_완성/도면/'
src = open(DIR0 + '17F_v3c_그림.py').read().split('# =============== 전체 ===============')[0]
exec(src)
from matplotlib.patches import FancyArrowPatch
from shapely.ops import unary_union
V = json.load(open(DIR + '17F_v3d_나_안.json')); C3 = json.load(open(DIR + '17F_v3c_나_안.json'))
CHK = json.load(open(DIR + '17F_v3d_검사결과.json'))
_ORIG_MR = make_rooms
def make_rooms_d(var='나'):
    R = _ORIG_MR('가')[:-1]
    R += [(cc(box(70.95, 62.6, 72.45, 69.0)), '#8a6a50', ''), (cc(barE.intersection(box(72.45, 62.6, 77, 65.95))), '#cbbfae', ''),
          (cc(barE.intersection(box(72.45, 65.95, 77, 69))), '#bfb3a2', '')]
    return R
def draw_plan_d(ax, J, fs, fire, hide_pending=False, dash_pending=False):
    J2 = copy.deepcopy(J)
    fires = [o for o in J2['objs'] if o['kind'] == 'fire']
    J2['objs'] = [o for o in J2['objs'] if o['kind'] != 'fire' and not (hide_pending and o.get('pending'))]
    pend = [w for w in J2['walls'] if w.get('pending')]
    J2['walls'] = [w for w in J2['walls'] if not w.get('pending')]
    if hide_pending:   # 유리로 메움
        for w in pend: J2['walls'].append(dict(side=w['side'], kind='glass_int', a=w['a'], b=w['b'], label='복도 쪽 유리벽'))
    g = globals(); old = g['make_rooms']
    g['make_rooms'] = lambda var: make_rooms_d(var)
    draw_plan(ax, J2, fs=fs, fire=fire)
    g['make_rooms'] = old
    for o in fires:   # 소화기 = 주황 '소화기' 글자
        x0, y0, x1, y1 = o['box']; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        ax.add_patch(Rectangle((x0 - 0.04, y0 - 0.04), x1 - x0 + 0.08, y1 - y0 + 0.08, fc=ORG, ec='#7a3a00', lw=1, zorder=14))
        hyd = '소화전' in o['label']
        ax.text(cx + (0 if hyd else (0.55 if o.get('face') == 'E' else -0.55)), cy + (-0.3 if hyd else 0), '소화전' if hyd else '소화기', ha='center', va='center', fontsize=fs * 1.0, color=ORG,
                weight='bold', zorder=22, clip_on=True, bbox=dict(fc='white', ec=ORG, lw=1.5, pad=0.3, alpha=0.95))
    if not hide_pending:
        for w in pend:
            (x, a), (_, b) = w['a'], w['b']
            ax.plot([x, x], [a, b], color=RED, lw=4.5, ls=(0, (2, 1.2)), zorder=23)
            if dash_pending:
                ax.add_patch(Rectangle((x - 0.25, a - 0.1), 0.5, b - a + 0.2, fc='none', ec=RED, lw=2.2, ls=(0, (4, 2)), zorder=23))
    return pend
def base_east(V):   # 비상문 넣기 전(v3d 전실 1.5 + 벤치·코트장 남쪽)
    J = copy.deepcopy(V)
    J['objs'] = [o for o in J['objs'] if not (o['room'] == RV and o['kind'] == 'locker')]
    J['objs'] += [dict(side='E', room=RV, kind='bench', label='대기 2인 벤치', mat='arm_cognac', seat=2, face='W', win=False, shape='rect', box=[72.0, 63.0, 72.45, 63.95]),
                  dict(side='E', room=RV, kind='locker', label='코트장', mat='walnut', seat=0, face='N', win=False, shape='rect', box=[70.98, 62.65, 71.58, 63.2])]
    return J
def base_west(V):   # 서쪽 = v3c 그대로
    J = copy.deepcopy(V)
    J['objs'] = [o for o in J['objs'] if o['side'] != 'W' or o['room'] not in (BAR,)] + [o for o in C3['objs'] if o['side'] == 'W' and o['room'] == BAR]
    return J
RV, BAR = '룸 전실', '샴페인·티 바'
def L(ax, x, y, t, fs, c='black'):
    ax.text(x, y, t, ha='center', va='center', fontsize=fs, weight='bold', zorder=24, color=c, clip_on=True, bbox=dict(fc='white', ec='#777', alpha=0.92, boxstyle='round,pad=0.25'))
def arrow(ax, pts, c=GRN, lw=5):
    for i in range(len(pts) - 1):
        last = i == len(pts) - 2
        ax.add_patch(FancyArrowPatch(pts[i], pts[i + 1], arrowstyle='-|>' if last else '-', mutation_scale=34, color=c, lw=lw, zorder=25, shrinkA=0, shrinkB=0))
def dead(ax, J, which):
    K_ = J['칸']
    g = Polygon(K_[BAR]) if which == 'W' else unary_union([Polygon(K_[RV]), Polygon(K_['프라이빗 룸 A(6인 식사)']), Polygon(K_['프라이빗 룸 B(3인 상담·피팅)'])])
    ax.add_patch(MP(list(g.exterior.coords), closed=True, fc='none', ec=ORG, lw=3.5, ls=(0, (6, 3)), hatch='\\\\', alpha=0.55, zorder=10.5))
def legend2(fig, y, s=17):
    fig.text(0.5, y, '빨간 점선 = 문   ·   주황 네모 + "소화기" 글자 = 소화기(문 아님)   ·   파란 굵은 선 = 바깥 유리   ·   하늘색 선 = 안쪽 유리   ·   검정 = 벽', ha='center', fontsize=s, weight='bold')
    fig.text(0.5, y - 0.03, '주황 빗금 = 막다른 곳(나가는 문 1곳)   ·   초록 화살표 = 불났을 때 나가는 길   ·   빨간 굵은 테두리 = 새 비상문   ·   연두 네모 = 문 앞 비워 둘 곳', ha='center', fontsize=s, weight='bold')

def compare(side, fname):
    if side == 'W': xr, yr, J1 = (3.6, 12.6), (61.4, 73.2), base_west(V)
    else: xr, yr, J1 = (67.4, 76.4), (61.4, 73.2), base_east(V)
    fig = plt.figure(figsize=(22, 17))
    axs = [fig.add_axes([0.01, 0.12, 0.485, 0.80]), fig.add_axes([0.505, 0.12, 0.485, 0.80])]
    for k, ax in enumerate(axs):
        setup(ax, xr, yr)
        J = J1 if k == 0 else V
        draw_plan_d(ax, J, fs=12, fire=False, hide_pending=(k == 0))
        if side == 'W':
            for x, y, t, f in ((6.6, 64.9, f"샴페인·티 바\n{13 if k == 0 else 12}석", 19), (7.2, 70.9, '바 팬트리\n(직원)', 15), (10.7, 68.5, '화장실\n(코어)', 15),
                               (11.3, 64.4, '복도', 20), (7.0, 67.0, '', 1)):
                if t: L(ax, x, y, t, f)
            L(ax, 6.7, 68.05, '바텐더 자리', 12); L(ax, 11.3, 62.0, '→ 계단 A까지 약 13 m', 15, GRN if k else 'black')
            if k == 0:
                dead(ax, J, 'W'); L(ax, 9.9, 66.9, '나가는 문\n1곳뿐', 17, RED)
                arrow(ax, [(5.3, 65.9), (8.6, 64.7), (11.8, 64.7)], c=ORG)
                L(ax, 6.0, 72.4, '가장 먼 자리 → 문 4.2 m', 16, ORG)
            else:
                ax.add_patch(Rectangle((7.85, 62.85), 1.2, 1.0, fc='#b9f6ca', ec=GRN, lw=2, alpha=0.6, zorder=9.5))
                ax.add_patch(Rectangle((8.8, 62.7), 0.5, 1.3, fc='none', ec=RED, lw=5, zorder=26))
                L(ax, 10.75, 63.1, '새 비상문 1.0 m\n유리 자동 미닫이', 15, RED)
                ax.plot([8.4], [63.4], marker='x', ms=26, mew=5, color=RED, zorder=27)
                L(ax, 7.0, 62.2, '바 의자 1개 빠짐 · 창가 선반 0.85 m 짧게', 14, RED)
                arrow(ax, [(5.3, 65.9), (8.6, 64.7), (11.8, 64.7)]); arrow(ax, [(5.2, 63.9), (8.9, 63.35), (11.8, 63.35)])
                L(ax, 6.0, 72.4, '두 문 사이 1.35 m — 바로 옆이라 효과 작음', 16, PUR)
        else:
            for x, y, t, f in ((74.6, 63.05, '룸 A 6인 식사', 17), (74.2, 66.25 if False else 67.6, '룸 B 3인\n상담·피팅', 16), (71.7, 67.7, '전실\n1.5 m', 16),
                               (72.6, 71.2, '버틀러\n팬트리(직원)', 14), (69.3, 68.5, '화장실\n(코어)', 15), (68.6, 64.4, '복도', 20)):
                L(ax, x, y, t, f)
            L(ax, 70.3, 62.0, '계단 B까지 약 13 m ←', 15, GRN if k else 'black')
            if k == 0:
                dead(ax, J, 'E'); L(ax, 69.4, 66.9, '나가는 문\n1곳뿐', 17, RED)
                arrow(ax, [(75.0, 64.3), (72.3, 65.35), (71.7, 64.7), (68.0, 64.7)], c=ORG)
                L(ax, 72.6, 72.6, '가장 먼 자리 → 전실 문 4.6 m', 16, ORG)
                L(ax, 71.7, 63.5, '벤치·\n코트장', 12)
            else:
                ax.add_patch(Rectangle((70.95, 62.85), 1.2, 1.0, fc='#b9f6ca', ec=GRN, lw=2, alpha=0.6, zorder=9.5))
                ax.add_patch(Rectangle((70.7, 62.7), 0.5, 1.3, fc='none', ec=RED, lw=5, zorder=26))
                L(ax, 69.0, 63.1, '새 비상문 1.0 m\n유리 자동 미닫이', 15, RED)
                ax.plot([72.22], [63.47], marker='x', ms=26, mew=5, color=RED, zorder=27)
                L(ax, 73.6, 62.15, '전실 대기 벤치 2석 빠짐(복도 벤치 씀)', 13, RED)
                L(ax, 71.45, 68.2, '코트장\n여기로 →', 12, RED)
                arrow(ax, [(75.0, 64.3), (72.3, 65.35), (71.7, 64.7), (68.0, 64.7)]); arrow(ax, [(72.3, 65.35), (71.5, 63.35), (68.0, 63.35)])
                L(ax, 72.6, 72.6, '두 문 사이 1.35 m — 룸 문은 그대로 1곳', 16, PUR)
        ax.set_title('① 지금: 나가는 문 1곳 (막다른 곳)' if k == 0 else '② 비상문 추가 (광수 확인 중)', fontsize=26, weight='bold', color=ORG if k == 0 else GRN)
        ax.plot([xr[0] + 0.3, xr[0] + 1.3], [yr[0] + 0.25] * 2, color='black', lw=4); ax.text(xr[0] + 0.8, yr[0] + 0.35, '1 m', ha='center', va='bottom', fontsize=14)
    nm = '서쪽 샴페인·티 바' if side == 'W' else '동쪽 프라이빗 룸(전실 1.5 m 반영)'
    fig.suptitle(f'17층 {nm} — 두 번째 비상문 비교', fontsize=30, weight='bold')
    legend2(fig, 0.085)
    fig.text(0.5, 0.012, CHK['한줄'], ha='center', fontsize=12, color='#006400', weight='bold')
    fig.savefig(DIR + fname, dpi=72); plt.close(fig)
compare('W', '17F_비상문_서쪽_비교.png'); compare('E', '17F_비상문_동쪽_비교.png')

# ===== v3d 전체 =====
fig = plt.figure(figsize=(40, 17))
ax = fig.add_axes([0.005, 0.20, 0.99, 0.74]); setup(ax, (3.3, 76.7), (61.0, 79.2))
draw_plan_d(ax, V, fs=7, fire=True, dash_pending=True)
for x, y, t, f in ((6.4, 64.9, '샴페인·티 바\n12석(비상문 안)', 10), (6.9, 70.6, '바 팬트리', 9), (74.6, 63.0, '룸 A 6인 식사', 9), (74.3, 67.6, '룸 B 3인\n상담·피팅', 9),
                   (71.7, 67.7, '전실\n1.5 m', 9), (72.5, 71.0, '버틀러\n팬트리', 9), (40.0, 70.4, 'VIP 라운지 45석', 14), (20.0, 64.95, '복도', 11), (60.0, 64.95, '복도', 11)):
    rlabel(ax, x, y, t, f)
for x, t in ((27.8, '서쪽 EV 홀'), (52.2, '동쪽 EV 홀')): ax.text(x, 77.0, t, ha='center', fontsize=10, weight='bold', zorder=19)
for x, ha in ((9.6, 'left'), (70.4, 'right')):
    ax.text(x, 61.55, '비상문 = 광수 확인 중(점선)', ha=ha, fontsize=12, color=RED, weight='bold', zorder=25, bbox=dict(fc='white', ec=RED, ls='--', lw=1.5))
ax.set_title('17층 전체 (나)안 v3d — 전실 1.5 m 반영 · 손님 66석(라운지 45 · 바 12 · 룸 A 6 · 룸 B 3) — 비상문 빼면 바 13석·67석', fontsize=24, weight='bold')
fig.text(0.5, 0.15, '빨간 점선 = 문 · 빨간 점선 네모 = 비상문(광수 확인 중) · 주황 "소화기" 글자 = 소화기(문 아님) · 파란 굵은 선 = 바깥 유리 · 하늘색 = 안쪽 유리 · 검정 = 벽 · '
         '빨간 S = 스프링클러 · 노란 D = 감지기 · 초록 "비상" = 피난구 유도등 · 초록 화살표 = 바닥 통로 유도등 · 분홍 점선 = 천장 TV 해치 · 파란 점선 = 휠체어 자리', ha='center', fontsize=14, wrap=True)
y = 0.10
for c in V['바뀐곳']:
    fig.text(0.02, y, f"{c['n']}. {c['t']}", fontsize=14, color=RED if '확인 중' in c['t'] else PUR, weight='bold'); y -= 0.025
fig.text(0.02, 0.01, CHK['한줄'], fontsize=13.5, color='#006400', weight='bold')
fig.savefig(DIR + '17F_v3d_나_전체.png', dpi=80); plt.close(fig)
print('ok')
