# 17층 (나)안 설비 검사 그림: 서쪽·동쪽 확대(왼쪽 v3 지금 = 빨강 문제 / 오른쪽 v3b 고친 안 = 초록), 층 전체 문제 자리, v3b 전체
import json, math
exec(open('/home/claude/review/17F_완성/도면/17F_v3_그림.py').read().split('# =============== 전체 2장 ===============')[0])
from matplotlib.patches import Wedge, FancyArrowPatch
DIR = OUT
RES = json.load(open(DIR + '17F_v3b_설비검사결과.json'))
RED, GRN = '#e00000', '#0a8a2a'

def drawJ(ax, path, fs=7):
    global D
    D = json.load(open(path)); globals()['D'] = D
    globals()['new_rooms'] = lambda: make_rooms('나')
    draw_new(ax, fs=fs)
    for t in D['천장TV']:
        x0, y0, x1, y1 = t['box']
        ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='none', ec='#ff2a6d', lw=2.0, ls=(0, (3, 2)), zorder=12))
    for f in D['소방']:
        for k, c, s in (('sp', '#d40000', 'S'), ('det', '#ffb000', 'D')):
            x, y = f[k]; ax.add_patch(Circle((x, y), 0.15, fc=c, ec='white', lw=1, zorder=13))
    return D

def pbox(ax, b, c, lw=3, hatch=None, alpha=0.25):
    x0, y0, x1, y1 = b
    ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc=c if hatch is None else 'none', alpha=alpha if hatch is None else 1, ec='none', hatch=hatch, zorder=16))
    ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='none', ec=c, lw=lw, zorder=17))
def num(ax, x, y, n, c=RED, s=15):
    ax.text(x, y, str(n), ha='center', va='center', fontsize=s, color='white', weight='bold', zorder=25,
            bbox=dict(boxstyle='circle,pad=0.3', fc=c, ec='white', lw=1.5))
def note(ax, x, y, t, c=RED, s=11, ha='center'):
    ax.text(x, y, t, ha=ha, va='center', fontsize=s, color=c, weight='bold', zorder=24,
            bbox=dict(fc='white', ec=c, alpha=0.95, boxstyle='round,pad=0.25'))
def arc(ax, cx, cy, r, a0, a1, c=GRN):
    ax.add_patch(Wedge((cx, cy), r, a0, a1, fc=c, alpha=0.18, ec=c, lw=1.5, ls='--', zorder=15))
def sub_items(ax, D, s=8.5):
    for k, v in D['설비'].items():
        x = v['host'][0]; y0, y1 = v['y']
        for nm, w, kind in v['items']:
            ax.add_patch(Rectangle((x, y0), w, y1 - y0, fc='#dfe6ea', ec='#2a4a5a', lw=1.2, zorder=18))
            if nm != '끝 빈칸':
                ax.text(x + w / 2, (y0 + y1) / 2, nm, ha='center', va='center', fontsize=s * (0.85 if w < 0.5 else 1), rotation=90 if w < 0.7 else 0,
                        zorder=19, color='#102030', weight='bold', clip_on=True)
            x += w
        for nm, a, b in v.get('top', []):
            ax.add_patch(Rectangle((a, y0 + 0.08), b - a, 0.28, fc='none', ec='#7a3db8', lw=1.5, ls='--', zorder=19.5))
def route_line(ax, pts, c, lw=4, label=None):
    xs, ys = zip(*pts)
    ax.plot(xs, ys, color=c, lw=lw, ls=(0, (4, 2)), zorder=22, solid_capstyle='round')
    ax.annotate('', xy=pts[-1], xytext=pts[-2], arrowprops=dict(arrowstyle='-|>', color=c, lw=lw, mutation_scale=28), zorder=22)

V3, V3B = DIR + '17F_v3_나_안.json', DIR + '17F_v3b_나_안.json'

