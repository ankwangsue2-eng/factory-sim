from PIL import Image,ImageDraw,ImageFont
SRC='/home/claude/factory-sim/lab/gpt/in/광수지적_1219/'
OUT='/home/claude/factory-sim/docs/dept/전시기준/고칠것_사진/'
F=lambda s:ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',s)
J=[('01_2층_VEXHOLM.jpg','2층_VEXHOLM_매대뒤죽박죽.jpg','2층 VEXHOLM(시계·주얼리) — 지금 a21',[
  ('box',(0,255,596,472),'1','유리장 30여 개가 각도 5가지로 흩어짐 → 곡선 벽 따라 같은 반지름 줄, 3개씩 묶음, 묶음 사이 1.2 m'),
  ('box',(330,470,440,560),'2','입구 들어서자 대표 진열 없음 → 문 안 2.4 m에 신상 시계 받침(포컬) 1개'),
  ('box',(130,55,270,160),'3','벽이 비어 있음 → 벽 전체 유리 벽장(시계는 0.9~1.5 m 눈높이 칸)'),
  ('box',(478,170,596,280),'4','나무 책장 같은 선반 → 브랜드 색 벽장(남색 #22303A + 금 테)'),
 ]),
 ('02_2층_CASTELVE.jpg','2층_CASTELVE_창고선반.jpg','2층 CASTELVÉ(가죽·트렁크) — 지금 a21',[
  ('box',(303,165,442,332),'1','상자 쌓은 나무 랙 = 창고 선반 → 트렁크 낮은 단(0.25 m)에 2~3개만 쌓고 조명, 재고 상자는 창고로'),
  ('box',(95,360,300,455),'2','가운데 바닥이 비어 휑함 → 가방 테이블 2개 묶음(같은 각도)'),
  ('box',(150,395,245,500),'3','문 안쪽 정면에 대표 진열 없음 → 문 안 1.8 m에 트렁크 포컬'),
  ('box',(203,183,272,292),'4','다른 매장과 같은 가방 모양(색만 다름) → 브랜드 카드의 가방 모델로'),
 ]),
 ('03_2층_ISQUELLE.jpg','2층_ISQUELLE_물건적음.jpg','2층 ISQUELLE(스카프·소품, 20 ㎡) — 지금 a21',[
  ('box',(60,100,335,500),'1','긴 벽이 통째로 비어 있음 → 스카프 꽂이 벽(1.8 m) 이어 붙이기'),
  ('box',(150,320,248,505),'2','선반 2개뿐 → 벽 3면 모두 벽장, 낮은 칸 0.3~0.9 m는 접은 스카프'),
  ('box',(210,470,560,620),'3','바닥 비어 있음 → 작은 유리 테이블 1 + 목 흉상 1(복도 봄)'),
 ]),
 ('04_2층_VELRIQUE.jpg','2층_손님_멈춤.jpg','2층 VELRIQUE(명품 D) — 지금 a21',[
  ('box',(430,450,550,525),'1','마네킹이 매장 안 구석 받침 → 입구 옆 쇼윈도(유리 앞 0.25 m), 모두 복도 정면'),
  ('box',(290,210,345,265),'2','낱개 받침이 흩어짐 → 2개 묶음, 같은 각도'),
  ('box',(440,322,500,388),'2',None),('box',(95,500,150,560),'2',None),
  ('box',(275,500,390,585),'3','문 안 정면에 대표 진열 없음 → 문 안 1.8 m 포컬 테이블'),
 ]),
 ('05_2층_마네킹무리.jpg','2층_마네킹_방향제각각.jpg','2층 마네킹 무리(광수 사진) — 지금 a21',[
  ('box',(180,180,360,355),'1','한 무리 3개가 서로 다른 쪽을 봄 → 같은 쪽(손님이 다가오는 쪽) 정면, 서로 0.8~1.2 m'),
  ('box',(130,0,445,135),'2','유리장·받침이 따로따로 흩어짐 → 같은 각도 묶음'),
 ]),
]
for out,src,title,marks in J:
  im=Image.open(SRC+src).convert('RGB'); W,H=im.size
  legend=[m for m in marks if m[3]]
  LH=34+len(legend)*44
  can=Image.new('RGB',(W,H+LH+36),'white'); can.paste(im,(0,36))
  d=ImageDraw.Draw(can)
  d.text((8,6),title,font=F(18),fill='#b00000')
  for kind,(x0,y0,x1,y1),num,text in marks:
    d.rectangle((x0,y0+36,x1,y1+36),outline='#e00000',width=4)
    cx,cy=x0+4,y0+40
    d.ellipse((cx,cy,cx+30,cy+30),fill='#e00000'); d.text((cx+9,cy+1),num,font=F(20),fill='white')
  y=H+36+10
  for kind,b,num,text in legend:
    d.ellipse((8,y,34,y+26),fill='#e00000'); d.text((15,y-1),num,font=F(18),fill='white')
    # 줄바꿈
    words=text; lines=[]; cur=''
    for ch in words:
      if d.textlength(cur+ch,font=F(15))>W-50: lines.append(cur); cur=ch
      else: cur+=ch
    lines.append(cur)
    for k,l in enumerate(lines[:2]): d.text((42,y+k*19),l,font=F(15),fill='#222')
    y+=44
  can.save(OUT+out,quality=90); print(out,can.size)
