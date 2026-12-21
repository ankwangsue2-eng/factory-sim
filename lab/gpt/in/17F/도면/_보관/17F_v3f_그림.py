# 17층 v3f 그림: 전체 1장(모든 칸 용도 글씨 + 바뀐 곳 목록) + 확대 3장(서쪽 바 · 라운지 TV · 동쪽 전실·룸, 같은 자리 v3e 전 ↔ v3f 후)
import json, copy, math
DIR0 = '/home/claude/review/17F_완성/도면/'
src = open(DIR0 + '17F_v3e_그림.py').read().split('def compare(')[0]
exec(src)
import matplotlib
matplotlib.rcParams['font.family'] = 'Noto Sans CJK KR'
E = json.load(open(DIR + '17F_v3e_나_안.json')); V = json.load(open(DIR + '17F_v3f_나_안.json'))
CHK = json.load(open(DIR + '17F_v3f_검사결과.json'))
MATC.update({'plant': '#4f7a3a', 'white': '#f7f7f7'})

def draw(ax, J, fs):
    J2 = copy.deepcopy(J)
    extra = [o for o in J2['objs'] if o['kind'] in ('zone',) and o['shape'] == 'circ']
    J2['objs'] = [o for o in J2['objs'] if o not in extra]
    draw_plan_d(ax, J2, fs=fs, fire=True)
    for o in extra:   # 화장실 휠체어 회전 원
        ax.add_patch(Circle(o['c'], o['r'], fc='none', ec='#1565c0', lw=1.6, ls='--', zorder=17))
    for o in J['objs']:
        if o['kind'] == 'planter':
            x0, y0, x1, y1 = o['box']; ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='#4f7a3a', ec='#20401a', lw=1, zorder=12.2))

ROOMS = [(6.4, 64.95, '샴페인·티 바 13석', 1.1), (6.9, 70.55, '바 팬트리(직원)', 0.85), (74.7, 62.95, '룸 A 6인 식사', 0.85),
         (74.35, 67.55, '룸 B 3인\n상담·피팅', 0.8), (71.7, 67.6, '전실\n1.5 m', 0.85), (72.4, 71.0, '버틀러\n팬트리(직원)', 0.8),
         (40.0, 70.4, 'VIP 라운지 45석', 1.4), (20.0, 64.95, '복도(창 보는 벤치)', 1.0), (60.0, 64.95, '복도(창 보는 벤치)', 1.0),
         (27.8, 77.0, '서쪽 EV 홀', 1.0), (52.2, 77.0, '동쪽 EV 홀', 1.0), (30.5, 67.95, '장애인 화장실(서)', 0.65), (49.5, 67.95, '장애인 화장실(동)', 0.65),
         (16.5, 68.5, '화장실·계단 A·EV(코어)', 0.85), (63.5, 68.5, '화장실·계단 B·EV(코어)', 0.85), (40.0, 69.5, '', 0)]
def roomlabels(ax, fs, xr=None, yr=None):
    for x, y, t, f in ROOMS:
        if not t: continue
        if xr and not (xr[0] < x < xr[1] and yr[0] < y < yr[1]): continue
        rlabel(ax, x, y, t, fs * f)
def vmarks(ax, J, s=11, xr=None, yr=None):
    for c in J['바뀐곳']:
        x0, y0, x1, y1 = c['box']
        if xr and (x1 < xr[0] or x0 > xr[1] or y1 < yr[0] or y0 > yr[1]): continue
        ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='none', ec=RED, lw=2.4, zorder=21))
        tag = c['t'].split()[0]
        ax.text(x0 + 0.05, y1 + 0.05, tag, ha='left', va='bottom', fontsize=s, color='white', weight='bold', zorder=26, clip_on=True,
                bbox=dict(boxstyle='round,pad=0.2', fc=RED, ec='white'))
