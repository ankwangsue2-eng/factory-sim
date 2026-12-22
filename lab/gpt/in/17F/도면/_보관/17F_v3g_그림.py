# 17층 v3g 그림: 전체 1장(모든 칸 용도 + 바뀐 곳 목록) + 확대 3장(같은 자리 v3f 전 ↔ v3g 후: 서쪽 바 · 라운지 남쪽·장애인 화장실 · 동쪽 전실·룸)
# F8: 가구 글씨는 칸 안에 맞게 글자 크기를 줄임(벽 밖으로 안 나감), 바 상판 위 물건(POS·잔 탑) 글씨 표시. 유리 원칙 막힌 벽(돌) = 굵은 회갈색 선.
import json, copy, math
DIR0 = '/home/claude/review/17F_완성/도면/'
src = open(DIR0 + '17F_v3e_그림.py').read().split('def compare(')[0]
exec(src)
import matplotlib
matplotlib.rcParams['font.family'] = 'Noto Sans CJK KR'
E = json.load(open(DIR + '17F_v3f_나_안.json')); V = json.load(open(DIR + '17F_v3g_나_안.json'))
CHK = json.load(open(DIR + '17F_v3g_검사결과.json'))
MATC.update({'plant': '#4f7a3a', 'white': '#f7f7f7'})
STONE = '#6d6259'

# ---- 글씨 맞추기(F8) ----
FIT = []
_gp = geo_patch
def geo_patch(ax, o, lab, fs):
    _gp(ax, o, False, fs)
    if not lab or o['shape'] != 'rect': return
    k = o['kind']; x0, y0, x1, y1 = o['box']; w, h = x1 - x0, y1 - y0
    if k in ('table', 'side', 'stool', 'plant', 'tv', 'zone') or o['label'].startswith('창가 1인') or (w <= 0.3 and h <= 0.3): return
    fc = MATC.get(o['mat'], '#888')
    light = fc.lower() in ('#ede3d2', '#f4f1ea', '#ede8e0', '#9a9c9e', '#a0652f', '#6f8466', '#efe8da', '#f7f7f7')
    t = ax.text((x0 + x1) / 2, (y0 + y1) / 2, o['label'], ha='center', va='center', fontsize=fs, rotation=90 if h > w * 1.3 else 0,
                color='black' if light else 'white', zorder=9, clip_on=True)
    FIT.append((ax, t, (x0, y0, x1, y1)))
def fit_all(fig):
    if not FIT: return
    fig.canvas.draw(); r = fig.canvas.get_renderer()
    for ax, t, (x0, y0, x1, y1) in FIT:
        if t.figure is not fig: continue
        (X0, Y0), (X1, Y1) = ax.transData.transform([(x0, y0), (x1, y1)])
        bw, bh = abs(X1 - X0) * 0.96, abs(Y1 - Y0) * 0.96
        for _ in range(30):
            e = t.get_window_extent(r)
            if e.width <= bw and e.height <= bh: break
            if t.get_fontsize() < 3.2:
                if '(' in t.get_text(): t.set_text(t.get_text().split('(')[0]); t.set_fontsize(t.get_fontsize() * 1.6); continue
                t.set_visible(False); break
            t.set_fontsize(t.get_fontsize() * 0.88)
    FIT.clear()

def draw(ax, J, fs):
    J2 = copy.deepcopy(J)
    extra = [o for o in J2['objs'] if o['kind'] in ('zone',) and o['shape'] == 'circ']
    J2['objs'] = [o for o in J2['objs'] if o not in extra]
    draw_plan_d(ax, J2, fs=fs, fire=True)
    for o in extra:
        ax.add_patch(Circle(o['c'], o['r'], fc='none', ec='#1565c0', lw=1.6, ls='--', zorder=17))
    for o in J['objs']:
        if o['kind'] == 'planter':
            x0, y0, x1, y1 = o['box']; ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='#4f7a3a', ec='#20401a', lw=1, zorder=12.2))
    for w in J['walls']:   # 유리 원칙 막힌 벽(돌)
        if w.get('solid'):
            ax.plot([w['a'][0], w['b'][0]], [w['a'][1], w['b'][1]], color=STONE, lw=8, zorder=30, solid_capstyle='butt')
    for k, v in J['설비'].items():   # 상판 위 물건 글씨(F8)
        y0, y1 = v['y']
        for nm, a, b in v.get('top', []):
            t = ax.text((a + b) / 2, y0 + 0.17, nm.split('(')[0], ha='center', va='center', fontsize=fs * 0.6, color='#5a1f99', weight='bold', zorder=20, clip_on=True,
                        bbox=dict(fc='white', ec='#7a3db8', alpha=0.85, pad=0.2))
            FIT.append((ax, t, (a, y0 + 0.06, b, y0 + 0.28)))

