# 마트 진열 계획 2판(회의 반영) — 그림 2장: 131_마트구역(위에서, 구역 색·이름 크게) · 131_마트색견본(지금 vs 바꾼 뒤, 위에서 본 느낌)
# 코드 수정 아님. 입력: mart.json(dept_food.js TAB + 576~584줄 고침 반영)
import json, random, math
from PIL import Image, ImageDraw, ImageFont
D = json.load(open('/home/claude/ws/scratch_mart/mart.json'))
FB = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'; FR = '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
def F(s, b=True): return ImageFont.truetype(FB if b else FR, s)
def hx(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def sh(c, k): return tuple(max(0, min(255, int(v * k))) for v in c)

# ---------- 품목 → (이름, 위에서 본 모양, 색) — 회의 반영 색 ----------
CAT = {
 'water': ('생수', 'cap', ['#D6E8EE', '#CFE3EA', '#E4EEF1', '#2F6FB0', '#1F5FA8', '#5AA8DC']),
 'soda': ('탄산·음료', 'cantop', ['#C8262C', '#2E8B3E', '#F28C28', '#F2C230', '#23305C', '#7A2E8A', '#3AA0C8']),
 'juice': ('주스·차·커피', 'boxtop', ['#F39A1E', '#8DBF3F', '#6B2C5F', '#E8C34A', '#6B4226', '#2F5A3A', '#C9A24A']),
 'snack': ('과자', 'bagtop', ['#F5C518', '#F2B21C', '#F07C1E', '#E8641E', '#F2D040', '#F5C518', '#F07C1E', '#F2B21C', '#1F64B4', '#3AA04A', '#C9CCCF', '#5A3420', '#E77FA0']),
 'ramen': ('라면', 'ramen', ['#D1202A', '#C41A24', '#D1202A', '#B81820', '#D1202A', '#E8641E', '#1E1E1E', '#F2B81C']),
 'can': ('통조림·즉석밥', 'packtop', ['#2B5FA0', '#C0392B', '#E8B830', '#B9BBBE', '#3A6A3A', '#E8803A', '#F4F2EC']),
 'gim': ('김·건어물', 'bagtop', ['#1E3A2A', '#2F5A3A', '#C9A24A', '#D8C8A0', '#B8302A', '#E8DCC0']),
 'sauce': ('소스·드레싱·기름', 'cap', ['#B8281F', '#F3EEDC', '#E3B21A', '#3B2414', '#4C7A2E', '#E8C34A', '#A8641E', '#3F5A1E', '#2D5A9E', '#E8803A']),
 'jang': ('장류·조미료', 'jartop', ['#A8231E', '#8E2A1C', '#7A4A22', '#6A3A1E', '#1C1714', '#C8A060', '#F3F1EA']),
 'noodle': ('면·파스타·밀가루', 'sacktop', ['#E8C060', '#F2CF3A', '#2D5A9E', '#C83A2C', '#F0EBDD', '#3E8A4A', '#E8803A']),
 'rice': ('쌀·잡곡', 'sacktop', ['#A3BF5A', '#3E8A4A', '#C83A2C', '#C9A24A', '#EEE8DA', '#B08A5A']),
 'living': ('생활용품', 'boxtop', ['#8EC5E6', '#8EC5E6', '#5AA8DC', '#1F6FC0', '#F08A24', '#3CA050', '#E88AB0', '#7A5AA8', '#F5F5F2']),
 'liquor': ('주류(맥주·소주)', 'cantop', ['#2E8B3E', '#3A9A4A', '#C9A24A', '#F2C230', '#23305C', '#C8262C', '#B8BCC0']),
 'dairy': ('우유·요구르트·치즈', 'milktop', ['#2563A8', '#3A8F48', '#D2455A', '#F2CF3A', '#E77FA0', '#F0C040', '#7A4A9A']),
 'impcheese': ('수입 치즈·햄', 'traytop', ['#F0C040', '#E8A030', '#E3A0A0', '#B8302A', '#C9A24A', '#F3E6C4']),
 'egg': ('계란·두부·가공육', 'traytop', ['#C99A6A', '#D8B48A', '#F3F1E8', '#E3A0A0', '#B8302A', '#3E8A4A']),
 'salad': ('샐러드·쌈채소', 'traytop', ['#5E9E3A', '#A8C858', '#7A2A3A', '#3E7A2E', '#C8D88A', '#E8A03A']),
 'cutfruit': ('컷과일 컵', 'cuptop', ['#D0202C', '#F0A42A', '#B5C95A', '#F0CF3A', '#E8603A', '#8DBF3F']),
 'ice': ('아이스크림', 'tubtop', ['#EE9AB8', '#5A3420', '#F3E6C4', '#8FD3C1', '#2E5FB0', '#D02B2B', '#F2D040']),
 'frozen': ('냉동식품', 'boxtop', ['#C42B24', '#E87A2A', '#222222', '#E9B830', '#F2EFE8', '#1E4E8C', '#3A7A3A']),
 'meat': ('한우·한돈 포장육', 'traytop', ['#A8232A', '#B8303A', '#C9505A', '#D88A84', '#9E3B32']),
 'meat2': ('닭·양념육·햄', 'traytop', ['#E8C0A0', '#B8574A', '#8E3A30', '#E3A0A0', '#C9806A']),
 'fish': ('손질 수산', 'traytop', ['#F08050', '#EDEBE5', '#6A7A8A', '#E87A5A', '#B8A890']),
 'honey': ('꿀·잼·수입 식료품', 'jartop', ['#C9A04A', '#7A3A2A', '#B5452F', '#E8B830', '#4F5A3A', '#D9C9A0']),
 'flower': ('꽃·제철 행사', 'flower', ['#E8607A', '#F2C230', '#F08A24', '#C8262C', '#F3F1EA', '#9A6AC8', '#E77FA0']),
}
# 청과 품목(상자 2칸씩) — 어두운 색 연속 금지(포도 옆 바나나, 가지 옆 노랑 파프리카, 수박 옆 반쪽 단면)
PROD = {
 'A': ('과일', [('사과', '#B3261E'), ('바나나', '#F0CF3A'), ('포도', '#4A2846'), ('감귤', '#F08A1C'), ('풋사과', '#9DBB3A'), ('배', '#D8B468'), ('한라봉', '#E9761A'), ('샤인머스캣', '#B5C95A'), ('레몬', '#EED040'), ('키위', '#7E6034'), ('단감', '#E58A2A'), ('자몽', '#E8603A'), ('흰 트레이 딸기', 'TRAY#D0202C'), ('선물 상자', 'GIFT#B3261E')]),
 'B': ('열매채소', [('토마토', '#C42E1E'), ('애호박', '#8DB24E'), ('노랑 파프리카', '#F0B81A'), ('가지', '#3A1C3C'), ('주황 파프리카', '#EE781A'), ('오이', '#3C6A2A'), ('방울토마토', '#D63A22'), ('옥수수', '#E8C64A'), ('브로콜리', '#35652A'), ('빨강 파프리카', '#C2221A'), ('단호박', '#3F5A2A'), ('풋고추', '#2E6A22')]),
 'C': ('잎·뿌리채소', [('배추', '#CFDDA0'), ('당근', '#E66E1C'), ('시금치', '#2C6428'), ('무', '#EFEDE2'), ('적상추', '#6E2A36'), ('양배추', '#B4CD86'), ('대파', '#7FA860'), ('연근', '#D9C8A8'), ('상추', '#62A03C'), ('우엉', '#6A4A2E'), ('미나리', '#5A9A3A'), ('깻잎', '#2F5A26')]),
 'D': ('수박·멜론', [('수박', '#2E5A26'), ('수박 반쪽', 'HALF#D8333A'), ('멜론', '#C8C98A'), ('참외', '#F0C21E'), ('수박 반쪽', 'HALF#D8333A'), ('수박', '#2E5A26')]),
 'E': ('감자·양파·버섯', [('감자', '#C4A066'), ('적양파', '#6A2440'), ('마늘', '#ECE4D2'), ('양파', '#C4843E'), ('표고', '#6A4A30'), ('새송이', '#E8DCC0'), ('고구마', '#8A3448'), ('팽이', '#F2EEDC'), ('생강', '#C8A060')]),
 'H': ('프리미엄 과일', [('딸기', '#D0202C'), ('블루베리', '#2C3766'), ('망고', '#F0A42A'), ('체리', '#6E0F1E'), ('딸기', '#D0202C'), ('샤인머스캣', '#B5C95A'), ('무화과', '#6A3A4A'), ('망고', '#F0A42A')]),
}
LONG = {'대파', '당근', '우엉', '오이', '애호박', '가지', '옥수수', '풋고추'}
LEAF = {'시금치', '적상추', '상추', '미나리', '깻잎', '브로콜리'}

# ---------- 선반 → 구역 ----------
COLS = [305.91, 309.27, 312.63, 315.99]
AISLE_S = ['water', 'snack', 'ramen', ('can', 'gim'), 'soda']    # 길1~5 남 블록 (길4: 3번 동쪽=통조림, 4번 서쪽=김·건어물)
AISLE_N = ['juice', 'sauce', 'jang', 'noodle', 'liquor']
def faces(col, south):
    A = AISLE_S if south else AISLE_N
    def pick(a, side):
        v = A[a]
        if isinstance(v, tuple): return v[0] if side == 'E' else v[1]
        return v
    return pick(col, 'W'), pick(col + 1, 'E')  # (서쪽 면 = 길 col, 동쪽 면 = 길 col+1)
def zone(room, r):
    t, x, z, L, Dp = r[:5]; pk = r[7]
    if room == 'B1-16':
        if t == 'produce': return 'A' if abs(z + 20.6) < .1 else 'B' if abs(z + 25.4) < .1 else 'C'
        if t == 'bin': return 'D' if abs(z + 27.475) < .1 else 'E'
        if t == 'cooler' and abs(x - 280.7) < .1: return 'cutfruit' if z > -23 else 'salad' if z > -30 else 'fish'
        if t == 'cooler' and abs(x - 297.3) < .1: return 'H' if z > -30 else 'egg'
        if t == 'cooler': return 'meat2'
        if t == 'chest': return 'meat' if abs(z + 33.05) < .1 else 'meat2'
        if t == 'case': return 'case'
        if t == 'shelf': return 'flower'
        if t == 'gift': return 'gift'
        return None
    if room == 'B1-17':
        col = min(range(4), key=lambda i: abs(COLS[i] - x))
        if t == 'gondola': return ('G', faces(col, z > -32))
        if t == 'endcap': return (AISLE_S if z > -32 else AISLE_N)[col + 1] if not isinstance((AISLE_S if z > -32 else AISLE_N)[col + 1], tuple) else 'can'
        if t == 'cooler': return 'soda' if z > -30 else ('impcheese' if z < -39.5 else 'dairy')
        if t == 'freezer': return 'ice' if z > -30 else 'frozen'
        if t == 'shelf': return 'honey' if pk == 'JAR' else 'rice'
        if t == 'impulse': return 'snack'
        if t == 'checkout': return 'checkout'
        return None
    return None
ZC = {'A': '#C8402A', 'B': '#E07A1E', 'C': '#5E9A3A', 'D': '#2E6A2E', 'E': '#A8804A', 'H': '#C0202E', 'case': '#7A1E22', 'gift': '#C9A24A', 'checkout': '#3A3836'}
def zcol(k):
    if k in ZC: return ZC[k]
    return CAT[k][2][0] if k != 'water' else '#5AA8DC'
ZN = {'A': '과일', 'B': '열매채소', 'C': '잎·뿌리채소', 'D': '수박·멜론', 'E': '감자·양파·버섯', 'H': '프리미엄 과일', 'case': '정육 대면', 'gift': '선물 세트', 'checkout': '계산대'}
def zname(k): return ZN.get(k) or CAT[k][0]

# ---------- 그림 1: 위에서 본 구역 (폰 화면 방향 = 180° 돌림, 위 = 입구·계산대) ----------
X0, X1, Z0, Z1 = 278.6, 321.4, -45.2, -14.6
SC = 44; W = int((X1 - X0) * SC); H = int((Z1 - Z0) * SC); TOP = 120
img = Image.new('RGB', (W + 40, H + TOP + 60), '#F4F1EA'); d = ImageDraw.Draw(img)
def Q(x, z): return (int((X1 - x) * SC) + 20, int((Z1 - z) * SC) + TOP)
d.text((24, 18), '지하1층 마트 — 무엇을 어디에 (위에서 본 그림, 광수 폰 화면과 같은 방향)', font=F(40), fill='#2B2A28')
d.text((24, 70), '선반 자리는 지금 그대로 · 색 = 그 자리 물건의 대표 포장 색 · 위 = 마트 입구·계산대 쪽', font=F(26, False), fill='#5A5854')
for rid in ('B1-16', 'B1-17'):
    d.polygon([Q(*p) for p in D['rooms'][rid]['poly']], fill='#FBFAF6', outline='#8A8780')
def corners(r):
    t, x, z, L, Dp, ang = r[:6]; a = math.radians(ang); ux, uz = math.cos(a), math.sin(a); nx, nz = -uz, ux
    return [(x + ux * L / 2 * sx + nx * Dp / 2 * sy, z + uz * L / 2 * sx + nz * Dp / 2 * sy) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
labels = {}
for room in ('B1-16', 'B1-17'):
    for r in D[room]:
        k = zone(room, r)
        if k is None: continue
        t, x, z, L, Dp = r[:5]
        if isinstance(k, tuple):
            w, e = k[1]
            for (xa, xb, kk) in ((x - Dp / 2, x, w), (x, x + Dp / 2, e)):
                d.polygon([Q(xa, z - L / 2), Q(xb, z - L / 2), Q(xb, z + L / 2), Q(xa, z + L / 2)], fill=zcol(kk), outline='#2B2A28')
            continue
        d.polygon([Q(*p) for p in corners(r)], fill=zcol(k), outline='#2B2A28')
        labels.setdefault(k, []).append((x, z))
def tag(x, z, txt, size=26, fill='#2B2A28', bg='#FFFFFF'):
    u, v = Q(x, z); bb = d.textbbox((u, v), txt, font=F(size), anchor='mm'); d.rounded_rectangle([bb[0] - 8, bb[1] - 5, bb[2] + 8, bb[3] + 5], 8, fill=bg, outline='#2B2A28', width=2); d.text((u, v), txt, font=F(size), fill=fill, anchor='mm')
# 신선 이름(구역 가운데)
for k, (x, z) in {'A': (289.0, -20.6), 'B': (289.0, -25.4), 'C': (289.0, -29.35), 'D': (291.1, -27.48), 'E': (286.8, -31.22), 'meat': (289.0, -33.05), 'meat2': (289.0, -36.9), 'case': (290.6, -41.4)}.items():
    tag(x, z, zname(k) if k != 'meat2' else '닭·양념육·햄', 28 if k in 'ABC' else 24)
tag(297.3, -23.2, '프리미엄 과일', 22); tag(297.3, -35.8, '계란·두부', 22)
tag(280.7, -20.8, '컷과일', 22); tag(280.7, -26.0, '샐러드', 22); tag(280.7, -36.2, '손질 수산', 22)
tag(294.5, -17.6, '꽃·제철 행사', 22); tag(283.1, -39.6, '선물', 20); tag(296.4, -42.6, '양념육', 20)
# 가공 — 길 이름(통로 가운데)
ax = [304.15, 307.59, 310.95, 314.31, 317.62]
for i in range(5):
    for south, zc in ((True, -28.7), (False, -36.7)):
        v = (AISLE_S if south else AISLE_N)[i]
        txt = '통조림 | 김' if isinstance(v, tuple) else CAT[v][0].split('(')[0]
        txt = {'주스·차·커피': '주스·커피', '소스·드레싱·기름': '소스·기름', '장류·조미료': '장류', '면·파스타·밀가루': '면·파스타', '통조림·즉석밥': '통조림'}.get(txt, txt)
        tag(ax[i], zc, txt, 22)
tag(302.7, -26.0, '냉장 음료', 20); tag(302.7, -36.0, '우유·치즈', 20); tag(302.7, -40.3, '수입 치즈·햄', 18)
tag(319.25, -25.0, '아이스크림', 20); tag(319.25, -34.6, '냉동식품', 20)
tag(311.4, -43.0, '쌀·잡곡', 20); tag(306.4, -43.2, '꿀·잼', 20); tag(311.0, -20.25, '계산대 6', 22, '#FFFFFF', '#3A3836'); tag(311.0, -22.0, '껌·사탕', 18)
tag(310.95, -25.8, '끝 진열 = 행사(옆 길 물건)', 18, '#5A5854', '#F4F1EA')
for (a, b, txt, c) in [(280.4, 283.3, '입구', '#2E8B4A'), (304.0, 307.0, '출구', '#C8322A'), (312.6, 315.6, '출구', '#C8322A')]:
    p1, p2 = Q(a, -16.3), Q(b, -16.3); d.line([p1, p2], fill=c, width=10); d.text(((p1[0] + p2[0]) / 2, p1[1] - 24), txt, font=F(28), fill=c, anchor='mm')
u, v = Q(290, -44.6); d.text((u, v + 30), '마켓(신선)', font=F(30), fill='#5A5854', anchor='mm')
u, v = Q(310, -44.6); d.text((u, v + 30), '마켓(가공식품)·계산대', font=F(30), fill='#5A5854', anchor='mm')
cx, cy = W - 30, TOP + 60; d.ellipse([cx - 30, cy - 30, cx + 30, cy + 30], outline='#5A5854', width=2); d.polygon([(cx, cy + 26), (cx - 8, cy + 4), (cx + 8, cy + 4)], fill='#C8322A'); d.text((cx, cy - 44), '북 ↓', font=F(20), fill='#C8322A', anchor='mm')
img.save('/home/claude/ws/mark/131_마트구역.png'); print('map', img.size)

# ---------- 위에서 본 느낌 그리기(그림 판 흉내 — 실제 3D 아님) ----------
GOODS = ['#C9574A', '#E4D6B8', '#6F8FA8', '#D9B84A', '#4E8C88', '#B89B6A', '#E9E4DA', '#8A6E55', '#5E8A6A', '#D98A3A', '#9C7E5C', '#F4F1EA']
COLD = ['#F4F1EA', '#E4D6B8', '#D9B84A', '#6F8FA8', '#E9E4DA', '#C9A04A', '#4E8C88', '#F2EAD8']
FRUIT = ['#B5452F', '#D98A3A', '#D9B84A', '#6E8F3E', '#8A9A3A', '#7A3A4A', '#C9A04A', '#4F7A3A']
MEAT = ['#9E3B32', '#B8574A', '#A8463A', '#C9806A', '#8E3A30']
CW, CH = 620, 120
def bg(g, c=(52, 48, 44)):
    g.rectangle([0, 0, CW, CH], fill=c)
def now_top(pal, seed):  # 지금 띠 10: 평평한 칸 + 앞뒤 3줄, 1~4개씩
    R = random.Random(seed); im = Image.new('RGB', (CW, CH)); g = ImageDraw.Draw(im); bg(g); x = 2
    while x < CW - 10:
        c = hx(R.choice(pal)); n = R.randint(1, 4)
        for _ in range(n):
            w = R.randint(36, 76)
            if x + w > CW - 2: w = CW - 2 - x
            if w < 6: break
            g.rectangle([x, 4, x + w - 2, CH - 4], fill=c)
            for q in range(3): g.rectangle([x + 2, 6 + q * (CH - 8) // 3, x + w - 4, 4 + (q + 1) * (CH - 8) // 3 - 3], fill=sh(c, .92))
            x += w
    return im
def now_bed(seed):
    R = random.Random(seed); im = Image.new('RGB', (CW, CH), (138, 107, 80)); g = ImageDraw.Draw(im)
    for i in range(10):
        c = hx(FRUIT[(i * 2 + 3) % 8]); x0 = i * CW // 10; g.rectangle([x0 + 2, 2, x0 + CW // 10 - 2, CH - 2], fill=sh(c, .6))
        for k in range(26):
            cx, cy = x0 + 6 + R.random() * (CW // 10 - 12), 6 + R.random() * (CH - 12); r = 9; g.ellipse([cx - r, cy - r, cx + r, cy + r], fill=sh(c, R.uniform(.8, 1.05)))
    return im
def now_charcoal():
    im = Image.new('RGB', (CW, CH), (43, 45, 48)); g = ImageDraw.Draw(im); g.rectangle([0, CH - 14, CW, CH], fill=(220, 210, 190))
    for x in range(0, CW, 70): g.rectangle([x + 3, CH - 12, x + 60, CH - 2], fill=hx(COLD[(x // 70) % 8]))
    return im
def top(kind, pal, seed, block=(3, 6)):
    R = random.Random(seed); im = Image.new('RGB', (CW, CH)); g = ImageDraw.Draw(im); bg(g); x = 3
    while x < CW - 8:
        c = hx(R.choice(pal)); n = R.randint(*block); k = R.uniform(.92, 1.08)
        for _ in range(n):
            if x >= CW - 8: break
            cc = sh(c, k)
            if kind in ('cap', 'cantop', 'tubtop', 'cuptop', 'ramen', 'jartop'):
                r = {'cap': 11, 'cantop': 10, 'tubtop': 17, 'cuptop': 14, 'ramen': 15, 'jartop': 15}[kind]; step = 2 * r + 3
                for row in range(CH // step):
                    cy = 4 + r + row * step + (r if (x // step) % 2 and kind == 'cap' else 0) % 3
                    if cy + r > CH - 2: break
                    cxx = x + r
                    if kind == 'cap':
                        g.ellipse([cxx - r, cy - r, cxx + r, cy + r], fill=sh(cc, .85) if sum(cc) > 600 else (214, 228, 234)); g.ellipse([cxx - r * .45, cy - r * .45, cxx + r * .45, cy + r * .45], fill=cc if sum(cc) < 600 else (47, 111, 176))
                    elif kind == 'cantop':
                        g.ellipse([cxx - r, cy - r, cxx + r, cy + r], fill=cc); g.ellipse([cxx - r * .72, cy - r * .72, cxx + r * .72, cy + r * .72], fill=(196, 200, 204)); g.ellipse([cxx - 3, cy - 5, cxx + 3, cy - 1], outline=(120, 124, 128), width=2)
                    elif kind == 'ramen':
                        if R.random() < .18: g.ellipse([cxx - r, cy - r, cxx + r, cy + r], fill=(244, 241, 234)); g.ellipse([cxx - r * .6, cy - r * .6, cxx + r * .6, cy + r * .6], fill=cc)
                        else: g.rounded_rectangle([cxx - r, cy - r, cxx + r, cy + r], 4, fill=cc); g.rectangle([cxx - r + 4, cy - 3, cxx + r - 4, cy + 3], fill=(244, 236, 220) if sum(cc) < 450 else sh(cc, .6))
                    else:
                        g.ellipse([cxx - r, cy - r, cxx + r, cy + r], fill=cc); g.ellipse([cxx - r * .55, cy - r * .55, cxx + r * .55, cy + r * .55], outline=sh(cc, 1.25), width=2)
                x += 2 * {'cap': 11, 'cantop': 10, 'tubtop': 17, 'cuptop': 14, 'ramen': 15, 'jartop': 15}[kind] + 3
            elif kind == 'bagtop':
                w = R.randint(40, 52); g.rounded_rectangle([x, 5, x + w, CH - 5], 8, fill=cc)
                for yy in (10, CH - 14): g.line([(x + 4, yy), (x + w - 4, yy)], fill=sh(cc, .7), width=3)
                g.rectangle([x + 8, CH // 2 - 9, x + w - 8, CH // 2 + 9], fill=(244, 238, 226) if sum(cc) < 520 else sh(cc, .62)); x += w + 3
            elif kind == 'packtop':
                w = R.randint(46, 58); g.rectangle([x, 5, x + w, CH - 5], fill=cc)
                for q in range(3):
                    for p in range(2): g.ellipse([x + 6 + p * (w // 2), 12 + q * 34, x + p * (w // 2) + w // 2 - 2, 12 + q * 34 + w // 2 - 8], fill=(190, 194, 198) if R.random() < .33 else sh(cc, .82))
                x += w + 3
            elif kind == 'sacktop':
                w = R.randint(54, 66); g.rounded_rectangle([x, 5, x + w, CH - 5], 10, fill=cc); g.rectangle([x + 4, CH // 2 - 8, x + w - 4, CH // 2 + 8], fill=(244, 238, 226) if sum(cc) < 600 else hx(R.choice(['#3E8A4A', '#C83A2C', '#C9A24A']))); x += w + 4
            elif kind == 'milktop':
                w = R.randint(22, 28)
                for row in range(3):
                    y0 = 5 + row * 38; g.rectangle([x, y0, x + w, y0 + 34], fill=(242, 240, 234)); g.line([(x + w // 2, y0 + 2), (x + w // 2, y0 + 32)], fill=(200, 198, 192), width=2); g.rectangle([x, y0 + 26, x + w, y0 + 34], fill=cc)
                x += w + 3
            elif kind == 'traytop':
                w = R.randint(58, 72)
                for row in range(2):
                    y0 = 5 + row * 56; g.rectangle([x, y0, x + w, y0 + 52], fill=(36, 36, 34)); g.rectangle([x + 4, y0 + 4, x + w - 4, y0 + 48], fill=cc); g.line([(x + 8, y0 + 10), (x + w - 14, y0 + 10)], fill=(236, 240, 240), width=3)
                    g.rectangle([x + w - 22, y0 + 34, x + w - 6, y0 + 44], fill=(244, 240, 228))
                x += w + 3
            elif kind == 'flower':
                w = R.randint(40, 50)
                for q in range(9):
                    fx, fy = x + R.random() * w, 8 + R.random() * (CH - 16); r = R.randint(6, 10); g.ellipse([fx - r, fy - r, fx + r, fy + r], fill=hx(R.choice(pal))); g.ellipse([fx - 2, fy - 2, fx + 2, fy + 2], fill=(240, 220, 120))
                g.line([(x + w // 2, CH - 4), (x + w // 2, CH - 20)], fill=(70, 120, 60), width=4); x += w + 3
            else:  # boxtop
                w = R.randint(36, 50); g.rectangle([x, 5, x + w, CH - 5], fill=cc); g.rectangle([x, 5, x + w, CH - 5], outline=sh(cc, .72), width=2); g.rectangle([x + 5, CH // 2 - 10, x + w - 5, CH // 2 + 6], fill=(244, 238, 226) if sum(cc) < 520 else sh(cc, .62)); x += w + 3
    # 0.6~1.2 m 조각마다 밝기 ±8 % + 테두리 선(3D 회의 '있으면 좋음')
    px = im.load(); xs = 0
    while xs < CW:
        wseg = R.randint(130, 250); k = R.uniform(.92, 1.08)
        for xx in range(xs, min(CW, xs + wseg)):
            for yy in range(CH): p = px[xx, yy]; px[xx, yy] = sh(p, k)
        xs += wseg
    g.rectangle([0, 0, CW - 1, CH - 1], outline=(200, 196, 188), width=3)
    return im
def bed_new(items, seed, r=10):
    R = random.Random(seed); im = Image.new('RGB', (CW, CH), (138, 107, 80)); g = ImageDraw.Draw(im); n = len(items); sw = CW / n
    for i, (nm, c) in enumerate(items):
        x0 = int(i * sw); x1 = int((i + 1) * sw)
        if c.startswith('TRAY'):
            c = hx(c[4:]); g.rectangle([x0 + 2, 2, x1 - 2, CH - 2], fill=(150, 120, 90))
            for row in range(2):
                for col in range(2):
                    a = x0 + 5 + col * (x1 - x0 - 6) // 2; b = 5 + row * 56; g.rectangle([a, b, a + (x1 - x0 - 6) // 2 - 4, b + 50], fill=(246, 246, 242))
                    for q in range(6): cx, cy = a + 8 + R.random() * ((x1 - x0) // 2 - 22), b + 8 + R.random() * 34; g.ellipse([cx - 6, cy - 6, cx + 6, cy + 6], fill=c)
        elif c.startswith('GIFT'):
            c = hx(c[4:]); g.rectangle([x0 + 2, 2, x1 - 2, CH - 2], fill=(150, 120, 90))
            g.rectangle([x0 + 6, 8, x1 - 6, CH - 8], fill=(236, 226, 206)); g.rectangle([(x0 + x1) // 2 - 4, 8, (x0 + x1) // 2 + 4, CH - 8], fill=(184, 155, 106)); g.rectangle([x0 + 6, CH // 2 - 4, x1 - 6, CH // 2 + 4], fill=(184, 155, 106))
        elif c.startswith('HALF'):
            c = hx(c[4:]); g.rectangle([x0 + 2, 2, x1 - 2, CH - 2], fill=(110, 86, 64))
            for q in range(3):
                cx, cy = x0 + (x1 - x0) / 2, 22 + q * 38; rr = 20; g.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=(46, 90, 38)); g.ellipse([cx - rr + 3, cy - rr + 3, cx + rr - 3, cy + rr - 3], fill=(240, 236, 210)); g.ellipse([cx - rr + 6, cy - rr + 6, cx + rr - 6, cy + rr - 6], fill=c)
                for s in range(5): g.ellipse([cx - 10 + s * 5, cy - 2 + (s % 2) * 5, cx - 8 + s * 5, cy + 1 + (s % 2) * 5], fill=(30, 20, 18))
        else:
            c = hx(c); g.rectangle([x0 + 2, 2, x1 - 2, CH - 2], fill=sh(c, .5))
            if nm in LONG:
                for k in range(int((x1 - x0) * CH / 120)): cx, cy = x0 + 6 + R.random() * (x1 - x0 - 12), 6 + R.random() * (CH - 12); g.line([(cx - 12, cy - 4), (cx + 12, cy + 4)], fill=sh(c, R.uniform(.8, 1.15)), width=7)
            elif nm in LEAF:
                for k in range(int((x1 - x0) * CH / 90)): cx, cy = x0 + 6 + R.random() * (x1 - x0 - 12), 6 + R.random() * (CH - 12); g.polygon([(cx, cy - 8), (cx + 6, cy), (cx, cy + 8), (cx - 6, cy)], fill=sh(c, R.uniform(.75, 1.15)))
            else:
                rr0 = r * (2.2 if nm in ('수박', '멜론') else 1.3 if nm in ('배추', '양배추', '단호박') else .7 if nm in ('딸기', '블루베리', '체리', '방울토마토') else 1)
                for k in range(int((x1 - x0) * CH / (rr0 * rr0 * 2.4)) + 2):
                    cx, cy = x0 + 4 + R.random() * (x1 - x0 - 8), 4 + R.random() * (CH - 8); rr = rr0 * R.uniform(.85, 1.1); g.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=sh(c, R.uniform(.82, 1.06))); g.ellipse([cx - rr * .5, cy - rr * .6, cx - rr * .1, cy - rr * .2], fill=sh(c, 1.25))
        g.text(((x0 + x1) / 2, CH - 12), nm, font=F(14), fill='#FFFFFF', anchor='mm', stroke_width=3, stroke_fill='#2B2A28')
    return im
rows = []
for key in ['water', 'soda', 'juice', 'snack', 'ramen', 'can', 'gim', 'sauce', 'jang', 'noodle', 'rice', 'living', 'liquor']:
    rows.append(('곤돌라 · ' + CAT[key][0], now_top(GOODS + COLD, sum(map(ord, key))), top(CAT[key][1], CAT[key][2], sum(map(ord, key)) * 7, block=(2, 4))))
for key in ['dairy', 'impcheese', 'egg', 'salad', 'cutfruit', 'ice', 'frozen', 'fish']:
    rows.append(('냉장·냉동 · ' + CAT[key][0], now_charcoal(), top(CAT[key][1], CAT[key][2], sum(map(ord, key)) * 5, block=(2, 4))))
rows.append(('평형냉장 · ' + CAT['meat'][0], now_top(GOODS + COLD, 5), top('traytop', CAT['meat'][2], 7)))
rows.append(('평형냉장 · ' + CAT['meat2'][0], now_top(GOODS + COLD, 6), top('traytop', CAT['meat2'][2], 8)))
for k in 'ABCDEH':
    nm, items = PROD[k]; rows.append(('청과 · ' + nm, now_bed(ord(k)), bed_new(items[:10] if len(items) > 10 else items, ord(k) * 3, r=7 if k == 'H' else 10)))
rows.append(('입구 · 꽃·제철 행사 평대', now_top(GOODS, 9), top('flower', CAT['flower'][2], 11, block=(1, 2))))
rows.append(('벽 선반 · 꿀·잼·수입 식료품', now_top(GOODS, 12), top('jartop', CAT['honey'][2], 13)))
RH = CH + 22; LW = 330; WW = LW + CW * 2 + 60
im = Image.new('RGB', (WW, 150 + RH * len(rows)), '#F4F1EA'); g = ImageDraw.Draw(im)
g.text((20, 16), '지하1층 마트 색 — 지금 vs 바꾼 뒤 (위에서 본 느낌, 한 줄씩)', font=F(36), fill='#2B2A28')
g.text((20, 64), '그림 판이 그릴 모양을 흉내 낸 그림(실제 3D 화면 아님) · 상표·글자 없음 · 냉장·냉동은 지금 위에서 보면 검은 덮개만 보임', font=F(20, False), fill='#7A4A2A')
g.text((LW, 108), '지금', font=F(28), fill='#8A8780'); g.text((LW + CW + 30, 108), '바꾼 뒤', font=F(28), fill='#2E8B4A')
y = 150
for title, a, b in rows:
    g.text((20, y + CH // 2), title, font=F(22), fill='#2B2A28', anchor='lm')
    im.paste(a, (LW, y)); im.paste(b, (LW + CW + 30, y)); g.text((LW + CW + 15, y + CH // 2), '→', font=F(26), fill='#2E8B4A', anchor='mm')
    y += RH
im.save('/home/claude/ws/mark/131_마트색견본.png'); print('swatch', im.size)

# ---------- 곤돌라 한 개 위에서 확대(광수 14:09): 가운데 등판 선 + 양쪽 맨 윗단 물건 윗면 + 앞 끝 가격표 레일 + 흰 틀 ----------
def gondola_top(left_fn, right_fn, title):
    global CW, CH
    # 곤돌라 길이 5.4 m × 깊이 1.2 m → 그림 가로 1080(5.4 m) × 세로 240(1.2 m)
    GW, GH = 1080, 240; im = Image.new('RGB', (GW + 40, GH + 40), (214, 208, 196)); g = ImageDraw.Draw(im)
    g.rectangle([10, 10, GW + 30, GH + 30], fill=(244, 241, 234))                       # 받침·흰 틀
    g.rectangle([10, 10, 30, GH + 30], fill=(168, 139, 106)); g.rectangle([GW + 10, 10, GW + 30, GH + 30], fill=(168, 139, 106))  # 양 끝 오크 판
    half = GH // 2
    for side, fn in ((0, left_fn), (1, right_fn)):
        o = (CW, CH); CW, CH = GW - 20, half - 22; strip_ = fn(); CW, CH = o
        if side == 1: strip_ = strip_.transpose(Image.FLIP_TOP_BOTTOM)
        y0 = 16 if side == 0 else half + 26
        im.paste(strip_, (30, y0))
        ry = 12 if side == 0 else GH + 24
        g.rectangle([30, ry, GW + 10, ry + 5], fill=(166, 166, 162))                       # 앞 끝 가격표 레일
        for xx in range(60, GW, 90): g.rectangle([xx, ry, xx + 26, ry + 5], fill=(244, 240, 228))
    g.rectangle([30, half + 14, GW + 10, half + 26], fill=(250, 248, 242)); g.line([(30, half + 20), (GW + 10, half + 20)], fill=(200, 196, 188), width=2)  # 가운데 등판 위 끝
    hd = Image.new('RGB', (GW + 40, GH + 80), '#F4F1EA'); hg = ImageDraw.Draw(hd); hg.text((8, 4), title, font=F(24), fill='#2B2A28'); hd.paste(im, (0, 40)); return hd
gw = gondola_top(lambda: now_top(GOODS + COLD, 31), lambda: now_top(GOODS + COLD, 32), '지금: 양쪽 다 같은 칸 무늬, 품목 구별 안 됨')
ga = gondola_top(lambda: top('bagtop', CAT['snack'][2], 41), lambda: top('ramen', CAT['ramen'][2], 42), '바꾼 뒤: 위 = 과자 · 흰 선 = 등판 끝 · 아래 = 라면 · 회색 줄 = 가격표 레일')
gb = gondola_top(lambda: top('cap', CAT['water'][2], 43), lambda: top('cantop', CAT['soda'][2], 44), '바꾼 뒤(다른 예): 위 = 생수 병 뚜껑 · 아래 = 탄산 캔 윗고리')
pan = Image.new('RGB', (max(gw.size[0] + 40, 1630), 120 + gw.size[1] * 3), '#F4F1EA'); pg = ImageDraw.Draw(pan)
pg.text((20, 16), '곤돌라 한 개 위에서 확대 — 맨 윗단 물건 윗면이 그대로 보임', font=F(32), fill='#2B2A28')
pg.text((20, 62), '흉내 그림(실제 3D 아님) · 가로 5.4 m(곤돌라 길이) × 세로 1.2 m(양면)', font=F(20, False), fill='#7A4A2A')
for i, p in enumerate((gw, ga, gb)): pan.paste(p, (20, 110 + i * p.size[1]))
sw = Image.open('/home/claude/ws/mark/131_마트색견본.png')
out = Image.new('RGB', (max(sw.size[0], pan.size[0]), sw.size[1] + pan.size[1]), '#F4F1EA'); out.paste(sw, (0, 0)); out.paste(pan, (0, sw.size[1]))
# 맨 위에 곤돌라 확대를 먼저 보이게: 확대 판을 위로
out2 = Image.new('RGB', out.size, '#F4F1EA'); out2.paste(pan, (0, 0)); out2.paste(sw, (0, pan.size[1]))
out2.save('/home/claude/ws/mark/131_마트색견본.png'); print('swatch+gondola', out2.size)
