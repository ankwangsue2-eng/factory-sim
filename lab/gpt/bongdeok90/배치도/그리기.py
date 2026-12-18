# 배치도.json -> 배치도.png (위: 1992 사진 위 반투명 겹침 / 아래: 깨끗한 지도)
import json, os, cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.abspath(__file__)); J = json.load(open(os.path.join(D,'배치도.json')))
S = J['축척_m_per_px']; K = 2.0  # 사진 px -> 그림 px 배율 (2200x1960)
W, H = 1100, 980
def P(q): return (q[0]/S*K, (H - q[1]/S)*K)
FONT = None
for f in ['/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf','/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',
          '/usr/share/fonts/truetype/noto/NotoSansCJK-Bold.ttc','/usr/share/fonts/noto-cjk/NotoSansCJK-Bold.ttc']:
    if os.path.exists(f): FONT = f; break
def font(s): return ImageFont.truetype(FONT, s) if FONT else ImageFont.load_default()
COL = {'기와 한옥':(120,90,160),'슬래브 평지붕':(200,200,195),'슬레이트':(150,170,190),'극장':(200,60,50)}
def draw(base, alpha):
    im = base.convert('RGBA'); ov = Image.new('RGBA', im.size, (0,0,0,0)); d = ImageDraw.Draw(ov)
    from shapely.geometry import LineString
    for r in J['길']:
        pl = LineString([P(q) for q in r['중심선']]).buffer(r['폭_m']/S*K/2, cap_style=2)
        d.polygon(list(pl.exterior.coords), fill=((150,120,90,alpha) if r.get('골목') else (70,70,75,alpha)))
    for r in J['길']:
        if r['중앙선']: d.line([P(q) for q in r['중심선']], fill=(240,200,40,255), width=3)
    for c in J['건널목']:
        a,b = P(c['사각형'][0]), P(c['사각형'][1]); x0,y0,x1,y1 = min(a[0],b[0]),min(a[1],b[1]),max(a[0],b[0]),max(a[1],b[1])
        st = 0.5/S*K; gap = 1.0/S*K            # 흰 줄 0.5 m, 1.0 m 간격
        if c['길'] == 'R1':                     # 남북 길 → 세로 줄을 동서로 늘어놓음
            x = x0
            while x < x1: d.rectangle([x,y0,min(x+st,x1),y1], fill=(255,255,255,255)); x += gap
        else:
            y = y0
            while y < y1: d.rectangle([x0,y,x1,min(y+st,y1)], fill=(255,255,255,255)); y += gap
    for p in J['빈터_주차장']: d.polygon([P(q) for q in p['외곽']], fill=(170,200,140,alpha), outline=(60,110,40,255))
    for b in J['건물']:
        c = COL[b['지붕']]; d.polygon([P(q) for q in b['외곽']], fill=c+(alpha,), outline=(20,20,20,255))
        for y in b['마당']: d.polygon([P(q) for q in y], fill=(230,215,170,alpha), outline=(20,20,20,255))
    t = J['극장']; d.polygon([P(q) for q in t['외곽']], fill=COL['극장']+(alpha,), outline=(120,0,0,255))
    for tr in J['나무']:
        x,y = P(tr['위치']); r = tr['지름_m']/2/S*K; d.ellipse([x-r,y-r,x+r,y+r], fill=(40,140,50,200))
    for c in J['차_1992']:
        x,y = P(c['위치']); r = 5 if c['종류']=='승용' else 9; d.rectangle([x-r,y-r,x+r,y+r], fill=(30,90,220,230))
    im = Image.alpha_composite(im, ov); d = ImageDraw.Draw(im)
    f1, f2 = font(15), font(30)
    for b in J['건물']:
        from shapely.geometry import Polygon
        pp = Polygon([P(q) for q in b['외곽']]); x,y = pp.representative_point().coords[0]
        s = f"{b['id'][1:]}\n{b.get('용도','')[:2]}{b['층수']}층"
        d.multiline_text((x,y), s, fill=(0,0,0), font=f1, anchor='mm', align='center', stroke_width=2, stroke_fill=(255,255,255))
    for r in J['길']:
        if r['id'][0] in 'GS': continue
        q = r['중심선'][len(r['중심선'])//2]; x,y = P(q)
        d.text((x,y), f"{r['이름']} {r['폭_m']:.0f}m", fill=(255,255,0), font=font(20), anchor='mm', stroke_width=3, stroke_fill=(0,0,0))
    for g in J['글자']:
        x,y = P(g['위치']); d.text((x,y), g['글'], fill=(255,40,40), font=f2, anchor='mm', stroke_width=4, stroke_fill=(255,255,255))
    for p in J['빈터_주차장']:
        from shapely.geometry import Polygon
        x,y = Polygon([P(q) for q in p['외곽']]).centroid.coords[0]; d.text((x,y),'주차·빈터',fill=(0,80,0),font=font(18),anchor='mm',stroke_width=2,stroke_fill=(255,255,255))
    for st in J.get('bus_stops', []):
        x,y = P(st['위치']); d.rectangle([x-10,y-10,x+10,y+10], fill=(0,90,200)); d.text((x+14,y),'버스 '+st['방향'][:3],fill=(0,60,160),font=font(20),anchor='lm',stroke_width=3,stroke_fill=(255,255,255))
    tf = J.get('theater_front')
    if tf:
        for k,col in (('출입구',(220,0,0)),('매표구',(255,140,0))):
            x,y = P(tf[k]); d.ellipse([x-8,y-8,x+8,y+8], fill=col); d.text((x+12,y),k,fill=col,font=font(22),anchor='lm',stroke_width=3,stroke_fill=(255,255,255))
    # 축척 막대 50 m
    L = 50/S*K; d.rectangle([30,H*K-60,30+L,H*K-45], fill=(0,0,0)); d.text((30,H*K-90),'50 m',fill=(0,0,0),font=font(24),stroke_width=2,stroke_fill=(255,255,255))
    d.text((W*K-60,40),'N↑',fill=(0,0,0),font=font(36),stroke_width=3,stroke_fill=(255,255,255))
    return im.convert('RGB')
photo = Image.open(os.path.join(D,'..','aerial','scope_1992.jpg')).convert('RGB').resize((int(W*K),int(H*K)))
a = draw(photo, 95); a.save(os.path.join(D,'배치도_겹침.jpg'),quality=70,subsampling=2)
b = draw(Image.new('RGB', photo.size, (235,232,222)), 255); b.save(os.path.join(D,'배치도_지도.jpg'),quality=72,subsampling=2)
both = Image.new('RGB', (photo.size[0], photo.size[1]*2+20), (255,255,255)); both.paste(a,(0,0)); both.paste(b,(0,photo.size[1]+20))
both.resize((both.size[0]//2, both.size[1]//2), Image.LANCZOS).save(os.path.join(D,'배치도.jpg'),quality=58,subsampling=2)   # 한눈 보기(절반 크기) — 3장 합쳐 3 MB 이하; print('ok', both.size, FONT)
