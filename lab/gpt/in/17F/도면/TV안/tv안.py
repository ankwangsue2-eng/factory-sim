# 17층 라운지 천장 TV 대안 3개 — 도안팀 v3f 재검토 F2(화분 띠 부적합) 참고. 광수 결정 사항이라 도면(v3g)은 안 바꾸고 안만 준비.
# 그림: 안1·안2·안3.png (위 = 평면 전 v3f ↔ 후 안, 아래 = 옆 단면 전 ↔ 후 + 숫자 표). 숫자표.md 같이.
import json, math, copy
import matplotlib; matplotlib.use('Agg'); matplotlib.rcParams['font.family'] = 'Noto Sans CJK KR'
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle, Polygon as MP
from shapely.geometry import Polygon, box, Point
OUT = '/home/claude/review/17F_TV안/'
V = json.load(open('/home/claude/review/17F_완성/도면/17F_v3g_나_안.json'))
CX = 40.0; CEIL = 2.9; COFF = 0.40; EYE = 1.1; HEAD = 1.90; SEATHEAD = 1.37   # 앉은 눈 1.1 · 선 사람 190 cm · 앉은 190 cm 머리 끝 1.37
RED, GRN = '#d00000', '#0a7a2a'
objs = [copy.deepcopy(o) for o in V['objs'] if o['room'] == 'VIP 라운지' and o['kind'] not in ('exitsign', 'guide', 'fire')]
def near(o):
    if o['shape'] == 'circ': x, y = o['c']
    elif o['shape'] == 'poly': p = Polygon(o['pts']).centroid; x, y = p.x, p.y
    else: x, y = (o['box'][0] + o['box'][2]) / 2, (o['box'][1] + o['box'][3]) / 2
    return abs(x - CX) < 3.2 and 69.8 < y < 77.6
CL = [o for o in objs if near(o)]
TV0 = [t for t in V['천장TV'] if t['c'][0] == CX][0]
def seats_eyes():   # 곡선 5인 소파 자리(가운데 반지름 1.5, -45..45°)
    return [(CX + 1.5 * math.cos(math.radians(225 + 22.5 * k)), 73.05 + 1.5 * math.sin(math.radians(225 + 22.5 * k))) for k in range(5)]
def view(sy, hc):
    r = []
    for ex, ey in seats_eyes():
        d = math.hypot(CX - ex, sy - ey); r.append((d, math.degrees(math.atan2(hc - EYE, d)), math.degrees(math.atan2(abs(CX - ex), sy - ey))))
    return dict(거리=(round(min(x[0] for x in r), 2), round(max(x[0] for x in r), 2)), 올려봄=(round(min(x[1] for x in r), 1), round(max(x[1] for x in r), 1)), 비스듬=round(max(x[2] for x in r), 1))

# ---------- 안 정의 ----------
def base():
    return dict(objs=copy.deepcopy(CL), screen=list(TV0['screen']), hatch=list(TV0['box']), lo=1.355, hi=2.165, tilt=0, guard=None)
P = {}
s = base(); g = [o for o in s['objs'] if o['kind'] == 'planter'][0]
s['guard'] = dict(box=g['box'], h=0.45, name='화분 띠 0.45 m'); P['지금'] = s
# 안1: 높이 올림(하단 2.00) + 창가 통로 위로 1.18 m 북쪽 + 아래로 12° 기울임, 화분 띠 없앰
a = base(); a['objs'] = [o for o in a['objs'] if o['kind'] != 'planter']
a['screen'] = [CX - 0.72, 75.40, CX + 0.72, 75.50]; a['hatch'] = [CX - 0.8, 75.38, CX + 0.8, 76.28]; a['lo'], a['hi'], a['tilt'] = 2.00, 2.81, 12
P['안1'] = a
# 안2: 도안 대안 A — 허리 높이 콘솔(1.80×0.65×0.78) + TV 0.09 m 남쪽, 회전 의자 0.15 m 바깥·남쪽, 러그 Ø3.8(가운데 72.6)
b = base(); b['objs'] = [o for o in b['objs'] if o['kind'] != 'planter']
for o in b['objs']:
    if o.get('mat') == 'swivel':
        sg = -1 if Polygon(o['pts']).centroid.x < CX else 1; o['pts'] = [[x + sg * 0.15, y - 0.15] for x, y in o['pts']]
    if o['kind'] == 'rug': o['c'] = [CX, 72.6]; o['r'] = 1.9
