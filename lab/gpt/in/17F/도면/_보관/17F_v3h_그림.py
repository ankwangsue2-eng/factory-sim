# 17층 v3h 그림: 전체 1장(모든 칸 용도 + 바뀐 곳 목록) + 확대 2장(같은 자리 v3g 전 ↔ v3h 후: 서쪽 바 남쪽 · 라운지 천장 TV 장식장)
#  + 폰용 전후 한 장 /home/claude/review/17F_v3h/전후.png (위 = 층 전체에 자리 표시, 아래 = 바·TV 전(왼쪽 v3g) ↔ 후(오른쪽 v3h))
# 그리는 틀 = v3g 그림(_보관/17F_v3g_그림.py) 앞부분 함수 그대로.
import json, copy, math, os
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
src = open(HERE + '_보관/17F_v3g_그림.py').read().split('# =============== 전체 ===============')[0]
src = src.replace("E = json.load(open(DIR + '17F_v3f_나_안.json')); V = json.load(open(DIR + '17F_v3g_나_안.json'))", "E = V = None")
src = src.replace("CHK = json.load(open(DIR + '17F_v3g_검사결과.json'))", "CHK = None")
exec(src)
DIR = HERE
E = json.load(open(DIR + '_보관/17F_v3g_나_안.json')); V = json.load(open(DIR + '17F_v3h_나_안.json'))
CHK = json.load(open(DIR + '17F_v3h_검사결과.json'))
MATC.update({'banquette': '#1F4D3A', 'table_bar': '#F4F1EA', 'console': '#5a3e2b', 'wallcase': '#F2D27A'})
OUT2 = '/home/claude/review/17F_v3h/'; os.makedirs(OUT2, exist_ok=True)

_draw_g = draw
def draw(ax, J, fs):
    J2 = copy.deepcopy(J); wc = [o for o in J2['objs'] if o['kind'] == 'wallcase']
    J2['objs'] = [o for o in J2['objs'] if o['kind'] != 'wallcase']
    _draw_g(ax, J2, fs)
    for o in wc:   # 진열 띠 = 벽 속(돌 벽 선 위에 빗금)
        x0, y0, x1, y1 = o['box']
        ax.add_patch(Rectangle((x0, y0 - 0.05), x1 - x0, y1 - y0 + 0.05, fc='#F2D27A', ec='#B8860B', hatch='//', lw=1.2, zorder=31))
        ax.text((x0 + x1) / 2, y0 - 0.12, '조명 진열 띠(벽 속, 높이 1.1~2.4 m)', ha='center', va='top', fontsize=fs * 0.8, color='#8B6508', weight='bold', zorder=32, clip_on=True)
    for o in J['objs']:
        if o['kind'] == 'table' and o.get('mat') == 'table_bar':
            ax.text(o['c'][0], o['c'][1], '탁자', ha='center', va='center', fontsize=fs * 0.6, zorder=9, clip_on=True)
        if o.get('banquette'):   # 자리 6칸 나눔 + 앉는 방향(북)
            x0, y0, x1, y1 = o['box']; p = (x1 - x0) / o['seat']
            for k in range(o['seat']):
                cx = x0 + p * (k + 0.5)
                if k: ax.plot([x0 + p * k] * 2, [y0 + 0.12, y1], color='#C8A96A', lw=0.8, zorder=8.5)
                ax.annotate('', xy=(cx, y1 + 0.12), xytext=(cx, y1 - 0.12), arrowprops=dict(arrowstyle='->', color='#ffd27a', lw=1.0), zorder=8.6)
        if o['kind'] == 'console':
            x0, y0, x1, y1 = o['box']
            ax.text((x0 + x1) / 2, y0 + 0.12, '장식장 0.78 m', ha='center', va='center', fontsize=fs * 0.75, color='white', weight='bold', zorder=13, clip_on=True)

ROOMS = [(6.6, 65.05, '샴페인·티 바 13석', 1.1), (6.9, 70.55, '바 팬트리(직원)', 0.85), (74.7, 62.95, '룸 A 6인 식사', 0.85),
         (74.35, 67.55, '룸 B 3인\n상담·피팅', 0.8), (71.7, 67.6, '전실\n1.5 m', 0.85), (72.4, 71.0, '버틀러\n팬트리(직원)', 0.8),
         (40.0, 70.4, 'VIP 라운지 45석', 1.4), (15.0, 64.95, '복도(남쪽 = 막힌 벽)', 1.0), (65.0, 64.95, '복도(남쪽 = 막힌 벽)', 1.0), (40.0, 64.2, '복도(창 보는 벤치 — 가운데 유리 39 m)', 1.0),
         (27.8, 77.0, '서쪽 EV 홀', 1.0), (52.2, 77.0, '동쪽 EV 홀', 1.0), (30.5, 66.15, '장애인 화장실(서)', 0.6), (49.5, 66.15, '장애인 화장실(동)', 0.6),
         (16.5, 68.5, '화장실·계단 A·EV(코어)', 0.85), (63.5, 68.5, '화장실·계단 B·EV(코어)', 0.85)]
