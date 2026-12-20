# 17층 v3c (나)안 그림: 전체 1장 + 확대 3장(서쪽 바·라운지 TV·동쪽 룸, 각각 v3b 전 ↔ v3c 후 같은 자리)
import json, math, copy
SRC3 = '/home/claude/review/17F_완성/도면/17F_v3_그림.py'
head = open(SRC3).read().split('# =============== 전체 2장 ===============')[0]
head = head.replace("exec(code)", "code = code.replace('for x in (49.5, 30.5):', 'for x in ():'); exec(code)")
exec(head)
from matplotlib.patches import Rectangle, Circle, Polygon as MP, Wedge
from shapely.geometry import Polygon, box, LineString
DIR = OUT
C = json.load(open(DIR + '17F_v3c_나_안.json')); B = json.load(open(DIR + '17F_v3b_나_안.json'))
CHK = json.load(open(DIR + '17F_v3c_검사결과.json'))
RED, GRN, PUR, ORG = '#e00000', '#0a8a2a', '#7b2cbf', '#e07000'
FIREK = ('exitsign', 'guide', 'fire')
MATC.update({'bin': '#5b4636', 'tv': '#111111'})
RA, RB = '프라이빗 룸 A(6인 식사)', '프라이빗 룸 B(3인 상담·피팅)'

