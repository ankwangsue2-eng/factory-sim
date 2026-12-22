#!/usr/bin/env python3
"""층 상품 그림(단색 배경 2x2·3x3)을 낱개로 잘라 묶음과 json으로.
  python3 lab/gpt/in/상품진열/낱개자르기.py 7F      (그림 = <층>/재질글씨그림/F01.jpg …, 결과 = <층>/재질글씨그림/조각/·상품묶음_N.webp·상품묶음.json)
배경색(파랑·자홍·초록)은 그림 네 귀퉁이에서 스스로 알아냄. 덧칠 없음: 배경 지우기·배경색 비침 빼기·여백 자르기만."""
import sys,re,os,json,glob
import numpy as np
from PIL import Image
from scipy import ndimage as nd
F=sys.argv[1];D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+f'/{F}/재질글씨그림/'
txt=open(D+'필요목록.md').read();SH={}
for m in re.finditer(r'^\| ([DNF]\d\d) \| ([^|]+) \| 1:1 (\d)x\d \| ([^|]+) \|',txt,re.M):SH[m[1]]=(m[2].strip(),int(m[3]),[s.strip() for s in m[4].split(',')])
def key(x):
    R,G,B=x[...,0],x[...,1],x[...,2]
    return {'파랑':B-np.maximum(R,G),'자홍':np.minimum(R,B)-G,'초록':G-np.maximum(R,B)}
def clean(x,c,near):
    R,G,B=[x[...,i].copy() for i in range(3)]
    if c=='파랑':x[...,2]=np.where(near,np.minimum(B,np.maximum(R,G)),np.minimum(B,np.maximum(R,G)+40))
    if c=='초록':x[...,1]=np.where(near,np.minimum(G,(R+B)/2+np.maximum(R-B,0)*.18),np.minimum(G,np.maximum(R,B)+2))
    if c=='자홍':
        e=np.maximum(np.minimum(R,B)-G,0);k=np.where(near,1,np.where(e>70,.6,0));x[...,0]=R-e*k;x[...,2]=B-e*k
P={};info={};bad=[]
os.makedirs(D+'조각',exist_ok=True)
for s,(shop,n,names) in SH.items():
    if not os.path.exists(D+s+'.jpg'):print('아직 없음',s);continue
    im=np.asarray(Image.open(D+s+'.jpg').convert('RGB'),float);S=im.shape[0];K=key(im)
    cor=[K0[[3,3,-4,-4],[3,-4,3,-4]].mean() for K0 in K.values()];c=list(K)[int(np.argmax(cor))]
    for j in range(n*n):
        r,q=divmod(j,n);t=(slice(round(r*S/n),round((r+1)*S/n)),slice(round(q*S/n),round((q+1)*S/n)));x=im[t].copy();ex=key(x)[c]
        full=np.median(ex[[2,2,-3,-3],[2,-3,2,-3]])
        a=np.clip(1-(nd.gaussian_filter(ex,.9)/full-.14)/.5,0,1);a=np.clip((nd.gaussian_filter(a,.7)-.22)/.66,0,1)
        lab,m=nd.label(a>.5);sz=nd.sum(np.ones_like(a),lab,range(1,m+1));edge=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))
        keep=np.isin(lab,[i+1 for i,v in enumerate(sz) if v>max(sz)*.0015 and not(i+1 in edge and v<max(sz)*.05)])
        a*=nd.binary_dilation(keep,iterations=3);clean(x,c,nd.minimum_filter(a,5)<.9)
        if (a[[0,-1]]>.3).sum()+(a[:,[0,-1]]>.3).sum():bad.append(f'{s}-{j+1}')
        ys,xs=np.where(a>.25);y0,y1,x0,x1=max(ys.min()-2,0),ys.max()+3,max(xs.min()-2,0),xs.max()+3
        o=Image.fromarray(np.dstack([x,a*255]).clip(0,255).astype('uint8'),'RGBA').crop((x0,y0,min(x1,x.shape[1]),min(y1,x.shape[0])))
        k=f'{s}-{j+1}';o.save(D+f'조각/{k}.webp',quality=90);P[k]=o;info[k]=dict(이름=names[j],매장=shop)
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
    n=SH[s][1];W=Image.new('RGB',(n*300,n*300),'#D8D2C6')
    for j in range(n*n):
        o=P[f'{s}-{j+1}'].copy();o.thumbnail((280,280));W.paste(o,(j%n*300+10+(280-o.width)//2,j//n*300+290-o.height),o)
    W.save(O+f'{s}_낱개.jpg',quality=88)
# 닮은 것 후보(색·좌우 무시)
V=[]
for k,o in P.items():
    z=np.asarray(o.resize((24,24)),float)/255;m=z[...,3]>.3;g=z[...,:3].mean(-1);g=np.where(m,(g-g[m].mean())/(g[m].std()+.05),0);V.append((k,np.stack([z[...,3]*2,g*.6]),o.width/o.height))
W=[f"{a} {info[a]['이름']} ≒ {b} {info[b]['이름']} ({d:.2f})" for i,(a,u,p) in enumerate(V) for b,v,q in V[i+1:] if abs(np.log(p/q))<=.22 for d in [min(np.sqrt(((u-v)**2).mean()),np.sqrt(((u-v[:,:,::-1])**2).mean()))] if d<.34]
print('닮은 후보',len(W),*W,sep='\n  ')