# ===================== 서쪽 =====================
def west(ax, which):
    xr, yr = (3.5, 10.0), (62.2, 73.0); setup(ax, xr, yr)
    D = drawJ(ax, V3 if which == 'v3' else V3B, fs=9)
    rlabel(ax, 6.2, 64.6, '샴페인·티 바', 11); rlabel(ax, 6.7, 70.7, '샴페인 바\n팬트리', 10); rlabel(ax, 9.65, 69.5, '남자\n화장실', 9)
    rlabel(ax, 9.6, 63.6, '복도', 10)
    if which == 'v3':
        pbox(ax, (5.30, 66.85, 8.10, 68.98), RED, lw=3, hatch='//'); num(ax, 4.85, 67.9, 1)
        note(ax, 6.3, 72.55, '① 바 앞뒤 2.13 m \n카운터 0.6·백바 0.58 → 세척기·제빙기·냉장 안 들어감', s=10)
        pbox(ax, (7.92, 65.6, 9.0, 66.6), RED, lw=3, alpha=0.3); num(ax, 9.55, 66.1, 2)
        note(ax, 8.45, 65.15, '② 트롤리가 길 막음\n남는 틈 0.53 m', s=10)
        pbox(ax, (7.9, 71.7, 8.5, 72.2), RED, lw=3, alpha=0.3); num(ax, 7.6, 72.3, 3)
        note(ax, 7.0, 71.2, '③ 선반 북쪽 끝\n앞 0.23 m', s=10)
        route_line(ax, [(9.8, 64.7), (8.55, 64.7), (8.55, 69.4)], '#1f5fbf', lw=3)
        ax.set_title('지금 v3 — 빨강 = 문제', fontsize=19, weight='bold', color=RED)
    else:
        sub_items(ax, D, s=8.5)
        arc(ax, 8.2, 70.95, 0.7, 90, 180)                      # 팬트리 냉장고 문
        pbox(ax, (5.70, 67.38, 6.30, 67.98), GRN, lw=1.5, alpha=0.15)   # 세척기 문
        pbox(ax, (6.80, 67.71, 8.05, 68.33), GRN, lw=1.5, alpha=0.15)   # 2문 냉장 문
        pbox(ax, (5.30, 66.58, 8.10, 68.98), GRN, lw=3, hatch=None, alpha=0.0); num(ax, 4.85, 67.9, 1, GRN)
        pbox(ax, (8.1, 65.4, 9.0, 66.58), GRN, lw=3, alpha=0.18); num(ax, 9.55, 66.1, 2, GRN)
        pbox(ax, (8.45, 69.95, 8.95, 70.85), GRN, lw=3, alpha=0.0); num(ax, 9.55, 70.4, 3, GRN)
        route_line(ax, [(9.8, 64.7), (8.55, 64.7), (8.55, 69.4)], '#1f5fbf', lw=3)
        note(ax, 6.8, 64.9, '① 카운터·의자 0.27 m 남쪽으로 → 카운터 0.8, 백바 0.65\n바텐더 통로 0.95 그대로', c=GRN, s=10)
        note(ax, 7.1, 72.45, '② 트롤리는 팬트리 안 / ③ 바닥 선반 → 벽 선반', c=GRN, s=10)
        ax.set_title('고친 v3b — 초록 = 고친 곳 (칸 크기 그대로)', fontsize=19, weight='bold', color=GRN)
    ax.plot([3.7, 4.7], [62.45, 62.45], color='black', lw=3); ax.text(4.2, 62.35, '1 m', ha='center', va='top', fontsize=11)

fig = plt.figure(figsize=(22, 21))
west(fig.add_axes([0.01, 0.24, 0.48, 0.71]), 'v3'); west(fig.add_axes([0.51, 0.24, 0.48, 0.71]), 'v3b')
fig.suptitle('17층 (나)안 서쪽 샴페인·티 바 — 설비 들어가는지 · 문 막힘 검사', fontsize=24, weight='bold', y=0.985)
T = ['카운터 아래(바텐더 쪽, 왼→오): 분리수거 빼는 통 40 · 잔 세척기 60 · 얼음통 60 · 개수대 2조 90 · 손 씻는 곳 30 = 2.80 m (꼭 맞음)',
     '백바 아래(왼→오): 제빙기 45 · 와인·샴페인 냉장 60 · 2문 냉장 125 = 2.30 / 2.35 m   |   백바 위(보라 점선): 디저트 쇼케이스 60 · 티 온수기 · 그라인더 · 에스프레소 2그룹',
     '문 엇갈림: 잔 세척기 문(왼쪽 끝)과 냉장 문(오른쪽)이 마주 보지 않게 놓음 — 바텐더 통로 0.95 m에서 냉장 문 열면 0.33 m 남음(한 사람 비켜 섬, 보통 바 수준)',
     '팬트리: 작업대 155(아래 잔 랙·분리수거) · 직립 냉장 1문 70x80(초록 부채꼴 = 문 열림) · 트롤리 자리 90x50 · 벽 선반(바닥 안 차지) · 문 0.9 미닫이',
     '파란 점선 화살표 = 재료 길: 비상 승강장 A → 복도 → 바 입구 1.4 m → 바텐더 틈 0.9 m → 팬트리 (v3는 ②에서 막힘, v3b 통과)']
