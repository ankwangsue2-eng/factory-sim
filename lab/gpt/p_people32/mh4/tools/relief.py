"""Shape the hm08 surface and make continuous eyelids, sclera, iris and lips.
All measurements are in THIS person's full-size front/profile sheet coordinates."""
from mh import *
from scipy.spatial import cKDTree
def ga(a):return np.exp(-a*a)
# cx full-face; eye centers, iris shift, inner & outer half-span, upper/lower height,
# eye pitch, lid depth, iris radius, lip center and lip arc half-width
profiles={
1:(171,[(-26,104.2,.72),(25.3,103.9,.80)],12.20,4.28,3.68,1.36,45.1,5.83,153.35,20.2),
2:(188,[(-26,107.5,.53),(25.4,107.2,.55)],12.33,3.31,3.00,1.02,49.8,4.97,158.3,21.0),
5:(167,[(-25.4,103.9,1.12),(25.65,103.6,.75)],12.58,4.44,3.67,1.74,46.45,5.78,153.15,20.3)}
def shell(i,x,y,ex,ey):
 # ellipsoid tangent to each eye socket, rolled back toward temple
 cx,eyes,w,h,b,p,z,rad,my,hw=profiles[i]
 dx=x-abs(ex);dy=y-ey
 return z+.271*dx+.0385*dx**2+.032*(dy+1)**2+.010*dx*dy
def mouthline(i,dx):
 *_,my,w=profiles[i]
 t=dx/w
 return my-((2.05 if i==2 else 2.57 if i==1 else 2.46)*t*t+.44*t**6)+.17*t
def mouthbase(i,dx,y):
 *_,my,w=profiles[i]
 return (39.2 if i==2 else 35 if i==5 else 33.7)+.0198*dx*dx+.135*(y-my)
