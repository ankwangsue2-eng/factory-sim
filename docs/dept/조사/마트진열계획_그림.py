# 마트 진열 계획 그림 2장 + 표(md 조각) 만들기 — 코드 수정 아님(그림·문서용)
import json, random, math, sys
from PIL import Image, ImageDraw, ImageFont

D = json.load(open('/home/claude/ws/scratch_mart/mart.json'))
FB = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
FR = '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
def F(s, b=True): return ImageFont.truetype(FB if b else FR, s)

# ---------- 띠(그림 판) 번호와 품목 색(포장 색, 상표 없음) ----------
BANDS = {
 16: ('생수', 'bot', ['#D6E8EE', '#CFE3EA', '#E4EEF1', '#2F6FB0', '#1F5FA8', '#F2F2F0'], '투명 병 + 파란·흰 뚜껑, 6병 묶음 비닐'),
 17: ('탄산·음료', 'can', ['#C8262C', '#2E8B3E', '#F28C28', '#F2C230', '#23305C', '#B8BCC0', '#7A2E8A'], '캔·페트 — 빨강·초록·주황·노랑·남색·은색'),
 18: ('주스·차·커피', 'box', ['#F39A1E', '#8DBF3F', '#6B2C5F', '#C8352B', '#6B4226', '#2F5A3A', '#C9A24A', '#F2EFE8'], '주스 팩(주황·사과 초록·포도 보라) + 차·커피(갈색·진초록·금색)'),
 19: ('과자', 'bag', ['#D7262E', '#F5C518', '#F07C1E', '#1F64B4', '#3AA04A', '#6A3D9A', '#C9CCCF', '#5A3420', '#E77FA0'], '봉지 과자(아주 밝은 원색·은박) + 초콜릿·비스킷 상자'),
 20: ('라면', 'bag', ['#D1202A', '#D1202A', '#E8641E', '#1E1E1E', '#F2B81C', '#F4F1EA', '#2F8A3A'], '빨강이 가장 많음 + 주황·검정·노랑, 흰 컵라면'),
 21: ('통조림·즉석밥', 'can', ['#B9BBBE', '#F4F2EC', '#C0392B', '#2B5FA0', '#E8B830', '#3A6A3A'], '은색 캔·흰 즉석밥 + 빨강·파랑·노랑 띠'),
 22: ('소스·드레싱·기름', 'bot', ['#B8281F', '#F3EEDC', '#E3B21A', '#3B2414', '#E6D7AE', '#4C7A2E', '#E8C34A', '#A8641E', '#3F5A1E'], '케첩 빨강·마요 흰·머스터드 노랑·굴소스 진갈색·식용유 노랑·참기름 호박·올리브유 진초록'),
 23: ('장류·조미료', 'jar', ['#A8231E', '#7A4A22', '#1C1714', '#C42A22', '#E9B21C', '#F3F1EA', '#2F6B3A'], '고추장 빨간 통·된장 갈색 통·간장 검은 병 + 소금·설탕 흰 봉지'),
 24: ('면·밀가루·쌀', 'sack', ['#F0EBDD', '#E8C060', '#2D5A9E', '#C83A2C', '#EEE8DA', '#A3BF5A', '#B08A5A'], '흰 포대·노란 파스타·연두·갈색 종이 포대'),
 25: ('생활용품', 'box', ['#F5F5F2', '#8EC5E6', '#1F6FC0', '#F08A24', '#3CA050', '#E88AB0', '#7A5AA8', '#C9CCCF'], '휴지 흰+하늘·세제 파랑·주황·초록·분홍 통'),
 26: ('우유·요구르트·치즈', 'milk', ['#2563A8', '#3A8F48', '#D2455A', '#F2CF3A', '#E77FA0', '#F0C040', '#7A4A9A'], '흰 팩 + 파랑·초록 띠, 딸기 분홍·바나나 노랑, 치즈 노랑'),
 27: ('계란·두부·가공육', 'tray', ['#C99A6A', '#D8B48A', '#F3F1E8', '#E3A0A0', '#B8302A', '#8A4A2A', '#3E8A4A'], '계란(갈색 알·회색 받침)·두부(흰+초록 띠)·햄 분홍·소시지 빨강'),
 28: ('샐러드·쌈채소 팩', 'tray', ['#5E9E3A', '#A8C858', '#7A2A3A', '#3E7A2E', '#C8D88A', '#E8A03A'], '투명 팩 속 초록·연두·적상추·당근 주황'),
 29: ('아이스크림', 'box', ['#EE9AB8', '#5A3420', '#F3E6C4', '#8FD3C1', '#2E5FB0', '#D02B2B', '#F2D040'], '분홍·초콜릿·바닐라·민트·파랑·빨강 통'),
 30: ('냉동식품', 'box', ['#C42B24', '#E87A2A', '#222222', '#E9B830', '#F2EFE8', '#1E4E8C', '#3A7A3A'], '만두·피자 빨강·주황·검정 상자 + 냉동 수산 파랑·흰'),
 31: ('채소 결(위에서)', 'veg', ['#9A9A96'], '회색 결(위 절반 잎 다발, 아래 절반 긴 채소) — 꼭짓점 색으로 물들임'),
}
OLD = {6: ('꿀·잼·견과(병조림 띠 6 그대로)', 'jar', ['#7A3A2A', '#C9A04A', '#5E4A2A', '#B5452F', '#D9C9A0', '#4F5A3A']),
       7: ('컷과일 컵(띠 7 그대로)', 'cup', ['#B5452F', '#D98A3A', '#D9B84A', '#6E8F3E', '#8A9A3A', '#7A3A4A', '#C9A04A', '#4F7A3A']),
       8: ('정육·수산 팩(띠 8 그대로)', 'tray', ['#C9CCCA', '#D98A6A', '#B9BDBB', '#E4D6C8', '#9AA3A6', '#9E3B32', '#B8574A', '#A8463A', '#C9806A', '#8E3A30'])}
