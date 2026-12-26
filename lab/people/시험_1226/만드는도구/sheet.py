import sys
from PIL import Image,ImageDraw,ImageFont
out,cols,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);S='/home/claude/k6/r26/T/shots/'
F=ImageFont.truetype(__import__('subprocess').run("fc-list :lang=ko file | head -1 | cut -d: -f1",shell=True,capture_output=True,text=True).stdout.strip(),20)
I=[]
for a in sys.argv[4:]:
  n,_,lab=a.partition('=');im=Image.open(S+n+'.jpg');im=im.resize((im.width*h//im.height,h));ImageDraw.Draw(im).text((8,6),lab or n,fill='#a02020',font=F);I.append(im)
w=max(i.width for i in I);r=-(-len(I)//cols);o=Image.new('RGB',(w*cols,h*r),'white')
for k,i in enumerate(I):o.paste(i,(k%cols*w,k//cols*h))
o.save(S+'../'+out,quality=86);print(o.size)