def draw_plan(ax, J, fs=7, fire=True, sub=True):
    global D
    J2 = copy.deepcopy(J); J2['objs'] = [o for o in J['objs'] if o['kind'] not in FIREK and o.get('kind2') != 'wheel']
    for w in J2['walls']:
        if w['kind'] not in ('wall', 'glass_int', 'glass_ext', 'door', 'fold'): w['kind'] = 'wall'
    J2['walls'] = [w for w in J2['walls'] if not w.get('core')]
    D = J2; globals()['D'] = J2
    globals()['new_rooms'] = lambda: make_rooms('나')
    draw_new(ax, fs=fs)
    # 휠체어 자리
    for o in J['objs']:
        if o.get('kind2') == 'wheel':
            x0, y0, x1, y1 = o['box']
            ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='#d6ecff', ec='#1565c0', lw=1.6, ls='--', zorder=8))
            ax.text((x0 + x1) / 2, (y0 + y1) / 2, '휠체어', ha='center', va='center', fontsize=fs * 0.9, color='#0d47a1', weight='bold', zorder=9, rotation=90)
    # 우물천장 · TV 해치 · 화면
    for c in J.get('우물천장', [dict(c=[cx, 72.8], r=1.4) for cx in (35, 40, 45)]):
        ax.add_patch(Circle(c['c'], c['r'], fc='none', ec='#b07d00', lw=1.4, ls=(0, (2, 2)), zorder=11))
    for t in J['천장TV']:
        x0, y0, x1, y1 = t['box']
        ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='none', ec='#ff2a6d', lw=2.0, ls=(0, (3, 2)), zorder=12))
        if 'screen' in t:
            s = t['screen']; ax.add_patch(Rectangle((s[0], s[1]), s[2] - s[0], s[3] - s[1], fc='#ff2a6d', ec='none', zorder=12.5))
    # 설비 줄
    if sub and '설비' in J:
        for k, v in J['설비'].items():
            x = v['host'][0] + v.get('pad', 0); y0, y1 = v['y']
            for nm, w, kind in v['items']:
                ax.add_patch(Rectangle((x, y0), w, y1 - y0, fc='#dfe6ea', ec='#2a4a5a', lw=0.9, zorder=18))
                if nm != '끝 빈칸':
                    ax.text(x + w / 2, (y0 + y1) / 2, nm, ha='center', va='center', fontsize=fs * 0.62, rotation=90 if w < 0.7 else 0, zorder=19, color='#102030', clip_on=True)
                x += w
            for nm, a, b in v.get('top', []):
                ax.add_patch(Rectangle((a, y0 + 0.06), b - a, 0.22, fc='none', ec='#7a3db8', lw=1.1, ls='--', zorder=19.5))
    if not fire: return
    # 소방: S·D 점, 유도등·소화기
    SD = J['소방']
    if isinstance(SD, dict):
        for s in SD['S']:
            ax.add_patch(Circle(s['p'], 0.13, fc='#d40000', ec='white', lw=0.6, zorder=13))
            ax.text(*s['p'], 'S', ha='center', va='center', fontsize=fs * 0.6, color='white', weight='bold', zorder=14, clip_on=True)
        for s in SD['D']:
            ax.add_patch(Circle(s['p'], 0.13, fc='#ffb000', ec='white', lw=0.6, zorder=13))
            ax.text(*s['p'], 'D', ha='center', va='center', fontsize=fs * 0.6, color='black', weight='bold', zorder=14, clip_on=True)
    else:
        for f in SD:
            for k, c, s in (('sp', '#d40000', 'S'), ('det', '#ffb000', 'D')):
                ax.add_patch(Circle(f[k], 0.13, fc=c, ec='white', lw=0.6, zorder=13))
                ax.text(*f[k], s, ha='center', va='center', fontsize=fs * 0.6, color='white', weight='bold', zorder=14, clip_on=True)
    for o in J['objs']:
        if o['kind'] not in FIREK: continue
        x0, y0, x1, y1 = o['box']; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        if o['kind'] == 'exitsign':
            ax.add_patch(Rectangle((x0 - 0.05, y0 - 0.05), x1 - x0 + 0.1, y1 - y0 + 0.1, fc='#00c853', ec='#00491b', lw=1, zorder=14))
            ax.text(cx, cy, '비상', ha='center', va='center', fontsize=fs * 0.45, color='white', weight='bold', zorder=15, rotation=90 if y1 - y0 > x1 - x0 else 0)
        elif o['kind'] == 'guide':
            ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='#69f0ae', ec='#00491b', lw=1, zorder=14))
            dx, dy = {'E': (0.45, 0), 'W': (-0.45, 0), 'N': (0, 0.45), 'S': (0, -0.45)}[o['dir']]
            ax.annotate('', xy=(cx + dx, cy + dy), xytext=(cx, cy), arrowprops=dict(arrowstyle='-|>', color='#00a040', lw=1.6), zorder=14)
        else:
            hyd = '소화전' in o['label']
            ax.add_patch(Rectangle((x0 - 0.04, y0 - 0.04), x1 - x0 + 0.08, y1 - y0 + 0.08, fc='#ff1744', ec='#7f0000', lw=1, zorder=14))
            ax.text(cx, cy + (0.35 if o['face'] == 'S' else 0) * (-1), '소화전' if hyd else '소', ha='center', va='center', fontsize=fs * 0.6, color='#7f0000', weight='bold', zorder=15,
                    bbox=dict(fc='white', ec='#ff1744', pad=0.5, alpha=0.9))

def labels_all(ax, J, fs=9):
    v3c = 'v3c' in J['안']
    rb = '룸 B 3인\n상담·피팅' if v3c else '룸 B 4인 상담'
    for x, y, t, f in ((6.3, 64.75, '샴페인·티 바\n(서) 13석' if v3c else '샴페인·티 바\n(서) 14석', 1), (6.9, 70.5, '샴페인 바\n팬트리', 0.85),
                       (74.75, 62.95, '룸 A 6인 식사', 0.8), (74.4, 66.25, rb, 0.75), (71.6, 67.6, '전실\n1.3 m', 0.8),
                       (72.4, 70.65, '버틀러\n팬트리', 0.8), (40.0, 70.4, 'VIP 라운지 45석', 1.3),
                       (20.0, 64.95, '복도', 1), (60.0, 64.95, '복도', 1)):
        rlabel(ax, x, y, t, fs * f)
    for x, t in ((27.8, '서쪽 EV 홀'), (52.2, '동쪽 EV 홀')): ax.text(x, 77.0, t, ha='center', fontsize=fs, weight='bold', zorder=19)