ROOMS = [(6.4, 64.95, '샴페인·티 바 13석', 1.1), (6.9, 70.55, '바 팬트리(직원)', 0.85), (74.7, 62.95, '룸 A 6인 식사', 0.85),
         (74.35, 67.55, '룸 B 3인\n상담·피팅', 0.8), (71.7, 67.6, '전실\n1.5 m', 0.85), (72.4, 71.0, '버틀러\n팬트리(직원)', 0.8),
         (40.0, 70.4, 'VIP 라운지 45석', 1.4), (15.0, 64.95, '복도(남쪽 = 막힌 벽)', 1.0), (65.0, 64.95, '복도(남쪽 = 막힌 벽)', 1.0), (40.0, 64.2, '복도(창 보는 벤치 — 가운데 유리 39 m)', 1.0),
         (27.8, 77.0, '서쪽 EV 홀', 1.0), (52.2, 77.0, '동쪽 EV 홀', 1.0), (30.5, 66.15, '장애인 화장실(서)', 0.6), (49.5, 66.15, '장애인 화장실(동)', 0.6),
         (16.5, 68.5, '화장실·계단 A·EV(코어)', 0.85), (63.5, 68.5, '화장실·계단 B·EV(코어)', 0.85)]
def roomlabels(ax, fs, xr=None, yr=None):
    for x, y, t, f in ROOMS:
        if xr and not (xr[0] < x < xr[1] and yr[0] < y < yr[1]): continue
        rlabel(ax, x, y, t, fs * f)
def vmarks(ax, J, s=11, xr=None, yr=None):
    for c in J['바뀐곳']:
        x0, y0, x1, y1 = c['box']
        if xr and (x1 < xr[0] or x0 > xr[1] or y1 < yr[0] or y0 > yr[1]): continue
        ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='none', ec=RED, lw=2.4, zorder=21))
        ax.text(x0 + 0.05, y1 + 0.05, str(c['n']), ha='left', va='bottom', fontsize=s, color='white', weight='bold', zorder=26, clip_on=True,
                bbox=dict(boxstyle='round,pad=0.2', fc=RED, ec='white'))
LEG = ('빨간 점선 = 문 · 파란 굵은 선 = 바깥 유리 · 회갈색 굵은 선 = 막힌 벽(돌, 유리 원칙) · 하늘색 = 안쪽 유리 · 검정 = 벽 · 빨간 S = 스프링클러 · 노란 D = 감지기 · 초록 "비상" = 피난구 유도등 · '
       '주황 = 소화기 · 분홍 점선 = 천장 TV 해치 · 초록 막대 = 화면 아래 화분 띠(TV = 광수 재확인 대기) · 파란 점선 = 휠체어 자리·회전 원 · 빨간 테두리 + 번호 = v3g 바뀐 곳')

# =============== 전체 ===============
fig = plt.figure(figsize=(40, 18))
ax = fig.add_axes([0.005, 0.36, 0.99, 0.59]); setup(ax, (3.3, 76.7), (61.6, 79.2))
draw(ax, V, 7); roomlabels(ax, 10); vmarks(ax, V, 11)
ax.set_title('17층 전체 (나)안 v3g — 도안팀 v3f 재검토(77점) F1·F3~F8 고침 + 유리 원칙(남쪽 양 끝 막힌 벽) · 손님 67석 그대로 · 천장 TV = v3f 그대로(광수 재확인 대기)', fontsize=24, weight='bold')
fig.text(0.5, 0.345, LEG, ha='center', fontsize=13, wrap=True)
fig.text(0.02, 0.31, 'v3f → v3g 바뀐 곳 (번호 = 그림 빨간 번호)', fontsize=17, weight='bold')
CL = V['바뀐곳']; half = (len(CL) + 1) // 2
for i, c in enumerate(CL):
    col, row = divmod(i, half)
    fig.text(0.02 + col * 0.49, 0.28 - row * 0.03, f"{c['n']:>2}. {c['t']}", fontsize=14, color=PUR, weight='bold')
fig.text(0.02, 0.012, CHK['한줄'], fontsize=13, color='#006400', weight='bold')
fit_all(fig); fig.savefig(DIR + '17F_v3g_나_전체.png', dpi=80); plt.close(fig)

