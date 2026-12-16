"""Individual fitted lower garment and footwear studies from the supplied dual-view drawings.
Coordinates follow the source camera (front x, front y, profile x), in pixels. The pair are
registered by ankle, crotch and cuff. No material or geometry is copied from another person."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.interpolate import PchipInterpolator
WD=Path(__file__).resolve().parent
pi=np.pi
def blend(a,b,t):return (1-t)*a+t*b
def smooth(a,b,x):
 t=np.clip((x-a)/(b-a),0.,1.);return t*t*(3-2*t)
def interp(t,k):
 a=np.asarray(k,float);return PchipInterpolator(a[:,0],a[:,1:],axis=0)(np.clip(t,a[0,0],a[-1,0]))
def sample(m,x,y):
 x,y=np.broadcast_arrays(x,y)
 return np.stack([nd.map_coordinates(m[:,:,k],(y,x),mode='nearest',order=1)for k in range(3)],-1)
def unit(P):return P/np.linalg.norm(P,axis=1,keepdims=True).clip(1e-10)
def fill(m,mask):
 h,w=mask.shape
 v,u=nd.distance_transform_edt(~mask,return_distances=False,return_indices=True)
 return m[v,u]
def sp(x,p):return np.sign(x)*np.abs(x)**p

# Each cut list is [front row, outside radius from anatomical center, distance of inseam,
# anterior and posterior profile edges]. The far leg in a profile drawing has a different
# camera offset. Use the nearer seam to preserve the actual front and back on a single leg.
SPECS={
1:(170,475,630,1058,833,[
[475,104,3,24,177],[518,106,3,25,177],[543,112,3,29,181],[589,116,3,37,187],
[620,116,3,39,179],[636,115,3.5,40,173],[662,112,4,43,164],[700,106,7,47,161],
[740,99,10,54,159],[798,93,10,62,155],[822,89,10,65,157],[844,90,12,69,160],
[879,89,14,79,168],[908,89,13,84,172],[940,87,12,90,175],[982,83,11,98,176],
[1020,79,10,102,177],[1058,78,8,103,177]]),
2:(188.25,570,697,1121,869,[
[570,108,2,34,192],[604,109,2,35,193],[635,115,2,40,196],[663,116,2,43,185],
[697,117,2,47,178],[722,116,4,51,177],[746,115,7,54,176],[784,113,13,60,175],
[817,109,16,65,174],[849,105,18,68,175],[880,105,23,76,181],[907,106,24,82,184],
[944,107,25,90,188],[983,106,25,97,189],[1027,102,26,102,189],[1063,99,24,107,187],
[1080,100,24,108,187],[1101,97,26,108,187],[1121,94,29,105,186]]),
5:(167,472,640,1059,843,[
[472,100,2,23,173],[532,105,2,26,177],[565,109,2,31,179],[612,113,2,37,179],
[640,114,2,40,173],[668,111,3,43,168],[704,106,5,48,163],[740,101,7,55,161],
[794,95,8,62,159],[819,92,9,66,163],[846,91,10,70,165],[882,88,13,79,172],
[915,87,12,84,176],[949,85,12,94,177],[990,82,12,99,178],[1059,80,12,102,180]])}
# Outsole top/bottom and collar heights from the visible, nearer shoe in each profile drawing.
SOLE={
1:[[6,1142,1133,1131],[16,1147,1136,1120],[40,1152,1138,1111],[67,1154,1138,1097],[94,1152,1136,1072],[104,1151,1134,1075],[121,1148,1131,1095],[137,1147,1129,1097],[154,1146,1127,1084],[166,1144,1125,1092],[172,1135,1120,1120]],
2:[[9,1179,1169,1168],[20,1188,1171,1156],[47,1194,1175,1148],[83,1195,1176,1126],[105,1192,1173,1115],[132,1189,1170,1132],[160,1186,1166,1136],[181,1183,1163,1120],[189,1178,1159,1152]],
5:[[11,1140,1133,1132],[21,1147,1136,1119],[44,1152,1139,1113],[72,1153,1140,1098],[93,1151,1137,1083],[104,1149,1134,1106],[126,1143,1129,1098],[143,1146,1126,1093],[159,1147,1124,1086],[169,1143,1124,1100],[171,1139,1123,1121]]}
# measured offsets from centerline, shoe depth, upper height above ground, ankle center
FOOT={1:(53,36,7,172,32,94,37,133),2:(98,61,10,189,36,85,61,144),5:(52,36,12,171,31.5,83,37,133)}
class Garment:
 def __init__(self,num):
  self.i=num;self.mid,self.first,self.divide,self.hem,self.knee,self.boxes=SPECS[num]
  ref=np.load(WD/'../ref'/('%02d.npz'%num))
  self.a=ref['F'].astype(float);self.b=ref['S'].astype(float);self.H=len(self.a)
  self.aMask=ref['FM'].astype(bool);self.bMask=ref['SM'].astype(bool)
  self.canvas=np.zeros((1024,1024,3),'u1')+80;self.pos=[];self.uv=[];self.idx=[];self.g=[]
  self.ref=[self.cloth(im,j)for j,im in enumerate([self.a,self.b])]
 def cloth(self,m,side):
  x,y=np.meshgrid(np.arange(m.shape[1]),np.arange(m.shape[0]))
  r,g,b=m.transpose(2,0,1);light=m.mean(-1)
  if self.i in (1,5):
   ok=(b>r+3)&(r<123)&(light<137)
   if self.i==5:ok&=(light<75)
  else:
   ok=(r>b+15)&(g>b+8)&(r<201)&(r-g<32)&(light>45)&(light<182)
  ok&=(y>=self.first)&(y<self.hem+2)
  if side:ok&=(x>17)
  ok=nd.binary_opening(ok,iterations=1)
  if self.i==2:ok&=(y<self.hem-9)
  ok&=(y<(self.hem-3 if not side else self.hem+3))
  out=fill(m,ok)
  # The hand covers the upper outer seam in the profile. Interpolate over its silhouette
  # from the garment itself before mapping to avoid a second hand shadow during walking.
  A,B,C={1:(540,684,143),2:(612,715,143),5:(627,682,130)}[self.i]
  if side:
   ww=smooth(B+8,B-7,y)*smooth(49,60,x)*smooth(C,C-10,x)
   xa=53 if self.i!=2 else 58;xb=C-2
   k=nd.gaussian_filter1d(out[:,xa-2:xa+3].mean(1),7.,axis=0)
   l=nd.gaussian_filter1d(out[:,xb-2:xb+3].mean(1),7.,axis=0)
   k,l=(j[np.maximum(np.arange(len(m)),A+11),None,:] for j in (k,l))
   patch=blend(k,l,smooth(xa,xb,x)[...,None])
   out=blend(out,patch,ww[...,None])
   under=smooth(A+12,A-9,y)
   mat=nd.gaussian_filter(out[A+17:A+21].mean(0),(6.,0))
   out=blend(out,mat[None,:,:],under[...,None])
  else:
   xh=np.abs(x-self.mid)
   edge=smooth(91,111,xh)*smooth(B+12,B-8,y)
   patch=nd.gaussian_filter(out[:,int(self.mid+76):int(self.mid+94)].mean(1),(6.,0))[:,None,:]
   out=blend(out,patch*.89,edge[...,None])
   # Where the jacket covers the belt extrapolate the trouser fabric, preserving its own zipper.
   limit={1:532,2:612,5:619}[self.i]
   outer=smooth({1:28,2:9,5:24}[self.i],{1:44,2:32,5:39}[self.i],xh)
   patch=nd.gaussian_filter(out[limit+14:limit+19].mean(0),(3.,0))
   out=blend(out,patch[None,:,:],(smooth(limit+16,limit-18,y)*outer)[...,None])
   if self.i==2:
    # The hem of the bomber hides the top of the fly in front. Bring up the next clean seam.
    out[:627]=blend(out[:627],out[627:628],smooth(627,603,y[:627])[...,None])
    fix=(smooth(31,13,np.abs(x-self.mid-42))*smooth(639,628,y))[:,:,None]
    out=blend(out,out[np.minimum(np.arange(len(out))+22,len(out)-1)],fix)
    out=blend(out,nd.gaussian_filter(out[1097:1100].mean(0),(1.,0))[None,:,:],smooth(1101,1110,y)[...,None])
   if self.i==1:
    fix=(smooth(11,6,np.abs(x-self.mid-42))*smooth(554,539,y)*smooth(492,506,y))[:,:,None]
    out=blend(out,np.roll(out,-18,axis=1),fix)
  return out
 def push(self,p,uv,g,index):
  j=len(self.pos);self.pos.extend(p);self.uv.extend(uv);self.g.extend(g);self.idx.extend(index+j)
 def bitmap(self,box,data):
  x,y,w,h=box
  assert data.shape[:2]==(h,w),data.shape
  self.canvas[y-6:y+h+6,x-6:x+w+6]=np.pad(np.clip(data,0,255).astype('u1'),((6,6),(6,6),(0,0)),mode='edge')
 def grid(self,box,p,u,v,g,reverse,first=0,last=0,valid=None):
  x,y,w,h=box
  assert p.shape[0]==v.shape[0] and p.shape[1]==u.shape[1]
  uv=np.stack(np.broadcast_arrays(x+.5+(w-1)*u,y+.5+(h-1)*v),-1)/1024.
  ids=np.arange(p.shape[0]*p.shape[1]).reshape(p.shape[:2]);q=np.stack([ids[:-1,:-1],ids[1:,:-1],ids[1:,1:],ids[:-1,1:]],axis=-1)
  if valid is not None:q=q[valid]
  q=q.reshape(-1,4);index=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]);P=p.reshape(-1,3);U=uv.reshape(-1,2);G=np.broadcast_to(g,p.shape[:2]).flatten()
  for row,top in [(0,first),(-1,last)]:
   if not top:continue
   r=ids[row];ii=np.arange(r.size-1)
   j=len(P);P=np.vstack([P,p[row,:-1].mean(axis=0)]);U=np.vstack([U,uv[row].mean(axis=0)]);G=np.r_[G,G[r[0]]]
   cap=np.stack([r[:-1],r[1:],np.full_like(r[:-1],j)],axis=-1)
   if row==-1:cap=cap[:,::-1]
   index=np.concatenate([index,cap])
  if reverse:index=index[:,::-1]
  self.push(P,U,G,index)
 def leg(self,y,u,s):
  y,u=np.broadcast_arrays(y,u);i=self.i;p=self.divide;d=self.hem
  w,inner,l,r=interp(y,self.boxes).transpose(2,0,1)
  # Hip arcs share both center stitches. A tapered inner arch connects the pant legs.
  th=u*(2*pi)-pi/4;ang=np.minimum(u/.75,1)*pi
  co=np.cos(th);si=np.sin(th)
  delta=smooth(p-70,p+18,y)
  xleg=inner+(w-inner)*(.5+.5*sp(si,.94))
  zleg=(r+l)*.5-.5*(r-l)*sp(co,.92)
  outer=u<=.75
  xhip=w*sp(np.sin(ang),.90)
  zhip=.5*(l+r)-.5*(r-l)*sp(np.cos(ang),.91)
  zs=.5*(l+r)-.285*(r-l)*np.cos(ang)
  # Round the crotch seam gradually, resolving the double silhouette without hard section lines.
  x0=blend(xhip,xleg,smooth(p-70,p+23,y)*(.40+.6*np.sin(ang)))
  z0=blend(zhip,zleg,smooth(p-86,p+17,y))
  xt=blend(x0,xleg,smooth(p-10,p+30,y))
  zt=blend(z0,zleg,smooth(p-10,p+30,y))
  hinge=smooth(p-46,p+10,y)*(1-smooth(p+9,p+40,y))
  drop=np.sin(np.clip((u-.75)*4,0.,1.)*pi)
  tuck=smooth(p-48,p,y)*(1-smooth(p,p+5,y))
  x=np.where(outer,xt,xleg);z=np.where(outer,zt,zleg)
  x*=1-(1-smooth(0,.19,np.sin(ang)))*(1-smooth(p,p+21,y))
  z=blend(z,np.where(outer,zs,blend(.5*(l+r)+.285*(r-l),.5*(l+r)-.285*(r-l),4*(u-.75))),tuck*(1-smooth(.0,.46,np.maximum(0,np.sin(ang)))))
  x=np.where((u==0)|(u==1),np.where(y<=p,0.,x),x)
  z=np.where(u>=1,np.where(y<=p,.5*(l+r)-.285*(r-l)*tuck-.5*(r-l)*(1-tuck),z),z)
  # At exactly the inseam split the two inner arcs share a curved underside.
  x=np.where((u>.75)&(y<=p),0.,x)
  z=np.where((u>.75)&(y<=p),blend(.5*(l+r)+.285*(r-l),.5*(l+r)-.285*(r-l),4*(u-.75)),z)
  y0=y+hinge*(drop*7.5-4)
  cuff=smooth(d-41,d,y)
  cuffcurve=(1-np.abs(co)**2)*(9 if i!=2 else 4.5)
  y0=y0-cuff*cuffcurve
  # Slight knee pleats and indented pressed creases reproduce each fabric separately.
  knee=y-self.knee
  sag=6.2*si+3.5*co+1.9*s
  fold=((1.65 if i!=5 else .48)*np.exp(-(knee/42)**2)*np.sin((knee+sag)/5.25))
  pinch=(1.05 if i==1 else 1.36 if i==2 else .45)*np.exp(-((y-p-6)/40)**2)*np.sin((y+15*si+6*co+s*2)/6.)
  rim=1.0*np.exp(-((d-y-3)/3.5)**2)
  if i==2:fold+=1.68*np.sin(.148*(y+4*si))*np.exp(-((d-y-24)/21)**2)
  warp=(fold+pinch+rim)*smooth(.0,13.,x)
  x=x+warp*si;z=z-warp*co
  z-=(1.25 if i==5 else .45)*np.exp(-(si/.15)**2)*np.sign(co)*smooth(p+10,p+68,y)
  # tiny hem return
  x-=si*smooth(d-1,d,y)*.9;z+=co*smooth(d-1,d,y)*.9
  return np.stack([self.mid+s*x,y0,z],-1),co,si
 def pant(self,s):
  p=self.divide;d=self.hem;start=self.first
  box=(10 if s==1 else 522,8,492,615)
  y=np.unique(np.r_[np.linspace(start,p-38,8),p+np.array([-29,-20,-12,-6,0,4,8,13,21,33]),np.linspace(p+52,self.knee-43,6),self.knee+np.arange(-35,46,8),np.linspace(self.knee+57,d-52,6),d+np.array([-39,-30,-22,-13,-8,-4,-1,0])])
  v=((y-start)/(d-start))[:,None];u=np.linspace(0,1,29)[None,:]
  pos,co,si=self.leg(y[:,None],u,s)
  pos[:, -1]=pos[:, 0]
  valid=(y[:-1,None]>=p)|(u[:,:-1]<.75)
  g=np.where(y[:,None]<p-30,0,3 if s==1 else 4)
  self.grid(box,pos,u,v,g,s<0,last=0,valid=valid)
  # Roll the lower edge of the cloth towards its interior, avoid a bright paper-thin hem.
  rim=pos[-1];inset=ww=rim[:28].mean(0)
  return1=rim.copy();return1[:,[0,2]]=blend(rim[:,[0,2]],inset[[0,2]],.082);return1[:,1]-=.35
  return2=inset+(rim-inset)*.70;return2[:,1]-=5.0
  self.grid(box,np.array([rim,return1,return2]),u,np.array([[1.],[.999],[.998]]),3 if s==1 else 4,s<0)
  a,b,w,h=box
  u=np.linspace(0,1,w)[None,:];v=np.linspace(0,1,h)[:,None]
  y=start+v*(d-start)
  pos,co,si=self.leg(y,u,s);x,ys,z=pos.transpose(2,0,1)
  F,S=self.ref
  xf=self.mid+(x-self.mid)*(.995-smooth(p,p+52,y)*.002)
  yf=ys-1.0*smooth(d-6,d,y)
  # For profile feet and arms the source drawing includes a slightly different perspective.
  yy=y*(1.-smooth(d-54,d,y)*.0)+smooth(d-70,d,y)*(9.0-(1-si)*2)
  fc=sample(F,xf,yf);sc=sample(S,z,yy)
  # Keep front centre seams and the pocket at their own coordinates, never wrap a fly onto a side.
  hip=1-smooth(p-56,p+19,y)
  cos=blend(co,np.cos(np.clip(u/.75,0,1)*pi),hip)
  sin=blend(si,np.sin(np.clip(u/.75,0,1)*pi),hip)
  outer=smooth(.12,.97,sin)
  # Reconstruct back from same leg's rearward half. Sidestep the pocket and side seam when hidden.
  l,r=interp(y,self.boxes)[...,2:].transpose(2,0,1)
  back=sample(S,l+(r-l)*(.73+.18*sin),yy)
  back=nd.gaussian_filter(back,(1.6,3.1,0))
  inner=sample(F,self.mid+s*(.5*(interp(y,self.boxes)[...,0]+interp(y,self.boxes)[...,1])+6*co),yf)
  sc=blend(inner*.91,sc,smooth(-.40,.23,sin)[...,None])
  if self.i==1:
   # Confine the jean pocket to the outer panel. Do not duplicate the profile's rear seam.
   rear=sample(S,l+(r-l)*(.64+.10*sin),yy)
   back=blend(back,rear,smooth(676,624,y)[...,None])
  sc=blend(sc,back,smooth(.22,.82,-cos)[...,None])
  col=blend(sc,fc,smooth(.08,.72,cos)[...,None])
  col=blend(col,fc,smooth(.0,.3,cos)[...,None]*(hip*(1-smooth(.3,.71,sin)))[...,None])
  top=p-50
  if self.i==5:col=blend(col,np.array([38,40,59])*.12+col*.88,(1-smooth(top,top+53,y))[...,None])
  # Outer vertical flat-felled seam and hem match the source edges. Do not introduce horizontal slices.
  shade=1-.37*smooth(d-3,d,y)-.13*np.exp(-((y-d+7)/1.25)**2)
  shade=shade*(1-.11*np.exp(-((cos+.05)/.041)**2)*outer)
  shade*=1-.12*smooth(.50,.98,-sin)-.14*np.exp(-(x-self.mid)**2/75)*np.exp(-((y-p)/25)**2)
  col*=shade[...,None]
  col=blend(col,nd.gaussian_filter(col,(3.,4.,0)),(smooth(25,4.,np.abs(x-self.mid))*smooth(18,3,np.abs(y-p)))[...,None])
  # Keep U=0 and U=1 fully continuous across the technically separate vertices of a leg.
  for j in range(7):
   mean=blend(col[:,j],col[:,-j-1],.5)
   fw=.97*smooth(7,0,j)*smooth(p,p+22,y)
   col[:,j]=blend(col[:,j],mean,fw);col[:,-j-1]=blend(col[:,-j-1],mean,fw)
  self.bitmap(box,col)

 def ankle(self,s):
  # The exposed gap between hem and shoe is only 8–36 image pixels high.
  i=self.i;toe,heel,zn,zb,width,hi,ank,az=FOOT[i]
  ww=21 if i==2 else 18
  y=np.array([self.hem-29.,self.hem-9.,self.hem+8.,self.hem+22.,self.H-44.,self.H-19.])[:,None]
  y=np.sort(y,axis=0)
  u=np.linspace(0,1,21)[None,:];v=(y-y.min())/(y.max()-y.min());a=(u-.5)*2*pi
  co=np.cos(a);si=np.sin(a)
  bulge=np.exp(-((self.H-y-64)/10)**2)
  x=self.mid+s*(ank+(ww+1.6*bulge+1.2*v)*si)
  z=az-(23+1.8*bulge+8*v**2)*co
  p=np.stack(np.broadcast_arrays(x,y,z),-1)
  box=(9 if s==1 else 524,917,265,91)
  self.grid(box,p,u,v,3 if s==1 else 4,s<0,first=1,last=1)
  tx,ty,w,h=box
  u=np.linspace(0.,1.,w)[None,:];v=np.linspace(0.,1.,h)[:,None]
  if i==2:
   ref=self.a[653:665,39:54];base=np.median(ref,axis=(0,1))*.74
  elif i==1:base=np.median(self.a[1060:1066,125:140],axis=(0,1))
  else:base=np.median(self.a[1060:1070,120:134],axis=(0,1))
  light=(.925+.093*np.cos((u-.49)*2*pi)+.075*np.sin(2*pi*v)-.16*np.exp(-((v-.274)/.10)**2))
  self.bitmap(box,light[...,None]*base)
 def shoe_shape(self,s,t,u):
  # Distinct tread, welt, forefoot, arch, instep, tongue and roll at the upper edge.
  i=self.i;toe,heel,zn,zb,width,hi,ank,az=FOOT[i]
  t,u=np.broadcast_arrays(t,u)
  co=np.cos((u-.5)*2*pi);si=np.sin((u-.5)*2*pi)
  table=[[0,.023,.982,.935,.0,.0],[.024,.003,.998,1.003,.023,.026],
         [.155,.00,1,1.021,.152,.153],[.19,.006,.997,.994,.188,.192],
         [.204,.016,.984,.954,.199,.206],[.275,.036,.974,.958,.262,.285],
         [.375,.113,.97,.943,.349,.393],[.445,.182,.969,.93,.392,.463],
         [.55,.31,.963,.87,.467,.534],[.71,.424,.955,.839,.648,.61],
         [.846,.493,.947,.802,.871,.688],[.939,.518,.934,.777,.994,.736],
         [.968,.529,.929,.746,1,.742],[.979,.545,.918,.71,.997,.731],
         [1,.560,.901,.658,.918,.701]]
  if i==5:
   table[8][1]=.305;table[9][1]=.401;table[11][1]=.522
  front,back,w,sf,sb=interp(t,table).transpose(2,0,1)
  along=.5-.5*sp(co,.75)
  frac=blend(front,back,along)
  z=zn+(zb-zn)*frac
  ir=.94+.095*np.exp(-((frac-.29)/.19)**2)-.12*np.exp(-((frac-.68)/.16)**2)*(1-smooth(.48,.9,t))-.065*smooth(.8,1,frac)
  ir+=smooth(.58,.92,t)*.07
  dx=blend(toe,heel,smooth(.04,.78,frac))
  x=self.mid+s*(dx+width*w*ir*sp(si,.69-.11*(1-smooth(.3,.87,t))))
  rise=hi*blend(sf,sb,along)
  rise-=4.5*smooth(.35,.95,t)*(1-smooth(.2,.66,frac))
  # Loafer tang and heel geometry differ from the two laced sneakers.
  if i==5:
   rise-=17*np.exp(-((frac-.68)/.163)**2)*smooth(.42,.95,t)
   rise-=5*smooth(.21,.65,t)
   rise+=2.4*(1-smooth(.20,.54,t))*np.exp(-((frac-.677)/.11)**2)
  else:rise-=smooth(.42,.98,t)*(6.+(2.4 if i==2 else .0))*np.exp(-((frac-.725)/.103)**2)
  # Gentle toe spring and inset of the cut-out on the heel.
  rise+=(6*np.exp(-((frac-.0001)/.115)**2)+1.*np.exp(-((frac-1)/.057)**2))*(1-smooth(.2,.5,t))
  rise+=4.*np.exp(-((frac-.635)/.15)**2)*(1-smooth(.1,.44,t))
  y=(self.H-1)-rise
  return np.stack([x,y,z],-1),co,si,frac
 def shoe(self,s):
  i=self.i;toe,heel,zn,zb,width,hi,ank,az=FOOT[i]
  box=(10 if s==1 else 522,644,492,254)
  t=np.array([0,.024,.13,.155,.19,.204,.275,.375,.445,.55,.64,.71,.79,.846,.939,.968,.979,1])[:,None]
  u=np.linspace(0,1,29)[None,:]
  P,co,si,f=self.shoe_shape(s,t,u)
  self.grid(box,P,u,t,3 if s==1 else 4,s>0,first=1,last=1)
  x,y,w,h=box;u=np.linspace(0,1,w)[None,:];t=np.linspace(0,1,h)[:,None]
  P,co,si,f=self.shoe_shape(s,t,u);x,y,z=P.transpose(2,0,1)
  # Profile onto exposed inner and outer panels. The nearer shoe in the drawing supplies seams.
  floor,line,top=interp(z,SOLE[i]).transpose(2,0,1)
  yf=(self.H-1)-t*hi
  tz=np.maximum(0.,((self.H-1-y)-.19*hi)/(hi*.72))
  ynorm=interp(z,[[zn,.34],[zn+20,.375],[zn+37,.432],[zn+62,.59],[zn+84,.887],[az-30,.97],[az,.66],[zb-10,.712],[zb,.401]])[...,0]
  s1=blend(floor-3,line,np.clip(t/.19,0,1))
  s2=blend(line,top+3.,np.clip(tz/np.maximum(.13,(ynorm-.19)/.72),0.,1.))
  sy=np.where(t<.19,s1,s2)
  sx=np.clip(z,zn+4,zb-5)
  # Front painting and registration specific to each shoe. Move laces uniformly up the tongue.
  edge=1.0-.07*smooth(.12,.83,t)
  xc=self.mid+s*(blend(toe,heel,smooth(.22,.98,t))+width*sp(si,.75)*edge)
  if i==2:
   yc=1200.-86*t;xc=self.mid+s*(blend(96.,62.,smooth(.27,.92,t))+33*sp(si,.73))
  elif i==1:yc=1158.-91*t
  else:yc=1156.-78*t
  # Remove background halos only; footwear, stitches and sole colours stay from the same drawing.
  mask=self.aMask.copy()
  mask[:self.hem+1]=False
  if i==2:mask&=(np.arange(self.H)[:,None]>1119)&(self.a.mean(2)<110)
  # The heel appears progressively further inward in the source, while the laces angle outward.
  if i==1:
   offs,ww=interp(t,[[0,53,26],[.22,52,32],[.35,48,32],[.52,43,30],[.80,38,24],[1.,37,19]]).transpose(2,0,1)
   yc=1158.-91*t
  elif i==5:
   offs,ww=interp(t,[[0,52,26],[.22,51,30],[.35,49,31],[.52,42,30],[.80,37,25],[1.,36,18]]).transpose(2,0,1)
   yc=1158.-76*t
  else:
   offs,ww=interp(t,[[0,96,28],[.22,92,36],[.37,82,40],[.52,74,43],[.80,65,33],[1.,63,28]]).transpose(2,0,1)
   yc=1200.-84*t
  xc=self.mid+s*(offs+ww*sp(si,.74)*.95)
  # Near the rim the second shoe must not contribute the opposite ankle.
  if i!=2:mask&=(self.a[:,:,0]-self.a[:,:,2]<36)&(self.a.mean(2)>98)
  mask=nd.binary_erosion(mask,iterations=1)
  fc=sample(fill(self.a,mask),xc,yc)
  src=self.b
  if i!=2:
   # Sample the shoe's upper instead of the exposed ankle or far-side shoe at the collar.
   ym,xm=np.indices(src.shape[:2])
   by=interp(xm,SOLE[i])[...,2]
   ok=(ym>by+2)&(ym<len(src)-1)&(xm>zn+3)&(xm<zb-3)&self.bMask
   ok&=(src[:,:,0]-src[:,:,2]<37)&(src.mean(2)>120)
   src=fill(src,ok)
  sc=sample(src,sx,sy)
  # Cover the unseen heel with quarter-panel material. Do not repeat laces around the back.
  heelCol=sample(src,np.full_like(sx,zb-13)+si*4.,blend(line,top+7.,smooth(.19,.90,t)))
  sc=blend(sc,heelCol,smooth(.915,.979,f)[...,None]*smooth(.184,.28,t)[...,None])
  col=blend(sc,fc,smooth(.32,.71,co)[...,None])
  # Lay the outsole edge at constant distance from its mould, avoiding a reflected sole line.
  midpt=interp(np.full_like(t,zb*.55),SOLE[i])[...,1]
  base=sample(self.b,np.full_like(z,zb*.55)+si*4,midpt+9-8*smooth(0,.18,t))
  col=blend(col,base,smooth(.20,.08,t)[...,None])
  col=blend(col,base*.66,np.exp(-((t-.189)/.008)**2)[...,None]*.78)
  if i==2:
   dark=np.median(self.a[1156:1163,93:109].reshape(-1,3),0)
   col=blend(col,dark,(smooth(78,134,col.mean(2))*smooth(.205,.265,t))[...,None])
   zone=smooth(.63,.30,t)*smooth(.19,.33,t)
   col=blend(col,np.median(self.b[1156:1162,80:95].reshape(-1,3),axis=0),(.81*zone*smooth(34,0,col.mean(2)))[...,None])
  else:
   # Pull around the flat collar band from the side panel once, avoiding skin leakage.
   panel=np.median(src[1110:1119,125:150].reshape(-1,3),axis=0)
   amt=smooth(.61,.75,f)*smooth(.58,.72,t)
   col=blend(col,panel,(.94*amt)[...,None])
  # Contact shadows in the upper and at the junction of the welt/sole.
  col*=((1-.46*smooth(.960,.999,t))*(1-.28*np.exp(-((t-.192)/.012)**2))*(.78+.22*smooth(.002,.033,t)))[...,None]
  self.bitmap(box,col)
 def save(self):
  for s in (-1,1):self.pant(s);self.ankle(s);self.shoe(s)
  P=np.array(self.pos);UV=np.array(self.uv);G=np.array(self.g);F=np.array(self.idx)
  P[:,1]+=smooth(self.H-20,self.H-1,P[:,1])*(self.H-1-P[:,1].max())
  # Area-weighted normals at geometrically identical UV seams. Cull never-fetched vertices.
  used,bii=np.unique(F,return_inverse=True)
  P=P[used];UV=UV[used];G=G[used];F=bii.reshape(-1,3)
  # Give both UV copies of the hip center seam the same pelvis blend during a step.
  G[(abs(P[:,0]-self.mid)<1.e-6)&(P[:,1]<self.divide+6)]=0
  unique,idx=np.unique(np.round(P,6),axis=0,return_inverse=True)
  N=np.zeros_like(unique)
  a,b,c=P[F].transpose(1,0,2)
  ac=np.cross(b-a,c-a);length=np.linalg.norm(ac,axis=-1)
  assert np.isfinite(P).all() and np.isfinite(UV).all()
  for k in range(3):np.add.at(N,idx[F[:,k]],ac)
  N=unit(N)[idx]
  print(self.i,len(P),len(F),'volume',round((a*ac).sum()/6,2),'bad',sum(length<.0001),'n',sum(np.linalg.norm(N,axis=1)<.5),flush=True)
  np.savez(WD/('%02d.npz'%self.i),P=P,F=F,UV=UV,N=N,G=G)
  Image.fromarray(self.canvas).save(WD/('%02d.png'%self.i))
if __name__=='__main__':
 import sys
 for person in list(map(int,sys.argv[1:])) or [1,2,5]:Garment(person).save()