for i, t in enumerate(T): fig.text(0.02, 0.205 - i * 0.04, t, fontsize=13.5, weight='bold' if i < 2 else 'normal')
fig.savefig(DIR + '17F_v3_나_설비검사_서쪽.png', dpi=80); plt.close(fig)

# ===================== 동쪽 =====================
def east(ax, which):
    xr, yr = (69.9, 76.4), (62.2, 73.0); setup(ax, xr, yr)
    D = drawJ(ax, V3 if which == 'v3' else V3B, fs=9)
    rlabel(ax, 74.4, 62.95, '룸 A 6인 식사', 10); rlabel(ax, 74.7, 66.35, '룸 B 4인', 10); rlabel(ax, 71.6, 66.9, '전실\n1.3 m', 10)
    rlabel(ax, 72.4, 72.35, '버틀러 팬트리', 10); rlabel(ax, 70.4, 69.5, '남자\n화장실', 9); rlabel(ax, 70.35, 63.4, '복도', 10)
    route_line(ax, [(70.0, 64.8), (71.45, 64.8), (71.45, 69.6)], '#1f5fbf', lw=3)
    if which == 'v3':
        pbox(ax, (71.05, 71.1, 72.45, 72.2), RED, lw=3, alpha=0.3); num(ax, 72.75, 71.85, 1)
        note(ax, 73.9, 71.25, '① 선반이 갇힘: 냉장고↔셀러 0.05 m\n셀러↔유리 0.24 m, 선반 끝 앞 0.24 m', s=10)
        pbox(ax, (72.0, 69.05, 73.55, 69.65), RED, lw=3, hatch='//'); num(ax, 73.85, 69.35, 2)
        note(ax, 74.2, 70.4, '② 작업대 1.55 m에 "개수대·데우는 서랍"\n글만 — 실제 크기 손 씻는 곳 40 + 개수대 50\n+ 데우는 서랍 76 = 1.66 m 안 들어감,\n동쪽 끝은 사선 유리라 서는 깊이 0.58 m', s=9.5)
        ax.set_title('지금 v3 — 빨강 = 문제', fontsize=19, weight='bold', color=RED)
    else:
        sub_items(ax, D, s=8.5)
        arc(ax, 71.0, 70.15, 0.7, 270, 360); arc(ax, 71.6, 71.05, 0.6, 0, 90)
        pbox(ax, (72.37, 69.65, 73.11, 70.20), GRN, lw=1.5, alpha=0.15)
        pbox(ax, (71.95, 69.05, 73.82, 69.65), GRN, lw=3, alpha=0.0); num(ax, 74.15, 69.3, 2, GRN)
        pbox(ax, (71.0, 70.15, 71.7, 71.65), GRN, lw=3, alpha=0.0); num(ax, 70.45, 70.9, 1, GRN)
        note(ax, 74.0, 71.5, '① 선반 빼고 냉장(문 남쪽)·셀러(문 동쪽)\n화장실 벽 따라 한 줄 — 식기·린넨은 벽장\n② 상판 1.87 m: 손 씻는 곳·담는 자리(아래\n데우는 서랍)·개수대 — 문은 미닫이', c=GRN, s=9.5)
        ax.set_title('고친 v3b — 초록 = 고친 곳 (칸 크기 그대로)', fontsize=19, weight='bold', color=GRN)
    note(ax, 70.85, 65.95, '음식 길\n(파란 화살표)', c='#1f5fbf', s=9)
    ax.plot([70.1, 71.1], [62.45, 62.45], color='black', lw=3); ax.text(70.6, 62.35, '1 m', ha='center', va='top', fontsize=11)

