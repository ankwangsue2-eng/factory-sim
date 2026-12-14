from PIL import Image, ImageDraw, ImageFont
F = '/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc'
f = lambda s: ImageFont.truetype(F, s, index=1)
D = '/tmp/s2/'
O = '/home/claude/ws/mark/sims2/'
W, H = 780, 1688


def ring(im, circ, col='red'):
    dd = ImageDraw.Draw(im)
    for x, y, rx, ry in circ:
        for k in range(8):
            dd.ellipse((x - rx - k, y - ry - k, x + rx + k, y + ry + k), outline=col)


def board(cells, title, notes, out, s=0.5, cols=None):
    cols = cols or len(cells)
    rows = (len(cells) + cols - 1) // cols
    w, h = int(W * s), int(H * s)
    pad, top, foot = 14, 90, 30 + 46 * len(notes)
    B = Image.new('RGB', (pad * (cols + 1) + w * cols, top + rows * (h + pad) + foot), 'white')
    d = ImageDraw.Draw(B)
    d.text((pad, 18), title, font=f(38), fill='black')
    for i, (fn, lab, circ, red) in enumerate(cells):
        im = Image.open(D + fn).convert('RGB')
        if circ:
            ring(im, circ)
        im = im.resize((w, h))
        x0 = pad + (i % cols) * (w + pad)
        y0 = top + (i // cols) * (h + pad)
        B.paste(im, (x0, y0))
        tw = d.textlength(lab, font=f(34))
        d.rectangle((x0, y0, x0 + tw + 24, y0 + 54), fill='#c00' if red else '#222')
        d.text((x0 + 12, y0 + 2), lab, font=f(34), fill='white')
    yf = top + rows * (h + pad)
    for i, t in enumerate(notes):
        d.text((pad, yf + 8 + i * 46), t, font=f(26), fill='#222')
    B.save(O + out, quality=90)
    print(out, B.size)


C3 = [(270, 580, 125, 195), (510, 1080, 125, 195), (70, 560, 80, 110), (450, 250, 85, 150), (200, 1275, 210, 70)]
board([('cmp_0.png', '① 지금', None, 0), ('cmp_1.png', '② 물건 통째로', [(270, 580, 125, 195), (510, 1080, 125, 195)], 1),
       ('cmp_2.png', '③ 안 2 심즈식', C3, 1)],
      '1층 정문 유리 EV · 같은 각도 3가지',
      ['빨간 동그라미(③) = 달라진 곳: EV 통째로 · 뒤쪽 벽은 높게 서 있음 · 앞쪽 벽은 1.2 m로 낮음 · 나무 통째로',
       '②는 벽 1.8 m 자르기 + 물건만 안 자름, ③은 천장 칼(5.59 m) + 카메라 쪽 벽만 1.2 m',
       '폰 세로 390×844 배율 2, 카 위치 고정'], '비교.jpg')

board([('rot_1.25.png', '방향 1', None, 1), ('rot_2.82.png', '방향 2 (+90°)', None, 1),
       ('rot_4.39.png', '방향 3 (+180°)', None, 1), ('rot_5.96.png', '방향 4 (+270°)', None, 1)],
      '안 2 · 카메라를 90°씩 돌렸을 때 (1층 정문 EV)',
      ['카메라 쪽(화면 아래쪽) 벽만 1.2 m로 낮아지고, 반대쪽(화면 위쪽) 벽은 높게(최대 3.6 m) 남음',
       '네 장 모두 같은 자리(정문 EV 사이)를 가운데에 둠'], '회전.jpg', s=0.42, cols=4)

board([('f2_now.png', '2층 지금', None, 0), ('f2_s2.png', '2층 안 2', None, 1),
       ('f7_now.png', '7층 지금', None, 0), ('f7_s2.png', '7층 안 2', None, 1)],
      '2층 · 7층 — 지금 vs 안 2',
      ['안 2: 위쪽(뒤) 벽은 높게, 아래쪽(카메라 쪽) 벽은 낮게, 자른 뚜껑(갈색 띠)은 없어짐',
       '7층 화장실 칸막이(키 2 m 안팎)는 물건으로 보고 통째로 둠'], '층.jpg', s=0.42, cols=4)
