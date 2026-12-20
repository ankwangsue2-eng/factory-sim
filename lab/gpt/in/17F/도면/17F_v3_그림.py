# 17층 v3 도면: (가)·(나) 전체 2장 + 확대 4장. v2 그리는 틀(17F_v2_그림.py 앞부분 함수)을 그대로 불러 씀.
import json, math, sys
SRC = '/home/claude/review/광수지적_1220/17F_v2_그림.py'
OUT = '/home/claude/review/17F_완성/도면/'
code = open(SRC).read().split('# =============== 1) 전체 ===============')[0]
code = code.replace("D = json.load(open(DIR + '17F_v2_안.json'))", "D = None")
code = code.replace("'door': dict(c='#e00000', lw=2.2, ls=(0, (1, 1)))}", "'door': dict(c='#e00000', lw=2.2, ls=(0, (1, 1))), 'fold': dict(c='#8a5a2b', lw=3, ls=(0, (3, 1)))}")
exec(code)
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle, Polygon as MP
from shapely.geometry import Polygon, box, LineString

MATC.update({'curve_gA': '#1F4D3A', 'curve_gB': '#2E5A47', 'curve_gC': '#6F8466', 'swivel': '#8A4B33', 'ledge_oak': '#B98A55',
             'stool_champ': '#D9B3A4', 'counter_champ': '#F4F1EA', 'backbar_champ': '#E9C98F', 'stool_study': '#8A4B33',
             'counter_study': '#3E2A1E', 'backbar_study': '#5A4030', 'gold': '#C8A96A', 'arm_cognac': '#8A4B33',
             'rug_room': '#5A4A3F', 'walnut': '#5B4130', 'linen': '#BFB3A2'})
CHK = json.load(open(OUT + '17F_v3_검사결과.json'))
z = {i: Polygon(zz[2][0]).buffer(0) for i, zz in zip(F['zoneIDs'], F['zones'])}
barE = z['17F-08'].intersection(box(70.9, 62.6, 76.1, 69.0)); panE = z['17F-08'].intersection(box(70.9, 69.0, 76.1, 73))
def mp(g): return [(MX - x, y) for x, y in g.exterior.coords]
def cc(g): return list(g.exterior.coords)

def make_rooms(var):
    wcE = box(48.3, 65.6, 50.7, 68.2); wcW = box(29.3, 65.6, 31.7, 68.2)
    lounge = z['17F-05'].union(wcW).difference(wcE).difference(wcW); pl = Polygon(F['plate'][0])
    R = [(mp(barE), '#efe6d2', ''), (mp(panE), '#ece6cf', ''), (cc(lounge), '#6b4f3a', ''),
         (cc(wcE), '#ddd5ee', '장애인·가족\n화장실'), (cc(wcW), '#ddd5ee', '장애인·가족\n화장실'),
         (cc(box(9.05, 62.6, 70.95, 65.6)), '#E4DCCD', ''),
         (cc(box(26.3, 65.6, 29.3, 78).intersection(pl)), '#f3eee2', ''), (cc(box(50.7, 65.6, 53.7, 78).intersection(pl)), '#f3eee2', ''),
         (cc(panE), '#ece6cf', '')]
    if var == '가': R.append((cc(barE), '#5a3a4a', ''))
    else:
        R += [(cc(box(70.95, 62.6, 72.25, 69.0)), '#8a6a50', ''), (cc(barE.intersection(box(72.25, 62.6, 77, 65.95))), '#cbbfae', ''),
              (cc(barE.intersection(box(72.25, 65.95, 77, 69))), '#bfb3a2', '')]
    return R