def pbox(ax, b, c, lw=2.6, ls='-'):
    x0, y0, x1, y1 = b
    ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='none', ec=c, lw=lw, ls=ls, zorder=20))
def num(ax, x, y, n, c=RED, s=11):
    ax.text(x, y, str(n), ha='center', va='center', fontsize=s, color='white', weight='bold', zorder=26,
            bbox=dict(boxstyle='circle,pad=0.25', fc=c, ec='white', lw=1.2))
def note(ax, x, y, t, c=RED, s=11, ha='center'):
    ax.text(x, y, t, ha=ha, va='center', fontsize=s, color=c, weight='bold', zorder=24, bbox=dict(fc='white', ec=c, alpha=0.95, boxstyle='round,pad=0.25'))
def changes(ax, xr=None, yr=None, s=10):
    for c in C['바뀐곳']:
        if c.get('whole'): continue
        x0, y0, x1, y1 = c['box']
        if xr and (x1 < xr[0] or x0 > xr[1] or y1 < yr[0] or y0 > yr[1]): continue
        pbox(ax, c['box'], RED); num(ax, x0 + 0.05, y1 + 0.02, c['n'], s=s)

def guansu(ax, s=11, full=False):
    # 광수 확인 ① 전실 1.3 → 1.5 (방 벽 x 72.25 → 72.45)
    ax.plot([72.45, 72.45], [62.6, 69.0], color=PUR, lw=3, ls=(0, (3, 2)), zorder=21)
    ax.add_patch(Rectangle((72.25, 62.6), 0.2, 6.4, fc=PUR, alpha=0.18, ec='none', zorder=20.5))
    # 광수 확인 ② 막다른 곳(출구 1곳)
    from shapely.ops import unary_union as _uu
    K_ = C['칸']
    for g in (Polygon(K_['샴페인·티 바']), _uu([Polygon(K_['룸 전실']), Polygon(K_[RA]), Polygon(K_[RB])])):
        ax.add_patch(MP(list(g.exterior.coords), closed=True, fc='none', ec=ORG, lw=2.4, ls=(0, (6, 3)), hatch='\\\\', alpha=0.35, zorder=10.5))

def legend(fig, y, s=12):
    fig.text(0.5, y, '파란 굵은 선 = 바깥 유리 · 하늘색 = 안쪽 유리 · 검정 = 벽 · 빨간 점선 = 문 · 분홍 점선 = 천장 TV 해치(분홍 막대 = 내려온 화면) · 노란 점선 원 = 우물천장 · '
             '빨간 S = 스프링클러 · 노란 D = 감지기 · 초록 "비상" = 피난구 유도등 · 초록 화살표 = 바닥 통로 유도등 · 빨간 "소" = 소화기 · 파란 점선 = 휠체어 자리 · '
             '빨간 테두리+번호 = v3b → v3c 바뀐 곳 · 보라 점선 = 광수 확인 ①(전실 넓히기) · 주황 빗금 = 막다른 곳(출구 1곳, 광수 확인 ②)', ha='center', fontsize=s, wrap=True)

