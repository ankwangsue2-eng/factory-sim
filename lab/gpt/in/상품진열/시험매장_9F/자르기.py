#!/usr/bin/env python3
"""초록 배경 상품 그림(그림/D1·N1·S1.jpg)을 칸마다 잘라 배경을 투명하게 → 조각/<번호>.webp, 묶음 그림 상품묶음_1024.webp + 상품묶음.json.
덧칠 없음: 배경 지우기, 초록 비침 빼기, 여백 자르기만."""
import json,os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__));P={}
for k,n in (('D1',2),('N1',3),('S1',4)):
    im=np.asarray(Image.open(f'{H}/그림/{k}.jpg').convert('RGB'),float);S=im.shape[0]
    for j in range(n*n):
        r,c=divmod(j,n);x=im[round(r*S/n):round((r+1)*S/n),round(c*S/n):round((c+1)*S/n)].copy()
        R,G,B=x[...,0],x[...,1],x[...,2];mx=np.maximum(R,B);ex=G-mx
        full=np.median(ex[[2,2,-3,-3],[2,-3,2,-3]])                       # 이 칸 배경의 초록 세기
        e=nd.gaussian_filter(ex,.9)                                       # 화면 사진(JPG) 얼룩을 고르게
        a=np.clip(1-(e/full-.14)/.5,0,1)
        a=np.clip((nd.gaussian_filter(a,.7)-.22)/.66,0,1)                 # 가장자리 반 픽셀 안쪽으로
        if k+str(j)=='S13':a=np.clip(1-(ex/full-.3)/.6,0,1)              # 가는 철사 받침: 다듬지 않고 그대로
        lab,m=nd.label(a>.5);sz=nd.sum(np.ones_like(a),lab,range(1,m+1))
        keep=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>max(sz)*.0015]);a*=nd.binary_dilation(keep,iterations=3)|nd.binary_fill_holes(keep)
        near=nd.minimum_filter(a,5)<.9
        x[...,1]=np.where(near,np.minimum(G,(R+B)/2+(R>B)*(R-B)*.18),np.minimum(G,mx+2))                                      # 초록 비침 빼기
        ys,xs=np.where(a>.25);t=slice(max(ys.min()-2,0),ys.max()+3),slice(max(xs.min()-2,0),xs.max()+3)
        o=Image.fromarray(np.dstack([x,a*255]).clip(0,255).astype('uint8'),'RGBA').crop((t[1].start,t[0].start,min(t[1].stop,x.shape[1]),min(t[0].stop,x.shape[0])))
        cut=int((a[[0,-1]]>.3).sum()+(a[:,[0,-1]]>.3).sum())
        o.save(f'{H}/조각/{k}-{j+1}.webp',quality=90);P[f'{k}-{j+1}']=(o,cut)
bad=[k for k,(o,c) in P.items() if c];print('칸 밖으로 잘린 것',bad or 0)
# 묶음 그림 1024×1024: 대표 긴 변 230, 일반 172, 단순 128
lim={'D':230,'N':172,'S':128};L=[]
for k,(o,_) in P.items():
    s=min(1,lim[k[0]]/max(o.size));L.append((k,o.resize((max(1,round(o.width*s)),max(1,round(o.height*s))),Image.LANCZOS)))
L.sort(key=lambda t:-t[1].height);A=Image.new('RGBA',(1024,1024));x=y=4;h=0;M={}
for k,o in L:
    if x+o.width+4>1024:x=4;y+=h+6;h=0
    assert y+o.height<=1020,'묶음이 넘침'
    A.paste(o,(x,y));M[k]=[x,y,o.width,o.height];x+=o.width+6;h=max(h,o.height)
A.save(H+'/상품묶음_1024.webp',quality=86)
json.dump({'크기':1024,'칸[x,y,w,h]':dict(sorted(M.items()))},open(H+'/상품묶음.json','w'),ensure_ascii=False,indent=0)
print(len(M),'조각, 쓴 높이',y+h,'묶음 KB',os.path.getsize(H+'/상품묶음_1024.webp')//1024)
W=Image.new('RGB',(1500,1500),'#D8D2C6')
for i,k in enumerate(sorted(P,key=lambda k:(k[0],int(k.split('-')[1])))):
    o=P[k][0].copy();o.thumbnail((230,230));W.paste(o,(i%6*250+10+(230-o.width)//2,i//6*250+10+230-o.height),o)
os.makedirs('/home/claude/review/상품진열',exist_ok=True);W.save('/home/claude/review/상품진열/조각_모아보기.jpg',quality=88)
