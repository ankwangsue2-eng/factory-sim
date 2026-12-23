#!/usr/bin/env python3
"""층 상품 그림(단색 배경 2x2·3x3)을 낱개로 잘라 묶음과 json으로.
  python3 lab/gpt/in/상품진열/낱개자르기.py 7F      (그림 = <층>/재질글씨그림/F01.jpg …, 결과 = <층>/재질글씨그림/조각/·상품묶음_N.webp·상품묶음.json)
배경색(파랑·자홍·초록)은 그림 네 귀퉁이에서 스스로 알아냄. 덧칠 없음: 배경 지우기·배경색 비침 빼기·가장자리 바탕색 기운 빼기·여백 자르기만."""
import sys,re,os,json,glob
import numpy as np
from PIL import Image
from scipy import ndimage as nd
F=sys.argv[1];D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+f'/{F}/재질글씨그림/'
txt=open(D+'필요목록.md').read();SH={}
for m in re.finditer(r'^\| ([A-Z]\d\d) \| ([^|]+) \| 1:1 (\d)x(\d) \| ([^|]+) \|',txt,re.M):SH[m[1]]=(m[2].strip(),int(m[3]),[s.strip() for s in m[5].split(',')],int(m[4]))
def key(x):
    R,G,B=x[...,0],x[...,1],x[...,2]
    return {'파랑':B-np.maximum(R,G),'자홍':np.minimum(R,B)-G,'초록':G-np.maximum(R,B)}
def clean(x,ex,full,bg,near):      # 배경색이 섞인 만큼 빼서 원래 색으로(가장자리와 비치는 유리만)
    t=np.clip(ex/full,0,.88);t=np.where(near|(t>.35),t,0)[...,None];x[:]=np.clip((x-t*bg)/(1-t),0,255)
    solid=nd.minimum_filter(1-np.clip(ex/full,0,1),5)>.9          # 테두리 2~3픽셀은 바로 안쪽 색을 그대로 이음
    d,ix=nd.distance_transform_edt(~solid,return_indices=True);m=near&(d<=4)
    x[m]=x[ix[0][m],ix[1][m]]
    k=np.argsort(bg);r=near|(t[...,0]>.15)                        # 남은 배경색 기운 지우기(자홍 = 빨강·파랑 같이, 파랑·초록 = 그 색만)
    if bg[k[1]]>150:e=np.maximum(np.minimum(x[...,k[1]],x[...,k[2]])-x[...,k[0]],0)*r*.85;x[...,k[1]]-=e;x[...,k[2]]-=e
    else:x[...,k[2]]=np.where(r,np.minimum(x[...,k[2]],np.maximum(x[...,k[0]],x[...,k[1]])),x[...,k[2]])
def hue(x):
    R,G,B=x[...,0],x[...,1],x[...,2];return np.arctan2(1.732*(G-B),2*R-G-B)
