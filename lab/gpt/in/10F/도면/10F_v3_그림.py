# 10층 v3 그림 — 전체(지금 → v1 번호) 1 + 확대 4 + 고를 것 2 → 도면/ + /home/claude/review/10F_v3/
import json, os, shutil, textwrap, copy, sys
from shapely.geometry import Polygon, box
from shapely.geometry import LineString
from shapely.ops import unary_union
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP, Rectangle, Circle, Arc, Ellipse
matplotlib.rcParams['font.family'] = 'Noto Sans CJK KR'
DIR = '/home/claude/factory-sim/lab/gpt/in/10F/도면/'; REV = '/home/claude/review/10F_v3/'; os.makedirs(REV, exist_ok=True)
OLD = json.load(open(DIR + '_보관/10F_v2_안.json')); D = json.load(open(DIR + '10F_v3_안.json')); C = json.load(open(DIR + '10F_v3_검사결과.json')); NOW = json.load(open(DIR + '10F_지금.json'))
def pg(p): return Polygon(p) if isinstance(p[0][0], (int, float)) else unary_union([Polygon(q) for q in p])
FILL = dict(book='#F0E3CF', art='#FBE0D8', music='#E9DDEB', pet='#DDEBDA', cafe='#FCE8D2', kitchen='#E6E1D6', staff='#E3E6EA', rest='#DDE3EE', store='#D5D9DE', wc='#9FD3D8', corridor='#FBF6E4', bridge='#DCEBF5')
NAME = {'페이지뜰(서점)': '페이지뜰 — 서점 {a}㎡\n읽는 자리 7 + 휠체어 1', '아트박스(문구)': '아트박스\n문구 {a}㎡', '율솔마루(취미·악기)': '율솔마루\n악기 {a}㎡', '보리꼬순(반려동물 용품)': '보리꼬순\n반려동물 용품 {a}㎡', '꼬리구름 펫라운지(용품·미용)': '꼬리구름 펫라운지\n용품 + 미용 {a}㎡',
        '포옹정원(반려동물 카페)': '포옹정원\n반려카페', '카페 주방': '카페\n주방', '직원 뒷방(서)': '직원 뒷방', '직원 뒷방(동)': '직원 뒷방', '짧은 휴게(서)': '직원\n짧은 휴게', '짧은 휴게(동)': '직원\n짧은 휴게', '아트박스 창고': '문구\n창고', '율솔마루 창고': '악기\n창고', '꼬리구름 창고': '미용\n창고',
        '장애인·가족 화장실 1(서)': '장애인\n화장실', '장애인·가족 화장실 2(동)': '장애인\n화장실', '손님 복도(서)': '손님 길', '손님 복도(동)': '손님 길', '아치 다리': '아치 다리 15 m (걷는 폭 3 m)'}
LP = {'페이지뜰(서점)': (11.0, 53.66), '아트박스(문구)': (9.0, 37.1), '율솔마루(취미·악기)': (30.75, 71.9), '보리꼬순(반려동물 용품)': (71.0, 37.1), '꼬리구름 펫라운지(용품·미용)': (69.0, 53.75), '포옹정원(반려동물 카페)': (49.1, 71.3), '카페 주방': (49.6, 75.9), '직원 뒷방(서)': (10.4, 60.6), '직원 뒷방(동)': (70.6, 61.2),
      '짧은 휴게(서)': (7.05, 69.3), '짧은 휴게(동)': (72.95, 69.3), '아트박스 창고': (5.4, 62.1), '꼬리구름 창고': (74.6, 62.1), '율솔마루 창고': (13.2, 61.2), '장애인·가족 화장실 1(서)': (13.5, 56.6), '장애인·가족 화장실 2(동)': (66.5, 56.35), '손님 복도(서)': (13.5, 47.6), '손님 복도(동)': (66.5, 47.6), '아치 다리': (40, 63.7)}
