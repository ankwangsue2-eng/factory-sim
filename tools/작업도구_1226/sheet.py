import sys,glob
from PIL import Image,ImageDraw,ImageFont
F=ImageFont.truetype((glob.glob('/usr/share/fonts/**/*CJK*Bold*',recursive=True)+glob.glob('/usr/share/fonts/**/Nanum*Bold*',recursive=True))[0],18)
o=sys.argv[1];f=sys.argv[2:];n=7
w=Image.new('RGB',(n*285,((len(f)+n-1)//n)*600),'white');d=ImageDraw.Draw(w)
for i,x in enumerate(f):
  im=Image.open(x).convert('RGB').resize((280,606)).crop((0,30,280,606));w.paste(im,((i%n)*285,(i//n)*600+22));d.text(((i%n)*285+4,(i//n)*600-1),x.split('/q_')[-1][:-4],font=F,fill='red')
w.save(o)