def fringe(x,a,c,bg):              # 가장자리 몇 픽셀에 남은 바탕색 기운: 안쪽 이웃보다 바탕색 쪽인 픽셀만 이웃 색으로(밝기는 그대로). 안쪽 색은 안 건드림
    d=nd.distance_transform_edt(np.pad(a>.5,1))[1:-1,1:-1];v=np.stack([nd.gaussian_filter(x[...,i],.5) for i in range(3)],-1);e=key(v)[c]
    far=lambda u:np.abs((hue(u)-hue(bg)+np.pi)%(2*np.pi)-np.pi)
    sat=v.max(-1)-v.min(-1);h=far(v);deep=d>6;own=deep.any() and ((h<1.05)&(sat>25))[deep].mean()>.3     # own = 원래 바탕색 비슷한 상품(분홍·보라): 가장자리 말고는 안 건드림
    hole=(a>.5)&(e>12)&(h<.85)&(not own);hole&=~nd.binary_dilation(nd.binary_opening(hole,np.ones((9,9))),iterations=5)   # 살 사이로 비친 가는 바탕색 줄
    core=hole;hole=nd.binary_dilation(core,iterations=3)&(a>.5)
    q=np.where((a>.85)&~hole,np.exp(-np.clip(e,-150,150)/12),0)
    def low(w):                                                   # 둘레에서 바탕색 기운이 가장 적은 색
        k=np.ones(w);f=lambda u:nd.correlate1d(nd.correlate1d(u,k,0,mode='constant'),k,1,mode='constant');n=f(q);return np.stack([f(x[...,i]*q) for i in range(3)],-1)/np.maximum(n,1e-30)[...,None],n>1e-20
    l,ok=low(13);hole=nd.binary_dilation(core&ok&((l[...,0]>=np.maximum(l[...,1],l[...,2])-8)|((h<.5)&(e>20)&(d<=14))),iterations=3)&(a>.5)  # 파랑·초록 바탕 위의 빨강·보라 무늬는 진짜 색이라 뺌(팔과 몸 사이처럼 가장자리에 붙은 틈은 지움)
    di,ix=nd.distance_transform_edt((d<=6)|hole,return_indices=True);ref=x[ix[0],ix[1]];re=e[ix[0],ix[1]]            # 두꺼운 곳: 가장 가까운 안쪽
    thin=((di>9)|hole);use=thin&ok
    if not own:                                                   # 가는 끈 전체가 물들었으면 물들지 않은 가장 가까운 자리에서 가져옴
        tint=lambda u:(far(u)<1.15)&(u.max(-1)-u.min(-1)>12);good=(d>4)&~hole&~tint(v)
        if good.any():D2,I2=nd.distance_transform_edt(~good,return_indices=True);g=thin&(D2<45)&(~ok|tint(l));l[g]=x[I2[0][g],I2[1][g]];use|=g
    ref=np.where(use[...,None],l,ref);re=np.where(use,key(l)[c],re)
    m=(((a>.02)&(d<=6))|hole)&(use|(di<=9))&(e>re+4);W=np.array([.3,.59,.11]);k=np.clip((x@W+8)/(ref@W+8),.4,1.6)[...,None]
    x[m]=np.clip(ref*k,0,255)[m]
def bleed(o):                      # 투명한 자리를 이웃 색으로 채움(webp가 색을 뭉개도 바탕색이 안 번지게)
    z=np.asarray(o).copy();ix=nd.distance_transform_edt(z[...,3]<128,return_distances=False,return_indices=True);m=z[...,3]<20;z[m,:3]=z[ix[0],ix[1],:3][m];return Image.fromarray(z,'RGBA')
P={};info={};bad=[]
os.makedirs(D+'조각',exist_ok=True)
for s,(shop,n,names,rw) in SH.items():          # n = 가로 칸, rw = 세로 줄
    if not os.path.exists(D+s+'.jpg'):print('아직 없음',s);continue
    im=np.asarray(Image.open(D+s+'.jpg').convert('RGB'),float);S=im.shape[0];K=key(im)
    cor=[K0[[3,3,-4,-4],[3,-4,3,-4]].mean() for K0 in K.values()];c=list(K)[int(np.argmax(cor))]
    for j in range(n*rw):
        r,q=divmod(j,n);t=(slice(round(r*S/rw),round((r+1)*S/rw)),slice(round(q*S/n),round((q+1)*S/n)));x=im[t].copy();ex=key(x)[c]
        full=np.median(ex[[2,2,-3,-3],[2,-3,2,-3]])
        a=np.clip(1-(nd.gaussian_filter(ex,.9)/full-.14)/.5,0,1);a=np.maximum(np.clip((nd.gaussian_filter(a,.7)-.22)/.66,0,1),np.clip((.62-ex/full)/.35,0,1))
        lab,m=nd.label(a>.5);sz=nd.sum(np.ones_like(a),lab,range(1,m+1));edge=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))
        keep=np.isin(lab,[i+1 for i,v in enumerate(sz) if v>max(sz)*.0015 and not(i+1 in edge and v<max(sz)*.05)])
        a*=nd.binary_dilation(keep,iterations=3);clean(x,ex,full,np.median(x[[2,2,-3,-3],[2,-3,2,-3]],0),nd.minimum_filter(a,5)<.9)
        fringe(x,a,c,np.median(im[[3,3,-4,-4],[3,-4,3,-4]],0))
        if (a[[0,-1]]>.3).sum()+(a[:,[0,-1]]>.3).sum():bad.append(f'{s}-{j+1}')
        ys,xs=np.where(a>.25);y0,y1,x0,x1=max(ys.min()-2,0),ys.max()+3,max(xs.min()-2,0),xs.max()+3
        o=Image.fromarray(np.dstack([x,a*255]).clip(0,255).astype('uint8'),'RGBA').crop((x0,y0,min(x1,x.shape[1]),min(y1,x.shape[0])))
        k=f'{s}-{j+1}';o=bleed(o);o.save(D+f'조각/{k}.webp',quality=90,exact=True);P[k]=o;info[k]=dict(이름=names[j],매장=shop)