# =============== 확대(전 v3f ↔ 후 v3g) ===============
def zoom2(xr, yr, fname, title, size, notesF, notesE=(), vertical=False, dpi=72):
    fig = plt.figure(figsize=size)
    if vertical: axs = [fig.add_axes([0.02, 0.53, 0.96, 0.41]), fig.add_axes([0.02, 0.08, 0.96, 0.41])]
    else: axs = [fig.add_axes([0.01, 0.10, 0.48, 0.82]), fig.add_axes([0.51, 0.10, 0.48, 0.82])]
    for ax, J, nm in ((axs[0], E, '전 v3f (도안팀 지적)'), (axs[1], V, '후 v3g (고침)')):
        setup(ax, xr, yr); draw(ax, J, 11); roomlabels(ax, 13, xr, yr)
        if J is V:
            vmarks(ax, V, 13, xr, yr)
            for n in notesF: note(ax, *n)
        else:
            for n in notesE: note(ax, *n)
        ax.plot([xr[0] + 0.3, xr[0] + 1.3], [yr[0] + 0.25] * 2, color='black', lw=3); ax.text(xr[0] + 0.8, yr[0] + 0.15, '1 m', ha='center', va='top', fontsize=12)
        ax.set_title(nm, fontsize=22, weight='bold', color=RED if J is E else GRN)
    fig.suptitle(title, fontsize=24, weight='bold')
    fig.text(0.5, 0.035 if not vertical else 0.03, LEG, ha='center', fontsize=11, wrap=True)
    fig.text(0.5, 0.008, CHK['한줄'], ha='center', fontsize=10, color='#006400', weight='bold', wrap=True)
    fit_all(fig); fig.savefig(DIR + fname, dpi=dpi); plt.close(fig)

zoom2((3.4, 10.2), (61.8, 73.0), '17F_v3g_서쪽바_확대.png', '서쪽 샴페인·티 바 확대 — 같은 자리 전·후 (13석 · 배치 그대로)', (26, 21),
      [(6.6, 62.0, '유리 원칙: 남쪽 유리 → 막힌 벽(돌)\n창가 바 의자 6석은 벽 보고 앉음 — 부장 확인 필요', RED, 12),
       (7.7, 71.75, 'F6 트롤리 0.17 m 남쪽\n곡면 유리와 0.16 m', RED, 11)],
      [(6.6, 62.0, '남쪽 = 바깥 유리', RED, 12), (7.7, 71.75, '트롤리 ↔ 곡면 유리 5 cm', RED, 11)])

zoom2((27.0, 53.0), (61.8, 70.6), '17F_v3g_라운지남쪽_화장실_확대.png', '라운지 남쪽 · 장애인 화장실 · 보조 출구 · 복도 벤치 확대 — 같은 자리 전·후', (30, 24),
      [(30.5, 69.6, 'F3 세면대 → 북서 구석\n문 안 1.0×1.9 m 곧게', RED, 12), (49.5, 69.6, 'F3 동쪽 = 서쪽 좌우 대칭\n문 49.55~50.55', RED, 12),
       (40.0, 66.9, 'F1 보조 출구 2곳 = 1.2 m 양여닫이(복도로 열림) 되돌림', RED, 12), (40.0, 62.05, '유리 원칙: 벤치 4개 가운데 유리 앞으로(기둥 양옆)', RED, 12)],
      [(30.5, 69.6, '세면대가 문 정면 40% 막음', RED, 12), (49.5, 69.6, '세면대가 문 정면 50% 막음\n좌우 대칭 아님', RED, 12),
       (40.0, 66.9, '보조 출구 데이터 = 북쪽 포켓 미닫이(허공) — 스크립트 버그', RED, 12)], vertical=True)

zoom2((69.6, 76.6), (61.8, 73.0), '17F_v3g_동쪽전실룸_확대.png', '동쪽 전실(1.5 m) · 프라이빗 룸 · 버틀러 팬트리 확대 — 같은 자리 전·후 (룸 A 6 · 룸 B 3 그대로)', (26, 21),
      [(70.6, 62.0, 'F4 오픈 코트 니치 50×55(문 없음)\n유리 원칙: 룸 A 남쪽 = 막힌 벽', RED, 11), (74.6, 66.4, 'F6 의자 60° 고르게(사이 0.18 m)\n휠체어 때 1개 빼고 양옆 0.09 m 뒤로', RED, 11),
       (73.7, 72.4, 'F5 셀러 ↔ 냉장고 자리 바꿈\n서랍 뒤 0.91 m↑', RED, 11)],
      [(70.6, 62.0, '코트장 미닫이 순개구 23 cm', RED, 11), (74.6, 66.4, '의자 사이 9.7 cm · 보조장 0 cm', RED, 11), (73.7, 72.4, '셀러 서랍 뒤 11 cm', RED, 11)])
print('ok')
