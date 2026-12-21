import json, sys
sys.path.insert(0, '.')
from plan14 import *
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP, Rectangle, Circle
matplotlib.rcParams['font.family'] = 'Noto Sans CJK KR'
OUT = '/home/claude/review/회의/14F직원층/'
BLUE, STONE, RED, NUM = '#1565C0', '#6E6E6E', '#D32F2F', '#C2185B'
data = json.load(open('안_가나.json'))
def fillg(ax, g, fc, ec='#333', lw=0.8, z=1, **kw):
    for q in ([g] if g.geom_type == 'Polygon' else g.geoms):
        ax.add_patch(MP(list(q.exterior.coords), closed=True, fc=fc, ec=ec, lw=lw, zorder=z, **kw))
def T(ax, x, y, s, fs, c='#0D2A4A', w='bold', bg=True, z=30):
    ax.text(x, y, s, fontsize=fs, ha='center', va='center', color=c, weight=w, zorder=z, linespacing=1.05, clip_on=True,
            bbox=dict(fc='white', ec='none', alpha=0.8, pad=0.2) if bg else None)
USE = {
 '가': {'14F-07': '직원 식당 176㎡\n86석 + 휠체어 2\n(8인 탁자 9 · 창가 16)', '14F-15': '주방 85㎡\n(전기 전용)', '14F-09': '휴게실 2(서) 20㎡\n여성 수면 3\n+ 수유 부스', '14F-05': '휴게실 2(동) 20㎡\n남성 수면 4',
        '14F-11': '휴게실 1(서) 13㎡\n커피·짧은 쉼', '14F-04': '휴게실 1(동) 13㎡\n안마·발 쉼', '14F-13': '여직원 탈의실 77㎡\n사물함 64칸 · 샤워 2\n화장대 6', '14F-02': '남직원 탈의실 77㎡\n사물함 40칸 · 샤워 2',
        '14F-SW': '직원 EV 홀(서)', '14F-SE': '직원 EV 홀(동)', '14F-10': '장애인\n화장실 1', '14F-03': '장애인\n화장실 2'},
 '나': {'14F-07': '직원 식당 176㎡\n74석 + 휠체어 2\n(4인 식탁 15 · 창가 16)', '14F-15': '주방 85㎡\n(전기 전용)', '14F-09': '휴게실 2(서) 20㎡\n수유·건강실\n(침대 1)', '14F-05': '휴게실 2(동) 20㎡\n남녀 공용 수면 4\n(커튼 칸)',
        '14F-11': '휴게실 1(서) 13㎡\n커피·짧은 쉼', '14F-04': '휴게실 1(동) 13㎡\n안마·발 쉼', '14F-13': '여직원 탈의실 77㎡\n사물함 64칸 · 샤워 없음\n화장대 6 · 파우더', '14F-02': '남직원 탈의실 77㎡\n사물함 40칸 · 샤워 없음',
        '14F-SW': '직원 EV 홀(서)', '14F-SE': '직원 EV 홀(동)', '14F-10': '장애인\n화장실 1', '14F-03': '장애인\n화장실 2'}}
LPOS = {'14F-07': (35.6, 67.25), '14F-15': (47.9, 68.2), '14F-09': (7.6, 70.6), '14F-05': (72.4, 70.6), '14F-11': (11.9, 62.1), '14F-04': (68.0, 62.1),
        '14F-13': (13.3, 54.35), '14F-02': (66.2, 58.3), '14F-SW': (6.5, 61.0), '14F-SE': (73.5, 61.0), '14F-10': (15.33, 56.26), '14F-03': (64.68, 56.02)}
CL = {'계단': '계단', '부속실': '부속실', '비상 승강장': '비상\n승강장', '비상용 EV': '비상용\nEV', '고객 EV 1': 'EV 1', '고객 EV 2': 'EV 2', '여자 화장실': '여자\n화장실', '남자 화장실': '남자\n화장실',
      '화물 EV': '화물 EV', '설비·배관 샤프트': '샤프트', '서쪽 EV 홀': '서쪽\nEV 홀', '동쪽 EV 홀': '동쪽\nEV 홀', '직원 EV': '직원\nEV'}
GL = [(box(29.2, 76.0, 43.75, 78.5), '식당'), (box(26.25, 76.5, 29.35, 78.0), 'EV홀서'), (box(50.65, 76.5, 53.75, 78.0), 'EV홀동'),
      (box(3.9, 65.5, 9.05, 73.2), '휴게2서'), (box(70.95, 65.5, 76.1, 73.2), '휴게2동'), (box(3.9, 59.6, 4.3, 62.6), '직원EV서'), (box(75.7, 59.6, 76.1, 62.6), '직원EV동'),
      (box(8.0, 47.4, 20.0, 47.7), '복도남서'), (box(60.0, 47.4, 72.0, 47.7), '복도남동')]