def T(ax, x, y, s, fs, c='#0D2A4A', w='bold', bg=True, z=30, **k):
    ax.text(x, y, s, fontsize=fs, ha='center', va='center', color=c, weight=w, zorder=z, clip_on=True, linespacing=1.05, bbox=dict(fc='white', ec='none', alpha=.82, pad=.3) if bg else None, **k)
def poly_(ax, g, fc, ec='#333', lw=.8, z=1, **k):
    for q in ([g] if g.geom_type == 'Polygon' else g.geoms): ax.add_patch(MP(list(q.exterior.coords), closed=True, fc=fc, ec=ec, lw=lw, zorder=z, **k))
CORE = lambda n, c: {'stair': '계단 ' + c['id'] + ('\n10층이 꼭대기' if c.get('꼭대기층') == 10 else ''), 'vest': '비상\n승강장' if '승강장' in n else '부속실', 'esc': '에스컬\n레이터', 'shaft': '배관', 'wc': n[:2] + '\n화장실', 'hall': 'EV 홀',
                     'ev': ('직원 EV' if '직원' in n else '화물 EV' if '화물' in n else '비상용\nEV' if '비상' in n else '고객 EV')}[c['kind']]
SH = {'shelf': '', 'bookw': '', 'count': '계산대', 'isle': '', 'flat': '', 'gui': '', 'rack': '', 'window': '', 'tub': '목욕대', 'gtable': '미용대', 'cage': '대기 칸', 'piano': '피아노', 'banq': '붙박이 의자', 'recy': '분리수거', 'bin': '배변', 'cook': '인덕션', 'cold': '냉장고', 'sink': '개수대', 'work': '작업대', 'binroom': '배변 장', 'kiosk': '안내', 'capsule': '뽑기', 'konsole': '책 콘솔 + 바', 'case': ''}
def plan(ax, xr, yr, fs, sw=1, DD=D, flab=False, num=0, fire=False, now=False, names=True):
    ins = lambda x, y: xr[0] <= x <= xr[1] and yr[0] <= y <= yr[1]
    poly_(ax, pg(DD['판']), '#8A8A8A', 'none', z=.4)
    for n, c in DD['코어'].items(): poly_(ax, pg(c['poly']), {'hall': '#F6E3BC', 'wc': '#9FD3D8', 'stair': '#C9C9C9', 'esc': '#C5D3DC'}.get(c['kind'], '#B4B4B4'))
    for n, r in DD['칸'].items():
        for q in ([r['poly']] if isinstance(r['poly'][0][0], (int, float)) else r['poly']): poly_(ax, Polygon(q), FILL[r['kind']], ec='none', z=1.1)
    for x in (15, 61):      # 에스컬레이터 두 줄(교차형)
        for k in range(2):
            ax.add_patch(Rectangle((x + .2 + k * 1.9, 32.6), 1.7, 11.8, fc='#8FA3B0', ec='#333', lw=.8, zorder=2))
            for j in range(1, 24): ax.plot([x + .35 + k * 1.9, x + 1.75 + k * 1.9], [32.6 + j * .49] * 2, color='#5C6F7B', lw=.6, zorder=2.1)
    for n, p in DD['배관칸'].items(): poly_(ax, pg(p['poly']), '#9A9A9A', z=2, hatch='xx')
    if fire:
        for q in DD['비움']:
            if '에스컬' in q['name'] or '다리' in q['name'] and '끝' in q['name']: b = q['box']; ax.add_patch(Rectangle(b[:2], b[2] - b[0], b[3] - b[1], fc='#FFF3A0', ec='none', alpha=.55, zorder=1.5))
    if now:
        for o in NOW['가구']: poly_(ax, Polygon(o['poly']), '#B9A98F' if o['src'] != 'support20' else '#C88', lw=.4, z=4)
    else:
        for o in DD['objs']:
            x0, y0, x1, y1 = o['box']; k = o['kind']; cx, cy, w, h = (x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0
            if not ins(cx, cy): continue
            if k in ('chair', 'stool', 'table_r', 'plant'): ax.add_patch(Circle((cx, cy), min(w, h) / 2, fc='#4F7A3A' if k == 'plant' else o['col'], ec='k', lw=.4, zorder=5))
            elif k == 'wheel': ax.add_patch(Rectangle((x0, y0), w, h, fc=(1, 1, 1, .35), ec='#1565C0', lw=1 * sw, ls='--', zorder=5.5)); T(ax, cx, cy, '휠', fs * .6, '#1565C0', bg=False, z=6)
            elif k == 'turn': ax.add_patch(Circle((cx, cy), .75, fc='none', ec='#1565C0', lw=.8 * sw, ls='--', zorder=5))
            elif k in ('ext', 'fire'): ax.add_patch(Rectangle((x0, y0), w, h, fc=o['col'], ec='k', lw=.5, zorder=14)); ax.add_patch(Circle((cx, cy), .15, fc=o['col'], ec='white', lw=.5, zorder=14.1))
            elif k in ('exitsign', 'guide'): ax.add_patch(Rectangle((x0, y0), w, h, fc='#1E9E55', ec='none', zorder=14))
            elif k == 'cart': ax.add_patch(Rectangle((x0, y0), w, h, fc='none', ec='#555', lw=1 * sw, ls=':', zorder=5)); T(ax, cx, cy, '대차', fs * .42, '#333', 'normal', bg=False, z=6) if flab else None
            elif k == 'drain': ax.add_patch(Rectangle((x0, y0), w, h, fc=o['col'], ec='none', zorder=4.4))
            elif k == 'hangsign': ax.add_patch(Rectangle((x0, y0), w, h, fc='#FFD54F', ec='#222', lw=.8, zorder=16)); T(ax, cx, y1 + .3, '매단 안내판', fs * .42, '#5A3D00', z=16) if flab else None
            elif k == 'shopsign': ax.add_patch(Rectangle((x0, y0), w, h, fc='#B8860B', ec='none', zorder=12.5))
            elif k == 'mesh': ax.add_patch(Rectangle((x0, y0), w, h, fc='#37474F', ec='none', zorder=9))
            elif k in ('fframe', 'meshdoor'): ax.add_patch(Rectangle((x0, y0), w, h, fc='#8C3B3B' if k == 'fframe' else '#37474F', ec='none', zorder=13.2 if k == 'fframe' else 5))
            elif k == 'fpocket': ax.add_patch(Rectangle((x0, y0), w, h, fc='#C62828', ec='k', lw=.8, zorder=13))
            elif k == 'hood': ax.add_patch(Rectangle((x0, y0), w, h, fc='none', ec='#C2185B', lw=1.2 * sw, ls='--', zorder=7))
            elif k == 'rug': ax.add_patch(Rectangle((x0, y0), w, h, fc=o['col'], ec='none', zorder=3))
            elif k in ('toilet', 'stall'):
                ax.add_patch(Rectangle((x0, y0), w, h, fc='#EFEBE3', ec='#555', lw=.5, zorder=4.5)); ax.add_patch(Ellipse((cx + (.4 if o.get('face') == 'W' else -.4) * (k == 'stall'), cy), .5, .34, fc='white', ec='#555', lw=.5, zorder=4.6))
            else:
                hl = o.get('new') and num
                ax.add_patch(Rectangle((x0, y0), w, h, fc=o['col'], ec='#C2185B' if hl else '#222', lw=(1.3 if hl else .5) * sw, zorder=4.5))
            if flab and k not in ('ext', 'fire', 'exitsign', 'guide', 'sign', 'wheel', 'turn', 'chair', 'stool', 'plant', 'rug', 'grab', 'urinal', 'screen', 'toilet', 'stall', 'gate', 'gpart', 'cart', 'drain', 'hangsign', 'shopsign', 'mesh', 'fpocket', 'fframe', 'meshdoor', 'hood', 'lounge', 'table', 'table_r') and w * h > .11 and not o.get('src') == 'wc13':
                s = o.get('what') if k in ('shelf', 'bookw', 'gui', 'isle', 'flat', 'rack', 'window', 'slim') else SH.get(k, '')
                if k == 'sink' and o['room'] != '카페 주방': s = '정수기·싱크' if '정수기' in o['label'] else ''
                if k == 'sink' and '손 씻는' in o['label'] and o['room'] == '카페 주방': s = '손'
                if k[:5] == 'bench': s = '벤치'
                if k == 'case' and '포장' in o['label']: s = '포장 선반'
                if s and '키링' in s: s = '키링'
                if s and '산책 줄' in s: s = '산책 줄'
                if k == 'sofa2': s = '소파'
                s = (s or '').split('(')[0]
                if s: T(ax, cx, cy, s, fs * (.44 if len(s) < 6 else .36), 'white' if k in ('bin', 'binroom', 'kiosk', 'piano') else '#222', 'normal', bg=False, z=9, rotation=90 if h > w * 1.15 else 0)
    for w in DD['walls']:
        if w['kind'] == 'door': continue
        xs, ys = zip(*(w.get('pts') or [w['a'], w['b']]))
        c, l = {'glass_court': ('#1565C0', 5), 'glass_shop': ('#42A5F5', 3), 'wall_ext': ('#6E6E6E', 6), 'rail': ('#1565C0', 3)}.get(w['kind'], ('#111', 1.6)); ax.plot(xs, ys, color=c, lw=l * sw, solid_capstyle='butt', zorder=11)
    for w in DD['walls']:
        if w['kind'] == 'door' and now and w.get('new') and w['typ'] == 'fire': ax.plot([w['a'][0], w['b'][0]], [w['a'][1], w['b'][1]], color='#111', lw=1.6 * sw, zorder=11)
        if w['kind'] != 'door' or (now and w.get('new') and w['typ'] != 'auto'): continue
        if w['typ'] == 'bridge' and '셔터' in w['label']: ax.plot([w['a'][0], w['b'][0]], [w['a'][1], w['b'][1]], color='#E65100', lw=4 * sw, ls=(0, (2, 1)), zorder=13); continue
        (ax_, ay), (bx, by) = w['a'], w['b']; op = w['typ'] == 'open' or now and w['typ'] == 'auto'
        ax.plot([ax_, bx], [ay, by], color='#FFB74D' if op else ('#1E88E5' if w['typ'] in ('auto', 'inner') else '#D32F2F'), lw=4 * sw, solid_capstyle='butt', zorder=13)
        if w['typ'] == 'auto' and w.get('o') and not now:      # 문짝이 밀려 들어가는 자리(옅은 파랑)
            L = w.get('문짝', w['w'] / 2) + (.05 if w.get('겹침', 1) > 1 else 0)
            for sg, e in ((-1, w['a']), (1, w['b'])): ax.plot([e[0], e[0] + (sg * L if w['o'] == 'h' else 0)], [e[1], e[1] + (sg * L if w['o'] == 'v' else 0)], color='#0D47A1', lw=1.5 * sw, ls=':', zorder=13.5)
        if w.get('swing'):
            r = w['w'] / 2 if w['double'] else w['w']; dirv = {'N': (0, 1), 'S': (0, -1), 'E': (1, 0), 'W': (-1, 0)}[w['swing']]
            for h, o_ in ([(w['a'], w['b']) if w.get('hinge', 'a') == 'a' else (w['b'], w['a'])] if not w['double'] else [(w['a'], w['b']), (w['b'], w['a'])]):
                import math
                a0 = math.degrees(math.atan2(o_[1] - h[1], o_[0] - h[0])) % 360; a1 = math.degrees(math.atan2(dirv[1], dirv[0])) % 360
                t1, t2 = (a0, a1) if (a1 - a0) % 360 < 180 else (a1, a0); ax.add_patch(Arc(h, 2 * r, 2 * r, theta1=t1, theta2=t2, color='#D32F2F', lw=1 * sw, ls='--', zorder=13))
    for q in (DD['소방'].get('셔터') or []) if not now else []:
        ax.plot([q['a'][0], q['b'][0]], [q['a'][1], q['b'][1]], color='#E65100', lw=2.6 * sw, ls=(0, (4, 2)), zorder=12)
    if fire:
        for q in DD['소방']['S'] if fire == 'all' else []:
            if ins(*q['p']): ax.plot(*q['p'], 'x', ms=2.6 * sw, mew=.8, color='#D32F2F', zorder=8)
        for key, m_, c_ in (('비상조명', 's', '#F9A825'), ('시각경보기', '^', '#7B1FA2')):
            for q in (DD['소방'].get(key) or []) if fire == 'all' else []:
                if ins(*q['p']): ax.plot(q['p'][0] + (.35 if m_ == '^' else -.35), q['p'][1], m_, ms=4 * sw, color=c_, zorder=8)
        for q in DD['소방']['D'] if fire == 'all' else []:
            if ins(*q['p']): ax.plot(*q['p'], 'o', ms=3.4 * sw, mfc='none', mew=.9, color='#1565C0', zorder=8)
        for q in DD['환기']:
            if ins(*q['p']): ax.add_patch(Rectangle((q['p'][0] - .12, q['p'][1] - .12), .24, .24, fc='#B2EBF2', ec='#00838F', lw=1 * sw, zorder=15, hatch='||'))
    if names:
        for n, r in DD['칸'].items():
            x, y = LP.get(n, (0, 0))
            if ins(x, y): T(ax, x, y, (NAME.get(n, n) if not now else NAME.get(n, n).split('\n읽는')[0].replace(' + 미용', '')).format(a=round(r['면적'])), fs * (.62 if r['kind'] in ('wc', 'store', 'rest', 'staff', 'kitchen') else .9))
        for n, c in DD['코어'].items():
            p = pg(c['poly']).representative_point(); y = p.y
            if c['kind'] == 'hall': p = Polygon([(p.x - .1, 0), (p.x + .1, 0), (p.x, 1)]).centroid; y = 71.2; 
            x = p.x + (0 if c['kind'] != 'hall' else (-.7 if p.x < 40 else .7))
            if c['kind'] == 'wc': y = 69.3 if False else 66.35
            if ins(x, y): T(ax, x, y, CORE(n, c), fs * .56, '#222', 'normal', bg=c['kind'] in ('hall', 'wc', 'esc'))
        for x, s in ((16.4, '창가 라운지\n12석 + 휠체어 1'), (63.6, '창가 라운지\n12석 + 휠체어 1')):
            if ins(x, 28.3): T(ax, x, 27.45, s, fs * .6)
        if ins(40, 50): T(ax, 40, 45, '중정 (뚫림)', fs * 1.4, '#999', bg=False)
        if ins(69.6, 58.0): T(ax, 67.0, 58.2, '미용실(천장까지 유리 벽)', fs * .5) if not now and DD.get('미용실') else None
        if ins(40, 71): T(ax, 40, 71, '아치 (바깥, 뚫림)', fs * 1.1, '#999', bg=False)
    if num:
        for ch in DD['바뀐곳']:
            x, y = ch['pos']
            if ins(x, y): ax.text(x, y, str(ch['n']), fontsize=num, ha='center', va='center', color='white', weight='bold', zorder=40, clip_on=True, bbox=dict(boxstyle='circle,pad=.22', fc='#C2185B', ec='white', lw=1.4))
    ax.set_xlim(*xr); ax.set_ylim(*yr); ax.set_aspect('equal'); ax.set_xticks([]); ax.set_yticks([])
    for s in ax.spines.values(): s.set_visible(False)
LEG = '파랑 = 중정 유리 · 하늘 = 매장 앞 유리 · 회색 굵은 선 = 막힌 돌 외벽 · 빨강 = 문(점선 = 열리는 쪽) · 파랑 짧은 선 = 유리 자동문 · 주황 = 트인 입구\n빨강 점 = 소화기·소화전 · 노랑 점 = 주방용 소화기 · 초록 = 유도등 · 파랑 점선 = 휠체어 · 분홍 테두리 = 새로 넣은 것 · 노랑 바닥 = 비워 두는 곳 · 청록 네모 = 배기구\n주황 점선 = 방화셔터 내려오는 줄 · 금색 = 매장 간판 · 노랑 띠 = 천장 매단 안내판 · 파랑 점선 = 자동문 문짝이 밀려가는 자리 · 진빨강 = 방화문 틀·고정 방화 유리벽'
def save(fig, n, dpi=75):
    fig.savefig(DIR + n, dpi=dpi); shutil.copy(DIR + n, REV + n); plt.close(fig)
if __name__ == '__main__':
    # 전체
    fig = plt.figure(figsize=(30, 33)); ax = fig.add_axes([.005, .275, .99, .69]); plan(ax, (2.5, 77.5), (22.5, 79), 17, 1.1, num=20)
    fig.text(.5, .972, '10층 v3 — 서쪽 서점·문구·악기 / 동쪽 반려동물  (위 = 북, 사람 0명)', ha='center', fontsize=36, weight='bold')
    fig.text(.5, .238, LEG, ha='center', fontsize=16, linespacing=1.5)
    fig.text(.03, .215, 'v2에서 고친 곳 (도안팀 재검토 84점 합격, 남은 지적)', fontsize=26, weight='bold', color='#C2185B')
    for i, ch in enumerate(D['바뀐곳']): fig.text(.03 + (i // 6) * .5, .192 - (i % 6) * .024, f"{ch['n']}. {ch['t']}", fontsize=18.5, weight='bold')
    s = D['자리']; V = C['값']
    fig.text(.03, .05, f"자리 {sum(s.values())}석(손님 {sum(v for k, v in s.items() if '짧은 휴게' not in k)} · 직원 {sum(v for k, v in s.items() if '짧은 휴게' in k)}) + 휠체어 {sum(D['휠체어'].values())}   |   계단까지 가장 먼 곳 {V['계단까지 걸어서 가장 먼(m, 50 이하, 다리 안 씀)']} m   |   소화기까지 {V['소화기까지 걸어서 가장 먼(m, 20 이하)']} m\n"
             f"가구 {sum(q['개수'] for q in D['종류표'].values())}개, 모양 {len(D['종류표'])}가지를 되풀이   |   검사 {len(C['문제'])}가지, 문제 {C['합계']}건", fontsize=21, weight='bold', color='#1B5E20', linespacing=1.5, va='center')
    save(fig, '10F_v3_전체.png', 66)
    for fn, ti, xr, yr, sz in (('서점', '페이지뜰(서점) · 뒷방 · 창고', (3.6, 20.4), (45.8, 63.2), (17, 20)), ('미용실', '꼬리구름(용품 + 미용실) · 뒷방', (59.6, 76.4), (45.8, 63.2), (17, 20)),
                              ('다리_카페_악기', '악기 · 아치 다리 · 반려동물 카페 · EV 홀', (22.6, 57.4), (60.2, 78.4), (30, 18.5)), ('문구_용품', '아트박스(문구)  |  보리꼬순(반려동물 용품) · 에스컬레이터', None, None, (28, 22))):
        fig = plt.figure(figsize=sz)
        if xr is None:
            for j, x in enumerate(((3.6, 20.4), (59.6, 76.4))): plan(fig.add_axes([.005 + j * .5, .1, .49, .84]), x, (23, 48.6), 19, 1.7, flab=True, num=22, fire=True)
        else: plan(fig.add_axes([.01, .1, .98, .84]), xr, yr, 21, 1.8, flab=True, num=24, fire=True)
        fig.suptitle('10층 v3 확대 — ' + ti, fontsize=26, weight='bold', y=.985); fig.text(.5, .012, LEG.replace(' · 노랑 바닥', '\n노랑 바닥'), ha='center', fontsize=10.5, linespacing=1.4)
        save(fig, f'10F_v3_확대_{fn}.png', 64)
    def only(fig, n, dpi): fig.savefig(DIR + n, dpi=dpi); plt.close(fig)      # 도안팀용(광수 폴더엔 안 넣음)
    fig = plt.figure(figsize=(30, 25)); plan(fig.add_axes([.005, .06, .99, .88]), (2.5, 77.5), (22.5, 79), 14, 1.3, fire='all')
    fig.suptitle('10층 v3 소방 — 빨강 × 스프링클러 · 파랑 ○ 감지기 · 노랑 ■ 비상조명 · 보라 ▲ 시각경보기 · 주황 점선 방화셔터 · 빨강 점 소화기·소화전 · 초록 유도등', fontsize=22, weight='bold', y=.97); only(fig, '10F_v3_소방.png', 66)
    fig = plt.figure(figsize=(22, 11.5))
    for j, x in enumerate(((3.6, 23.4), (56.6, 76.4))): plan(fig.add_axes([.005 + j * .5, .03, .49, .9]), x, (62.4, 76.8), 15, 1.6, flab=True, fire=True)
    fig.suptitle('10층 v3 확대 — 화장실 · 짧은 휴게 · 계단 A·B (왼쪽 = 서, 오른쪽 = 동)', fontsize=24, weight='bold'); only(fig, '10F_v3_확대_북쪽끝.png', 64)
    # ===== 고를 것 1: 여행 매장 =====
    N2 = copy.deepcopy(D); R = '꼬리구름 펫라운지(용품·미용)'
    sys.argv = ['x']; B_ = lambda k, w, x0, y0, x1, y1, c: dict(room=R, label=w, what=w, kind=k, box=[x0, y0, x1, y1], h=1, col=c)
    N2['objs'] = [o for o in N2['objs'] if o['room'] != R or o['kind'] in ('ext', 'exitsign', 'count')]
    N2['objs'] = [o for o in N2['objs'] if not (o['kind'] == 'shopsign' and o.get('shop') == R)]; N2['미용실'] = None
    ad = N2['objs'].append
    for i in range(9): ad(B_('shelf', ['여행 가방', '여행 가방', '여행 가방', '배낭', '배낭', '목베개', '파우치', '우산', '여행 책'][i], 71.55, 49.55 + .9 * i, 71.95, 50.45 + .9 * i, '#B7C7D3'))
    for i in range(2): ad(B_('shelf', '기내용 소품', 69.42 + .9 * i, 49.05, 70.32 + .9 * i, 49.45, '#B7C7D3'))
    for i in range(5): ad(B_('shelf', '큰 여행 가방', 65.95 + .9 * i, 59.15, 66.85 + .9 * i, 59.55, '#B7C7D3'))
    for x, y in ((66.75, 52.2), (67.95, 52.2), (69.15, 52.2)): ad(B_('flat', '여행 가방', x, y, x + 1.2, y + .8, '#E3CFA6'))
    ad(B_('isle', '작은 가방', 69.55, 55.2, 70.25, 56.4, '#DCC9A8')); ad(B_('isle', '작은 가방', 69.55, 56.4, 70.25, 57.6, '#DCC9A8'))
    N2['walls'] = [dict(kind='wall', a=[70.55, 59.6], b=[71.45, 59.6])] + [w for w in N2['walls'] if w.get('typ') != 'inner' and w.get('to') != '꼬리구름 미용' and not (w.get('typ') == 'auto' and w.get('to') == R)] + [dict(kind='door', typ='open', a=[65.5, 52.39], b=[65.5, 54.19], w=1.8, double=False)]
    N2['환기'] = [q for q in N2['환기'] if q['room'] != R]
    N2['칸'][R]['kind'] = 'staff'
    fig = plt.figure(figsize=(22, 17))
    for j, (dd, t_, s_) in enumerate(((D, '가 — 지금 그대로 (v3)', '꼬리구름 = 반려동물 용품 + 미용·목욕\n층 이름에서 "여행"만 뺌'), (N2, '나 — 여행 매장으로 바꿈', '여행 가방·소품 매장(이름은 새로 지음)\n미용·목욕은 없어짐, 용품은 보리꼬순만\n도안팀 의견: 냄새·소리 걱정이 없어 이쪽이 깔끔'))):
        ax = fig.add_axes([.01 + j * .5, .14, .48, .74]); old = NAME[R]
        if j: NAME[R] = '여행 가방·소품\n(새 매장) 63㎡'; LP[R] = (68.6, 53.75)
        plan(ax, (64.6, 76.2), (48, 60.6), 24, 1.9, DD=dd, flab=True); NAME[R] = old
        ax.set_title(t_, fontsize=34, weight='bold', color='#2E7D32' if not j else '#C2185B'); fig.text(.25 + j * .5, .085, s_, ha='center', va='center', fontsize=25, weight='bold')
    fig.suptitle('고를 것 1 — 층 이름엔 "여행"이 있는데 여행 매장이 없어요', fontsize=38, weight='bold', y=.975)
    save(fig, '10F_v3_고를것1_여행매장.png', 62)
    # ===== 고를 것 2: 다리 문 =====
    N3 = copy.deepcopy(D)
    for x in (32.85, 47.15): N3['walls'].append(dict(kind='door', typ='auto', a=[x, 62.2], b=[x, 65.2], w=3.0, double=False))
    fig = plt.figure(figsize=(22, 20))
    for j, (dd, t_, s_) in enumerate(((D, '가 — 불막이만 (v3 — 셔터 + 옆 방화문)', '평소 셔터는 천장 속이라 활짝 트임. 겨울 바람이 매장 쪽으로 들어옴'), (N3, '나 — 셔터·방화문 + 유리 자동문', '파랑 = 사람 올 때만 열리는 유리문. 바람·비 막음, 문을 하나 더 지나감 (도안팀 추천)'))):
        ax = fig.add_axes([.01, .53 - j * .47, .98, .36]); plan(ax, (26.5, 53.5), (60.6, 67.2), 26, 2.4, DD=dd, fire=False)
        if j:
            for x in (32.85, 47.15): ax.plot([x, x], [62.2, 65.2], color='#1E88E5', lw=13, zorder=20)
        ax.set_title(t_, fontsize=34, weight='bold', color='#2E7D32' if not j else '#C2185B'); fig.text(.5, .505 - j * .47, s_, ha='center', fontsize=25, weight='bold')
    fig.suptitle('고를 것 2 — 바깥 다리 양 끝에 어떤 문을 달까요', fontsize=38, weight='bold', y=.98)
    save(fig, '10F_v3_고를것2_다리문.png', 62)
    # ===== v1 ↔ v2 (도안팀용) =====
    for fn, ti, xr, yr, k, sz in (('뒷방', '동쪽 뒷방', (64.6, 76.4), (54.6, 63), 22, (26, 11)), ('카페', '반려동물 카페 · 다리 끝', (43.8, 51.4), (61, 73.5), 22, (20, 18))):
        fig = plt.figure(figsize=sz)
        for j, dd in enumerate((OLD, D)):
            ax = fig.add_axes([.01 + j * .5, .02, .48, .87]); plan(ax, xr, yr, k, 1.7, DD=dd, flab=True, fire=True); ax.set_title(('v2', 'v3')[j], fontsize=30, weight='bold', color=('#D32F2F', '#2E7D32')[j])
        fig.suptitle(f'10층 {ti} — 같은 자리 v2 · v3', fontsize=32, weight='bold', y=.985); only(fig, f'10F_v3_전후_{fn}.png', 60)