GOODS = ['#C9574A', '#E4D6B8', '#6F8FA8', '#D9B84A', '#4E8C88', '#B89B6A', '#E9E4DA', '#8A6E55', '#5E8A6A', '#D98A3A', '#9C7E5C', '#F4F1EA']
COLD = ['#F4F1EA', '#E4D6B8', '#D9B84A', '#6F8FA8', '#E9E4DA', '#C9A04A', '#4E8C88', '#F2EAD8']

PRODUCE = {
 '과일(입구 첫 줄)': [('사과', '#B3261E'), ('풋사과', '#9DBB3A'), ('배', '#D8B468'), ('감귤', '#F08A1C'), ('한라봉', '#E9761A'), ('바나나', '#F0CF3A'), ('포도', '#4A2846'), ('샤인머스캣', '#B5C95A'), ('키위', '#7E6034'), ('단감', '#E58A2A'), ('자몽', '#E8603A'), ('레몬', '#EED040'), ('아보카도', '#3E4A22')],
 '열매채소(둘째 줄)': [('토마토', '#C42E1E'), ('방울토마토', '#D63A22'), ('빨강 파프리카', '#C2221A'), ('노랑 파프리카', '#F0B81A'), ('주황 파프리카', '#EE781A'), ('오이', '#3C6A2A'), ('가지', '#3A1C3C'), ('애호박', '#8DB24E'), ('단호박', '#3F5A2A'), ('브로콜리', '#35652A'), ('풋고추', '#2E6A22'), ('옥수수', '#E8C64A')],
 '잎·뿌리채소(셋째 줄)': [('배추', '#CFDDA0'), ('양배추', '#B4CD86'), ('상추', '#62A03C'), ('적상추', '#6E2A36'), ('시금치', '#2C6428'), ('깻잎', '#2F5A26'), ('대파', '#7FA860'), ('무', '#EFEDE2'), ('당근', '#E66E1C'), ('연근', '#D9C8A8'), ('우엉', '#6A4A2E'), ('미나리', '#5A9A3A')],
 '통과일 평대': [('수박', '#2E5A26'), ('멜론', '#C8C98A'), ('참외', '#F0C21E')],
 '흙채소·버섯 평대': [('감자', '#C4A066'), ('양파', '#C4843E'), ('적양파', '#6A2440'), ('고구마', '#8A3448'), ('마늘', '#ECE4D2'), ('생강', '#C8A060'), ('표고', '#6A4A30'), ('새송이', '#E8DCC0'), ('팽이', '#F2EEDC')],
 '프리미엄 과일 냉장': [('딸기', '#D0202C'), ('블루베리', '#2C3766'), ('체리', '#6E0F1E'), ('샤인머스캣', '#B5C95A'), ('망고', '#F0A42A'), ('무화과', '#6A3A4A')],
}