def ring_lines(g):
    r = PLATE.exterior.intersection(g)
    return [r] if r.geom_type == 'LineString' else [q for q in getattr(r, 'geoms', []) if q.geom_type == 'LineString']
def plan(ax, P_, fs=10, sw=1.0, numfs=13):
    O = data[P_]['objs']; D = data[P_]['doors']
    # 아래 13층 지붕(남쪽)
    for (a, b) in ((4.0, 20.0), (60.0, 76.0)):
        ax.add_patch(Rectangle((a, 45.3), b - a, 2.25, fc='#E4E0D6', ec='#9A968C', hatch='///', zorder=0))
    fillg(ax, PLATE, '#FBF3D5', ec='none', z=0.5)   # 복도 바탕
    fillg(ax, WALLS, '#8A8A8A', ec='none', z=0.6)
    for k, c in CORES.items():
        fc = '#F3E3C3' if c['kind'] == 'hall' else ('#9FD3D8' if c['kind'] == 'wc' else '#B4B4B4')
        fillg(ax, c['g'], fc, z=1)
    FILL = {'14F-07': '#FCE8D2', '14F-15': '#E6E1D6', '14F-09': '#DDE3EE', '14F-05': '#DDE3EE', '14F-11': '#DDEBDD', '14F-04': '#DDEBDD',
            '14F-13': '#F4DDE6', '14F-02': '#DCE6F0', '14F-SW': '#F3E3C3', '14F-SE': '#F3E3C3', '14F-10': '#9FD3D8', '14F-03': '#9FD3D8'}
    for k, z in ZN.items(): fillg(ax, z['g'], FILL.get(k, '#EEE'), z=1.2)
    # 지금 복도 쉼 자리(a24 lounge24 그대로)
    for L in d['lounge24']:
        if L[0] in ('B', 'T'): ax.add_patch(Rectangle((L[1], L[2]), L[3] - L[1], L[4] - L[2], fc='#DCD3C3' if L[0] == 'B' else '#D8C7A8', ec='k', lw=0.3, zorder=4))
    for o in O:
        x0, y0, x1, y1 = o['box']; k = o['kind']
        if k in ('chair', 'stool'):
            ax.add_patch(Circle(((x0 + x1) / 2, (y0 + y1) / 2), min(x1 - x0, y1 - y0) / 2, fc=o['col'], ec='k', lw=0.3, zorder=5))
        elif k == 'plant': ax.add_patch(Circle(((x0 + x1) / 2, (y0 + y1) / 2), min(x1 - x0, y1 - y0) / 2, fc='#4F7A3A', ec='#20401A', lw=0.6, zorder=5))
        elif k == 'wheel':
            ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='white', ec='#1565C0', lw=0.8, ls='--', zorder=5)); ax.text((x0 + x1) / 2, (y0 + y1) / 2, '휠', fontsize=fs * 0.55, ha='center', va='center', color='#1565C0', zorder=6)
        elif k == 'ext':
            ax.add_patch(Circle(((x0 + x1) / 2, (y0 + y1) / 2), 0.16, fc=o['col'], ec='k', lw=0.6, zorder=8))
        elif k == 'hood':
            ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc='none', ec='#C2185B', lw=1.6, ls='--', zorder=7))
        elif k == 'locker':
            ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc=o['col'], ec='k', lw=0.5, zorder=4.5))
            L = (y1 - y0) if (x1 - x0) < (y1 - y0) else (x1 - x0); n = round(L / 0.3)
            for i in range(1, n):
                if (x1 - x0) < (y1 - y0): ax.plot([x0, x1], [y0 + i * 0.3] * 2, color='#777', lw=0.3, zorder=4.6)
                else: ax.plot([x0 + i * 0.3] * 2, [y0, y1], color='#777', lw=0.3, zorder=4.6)
            if o['label'].startswith('사물함 섬'):
                if (x1 - x0) < (y1 - y0): ax.plot([(x0 + x1) / 2] * 2, [y0, y1], color='#555', lw=0.6, zorder=4.6)
        else:
            ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, fc=o['col'], ec='k', lw=0.4, zorder=4.5))
            if o.get('cushion'): ax.add_patch(Rectangle((x0 + 0.06, y0 + 0.06), x1 - x0 - 0.12, y1 - y0 - 0.12, fc=o['cushion'], ec='none', zorder=4.6, alpha=0.7))
            if k == 'recliner': ax.plot([x0 - 0.05, x0 - 0.05], [y0, y1], color='#7A6A9A', lw=1.0, ls=':', zorder=4.7)
    # 바깥벽: 판 둘레 = 돌판(회색), 유리 칸 = 파랑
    # v2 유리 원칙: 파랑 = 유리(보임) / 회색 = 막힌 벽(경사 지붕에 막힘) / 회색 + 하늘 줄 = 겉 유리 띠 + 안 막힌 벽
    for e in data['ext']:
        x, y = zip(*e['lines'][0])
        if e['typ'] in ('glass_ext', 'glass_court'): ax.plot(x, y, color=BLUE, lw=7 * sw, solid_capstyle='butt', zorder=13)
        else:
            ax.plot(x, y, color=STONE, lw=7 * sw, solid_capstyle='butt', zorder=12)
            if e['typ'] == 'skin_ext': ax.plot(x, y, color='#64B5F6', lw=2.6 * sw, solid_capstyle='butt', zorder=12.5)
    # 중정 쪽 벽(그대로)
    # 안쪽 벽(방 둘레)
    for k, z in ZN.items():
        for q in ([z['g']] if z['g'].geom_type == 'Polygon' else z['g'].geoms):
            x, y = q.exterior.xy; ax.plot(x, y, color='#111', lw=1.5 * sw, zorder=11)
    for k, c in CORES.items():
        for q in ([c['g']] if c['g'].geom_type == 'Polygon' else c['g'].geoms):
            x, y = q.exterior.xy; ax.plot(x, y, color='#333', lw=1.0 * sw, zorder=11)
    for dd in D:
        (ax_, ay), (bx, by) = dd['a'], dd['b']
        col = '#FF8F00' if dd['kind'] == 'hatch' else RED
        ax.plot([ax_, bx], [ay, by], color=col, lw=5 * sw, solid_capstyle='butt', zorder=14)
    # 글씨
    for k, (x, y) in LPOS.items():
        T(ax, x, y, USE[P_][k], fs * (0.75 if k in ('14F-10', '14F-03', '14F-SW', '14F-SE') else (0.8 if k in ('14F-09','14F-05') else 1.0)))
    for k, c in CORES.items():
        p = c['g'].representative_point(); nm = CL.get(c['name'], c['name'])
        if c['name'] == '계단' and c['id'] in ('W2', 'E2'): nm = f"계단 {c['id']}\n14층이 꼭대기\n↓ 아래로만"
        elif c['name'] == '계단': nm = f"계단 {c['id']}\n(피난, 17층까지)"
        if c['name'] == '화물 EV': nm = '화물 EV\n(16층까지)'
        if c['name'] == '직원 EV': nm = '직원 EV\n(1~15층)'
        yy = p.y + (3.4 if c['kind'] == 'hall' else 0)
        T(ax, p.x, yy, nm, fs * 0.7, c='#222', w='normal', bg=c['kind'] in ('hall',) or c['id'] in ('W2', 'E2', 'W3', 'E3'))
    T(ax, 40.0, 63.6, '직원 복도 (U자, 중정 둘레) — 손님 안 옴', fs * 0.9, c='#5A4A10')
    T(ax, 14.0, 48.6, '복도 남쪽 끝 = 막힌 벽 12 m\n(밖 = 경사 지붕에 막힘, 유리 아님)', fs * 0.62, c='#424242')
    T(ax, 66.0, 48.6, '복도 남쪽 끝 = 막힌 벽 12 m\n(경사 지붕에 막힘)', fs * 0.62, c='#424242')
    T(ax, 40.0, 59.3, '중정 쪽 유리 + 창 보는 벤치', fs * 0.75, c='#0D47A1')
    T(ax, 40.0, 55.0, '중정(뚫림)', fs * 1.1, c='#999', bg=False)
    # 식당·주방 글씨
    T(ax, 42.4, 72.0, '줄\n↑\n배식\n↓', fs * 0.6, c='#5A2D00')
    T(ax, 43.25, 74.5, '배식대', fs * 0.5, c='#5A2D00', bg=False)
    T(ax, 42.8, 76.95, '식판대', fs * 0.5, c='#5A2D00')
    T(ax, 42.4, 66.9, '퇴식→', fs * 0.55, c='#E65100')
    T(ax, 46.75, 76.0, '후드 6.0 m · 자동소화 · 덕트 → 동쪽 샤프트', fs * 0.55, c='#C2185B')
    T(ax, 46.75, 71.8, '작업대\n섬', fs * 0.55, c='#333')
    T(ax, 47.2, 66.0, '세척 줄 → 개수대', fs * 0.5, c='#333', bg=False)
    T(ax, 50.25, 73.5, '냉장\n냉동', fs * 0.5, c='#333', bg=False)
    T(ax, 52.2, 69.1, '뒷문 앞\n비움', fs * 0.5, c='#5A2D00')
    T(ax, 27.8, 69.0, 'EV 문 앞\n2.2 m 비움', fs * 0.55, c='#5A2D00')
    # 바뀐 곳 번호
    for n, (x, y) in {1: (30.4, 64.7), 2: (44.6, 67.9), 3: (50.0, 69.1), 4: (36.0, 78.9), 5: (6.0, 59.0), 6: (74.0, 59.0), 7: (3.0, 53.0), 8: (77.0, 53.0),
                      9: (14.0, 46.6), 10: (66.0, 46.6), 11: (10.4, 56.5), 12: (69.6, 56.0), 13: (27.8, 78.6), 14: (52.2, 78.6), 15: (4.0, 69.0), 16: (76.0, 69.0), 17: (40.0, 57.8), 18: (17.0, 76.9)}.items():
        ax.text(x, y, str(n), clip_on=True, fontsize=numfs, ha='center', va='center', color='white', weight='bold', zorder=40,
                bbox=dict(boxstyle='circle,pad=0.25', fc=NUM, ec='white', lw=1.5))
    ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([])
    for s in ax.spines.values(): s.set_visible(False)