def draw_v3(ax, var, fs=7):
    global D, new_rooms
    D = json.load(open(OUT + f'17F_v3_{var}_안.json'))
    globals()['D'] = D
    new_rooms = lambda: make_rooms(var); globals()['new_rooms'] = new_rooms
    draw_new(ax, fs=fs)
    for t in D['천장TV']:
        x0, y0, x1, y1 = t['box']
        ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='none', ec='#ff2a6d', lw=2.2, ls=(0, (3, 2)), zorder=12))
    for f in D['소방']:
        for k, c, s in (('sp', '#d40000', 'S'), ('det', '#ffb000', 'D')):
            x, y = f[k]; ax.add_patch(Circle((x, y), 0.17, fc=c, ec='white', lw=1, zorder=13))
            ax.text(x, y, s, ha='center', va='center', fontsize=fs * 0.9, color='white', weight='bold', zorder=14)
    return D

def redbox(ax, b, t, tx=None, ty=None, fs=10, ha='center'):
    x0, y0, x1, y1 = b
    ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='none', ec='#e00000', lw=2.6, zorder=15))
    if t:
        ax.text(tx if tx is not None else (x0 + x1) / 2, ty if ty is not None else y1 + 0.35, t, ha=ha, va='bottom', fontsize=fs,
                color='#c00000', weight='bold', zorder=21, bbox=dict(fc='white', ec='#e00000', alpha=0.95, boxstyle='round,pad=0.25'))

def labels(ax, var, fs=9):
    rlabel(ax, 6.6, 65.0 if False else 64.6, '샴페인·티 바(서)\n낮 10:30~20:00', fs)
    rlabel(ax, 6.4, 70.6, '샴페인 바\n팬트리', fs * 0.85)
    if var == '가':
        rlabel(ax, 73.4, 64.6, '서재 바(동)\n밤 17:00~23:00', fs); rlabel(ax, 73.6, 70.6, '서재 바\n팬트리', fs * 0.85)
    else:
        rlabel(ax, 74.4, 63.05, '룸 A 6인 식사', fs * 0.8); rlabel(ax, 74.6, 66.35, '룸 B 4인 상담', fs * 0.8)
        rlabel(ax, 71.6, 67.4, '전실\n1.3 m', fs * 0.8); rlabel(ax, 73.0, 71.25, '프라이빗 룸\n팬트리', fs * 0.8)
    rlabel(ax, 40.0, 69.8, 'VIP 라운지 (45석)', fs * 1.3)
    rlabel(ax, 20.0, 64.85, '복도 — 창 보는 벤치', fs); rlabel(ax, 60.0, 64.85, '복도 — 창 보는 벤치', fs)
    for x, t in ((27.8, '서쪽 EV 홀'), (52.2, '동쪽 EV 홀')): ax.text(x, 77.0, t, ha='center', fontsize=fs, weight='bold', zorder=19)

def seat_table(ax, D, var, fs=13):
    ax.axis('off'); ax.set_xlim(0, 1); ax.set_ylim(0, 1)
    s = D['자리']; east = {k: v for k, v in s.items() if k not in ('복도', 'EV 홀', 'VIP 라운지', '샴페인·티 바') and v}
    rows = [('VIP 라운지', s['VIP 라운지'], 'v2 48 → 45 (곡선 5인+회전 2 = 7석 × 3묶음)'),
            ('서쪽 샴페인·티 바', s['샴페인·티 바'], '창가 10 + 카운터 4 (바 장애인석 없음)')]
    if var == '가': rows.append(('동쪽 서재 바', s['서재 바'], '서쪽 바 거울 — 창가 10 + 카운터 4'))
    else: rows.append(('동쪽 프라이빗 룸', sum(east.values()), f"룸 A 6 + 룸 B 4 (+전실 대기 2) — 칸막이 열면 한 방 10명"))
    rows.append(('(참고) 복도·EV 홀 벤치', s['복도'] + s['EV 홀'], 'v2 그대로'))
    ax.text(0, 0.97, f'({var})안 자리 수', fontsize=fs + 4, weight='bold', va='top')
    for i, (a, b, c) in enumerate(rows):
        y = 0.80 - i * 0.16
        ax.text(0.0, y, a, fontsize=fs + 1, weight='bold', va='center'); ax.text(0.40, y, f'{b}석', fontsize=fs + 2, weight='bold', va='center', color='#c00000')
        ax.text(0.52, y, c, fontsize=fs - 1, va='center')