LEG = ('빨간 점선 = 문 · 파란 굵은 선 = 바깥 유리 · 회갈색 굵은 선 = 막힌 벽(돌) · 하늘색 = 안쪽 유리 · 검정 = 벽 · 빨간 S = 스프링클러 · 노란 D = 감지기 · 초록 "비상" = 피난구 유도등 · '
       '주황 = 소화기 · 분홍 점선 = 천장 TV 해치(분홍 막대 = 화면) · 짙은 갈색 = TV 아래 허리 장식장 0.78 m · 노란 빗금 = 벽 속 조명 진열 띠 · 파란 점선 = 휠체어 회전 원 · 빨간 테두리 + 번호 = v3h 바뀐 곳')

# =============== 전체 ===============
fig = plt.figure(figsize=(40, 18))
ax = fig.add_axes([0.005, 0.36, 0.99, 0.59]); setup(ax, (3.3, 76.7), (61.6, 79.2))
draw(ax, V, 7); roomlabels(ax, 10); vmarks(ax, V, 11)
ax.set_title('17층 전체 (나)안 v3h — v3g + 광수 결정 2가지: ① 서쪽 바 남쪽 = 뱅킷 6석 + 둥근 탁자 3 · 진열 띠 소파 위 ② 천장 TV 아래 = 허리 장식장(안2) · 손님 67석 그대로', fontsize=24, weight='bold')
fig.text(0.5, 0.345, LEG, ha='center', fontsize=13, wrap=True)
fig.text(0.02, 0.31, 'v3g → v3h 바뀐 곳 (번호 = 그림 빨간 번호)', fontsize=17, weight='bold')
for i, c in enumerate(V['바뀐곳']):
    fig.text(0.02, 0.27 - i * 0.04, f"{c['n']:>2}. {c['t']}  ({c['rv']})", fontsize=16, color=PUR, weight='bold')
fig.text(0.02, 0.012, CHK['한줄'], fontsize=12, color='#006400', weight='bold', wrap=True)
fit_all(fig); fig.savefig(DIR + '17F_v3h_나_전체.png', dpi=80); plt.close(fig)

# =============== 확대(전 v3g ↔ 후 v3h) ===============
def panel(ax, J, xr, yr, fs, notes, mark):
    setup(ax, xr, yr); draw(ax, J, fs); roomlabels(ax, fs + 2, xr, yr)
    if mark: vmarks(ax, V, fs + 2, xr, yr)
    for n in notes: note(ax, *n)
    for t in ax.texts: t.set_clip_on(True)
    ax.plot([xr[0] + 0.3, xr[0] + 1.3], [yr[0] + 0.25] * 2, color='black', lw=3); ax.text(xr[0] + 0.8, yr[0] + 0.15, '1 m', ha='center', va='top', fontsize=12)
def zoom2(xr, yr, fname, title, size, notesH, notesG, dpi=72):
    fig = plt.figure(figsize=size)
    axs = [fig.add_axes([0.01, 0.10, 0.48, 0.80]), fig.add_axes([0.51, 0.10, 0.48, 0.80])]
    for ax, J, nm, nt in ((axs[0], E, '전 v3g', notesG), (axs[1], V, '후 v3h', notesH)):
        panel(ax, J, xr, yr, 11, nt, J is V); ax.set_title(nm, fontsize=22, weight='bold', color=RED if J is E else GRN)
    fig.suptitle(title, fontsize=24, weight='bold')
    fig.text(0.5, 0.035, LEG, ha='center', fontsize=11, wrap=True)
    fig.text(0.5, 0.008, CHK['한줄'], ha='center', fontsize=9, color='#006400', weight='bold', wrap=True)
    fit_all(fig); fig.savefig(DIR + fname, dpi=dpi); plt.close(fig)
