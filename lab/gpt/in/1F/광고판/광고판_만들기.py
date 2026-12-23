#!/usr/bin/env python3
"""1층 그림 칸막이 광고판: _재료/P01~P11.jpg(제미나이 사진) + 브랜드 로고(docs/dept/브랜드/그림/1F) → 앞면·뒷면 webp + 광고판.json.  python3 광고판_만들기.py
그림 자리 = 폭 w×0.85, 높이 h-0.654 (unit1.js 그림 칸막이의 cream 판과 같은 크기)."""
import json,os,re
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
H=os.path.dirname(os.path.abspath(__file__));R=H+'/../../../../..';LG=R+'/docs/dept/브랜드/그림/1F/';G='/usr/share/fonts/truetype/google-fonts/'
KR='/usr/share/fonts/opentype/noto/NotoSerifCJK-Medium.ttc';KS='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
HH=2.21-.654;PX=1024
# 파일이름, 방, 도면번호, 칸막이 폭, 사진, 로고, 글자색, 뒷면 바탕, 뒷면 글자색, 문구, 작은 문구, 로고 폭(그림 폭의 비율), 문구 글꼴
T=[('01_VALDREN','VALDREN(명품 가방 1)',6,1.238,'P01','VALDREN','#F0D9A8','#5B3F2A','#E8CF9B','한 땀씩, 오래 드는 가방','',.80,KR),
('02_ORLAVIN','ORLAVIN(명품 잡화 3)',31,1.238,'P02','ORLAVIN','#F2DDB0','#2B2D30','#D9B87C','밤은 아치 아래에서 시작한다','',.74,KR),
('03_paleyne','paleyne(화장품 1)',64,1.144,'P03','paleyne','#87493B','#F2E4DE','#A86F5F','꽃잎 한 장만큼 가볍게','',.66,KS),
('04_HALVIQUE','HALVIQUE(명품 잡화 2)',85,1.144,'P04','HALVIQUE','#26292C','#D3D3D0','#4A4D50','덜어 낼수록 남는 모양','',.78,KS),
('05_ONYVERE','ONYVÈRE(화장품 2)',99,1.066,'P05','ONYVÈRE','#E4C27C','#1F1F22','#CDA75C','향은 밤에 더 선명하다','',.74,KR),
('06_FERNOLE','FERNOLÉ(화장품 3)',166,1.066,'P06','FERNOLÉ','#3D5838','#F4F0E8','#4F6A4A','잎 하나만큼만 씁니다','',.60,KS),
('07_QUIVELLE','QUIVELLE(화장품 2-2)',253,1.234271,'P07','QUIVELLE','#573A46','#EDE3E6','#7E5F6B','오늘 기분에 맞는 향 하나','',.78,KR),
('08_TALVEO','TALVÉO(화장품 3-2)',281,1.234271,'P08','TALVÉO','#EDF0F2','#3A4148','#D5DADD','아침 삼 분, 말끔하게','',.70,KS),
('09_ESKAVE','ESKAVÉ(정문 팝업)',292,.968,'P09',None,'#FFF0CF','#E9DFCC','#5B4636','집에 켜 두는 조용한 불빛','ESKAVÉ',.74,KR),
('10_팝업서_VALDREN','팝업존 서',305,.8,'P10','VALDREN','#F0D9A8','#3E2B1D','#E8CF9B','운전하는 날의 가죽','팝업 · 드라이빙 에디션',.86,KR),
('11_팝업동_ONYVERE','팝업존 동',317,.8,'P11','ONYVÈRE','#E9E6DF','#1F1F22','#D9DADC','은빛 하나 걸치는 밤','팝업 · 실버 컬렉션',.84,KR)]
rgb=lambda h:tuple(int(h[i:i+2],16) for i in(1,3,5))
def parts(name):
    """로고 그림에서 도형과 이름 글자를 따로 떼어 냄(투명도만). ESKAVÉ는 정한 로고가 없어 이름 글자만"""
    if name is None:
        f=ImageFont.truetype(G+'ofl/cardo/Cardo-Regular.ttf',300);x=20;m=Image.new('L',(2600,460));d=ImageDraw.Draw(m)
        for c in 'ESKAVÉ':d.text((x,20),c,255,font=f);x+=d.textlength(c,font=f)+44
        return None,m.crop(m.getbbox())
    i=np.asarray(Image.open(LG+name+'_로고.jpg').convert('RGB'),float);bg=np.median(i[:60,:60].reshape(-1,3),0);d=np.abs(i-bg).max(-1);on=d>14;r=on.sum(1)>2;ys=np.where(r)[0];gap=(0,0);k=ys[0]
    for a,b in zip(ys[:-1],ys[1:]):
        if b-a>gap[0]:gap=(b-a,(a+b)//2)
    up,dn=d[:gap[1]],d[gap[1]:]
    if name=='FERNOLÉ':                                       # 잎과 É의 삐침이 높이가 겹쳐서 덩어리로 나눔(가장 큰 덩어리 = 잎)
        from scipy import ndimage as nd
        lab,m=nd.label(nd.binary_dilation(up>14,iterations=3));sz=nd.sum(up>14,lab,range(1,m+1));leaf=lab==int(np.argmax(sz))+1;dn=np.vstack([np.where(leaf,0,up),dn]);up=np.where(leaf,up,0)
    o=[]
    for q in(up,dn):
        h=np.percentile(q[q>14],85);lo=12;a=np.clip((q-lo)/max(8,h*(.62 if name!='paleyne' or q is not up else .95)-lo),0,1);m=Image.fromarray((a*255).astype('uint8'));o.append(m.crop(m.point(lambda v:255 if v>60 else 0).getbbox()))
    return o
def paint(m,col,w=None,h=None):
    k=min((w or 1e9)/m.width,(h or 1e9)/m.height);m=m.resize((max(1,round(m.width*k)),max(1,round(m.height*k))),Image.LANCZOS);o=Image.new('RGBA',m.size,rgb(col)+(0,));o.putalpha(m);return o
def stack(name,col,ww,sh,wh,gap):
    s,w=parts(name);W_=paint(w,col,ww,wh)
    if s is None:return W_
    S=paint(s,col,ww*.5,sh);o=Image.new('RGBA',(max(S.width,W_.width),S.height+gap+W_.height),rgb(col)+(0,));o.alpha_composite(S,((o.width-S.width)//2,0));o.alpha_composite(W_,((o.width-W_.width)//2,S.height+gap));return o
def text(im,s,cx,y,size,col,font,sp=0,shadow=None):
    f=ImageFont.truetype(font,size,index=1 if font.endswith('.ttc') else 0);d=ImageDraw.Draw(im);w=sum(d.textlength(c,font=f)+sp for c in s)-sp;x=cx-w/2
    for c in s:d.text((x,y),c,rgb(col)+(255,),font=f);x+=d.textlength(c,font=f)+sp
    return w
def glow(im,o,x,y,dark):                                      # 글자 뒤에 아주 옅은 그늘이나 빛
    s=Image.new('RGBA',im.size,((0,0,0) if dark else (255,255,255))+(0,));m=Image.new('L',im.size);m.paste(o.getchannel('A'),(x,y));m=m.filter(ImageFilter.GaussianBlur(14)).point(lambda v:min(255,int(v*.75)));s.putalpha(m);im.alpha_composite(s)
LINE={'01':'#F6E6C4','02':'#F6E6C4','04':'#F4F5F5','05':'#EBCB88','06':'#F6F3EA','08':'#F2F4F5','09':'#FFF0CF','10':'#F6E6C4','11':'#F0EEE9'};DARK={'01':(28,16,10),'06':(20,30,18),'04':(38,41,44),'08':(16,22,26)}
def front(t):
    n,room,no,w,p,lg,col,bb,bc,line,small,lw,font=t;W=w*.85;A=W/HH;i=Image.open(f'{H}/_재료/{p}.jpg').convert('RGB');a=i.width/i.height
    if a>A:k=round(i.height*A);x=(i.width-k)//2;i=i.crop((x,0,x+k,i.height))
    else:k=round(i.width/A);y=round((i.height-k)*.35);i=i.crop((0,y,i.width,y+k))
    X=round(PX*A);im=i.resize((X,PX),Image.LANCZOS).convert('RGBA');light=sum(rgb(col))>380;L=stack(lg,col,X*lw,PX*.062,PX*.098,round(PX*.018));x=(X-L.width)//2;y=round(PX*(.034 if lg else .06));glow(im,L,x,y,light);im.alpha_composite(L,(x,y))
    lc=LINE.get(n[:2],col)
    if n[:2] in LINE:                                         # 문구가 읽히게 아래를 어둡게 눌러 줌
        a=np.zeros((PX,X));yy=np.arange(PX)/PX;a[:]=(np.clip((yy-.80)/.17,0,1)**1.3*.80)[:,None];q=Image.new('RGBA',im.size,DARK.get(n[:2],(18,18,18))+(0,));q.putalpha(Image.fromarray((a*255).astype('uint8')));im.alpha_composite(q)
    fs=min(38,int((X*.86)/max(1,len(line))*1.15));q=Image.new('RGBA',im.size);two=bool(small and lg);text(q,line,X/2,PX*(.900 if two else .926),fs,lc,font,1)
    if two:text(q,small,X/2,PX*.948,min(24,int(X*.84/len(small)*1.1)),lc,KS,1)
    glow(im,q,0,0,sum(rgb(lc))>380);im.alpha_composite(q);im.convert('RGB').save(f'{H}/{n}_앞.webp',quality=86,method=6);return im.convert('RGB'),A
def back(t):
    n,room,no,w,p,lg,col,bb,bc,line,small,lw,font=t;A=w*.85/HH;h=768;X=round(h*A);im=Image.new('RGBA',(X,h),rgb(bb)+(255,));d=rgb(bb);sh=sum(d)>380;q=tuple(max(0,min(255,int(v*(.90 if sh else 1.25)+(0 if sh else 8)))) for v in d)
    if lg:m=paint(parts(lg)[0],'#%02X%02X%02X'%q,X*.10,X*.10)          # 도형만 작게 되풀이한 무늬
    else:                                                    # ESKAVÉ: 불꽃 꼴 물방울
        s=round(X*.10);m=Image.new('RGBA',(s*4,s*4));dd=ImageDraw.Draw(m);dd.polygon([(s*2,0),(s*3.1,s*2.2),(s*.9,s*2.2)],q+(255,));dd.ellipse((s*.8,s*1.5,s*3.2,s*3.9),q+(255,));m=m.resize((s,s),Image.LANCZOS)
    g=X/5
    for r in range(-1,int(h/g)+2):
        for c in range(-1,6):im.alpha_composite(m,(max(0,round(c*g+(g/2 if r%2 else 0)+g/2-m.width/2)),max(0,round(r*g+g/2-m.height/2)))) if 0<=c*g+(g/2 if r%2 else 0)+g/2-m.width/2<X-m.width/2 and r*g+g/2-m.height/2<h and r>=0 else None
    L=stack(lg,bc,X*.78,h*.13,h*.12,round(h*.03))
    p_=Image.new('RGBA',im.size);dd=ImageDraw.Draw(p_);y=(h-L.height)//2;dd.rounded_rectangle((X*.05,y-h*.055,X*.95,y+L.height+h*.055),radius=6,fill=d+(255,),outline=rgb(bc)+(255,),width=2);im.alpha_composite(p_);im.alpha_composite(L,((X-L.width)//2,y));im.convert('RGB').save(f'{H}/{n}_뒤.webp',quality=86,method=6);return im.convert('RGB')
if __name__=='__main__':
    J=[];F=[];K=[]
    for t in T:
        if not os.path.exists(f'{H}/_재료/{t[4]}.jpg'):print('사진 없음',t[4]);continue
        a,A=front(t);b=back(t);F.append((t[0],a));K.append((t[0],b));J.append(dict(방=t[1],도면번호=t[2],칸막이폭=t[3],그림폭=round(t[3]*.85,4),그림높이=round(HH,3),비율=round(A,4),앞=t[0]+'_앞.webp',뒤=t[0]+'_뒤.webp',간판이름=(t[5] or 'ESKAVÉ'),문구=t[9],작은문구=t[10] if t[5] else ''))
    json.dump({'설명':'1층 그림 칸막이 광고판. 그림 자리 = panel(…, w*.85, H-.654, cream) 과 같은 크기. 앞 = fv 쪽, 뒤 = 반대쪽. 방 이름과 도면번호는 1F_v2.1_안.json','광고판':J},open(H+'/광고판.json','w'),ensure_ascii=False,indent=1)
    for L,nm in((F,'앞면'),(K,'뒷면')):
        if not L:continue
        h=620;X=[round(i.width*h/i.height) for _,i in L];rows=[L[:6],L[6:]];o=Image.new('RGB',(2560,1330),'#EFEBE4');d=ImageDraw.Draw(o);f=ImageFont.truetype(KS,22,index=1)
        for r,RR in enumerate(rows):
            x=20
            for n,i in RR:w=round(i.width*h/i.height);o.paste(i.resize((w,h)),(x,10+r*665));d.text((x,10+r*665+h+4),n,'#333',font=f);x+=w+18
        o.save(f'/home/claude/review/광고판/1F_광고판_{nm}.jpg',quality=90)
    print(len(J),[os.path.getsize(f'{H}/{j[k]}')//1024 for j in J for k in('앞','뒤')])