# ---------- 선반마다 무엇이 오는지 (지금 자리 그대로) ----------
def zone(room, r):
    t, x, z, L, Dp, ang, face, pk = r
    if room == 'B1-12': return ('Z', '반찬·델리(그대로)', 5, '#C9A04A')
    if room == 'B1-03': return ('W', '수산 대면 쇼케이스(그대로)', 8, '#6A7A8A')
    if room == 'B1-16':
        if t == 'produce':
            if abs(z + 20.6) < .1: return ('A', '과일(입구 첫 줄)', 'bed', '#C8402A')
            if abs(z + 25.4) < .1: return ('B', '열매채소(둘째 줄)', 'bed', '#D9701E')
            return ('C', '잎·뿌리채소(셋째 줄)', 'bed31', '#5E9A3A')
        if t == 'bin': return ('D', '통과일 평대', 'bed', '#3E6A2E') if abs(z + 27.475) < .1 else ('E', '흙채소·버섯 평대', 'bed', '#A8804A')
        if t == 'cooler' and abs(x - 280.7) < .1:
            if z > -23: return ('F', '컷과일 컵 냉장', 7, '#E0703A')
            if z > -30: return ('G', '샐러드·쌈채소 팩 냉장', 28, '#7AB04A')
            return ('K', '손질 수산 팩 냉장', 8, '#6F8FA8')
        if t == 'cooler' and abs(x - 297.3) < .1:
            if z > -30: return ('H', '프리미엄 과일 냉장', 'bed', '#C0202E')
            return ('I', '계란·두부·콩나물 냉장', 27, '#D8B48A')
        if t == 'cooler': return ('L', '양념육·구이용 냉장', 8, '#9E3B32')
        if t == 'chest' and abs(z + 33.05) < .1: return ('J1', '한우·한돈 포장육(평형)', 8, '#A8232A')
        if t == 'chest': return ('J2', '닭·양념육·햄(평형)', '8/27', '#C9806A')
        if t == 'case': return ('M', '정육 대면 쇼케이스(그대로)', 8, '#7A1E22')
        if t == 'shelf': return ('N', '꿀·잼·견과', 6, '#B07A3A')
        if t == 'gift': return ('O', '과일·한우 선물 세트(그대로)', '-', '#B89B6A')
        if t == 'tasting': return ('-', '시식대', '-', '#8A8A86')
        if t == 'hang': return None
        return ('-', t, '-', '#9A9A96')
    if room == 'B1-17':
        if t == 'gondola':
            col = [305.91, 309.27, 312.63, 315.99].index(min([305.91, 309.27, 312.63, 315.99], key=lambda c: abs(c - x)))
            south = z > -32
            S = [(16, 19), (19, 20), (20, 21), (21, 17)]  # (서쪽 면, 동쪽 면) 남 블록
            N = [(18, 22), (22, 23), (23, 24), (24, 25)]
            w, e = (S if south else N)[col]
            return ('G%d%s' % (col + 1, '남' if south else '북'), '%s | %s' % (BANDS[e][0], BANDS[w][0]), '%d|%d' % (w, e), None, (w, e))
        if t == 'endcap':
            col = [305.91, 309.27, 312.63, 315.99].index(min([305.91, 309.27, 312.63, 315.99], key=lambda c: abs(c - x)))
            b = [16, 19, 20, 17][col] if z > -32 else [22, 23, 24, 25][col]
            return ('E%d%s' % (col + 1, '남' if z > -32 else '북'), '끝 진열(행사) ' + BANDS[b][0], b, BANDS[b][2][0])
        if t == 'cooler':
            if z > -30: return ('P', '냉장 음료·주스', '17/18', '#3A8F48')
            return ('Q', '우유·요구르트·치즈', 26, '#2563A8')
        if t == 'freezer':
            if z > -30: return ('R', '아이스크림', 29, '#EE9AB8')
            return ('S', '냉동식품(만두·피자·수산)', 30, '#C42B24')
        if t == 'shelf' and pk == 'JAR': return ('T', '꿀·잼·수입 식료품(병)', 6, '#B07A3A')
        if t == 'shelf': return ('U', '쌀·잡곡 포대', 24, '#EEE8DA')
        if t == 'impulse': return ('V', '껌·사탕·초콜릿(계산대 옆)', '19', '#F5C518')
        if t == 'checkout': return ('-', '계산대', '-', '#3A3836')
        if t in ('corral', 'baskets'): return ('-', '카트·바구니', '-', '#8A8A86')
        if t == 'hang': return None
    return ('-', t, '-', '#9A9A96')