def change_list(ax, var, fs=12.5):
    ax.axis('off'); ax.set_xlim(0, 1); ax.set_ylim(0, 1)
    L = ['v2 → v3 바뀐 것 (빨간 테두리)',
         '① 천장 TV 65형 3대: 러그 묶음마다 1대, 천장에서 뒤집혀 0.7 m 내려옴(실제 약 20초·게임 10초), 창가 통로 밖 y 74.35',
         '② 라운지 소파 묶음: 마주 보는 3인 2개 → 남쪽 곡선 5인 소파 + 회전 1인 의자 2 (TV·창 쪽을 봄), 48 → 45석',
         '③ 라운지 보조 출구 2곳(1.2 m) 복도 쪽 유리 칸막이에 — 피난 출구 1곳 → 3곳',
         '④ 서쪽 = 샴페인·티 바: 카운터 1.45 → 2.8 m 일자, 창가 의자 12 → 10, 크림 대리석, 금색 트롤리 자리',
         ('⑤ 동쪽 = 서재 바(자두색·월넛 책장): 서쪽 바와 같은 모양 거울' if var == '가' else
          '⑤ 동쪽 = 예약제 프라이빗 룸 2칸 + 전실 1.3 m + 버틀러 팬트리, 방마다 스프링클러(S)·감지기(D)'),
         ('⑥ 팬트리 이름: 샴페인 바 팬트리 / 서재 바 팬트리' if var == '가' else
          '⑥ 룸 사이 접이 방음 칸막이(갈색 점선), 문 = 스마트 유리 미닫이, 룸 B 천장 TV 55형'),
         f"검사: 겹침 {CHK[var]['문제']['겹침']} · 통로 막힘·폭 {CHK[var]['문제']['통로']} (통로 {CHK[var]['통로수']}곳, 복도 1.2 m/안 0.9 m) · 문 앞 비움 {CHK[var]['문제']['문앞']} ({CHK[var]['문앞수']}곳) · 기둥 {CHK[var]['문제']['기둥']} · ㄱ자 모서리 0 (tools/모서리검사.py) · 바닥판 밖 {CHK[var]['문제']['판밖']}"]
    for i, t in enumerate(L):
        ax.text(0, 0.97 - i * 0.125, t, fontsize=fs, va='top', weight='bold' if i in (0, len(L) - 1) else 'normal',
                color='#006400' if i == len(L) - 1 else 'black')

LEG = '파란 굵은 선 = 바깥 유리 · 하늘색 = 안쪽 유리 · 검정 = 막힌 벽 · 빨간 점선 = 문 · 분홍 점선 네모 = 천장 TV(내려옴) · 노란 빗금 = 바텐더 자리 · 빨간 테두리 = v3에서 바뀐 곳'