# =============== 전체 ===============
fig = plt.figure(figsize=(40, 20))
ax = fig.add_axes([0.005, 0.38, 0.99, 0.58]); setup(ax, (3.3, 76.7), (61.4, 79.2))
draw_plan(ax, C, fs=7); labels_all(ax, C, 9); changes(ax, s=10); guansu(ax)
note(ax, 6.5, 61.9, '막다른 곳: 가장 먼 자리 → 문 4.2 m, 문 → 계단 A 13.1 m', ORG, 10)
note(ax, 73.4, 61.9, '막다른 곳: 가장 먼 자리 → 문 4.4 m, 문 → 계단 B 13.1 m', ORG, 10)
note(ax, 69.3, 70.2, '광수 확인 ①\n전실 1.3 → 1.5 m\n(보라 점선까지)', PUR, 10)
note(ax, 31.9, 63.0, '기둥 남쪽 1.34 m', '#555', 9)
ax.plot([4, 6], [61.7, 61.7], color='black', lw=3); ax.text(5, 61.55, '2 m', ha='center', va='top', fontsize=9)
ax.set_title('17층 전체 (나)안 v3c — 도안팀 v3 검토 고침 (칸 크기 그대로) · 손님 67석(라운지 45 · 바 13 · 룸 A 6 · 룸 B 3, 전실 대기 2 별도)', fontsize=24, weight='bold')
legend(fig, 0.36, 13)
bx = fig.add_axes([0.01, 0.01, 0.98, 0.33]); bx.axis('off'); bx.set_xlim(0, 1); bx.set_ylim(0, 1)
bx.text(0, 0.98, 'v3b → v3c 바뀐 곳 (빨간 번호 = 그림 번호, #= 도안팀 검토 번호)', fontsize=16, weight='bold', va='top')
CL = C['바뀐곳']; half = (len(CL) + 1) // 2
for i, c in enumerate(CL):
    col, row = divmod(i, half)
    bx.text(0.0 + col * 0.5, 0.90 - row * 0.062, f"{c['n']:>2}. {c['t']}  ({c['rv']})" + ('  — 그림 전체 S·D·초록·빨강 표시' if c.get('whole') else ''), fontsize=12.5, va='top')
bx.text(0.0, 0.135, '광수 확인 (칸 크기를 바꿔야만 풀림): ① 전실 폭 1.3 → 1.5 m (휠체어가 꺾어 룸에 들어감, 룸 A·B 각 0.2 m 좁아짐)   '
        '② 서쪽 바·동쪽 룸 두 번째 비상 출구 (지금 출구 1곳 = 막다른 곳, 벽을 옮겨야 낼 수 있음)', fontsize=13.5, color=PUR, weight='bold', va='top')
bx.text(0.0, 0.05, CHK['한줄'], fontsize=13.5, color='#006400', weight='bold', va='top')
fig.savefig(DIR + '17F_v3c_나_전체.png', dpi=90); plt.close(fig)

# =============== 확대: 전 ↔ 후 ===============
def zoom2(xr, yr, fname, title, size, notesC, notesB=(), vertical=False):
    fig = plt.figure(figsize=size)
    if vertical: axs = [fig.add_axes([0.02, 0.52, 0.96, 0.42]), fig.add_axes([0.02, 0.07, 0.96, 0.42])]
    else: axs = [fig.add_axes([0.01, 0.10, 0.48, 0.82]), fig.add_axes([0.51, 0.10, 0.48, 0.82])]
    for ax, J, nm in ((axs[0], B, '전 v3b'), (axs[1], C, '후 v3c')):
        setup(ax, xr, yr); draw_plan(ax, J, fs=11); labels_all(ax, J, 12)
        if J is C:
            changes(ax, xr, yr, s=13); guansu(ax)
            for n in notesC: note(ax, *n)
        else:
            for n in notesB: note(ax, *n)
        ax.plot([xr[0] + 0.3, xr[0] + 1.3], [yr[0] + 0.25] * 2, color='black', lw=3); ax.text(xr[0] + 0.8, yr[0] + 0.15, '1 m', ha='center', va='top', fontsize=12)
        ax.set_title(nm, fontsize=20, weight='bold', color=RED if J is B else GRN)
    fig.suptitle(title, fontsize=22, weight='bold')
    legend(fig, 0.045 if not vertical else 0.035, 11)
    fig.text(0.5, 0.012, CHK['한줄'], ha='center', fontsize=12, color='#006400', weight='bold')
    fig.savefig(DIR + fname, dpi=80); plt.close(fig)