b['objs'].append(dict(kind='console', shape='rect', box=[CX - 0.90, 73.88, CX + 0.90, 74.53], label='콘솔 0.78 m(월넛·대리석)', mat='console'))
b['screen'] = [CX - 0.72, 74.18, CX + 0.72, 74.28]; b['hatch'] = [CX - 0.8, 74.16, CX + 0.8, 75.06]
b['guard'] = dict(box=[CX - 0.90, 73.88, CX + 0.90, 74.53], h=0.78, name='콘솔 0.78 m'); P['안2'] = b
# 안3: 회전 의자 2개 → 남쪽 보는 2인 소파(폭 1.80, 등받이 0.80) — TV는 등받이 위, 하단 = 소파 앉은 머리 너머로 보이게 1.45
c = base(); c['objs'] = [o for o in c['objs'] if o['kind'] != 'planter' and o.get('mat') != 'swivel']
for o in c['objs']:
    if o['kind'] == 'table' and abs(o['c'][1] - 72.9) < 0.01: o['c'] = [CX, 72.8]
c['objs'].append(dict(kind='love', shape='rect', box=[CX - 0.90, 73.65, CX + 0.90, 74.50], label='2인 소파(남쪽 봄, 등받이 0.80)', mat='love'))
c['screen'] = [CX - 0.72, 74.30, CX + 0.72, 74.40]; c['hatch'] = [CX - 0.8, 74.28, CX + 0.8, 75.18]
c['guard'] = dict(box=[CX - 0.90, 73.65, CX + 0.90, 74.50], h=0.80, name='2인 소파 등받이 0.80 m')
# 하단 = 곡선 소파 눈(1.1)에서 2인 소파 앉은 머리(1.37, 등받이 앞 0.45)를 넘어 화면 하단이 보이는 높이
ey_far = max(y for x, y in seats_eyes()); head_y = 74.50 - 0.45
need = max(EYE + (SEATHEAD - EYE) * (c['screen'][1] - ey) / (head_y - ey) for ex, ey in seats_eyes())
c['lo'] = round(math.ceil(need * 100) / 100, 2); c['hi'] = round(c['lo'] + 0.81, 2); P['안3'] = c

# ---------- 숫자 ----------
WA = 74.86   # 창가 통로 남쪽 끝
def nums(k):
    s = P[k]; sc = s['screen']; hc = round((s['lo'] + s['hi']) / 2, 3); v = view(sc[1], hc)
    if s['guard']:
        gb = s['guard']['box']; side = round(min(sc[0] - gb[0], gb[2] - sc[2]), 2); south = round(sc[1] - gb[1], 2); north = round(gb[3] - sc[3], 2)
        head = f"밑으로 못 들어감({s['guard']['name']}) · 막는 가구 끝 → 화면 좌우 {side:.2f} · 남 {south:.2f} · 북 {north:.2f} m"
    else:
        head = f"190 cm 사람 머리 위 {s['lo'] - HEAD:.2f} m (밑으로 걸어 다녀도 됨)"
    sw = [Polygon(o['pts']).centroid for o in s['objs'] if o.get('mat') == 'swivel']
    swn = ''
    if sw:
        p = min(sw, key=lambda q: q.distance(Point(CX, sc[1]))); d = math.hypot(CX - p.x, sc[1] - p.y)
        swn = f"대화석 1인 의자: 거리 {d:.2f} m · 올려봄 {math.degrees(math.atan2(hc - EYE, d)):.1f}°"
    rug = [o for o in s['objs'] if o['kind'] == 'rug'][0]; rg = Point(*rug['c']).buffer(rug['r'], 64)
    on = round(rg.intersection(box(*s['guard']['box'])).area / box(*s['guard']['box']).area * 100) if s['guard'] else 0
    seat = sum(o.get('seat', 0) for o in s['objs']) + (2 if k == '안3' else 0)
    return dict(하단=s['lo'], 가운데=hc, 위=s['hi'], 기울임=s['tilt'], 거리=v['거리'], 올려봄=v['올려봄'], 비스듬=v['비스듬'], 머리=head, 대화석=swn,
                창가통로까지=round(WA - sc[3], 2), 러그위=on, 묶음자리=seat, 바닥=('없음' if not s['guard'] else s['guard']['name']))
