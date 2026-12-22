# 17층 v3i 그림: 전체 1장 + 확대 4장(왼쪽 v3h, 오른쪽 v3i 같은 자리) + 폰용 /home/claude/review/17F_v3i/ (전체 자리 표시 1장 + 전후 4장)
# 그리는 틀 = _보관/17F_v3h_그림.py 앞부분 함수 그대로(진열 띠·글씨만 여기서 바꿈).
import json, copy, os
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
src = open(HERE + '_보관/17F_v3h_그림.py').read().split('\n# =============== 전체 ===============')[0]
for a, b in (("open(DIR + '17F_v3h_나_안.json')", "open(DIR + '_보관/17F_v3h_나_안.json')"), ("open(DIR + '17F_v3h_검사결과.json')", "open(DIR + '_보관/17F_v3h_검사결과.json')"),
             ("OUT2 = '/home/claude/review/17F_v3h/'", "OUT2 = '/home/claude/review/17F_v3i/'")):
    assert a in src, a
    src = src.replace(a, b)
exec(src)
E = json.load(open(HERE + '_보관/17F_v3h_나_안.json')); V = json.load(open(HERE + '17F_v3i_나_안.json')); CHK = json.load(open(HERE + '17F_v3i_검사결과.json'))
from matplotlib.patches import Wedge
_gp2 = geo_patch
def geo_patch(ax, o, lab, fs):      # H4: lab_xy가 있으면 가운데 글씨 대신 그 자리('장식장 0.78 m')만
    _gp2(ax, o, False if (o.get('lab_xy') or o['kind'] == 'filler') else lab, fs)
_draw_h = draw
def draw(ax, J, fs):
    J2 = copy.deepcopy(J); inner = [o for o in J2['objs'] if o['kind'] == 'wallcase' and o['box'][1] >= 62.6 - 1e-6]
    J2['objs'] = [o for o in J2['objs'] if o not in inner]
    _draw_h(ax, J2, fs)
    for o in inner:
        x0, y0, x1, y1 = o['box']
        ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='#F2D27A', ec='#B8860B', hatch='//', lw=1.2, alpha=0.9, zorder=31))
        ax.text((x0 + x1) / 2, y0 - 0.14, '조명 진열 띠(실내 얕은 0.15 m, 높이 1.35~2.4 m)', ha='center', va='top', fontsize=fs * 0.8, color='#8B6508', weight='bold', zorder=32, clip_on=True)
    for o in J['objs']:
        d = o.get('door')
        if o['room'] == '프라이빗 룸 팬트리' and isinstance(d, dict):
            open_a = d['a1'] if d['hinge'][1] < (o['box'][1] + o['box'][3]) / 2 else d['a0']   # 문짝이 처음 지나는 90° 자리
            ax.add_patch(Wedge(d['hinge'], d['r'], d['a0'], d['a1'], fc='#ff8a80', ec=RED, alpha=0.35, lw=1.5, zorder=15))
            hx, hy = d['hinge']; ax.plot([hx, hx + d['r']], [hy, hy], color=RED, lw=4, zorder=16)
            ax.plot([hx], [hy], 'o', color=RED, ms=8, zorder=17)
    # 같은 칸 이름이 두 번 겹치던 글씨 하나로
    for t in ax.texts:
        if t.get_text().replace('\n', '') in ('장애인·가족화장실',): t.set_visible(False)
ROOMS[:] = [(7.75, 69.88, t, 0.75) if t.startswith('바 팬트리') else (73.35, 70.15, '버틀러\n팬트리', 0.7) if t.startswith('버틀러') else (x, y, t, f) for x, y, t, f in ROOMS]
LEG = LEG.replace('노란 빗금 = 벽 속 조명 진열 띠', '노란 빗금 = 조명 진열 띠(등받이 위)').replace('v3h 바뀐 곳', 'v3i 바뀐 곳')

# ===== 전체 (층 전체) =====
fig = plt.figure(figsize=(40, 18)); ax = fig.add_axes([0.005, 0.36, 0.99, 0.59]); setup(ax, (3.3, 76.7), (61.6, 79.2))
draw(ax, V, 7); roomlabels(ax, 10); vmarks(ax, V, 11)
ax.set_title('17층 전체 (나)안 v3i — v3h(도안팀 88점 합격) + H1~H4·H6 고침 · 손님 67석(라운지 45 · 바 13 · 룸 A 6 · 룸 B 3) 그대로', fontsize=24, weight='bold')
fig.text(0.5, 0.345, LEG, ha='center', fontsize=13, wrap=True)
fig.text(0.02, 0.31, 'v3h → v3i 바뀐 곳 (번호 = 그림 빨간 번호)', fontsize=17, weight='bold')
for i, c in enumerate(V['바뀐곳']):
    col, row = divmod(i, 5); fig.text(0.02 + col * 0.49, 0.27 - row * 0.045, f"{c['n']:>2}. {c['t']}  ({c['rv']})", fontsize=14, color=PUR, weight='bold')
fig.text(0.02, 0.012, CHK['한줄'], fontsize=12, color='#006400', weight='bold', wrap=True)
fit_all(fig); fig.savefig(HERE + '17F_v3i_나_전체.png', dpi=80); plt.close(fig)

# ===== 전후 4곳 =====
def panel(ax, J, xr, yr, fs, mark):
    setup(ax, xr, yr); draw(ax, J, fs); roomlabels(ax, fs + 2, xr, yr)
    if mark: vmarks(ax, V, fs + 2, xr, yr)
    for t in ax.texts: t.set_clip_on(True)
    ax.plot([xr[0] + 0.2, xr[0] + 1.2], [yr[0] + 0.2] * 2, color='black', lw=3, zorder=50); ax.text(xr[0] + 0.7, yr[0] + 0.24, '1 m', ha='center', va='bottom', fontsize=12, zorder=50)
