import json,sys
from PIL import Image,ImageDraw,ImageFont
meta=json.load(open(sys.argv[1]));out=sys.argv[2]
for m in meta:
  im=Image.open(m['file']).convert('RGB');W,H=im.size;d=ImageDraw.Draw(im)
  xs=[p[0]*W for p in m['pts']];ys=[p[1]*H for p in m['pts']]
  x0,x1,y0,y1=min(xs),max(xs),min(ys),max(ys)
  pad=max(30,0.12*max(x1-x0,y1-y0))
  x0,x1,y0,y1=max(8,x0-pad),min(W-8,x1+pad),max(8,y0-pad),min(H-8,y1+pad)
  for k in range(6): d.ellipse([x0-k,y0-k,x1+k,y1+k],outline=(230,20,20))
  im.save(f"{out}/raw_{m['i']:02d}_mark.jpg",quality=90)
