import json,sys,re
from PIL import Image,ImageDraw,ImageFont
meta=json.load(open(sys.argv[1]));pick=json.load(open(sys.argv[2]));out=sys.argv[3]
F='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
ft=ImageFont.truetype(F,34);fs=ImageFont.truetype(F,26)
files=[]
for m,q in zip(meta,pick):
  im=Image.open(m['file']).convert('RGB');W,H=im.size;d=ImageDraw.Draw(im)
  xs=[p[0]*W for p in m['pts']];ys=[p[1]*H for p in m['pts']]
  x0,x1,y0,y1=min(xs),max(xs),min(ys),max(ys)
  pad=max(36,0.1*max(x1-x0,y1-y0))
  x0,x1,y0,y1=max(6,x0-pad),min(W-6,x1+pad),max(150,y0-pad),min(H-6,y1+pad)
  for k in range(7): d.ellipse([x0-k,y0-k,x1+k,y1+k],outline=(235,20,20))
  d.rectangle([0,0,W,140],fill=(255,255,255))
  d.text((18,12),f"{m['i']:02d}. {q['label']}",font=ft,fill=(20,20,20))
  d.text((18,70),f"자르는 높이 위로 {q['over_cm']} cm · 폭 {q['w']}×{q['d']} m · 층 {','.join(q['floors'])}",font=fs,fill=(200,20,20))
  name=re.sub(r'[^\w가-힣]+','_',q['label']).strip('_')
  f=f"{out}/{m['i']:02d}_{name}.jpg";im.save(f,quality=88);files.append(f)
json.dump(files,open(out+'/files.json','w'),ensure_ascii=False)
for s in range(5):
  ims=[Image.open(f).resize((390,844)) for f in files[s*4:s*4+4]]
  sheet=Image.new('RGB',(390*4+3*12,844),'white')
  for j,im in enumerate(ims): sheet.paste(im,(j*402,0))
  sheet.save(f"{out}/한눈_{s+1}.jpg",quality=85)
