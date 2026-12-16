# 9번 고치기 전·후 한 장: python3 그림코드/전후그림.py <전 도면_01> <뒤 도면_01> 고치기_전후_9번.png  (전 = 8번 확정본 main 3bb88e8의 도면_01)
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from PIL import Image, ImageDraw, ImageFont
import sys
x0,x1,z0,z1=250,378,-82,72; w=x1-x0; h=z1-z0
W=16; Hh=W*h/w+.2
f=plt.figure(figsize=(W+7.5,max(Hh,10)+1.2))
ax=f.add_axes([0.01,0.02,W/(W+7.5),(Hh/(max(Hh,10)+1.2))*.97 if Hh>=10 else .9])
ax.set_xlim(x0,x1); ax.set_ylim(z1,z0); ax.set_aspect('equal'); ax.apply_aspect()
dpi=130; Hpx=f.get_size_inches()[1]*dpi
def px(x,z):
    a,b=ax.transData.transform((x,z)); fx=dpi/f.dpi
    return a*fx, Hpx-b*fx
# 고친 곳 (번호, 가운데 X,Z, 반지름 m, 글)
SPOTS=[(1,300,-30,21,14.5,'④ 마켓 한 매장\n(유리 앞면·카트 보관대·섬 줄)'),
       (2,300,-53.8,12.5,7,'⑤ B1-05·48·13\n(발효식품·보충창고·차)'),
       (3,268,-22.5,6,7,'④ B1-10 물품 보관함만'),
       (4,300,-8.3,17.5,4.2,'⑧ 먹거리 팝업 16칸'),
       (5,300,5,21,9,'①③ 광장 의자·식탁 바둑판'),
       (6,300,28.7,13.5,3.5,'⑥ 보충 창고 B1-49·50'),
       (7,267.7,-69.7,14.5,11,'② B1-30 식탁 + 직원 화장실 2칸'),
       (8,344,33,19.5,10.5,'① 직원식당 바둑판'),
       (9,348.7,-7,9.5,6,'② 직원휴게 B1-39'),
       (10,0,0,0,0,'')]
fnt=[p for p in fm.findSystemFonts() if 'NanumGothicBold' in p] or [p for p in fm.findSystemFonts() if 'NanumGothic' in p]
F=ImageFont.truetype(fnt[0],34); FT=ImageFont.truetype(fnt[0],60)
L=x0; R_=x1  # crop to drawing area
c0=px(x0,z0); c1=px(x1,z1)
box=(int(c0[0])-5,int(c0[1])-5,int(c1[0])+5,int(c1[1])+5)
ims=[]
for path,title,circ in ((sys.argv[1],'고치기 전 (8번 확정본)',False),(sys.argv[2],'고친 뒤 (9번)',True)):
    im=Image.open(path).convert('RGB'); d=ImageDraw.Draw(im)
    if circ:
        for n,x,z,rx,rz,t in SPOTS[:-1]:
            (a,b)=px(x,z); (a2,b2)=px(x+rx,z+rz); ex=a2-a; ez=b2-b
            d.ellipse((a-ex,b-ez,a+ex,b+ez),outline=(230,0,0),width=9)
            qx,qy=a+ex*.71,b-ez*.71
            d.ellipse((qx-30,qy-30,qx+30,qy+30),fill=(230,0,0))
            d.text((qx,qy),str(n),fill='white',font=F,anchor='mm')
    im=im.crop(box)
    ims.append((im,title))
Wd=sum(i.size[0] for i,_ in ims)+40; Hd=max(i.size[1] for i,_ in ims)+120+60*6+20
out=Image.new('RGB',(Wd,Hd),'white'); d=ImageDraw.Draw(out); xo=0
for im,t in ims:
    out.paste(im,(xo,100)); d.text((xo+20,20),t,fill=(0,0,0) if '전' in t else (200,0,0),font=FT); xo+=im.size[0]+40
y=100+max(i.size[1] for i,_ in ims)+20
lines=['%d %s'%(n,t.replace('\n',' ')) for n,_,_,_,_,t in SPOTS[:-1]]+['+ ⑦ 의자·탁자·진열대 2,663개 방향 검사: 삐뚤 0 (곡벽 따라가는 109개는 그대로)',
       '+ ⑨ 창고·하역·쓰레기 문 양개 1.8 m, 주방·매장 뒷문 1.2 m (대차) — 물류길_검사표.md']
for i,s in enumerate(lines):
    d.text((20+(i%2)*(Wd//2),y+(i//2)*60),s,fill=(160,0,0) if s[0].isdigit() else (0,0,0),font=F)
out.save(sys.argv[3]); print(out.size)