LEG = '파랑 굵은 선 = 유리(보임)   회색 굵은 선 = 막힌 벽(경사 지붕에 막힘)   회색+하늘 줄 = 겉 유리 띠 + 안 막힌 벽(화장실·코어·주방)   검정 = 안쪽 벽(유리 아님)   빨강 = 문   주황 = 퇴식창   분홍 점선 = 후드   노랑 점 = K급 소화기 · 빨강 점 = ABC   분홍 번호 = 바뀐 곳   빗금 = 아래 13층 지붕'
CH = {
 '가': ['1. 식당 둘째 출구 E1(1.2 m 자동 미닫이, 새로) + D5 → 자동 양미닫이', '2. 주방 문 D10 옮김(배식대와 겹침) + 퇴식창(주방 벽 구멍)', '3. 주방 뒷문 → EV 문 정면 피해 2 m 남쪽(방화문)',
        '4. 식당 북쪽 곡면 14.5 m = 유리 / 주방 북쪽 7.1 m = 겉 유리 띠 + 안 막힌 벽', '5·6. 직원 EV 홀 끝 3.0 m = 바깥 유리 + 벤치 1·분리수거함 1·화분 1', '7·8. W2·E2 계단 = 14층이 꼭대기(올라가는 계단 0, 난간 1.2·표지)',
        '9·10. 복도 남쪽 끝 12 m씩 = 막힌 벽(v2: 경사 지붕에 막혀 안 보임 — 유리 뺌)', '11·12. 탈의실 = 사물함 104칸(여 64·남 40) + 샤워 2칸씩 + 가림벽', '13·14. EV 홀 서·동 = 15층 v1과 같은 꾸밈(벤치 3·분리수거함 2·화분 1) + 끝 유리',
        '15·16. 휴게실 2 곡면 8.3 m = 바깥 유리 + 암막 블라인드(서 = 여성 수면 3 + 수유 / 동 = 남성 수면 4)',
        '17. v2: 중정 쪽 복도 벽 파랑 59.8 m = 유리 + 창 보는 벤치 3인×4·2인×2·화분 2, 양 끝(지붕 테두리 띠) = 막힌 벽', '18. v2: 북쪽(뒤쪽) 겉 전부 유리 띠(16·17층과 같음) — 화장실·코어·주방 앞은 안 막힌 벽'],
 '나': ['1. 식당 둘째 출구 E1(1.2 m 자동 미닫이, 새로) + D5 → 자동 양미닫이', '2. 주방 문 D10 옮김(배식대와 겹침) + 퇴식창(주방 벽 구멍)', '3. 주방 뒷문 → EV 문 정면 피해 2 m 남쪽(방화문)',
        '4. 식당 북쪽 곡면 14.5 m = 유리 / 주방 북쪽 7.1 m = 겉 유리 띠 + 안 막힌 벽', '5·6. 직원 EV 홀 끝 3.0 m = 바깥 유리 + 벤치 1·분리수거함 1·화분 1', '7·8. W2·E2 계단 = 14층이 꼭대기(올라가는 계단 0, 난간 1.2·표지)',
        '9·10. 복도 남쪽 끝 12 m씩 = 막힌 벽(v2: 경사 지붕에 막혀 안 보임 — 유리 뺌)', '11·12. 탈의실 = 사물함 104칸(여 64·남 40), 샤워 없음 → 탈의 부스·파우더·짐 선반', '13·14. EV 홀 서·동 = 15층 v1과 같은 꾸밈(벤치 3·분리수거함 2·화분 1) + 끝 유리',
        '15·16. 휴게실 2 곡면 8.3 m = 바깥 유리 + 암막 블라인드(서 = 수유·건강실 / 동 = 남녀 공용 수면 4, 커튼 칸)',
        '17. v2: 중정 쪽 복도 벽 파랑 59.8 m = 유리 + 창 보는 벤치 3인×4·2인×2·화분 2, 양 끝(지붕 테두리 띠) = 막힌 벽', '18. v2: 북쪽(뒤쪽) 겉 전부 유리 띠(16·17층과 같음) — 화장실·코어·주방 앞은 안 막힌 벽']}