N = {k: nums(k) for k in P}
DESC = {'지금': 'v3f 지금 안 — 화면 하단 1.355 m + 화면 아래 화분 띠(1.44×0.50×0.45 m)',
        '안1': '안1 — 높이 올림: 화면 하단 2.00 m · 창가 통로 위로 1.18 m 북쪽 · 아래로 12° 기울임 · 화분 띠 없앰 (도안 대안 B를 멀리 달아 올려봄 줄임)',
        '안2': '안2 — 허리 높이 콘솔: 하단 1.355 m 그대로 · 화분 띠 → 콘솔 1.80×0.65×0.78 m · TV 0.09 m 남쪽 · 회전 의자 0.15 m 바깥·남쪽 · 러그 Ø3.8 (도안 대안 A)',
        '안3': f"안3 — 소파 등받이 뒤: 회전 의자 2개 → 남쪽 보는 2인 소파(폭 1.80) · TV는 그 등받이 위 · 하단 {P['안3']['lo']:.2f} m(앉은 사람 머리 너머로 보임) · 화분 띠 없앰"}
def row(k):
    n = N[k]; return [k, f"{n['하단']:.2f} / {n['가운데']:.2f}", f"{n['거리'][0]:.2f}~{n['거리'][1]:.2f}", f"{n['올려봄'][0]:.1f}~{n['올려봄'][1]:.1f}°", f"{n['비스듬']:.1f}°",
                      n['머리'], (f"{n['창가통로까지']:.2f}" if n['창가통로까지'] >= 0 else '통로 바로 위'), n['바닥'], f"{n['묶음자리']}석"]
HDR = ['안', '화면 하단 / 가운데(m)', '곡선 소파 눈 → 화면(m)', '올려봄 각(15° 아래 좋음)', '비스듬 각', '머리 높이 여유', '화면 → 창가 통로(m)', '바닥에 놓는 것', '묶음 자리']

# ---------- 그림 ----------
MC = {'rug_gA': '#c9b48a', 'rug_gB': '#e8dcc0', 'rug_gC': '#9aa98a', 'swivel': '#7a4a32', 'table': '#2a2a2a', 'plant': '#4f7a3a', 'arm_win': '#a0652f', 'console': '#5a3e2b', 'love': '#7a4a32'}
def plan(ax, k, title, col):
    s = P[k]; ax.set_xlim(CX - 3.3, CX + 3.3); ax.set_ylim(70.2, 77.4); ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([])
    ax.add_patch(Rectangle((CX - 3.3, 70.2), 6.6, 7.2, fc='#8c735c', zorder=0))
    ax.add_patch(Rectangle((CX - 3.3, WA), 6.6, 76.09 - WA, fc='#fffbe6', alpha=0.5, zorder=0.5)); ax.text(CX + 2.4, 75.5, '창가 통로', fontsize=12, ha='center', zorder=9)
    for c in V['우물천장']:
        if c['c'][0] == CX: ax.add_patch(Circle(c['c'], c['r'], fc='none', ec='#b07d00', lw=1.5, ls=(0, (2, 2)), zorder=8))
    for o in sorted(s['objs'], key=lambda o: o['kind'] != 'rug'):
        fc = MC.get(o.get('mat'), '#666')
        if o['shape'] == 'circ': ax.add_patch(Circle(o['c'], o['r'], fc=fc, ec='#C8A96A', lw=1.5, zorder=2 if o['kind'] == 'rug' else 5, alpha=0.9 if o['kind'] == 'rug' else 1))
        elif o['shape'] == 'poly': ax.add_patch(MP(o['pts'], closed=True, fc=MC.get(o.get('mat'), '#2e5a47' if 'curve' in str(o.get('mat')) else '#7a4a32'), ec='#C8A96A', lw=1.2, zorder=5))
        else:
            x0, y0, x1, y1 = o['box']; ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc=fc, ec='#20401a', lw=1.2, zorder=5))
            if o['kind'] in ('console', 'love', 'planter'): ax.text((x0 + x1) / 2, (y0 + y1) / 2, o['label'] if o['kind'] != 'planter' else '화분 띠 0.45', ha='center', va='center', fontsize=10, color='white', weight='bold', zorder=6)
    h = s['hatch']; ax.add_patch(Rectangle((h[0], h[1]), h[2] - h[0], h[3] - h[1], fc='none', ec='#ff2a6d', lw=2, ls=(0, (3, 2)), zorder=10))
    sc = s['screen']; ax.add_patch(Rectangle((sc[0], sc[1]), sc[2] - sc[0], sc[3] - sc[1], fc='#ff2a6d', zorder=11))
    ax.text(CX, sc[3] + 0.12, '65형 화면(내려온 때)', ha='center', fontsize=11, color='#c0004a', weight='bold', zorder=12, bbox=dict(fc='white', ec='none', alpha=0.8))
    for ex, ey in seats_eyes(): ax.plot([ex, CX], [ey, sc[1]], color='#c0004a', lw=0.8, ls=':', zorder=7)
    ax.plot([CX - 3.0, CX - 2.0], [70.4, 70.4], color='white', lw=3); ax.text(CX - 2.5, 70.5, '1 m', color='white', ha='center', fontsize=11)
    ax.set_title(title, fontsize=17, weight='bold', color=col)