print('조각',len(P),'· 칸 밖으로 나간 것',bad or 0)
# 묶음: 2x2 긴 변 230, 3x3 긴 변 184, 1024 한 장이 차면 다음 장
L=[]
for k,o in P.items():
    s=min(1,(230 if SH[k[:3]][1]==2 else 184)/max(o.size));L.append((k,o.resize((max(1,round(o.width*s)),max(1,round(o.height*s))),Image.LANCZOS)))
L.sort(key=lambda t:-t[1].height);pages=[];x=y=4;h=0
for k,o in L:
    if not pages or x+o.width+4>1024:x=4;y+=h+6;h=0
    if not pages or y+o.height>1020:pages.append(Image.new('RGBA',(1024,1024)));x=y=4;h=0
    pages[-1].paste(o,(x,y));info[k].update(묶음=len(pages),칸=[x,y,o.width,o.height]);x+=o.width+6;h=max(h,o.height)
for f in glob.glob(D+'상품묶음_*.webp'):os.remove(f)
for i,p in enumerate(pages,1):p.save(D+f'상품묶음_{i}.webp',quality=86)
json.dump({'층':F,'크기':1024,'칸 뜻':'[x,y,폭,높이] 왼쪽 위 기준','상품':dict(sorted(info.items()))},open(D+'상품묶음.json','w'),ensure_ascii=False,indent=1)
print('묶음',len(pages),'장',[os.path.getsize(D+f'상품묶음_{i+1}.webp')//1024 for i in range(len(pages))],'KB')
O=f'/home/claude/review/{F}_새그림/';os.makedirs(O,exist_ok=True)
for s in sorted({k[:3] for k in P}):
    n,rw=SH[s][1],SH[s][3];W=Image.new('RGB',(n*300,rw*300),'#D8D2C6')
    for j in range(n*rw):
        o=P[f'{s}-{j+1}'].copy();o.thumbnail((280,280));W.paste(o,(j%n*300+10+(280-o.width)//2,j//n*300+290-o.height),o)
    W.save(O+f'{s}_낱개.jpg',quality=88)
# 닮은 것 후보(색·좌우 무시)
V=[]
for k,o in P.items():
    z=np.asarray(o.resize((24,24)),float)/255;m=z[...,3]>.3;g=z[...,:3].mean(-1);g=np.where(m,(g-g[m].mean())/(g[m].std()+.05),0);V.append((k,np.stack([z[...,3]*2,g*.6]),o.width/o.height))
W=[f"{a} {info[a]['이름']} ≒ {b} {info[b]['이름']} ({d:.2f})" for i,(a,u,p) in enumerate(V) for b,v,q in V[i+1:] if abs(np.log(p/q))<=.22 for d in [min(np.sqrt(((u-v)**2).mean()),np.sqrt(((u-v[:,:,::-1])**2).mean()))] if d<.27]
print('닮은 후보',len(W),*W,sep='\n  ')