LEG = ('빨간 점선 = 문 · 파란 굵은 선 = 바깥 유리 · 하늘색 = 안쪽 유리 · 검정 = 벽 · 빨간 S = 스프링클러 · 노란 D = 감지기 · 초록 "비상" = 피난구 유도등 · '
       '주황 "소화기" = 소화기(벽 속) · 분홍 점선 = 천장 TV 해치(분홍 막대 = 내려온 화면) · 초록 막대 = 화면 아래 낮은 화분 띠 · 파란 점선 = 휠체어 자리·회전 원 · 빨간 테두리 + V번호 = 도안팀 지적 고친 곳')

# =============== 전체 ===============
fig = plt.figure(figsize=(40, 17))
ax = fig.add_axes([0.005, 0.33, 0.99, 0.62]); setup(ax, (3.3, 76.7), (61.0, 79.2))
draw(ax, V, 7); roomlabels(ax, 10); vmarks(ax, V, 10)
ax.set_title('17층 전체 (나)안 v3f — 도안팀 v3e 재검토(74점) V1~V12 고침 · 손님 67석(라운지 45 · 바 13 · 룸 A 6 · 룸 B 3) 그대로', fontsize=26, weight='bold')
fig.text(0.5, 0.315, LEG, ha='center', fontsize=14, wrap=True)
fig.text(0.02, 0.28, 'v3e → v3f 바뀐 곳', fontsize=17, weight='bold')
CL = V['바뀐곳']; half = (len(CL) + 1) // 2
for i, c in enumerate(CL):
    col, row = divmod(i, half)
    fig.text(0.02 + col * 0.49, 0.25 - row * 0.032, f"{c['n']:>2}. {c['t']}", fontsize=14, color=PUR, weight='bold')
fig.text(0.02, 0.018, CHK['한줄'], fontsize=14, color='#006400', weight='bold')
fig.savefig(DIR + '17F_v3f_나_전체.png', dpi=80); plt.close(fig)

# =============== 확대(전 v3e ↔ 후 v3f) ===============
def zoom2(xr, yr, fname, title, size, notesF, notesE=(), vertical=False, dpi=72, extra=None):
    fig = plt.figure(figsize=size)
    if vertical: axs = [fig.add_axes([0.02, 0.53, 0.96, 0.41]), fig.add_axes([0.02, 0.08, 0.96, 0.41])]
    else: axs = [fig.add_axes([0.01, 0.10, 0.48, 0.82]), fig.add_axes([0.51, 0.10, 0.48, 0.82])]
    for ax, J, nm in ((axs[0], E, '전 v3e (도안팀 지적)'), (axs[1], V, '후 v3f (고침)')):
        setup(ax, xr, yr); draw(ax, J, 11); roomlabels(ax, 13, xr, yr)
        if J is V:
            vmarks(ax, V, 13, xr, yr)
            for n in notesF: note(ax, *n)
        else:
            for n in notesE: note(ax, *n)
        ax.plot([xr[0] + 0.3, xr[0] + 1.3], [yr[0] + 0.25] * 2, color='black', lw=3); ax.text(xr[0] + 0.8, yr[0] + 0.15, '1 m', ha='center', va='top', fontsize=12)
        ax.set_title(nm, fontsize=22, weight='bold', color=RED if J is E else GRN)
    fig.suptitle(title, fontsize=24, weight='bold')
    if extra: extra(fig)
    fig.text(0.5, 0.035 if not vertical else 0.03, LEG, ha='center', fontsize=11, wrap=True)
    fig.text(0.5, 0.008, CHK['한줄'], ha='center', fontsize=12, color='#006400', weight='bold')
    fig.savefig(DIR + fname, dpi=dpi); plt.close(fig)

zoom2((3.4, 10.2), (62.0, 73.0), '17F_v3f_서쪽바_확대.png', '서쪽 샴페인·티 바 확대 — 같은 자리 전·후 (13석 그대로)', (26, 21),
      [(6.7, 72.55, 'V2 카운터 상판: 샴페인 냉장 서랍 뺌(개수대 위였음)\n샴페인 = 백바 와인·샴페인 냉장 60 · 잔 탑 = 세척기 위', RED, 12),
       (7.6, 71.6, 'V9 트롤리 0.10 m 서쪽\n냉장고와 0.10 m', RED, 11), (9.6, 66.9, 'V9 소화기\n벽 속 매립', RED, 11)],
      [(6.7, 72.55, '개수대 2조 위에 샴페인 냉장 서랍 겹침', RED, 12), (7.6, 71.6, '트롤리 ↔ 냉장고 맞닿음', RED, 11)])

