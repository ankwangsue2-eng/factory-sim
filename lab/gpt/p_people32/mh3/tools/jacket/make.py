"""Per-person source panel fitting, calibrated in source pixels. Front + matching left profile.
Numeric coordinates for 01,02,05 are read from the corresponding drawings. No cross-person texture.
Source photo projection is performed once when building the atlas, never at runtime."""
from pathlib import Path
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter1d
from PIL import Image
import sys
here=Path(__file__).resolve().parent
ref=here.parent/'ref'
pi=np.pi
def fit(a,b,x):
 t=np.clip((x-a)/(b-a),0,1)
 return t*t*(3-2*t)
def blend(a,b,t):
 return a+(b-a)*np.asarray(t)[...,None]
def sample(im,x,y):
 return np.stack([map_coordinates(im[:,:,i],[y,x],order=1,mode='nearest') for i in range(3)],axis=-1)
def signed(a,p):return np.sign(a)*np.power(abs(a),p)
def profile(tab,y):
 return np.stack([np.interp(y,tab[:,0],v) for v in tab.T[1:]])
def at(tab,x):return np.interp(x,*np.asarray(tab).T)
def coord(a,n,m):
 # Dense barycentric interpolation of projected positions for texture baking.
 yy,xx=np.mgrid[:n,:m]
 y=yy*(a.shape[0]-1)/(n-1);x=xx*(a.shape[1]-1)/(m-1)
 return np.stack([map_coordinates(v,[y,x],order=1,mode='nearest')for v in a.transpose(2,0,1)],axis=0)
# Row, torso outer radius, opening half-width, depth bounds, visible edge before sleeve
body={1:[
 [185,31,29,106,138,31],[188,36,30,101,140,36],[195,43,33,94,143,43],
 [204,55,37,83,148,55],[211,74,38,75,152,74],[217,89,37,68,154,89],
 [224,107,36,61,158,107],[230,119,35,55,162,119],[237,124,33,49,167,119],
 [244,126,31,47,172,117],[253,126,28,46,176,115],[265,126,25,43,179,112],
 [278,124,24.5,37,182,110],[290,122,25,31,183,109],[302,120,26,25,185,108],
 [311,119,27,21,186,107],[325,118,29,17,187,107],[345,116,31,16,189,107],
 [370,114,31,14,190,107],[399,111,31,12,192,105],[423,111,32,11,194,107],
 [447,112,33,9,197,110],[464,113,34,7,199,113],[476,115,35,6,198,114],
 [488,114,36,6,195,114],[499,114,37,5,191,114],[504,112,38,5,189,112],
 [516,113,39,5,189,113],[530,113,41,5,189,113],[540,112,42,5,187,112]],
 2:[
 [183,40,38,103,153,40],[187,45,39,100,157,45],[194,50,39,94,159,50],
 [202,56,40,89,163,56],[211,76,39,82,169,76],[221,98,37,75,176,98],
 [230,117,34,69,181,117],[240,135,31,64,188,135],[246,141,29,61,191,136],
 [253,145,27,60,195,135],[262,146,23,58,198,133],[276,146,23,53,200,130],
 [296,145,23,47,206,126],[318,143,24,41,211,123],[342,142,25,37,214,122],
 [366,140,26,35,216,121],[390,139,27,32,216,120],[410,136,28,31,216,119],
 [437,135,29,29,215,119],[469,135,31,26,216,120],[491,134,33,25,218,122],
 [510,134,34,23,219,123],[530,132,35,23,218,124],[549,129,37,25,216,124],
 [560,123,38,26,211,122],[564,120,38,27,207,120],[572,117,39,27,205,117],
 [589,117,40,28,205,117],[600,117,41,29,203,117],[609,116,42,29,202,117]],
 5:[
 [186,31,30,103,142,31],[190,36,31,99,146,36],[199,47,34,92,151,47],
 [208,61,37,85,156,61],[216,84,38,79,161,84],[223,102,38,72,165,102],
 [231,122,38,65,170,122],[235,127,38,61,172,123],[240,129,38,57,175,122],
 [249,130,37,53,178,119],[260,130,37,47,181,117],[280,126,35,36,186,113],
 [300,124,34,27,190,109],[320,121,32,19,191,106],[342,118,29,15,192,104],
 [365,114,27,13,192,102],[393,110,25,9,190,100],[419,108,23,7,189,99],
 [438,108,23,7,188,100],[460,109,24,6,189,103],[475,111,25,5,190,106],
 [490,112,26,5,192,111],[502,113,27,4,194,112],[520,114,29,3,195,114],
 [539,115,31,3,196,114],[560,116,34,2,198,116],[578,118,37,2,199,116],
 [594,118,41,2,202,116],[606,118,45,3,203,116],[613,118,49,7,203,116],
 [618,118,55,11,203,116],[623,118,63,17,202,116],[626,118,71,29,201,116]]}
