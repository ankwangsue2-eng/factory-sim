#!/usr/bin/env python3
"""4층 마당 라운지 차림표(packs/r19-4F-0.js 한 장 그림)에 음식 사진 세 개를 그려 넣음: 글자가 정확히 같은 플랫화이트·유자차·소금빵만(art/menu30b.jpg 3·5·17번 칸).
세모·재질·읽는 그림 수는 그대로. 원본은 git 의 0f70d84a9 판에서 읽으므로 여러 번 돌려도 화질이 더 나빠지지 않음."""
import base64,io,json,os,subprocess
from PIL import Image,ImageDraw
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');P='lab/gpt/a26/packs/r19-4F-0.js'
s=subprocess.check_output(['git','show','0f70d84a9:'+P],cwd=D).decode();i=s.index('{');m,e=json.JSONDecoder().raw_decode(s[i:]);h=s[i+e:];a=h.index('base64,')+7;z=h.index('"',a)
raw=base64.b64decode(h[a:z])
im=Image.open(io.BytesIO(raw)).convert('RGB');A=Image.open(os.path.join(D,'lab/gpt/a26/art/menu30b.jpg')).convert('RGB');ox,oy=m['keys']['4F_마당라운지_메뉴판']['rect'][:2];N=27
for n,x,y in((3,296,174),(5,571,107),(17,846,107)): # 칸 번호, 그림 가운데
  c=(n-1)%5*250;r=(n-1)//5*250;p=A.crop((c+16,r+16,c+234,r+234)).resize((N*4,N*4),1);k=Image.new('L',(N*4,N*4));ImageDraw.Draw(k).ellipse((0,0,N*4-1,N*4-1),fill=255)
  im.paste(p.resize((N,N),1),(ox+x-N//2,oy+y-N//2),k.resize((N,N),1))
b=io.BytesIO();im.save(b,'WEBP',quality=92,method=6);b=b.getvalue()
open(os.path.join(D,P),'w',encoding='utf8').write(s[:i]+json.dumps(m,ensure_ascii=False,separators=(',',':'))+h[:a]+base64.b64encode(b).decode()+h[z:]);print(len(raw),'→',len(b))