def tv_section(fig):
    sx = fig.add_axes([0.06, 0.07, 0.88, 0.20]); sx.set_xlim(-0.6, 4.6); sx.set_ylim(-0.1, 3.3); sx.set_aspect('equal')
    sx.add_patch(Rectangle((-0.6, -0.1), 5.2, 0.1, fc='#4A3526')); sx.add_patch(Rectangle((-0.6, 2.9), 5.2, 0.1, fc='#EFE8DA', ec='#888'))
    def X(y): return y - 71.05
    sx.add_patch(Rectangle((X(71.05), 0), 0.95, 0.42, fc='#2E5A47')); sx.add_patch(Rectangle((X(71.05), 0.42), 0.2, 0.45, fc='#2E5A47'))
    t = V['천장TV'][1]; lo, hi = t['screen_h']; ch = t['center_h']; sy = t['screen'][1]; tx = X(sy)
    ex, eh = X(71.5), 1.1
    sx.add_patch(Circle((ex, eh), 0.07, fc='#c0004a')); sx.text(ex, eh + 0.15, '앉은 눈 1.1 m', ha='center', fontsize=12)
    sx.add_patch(Rectangle((X(71.65), 2.75), 2.2, 0.15, fc='none', ec='#b07d00', lw=2, ls='--')); sx.text(X(72.75), 2.55, '우물천장 Ø2.2', ha='center', fontsize=11, color='#8a6000')
    h0, h1 = t['box'][1], t['box'][3]
    sx.add_patch(Rectangle((X(h0), 2.9), h1 - h0, 0.1, fc='none', ec='#ff2a6d', lw=2, ls='--')); sx.text(X((h0 + h1) / 2), 3.12, f'천장 해치 0.9 (y {h0:.2f}~{h1:.2f})', ha='center', fontsize=11, color='#c0004a')
    sx.plot([tx, tx], [2.9, hi], color='#2B2A28', lw=4); sx.add_patch(Rectangle((tx - 0.03, lo), 0.08, hi - lo, fc='#0E0F10'))
    g = [o for o in V['objs'] if o['kind'] == 'planter'][0]['box']
    sx.add_patch(Rectangle((X(g[1]), 0), g[3] - g[1], 0.45, fc='#4f7a3a', ec='#20401a')); sx.text(X((g[1] + g[3]) / 2), 0.55, '낮은 화분 띠 0.45 m', ha='center', fontsize=11, color='#20401a', weight='bold')
    sx.text(tx + 0.15, ch, f'65형 화면 (위 {hi:.2f} · 가운데 {ch:.2f} · 아래 {lo:.3f} m)\nv3e: 아래 1.245 m, 밑이 빈 바닥 → 부딪힘', fontsize=12, va='center')
    sx.plot([ex, tx], [eh, ch], color='#c0004a', lw=2, ls='--')
    sx.annotate('', xy=(tx, 0.25), xytext=(ex, 0.25), arrowprops=dict(arrowstyle='<->', lw=2)); sx.text((ex + tx) / 2, 0.3, f'보는 거리 {sy - 71.5:.2f} m', ha='center', fontsize=13, weight='bold')
    sx.text(0.6, 1.35, f"올려보는 각 {t['angle_deg']}° (소파 끝 자리 {CHK['값']['천장 TV 소파 자리(거리·올려보는 각·비스듬한 각) 가장 나쁜 값']['올려봄']}°, 15° 아래)", fontsize=13, color='#c0004a', weight='bold')
    sx.axvspan(X(74.86), 4.6, color='#fffbe6', zorder=0); sx.text(X(75.45), 0.12, '창가 통로 1.23 m', fontsize=11, ha='center')
    sx.set_xticks([]); sx.set_yticks([]); sx.set_title('옆에서 본 모습 (후 v3f, 가운데 묶음, 남 → 북)', fontsize=17, weight='bold')