# y, rightmost visible sleeve edge, visible inner edge, front z, rear z
sleeves={1:[
 [234,115,114,131,134],[237,121,108,118,146],[242,125,103,111,153],
 [248,128,101,105,160],[258,132,100,100,165],[266,134,99,97,168],
 [280,137,99,94,171],[297,140,99,92,173],[315,143,100,92,174],
 [335,146,99,92,175],[358,150,99,92,174],[378,152,100,93,172],
 [397,155,101,92,170],[415,157,102,91,168],[426,157,103,92,167],
 [435,159,104,93,165],[446,160,107,91,164],[460,162,109,87,161],
 [480,163,113,83,156],[499,165,115,79,151],[518,166,116,76,146],
 [535,168,116,73,141],[550,168,116,71,136],[560,167,116,70,133],
 [565,165,117,69,128],[569,164,117,69,126],[583,164,117,66,122],
 [595,164,117,64,119],[600,163,117,64,118]],
 2:[
 [246,136,135,142,145],[249,141,130,125,158],[253,145,124,117,166],
 [258,148,119,112,172],[267,152,112,107,179],[278,156,111,104,184],
 [295,161,111,101,188],[312,165,112,101,194],[333,169,113,101,198],
 [353,172,114,102,200],[373,175,114,104,201],[396,178,114,106,201],
 [419,181,116,107,199],[433,183,116,107,197],[442,184,117,106,195],
 [451,185,117,104,192],[464,186,118,104,190],[482,187,121,102,185],
 [501,187,122,98,178],[517,186,122,96,171],[532,184,122,92,164],
 [542,183,121,88,160],[553,184,119,84,155],[567,185,121,81,148],
 [578,184,123,79,142],[586,181,123,79,137],[592,177,122,81,134],
 [596,174,121,81,133],[611,171,121,79,130],[625,169,123,76,128],
 [630,168,123,76,127]],
 5:[
 [234,121,120,136,139],[235,123,116,123,149],[238,125,111,115,157],
 [243,127,107,110,162],[252,129,103,104,167],[265,132,100,99,170],
 [284,135,98,96,171],[305,138,97,96,173],[324,140,97,97,174],
 [347,142,96,98,173],[370,144,96,98,172],[397,146,95,97,170],
 [417,148,95,96,168],[430,149,96,96,166],[439,151,98,95,164],
 [452,153,100,93,161],[470,156,106,89,157],[493,158,111,84,152],
 [518,160,113,80,148],[540,162,113,76,143],[557,163,114,72,138],
 [575,164,115,68,134],[588,165,115,66,131],[596,165,115,65,129],
 [600,165,115,65,128]]}
