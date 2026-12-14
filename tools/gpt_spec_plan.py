# ChatGPT 판 명세 — 층 평면 그림(<층>_plan.png, 1080×1920 폰 세로) 그리기: python3 tools/gpt_spec_plan.py 1F 2F …
# 옛 B1~B5 그림(docs/dept/tools/phone.py, matplotlib·shapely)과 같은 꼴을 PIL만으로. 자료 = 게임 본판 dept/<층>.js(방·코어·복도·바닥판) + lab/gpt/spec/<층>_walls_doors.json(문 자리).
# 글꼴 = lab/gpt/a10/B5/src/P.woff2(Pretendard). 위가 북쪽(-z). 2번째 출력 폴더: 환경변수 PLAN_COPY(예: docs/dept/참고/지상층_평면).
import json, os, subprocess, sys, math
from PIL import Image, ImageDraw, ImageFont

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.environ.get('SPEC_OUT') or os.path.join(R, 'lab', 'gpt', 'spec')
COPY = os.environ.get('PLAN_COPY')
FONT = os.path.join(R, 'lab', 'gpt', 'a10', 'B5', 'src', 'P.woff2')


def font(sz, w='Regular'):
    f = ImageFont.truetype(FONT, sz)
    try:
        f.set_variation_by_name(w)
    except Exception:
        pass
    return f


def load(n):
    js = ("global.window=global;const fs=require('fs');eval(fs.readFileSync(%s,'utf8'));"
          "process.stdout.write(JSON.stringify(DEPT_FLOORS[%s]))") % (json.dumps(os.path.join(R, 'dept', n + '.js')), json.dumps(n))
    return json.loads(subprocess.check_output(['node', '-e', js]))


# 칸 색(방 종류) — 옛 그림 범례와 같은 뜻
CAT = {
    'shop': ('#F3E2C7', '매장'), 'fnb': ('#F6C6C6', '식당·카페'), 'food': ('#F4B183', '식품'),
    'service': ('#D9D9D9', '고객 편의'), 'lobby': ('#FCF1C0', '손님 통로·로비'), 'queue': ('#FCF1C0', '손님 통로·로비'),
    'culture': ('#D8CCF0', '영화·문화'), 'outdoor': ('#CFE6C4', '야외·정원'), 'staff': ('#D3DCE3', '직원·사무'),
    'mech': ('#BFC4C8', '설비'), 'store': ('#E3E3E3', '창고'), 'dock': ('#D9CCCA', '하역·물류'), 'wc': ('#B4DFF0', '화장실'),
}
CORE = {'stair': ('#5E6B78', '피난계단'), 'ev': ('#2E4150', '엘리베이터'), 'esc': ('#E07B5F', '에스컬레이터'),
        'shaft': ('#A6A6A6', '설비 샤프트'), 'wc': ('#B4DFF0', '화장실'), 'hall': ('#FCF1C0', '손님 통로·로비'), 'vest': ('#8E9AA6', '부속실(계단 앞)')}
VOID = ('#5A5550', '빈 칸·뚫림·덩어리 윤곽(못 감)')
DOOR = '#C0392B'