fig = plt.figure(figsize=(22, 21))
east(fig.add_axes([0.01, 0.24, 0.48, 0.71]), 'v3'); east(fig.add_axes([0.51, 0.24, 0.48, 0.71]), 'v3b')
fig.suptitle('17층 (나)안 동쪽 프라이빗 룸 + 버틀러 팬트리 — 설비 들어가는지 · 문 막힘 검사', fontsize=24, weight='bold', y=0.985)
T = ['음식: 16층 주방 1에서 만들어 뚜껑 닫힌 보온 운반함(55x75)에 담아 → 16층 복도 → 비상용 EV B → 17층 비상 승강장 → 복도 1.65 m → 전실 1.3 m → 팬트리',
     '17층 팬트리는 데우기·담기·와인만(불 안 씀). 운반함은 데우는 서랍·냉장고에 옮겨 담고 바로 내려보냄 — 팬트리에 카트 세워 두지 않음(자리 없음)',
     '팬트리: 상판 1.87 m(손 씻는 곳 40 · 담는 자리 76 + 아래 데우는 서랍 2단 · 개수대 1조 50 + 아래 온수기) · 직립 냉장 1문 70x80 · 와인 셀러 60x60(위 커피·티) · 위 벽장(식기·린넨)',
     '문: 복도→전실 1.4 · 룸 A·B 1.0(미닫이) · 팬트리 0.9(v3b 미닫이) — 모두 카트 55 cm·쟁반 통과. 초록 부채꼴 = 냉장·셀러 문 열림, 초록 칸 = 서랍 빼는 자리',
     '쓴 그릇은 같은 운반함으로 16층 주방 1 세척기로 내려감(17층 동쪽엔 식기세척기 없음)']
for i, t in enumerate(T): fig.text(0.02, 0.205 - i * 0.04, t, fontsize=13.5, weight='bold' if i < 2 else 'normal')
fig.savefig(DIR + '17F_v3_나_설비검사_동쪽.png', dpi=80); plt.close(fig)