BARN_H = [(6.55, 64.45, '뱅킷 6석(벽 등지고 바·서쪽 유리 봄)\n+ 둥근 탁자 Ø0.55 × 3 · 손님 길 2.34 m', RED, 12), (3.9, 63.6, '서쪽 선반\n남쪽 끝 0.7 m 짧게', RED, 11)]
BARN_G = [(6.55, 64.45, '창가 선반 + 바 의자 6석\n(앞 0.5 m가 막힌 벽)', RED, 12)]
zoom2((3.4, 10.2), (61.8, 73.0), '17F_v3h_서쪽바_확대.png', '서쪽 샴페인·티 바 확대 — 같은 자리 전·후 (13석 그대로 · 남쪽 6석만 뱅킷+탁자로)', (26, 21), BARN_H, BARN_G)
TV_H = [(40.0, 76.55, '화분 띠 → 허리 장식장 1.80×0.65×0.78 m(3곳)\nTV 자리·높이 그대로 · 회전 의자 0.15 m 남쪽 · 러그 Ø3.8', RED, 12)]
TV_G = [(40.0, 76.55, '화면 아래 = 화분 띠 0.45 m(정강이 높이)', RED, 12)]
zoom2((31.6, 48.4), (69.6, 77.2), '17F_v3h_라운지TV_확대.png', '라운지 천장 TV 3곳 확대 — 같은 자리 전·후 (안2 허리 장식장, 45석 그대로)', (30, 10), TV_H, TV_G)

# =============== 폰용 전후 한 장 ===============
fig = plt.figure(figsize=(14, 22))
ax = fig.add_axes([0.02, 0.80, 0.96, 0.15]); setup(ax, (3.3, 76.7), (61.6, 79.2)); draw(ax, V, 3); roomlabels(ax, 6)
for b, t in (((3.4, 61.8, 10.2, 67.6), '① 서쪽 바 남쪽'), ((33.6, 72.0, 46.4, 75.4), '② 천장 TV 3곳')):
    ax.add_patch(Rectangle((b[0], b[1]), b[2] - b[0], b[3] - b[1], fc='none', ec=RED, lw=3.5, zorder=40))
    ax.text(b[0] + (b[2] - b[0]) / 2, b[3] + 0.3, t, ha='center', va='bottom', fontsize=14, color='white', weight='bold', zorder=41, bbox=dict(fc=RED, ec='white'))
ax.set_title('17층 전체 — 빨간 네모 2곳이 바뀜 (아래 = 남쪽)', fontsize=18, weight='bold')
fig.suptitle('17층 v3h — 바뀐 곳 전·후 (왼쪽 = 전 v3g, 오른쪽 = 후 v3h)', fontsize=24, weight='bold', y=0.985)
for i, (J, nm, col) in enumerate(((E, '전 v3g', RED), (V, '후 v3h', GRN))):
    a1 = fig.add_axes([0.01 + i * 0.5, 0.49, 0.48, 0.28]); panel(a1, J, (3.4, 10.2), (61.8, 67.8), 9, [], J is V)
    a1.set_title(f'① 서쪽 바 남쪽 — {nm}', fontsize=17, weight='bold', color=col)
    a2 = fig.add_axes([0.01 + i * 0.5, 0.215, 0.48, 0.24]); panel(a2, J, (37.2, 42.8), (71.2, 75.6), 9, [], J is V)
    a2.set_title(f'② 천장 TV(가운데 묶음) — {nm}', fontsize=17, weight='bold', color=col)
TXT = ['① 서쪽 바 남쪽: 창가 선반 + 바 의자 6석(벽 보고 앉음) → 벽 붙은 긴 소파(뱅킷) 6석 + 둥근 탁자 3개',
       '    손님이 벽을 등지고 바·서쪽 유리 쪽을 봄 · 조명 진열 띠는 소파 위 벽 속 1.1~2.4 m · 서쪽 선반 남쪽 끝만 0.7 m 짧게 · 바 13석 그대로',
       '② 천장 TV 3곳: 화면 아래 화분 띠(0.45 m) → 허리 높이 장식장 1.80×0.65×0.78 m · 회전 의자 0.15 m 남쪽 · 러그 Ø3.8',
       '    TV 자리·높이(하단 1.355 m)는 그대로 — 소파에서 올려보는 각 14.7° 이하(15° 기준 안)',
       '다른 곳은 v3g 그대로 · 손님 67석(라운지 45 · 바 13 · 룸 A 6 · 룸 B 3)']
for i, t in enumerate(TXT): fig.text(0.03, 0.18 - i * 0.03, t, fontsize=14, weight='bold', color='#222' if t.startswith(' ') else PUR)
fig.text(0.03, 0.02, '검사 0건 통과(새 검사: 뱅킷 6 + 탁자 3 · 진열 띠 높이 · TV 장식장 크기·자리 · 바 13석 · 67석)', fontsize=14, color='#006400', weight='bold')
fit_all(fig); fig.savefig(OUT2 + '전후.png', dpi=80); plt.close(fig)
print('ok')
