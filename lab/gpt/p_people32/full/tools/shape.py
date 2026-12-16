"""Cross-section fitting. The drawings are the only coordinate source.
 R19.3 OneStudy: source-specific edge mask, normalized scanlines, facial relief and shoulder-to-shoe landmarks.
 Additional constraints: cross-profile geometry, armpit and hem transitions, own texture, weighted skeleton."""
import numpy as np
from scipy import ndimage as nd
from pathlib import Path
import json,os
SEX='FMFMFMFMMFMFFMFMFMFM MFMFFMFMMFMF'.replace(' ','')
HEIGHTS=[1.65,1.78,1.62,1.72,1.64,1.79,1.63,1.73,1.76,1.64,1.72,1.59,1.67,1.81,1.64,1.75,1.64,1.77,1.63,1.72,1.78,1.65,1.71,1.59,1.65,1.79,1.63,1.74,1.76,1.64,1.72,1.59]
SPLIT=[.53,.546,.539,.548,.536,.546,.541,.542,.538,.536,.547,.544,.794,.54,.551,.616,.787,.542,.696,.542,.543,.66,.544,.667,.811,.546,.55,.609,.535,.78,.543,.663]
def smooth(t,a,b):
 x=np.clip((t-a)/(b-a),0,1)
 return x*x*(3.-2.*x)
def mix(a,b,w):return a+(b-a)*w
def profile(mask):
 h,w=mask.shape
 left=np.argmax(mask,axis=1);right=w-1-np.argmax(mask[:,::-1],axis=1)
 mid=(left+right)/2
 return left,right,mid
def blur(a,s=3):return nd.gaussian_filter1d(np.asarray(a,dtype=float),s,mode='nearest')
def valley(image,center,radius,start,end):
 # trace the narrow valley at the sleeve seam, using a smooth horizontal centreline prior.
 h,w=image.shape;sm=nd.gaussian_filter(image.astype(float),(.9,.76))
 v=nd.gaussian_filter1d(sm,5,axis=1)-sm
 score=np.clip((v)/15,-3,4) - np.square((np.arange(w)[None,:]-center[:,None])/radius)
 score[:start]=0;score[end:]=0
 ix=np.zeros((end-start,w),dtype=np.int8);q=score[start]
 for i in range(start+1,end):
  rows=np.stack([np.roll(q,j)-abs(j)*.47 for j in (-2,-1,0,1,2)])
  ix[i-start]=rows.argmax(0)-2;q=score[i]+rows.max(0)
 p=np.zeros(h);p[end-1]=q.argmax()
 for i in range(end-1,start,-1):p[i-1]=p[i]-ix[i-start,int(p[i])]
 p[:start]=p[start];p[end:]=p[end-1]
 return blur(np.clip(p,center-radius*1.28,center+radius*1.28),3.3)
def extended(a,m):
 # exclude the paper; continue nearest valid texel under the outer 1 px.
 idx=nd.distance_transform_edt(~m,return_indices=True,return_distances=False)
 return a[tuple(idx)]