SPOT = [
    ('1_서쪽바', '① 서쪽 바 남쪽 (도안 H1·H6)', (3.5, 9.6), (61.9, 66.9), 0.76,
     ['진열 띠: 벽 속 0.25 m라 건물 밖으로 나감 → 방 안쪽 얕은 0.15 m', '진열 띠 높이 1.1 → 1.35 m부터 (앉은 사람 머리 위)', '탁자 높이 0.70 → 0.72 m, 다리는 가운데 기둥 하나', '소파 양 끝 빈틈(0.27·0.30 m) → 낮은 마감 판 · 13석 그대로']),
    ('2_라운지러그', '② 라운지 러그 · TV 장식장 (도안 H2·H4)', (37.2, 42.8), (70.45, 75.6), 0.76,
     ['러그 Ø3.8 → Ø3.2: 장식장이 러그 끝에 반쯤 걸치던 것 없앰', '(장식장과 0.05 m 떨어짐, 3곳 모두 같음)', '장식장 글씨가 분홍 TV 화면과 겹치던 것 고침', 'TV 자리·높이, 45석 그대로']),
    ('3_버틀러냉장고', '③ 버틀러 팬트리 냉장고 (도안 H3)', (70.7, 74.6), (68.8, 72.7), 0.80,
     ['빨간 부채꼴 = 냉장고 문이 열리는 자리, 굵은 빨간 선 = 다 열린 문', '전: 열린 문이 아래(남쪽, 직원이 일하는 쪽)를 가로막음', '후: 경첩을 위(북쪽)로 → 아래에서 바로 꺼냄', '냉장고 몸통 0.15 m 아래로 (곡면벽에 문이 안 닿게)']),
    ('4_보조출구벤치', '④ 라운지 보조 출구 맞은편 벤치 (도안 H6)', (32.7, 38.2), (62.2, 66.4), 0.76,
     ['보조 출구 2곳 앞을 0.4 m 막던 복도 벤치 → 가운데로 0.4 m', '(옆 벤치도 같이 0.4 m, 사이 0.5 m 그대로 · 동쪽 출구도 좌우 똑같이)', '출구 정면 2.05 m가 곧게 비워짐 · 벤치 11개 그대로'])]
def draw_spot(key, title, xr, yr, ratio, notes, path, dpi):
    ph = 6.72 * (yr[1] - yr[0]) / (xr[1] - xr[0]); H_ = ph + 4.1      # 그림 칸 높이에 맞춰 종이 높이(빈 곳 없앰)
    fig = plt.figure(figsize=(14, H_)); fig.suptitle(title, fontsize=26, weight='bold', y=1 - 0.2 / H_)
    for i, (J, nm, col) in enumerate(((E, '전 v3h', RED), (V, '후 v3i', GRN))):
        a = fig.add_axes([0.01 + i * 0.5, 2.6 / H_, 0.48, ph / H_])
        panel(a, J, xr, yr, 11, J is V); a.set_title(nm, fontsize=22, weight='bold', color=col)
    for i, t in enumerate(notes): fig.text(0.03, (2.0 - i * 0.55) / H_, t, fontsize=18, weight='bold', color='#222')
    fit_all(fig); fig.savefig(path, dpi=dpi); plt.close(fig)
for key, title, xr, yr, ratio, notes in SPOT:
    draw_spot(key, title, xr, yr, ratio, notes, OUT2 + f'전후_{key}.png', 85)
    draw_spot(key, title, xr, yr, ratio, notes, HERE + f'17F_v3i_{key[2:]}_전후.png', 85)
# 폰용 전체 자리 표시
fig = plt.figure(figsize=(16, 5.6)); ax = fig.add_axes([0.01, 0.12, 0.98, 0.76]); setup(ax, (3.3, 76.7), (61.0, 79.2)); draw(ax, V, 3); roomlabels(ax, 7)
for b, t, dy in (((3.5, 61.9, 9.6, 66.9), '① 바', 1), ((33.2, 70.4, 46.8, 74.8), '② 러그·장식장', 1), ((70.7, 68.8, 74.6, 72.7), '③ 냉장고', 1), ((32.6, 62.2, 47.4, 65.7), '④ 벤치', 0)):
    ax.add_patch(Rectangle((b[0], b[1]), b[2] - b[0], b[3] - b[1], fc='none', ec=RED, lw=3, zorder=40))
    ax.text((b[0] + b[2]) / 2, b[3] + 0.2 if dy else b[1] - 0.15, t, ha='center', va='bottom' if dy else 'top', fontsize=15, color='white', weight='bold', zorder=41, bbox=dict(fc=RED, ec='white'))
fig.suptitle('17층 v3i 전체 — 빨간 네모 4곳이 바뀜 (아래 = 남쪽)', fontsize=22, weight='bold')
fig.text(0.02, 0.04, '손님 67석(라운지 45 · 바 13 · 룸 A 6 · 룸 B 3) 그대로 · 검사 0건(v3h는 새 검사에 19건 걸림)', fontsize=15, weight='bold', color='#006400')
fit_all(fig); fig.savefig(OUT2 + '전후_0_전체자리.png', dpi=85); plt.close(fig)
print('ok')
print({k: MATC.get(k) for k in sorted({o['mat'] for o in V['objs'] if o['mat']})})