def section(ax, k, title, col):
    s = P[k]; ax.set_xlim(70.6, 76.4); ax.set_ylim(-0.1, 3.5); ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([])
    ax.add_patch(Rectangle((70.6, -0.1), 5.8, 0.1, fc='#4A3526')); ax.add_patch(Rectangle((70.6, CEIL), 5.8, 0.08, fc='#EFE8DA', ec='#888'))
    ax.add_patch(Rectangle((71.65, CEIL), 2.2, COFF, fc='#fff6dc', ec='#b07d00', ls='--')); ax.text(72.75, CEIL + 0.2, '우물천장 +0.40', ha='center', fontsize=10, color='#8a6000')
    ax.axvspan(WA, 76.09, ymax=0.03, color='#f3d27a'); ax.text((WA + 76.09) / 2, 0.08, '창가 통로', ha='center', fontsize=10)
    ax.add_patch(Rectangle((71.05, 0), 0.95, 0.42, fc='#2E5A47')); ax.add_patch(Rectangle((71.05, 0.42), 0.2, 0.45, fc='#2E5A47'))
    ey = 71.55; ax.add_patch(Circle((ey, EYE), 0.06, fc='#c0004a')); ax.text(ey, EYE + 0.13, '눈 1.1', ha='center', fontsize=10)
    sc = s['screen']; sy = (sc[1] + sc[3]) / 2; lo, hi = s['lo'], s['hi']; hc = (lo + hi) / 2
    t = math.radians(s['tilt']); dx = (hi - lo) / 2 * math.sin(t)
    ax.plot([sy + dx, sy - dx], [hi, lo], color='#0E0F10', lw=6, solid_capstyle='butt'); ax.plot([sy + dx, sy + dx], [hi, CEIL], color='#555', lw=2)
    ax.plot([ey, sy], [EYE, hc], color='#c0004a', lw=1.6, ls='--')
    g = s['guard']
    if g:
        x0, y0, x1, y1 = g['box']; ax.add_patch(Rectangle((y0, 0), y1 - y0, g['h'], fc='#4f7a3a' if '화분' in g['name'] else '#5a3e2b', ec='black')); ax.text((y0 + y1) / 2, g['h'] + 0.08, g['name'], ha='center', fontsize=10, weight='bold')
        if k == '안3':
            ax.add_patch(Circle((74.05, SEATHEAD - 0.1), 0.1, fc='#d9b08c', ec='black')); ax.text(74.05, SEATHEAD + 0.1, '앉은 머리 1.37', ha='center', fontsize=9)
            ax.plot([ey, sy], [EYE, EYE + (SEATHEAD - EYE) * (sy - ey) / (74.05 - ey)], color='#1565c0', lw=1.2, ls=':')
    else:   # 190 cm 사람 밑으로 걸음
        ax.add_patch(Rectangle((sy - 0.12, 0), 0.24, HEAD, fc='#cfd8dc', ec='#455a64')); ax.text(sy + 0.2, HEAD - 0.15, '190 cm', fontsize=10)
    n = N[k]; ax.text(sy + 0.25, hc, f"하단 {lo:.2f} · 가운데 {hc:.2f} m" + (f"\n아래로 {s['tilt']}°" if s['tilt'] else ''), fontsize=11, va='center', weight='bold')
    ax.text(71.0, 2.45, f"올려봄 {n['올려봄'][0]}~{n['올려봄'][1]}° · 거리 {n['거리'][0]}~{n['거리'][1]} m", fontsize=12, color='#c0004a', weight='bold')
    ax.set_title(title, fontsize=15, weight='bold', color=col)
def table(ax, keys):
    ax.axis('off'); rows = [row(k) for k in keys]
    tb = ax.table(cellText=rows, colLabels=HDR, loc='center', cellLoc='center', colWidths=[0.04, 0.08, 0.09, 0.1, 0.06, 0.33, 0.08, 0.12, 0.06])
    tb.auto_set_font_size(False); tb.set_fontsize(11); tb.scale(1, 2.3)
    for (r_, c_), cell in tb.get_celld().items():
        if r_ == 0: cell.set_facecolor('#333'); cell.get_text().set_color('white'); cell.get_text().set_weight('bold')
        elif rows[r_ - 1][0] != '지금': cell.set_facecolor('#eaf6ea')