# =============== 전체 2장 ===============
for var in ('가', '나'):
    fig = plt.figure(figsize=(40, 20))
    ax = fig.add_axes([0.005, 0.36, 0.99, 0.59]); setup(ax, (3.3, 76.7), (61.4, 79.2))
    D = draw_v3(ax, var, fs=7); labels(ax, var, 9)
    for t in D['천장TV'][:3]:
        ax.text(t['c'][0], 75.15, '천장 TV 65형(내려옴)', ha='center', fontsize=8.5, color='#c0004a', weight='bold', zorder=21,
                bbox=dict(fc='white', ec='#ff2a6d', alpha=0.9, boxstyle='round,pad=0.2'))
    redbox(ax, (3.9, 62.45, 9.15, 69.1), '④ 샴페인·티 바 14석\n카운터 2.8 m', ty=69.25, fs=10)
    redbox(ax, (70.85, 62.45, 76.2, 69.1 if var == '가' else 72.5),
           '⑤ 서재 바 14석\n(서쪽 거울)' if var == '가' else '⑤ 프라이빗 룸 2칸\n+전실+팬트리', ty=69.25 if var == '가' else 72.65, fs=10)
    redbox(ax, (32.9, 70.95, 47.1, 74.95), '②① 곡선 소파 묶음 3 + 천장 TV 3대 (48→45석)', ty=75.6, fs=11)
    for x0 in (32.4, 46.4): redbox(ax, (x0 - 0.1, 65.3, x0 + 1.3, 65.9), '③ 보조 출구', ty=66.0, fs=8)
    ax.plot([4, 6], [61.7, 61.7], color='black', lw=3); ax.text(5, 61.55, '2 m', ha='center', va='top', fontsize=9)
    title = '(가)안 — 서 샴페인·티 바 + 동 서재 바' if var == '가' else '(나)안 (회의 추천) — 서 샴페인·티 바 + 동 프라이빗 룸 2칸'
    ax.set_title(f'17층 전체 v3 {title}', fontsize=24, weight='bold')
    fig.text(0.5, 0.345, LEG, ha='center', fontsize=13)
    seat_table(fig.add_axes([0.01, 0.01, 0.36, 0.31]), D, var)
    change_list(fig.add_axes([0.38, 0.01, 0.61, 0.31]), var)
    fig.savefig(OUT + f'17F_v3_{var}_전체.png', dpi=90); plt.close(fig)

# =============== 확대: 서쪽 바 ===============
def zoom(var, xr, yr, fname, title, notes, size=(16, 18)):
    fig = plt.figure(figsize=size)
    ax = fig.add_axes([0.03, 0.12, 0.94, 0.82]); setup(ax, xr, yr)
    D = draw_v3(ax, var, fs=11)
    for x, y, t, c in notes:
        ax.text(x, y, t, ha='center', va='center', fontsize=13, weight='bold', zorder=22, color=c,
                bbox=dict(fc='white', ec=c, alpha=0.93, boxstyle='round,pad=0.3'))
    xs = xr[0] + 0.4; ax.plot([xs, xs + 1], [yr[0] + 0.3] * 2, color='black', lw=3); ax.text(xs + 0.5, yr[0] + 0.2, '1 m', ha='center', va='top', fontsize=12)
    ax.set_title(title, fontsize=20, weight='bold')
    fig.text(0.5, 0.06, LEG, ha='center', fontsize=11.5, wrap=True)
    c = CHK[var]['문제']
    fig.text(0.5, 0.025, f"검사({var}안 전체): 겹침 {c['겹침']} · 통로 {c['통로']} · 문 앞 {c['문앞']} · 기둥 {c['기둥']} · ㄱ자 모서리 0", ha='center', fontsize=13, color='#006400', weight='bold')
    fig.savefig(OUT + fname, dpi=90); plt.close(fig)

K = '#333'
zoom('나', (3.4, 10.2), (62.0, 73.2), '17F_v3_서쪽바_확대.png', '서쪽 샴페인·티 바 확대 — (가)·(나) 같음, 14석',
     [(6.0, 64.4, '창가 카운터(꿀색 오크)\n창가 의자 10', K), (6.7, 66.1, '카운터 의자 4', K), 
      (6.8, 67.95, '바텐더 0.95 m', '#7a5a00'), (7.3, 65.75, '금색 트롤리 →', '#8a6a00'), (7.3, 69.35, '팬트리 작업대', K), (9.3, 64.7, '입구\n1.4 m', '#c00'),
      (8.6, 67.9, '바텐더\n드나드는 틈\n0.95 m', K), (6.6, 70.9, '샴페인 바 팬트리\n작업대·선반·냉장고', K),
      (6.7, 72.6, '카운터 2.8 m 일자(꺾이는 ㄱ자 없음), 바 장애인석 없음', '#c00')])