# ===================== 전체 (문제 자리) =====================
def whole(path, fname, title, mode):
    fig = plt.figure(figsize=(40, 20))
    ax = fig.add_axes([0.005, 0.33, 0.99, 0.62]); setup(ax, (3.3, 76.7), (61.4, 79.2))
    D = drawJ(ax, path, fs=7)
    rlabel(ax, 6.2, 64.6, '샴페인·티 바', 9); rlabel(ax, 6.7, 70.6, '샴페인 바\n팬트리', 8)
    rlabel(ax, 74.4, 63.0, '룸 A 6인', 8); rlabel(ax, 74.6, 66.35, '룸 B 4인', 8); rlabel(ax, 71.6, 67.6, '전실', 8)
    rlabel(ax, 72.5, 71.9, '버틀러\n팬트리', 8); rlabel(ax, 40.0, 70.2, 'VIP 라운지 (45석)', 12)
    rlabel(ax, 20.0, 64.85, '복도 — 창 보는 벤치', 9); rlabel(ax, 60.0, 64.85, '복도 — 창 보는 벤치', 9)
    for x, t in ((27.8, '서쪽 EV 홀(손님)'), (52.2, '동쪽 EV 홀(손님)')): ax.text(x, 77.0, t, ha='center', fontsize=9, weight='bold', zorder=19)
    route_line(ax, [(62.8, 66.8), (62.8, 64.8), (71.45, 64.8), (71.45, 69.6)], '#1f5fbf', lw=4)
    route_line(ax, [(17.2, 66.8), (17.2, 64.7), (8.55, 64.7), (8.55, 69.4)], '#1f5fbf', lw=4)
    route_line(ax, [(8.0, 65.0), (40.0, 64.9), (40.0, 66.4)], '#b08000', lw=3)
    note(ax, 62.8, 67.6, '비상용 EV B = 직원·음식 EV\n(화물 EV는 16층까지만)', c='#1f5fbf', s=10)
    note(ax, 17.2, 67.6, '비상용 EV A = 바 재료', c='#1f5fbf', s=10)
    note(ax, 24.0, 65.25, '트롤리·음료 길 → 라운지 (약 30 m)', c='#8a6a00', s=9)
    if mode == 'v3':
        for b, n, tx, ty, t in (((5.3, 66.85, 8.1, 68.98), 1, 5.0, 71.9, '① 바 깊이 모자람'),
                                ((7.92, 65.6, 9.0, 66.6), 2, 10.6, 66.2, '② 트롤리가 길 막음'),
                                ((7.9, 71.7, 8.5, 72.2), 3, 9.0, 73.6, '③ 선반 못 꺼냄'),
                                ((71.05, 71.1, 72.45, 72.2), 4, 70.2, 73.9, '④ 선반 갇힘'),
                                ((72.0, 69.05, 73.55, 69.65), 5, 75.3, 70.6, '⑤ 작업대에 설비 안 들어감'),
                                ((38.4, 69.15, 41.6, 69.8), 6, 40.0, 68.6, '⑥ 서비스장·AV 장비장 자리 없음')):
            pbox(ax, b, RED, lw=3, alpha=0.3); note(ax, tx, ty, t, s=11)
        note(ax, 56.0, 63.05, '⑦ 16층 주방 1 → 비상 EV B: 16층 손님 복도 약 13 m 지남 (광수 확인 1)', s=11)
        fig.text(0.5, 0.30, '빨강 = 문제 · 파란 화살표 = 음식·재료 길(끊김 없음) · 노란 화살표 = 트롤리·음료 길', ha='center', fontsize=15, weight='bold')
    else:
        for b, tx, ty, t in (((5.3, 66.58, 8.1, 68.98), 5.0, 72.0, '① 카운터 0.8·백바 0.65'),
                             ((8.1, 65.4, 9.0, 66.58), 10.7, 66.2, '② 길 비움'),
                             ((8.45, 69.95, 8.95, 70.85), 9.3, 73.6, '③ 트롤리 자리·벽 선반'),
                             ((71.0, 70.15, 71.7, 71.65), 70.2, 73.9, '④ 냉장·셀러 한 줄'),
                             ((71.95, 69.05, 73.82, 69.65), 75.3, 70.6, '⑤ 상판 1.87 m'),
                             ((38.6, 69.2, 40.6, 69.75), 40.0, 68.6, '⑥ 서비스장 120 + AV 장비장 60')):
            pbox(ax, b, GRN, lw=3, alpha=0.25); note(ax, tx, ty, t, c=GRN, s=11)
        fig.text(0.5, 0.30, '초록 = v3에서 고친 곳(칸 크기 그대로, 자리 71석 그대로) · 파란 화살표 = 음식·재료 길 · 노란 = 트롤리·음료 길', ha='center', fontsize=15, weight='bold')
    ax.plot([4, 6], [61.7, 61.7], color='black', lw=3); ax.text(5, 61.55, '2 m', ha='center', va='top', fontsize=9)
    ax.set_title(title, fontsize=24, weight='bold')
    c = RES[mode]['기존검사']
    lines = ([f"v3 기존 검사는 0이었지만(겹침·통로·문 앞·ㄱ자) 설비 실제 크기·문 열림·트롤리~바텐더 틈 사이 구간을 안 봐서 놓친 것 7개",
              '①② 서쪽 바 ③ 바 팬트리 ④⑤ 버틀러 팬트리 ⑥ 라운지 ⑦ 16층 음식 길 — 자세히: 17F_v3_나_설비검사_서쪽·동쪽.png, 17F_v3_나_설비검사.md']
             if mode == 'v3' else
             [f"검사(v3b): 겹침 {c['겹침']} · 통로 {c['통로']} (통로 {RES[mode]['통로수']}곳) · 문 앞 {c['문앞']} ({RES[mode]['문앞수']}곳) · 기둥 {c['기둥']} · 바닥판 밖 {c['판밖']} · ㄱ자 모서리 0",
              '설비 검사: 냉장·셀러·세척기 문 열림 7곳 통과 · 데우는 서랍 빼는 자리 통과 · 설비 줄 길이 3줄 통과 · 카트·쟁반 길 5개 통과'])
    for i, t in enumerate(lines): fig.text(0.02, 0.24 - i * 0.05, t, fontsize=16, weight='bold', color=RED if mode == 'v3' and i == 0 else ('#006400' if mode == 'v3b' else 'black'))
    fig.savefig(DIR + fname, dpi=90); plt.close(fig)

whole(V3, '17F_v3_나_설비검사_전체.png', '17층 전체 (나)안 v3 — 설비·문 막힘 검사: 문제 7곳 (빨강 번호)', 'v3')
whole(V3B, '17F_v3b_나_전체.png', '17층 전체 (나)안 v3b — 설비 검사 고친 판 (초록)', 'v3b')
print('그림 완료')