GOOD = {'안1': ['+ 바닥에 아무것도 없음 — TV 올리면 바닥·창 완전히 트임(발 걸림 0)', '+ 190 cm도 밑으로 걸어 다님(머리 위 0.10 m)', '− 올려봄 각이 15°를 넘음 → 오래 보면 목 불편(뉴스·경기 잠깐 보기용)', '− 화면이 창가 통로 위라 내려오면 창 경치를 가장 많이 가림 · 천장 해치·S·D 자리 다시 맞춰야 함'],
        '안2': ['+ 하단 1.355 m 그대로라 올려봄 15° 아래 유지', '+ 콘솔 0.78 m = 허리 높이라 발 걸림 0, TV 올리면 장식장', '− 회전 의자 2개 0.15 m씩 비킴 · 러그 Ø4.0 → Ø3.8', '− 바닥에 큰 가구가 하나 더 생김(창 쪽 시야 조금 막음)'],
        '안3': ['+ 바닥에 새로 놓는 것 없음(소파가 막음) — 자리 수 그대로(1인 의자 2 → 2인 소파)', '+ 2인 소파 손님은 곡선 소파와 마주 보고 대화(라운지다운 배치)', f"− 화면 하단 {P['안3']['lo']:.2f} m로 조금 올라감 → 올려봄 {N['안3']['올려봄'][1]}°", '− 2인 소파 손님은 TV를 등지고 앉음(TV는 곡선 소파 5명용)']}
for k in ('안1', '안2', '안3'):
    fig = plt.figure(figsize=(24, 30))
    plan(fig.add_axes([0.03, 0.56, 0.45, 0.38]), '지금', '전: v3f 지금(화분 띠)', RED)
    plan(fig.add_axes([0.52, 0.56, 0.45, 0.38]), k, f'후: {k}', GRN)
    section(fig.add_axes([0.03, 0.33, 0.45, 0.2]), '지금', '옆 단면(남 → 북) 전', RED)
    section(fig.add_axes([0.52, 0.33, 0.45, 0.2]), k, f'옆 단면(남 → 북) {k}', GRN)
    table(fig.add_axes([0.02, 0.17, 0.96, 0.12]), ['지금', k])
    for i, t in enumerate(GOOD[k]): fig.text(0.04, 0.14 - i * 0.022, t, fontsize=15, color=GRN if t.startswith('+') else RED, weight='bold')
    fig.suptitle(f"17층 라운지 천장 TV {DESC[k]}", fontsize=17, weight='bold', y=0.985, wrap=True)
    fig.text(0.5, 0.955, '가운데 러그 묶음(세 묶음 다 같음) · 빨간 점선 = 곡선 소파 5자리 → 화면 · 분홍 = 화면(내려온 때) · 분홍 점선 = 천장 해치 · 노란 점선 = 우물천장 · 광수 결정 기다림(도면 v3g는 지금 안 그대로)', ha='center', fontsize=13)
    fig.savefig(OUT + f'{k}.png', dpi=60); plt.close(fig)
# 3개 한눈에 비교 표
fig = plt.figure(figsize=(26, 4.5)); table(fig.add_axes([0.01, 0.02, 0.98, 0.85]), ['지금', '안1', '안2', '안3'])
fig.suptitle('17층 라운지 천장 TV — 지금 안 vs 안1·안2·안3 숫자 (곡선 소파 5자리 기준, 앉은 눈 1.1 m, 선 사람 190 cm)', fontsize=16, weight='bold')
fig.savefig(OUT + '안_숫자표.png', dpi=70); plt.close(fig)
md = ['# 17층 라운지 천장 TV 대안 3개 — 숫자표', '', '도안팀 v3f 재검토 F2(화분 띠 부적합) 참고. 광수 결정 사항이라 v3g 도면은 지금 안 그대로, 이 안들은 광수 재확인용.', '',
      '| ' + ' | '.join(HDR) + ' |', '|' + '---|' * len(HDR)] + ['| ' + ' | '.join(row(k)) + ' |' for k in P] + ['']
for k in P: md.append(f'- **{k}**: {DESC[k]}' + (f" · {N[k]['대화석']}" if N[k]['대화석'] else ''))
md += [''] + [f'- {k}: ' + ' / '.join(GOOD[k]) for k in GOOD]
open(OUT + '숫자표.md', 'w').write('\n'.join(md) + '\n')
for k in P: print(k, N[k])
