"""Sculpted continuous dome, rolled fringe and key-framed inward bevel at the nape.
Units are each person's own source pixels. Sections run from the buried hair root
through the front roll, temple, ear gap and occipital hair flow to the back centre.
"""
from mh import *
from scipy.interpolate import CubicSpline
def guides(i,s):
 y=[]
 def k(h, *pairs):
  assert len(pairs)==17,(h,len(pairs));y.append([h,*pairs,0])
 # pairs are x,z except for the midline z at the end
 def line(h,*pairs):
  assert len(pairs)==17,(h,len(pairs));y.append([h,*pairs[:-1],0,pairs[-1]])
 line(0, 0,93, .3,93,.8,93.6,1,94,1,94.4,1,95,.9,96,.5,96.5,97)
 line(2, 0,76, 3,76,8,77,14,80,17,85,19,96,17,108,11,116,119)
 line(6, 0,60, 7,61,13,63,22,67,28,77,31,94,28,114,18,129,135)
 line(14,0,46,11,47,22,50,34,58,42,72,46,96,40,125,25,144,151)
 line(24,0,36,12,36,25,40,40,49,52,69,57,99,48,134,31,155,162)
 line(33,0,34,10,32,22,33,42,42,56,62,63,100,56,139,37,164,171)
 line(39,0,40,9,34,23,31,42,38,59,61,66,102,59,141,36,166,174)
 line(42,0,47,11,37,24,32,44,39,59,61,67,102,60,143,36,167,175)
 line(44,10,49,17,40,28,34,45,41,61,63,68,102,60,144,36,168,176)
 line(48,17,51,21,43,32,37,47,43,63,65,69,104,60,145,37,169,177)
 line(56,26,56,29,47,37,42,51,47,66,68,72,107,63,148,38,171,180)
 line(66,33,63,36,54,43,50,55,55,70,78,74,112,66,152,39,172,182)
 line(80,40,78,43,66,50,64,61,70,71,88,76,118,67,155,40,176,184)
 line(90,45,88,49,82,56,78,66,83,73,102,77,124,66,156,40,177,185)
 line(96,46,98,50,92,55,88,66,96,74,111,77,128,66,157,40,177,186)
 line(101,46,105,50,99,54,100,60,111,72,123,77,133,66,158,41,178,187)
 line(108,43,113,48,107,49,111,52,125,71,135,77,142,67,161,42,179,188)
 line(118,40,115,44,109,47,114,50,126,70,135,77,142,68,163,43,180,189)
 line(129,35,119,40,108,44,109,49,123,69,134,78,142,69,164,43,181,190)
 line(140,31,118,37,108,45,110,54,123,70,132,79,142,69,165,43,181,191)
 if i==1:
  line(157,24,120,31,109,43,111,57,120,76,132,82,146,71,168,44,183,193)
  line(175,22,125,28,117,39,116,58,122,78,136,84,148,74,171,46,186,195)
  line(193,17,137,24,132,39,131,61,137,80,149,85,157,76,177,49,193,199)
  line(213,11,154,20,148,37,148,59,152,80,159,85,167,77,183,51,198,204)
  line(236,6,164,19,161,36,161,58,166,76,172,82,181,76,192,50,205,210)
  line(261,0,174,14,171,30,172,55,175,72,183,78,192,71,202,46,213,217)
  line(294,0,179,13,177,31,178,51,181,64,188,70,197,64,207,39,216,220)
  line(321,0,184,11,182,27,183,46,186,58,192,63,199,57,207,35,214,217)
  line(337,0,187,11,186,25,187,42,190,53,194,58,200,52,206,30,212,214)
  line(350,0,192,10,191,23,192,38,194,48,197,50,199,46,202,27,205,207)
  line(356,0,195,9,195,20,195,35,196,44,197,45,198,43,199,27,200,200.5)
 else:
  line(153,28,117,35,106,44,105,57,116,75,126,82,139,73,163,44,181,190)
  line(167,27,114,33,107,43,103,56,109,73,121,80,136,71,163,41,179,186)
  line(181,27,112,32,105,41,102,54,107,68,117,74,134,67,160,40,175,181)
  line(189,28,110,31,105,37,102,48,106,61,115,67,130,61,151,37,166,172)
  line(193,28,108,30,104,36,101,46,105,56,113,61,127,56,143,35,158,163)
  line(196,26,105,28,101,33,100,42,105,50,112,54,126,50,139,30,153,157)
 a=np.array(y,float);r=a[:,0]
 sec=a[:,1:].reshape(-1,9,2)
 def sculpt(h,*pts):
  pts=np.array(pts).reshape(-1,2);sec[list(r).index(h),:len(pts)]=pts
 if s<0:
  # The loose side of the part stands 4–6 mm proud of the brow.
  for n,h in enumerate(r):
   sec[n,1:5,1]-=np.array([3,6,3,2])*np.exp(-((h-50)/22)**2)
   sec[n,2:6,0]+=np.array([.4,.9,1.6,1.2])*np.exp(-((h-48)/37)**2)
  if i==5:
   sculpt(80,41,73,44,64,49,60,61,68,71,88,76,116)
   sculpt(90,43,80,47,72,53,69,65,77,74,95,77,119)
   sculpt(96,45,84,48,77,54,74,66,81,75,97,77,119)
   sculpt(101,46,88,50,80,56,77,67,84,76,103,78,121)
   sculpt(108,47,92,51,84,58,81,68,88,77,106,79,125)
   sculpt(118,48,96,53,88,59,85,70,91,79,109,81,128)
   sculpt(129,45,99,54,90,62,87,72,94,80,111,82,131)
   sculpt(140,41,103,52,93,62,89,74,97,82,114,83,132)
   sculpt(153,37,111,47,96,58,91,73,97,82,113,84,132)
   sculpt(167,34,113,42,98,53,95,67,100,78,117,80,136)
   sculpt(181,28,110,37,101,49,99,59,105,70,119,74,135)
 else:
  for n,h in enumerate(r):
   sec[n,1:6,0]-=np.array([1,2,2.5,1.5,1])*np.exp(-((h-39)/20)**2)
 if i==5:
  sec[:,6:,1]+=np.array([1,2,2])[None,:]*smooth(r,26,90)[:,None]
 return r,sec