zoom('가', (69.8, 76.6), (62.0, 73.2), '17F_v3_가_동쪽_확대.png', '(가) 동쪽 서재 바 확대 — 서쪽 바 거울, 14석, 자두색·월넛 책장',
     [(74.0, 64.4, '창가 카운터\n창가 의자 10', '#333'), (73.3, 66.1, '카운터 의자 4(코냑 가죽)', K), 
      (73.2, 67.95, '바텐더 0.95 m', '#7a5a00'), (72.7, 65.75, '← 시음 트롤리', '#8a6a00'), (72.7, 69.35, '팬트리 작업대', K), (70.6, 64.7, '입구\n1.4 m', '#c00'),
      (73.4, 70.9, '서재 바 팬트리\n작업대·선반·냉장고', K), (73.2, 72.6, '밤 17:00~23:00, 위스키·와인 시음, 불·연기 쇼 없음', '#c00')])
zoom('나', (69.8, 76.6), (62.0, 73.2), '17F_v3_나_동쪽_확대.png', '(나) 동쪽 프라이빗 룸 확대 — 룸 A 6인 식사 · 룸 B 4인 상담',
     [(74.1, 62.85, '룸 A 6인 식사 (Ø1.4 탁자)', K), (74.0, 66.25, '접이 방음 칸막이 — 열면 한 방', '#8a5a2b'),
      (73.6, 68.95, '룸 B 천장 TV 55형', '#c0004a'), (71.0, 62.3, '전실 대기 2', K), (70.4, 64.7, '복도 문\n1.4 m', '#c00'),
      (71.6, 66.9, '전실\n폭 1.3 m', K), (72.75, 65.35, '문 A', '#c00'), (72.75, 68.45, '문 B', '#c00'),
      (72.6, 70.4, '버틀러 팬트리:\n작업대(개수대·데우는 서랍)\n냉장고·선반·와인 셀러', K),
      (74.9, 66.6, '룸 B\n4인 상담', K), (73.2, 72.75, 'S = 스프링클러 · D = 감지기 (방마다 + 비상 스피커)', '#c00')])

# =============== 확대: 라운지 TV ===============
var = '나'
fig = plt.figure(figsize=(22, 24))
ax = fig.add_axes([0.02, 0.37, 0.96, 0.58]); setup(ax, (28.8, 51.2), (65.2, 78.6))
D = draw_v3(ax, var, fs=10)
for t in D['천장TV'][:3]:
    cx = t['c'][0]
    ax.annotate('', xy=(cx, 74.35), xytext=(cx, 71.5), arrowprops=dict(arrowstyle='<->', color='#c0004a', lw=2.2), zorder=22)
    ax.add_patch(Circle((cx, 71.5), 0.12, fc='#c0004a', ec='white', zorder=22))
    ax.text(cx + 0.15, 72.6, '2.85 m', fontsize=13, color='#c0004a', weight='bold', zorder=22, rotation=90, va='center')
    ax.text(cx, 75.15, '천장 TV 65형(내려옴)', ha='center', fontsize=12, color='#c0004a', weight='bold', zorder=22,
            bbox=dict(fc='white', ec='#ff2a6d', boxstyle='round,pad=0.2'))
    ax.text(cx, 70.55, '곡선 5인 소파', ha='center', fontsize=11, color='white', weight='bold', zorder=22)
    for s in (-1, 1): ax.text(cx + s * 1.3, 73.35, '회전\n1인', ha='center', va='center', fontsize=9, color='white', zorder=22)
ax.text(40, 76.0, '창가 통로 (TV는 이 통로 밖 = 머리에 안 걸림)', ha='center', fontsize=12, weight='bold', zorder=22,
        bbox=dict(fc='#fffbe6', ec='#b08000', boxstyle='round'))