K = '#333'
zoom2((3.4, 10.2), (62.0, 73.0), '17F_v3c_서쪽바_확대.png', '서쪽 샴페인·티 바 확대 — 같은 자리 전·후 (14 → 13석)', (26, 21),
      [(6.6, 72.55, '백바 2.10 m: 유리·문틀 10 cm↑, 설비 1.95 + 여유 0.15\n카운터 2.80: 설비 2.50 + 양 끝 0.15', K, 12),
       (6.9, 64.6, '스툴 뒤 0.3 m 따로 + 통로 1.85 m', GRN, 12), (5.6, 62.25, '코너 의자 1 뺌', RED, 11),
       (7.2, 71.55, '냉장고 문 남쪽\n(앞 0.9 m 비움)', GRN, 11), (9.65, 66.2, '소화기', '#7f0000', 10)],
      [(6.9, 64.6, '스툴 뒤 = 통로 바로 (1 cm)', RED, 12), (4.6, 64.2, '코너 4.7 cm', RED, 11), (6.6, 72.55, '백바 2.35: 유리 1 cm · 문틀 2 cm', RED, 12)])
zoom2((69.6, 76.6), (61.9, 73.0), '17F_v3c_동쪽룸_확대.png', '동쪽 프라이빗 룸 확대 — 같은 자리 전·후 (룸 A 6 + 룸 B 3, 전실 대기 2)', (26, 21),
      [(74.1, 62.3, '룸 A: Ø1.25 + 의자 6, 의자 뒤 0.59 m↑\n보조장 120×45, 서쪽 의자 빼면 휠체어', K, 11),
       (74.75, 68.0, '3면 거울(가운데\n43형 거울 TV)\n옷 레일 1.2 m', K, 10), (74.6, 65.75, '3인 소파 + Ø0.6 탁자', K, 10),
       (70.4, 63.2, '대기 2인 벤치\n+ 코트장', K, 10), (73.0, 72.0, '버틀러: 손 씻는 곳·담는 자리(데우는 서랍)·개수대\n+ 커피·티 머신, 쓰레기통 2칸 · 얼음은 16층에서', K, 10),
       (70.3, 69.8, '광수 확인 ①\n전실 1.5 m', PUR, 11)],
      [(74.1, 62.3, '의자 뒤 0.29~0.34 m', RED, 11), (74.3, 68.35, '천장 TV ↔ 의자 겹침·유리 1 cm', RED, 11), (73.4, 69.4, '문 B ↔ 팬트리 문 0.35 m', RED, 10)])

# 라운지 TV: 위(전·후) + 옆 단면(후)
fig = plt.figure(figsize=(26, 34))
axs = [fig.add_axes([0.02, 0.66, 0.96, 0.30]), fig.add_axes([0.02, 0.33, 0.96, 0.30])]
xr, yr = (28.6, 51.4), (63.6, 78.4)
for ax, J, nm in ((axs[0], B, '전 v3b'), (axs[1], C, '후 v3c')):
    setup(ax, xr, yr); draw_plan(ax, J, fs=10); labels_all(ax, J, 12)
    ax.set_title(nm, fontsize=20, weight='bold', color=RED if J is B else GRN)
    if J is C:
        changes(ax, xr, yr, s=13)
        for cx in (35, 40, 45):
            ax.annotate('', xy=(cx, 74.0), xytext=(cx, 71.5), arrowprops=dict(arrowstyle='<->', color='#c0004a', lw=2), zorder=22)
            ax.text(cx + 0.15, 72.4, '2.5 m', fontsize=12, color='#c0004a', weight='bold', rotation=90, zorder=22)
        note(ax, 40, 77.55, '창가 통로 1.23 m · 화면 ↔ 통로 0.79 m · 해치 ↔ 우물천장 0.10 m 띄움', GRN, 12)
        note(ax, 31.8, 64.1, '출구 5곳: 정문 + 남쪽 2(기둥에서 뗌) + EV 홀 쪽 2', GRN, 12)
        note(ax, 37.5, 69.0, '회전 의자 6 = 대화석(TV 비스듬 63°)', '#8a4b00', 11)
    else:
        note(ax, 40, 77.55, '해치 북쪽 경첩 → 화면이 창가 통로 10 cm 앞 · 우물천장 Ø2.8과 0.30 m 겹침', RED, 12)
        note(ax, 37.5, 69.0, '회전 의자: 올려봄 21.6°·비스듬 52°', RED, 11)
        note(ax, 32.4, 64.1, '보조 출구 바로 앞 기둥 0.94 m', RED, 12)