def fit(num):
 data=np.load('scratch/%02d.npz'%num)
 F,S=data['F'],data['S'];FM,SM=data['FM'],data['SM']
 H,W=FM.shape;H2,W2=SM.shape
 t=np.linspace(0,1,H);t2=np.linspace(0,1,H2)
 l,r,c=profile(FM);sl,sr,sc=profile(SM)
 cx=np.median(c[round(.33*H):round(.485*H)])
 cz=np.median(sc[round(.3*H2):round(.44*H2)])
 # overall edge width in units of height, with a level-specific centreline
 left=(blur(l,2.05)-cx)/H;right=(blur(r,2.05)-cx)/H
 front=(cz-np.interp(t,t2,blur(sl,1.5)))/H2
 back=(cz-np.interp(t,t2,blur(sr,2.25)))/H2
 # Landmark registration: the artist placed the jaw slightly higher in side drawings.
 a=blur(F[:,int(cx)-7:int(cx)+7].mean((1,2)),1.05)
 jf=np.argmin(a[round(.143*H):round(.185*H)])/H+.143
 diff=np.gradient(blur(front,2));js=np.argmin(diff[round(.138*H):round(.178*H)])/H+.138
 time=t2-(jf-js)*smooth(t2,.009,.094)*(1.-smooth(t2,jf,.235))
 split=SPLIT[num-1]
 if split>.60:
  def hem(lft,rgt):
   h=len(lft);delta=np.diff(blur(rgt-lft,2))
   pick=np.arange(round(h*max(.592,split-.042)),round(h*(split+.056)))
   return pick[np.argmin(delta[pick])]/h
  hf,hs=hem(l,r),hem(sl,sr)
  time+=(hs-hf)*smooth(t2,.575,hf)*(1.-smooth(t2,hf,.937))
  split=hf+.004
 warp=np.clip(np.rint(time*(H2-1)).astype(int),0,H2-1)
 S=S[warp];SM=SM[warp]
 S=extended(S,SM)
 # Where the hanging hair encloses the white paper, continue its lower edge.
 if SEX[num-1]=='F':
  rows=(t2>.078)&(t2<.210)
  patch=S[rows].copy()
  avg=patch.mean(2)
  paper=(avg>209)&((patch.max(2)-patch.min(2))<32)
  dark=avg<102
  if np.any(dark):
   take=extended(patch,dark)
   gap=paper&(np.arange(patch.shape[1])[None,:]>patch.shape[1]*.43)
   S[rows]=np.where(gap[...,None],take,patch)
 sl,sr,sc=profile(SM)
 front=(cz-np.interp(t,t2,blur(sl,1.5)))/H2
 back=(cz-np.interp(t,t2,blur(sr,2.25)))/H2
 armEnd=np.argmin(np.diff(blur(r.astype(float)-l,2.4))[round(.556*H):round(.611*H)])/H+.556
 armEnd=np.clip(armEnd,.573,.596)
 female=SEX[num-1]=='F'
 lumi=F.mean(2)
 seam0=[.21,.28,.357,.435,.493,.519,.548,.58]
 seam1=np.array([.046,.052,.05,.046,.044,.035,.031,.025])*(1 if female else 1.05)
 armStarts=.252
 xMid=(left+right)*.5
 xRad=((right-left)*.5)
 # sleeves derived from the source by minimum-cost traces with a weak width prior
 seam={}
 for s,d in ((-1,left),(1,right)):
  anchor=np.interp(t,seam0,seam1)
  target=(d-s*anchor)*H+cx
  a=(valley(lumi,target,11,round(.23*H),round(.514*H))-cx)/H
  a=mix(a,d-s*anchor,smooth(t,.485,.542))
  seam[s]=a
 # For hands use the uninterrupted clothing edge at the fingertips as end constraint.
 xbody0=left.copy();xbody1=right.copy()
 arm={}
 for sign,d,xbody in [(-1,left,xbody0),(1,right,xbody1)]:
  e=seam[sign]
  p0=round(.53*H);p1=round((armEnd+.013)*H)
  xs=np.arange(p0,p1)
  e[xs]=mix(e[p0],d[p1],(xs-p0)/(p1-p0))
  e=blur(e,10.4);e=mix(e,d,smooth(t,armEnd+.005,armEnd+.016))
  v=d-sign*.0008
  outer=mix(v,np.interp(t,[armEnd-.014,armEnd+.01],[v[round((armEnd-.014)*H)],e[round(armEnd*H)]+sign*.010]),smooth(t,armEnd-.015,armEnd-.003))
  xbody[:]=mix(d,e,smooth(t,armStarts-.008,armStarts))
  z0=(front+back)*.5
  zc=blur(z0,14)+np.interp(t,[.198,.25,.343,.414,.475,.535,.59],[0,-.011,-.016,-.014,-.004,.004,.012])
  zrad=np.interp(t,[.20,.24,.29,.344,.405,.456,.512,.523,.555,.585],[.045,.045,.043,.04,.038,.034,.03,.023,.028,.015])
  zrad*=np.clip(np.median((front-back)[round(.24*H):round(.36*H)])/.176,.89,1.14)
  xarm=e-sign*(.0024*(1-smooth(t,.474,.53)))
  xarm=mix(xarm,e+sign*.005,smooth(t,armEnd-.012,armEnd))
  xrad=np.maximum(.002,(outer-xarm)*sign*.5)
  xrad*=1-.70*smooth(t,armEnd-.007,armEnd)
  zrad*=1-.62*smooth(t,armEnd-.008,armEnd)
  arm[sign]=[(outer+xarm)*.5,xrad,zc,zrad]
 # Eye / nose landmarks from this profile's foremost facial curve.
 local=(t>.073)&(t<.136);m=front-nd.gaussian_filter1d(front,9)
 nose=t[np.argmax(np.where(local,m,-10))]
 if not .083<nose<.123:nose=.105
 chin=jf;eye=nose-.021
 torso=[(xbody0+xbody1)*.5,(xbody1-xbody0)*.5,(front+back)*.5,(front-back)*.5]
 legs={}
 center=blur(c,16)
 inner={};i0=round(H*split)
 # A blank gap in the trouser/knee region marks the actual inner leg edge.
 field=(F.min(2)<232)
 for sign in (-1,1):
  ar=np.arange(W)[None,:]
  inside=np.where(field&((ar-center[:,None])*sign>=0),(ar-center[:,None])*sign,np.inf).min(1)
  inside[~np.isfinite(inside)]=0;inside=np.clip(inside,.8,H*.045)
  interior=blur(inside,2.4)*smooth(t,split-.003,split+.014)
  x0=(center-cx+sign*interior)/H
  x1=right if sign==1 else left
  x0=mix(x0,np.clip(x0,x0[round(.978*H)]-.006,x0[round(.978*H)]+.006),smooth(t,.98,1.0))
  x1=mix(x1,xbody1 if sign==1 else xbody0,1-smooth(t,.572,.60))
  xcen=(x0+x1)*.5;xrad=np.maximum((x1-x0)*sign*.5,.003)
  xcen=mix(xcen,xcen[round(.982*H)],smooth(t,.984,1))
  xrad=mix(xrad,xrad[round(.982*H)]*.77,smooth(t,.984,1))
  legZ=(front+back)*.5
  legs[sign]=[xcen,xrad,legZ,(front-back)*.5]
 return dict(num=num,t=t,H=H,W=W,H2=H2,W2=W2,S=S,F=F,FM=FM,SM=SM,cx=cx,cz=cz,torso=torso,arms=arm,legs=legs,nose=nose,chin=chin,eye=eye,split=split,armEnd=armEnd,armStart=armStarts,female=female,height=HEIGHTS[num-1])