ax.text(40, 69.65, 'VIP 라운지 45석', ha='center', fontsize=14, weight='bold', zorder=22, bbox=dict(fc='white', ec='#888', boxstyle='round'))
for x0 in (32.4, 46.4): redbox(ax, (x0 - 0.1, 65.3, x0 + 1.3, 65.9), '보조 출구 1.2 m', ty=66.0, fs=10)
ax.set_title('VIP 라운지 천장 TV 자리 — 위에서 본 모습 (TV 3대 x 35·40·45, y 74.35)', fontsize=21, weight='bold')
# 옆에서 본 그림(단면)
bx = fig.add_axes([0.06, 0.05, 0.88, 0.28]); bx.set_xlim(-0.6, 4.4); bx.set_ylim(-0.1, 3.3); bx.set_aspect('equal')
bx.add_patch(Rectangle((-0.6, -0.1), 5.0, 0.1, fc='#4A3526')); bx.add_patch(Rectangle((-0.6, 2.9), 5.0, 0.1, fc='#EFE8DA', ec='#888'))
bx.text(4.3, 2.95, '천장 2.9 m', ha='right', va='bottom', fontsize=12)
# 소파(y 71.05~72.0 → 단면 x 0~0.95), 눈 (x 0.45, h 1.1)
bx.add_patch(Rectangle((0.0, 0.0), 0.95, 0.42, fc='#2E5A47')); bx.add_patch(Rectangle((0.0, 0.42), 0.2, 0.45, fc='#2E5A47'))
ex, eh = 0.45, 1.1; tx, th = 0.45 + 2.85, 1.75
bx.add_patch(Circle((ex, eh), 0.08, fc='#c0004a'))
bx.text(ex, eh + 0.15, '앉은 눈 1.1 m', ha='center', fontsize=12)
# TV: 천장 칸 → 팔 → 화면(1.34~2.17, 5° 숙임)
bx.plot([tx, tx], [2.9, 2.17], color='#2B2A28', lw=4)
sx = 0.04
bx.add_patch(MP([(tx - sx, 1.34), (tx + sx, 1.34), (tx + sx + 0.07, 2.17), (tx - sx + 0.07, 2.17)], closed=True, fc='#0E0F10'))
bx.add_patch(Rectangle((tx - 0.8, 2.9), 1.6, 0.1, fc='none', ec='#ff2a6d', lw=2, ls='--'))
bx.text(tx + 0.25, 1.75, '65형 화면\n가운데 1.75 m\n(위 2.17 · 아래 1.34)\n아래로 5° 숙임', fontsize=12, va='center')
bx.text(tx, 3.1, '천장 칸 1.6 x 0.9 m (뒤집혀 + 0.7 m 내려옴)', ha='center', fontsize=12, color='#c0004a')
bx.plot([ex, tx], [eh, th], color='#c0004a', lw=2, ls='--'); bx.plot([ex, tx], [eh, eh], color='#888', lw=1, ls=':')
bx.annotate('', xy=(tx, 0.35), xytext=(ex, 0.35), arrowprops=dict(arrowstyle='<->', lw=2))
bx.text((ex + tx) / 2, 0.42, '보는 거리 2.85 m (65형 권장 2.5~3.3 m)', ha='center', fontsize=13, weight='bold')
bx.text(1.3, 1.22, '올려보는 각 약 13° (15° 아래)', fontsize=13, color='#c0004a', weight='bold')
bx.add_patch(Rectangle((tx + 0.35, 0), 0.75, 0.0001, fc='none'))
bx.axvspan(tx + 0.2, 4.4, color='#fffbe6', zorder=0); bx.text(3.95, 0.12, '창가 통로', fontsize=11, ha='center')
bx.set_xticks([]); bx.set_yticks([]); bx.set_title('옆에서 본 모습 (한 묶음, 남 → 북)', fontsize=17, weight='bold')
fig.savefig(OUT + '17F_v3_라운지TV_확대.png', dpi=85); plt.close(fig)
print('완료')