# ---------- 그림 1: 위에서 본 구역 (광수 폰 화면 방향 = 180° 돌림: 위 = 마켓 입구 쪽) ----------
X0, X1, Z0, Z1 = 263.5, 337.5, -58.5, -12.5
SC = 26
W = int((X1 - X0) * SC); H = int((Z1 - Z0) * SC)
LEG = 760
img = Image.new('RGB', (W + LEG, H + 120), '#F4F1EA'); d = ImageDraw.Draw(img)
def P(x, z):  # 180° 돌림
    return (int((X1 - x) * SC), int((z - Z0) * SC) + 90)
def P2(x, z):
    u, v = P(x, z); return (u, H + 90 - (v - 90) + 0) if False else (u, (H + 180) - v)
# 180° = x 반대 + z 반대 → 위 = z 큰 쪽(-16, 입구)
def Q(x, z): return (int((X1 - x) * SC), int((Z1 - z) * SC) + 90)
d.text((20, 18), '지하1층 마트 진열 계획 — 위에서 본 구역 (광수 폰 화면과 같은 방향: 위 = 마트 입구·계산대 쪽)', font=F(30), fill='#2B2A28')
d.text((20, 56), '선반 자리는 지금 그대로. 색 = 그 선반에 올 물건의 대표 포장 색.  기호 = 오른쪽 표', font=F(22, False), fill='#5A5854')
for rid, rr in D['rooms'].items():
    pts = [Q(p[0], p[1]) for p in rr['poly']]
    d.polygon(pts, fill='#FBFAF6', outline='#8A8780')
    cx = sum(p[0] for p in rr['poly']) / len(rr['poly']); cz = sum(p[1] for p in rr['poly']) / len(rr['poly'])
nm = {'B1-16': '마켓(신선) B1-16', 'B1-17': '마켓(가공식품)·계산대 B1-17', 'B1-12': '반찬·델리 B1-12', 'B1-03': '수산(대면) B1-03'}
for rid, (x, z) in {'B1-16': (290, -45.2), 'B1-17': (310, -45.2), 'B1-12': (330.5, -50.5), 'B1-03': (270, -30)}.items():
    u, v = Q(x, z); d.text((u, v), nm[rid], font=F(22), fill='#5A5854', anchor='mm')
