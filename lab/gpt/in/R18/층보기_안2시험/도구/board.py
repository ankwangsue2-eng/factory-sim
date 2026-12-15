from PIL import Image,ImageDraw,ImageFont
F='/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc'
f=lambda s:ImageFont.truetype(F,s,index=1)  # KR
D='/tmp/simsdemo/'
cells=[['now_1.5.png','지금','sims_1.5.png','심즈식'],['now_10.5.png','지금','sims_10.5.png','심즈식']]
rows=['① ② 카가 1층에 올라온 때','③ ④ 카가 지하 1층으로 내려간 때']
W,H=780,1688; s=0.6; w,h=int(W*s),int(H*s); pad=16; top=110; rowh=60; foot=200
B=Image.new('RGB',(pad*3+w*2,top+2*(rowh+h+pad)+foot),'white'); d=ImageDraw.Draw(B)
d.text((pad,20),'1층 층 보기 · 정문 유리 EV 2대 — 지금 vs 심즈식(시험판)',font=f(40),fill='black')
circ=[(280,600,150,215),(500,1060,150,215)]  # EV centers in full-res px, rx, ry
nums=[['①','②'],['③','④']]
for r,row in enumerate(cells):
  y0=top+r*(rowh+h+pad)
  d.text((pad,y0+8),rows[r],font=f(36),fill='#333')
  for c in range(2):
    im=Image.open(D+row[2*c]).convert('RGB')
    dd=ImageDraw.Draw(im)
    if c==1:
      for x,y,rx,ry in circ:
        for k in range(8):dd.ellipse((x-rx-k,y-ry-k,x+rx+k,y+ry+k),outline='red')
    im=im.resize((w,h))
    x0=pad+c*(w+pad); B.paste(im,(x0,y0+rowh))
    lab=nums[r][c]+' '+row[2*c+1]
    tw=d.textlength(lab,font=f(46))
    d.rectangle((x0,y0+rowh,x0+tw+30,y0+rowh+70),fill='#c00' if c else '#222')
    d.text((x0+15,y0+rowh+2),lab,font=f(46),fill='white')
yf=top+2*(rowh+h+pad)
notes=['빨간 동그라미 = 달라진 곳: 유리 EV 통·카 윗부분이 잘리지 않고 통째로 보임',
 '심즈식: 벽은 1.8 m에서 자르고, EV·가구 같은 물건은 안 자름',
 '같은 각도·같은 시간(카 위치 고정), 폰 세로 390×844 배율 2']
for i,t in enumerate(notes):d.text((pad,yf+10+i*58),t,font=f(30),fill='#222')
B.save('/home/claude/ws/mark/sims/비교.jpg',quality=90)
print(B.size)
