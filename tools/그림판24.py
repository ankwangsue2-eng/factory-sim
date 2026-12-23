# 11·12층 미술관 손그림 32장을 두 판(G11, G12)으로 모음: python3 tools/그림판24.py <그림 폴더> (B23~B54)
# 자리는 packs/retail-upper.js의 HANG24 순서(0~16 = 11층, 17~31 = 12층), 칸 408·가로 5칸.
import sys,re,os
from PIL import Image
src=sys.argv[1];root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../lab/gpt/a26/packs/')
s=open(root+'retail-upper.js',encoding='utf8').read();a=s.index('const HANG24={');b=s.index('const SCULPT24',a)
size=[(float(m[1]),float(m[2])) for m in re.finditer(r"\['[SNEW]',[\d.]+,[\d.]+,([\d.]+),([\d.]+),\d\]",s[a:b])]
order=[0,1,2,15,18, 6,7,12,20,21, 3,4,5,8,9,22,23,26,27,29, 10,11,13,14,16,17,19,24,25,28,30,31]
file={n:f'B{23+i}.webp' for i,n in enumerate(order)};assert len(size)==32 and len(file)==32
cell=408
for name,lo,hi in(('G11',0,17),('G12',17,32)):
    page=Image.new('RGB',(5*cell,-(-(hi-lo)//5)*cell),(120,112,100))
    for n in range(lo,hi):
        w,h=size[n];k=min(400/w,400/h);W,H=round(w*k),round(h*k);im=Image.open(os.path.join(src,file[n])).convert('RGB')
        r=im.width/im.height;cut=abs(r/(w/h)-1)
        if cut>.13:print('비율 다름',file[n],im.size,(w,h))
        if r>w/h:d=round(im.height*w/h);im=im.crop(((im.width-d)//2,0,(im.width-d)//2+d,im.height))
        else:d=round(im.width*h/w);im=im.crop((0,(im.height-d)//2,im.width,(im.height-d)//2+d))
        x,y=(n-lo)%5*cell,(n-lo)//5*cell
        page.paste(im.resize((W+6,H+6),Image.LANCZOS),(x+1,y+1));page.paste(im.resize((W,H),Image.LANCZOS),(x+4,y+4))
    page.save(root+f'boards26/{name}.webp',quality=86,method=6);print(name,page.size)