class Builder:
 def __init__(self,num):
  self.num=num; self.code=f'{num:02d}'; self.atlas=np.zeros((1024,1024,3),np.float32)
  self.r=170.5 if num==1 else (188.5 if num==2 else 166.9)
  self.a=np.asarray(body[num],dtype=float);self.s=np.asarray(sleeves[num],dtype=float)
  self.F,self.S=[np.array(Image.open(ref/(self.code+'_'+p+'.png')).convert('RGB'),np.float32) for p in ('front','side')]
  # Refine control points against the measured outer silhouette (optical contour).
  # Exclude areas overlapping hair or the chest by limiting the affected rows.
  fm=np.min(self.F,axis=-1)<220
  sm=np.min(self.S,axis=-1)<220
  wref=(fm.shape[1]-1-fm.argmax(1)-fm[:,::-1].argmax(1))*.5
  sideNear,sideFar=sm.argmax(1),sm.shape[1]-sm[:,::-1].argmax(1)-1
  rowY=self.s[:,0]
  shapeW=np.interp(rowY,np.arange(len(fm)),gaussian_filter1d(wref,2.0))
  self.s[:,1]+=np.clip(shapeW-self.s[:,1],-.6,5.4)*fit(rowY[0]+1.,rowY[0]+24.,rowY)*(1.-fit(rowY[-1]-97.,rowY[-1]-23.,rowY))
  ay=self.a[:,0]; sy=ay*len(sm)/len(fm)
  nf=np.interp(sy,np.arange(len(sm)),gaussian_filter1d(sideNear.astype(float),2.))
  nb=np.interp(sy,np.arange(len(sm)),gaussian_filter1d(sideFar.astype(float),2.))
  self.a[:,3]+=np.clip(nf-self.a[:,3],-3.,6.)*fit(257.,278.,ay)*(1.-fit(478.,529.,ay))
  self.a[:,4]+=np.clip(nb-self.a[:,4],-3.,9.)*fit(354. if num==1 else 204.,380. if num==1 else 244.,ay)*(1.-fit(481.,536.,ay))
  self.parts=[]
  # Pick low-gradient fabric swatches from this drawing; no other colour source.
  self.tone=np.median(self.F[320:376,int(self.r)+64:int(self.r)+89],axis=(0,1))
  self.sleeveTone=np.median(self.S[324:368,112:148],axis=(0,1))
  self.cuffTone=np.median(self.F[(555 if num==1 else 601 if num==2 else 561):(582 if num==1 else 618 if num==2 else 579),int(self.r)+126:int(self.r)+146],axis=(0,1))

 def surface(self,P,box,color,sign=1,g=0,extra=None,scale=1,wrap=False):
  x,y,w,h=box
  uu,vv=np.meshgrid(np.linspace(x+.5,x+w-.5,P.shape[1]),np.linspace(y+.5,y+h-.5,P.shape[0]))
  uv=np.stack([uu,vv],-1)/1024
  texture=color(coord(P,h,w),coord(extra,h,w) if extra is not None else None)*scale
  pad=4
  self.atlas[y-pad:y+h+pad,x-pad:x+w+pad]=np.pad(texture,((pad,pad),(pad,pad),(0,0)),mode='edge')
  self.add(P,uv,sign,g,wrap)
  return uv
 def add(self,P,uv,sign,g,wrap=False):
  n,m=P.shape[:2];i=np.arange(n*m).reshape((n,m))[:-1,:-1].reshape(-1)
  F=np.concatenate([np.stack([i,i+m,i+m+1],-1),np.stack([i,i+m+1,i+1],-1)])
  if sign<0:F=F[:,::-1]
  V=P.reshape(-1,3)
  tri=V[F];raw=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])
  N=np.zeros_like(V)
  for j in range(3):np.add.at(N,F[:,j],raw)
  if wrap:
   a,b=np.arange(0,n*m,m),np.arange(m-1,n*m,m)
   N[a]=N[b]=(N[a]+N[b])*.5
  N/=np.maximum(np.linalg.norm(N,axis=-1,keepdims=True),1e-8)
  self.parts.append([V,F,N,uv.reshape(-1,2),np.full(len(V),g,dtype=np.int32)])
 def save(self):
  off=0;parts=[]
  for P,F,N,uv,G in self.parts:
   parts.append([P,F+off,N,uv,G]);off+=len(P)
  P,F,N,UV,G=[np.concatenate(a) for a in zip(*parts)]
  assert len(F)<=9000,(len(F),self.num)
  assert np.isfinite(P).all() and (UV>=0).all() and (UV<=1).all()
  print(self.num,len(F),np.round(P.min(0),2),np.round(P.max(0),2))
  tri=P[F]
  raw=np.cross(tri[:,1]-tri[:,0], tri[:,2]-tri[:,0])
  assert (np.linalg.norm(raw,axis=1)>1e-6).all()
  assert ((N[F].mean(1)*raw).sum(1)>0).all()
  Image.fromarray(np.uint8(np.clip(self.atlas+.5,0,255))).save(here/(self.code+'.png'))
  np.savez_compressed(here/(self.code+'.npz'),P=P,F=F,N=N,UV=UV,G=G)
 def sideY(self,y):
  return at({1:[[176,167],[209,207],[242,238],[308,302],[400,397],[505,500],[540,533],[600,600]],
             2:[[174,163],[185,172],[210,202],[263,248],[355,348],[562,554],[610,600],[630,629]],
             5:[[178,167],[204,201],[238,231],[298,295],[432,428],[507,497],[626,616]]}[self.num],y)
 def build(self):
  for s in [-1,1]:
   self.panel(s); self.sleeve(s)
  self.shirt()
  self.save()

 def panel(self,s):
  num=self.num; center=self.r
  q=np.array([0,.009,.022,.039,.062,.084,.109,.135,.164,.196,.230,.27,.312,.355,.402,.45,.50,.55,.60,.65,.70,.75,.80,.85,.90,.95,1])
  r,g,nz,fz,end=self.a[:,1:].T[:, :,None]
  # Front opening to centre rear panel. The first few edge loops hold zipper and facing.
  theta=q*pi; front=np.maximum(np.cos(theta),0)
  t0=np.arcsin(np.minimum(.999,(g/r)**(1/.87)))
  aa=theta+t0*np.maximum(1.-2.*q,0.)
  X=r*signed(np.sin(aa),.87)
  # Ease material under the armhole instead of casting the sleeve silhouette over the side panel.
  X-=13.5*(np.sin(aa)**5)*fit(231 if num!=2 else 245,293,self.a[:,0,None])*(1-fit(428,520,self.a[:,0,None]))
  z0=.5*(nz+fz);sig=np.where(aa<pi/2,np.cos(aa)/np.maximum(np.cos(t0),.01),np.cos(aa))
  Z=z0-(fz-z0)*signed(sig,.82)
  Y=np.broadcast_to(self.a[:,0,None],Z.shape).copy()
  # Back and side hem taper, rounded top. Roll towards facing at open edge.
  tilt=fit(.06,.6,q)[None,:]
  Y-=fit(self.a[-1,0]-79,self.a[-1,0],Y)*tilt*(9.8 if num!=2 else 12.5)
  Y-=(1-fit(190,250,Y))*tilt*(7 if num!=2 else 11)
  Z+=1.15*np.exp(-((q-.002)/.012)**2)*fit(199.,221.,Y)
  # Swept collar band. Its upper rim slopes back behind the neck, and has an inward facing.
  clear=fit(.18,.66,q)[None,:]
  Y+=fit(199,181,Y)*clear*(.8 if num==2 else 2.)
  # Collar rim: from dark back edge to a paler rolled shoulder facing.
  cord=(9 if num!=2 else 7)*fit(235,185,Y)*clear
  Z+=cord
  # Slightly increase depth of the soft notch and the folded strip.
  border=at({1:[[185,34],[205,62],[234,74],[258,84],[290,36]],
             2:[[185,39],[204,58],[224,59],[235,51],[262,25]],
             5:[[186,33],[205,58],[239,78],[250,63],[260,84],[354,44],[433,27]]}[num],Y)
  lap=fit(0,6,border-X)*fit(.4,.22,q)[None,:]
  lap*=1-fit(260 if num==1 else 248 if num==2 else 403,275 if num==1 else 264 if num==2 else 437,Y)
  Z-=lap*(3.0 if num==2 else 4.9)
  Z-=.9*np.exp(-((X-g-3.0)/2.2)**2)*front*fit(199.,221.,Y)
  X+=.9*lap
  # Bring upper opening just to the neck.
  X-=3.8*np.exp(-((Y-206)/17)**2)*np.exp(-(q/.056)**2)*fit(185.,198.,Y)
  # Slight fullness above lower edge, pressed chest seam and turned collar.
  if num==1:Z+=front*(1.35*np.exp(-((Y-507+7*tilt)/4)**2)+1.2*np.exp(-((Y-312)/4)**2))
  if num==2:Z+=front*(1.9*np.exp(-((Y-565)/4)**2)+1.7*np.sin(X*.29)*np.exp(-((Y-549)/16)**2))
  if num==5:Z-=front*2.2*np.exp(-((Y-488)/14)**2)*np.exp(-((X-88)/33)**4)
  # Gentler shaping of the notch and flat upper chest.
  shoulder=fit(209,255,Y)*(1-fit(290,331,Y))
  Z-=front*3.1*np.exp(-((X-52)/29)**2)*shoulder
  # Vertical front member, continuous over the collar shoulder and body.
  P=np.stack([center+X*s,Y,Z],-1)
  def colors(xyz,other):
   x,y,z=xyz; QQ=other[0];R,G,U,V,A=profile(self.a,y); ax=(x-center)*s
   # Sleeve and chest are separate fitted panels. Feather out before the projected sleeve boundary.
   val=np.maximum(G+1.4,np.minimum(ax,A-3.5))
   frontLimit=self.a[-1,0]-2.-(9.6 if num!=2 else 12.)*fit(43,119,val)
   fy=np.minimum(y,frontLimit)
   fr=sample(self.F,center+s*val,fy)
   sy=self.sideY(y)
   sid=sample(self.S,np.clip(z,U+14,U+61),sy)
   t=fit(.24,.37,QQ)*fit(266,300,y)
   # Low frequency, garment-coloured shading on all unseen panels.
   # Makes the back a plain tailored panel instead of copying imagery of laps or zips.
   shade=(.967+.013*np.cos(QQ*20)+.013*np.cos(y*.023+QQ*16)+.014*np.cos(y*.045-QQ*9))
   shade-=.10*np.exp(-((QQ-1)/.0026)**2)+.025*np.exp(-((QQ-.98)/.004)**2)
   shade-=.064*np.exp(-((QQ-.778+.025*np.sin(.014*(y-185)))/.019)**2)*fit(249,326,y)*(1-fit(462,562,y))
   cloth=self.tone*shade[...,None]
   newBack=cloth.copy()
   if num in [1,2]:
    dy=y+(11.8 if num==2 else 10.0)*fit(.04,.60,QQ)-(563. if num==2 else 506.)
    belt=self.cuffTone*(.95+.025*np.cos(304*QQ)-.19*np.exp(-(dy/1.5)**2))[...,None]
    newBack=blend(newBack,belt,fit(-2.,.4,dy))
   mn=21 if num==2 else 100;mx=108 if num==2 else 239
   # Keep out reference background and hair around cap and collar.
   aColor=fr.mean(-1)
   ok=fit(mn-20,mn+7,aColor)*fit(mx+10,mx-6,aColor)
   srcHead=fit(248,230,y)*fit(R-15,R-4,ax)
   ok*=1.-srcHead; ok*=1.-fit(218,198,y)*fit(7.,2.,ax-G)
   ok*=1.-fit(.17,.43,QQ)*(1.-fit(218,247,y))
   upper=fit(216,256,y)*(1.-fit(434,502,y))
   ok*=1.-fit(A-10,A-1.8,ax)*upper
   fr=blend(cloth,fr,ok)
   sx=sid.mean(-1)
   sid=blend(cloth,sid,fit(mn-16,mn+7,sx)*fit(mx+12,mx-7,sx))
   ret=blend(fr,sid,t*(1-fit(.25,.37,QQ))*.5)
   ret=blend(ret,newBack,fit(.31,.48,QQ))
   # Reverse collar line follows the shoulder slope.
   crest0=at({1:[[0,233],[.11,229],[.24,214],[.39,205],[.52,203],[.71,202],[1,201]],
             2:[[0,262],[.12,220],[.2,211],[.4,204],[.52,203],[.71,202],[1,201]],
             5:[[0,240],[.11,221],[.24,209],[.4,205],[.52,203],[.71,201],[1,200]]}[num],QQ)
   seam=1-.24*np.exp(-((y-crest0)/1.25)**2)-.085*np.exp(-((y-crest0-2.8)/2.85)**2)
   if num==2:seam+=fit(crest0+1.1,crest0-2.7,y)*(-.13+.044*np.sin(445*QQ))
   ret*=1.+((seam-1)*fit(.205,.366,QQ))[...,None]
   # Small shaded edge as the panel turns to the inside.
   ret*=1.-.088*np.exp(-np.square((y-self.a[-1,0]+fit(.06,.6,QQ)*10.)/1.7))[...,None]
   # Softly darken side panel under sleeve and near opening.
   a=(1-.085*np.exp(-((QQ-.391)/.078)**2)*fit(215,281,y)*(1-fit(498,563,y)))
   return ret*a[...,None]
  uv=self.surface(P,(5 if s<0 else 437,5,424,507),colors,s,0,np.broadcast_to(q[None,:,None],(*X.shape,1)))
  # Recessed inner lip across the upper edge, front opening and hem.
  strip=np.concatenate([P[0,::-1],P[1:,0],P[-1,1:]])
  us=np.concatenate([uv[0,::-1],uv[1:,0],uv[-1,1:]])
  delta=strip-np.array([center,0,114])
  delta[:,1]=0
  inward=delta/np.linalg.norm(delta,axis=1,keepdims=True)
  self.add(np.stack([strip,strip-2.7*inward]), np.stack([us,us]),s,0)
  # The hidden inner facing seals the transition to skin at oblique camera angles.
  height=12
  edge=P[:height,0].copy()
  lin=np.array([0.,.18,.45,.68,1.])[None,:,None]
  wrap=1-fit(207.,240.,edge[:,1,None])
  v=edge[:,None,:]+lin*np.array([-s*10.,.2,27.])[None,None,:]
  v[:,:,0]+=s*(11.35*(1-wrap))*lin[0,:,0]
  v[:,:,2]+=fit(234.,258.,edge[:,1,None])*5*lin[0,:,0]
  v[:,:,0]-=s*fit(213,183,edge[:,1,None])*5*lin[0,:,0]
  v[:,:,2]+=1.+fit(242,258,edge[:,1,None])*3
  # Continue the lining into the front zip instead of ending in a sharp horizontal edge.
  v=edge[:,None,:]+(v-edge[:,None,:])*(1.-.976*fit(226.,edge[-1,1],edge[:,1]))[:,None,None]
  vuv=np.zeros((*v.shape[:2],2))
  vuv[:,:,0]=np.linspace(698,767,5)/1024
  vuv[:,:,1]=np.linspace((525 if s>0 else 687),(677 if s>0 else 839),height)[:,None]/1024
  a0,a1=(518,682) if s>0 else (683,844)
  self.atlas[a0:a1,690:775]=self.tone*(.91-.185*fit(.0,.5,np.linspace(0,1,85))[None,:,None])
  self.add(v,vuv,-s,0)
  if num==5 and s==1:
   # Raised, dark brown jacket buttons, textured directly from their position on this coat.
   for bx,by,rad in [(205,436,5.4),(209,503,5.45)]:
    yy=by
    zz=np.interp(yy,self.a[:,0],[np.interp(bx,p[:17,0],p[:17,2]) for p in P])
    self.button((bx,by,zz),rad,[0,0,-1],(bx,by),0)
  if num in [1,2] and s==1:
   e=P[-1,0]
   p=e+[-1.8,-13,-1.55]
   self.pull(p,self.F,212 if num==1 else 460/2,541 if num==1 else 612)
 def button(self,center,r,axis,refxy,code):
  # Dark welt and four concentric rings give the button a curved rim.
  origin=np.array(center);norm=np.array(axis,dtype=float);norm/=np.linalg.norm(norm)
  D=np.array([0,1.,0]);B=np.cross(norm,D)
  X=np.linspace(-pi,pi,13)[None,:]
  radii=np.array([.003,.69,.93,1.,.96])[:,None]
  depth=np.array([2.0,2.3,2.5,1.6,-2.3])[:,None,None]*r/5.
  x,y=np.cos(X)*radii,np.sin(X)*radii
  P=origin+(x[...,None]*B+y[...,None]*D)*r+depth*norm
  ir=(0 if code==0 else code)
  uv=np.stack([835+(x*18),544+ir*54+y*18],-1)/1024.
  yy,xx=np.mgrid[-24:24,-24:24]
  dist=np.hypot(yy,xx)/18
  refImg=self.F if code==0 else self.S
  raw=sample(refImg,refxy[0]+xx/18*(5.3 if code==0 else 3.5),refxy[1]+yy/18*(7.3 if code==0 else 4.3))
  dark=np.median(raw[dist<.72],axis=0)
  stripe=.91+.08*fit(-.5,.5,xx/18)-.33*fit(.84,.98,dist)+.23*fit(.86,.80,dist)*fit(.59,.71,dist)
  self.atlas[520+ir*54:568+ir*54,811:859]=(.61*raw+.39*dark)*stripe[...,None]
  self.add(P,uv,1,code,True)
 def pull(self,p,refImage,u,v):
  # Preserve the original zipper pull and fold at the base of the front zip.
  X=np.linspace(-1,1,5)[None,:];Y=np.array([-3,0,5,9,20,22,24])[:,None]
  P=p+np.stack([(X*2.65+.19*Y),Y+0*X,1.2*X**2-1.-.082*Y],-1)
  uv=np.stack([916+X*5+Y*.19,655+Y*2+0*X],-1)/1024.
  yy,xx=np.mgrid[-16:60,-19:19]
  sampleX=(u if self.num==1 else 231)+(xx*.49)+yy*.095
  sampleY=(v-18 if self.num==1 else v-15)+yy*.70
  vals=sample(refImage,sampleX,sampleY)
  self.atlas[639:715,897:935]=vals
  self.add(P,uv,1,0)
 def sleeve(self,s):
  sl=self.s;center=self.r
  num=self.num
  phi=np.linspace(-pi/2,3*pi/2,25)[None,:]
  top,inner,near,far=sl[:,1:].T[:,:,None]
  # Slight overlap for the hanging sleeve, especially near its joint.
  Y=np.broadcast_to(sl[:,0,None],(len(sl),phi.size)).copy()
  t=fit(sl[0,0],sl[0,0]+49,Y)
  ix=inner-(13 if num==2 else 11.5)*t*(1-fit(416,514,Y))
  X=.5*(top+ix)+.5*(top-ix)*signed(np.sin(phi),.95)
  Z=(near+far)*.5+(near-far)*.5*signed(np.cos(phi),.96)
  end=sl[-1,0]; cuffY=[0,565,592,0,0,598][num]
  cuff=fit(cuffY-75,cuffY+8,Y)
  Y+=cuff*((3 if num!=2 else 5)*np.sin(phi)-3.8*np.cos(phi))
  # Surface relief is deliberately slight, following natural forearm folds.
  Z-=.95*np.cos(phi)*np.exp(-((Y-440-.46*(X-130))/6)**2)
  X+=.8*np.sin(phi)*np.exp(-((Y-456+.16*(Z-124))/5)**2)
  P=np.stack([center+s*X,Y,Z],-1)
  def colors(xyz,other):
   x,y,z=xyz; norm=other[0]; xx=x*s-center*s
   top,inner,near,far=profile(sl,norm)
   # Source fitted on front and side unobstructed panels. Bottom arc maps to matching cuff.
   ang=other[1]
   yy=np.minimum(norm+fit(end-35,end,norm)*((2 if num==1 else 4)*np.sin(ang)-2.3*np.cos(ang)),end-(4 if num!=2 else 6))
   ft,fi,_,_=profile(sl,yy)
   xf=np.clip(xx,np.minimum(fi+2,ft-2),ft-2.1)
   xf=np.maximum(xf,fi+2.9)
   xf=np.minimum(xf,ft-2.2)
   f=sample(self.F,center+s*xf,yy)
   # Side reference also specifies the cast shape of the upper sleeve cap and cuff.
   sh=np.clip((z-near)/np.maximum(far-near,1),.035,.965)
   sidey=y*(self.S.shape[0]/self.F.shape[0])
   sidey+=fit(end-66,end,y)*(13*(sh-.42)-1.)
   sidey+= (5 if num==1 else 1)*fit(end-50,end,y)
   st,si,sn,sf=profile(sl,norm)
   zs=sn+sh*(sf-sn)
   sd=sample(self.S,zs,sidey)
   # Stitched fold lines on the reverse are a smooth continuation of the outside fabric.
   cuff=fit(cuffY-2,cuffY+2,norm) if num!=5 else np.zeros_like(norm)
   baseCol=blend(self.sleeveTone,self.cuffTone,cuff)
   shade=.98+.028*np.cos(ang*3.)+.019*np.cos(y*.046+ang*3)
   # Restrained elbow fullness and wrist seam, with no rings on straight sleeves.
   shade-=.079*np.exp(-((norm-440+16*np.cos(ang+.42))/7.2)**2)*.5*(np.cos(ang+1)+1.)
   shade+=.041*np.exp(-((norm-448+14*np.cos(ang+.62))/6.2)**2)
   if num!=5:shade-=.15*np.exp(-((norm-cuffY)/1.45)**2)
   if num==2:shade+=.028*np.cos(137*ang)*cuff
   baseCol=baseCol*shade[...,None]
   mn=19 if num==2 else 100;mx=101 if num==2 else 235
   fc=f.mean(-1);sc=sd.mean(-1)
   wf=fit(mn-17,mn+8,fc)*fit(mx+10,mx-6,fc)*fit(sl[0,0]+1,sl[0,0]+13,norm)
   ws=fit(mn-17,mn+8,sc)*fit(mx+10,mx-6,sc)*fit(sl[0,0]+1,sl[0,0]+14,norm)
   # Do not smear a thin edge pixel onto the reverse.
   wf*=fit(fi-1.,fi+6.,xx)*fit(ft+1,ft-3,xx)
   wf*=fit(-.25,.41,np.cos(ang))
   f=blend(baseCol,f,wf)
   sd=blend(baseCol,sd,ws*fit(.30,.60,np.sin(ang))*fit(.98,.87,sh))
   weight=fit(.47,.89,np.sin(ang))
   A=blend(f,sd,weight)
   a=1.-.17*fit(-.38,-.88,np.sin(ang))*(1-fit(455,534,y))
   return A*a[...,None]
  other=np.stack([np.broadcast_to(sl[:,0,None],X.shape),np.broadcast_to(phi,X.shape)],-1)
  uv=self.surface(P,(5 if s<0 else 337,521,324,498),colors,s,1 if s>0 else 2,other,wrap=True)
  # Turned-in edge at the wrist.
  outer=P[-1]; mid=outer[:-1].mean(0)
  inner=(outer-mid)*.56+mid;inner[:,1]-=2.
  capuv=np.full((2,len(outer),2),.0)
  capuv[:,:,0]=np.linspace(.907,.945,len(outer))
  capuv[:,:,1]=np.array([.765,.795])[:,None]
  self.atlas[775:829,917:981]=self.cuffTone*.68
  self.add(np.stack([outer,inner]),capuv,s,1 if s>0 else 2,True)
  if num in [1,5]:
   ys=[587] if num==1 else [560,571,582]
   for jy,by in enumerate(ys):
    row=np.array([np.interp(by,k[:,1],np.arange(len(k))) for k in np.swapaxes(P,0,1)])
    exact=np.array([[np.interp(x,np.arange(len(k)),k[:,i]) for i in range(3)]for x,k in zip(row,P.transpose(1,0,2))])
    # Match the rear part of the cuff, between side and back.
    ang=2.20
    pivot=np.array([np.interp(ang,phi[0],u) for u in exact.T])
    refxy=[(116,590)] if num==1 else [(131,562),(128,573),(125,584)]
    self.button(pivot,4.3 if num==1 else 3.8,[s*.775,0,.66],refxy[jy],1 if s>0 else 2)
 def shirt(self):
  # The shirt sits behind both open panels. Upper edge follows a rounded rib collar.
  num=self.num
  q=np.linspace(-1,1,15)[None,:];end={1:490,2:601,5:486}[num]
  ys=np.array([240,243,248,257,267,285,309,330,355,384,416,446]+([470,482,end]if num!=2 else[487,534,559,568,577,594,end]))[:,None]
  W=45 if num!=2 else 51
  X=W*q; Y=ys-19*q*q*(1.-fit(240,310,ys)); X=np.broadcast_to(X,Y.shape)
  R,G,U,V,A=profile(self.a,Y); sU=U+10.+6.7*q*q
  Z=sU+(np.exp(-((Y-312)/39)**2)*(1.-2*q*q))*(-.7)
  Z-=(8.6 if num!=2 else 14.8)*(1-fit(238,273,ys))*(.44+.56*q*q)
  Z+=1.3*np.exp(-((ys-252)/3)**2)
  P=np.stack([self.r+X,Y,Z],-1)
  def color(xyz,other):
   x,y,z=xyz
   rx=x-self.r
   R,G,U,V,A=profile(self.a,y)
   xx=np.clip(rx,-G+3,G-3)
   yy=240-(12.2 if num!=2 else 11.7)*(xx/(36 if num!=2 else 34))**2
   lower=end-3.+(1.3 if num!=2 else -1.8)*(xx/(32 if num!=2 else 37))**2
   col=sample(self.F,self.r+xx,np.clip(y,yy+1.75,lower))
   edge=1.-.148*np.exp(-((y-yy-.1)/1.6)**2)-.11*fit(G-6,G,abs(rx))
   return col*edge[...,None]
  uv=self.surface(P,(870,5,143,506),color,1,0)
  # Return from collar edge toward the neck.
  ret=P[0].copy();ret[:,2]+=33.;ret[:,1]+=1.3
  self.add(np.stack([ret,P[0]]),np.stack([uv[1],uv[0]]),1,0)
  hem=P[-1].copy();hem[:,2]+=18.
  self.add(np.stack([P[-1],hem]),np.stack([uv[-1],uv[-1]]),1,0)
if __name__=='__main__':
 for n in (list(map(int,sys.argv[1:])) or [1,2,5]):Builder(n).build()