# 라운지: 위(전·후) + 아래 옆 단면(후)
def lounge_with_section():
    fig = plt.figure(figsize=(26, 44))
    axs = [fig.add_axes([0.02, 0.655, 0.96, 0.30]), fig.add_axes([0.02, 0.33, 0.96, 0.30])]
    xr, yr = (26.0, 54.0), (63.4, 78.4)
    for ax, J, nm, nn in ((axs[0], E, '전 v3e (도안팀 지적)', [(40, 77.7, '천장 TV 화면 하단 1.245 m — 밑이 빈 바닥', RED, 13), (27.8, 72.2, '여닫이 문 ↔ 벤치 5 cm\nEV 앞 2.2 m 침범', RED, 12),
                                                         (52.2, 72.2, '여닫이 문 ↔ 벤치 5 cm\nEV 앞 2.2 m 침범', RED, 12), (40, 66.05, '보조 출구 정면 1인 소파', RED, 12)]),
                              (axs[1], V, '후 v3f (고침)', [(40, 77.7, 'V4 화면 하단 1.245 → 1.355 m + 화면 아래 낮은 화분 띠 · 경첩 0.3 m 북쪽', RED, 13),
                                                         (27.8, 72.2, 'V3 출구 = 포켓 미닫이\n(문 열림 0)\n북쪽 벤치 3 → 2인', RED, 12), (52.2, 72.2, 'V3 출구 = 포켓 미닫이\n(문 열림 0)\n북쪽 벤치 3 → 2인', RED, 12),
                                                         (40, 66.05, 'V7 대기 소파 묶음 세로로 돌림 · 보조 출구 앞 곧게 비움', RED, 12), (40, 64.0, 'V7b 복도 벤치 0.15 m 북쪽 → 유리 앞 발 0.50 m · 복도 2.05 m', RED, 12)])):
        setup(ax, xr, yr); draw(ax, J, 10); roomlabels(ax, 13, xr, yr)
        if J is V: vmarks(ax, V, 13, xr, yr)
        for n in nn: note(ax, *n)
        ax.set_title(nm, fontsize=22, weight='bold', color=RED if J is E else GRN)
    tv_section(fig)
    fig.suptitle('VIP 라운지 · 천장 TV · EV 홀 확대 — 같은 자리 전·후 (라운지 45석 그대로)', fontsize=26, weight='bold')
    fig.text(0.5, 0.035, LEG, ha='center', fontsize=12, wrap=True)
    fig.text(0.5, 0.01, CHK['한줄'], ha='center', fontsize=13, color='#006400', weight='bold')
    fig.savefig(DIR + '17F_v3f_라운지TV_확대.png', dpi=60); plt.close(fig)
lounge_with_section()

zoom2((69.6, 76.6), (61.9, 73.0), '17F_v3f_동쪽전실룸_확대.png', '동쪽 전실(1.5 m) · 프라이빗 룸 · 버틀러 팬트리 확대 — 같은 자리 전·후 (룸 A 6 · 룸 B 3 그대로)', (26, 21),
      [(70.3, 61.95, 'V1 벤치 등 = 방 벽 · 코트장 55×55 미닫이', RED, 12), (74.3, 62.15, 'V8 보조장 미닫이 · 휠체어 0.90×1.30', RED, 11),
       (74.9, 68.4, 'V5 탁자 무릎 0.35 m\n옷 레일 0.9 m(거울과 0.32 m)', RED, 11), (73.6, 72.4, 'V6 커피·티 머신 → 서랍형 셀러 위 · 쓰레기통 40×30', RED, 11)],
      [(70.3, 61.95, '벤치 20 cm 뜸 · 코트장 문 ↔ 다리', RED, 12), (74.3, 62.15, '보조장 문 ↔ 의자 2.8 cm', RED, 11),
       (74.9, 68.4, '무릎 15 cm · 레일 ↔ 거울 5 cm', RED, 11), (73.6, 72.4, '커피 머신 앞 7~29 cm', RED, 11)])
print('ok')