sx = fig.add_axes([0.06, 0.04, 0.88, 0.24]); sx.set_xlim(-0.6, 4.6); sx.set_ylim(-0.1, 3.3); sx.set_aspect('equal')
sx.add_patch(Rectangle((-0.6, -0.1), 5.2, 0.1, fc='#4A3526')); sx.add_patch(Rectangle((-0.6, 2.9), 5.2, 0.1, fc='#EFE8DA', ec='#888'))
# 단면 x = y - 71.0 (남 → 북)
def X(y): return y - 71.05
sx.add_patch(Rectangle((X(71.05), 0), 0.95, 0.42, fc='#2E5A47')); sx.add_patch(Rectangle((X(71.05), 0.42), 0.2, 0.45, fc='#2E5A47'))
ex, eh = X(71.5), 1.1; tx = X(74.0)
sx.add_patch(Circle((ex, eh), 0.07, fc='#c0004a')); sx.text(ex, eh + 0.15, '앉은 눈 1.1 m', ha='center', fontsize=12)
sx.add_patch(Rectangle((X(71.65), 2.75), 2.2, 0.15, fc='none', ec='#b07d00', lw=2, ls='--')); sx.text(X(72.75), 2.55, '우물천장 Ø2.2 (y 71.65~73.85)', ha='center', fontsize=11, color='#8a6000')
sx.add_patch(Rectangle((X(73.95), 2.9), 0.9, 0.1, fc='none', ec='#ff2a6d', lw=2, ls='--'))
sx.text(X(74.4), 3.12, '천장 해치 0.9 (y 73.95~74.85)', ha='center', fontsize=11, color='#c0004a')
sx.plot([tx, tx], [2.9, 2.055], color='#2B2A28', lw=4)
sx.add_patch(Rectangle((tx - 0.03, 1.245), 0.08, 0.81, fc='#0E0F10'))
sx.add_patch(Circle((X(73.95), 2.9), 0.05, fc='#ff2a6d'))
sx.text(tx + 0.15, 1.65, '65형 화면 (위 2.06 · 가운데 1.65 · 아래 1.25)\n경첩 = 해치 남쪽 끝 → 화면 y 74.0, 소파 쪽 봄', fontsize=12, va='center')
sx.plot([ex, tx], [eh, 1.65], color='#c0004a', lw=2, ls='--'); sx.plot([ex, tx], [eh, eh], color='#888', lw=1, ls=':')
sx.annotate('', xy=(tx, 0.3), xytext=(ex, 0.3), arrowprops=dict(arrowstyle='<->', lw=2)); sx.text((ex + tx) / 2, 0.38, '보는 거리 2.5 m', ha='center', fontsize=13, weight='bold')
sx.text(1.0, 1.2, '올려보는 각 12.4° (소파 끝 자리 13.8°, 15° 아래)', fontsize=13, color='#c0004a', weight='bold')
sx.axvspan(X(74.86), 4.6, color='#fffbe6', zorder=0); sx.text(X(75.45), 0.12, '창가 통로 1.23 m', fontsize=11, ha='center')
sx.set_xticks([]); sx.set_yticks([]); sx.set_title('옆에서 본 모습 (후 v3c, 한 묶음, 남 → 북)', fontsize=17, weight='bold')
fig.suptitle('VIP 라운지 천장 TV 확대 — 같은 자리 전·후', fontsize=24, weight='bold')
legend(fig, 0.015, 11)
fig.savefig(DIR + '17F_v3c_라운지TV_확대.png', dpi=72); plt.close(fig)
print('완료')