def main(n):
    F = load(n)
    W, H = 1080, 1920
    im = Image.new('RGB', (W, H), 'white')
    d = ImageDraw.Draw(im)
    # 범위(바닥판 + 복도)
    pts = [p for pg in F['plate'] for p in pg[0]]
    x0, x1 = min(p[0] for p in pts), max(p[0] for p in pts)
    z0, z1 = min(p[1] for p in pts), max(p[1] for p in pts)
    BX0, BX1, BY0, BY1 = 78, 1006, 360, 1490
    s = min((BX1 - BX0) / (x1 - x0), (BY1 - BY0) / (z1 - z0))
    ox = BX0 + ((BX1 - BX0) - (x1 - x0) * s) / 2
    oy = BY0 + ((BY1 - BY0) - (z1 - z0) * s) / 2
    T = lambda p: (ox + (p[0] - x0) * s, oy + (p[1] - z0) * s)

    def poly(rings, fill, outline=None, width=1, solid=False):
        # 구멍 있는 다각형: 바깥을 칠하고 구멍은 흰색 대신 아래 그림을 살리려고 마스크로
        m = Image.new('L', (W, H), 0)
        md = ImageDraw.Draw(m)
        md.polygon([T(p) for p in rings[0]], fill=255)
        for h in rings[1:]:
            md.polygon([T(p) for p in h], fill=0)
        if solid:  # 고리가 옛 방 둘레를 돌아 나와 자기와 겹침(짝홀 칠하기로 빈 곳) → 둘러싸인 빈 곳 메움
            md.line([T(p) for p in rings[0]] + [T(rings[0][0])], fill=255, width=4)  # 0폭 틈 닫기
            ImageDraw.floodfill(m, (0, 0), 128)
            m = m.point(lambda v: 0 if v == 128 else 255)
        im.paste(Image.new('RGB', (W, H), fill), (0, 0), m)
        if outline:
            for r in rings:
                d.line([T(p) for p in r] + [T(r[0])], fill=outline, width=width)

    # 바닥판(빈 칸 = 연회색), 복도(손님 통로)
    for pg in F['plate']:
        poly(pg, '#E4E4E4')
    for pg in F['corr']['p']:
        poly(pg, '#FCF1C0')
    used = set()
    labels = []
    for r in F['rooms']:
        if r.get('vd'):
            col, nm = VOID
        else:
            col, nm = CAT.get(r['c'], ('#EEEEEE', r['c']))
        used.add((col, nm))
        for pg in r['p']:
            poly(pg, col, '#555555', 1, solid=r['id'].endswith('-C1'))
        labels.append(r)
    for c in F['cores']:
        for q in c['parts']:
            col, nm = CORE.get(q['k'], ('#999999', q['k']))
            used.add((col, nm))
            for pg in q['p']:
                poly(pg, col, '#444444', 1)
    # 바닥판 테두리 다시(위에 덮인 것 위로)
    # (바닥판 바깥 고리에 옛 중정 카페 둘레가 0폭 틈으로 들어 있음 → 중정 안쪽 토막은 빼고 그림)
    inC = lambda p: 279 < p[0] < 321 and -45.5 < p[1] < 15
    for pg in F['plate']:
        for r in pg:
            for i in range(len(r)):
                a, b = r[i], r[(i + 1) % len(r)]
                if inC(a) and inC(b):
                    continue
                d.line([T(a), T(b)], fill='#222222', width=3)
    # 스크린(중정 대형 스크린 등)
    for ft in F.get('features') or []:
        if ft.get('type') == 'screen' and ft.get('pts'):
            d.line([T(p) for p in ft['pts']], fill='#7B3FA0', width=6)
            used.add(('#7B3FA0', '중정 스크린(+%g~+%g m)' % (ft['z_from'], ft['z_to'])))
    # 문(벽·문 명세와 같은 자리)
    wd = json.load(open(os.path.join(OUT, n + '_walls_doors.json'), encoding='utf8'))
    for q in wd['doors']:
        x, y = T((q['x'], q['z']))
        d.rectangle([x - 4, y - 4, x + 4, y + 4], fill=DOOR)

    # 방 이름(넓이에 맞춰 글씨 크기)
    def area_c(ring):
        a = cx = cy = 0
        for i in range(len(ring)):
            p, q = ring[i], ring[(i + 1) % len(ring)]
            k = p[0] * q[1] - q[0] * p[1]
            a += k; cx += (p[0] + q[0]) * k; cy += (p[1] + q[1]) * k
        if abs(a) < 1e-9:
            return 0, ring[0]
        return abs(a) / 2, (cx / (3 * a), cy / (3 * a))

    def inside(ring, x, z):
        ins = False
        j = len(ring) - 1
        for i in range(len(ring)):
            a, b = ring[i], ring[j]
            if (a[1] > z) != (b[1] > z) and x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]:
                ins = not ins
            j = i
        return ins

    placed = []
    def rarea(r):
        return max(area_c(pg[0])[0] for pg in r['p'])
    for r in sorted(labels, key=lambda r: -rarea(r)):
        best = None
        for pg in r['p']:
            a, c = area_c(pg[0])
            if best is None or a > best[0]:
                best = (a, c, pg[0])
        a, c, ring = best
        if a < 12:
            continue
        # 글씨 자리 = 방 안에서 벽에서 가장 먼 점(격자로 찾음, ㄱ자 방도 안에)
        xs = [p[0] for p in ring]; zs = [p[1] for p in ring]
        def edist(x, z):
            m = 1e9
            for i in range(len(ring)):
                a, b = ring[i], ring[(i + 1) % len(ring)]
                vx, vz = b[0] - a[0], b[1] - a[1]
                L = vx * vx + vz * vz
                t = 0 if L == 0 else max(0, min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / L))
                m = min(m, math.hypot(x - a[0] - t * vx, z - a[1] - t * vz))
            return m
        bestp, bd = None, -1
        for gi in range(1, 16):
            for gj in range(1, 16):
                x = min(xs) + (max(xs) - min(xs)) * gi / 16; z = min(zs) + (max(zs) - min(zs)) * gj / 16
                if not inside(ring, x, z):
                    continue
                dd = edist(x, z) - 0.02 * math.hypot(x - c[0], z - c[1])
                if dd > bd:
                    bd, bestp = dd, (x, z)
        if bestp:
            c = bestp
        xs = [p[0] for p in ring]; zs = [p[1] for p in ring]
        bw = (max(xs) - min(xs)) * s
        name = r['n']
        sz = 20 if a > 300 else 17 if a > 80 else 14
        f = font(sz, 'Medium')
        # 폭에 맞게 줄바꿈
        lines, cur = [], ''
        for ch in name:
            if f.getlength(cur + ch) > max(bw - 6, 60) and cur:
                lines.append(cur); cur = ch
            else:
                cur += ch
        lines.append(cur)
        if len(lines) > 3 and '(' in name:
            name = name.split('(')[0]
            lines, cur = [], ''
            for ch in name:
                if f.getlength(cur + ch) > max(bw - 6, 60) and cur:
                    lines.append(cur); cur = ch
                else:
                    cur += ch
            lines.append(cur)
        lines = lines[:3]
        lh = sz + 3
        x, y = T(c)
        tw = max(f.getlength(l) for l in lines)
        box = [x - tw / 2 - 3, y - lh * len(lines) / 2 - 2, x + tw / 2 + 3, y + lh * len(lines) / 2 + 2]
        if any(not (box[2] < b[0] or box[0] > b[2] or box[3] < b[1] or box[1] > b[3]) for b in placed):
            if a < 120:
                continue
        placed.append(box)
        d.rectangle(box, fill='#FFFFFFD0' if False else '#FFFFFF')
        for i, l in enumerate(lines):
            d.text((x - f.getlength(l) / 2, box[1] + 2 + i * lh), l, font=f, fill='#222222')
    # 계단 이름
    fs = font(13, 'Bold')
    for c in F['cores']:
        st = [q for q in c['parts'] if q['k'] == 'stair']
        if not st:
            continue
        a, cc = area_c(st[0]['p'][0][0])
        x, y = T(cc)
        t = '계단 ' + c['id']
        d.text((x - fs.getlength(t) / 2, y - 7), t, font=fs, fill='white')

    # 머리글
    lab = F.get('l') or n
    title = ('지하 ' + lab) if n.startswith('B') else ('지상 ' + lab) if lab.endswith('층') else lab
    d.text((56, 60), title, font=font(78, 'Black'), fill='#111111')
    d.text((56, 160), (F.get('t') or '').replace('"', ''), font=font(30), fill='#444444')
    d.text((56, 222), '바닥 높이 %+.1f m   층고 %g m' % (F['y'], F['h']), font=font(28), fill='#555555')
    d.text((56, 264), '바닥 넓이 {:,} m²'.format(round(F.get('area') or 0)), font=font(28), fill='#555555')
    # 북쪽
    d.text((1000, 255), '북', font=font(24, 'Bold'), fill='#111111')
    d.line([(1012, 336), (1012, 295)], fill='#111111', width=4)
    d.polygon([(1012, 288), (1004, 304), (1020, 304)], fill='#111111')
    # 축척
    by = 1540
    d.text((50, by - 28), '0', font=font(16), fill='#222222')
    for i in range(2):
        d.rectangle([56 + i * 10 * s, by, 56 + (i + 1) * 10 * s, by + 8], fill='#111111' if i == 0 else 'white', outline='#111111')
        d.text((56 + (i + 1) * 10 * s - 8, by - 28), '%d m' % ((i + 1) * 10) if i else '10', font=font(16), fill='#222222')
    # 1층 영화관 설명(안 A)
    note = None
    if n == '1F':
        note = '중정 영화관(안 A, 1층 바닥~4층 바닥 0~+17 m 한 덩어리): IMAX 123석 · 4D 57석 · 리클라이너관 55석(+7.0, 4D관 위) · 영사실 +4.5/+3.1/+9.7. 층 보기 1층 = 지붕 걷어 안이 다 보이게.'
    elif n in ('2F', '3F'):
        note = '가운데 진한 칸 = 중정 영화관 덩어리(1~3층 높이) — 이 층에서는 윤곽만, 사람 못 감.'
    elif n == '4F':
        note = '가운데 = 영화관 지붕 위 마당(+17 m). 남쪽 곡면 보라 선 = 중정 스크린(+18~+30.5 m, 아치 맞은편).'
    if note:
        f = font(19)
        lines, cur = [], ''
        for ch in note:
            if f.getlength(cur + ch) > 960 and cur:
                lines.append(cur); cur = ch
            else:
                cur += ch
        lines.append(cur)
        for i, l in enumerate(lines):
            d.text((56, 1574 + i * 26), l, font=f, fill='#5B2C83')
    # 범례
    items = sorted(used, key=lambda t: t[1])
    items.append((DOOR, '문'))
    f = font(22)
    col_x = [70, 400, 730]
    ly = 1660
    per = math.ceil(len(items) / 3)
    for i, (col, nm) in enumerate(items):
        cx = col_x[i // per]; cy = ly + (i % per) * 38
        if nm == '문':
            d.rectangle([cx + 10, cy + 4, cx + 22, cy + 16], fill=DOOR)
        elif nm.startswith('중정 스크린'):
            d.line([(cx, cy + 10), (cx + 32, cy + 10)], fill=col, width=6)
        else:
            d.rectangle([cx, cy, cx + 32, cy + 20], fill=col, outline='#555555')
        d.text((cx + 46, cy - 4), nm, font=f, fill='#222222')
    d.text((W / 2 - 150, 1888), '진한 테 = 바닥판 바깥 · 위가 북쪽', font=font(18), fill='#888888')
    out = os.path.join(OUT, n + '_plan.png')
    im.save(out, optimize=True)
    if COPY:
        os.makedirs(COPY, exist_ok=True)
        im.save(os.path.join(COPY, n + '_plan.png'), optimize=True)
    print(n, 'ok', out)


if __name__ == '__main__':
    if len(sys.argv) < 2:
        print('python3 tools/gpt_spec_plan.py <층…>'); sys.exit(1)
    for n in sys.argv[1:]:
        main(n)