TITLE = {'가': '14층 진행자 안 가 「성별로 나눈 양 끝」 — 식당 8인 긴 탁자 86석 · 서 = 여성 / 동 = 남성 · 샤워 있음',
         '나': '14층 진행자 안 나 「쓰임으로 나눈 양 끝」 — 식당 4인 식탁 74석 · 서 = 수유·건강 / 동 = 공용 수면 · 샤워 없음'}
for P_ in ('가', '나'):
    C = data[P_]['check']
    fig = plt.figure(figsize=(30, 18))
    ax = fig.add_axes([0.01, 0.30, 0.98, 0.64])
    plan(ax, P_, fs=11, sw=1.0, numfs=15)
    ax.set_xlim(2.5, 77.5); ax.set_ylim(45.3, 79.6)
    ax.set_title(TITLE[P_] + '  — v2 유리 원칙(보이는 곳만 유리)', fontsize=25, weight='bold')
    fig.text(0.5, 0.285, LEG, ha='center', fontsize=14)
    fig.text(0.02, 0.255, '바뀐 곳 (지금 게임 a25 14층 대비)', fontsize=18, weight='bold', color=NUM)
    L = CH[P_]; half = (len(L) + 1) // 2
    for i, c in enumerate(L):
        col, row = divmod(i, half)
        fig.text(0.02 + col * 0.49, 0.225 - row * 0.027, c, fontsize=14, weight='bold', color='#222')
    s = data[P_]['seats']
    fig.text(0.02, 0.035, f"검사(진행자 스크립트): 가구 방 밖 {len(C['방밖'])} · 가구 겹침 {len(C['겹침'])} · 문 앞 0.9 m {len(C['문앞'])} · EV 문 앞 2.2 m {len(C['EV문앞'])} · 유리 원칙 {len(C['유리원칙'])}(지도 대조 {data[P_]['지도대조점']}점)  |  식당 의자 {s['의자']} + 창가 {s['창가']} + 휠체어 {s['휠체어']}  |  "
             f"바탕 = a25 floor-14F.json(직원 EV W3·E3 들어간 지금 게임) — 탈의실·휴게실 1은 바깥벽 0 m", fontsize=13, color='#006400', weight='bold')
    fig.savefig(OUT + f'진행자_안{P_}_전체_v2.png', dpi=80); plt.close(fig)
    # 확대 3장(식당·주방 / 서쪽 끝 / 동쪽 끝) — 폰에서 보이게
    for nm, xr, yr, size in (('식당주방', (25.8, 54.2), (64.3, 79.4), (26, 15)), ('서쪽끝', (2.5, 21.5), (45.3, 74.0), (18, 26)), ('동쪽끝', (58.5, 77.5), (45.3, 74.0), (18, 26))):
        fig = plt.figure(figsize=size); ax = fig.add_axes([0.01, 0.08, 0.98, 0.86])
        plan(ax, P_, fs=19, sw=1.7, numfs=24); ax.set_xlim(*xr); ax.set_ylim(*yr)
        ax.set_title(f'14층 안 {P_} — {nm} 확대', fontsize=30, weight='bold')
        fig.text(0.5, 0.035, LEG, ha='center', fontsize=11, wrap=True)
        fig.savefig(OUT + f'_작업/진행자_안{P_}_{nm}_v2.png', dpi=70); plt.close(fig)
print('ok')