def coiffure(i,s,cx):
 r,sec=guides(i,s)
 y=np.r_[np.concatenate([np.linspace(a,b,int(np.ceil((b-a)/10.)),endpoint=False)for a,b in zip(r,r[1:])]),r[-1]]
 # Place every ring in the same arc-length family. The cap curls into the
 # forehead and the outer lock runs back behind the real ear cartilage.
 shape=pchip(r,sec)(y)
 u0=np.array([0,.064,.127,.246,.375,.5,.683,.83,1.])
 u=np.linspace(0,1,33)[None,:];v=y[:,None]
 C=CubicSpline(u0,shape,axis=1,bc_type='natural')(u[0])
 X,Z=C.transpose(2,0,1)
 # Relax lateral knots first, never separate a pair of shared part vertices.
 for _ in range(3):
  w=.32*smooth(v,4,18)*smooth(v,245,140)
  for arr in (X,Z):
   arr[1:-1]=mix(arr[1:-1],.5*(arr[2:]+arr[:-2]),w[1:-1])
 X[:,0]=np.where(y<=42,0.,X[:,0]);X[:,-1]=0.
 Y=np.broadcast_to(v,X.shape).copy()
 shift=14*(1-smooth(v,6,43))*(1-smooth(u,.02,.8))
 X+=s*shift
 wave=(u*2*np.pi*8.+.48*np.sin(v/40)+.32*np.cos(u*9+v/52)+s*.7)
 flow=.68*smooth(v,4,20)*np.sin(u*np.pi)
 X+=flow*np.sin(wave)
 Z+=flow*.65*np.cos(wave*.72)
 Y+=1.8*np.exp(-((X-s*14)/5)**2)*smooth(v,33,3)*smooth(u,.66,.32)
 if i==1:
  Z-=4.*smooth(v,226,345)
  Y-=smooth(v,284,356)*(10+3.5*np.cos(wave*.45)+5*np.cos(wave*.23)+6*np.cos(u*3.14159)*s*.35)
 else:
  Y-=smooth(v,157,196)*(5+2*np.sin(.5*wave)+1.8*np.cos(.87*wave)+3.7*np.cos(4*u-.65))
  Z+=1.4*smooth(v,167,196)*np.sin(.33*wave)
 A=X*s
 # Smooth cubic ridges follow the nape flow, with a small taper through the ends.
 t=Z-4*np.sin(v/32)-.24*np.maximum(0,v-115)
 m=smooth(Z,98,144)
 back=A*(1+smooth(v,260,347)*.27 if i==1 else 1+smooth(v,162,195)*.14)+2*np.cos(v/31)
 crest=.47*np.sin(back*.19)+.28*np.cos(back*.32+.41)
 Z+=m*(.81*crest+.5*np.sin(back*.09+1.9))*smooth(v,15,115)
 X+=smooth(v,68,117)*smooth(u,.85,.57)*smooth(u,.16,.47)*1.1*np.cos(t*.28)
 Y+=smooth(v,159 if i==5 else 256,194 if i==5 else 351)*crest*(3 if i==5 else 7.1)
 # Loosen the fringe as one continuous inturned volume, the larger half
 # falls below the smaller one. Avoid individual floating planes.
 if s<0:
  profile=pp(v,[(0,93),(15,46),(24,37),(33,31.8),(39,29),(44,27.4),(50,26.9),(56,27.9),(61,30.4),(65,33.7),(70,39),(76,48),(83,60),(92,69),(103,82)])
 else:
  profile=pp(v,[(0,93),(15,46),(24,38.5),(33,34.3),(40,33.8),(44,35),(49,37.1),(57,42.4),(64,48),(70,53),(77,60),(83,67),(94,81),(103,94)])
 q0=Z.min(1)[:,None]
 shiftZ=(profile-q0)*smooth(v,14,28)*smooth(v,96,76)
 Z+=shiftZ*np.exp(-((u-.14)/.094)**2)
 if s<0:
  X+=np.exp(-((v-70)/23)**2)*np.exp(-((u-.178)/.134)**2)*1.0
 Y+=smooth(v,30,55)*smooth(v,117,83)*np.exp(-((u-.07)/.124)**2)*2.7
 Y+=np.exp(-((X-1)/6)**2)*np.exp(-((v-41)/8)**2)*2.2
 # Blended, slightly asymmetric middle-part highlights
 for _ in range(2):
  r0=.36*smooth(v,12,33)*smooth(v,83,65)*smooth(u,.48,.13)
  for a0 in (X,Z):
   f=(a0[2:]+a0[:-2])*.5
   a0[1:-1]=mix(a0[1:-1],f,r0[1:-1])
 if i==5:
  # Feather the front tip toward the nape and continue the middle part.
  m=smooth(Y,128,164)*smooth(Y,195,175)
  X+=np.exp(-((u-.46)/.27)**2)*m*1.5
  Y-=smooth(Y,155,190)*(np.exp(-((u-.41)/.06)**2)*4.2+np.exp(-((u-.19)/.076)**2)*2.4)
  Z+=np.cos(u*19+s)*smooth(Y,144,183)*1.13
  if s<0:
   X-=np.exp(-((u-.17)/.18)**2)*smooth(Y,70,103)*smooth(Y,155,134)*2
 # Blend the forward roll into the temple. Keep the exposed eyebrow
 # free when the head is turned by 30–60 degrees.
 leading=np.exp(-((u-.19)/.159)**2)*np.exp(-((v-56)/24)**2)
 if s<0:
  Z+=leading*4.
  X-=leading*4.8
 else:
  X-=leading*2.92
  Z+=leading*1.4
 # A gentle, arched hairline rather than the squared edge of a panel.
 knot=np.exp(-((X-s*4)/14)**2)*np.exp(-((Z-42)/13)**2)*np.exp(-((v-44)/9)**2)
 Y-=1.6*knot
 Y+=smooth(v,41,61)*smooth(v,96,67)*np.exp(-((u-.05)/.092)**2)*.68*s
 # Turn the bob under, close to the neckline. Both sides follow their
 # own colour and silhouette, including the heavier left curtain on 05.
 if i==5:
  h=smooth(v,150,193)
  X-=np.exp(-((u-.48)/.26)**2)*h*3.5
  Y-=h*(1+.95*np.cos(u*21+1.5*s))+smooth(v,160,193)*smooth(u,.26,.06)*1.4
  Y+=np.sin(44*u+v*.03+.6*s)*h*1.12
  Z-=smooth(v,138,193)*smooth(u,.42,.17)*1.8
  if s>0:
   Z+=smooth(v,126,166)*smooth(u,.4,.22)*6.
   X+=smooth(v,126,166)*smooth(u,.45,.25)*2.8
 else:
  # In the original the longer locks slide over the shoulder blades.
  Z-=smooth(v,230,309)*smooth(v,364,347)*smooth(u,.47,.24)*1.8
  Y-=smooth(v,318,356)*(2.8*np.sin(28*u+.72*s)+3.1*np.cos(17*u+1.8*s))
 X[:,0]=np.where(y<=42,shift[:,0]*s,X[:,0])
 X[:,-1]=0.
 # Keep top of the parted hair continuous without flattening the two crests.
 return np.stack([cx+X*s,Y,Z],-1)