def curve(i,s,t):
 cx,eyes,w,h,b,p,z,rad,my,hw=profiles[i]
 ex,ey,shift=eyes[(s+1)//2]
 almond=np.maximum(1.e-6,1-t*t)**.94
 top=ey-(p+.17)*t-h*almond*(1-.17*t)
 bottom=ey-p*t+b*almond*(1-.07*t)
 return top,bottom
def fit(i,P,F,uv,N,ear):
 # Preserve ear and silhouette vertices. Form cheekbones, bridge and recessed sockets
 # on the existing anatomical topology; no new boundary against the neck.
 c,eyes,w,h,b,p,z,rad,my,hw=profiles[i];m=i==2
 _,seam=np.unique(P,axis=0,return_inverse=True)
 def weld(q):return np.stack([np.bincount(seam,t)/np.bincount(seam) for t in q.T],1)[seam]
 x,y,d=P.T;ax=abs(x-c);sg=np.sign(x-c);a=y-(4 if m else 0)
 gauss=lambda X,Y,A,B:ga((ax-X)/A)*ga((a-Y)/B)
 xf=smooth(d,115,70)
 jaw=smooth(ax,14,33)*smooth(ax,51,42)*smooth(d,112,70)*ga((a-153)/26)
 P[:,0]-=sg*jaw*(1.5 if m else 2.35 if i==5 else 2.)
 # Taper lateral jaw and smooth the angular transition into the neck under the chin.
 P[:,0]-=sg*gauss(47,139,8,19)*smooth(d,118,70)*(1.55 if m else 1.75)
 P[:,1]+=smooth(a,163,183)*smooth(d,78,53)*smooth(a,196,185)*(.7 if m else 1.30)
 d+=xf*((1.42 if m else 1.17)*gauss(32,146,13,17)-1.34*gauss(35,119,14,10)-1.35*gauss(20,124,10,12))
 d+=xf*(-(2.3 if m else 1.48)*gauss(24,86,15,5)+.55*gauss(38,100,7,10))
 # Rounded nose ridge flanked by a deeper tear duct and the two wings.
 nose=ga((ax/11)**2)*smooth(a,82,102)*smooth(a,148,136)*xf
 rail=pp(a,[(75,35),(86,34.2),(94,36.6),(103,35.2),(111,32.2),(119,28.1),(127,23.0),(130,23.5),(133,26.1),(137,32.6),(141,34.8),(149,33.6)])+(4.15 if m else 1.48 if i==5 else 0)
 col=rail+(1-ga(ax/(6.8 if m else 6.55)))*(9.15+5.4*ga((a-128)/9))
 col-=gauss(9.5,132.4,3.8,4.7)*5.7
 col+=1.6*gauss(6,135.5,2.1,1.8)
 d[:]=mix(d,col,nose*.72)
 d+=xf*(1.35*gauss(0,143,2.4,6)-.86*gauss(4,143,2.2,5))
 # orbit bed stays behind eyelids
 for s,(ex,ey,shift)in zip([-1,1],eyes):
  t=(ax-abs(ex))/w;v=a-104
  m0=(sg==s)*smooth(abs(t),1.45,1.00)*smooth(abs(y-ey),13.65,6.0)*smooth(d,78,61)
  z0=shell(i,ax,y,ex,ey)
  target=z0+1.04+.73*ga((y-ey)/4.4)
  target-=.52*ga((y-ey-5)/4.7)
  d[:]=mix(d,target,m0*.84)
 # valley below lower lip, chin projection, corners
 a0=mouthline(i,ax);v=y-a0
 m0=smooth(ax,27,18)*smooth(abs(v),12,6.7)*smooth(d,75,54)
 z0=mouthbase(i,ax,y)+.45+.60*ga((v+1.1)/3.6)
 d[:]=mix(d,z0,m0*.79)
 d+=xf*(1.43*gauss(0,164,13,2.85)-2.13*gauss(5,172,14,5.8)+.61*gauss(22,151,3,5))
 # Relax lips and face before UV splits. No hard derivatives left under the lid loops.
 from scipy.sparse import coo_matrix
 M=coo_matrix((np.ones(F.size),(F.ravel(),np.roll(F,-1,1).ravel())),shape=(len(P),len(P))).tocsr()
 ct=np.maximum(1,M.sum(1).A)
 for k in range(3):
  mid=M@P/ct
  r=smooth(ax,11,19)*smooth(d,98,73)*smooth(a,103,113)*smooth(a,176,161)
  d[:]=mix(d,mid[:,2],r*.36)
 P=weld(P)
 N=normals(P,F)
 for k in range(3):
  t=smooth(d,107,62)*smooth(a,53,86)*smooth(a,208,167)
  N=mix(N,M@N/ct,(.26+.49*t)[:,None])
 N=weld(N)
 N/=np.maximum(np.linalg.norm(N,axis=1)[:,None],1.e-8)
 return P,F,uv,N,ear
def depaint(i,x,y,z,o,base):
 c,eyes,w,h,b,p,depth,rad,my,hw=profiles[i];ax=abs(x-c);m=i==2;y0=y-4*m;off=8*m+(2 if i==5 else 0)
 f=im(root/'ref'/f'{i:02}_front.png')
 # tone samples taken inside each cheek and forehead. Strip painted light from the expression.
 a=np.median(f[118+4*m:132+4*m,c-32:c-18],axis=(0,1))
 bcol=np.median(f[119+4*m:131+4*m,c+17:c+32],axis=(0,1))
 tone=mix(a,bcol,smooth(x,c-28,c+28)[:,None])
 center=np.median(f[68:77,c-8:c+8],axis=(0,1))
 tone=mix(tone,center,smooth(y0,118,72)[:,None]*.7)
 wt=smooth(z,98+off,57+off)*smooth(y0,44,70)*smooth(y0,187,165)
 eye=smooth(ax,5,11)*smooth(ax,48,40)*smooth(y0,89,96)*smooth(y0,120,111)
 lip=smooth(ax,27,22)*smooth(y0,141,147)*smooth(y0,169,162)
 brow=smooth(y0,76,82)*smooth(y0,96,90)*smooth(ax,4,12)*smooth(ax,50,40)
 # Remove eye whites, drawn pupils and lip shadow before building actual raised surfaces.
 w0=np.maximum(.43+ga(ax/13)*.22,np.maximum(.92*eye,.78*lip))
 w0=mix(w0,.018 if m else .103,brow)
 w0=np.maximum(w0,.935*eye)
 skin=mix(base,tone,(w0*wt)[:,None])
 # A little warmth under the inferior lid and across the cheek.
 warm=ga((ax-31)/15)*ga((y0-124)/9)*wt
 skin+=warm[:,None]*[1,-12,-10]
 # crease and light occlusion next to lid, corners, nostril. No drawn cast shadow.
 socket=ga((ax-25)/16)*ga((y0-103)/8)
 ala=ga((ax-(6.7 if m else 6.0))/2.2)*ga((y0-135)/1.15)
 skin*=1-(wt*(.095*socket+.48*ala))[:,None]
 skin=mix(skin,tone,np.maximum(smooth(ax,24,19)*ga((y0-154)/5)*.34,np.zeros(len(ax)))[:,None])
 # Transfer only a trace of warm inflection near the eye rim and vermilion edge.
 edge=ga((ax-24)/16)*ga((y0-107.5)/3.4)
 skin-=np.array([4,7,8])*edge[:,None]
 mid=ga((ax-6)/7)*ga((y0-131)/11)
 tint=ga((ax-12)/22)*ga((y0-155)/6)
 skin-=np.array([2,10,11])*(wt*(mid+.73*tint))[:,None]
 skin-=np.array([2,5,6])*(wt*ga((y0-121)/35))[:,None]
 # a narrow, warm occlusion in the natural cut of the alar crease
 skin-=np.array([35,41,38])*(wt*ga((ax-10.1)/1.32)*ga((y0-132.3)/3.2))[:,None]
 return skin
def facets(i,patch):
 from viz import raster
 P,F,U,C,N=patch
 zz,hh=2,490;ww=800
 yy,xx,j,bc=raster(P[:,:2]*zz,F,ww,hh,z=P[:,2])
 buf=np.zeros((hh,ww,4))
 uv=np.einsum("ijk,ij->ik",U[F[j]],bc)
 buf[yy,xx,0]=np.einsum("ij,ij->i",P[F[j],2],bc)
 buf[yy,xx,1:]=sample(C.astype(float),uv[:,0]*C.shape[1]-.5,uv[:,1]*C.shape[0]-.5)
 nb=np.zeros((hh,ww,3)); nb[yy,xx]=np.einsum('ijk,ij->ik',N[F[j]],bc)
 nb=nd.gaussian_filter(nb,(1.55,1.55,0))
 def under(x,y):return np.stack([nd.map_coordinates(buf[:,:,k],[zz*y,zz*(x+c)],order=1,mode="nearest") for k in range(4)],-1)
 def toskin(x,y,z,w,extra=.21):
  depthmap=under(x,y)[:,:,0]
  return mix(np.minimum(z,depthmap-extra),depthmap+.25,w)

 c,eyes,w,h,b,p,depth,rad,my,hw=profiles[i];m=i==2
 src=im(root/'ref'/f'{i:02}_front.png')
 W,H=224,901;tex=np.zeros((H,W,3));ps=[];fs=[];uvs=[];ns=[]
 def grid(P,uv):
  n,k=P.shape[:2];q=np.arange((n-1)*k).reshape(n-1,k)[:,:-1].ravel()
  F=tri(np.stack([q,q+1,q+k+1,q+k],1));P=P.reshape(-1,3)
  if normals(P,F).mean(0)[2]>0:F=F[:,::-1]
  N=normals(P,F)
  if n==8:
   nn=sample(nb,P[:,0]*zz,P[:,1]*zz)
   a,b=uv.reshape(-1,2).T
   lip=nylip=k==33
   u=np.abs((a-112)/103)
   v=np.repeat(np.linspace(0,1,n),k)
   upper=b.min() in (113.,423.,633.)
   r=smooth(v,.04 if upper else 0.,.665 if upper else .58)
   r=.42+.58*r if upper else .55+.45*r
   if lip:r=.39+.61*smooth(v,.13,.74)
   r=np.maximum(r,smooth(u,.695,.96))
   N=mix(N,nn,r[:,None])
   N/=np.maximum(1e-9,np.linalg.norm(N,axis=1)[:,None])
  ns.append(N)
  fs.append(F+sum(map(len,ps)));ps.append(P);uvs.append(uv.reshape(-1,2))
 def piece(start,height,nx,ny,fun):
  u,v=np.meshgrid(np.linspace(-.9998,.9998,nx),np.linspace(0,1,ny))
  P=fun(u,v,False)
  grid(P,np.stack([112+u*103,start+v*(height-1)],2))
  j,k=np.mgrid[-3:height+3,-107:108]
  tex[j+start,k+112]=fun(np.clip(k/103,-.9998,.9998),np.clip(j/(height-1),0,1),True)
 def tone(ygap,put):
  return np.median(src[int(ygap):int(ygap)+6,c+put:c+put+8],axis=(0,1))
 for n,(ex,ey,shift) in enumerate(eyes):
  s=(-1 if n==0 else 1)
  def almond(u,v,col=False):
   top,bot=curve(i,s,u)
   x=ex+s*u*w;y=mix(top,bot,v)
   dx=x-ex+s*shift;dy=y-(ey-.84)
   r=np.sqrt((dx/rad)**2+(dy/(rad*1.015))**2)
   if not col:
    z=shell(i,abs(x),y,ex,ey)-.36-.42*np.maximum(0,1-r*r)**1.6
    return np.stack([c+x,y,toskin(x,y,z,smooth(abs(u),.98,1.))],2)
   theta=np.arctan2(dy,dx)
   wh=np.array([255,241,228])*(.956-.33*ga(v/.325)-.24*abs(u)**2-.106*ga((v-1)/.18))[:,:,None]
   wh=mix(wh,np.array([190,104,86]),smooth(abs(u),.82,1.)[:,:,None]*.47)
   irisref=np.median(sample(src,c+ex-s*shift+np.linspace(-2.8,2.8,10),ey+2),axis=0)
   br=np.array([110,68,49])*.62+.38*irisref
   fiber=1+.12*np.sin(27*theta+3*r)+.088*np.sin(46*theta-2*r)+.047*np.sin(76*theta)
   pigment=br*(fiber*(.715+.40*dy/rad))[:,:,None]
   pigment=mix(pigment,[29,17,17],smooth(r,.72,.96)[:,:,None])
   pigment=mix([15,9,10],pigment,smooth(r,.48,.61)[:,:,None])
   q=mix(wh,pigment,smooth(r,1.04,.925)[:,:,None])
   q=mix(q,[244,215,191],(.63*ga((dx-.8)/1.32)*ga((dy-2.92)/.80))[:,:,None])
   q*=1-(.36*ga((1-abs(u))/.14)*ga((v-.51)/.41))[:,:,None]
   return q
  y1=8+n*310
  piece(y1,91,27,10,almond)
  base=tone(118+4*m,16 if s>0 else -25)
  for upper in [True,False]:
   def lid(u,v,col=False):
    top,bot=curve(i,s,u);taper=np.sqrt(1-u*u)
    x=ex+s*u*w;sg=-1 if upper else 1
    yi=top if upper else bot
    y=yi+sg*(v*(6.9 if upper else 5.5)*(.18+.82*taper)-.19*taper)
    if not col:
     d0=shell(i,abs(x),yi,ex,ey)
     z=d0-.47*ga((v-.12)/.42)*taper-.64+smooth(v,.43,1.)*1.1+1.15*v
     z+=.55*ga((v-.61)/.099)*taper*upper
     z=toskin(x,y,z,np.maximum(smooth(v,.27,.99),smooth(abs(u),.84,1.0)))
     return np.stack([c+x,y,z],2)
    lift=ga((v-.295)/.213)
    hue=base*(.929+.005*lift)[:,:,None]+[3,-4,-6]
    hue=mix(hue,under(x,y)[:,:,1:],np.maximum(smooth(v,.20,.64),smooth(abs(u),.78,1.0))[:,:,None])
    if upper:
     hue=mix(hue,[119,66,47],(ga((v-.536)/.088)*.46*taper)[:,:,None])
     line=np.array([36,19,18]) if not m else [47,26,21]
     return mix(hue,line,(smooth(v,.552+.126*u,.169+.082*u)*smooth(taper,.04,.49))[:,:,None])
    return mix(hue,[119,61,53],(smooth(v,.38,.025)*taper*.54)[:,:,None])
   piece(y1+(105 if upper else 203),86,27,8,lid)
 # Cupid bow, lower cushion and mouth corner seam. Lips and eyelids occupy dedicated UV islands.
 for upper in [True,False]:
  def lip(u,v,col=False):
   x=u*hw;t=np.maximum(0,1-u*u)**.78
   yc=mouthline(i,x);hh=(3.72+1.28*ga((abs(u)-.29)/.20) if upper else (7.23 if not m else 6.8))
   y=yc+(-1 if upper else 1)*(v*hh*t+v*.36-.16*t)
   z=mouthbase(i,x,y)
   if not col:
    z+=t*(.90-2.7*ga((v-.41)/.51))+smooth(v,.62,.99)*2.95-1.40*ga(v/.51)
    z+=.38*ga(u/.145)*upper
    z=toskin(x,y,z,np.maximum(smooth(v,.37,.97),smooth(abs(u),.82,1)))
    return np.stack([c+x,y,z],2)
   warm=tone(119+4*m,-26)
   own=sample(src,c+x,y)
   pigment=np.array([182,77,71] if upper else [230,112,104]) if not m else np.array([173,88,66]if upper else [214,123,98])
   q=mix(pigment,own,.61)
   q=mix(q,under(x,y)[:,:,1:],np.maximum(smooth(v,.68,.985),smooth(abs(u),.81,1))[:,:,None])
   q=mix(q,[88,40,34],(smooth(v,.34,0)*(.62+.17*abs(u)))[:,:,None])
   return q
  piece(633 if upper else 764,109,33,8,lip)
 uv=(np.vstack(uvs)+.5)/[W,H]
 return np.vstack(ps),np.vstack(fs),uv,np.clip(tex,0,255).astype('uint8'),np.vstack(ns)
