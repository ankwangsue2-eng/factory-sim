from PIL import Image,ImageDraw,ImageFont;import numpy as np,subprocess
S='/home/claude/k6/r26/T/shots/';F=lambda s:ImageFont.truetype(subprocess.run("fc-list :lang=ko file | head -1 | cut -d: -f1",shell=True,capture_output=True,text=True).stdout.strip(),s)
def crop(f,H=820):
  im=Image.open(f).convert('RGB');a=np.asarray(im).astype(int);d=np.abs(a-a[5,5]).sum(2)>150;ys=np.where(d.sum(1)>12)[0];xs=np.where(d.sum(0)>12)[0]
  y0,y1=ys[0],ys[-1];cx=(np.median(np.where(d)[1]));h=y1-y0;w=h*.56;im=im.crop((int(cx-w/2),int(y0-h*.03),int(cx+w/2),int(y1+h*.03)));return im.resize((int(im.width*H/im.height),H))
N=[('brand','판매'),('desk','안내'),('security','보안'),('cleaner','미화'),('desk업무','안내 업무')];C=[]
for k,l in N:
  for t in('원본','우리'):C.append((crop(S+f'{t}_{k}.jpg'),l+(' 원본(p_body)' if t=='원본' else ' 60명용'),t))
w=max(i.width for i,_,_ in C);o=Image.new('RGB',(w*len(C)//2,2*860),'white');D=ImageDraw.Draw(o)
for n,(i,l,t) in enumerate(C):
  x=(n//2)*w;o.paste(i,(x,40 if t=='원본' else 900));D.text((x+8,8 if t=='원본' else 868),l,fill='#a02020' if t=='원본' else '#205080',font=F(24))
o.save('/home/claude/k6/r26/T/비교_원본_60명용.jpg',quality=88);print(o.size)