def fibrous(i,Q,cx,out):
 """Follow the hair flow over the crown and turn down at the temple.
 Only the supplied wearer's hair and sampled pigments are used.
 """
 x,y,z=Q.T;x=x-cx;ax=np.abs(x);sg=np.sign(x);male=i==2
 a=im(root/'ref'/f'{i:02}_front.png')[:189]
 mask=im(root/'ref'/f'{i:02}_front_hair.png')[:189,:,0]>128
 pal=a[mask&(a.max(2)<136)&(a.min(2)>8)]
 lo,mid,hi=np.percentile(pal,[14,48,88],axis=0)
 def layers(x,alt):
  k=x+.32*np.sin(x*.9+alt*.034)+.2*np.sin(x*.53-alt*.053)
  v=(.11*np.sin(k*.29+.7)+.093*np.cos(k*.51+1.2)+.061*np.cos(k*.88+.5)+.052*np.sin(.68*k+alt*.009))
  v+=.049*np.sin(k*1.51+.09*alt)+.078*np.cos(k*2.83+.012*alt)+.033*np.cos(k*4.20+.031*alt)
  return v
 # continuous curves from the same person's natural part to the hanging tips
 t=y*.033
 ay=smooth(y,2,39)
 side=smooth(ax,12,61)*smooth(z,193,152)*smooth(z,60,95)
 front=smooth(z,162,102)
 taper=smooth(y,249,356)*.32 if i==1 else smooth(y,147,198)*.16
 flow=x*(1+taper)+3.6*np.cos(t+np.sin(x*.036))+.037*x*np.sin(y/26)
 frontX=ax+1.5*sg-32*np.sin(np.clip(y*.015,0.,1.7)) - 4.3*np.sin((y+17)*.039)
 rearX=flow*(1+.0013*np.maximum(0,121-y))+3.*np.sin(y*.021+x*.06)
 if i==1:
  aZ=z-3*np.sin(y*.023)-.39*np.maximum(0,y-130)+.21*np.maximum(0,y-216)
 elif i==5:
  aZ=z-4*np.sin(y*.021)+.46*np.maximum(0,y-153)
 else:
  aZ=z+7*np.sin(t)-.4*y
 low=layers(rearX,y)
 med=layers(aZ,y)
 high=layers(frontX,y)
 value=mix(mix(low,high,front),med,side)
 if not male:
  crest=np.exp(-((y-58-7*np.sin(x*.066)-5*np.cos(z*.076)) / 23)**2)
  shine=np.exp(-((y-166-.08*ax-5*np.cos(flow*.091))/16)**2)
  if i==1:shine=np.exp(-((y-252-14*np.sin(flow*.054))/44)**2)
  light=.93+.41*crest+.19*shine
  light-=.19*smooth(y,75,119)*smooth(z,160,99)
  val=mid[None,:]*(light+value)[:,None]
  val+=(hi-mid)[None,:]*(crest*(.26+value*.52)+.11*shine)[:,None]
  # Preserve the identifying part, tone down painted light in favour of volume.
  frontal=smooth(z,132,54)*smooth(y,107,56)
  if i==5:frontal*=1-.65*smooth(-x,23,49)*smooth(y,39,71)
  weight=.94-.73*frontal
  weight-=.24*smooth(z,143,79)*smooth(y,90,57)
  weight=np.clip(weight,.085,.94)
  crease=smooth(z,87,54)*smooth(y,27,42)*smooth(y,91,67)
  weight=np.maximum(weight,.58*crease)
  result=mix(out,val,weight[:,None])
  # Raking warmth along the part belongs to this wearer only.
  part=np.exp(-((x-14+smooth(y,8,46)*12)/1.24)**2)*smooth(z,103,57)*smooth(y,48,37)
  result+=part[:,None]*np.array([28,20,16])
  result+=np.exp(-((z-51)/21)**2)[:,None]*smooth(y,24,43)[:,None]*smooth(y,93,66)[:,None]*np.array([8,5,3])
  result+=smooth(z,128,65)[:,None]*smooth(y,92,54)[:,None]*mid[None,:]*value[:,None]*.37
  # Darken the natural undercut in front of the ear where locks curl inward.
  result*=1-.12*(smooth(y,91,141)*smooth(z,148,105))[:,None]
 else:
  brushed=np.clip(.30+.77*(.5+.5*np.sin(.09*x+.067*y))*np.exp(-((y-59)/27)**2),0,1)
  crest=np.exp(-((y-40-7*np.sin(x*.09)) / 17)**2)
  val=mid[None,:]*(.78+value+.61*crest)[:,None]
  rootcolor=mid*.58+hi*.42
  fade=smooth(y,62,135)
  val=mix(val,rootcolor[None,:]*(.75+.18*fade+.4*value)[:,None],fade[:,None])
  wt=.14+.81*np.maximum(smooth(y,62,112),smooth(z,134,168)*smooth(y,58,86))
  result=mix(out,val,wt[:,None])
 return np.clip(result,7,136)