def rect(r):
    t, x, z, L, Dp, ang, face, pk = r
    a = math.radians(ang); ux, uz = math.cos(a), math.sin(a); nx, nz = -uz, ux
    c = [(x + ux * L / 2 * sx + nx * Dp / 2 * sy, z + uz * L / 2 * sx + nz * Dp / 2 * sy) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    return [Q(*p) for p in c], (ux, uz, nx, nz)
used = {}
for room in ('B1-16', 'B1-17', 'B1-12', 'B1-03'):
    for r in D.get(room, []):
        zz = zone(room, r)
        if zz is None: continue
        pts, (ux, uz, nx, nz) = rect(r)
        t, x, z, L, Dp = r[:5]
        if len(zz) == 5:  # 곤돌라: 서·동 반쪽 색
            w, e = zz[4]
            # 긴 쪽 = z(ang 90) → 폭 방향 = x. 서쪽 반(x 작음) / 동쪽 반
            for half, b in ((-1, w), (1, e)):  # 서쪽 반(x 작음)=화면 오른쪽
                xa, xb = (x - Dp / 2, x) if half < 0 else (x, x + Dp / 2)
                q = [Q(xa, z - L / 2), Q(xb, z - L / 2), Q(xb, z + L / 2), Q(xa, z + L / 2)]
                d.polygon(q, fill=BANDS[b][2][0] if b != 16 else '#7FB0D0', outline='#2B2A28')
            u, v = Q(x, z); d.text((u, v), zz[0], font=F(18), fill='#FFFFFF', anchor='mm', stroke_width=3, stroke_fill='#2B2A28')
            used[zz[0]] = zz
            continue
        col = zz[3]
        d.polygon(pts, fill=col, outline='#2B2A28')
        cx = sum(p[0] for p in pts) / 4; cy = sum(p[1] for p in pts) / 4
        if zz[0] != '-':
            d.text((cx, cy), zz[0], font=F(17), fill='#FFFFFF', anchor='mm', stroke_width=3, stroke_fill='#2B2A28')
        used.setdefault(zz[0], zz)
# 입구·출구 표시
for (a, b, txt, colr) in [(280.4, 283.3, '입구', '#2E8B4A'), (304.0, 307.0, '출구', '#C8322A'), (312.6, 315.6, '출구', '#C8322A')]:
    p1 = Q(a, -16.3); p2 = Q(b, -16.3); d.line([p1, p2], fill=colr, width=8); d.text(((p1[0] + p2[0]) / 2, p1[1] - 18), txt, font=F(20), fill=colr, anchor='mm')
# 나침반
cx, cy = 70, 160; d.ellipse([cx - 34, cy - 34, cx + 34, cy + 34], outline='#5A5854', width=2); d.polygon([(cx, cy + 30), (cx - 9, cy + 4), (cx + 9, cy + 4)], fill='#C8322A'); d.text((cx, cy + 46), '북', font=F(18), fill='#C8322A', anchor='mm')
# 범례(오른쪽 표)
lx = W + 20; ly = 100
d.text((lx, ly), '기호 — 무엇이 오나 (띠 = 그림 판 번호)', font=F(24), fill='#2B2A28'); ly += 40
order = ['W', 'Z', 'A', 'B', 'C', 'D', 'E', 'H', 'F', 'G', 'I', 'K', 'J1', 'J2', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V']
for k in order:
    if k not in used: continue
    zz = used[k]; d.rectangle([lx, ly + 4, lx + 28, ly + 26], fill=zz[3], outline='#2B2A28')
    d.text((lx + 38, ly), '%s  %s' % (k, zz[1]), font=F(19, False), fill='#2B2A28'); d.text((lx + 600, ly), '띠 %s' % zz[2], font=F(17, False), fill='#7A7874'); ly += 31
ly += 10; d.text((lx, ly), '곤돌라(양면) — 화면 왼쪽 면 | 오른쪽 면', font=F(22), fill='#2B2A28'); ly += 34
for k in ['G1남', 'G2남', 'G3남', 'G4남', 'G1북', 'G2북', 'G3북', 'G4북']:
    zz = used[k]; w, e = zz[4]
    d.rectangle([lx, ly + 4, lx + 14, ly + 26], fill=BANDS[e][2][0], outline='#2B2A28'); d.rectangle([lx + 14, ly + 4, lx + 28, ly + 26], fill=BANDS[w][2][0] if w != 16 else '#7FB0D0', outline='#2B2A28')
    d.text((lx + 38, ly), '%s  %s' % (k, zz[1]), font=F(19, False), fill='#2B2A28'); ly += 31
ly += 6; d.text((lx, ly), 'E1~E4 남/북 = 곤돌라 끝 진열(행사 — 옆 길과 같은 물건)', font=F(18, False), fill='#5A5854'); ly += 28
d.text((lx, ly), '길 순서(입구→안쪽): 과일 → 채소 → 정육·수산 → 유제품 → 가공 → 계산', font=F(18, False), fill='#5A5854')
img.save('/home/claude/ws/mark/131_마트구역.png')
print('map', img.size)

# ---------- 그림 2: 색 견본 + 선반 줄 미리보기(그림 판 흉내) ----------
def hx(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def shade(c, k): return tuple(max(0, min(255, int(v * k))) for v in c)
def strip(pal, kind, w=900, h=110, seed=1, block=(3, 7)):
    R = random.Random(seed); im = Image.new('RGB', (w, h), (44, 40, 37)); g = ImageDraw.Draw(im)
    for y in range(h): g.line([(0, y), (w, y)], fill=shade((44, 40, 37), .8 + .4 * (1 - y / h)))
    x = 2
    while x < w - 6:
        c = hx(R.choice(pal)); n = R.randint(*block)
        for k in range(n):
            if x >= w - 4: break
            if kind == 'bot':
                bw = R.randint(20, 26); bh = int(h * .82)
                g.rectangle([x, h - 4 - int(bh * .62), x + bw, h - 4], fill=c); g.rectangle([x + bw // 2 - 4, h - 4 - bh, x + bw // 2 + 4, h - 4 - int(bh * .62)], fill=shade(c, .9))
                g.rectangle([x + 2, h - 4 - int(bh * .45), x + bw - 2, h - 4 - int(bh * .25)], fill=(236, 232, 222)); g.line([(x + 3, h - 6), (x + 3, h - 4 - int(bh * .6))], fill=shade(c, 1.25), width=2)
                x += bw + 2
            elif kind == 'can':
                bw = R.randint(20, 24); bh = int(h * .42)
                for j in range(2):
                    y1 = h - 4 - j * (bh + 3); g.rectangle([x, y1 - bh, x + bw, y1], fill=c); g.line([(x + 4, y1 - 1), (x + 4, y1 - bh + 1)], fill=shade(c, 1.3), width=3); g.rectangle([x, y1 - bh, x + bw, y1 - bh + 3], fill=(190, 194, 198))
                x += bw + 2
            elif kind == 'bag':
                bw = R.randint(44, 60); bh = int(h * .8)
                g.rounded_rectangle([x, h - 4 - bh, x + bw, h - 4], 6, fill=c); g.rectangle([x + 6, h - 4 - int(bh * .62), x + bw - 6, h - 4 - int(bh * .44)], fill=(244, 240, 228) if sum(c) < 500 else shade(c, .55)); g.ellipse([x + bw // 2 - 9, h - 4 - int(bh * .38), x + bw // 2 + 9, h - 4 - int(bh * .16)], fill=shade(c, .7) if sum(c) > 300 else (230, 200, 120))
                x += bw + 2
            elif kind == 'jar':
                bw = R.randint(26, 34); bh = int(h * .5)
                g.rectangle([x, h - 4 - bh, x + bw, h - 4], fill=c); g.rectangle([x + 2, h - 4 - bh - 6, x + bw - 2, h - 4 - bh], fill=(200, 60, 40) if c == hx('#1C1714') else (196, 170, 90)); g.rectangle([x + 2, h - 4 - int(bh * .7), x + bw - 2, h - 4 - int(bh * .35)], fill=(236, 230, 214))
                x += bw + 2
            elif kind == 'sack':
                bw = R.randint(56, 70); bh = int(h * .62)
                g.rounded_rectangle([x, h - 4 - bh, x + bw, h - 4], 8, fill=c); g.rectangle([x + 8, h - 4 - int(bh * .6), x + bw - 8, h - 4 - int(bh * .4)], fill=shade(c, .6)); x += bw + 3
            elif kind == 'milk':
                bw = R.randint(24, 30); bh = int(h * .78)
                g.rectangle([x, h - 4 - bh + 8, x + bw, h - 4], fill=(242, 240, 234)); g.polygon([(x, h - 4 - bh + 8), (x + bw, h - 4 - bh + 8), (x + bw // 2, h - 4 - bh)], fill=(232, 230, 224)); g.rectangle([x, h - 4 - int(bh * .55), x + bw, h - 4 - int(bh * .25)], fill=c); x += bw + 2
            elif kind == 'tray':
                bw = R.randint(60, 76); bh = int(h * .26)
                for j in range(3):
                    y1 = h - 4 - j * (bh + 3); g.rectangle([x, y1 - bh, x + bw, y1], fill=(40, 40, 38)); g.rectangle([x + 3, y1 - bh + 3, x + bw - 3, y1 - 2], fill=c); g.line([(x + 3, y1 - bh + 3), (x + bw - 3, y1 - bh + 3)], fill=(232, 236, 236), width=2)
                x += bw + 2
            elif kind == 'cup':
                bw = R.randint(32, 38); bh = int(h * .4)
                for j in range(2):
                    y1 = h - 4 - j * (bh + 3); g.rectangle([x, y1 - bh, x + bw, y1], fill=c); g.rectangle([x, y1 - bh, x + bw, y1 - bh + 4], fill=(240, 240, 236))
                x += bw + 2
            else:  # box
                bw = R.randint(34, 46); bh = int(h * R.uniform(.45, .85))
                st = max(1, (h - 8) // (bh + 3))
                for j in range(st):
                    y1 = h - 4 - j * (bh + 3); g.rectangle([x, y1 - bh, x + bw, y1], fill=c); g.line([(x + bw - 3, y1 - bh), (x + bw - 3, y1)], fill=shade(c, .82), width=3)
                    if bw > 18: g.rectangle([x + 4, y1 - int(bh * .62), x + bw - 6, y1 - int(bh * .44)], fill=(240, 236, 226) if sum(c) < 520 else shade(c, .55))
                x += bw + 2
    return im
def bed(items, w=900, h=110, seed=1, r=10, long=False):
    R = random.Random(seed); im = Image.new('RGB', (w, h), (138, 107, 80)); g = ImageDraw.Draw(im)
    x = 0; seg = w // len(items)
    for i, (n, c) in enumerate(items):
        c = hx(c); x0 = i * seg
        g.rectangle([x0 + 2, 2, x0 + seg - 2, h - 2], fill=shade(c, .55))
        for k in range(int(seg * h / (r * r * 2.2))):
            cx = x0 + 4 + R.random() * (seg - 8); cy = 4 + R.random() * (h - 8)
            if long:
                g.line([(cx - 14, cy - 4), (cx + 14, cy + 4)], fill=shade(c, R.uniform(.8, 1.15)), width=7)
            else:
                rr = r * R.uniform(.85, 1.1); g.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=shade(c, R.uniform(.82, 1.08))); g.ellipse([cx - rr * .5, cy - rr * .6, cx - rr * .1, cy - rr * .2], fill=shade(c, 1.25))
        g.text((x0 + seg / 2, h - 12), n, font=F(15), fill='#FFFFFF', anchor='mm', stroke_width=3, stroke_fill='#2B2A28')
    return im
rows = []
rows.append(('지금(바꾸기 전) — 과자·라면·음료 모두 같은 색 묶음(GOODS 12색)', strip(GOODS, 'bag', seed=3, block=(1, 4)), None))
rows.append(('지금(바꾸기 전) — 냉장·냉동 같은 색 묶음(COLD 8색)', strip(COLD, 'milk', seed=4, block=(1, 4)), None))
for b in range(16, 31):
    nmb, kind, pal, desc = BANDS[b]
    rows.append(('띠 %d  %s — %s' % (b, nmb, desc), strip(pal, kind, seed=b * 7), pal))
for b, (nmb, kind, pal) in OLD.items():
    rows.append(('띠 %d  %s' % (b, nmb), strip(pal, kind, seed=b * 5), pal))
for k, items in PRODUCE.items():
    longv = False
    rows.append(('청과 — %s (상자 2칸씩 같은 품목, 품목마다 실제 색)' % k, bed(items[:9], seed=len(k), r=7 if '프리미엄' in k else (16 if '통과일' in k else 10)), [c for _, c in items]))
rows.append(('청과 — 긴 채소 결(띠 31 아래 절반: 대파·당근·오이·우엉)', bed([('대파', '#7FA860'), ('당근', '#E66E1C'), ('오이', '#3C6A2A'), ('우엉', '#6A4A2E'), ('애호박', '#8DB24E'), ('가지', '#3A1C3C')], seed=99, long=True), None))
RH = 110 + 64; WW = 1500
im = Image.new('RGB', (WW, 120 + RH * len(rows)), '#F4F1EA'); g = ImageDraw.Draw(im)
g.text((20, 20), '지하1층 마트 색 견본 — 품목별 실제 포장 색(상표·글자 없음) + 선반 한 줄 미리보기', font=F(30), fill='#2B2A28')
g.text((20, 62), '미리보기는 그림 판(dept_food.js txData)이 그릴 모양을 흉내 낸 것 — 실제 3D 화면 아님', font=F(20, False), fill='#7A4A2A')
y = 110
for title, st, pal in rows:
    g.text((20, y), title, font=F(20), fill='#2B2A28')
    im.paste(st, (20, y + 34))
    if pal:
        for i, c in enumerate(pal[:13]):
            xx = 940 + (i % 7) * 76; yy = y + 34 + (i // 7) * 56
            g.rectangle([xx, yy, xx + 66, yy + 30], fill=c, outline='#5A5854'); g.text((xx + 33, yy + 42), c, font=F(13, False), fill='#5A5854', anchor='mm')
    y += RH
im.save('/home/claude/ws/mark/131_마트색견본.png')
print('swatch', im.size)
# 표 내보내기
out = []
for room in ('B1-16', 'B1-17', 'B1-12'):
    for r in D[room]:
        zz = zone(room, r)
        if zz is None or zz[0] == '-': continue
        out.append((zz[0], room, r[0], r[1], r[2], r[3], zz[1], zz[2]))
json.dump(out, open('/home/claude/ws/scratch_mart/table.json', 'w'), ensure_ascii=False)