def surface(d,name,t,theta):
 t=np.asarray(t);theta=np.asarray(theta)
 s=1 if name.endswith('L') else -1
 isarm=name.startswith('Arm');isleg=name.startswith('Leg')
 pr=d['arms'][s] if isarm else d['legs'][s] if isleg else d['torso']
 xc,rx,zc,rz=(np.interp(t,d['t'],q) for q in pr)
 a=np.sin(theta);b=np.cos(theta)
 power=.91 if isarm else .84 if isleg else .865
 exponent=mix(1.0,power,smooth(t,.125,.231))
 dx=np.sign(a)*np.abs(a)**exponent
 dz=np.sign(b)*np.abs(b)**exponent
 x=xc+rx*dx;z=zc+rz*dz
 if name=='Torso':
  front=np.maximum(b,0.)
  # Preserve measured profile. Restrict bridge relief to the centre of the face.
  tip=np.exp(-np.square((t-d['nose'])/.012))
  o=np.exp(-np.square((t-d['eye'])/.009))
  cheek=np.exp(-np.square((t-d['nose'])/.026))*np.exp(-np.square((np.abs(dx)-.49)/.22))
  # A thin fringe cannot pull the whole jawline forward. At cheek height retain
  # the measured chin centre, then retract the side into the source hair mass.
  tx=np.abs(dx*rx)
  jaw=smooth(t,d['chin']-.071,d['chin']-.026)*(1-smooth(t,d['chin']-.002,d['chin']+.031))
  # Retain the measured outer hair silhouette behind a narrower jaw: the front
  # half section tapers to the cheek. Its rear half broadens to the full hair.
  if d['female']:
   wg=.050-.019*smooth(t,d['chin']-.051,d['chin']+.001)
   w0=np.minimum(wg,rx)
   faceAmount=smooth(t,.030,.071)*(1-smooth(t,d['chin']+.008,d['chin']+.041))
   merge=smooth(-b,-.088,.365)
   side_x=mix(w0*dx,np.sign(a)*rx*np.sqrt(np.clip(1-((b+.349)/.651)**2,0.,1.)),merge)
   x=xc+mix(rx*dx,side_x,faceAmount)
   z=z-front*.013*jaw*smooth(tx,.013,.051)
  else:z=z-front*.008*jaw*smooth(tx,.014,.046)
  z=z-(.0085*tip*(1-np.exp(-np.square(dx/.184)))+.0025*o*np.exp(-np.square((np.abs(dx)-.394)/.18))-.0016*cheek)*front
 return x,z,dx,dz
if __name__=='__main__':
 from PIL import Image,ImageDraw
 image=Image.new('RGB',(8*205,4*352),'#ffffff')
 for num in range(1,33):
  d=fit(num);f=Image.fromarray(d['F']);dr=ImageDraw.Draw(f)
  H=d['H'];cx=d['cx']
  for s,clr in [(-1,'#005eba'),(1,'#005eba')]:
   for n,p in [('Leg',d['legs'][s]),('Arm',d['arms'][s])]:
    for sign in [1,-1]:
     x=p[0]+p[1]*sign;tt=d['t']
     dr.line([(float(x[i]*H+cx),i) for i,t in enumerate(tt) if (n=='Arm' and d['armStart']<t<d['armEnd']) or (n=='Leg' and t>d['split'])],clr,2)
  for a in [d['split'],d['nose'],d['armEnd'],d['armStart']]:dr.line([(0,a*H),(d['W'],a*H)],'#d72112',2)
  both=Image.new('RGB',(d['W']+d['W2']+10,H),'white');both.paste(f);both.paste(Image.fromarray(d['S']).resize((d['W2'],H)),(d['W']+10,0));both.thumbnail((200,342))
  image.paste(both,((num-1)%8*205+3,(num-1)//8*352+3))
 image.save('qa/trace.jpg',quality=92)

