"""Fit a neutral hm08 surface in each person's own pixel coordinate system.
Reference x, top-down, profile-depth. The three lengths are converted to metres on export."""
from mh import *
from viz import preview,raster,loadpart
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from functools import lru_cache
save=root/'fitted';save.mkdir(exist_ok=True)
D={1:(171,110,1162,1155,1.65),2:(188,118,1204,1196,1.78),5:(167,111,1161,1154,1.64)}
def side_y(i,y):
 if i==2:return pp(y,[(0,0),(52,49),(92,86),(107,102),(132,125),(140,133),(157,151),(193,184),(240,238),(1204,1196)])
 return pp(y,[(0,0),(42,42),(86,79),(104,99),(130,124),(136,132),(153,145),(185,174),(209,203),(241,239),(D[i][2],D[i][3])])
def face(i,V):
 cx,cz,H,Hs,ht=D[i];m=i==2
 x,y,z=V.T;ax=np.abs(x);sx=np.sign(x)
 # Vary landmark spacing instead of applying an affine head fit.
 Y=pp(y,[(5,281),(5.20,254),(5.38,240),(5.64,220),(5.93,202 if m else 198),(6.07,197 if m else 191),(6.16,193 if m else 185),(6.34,179 if m else 172),(6.612,157 if m else 153),(6.80,140 if m else 136),(6.914,133 if m else 129),(7.273,107 if m else 104),(7.53,88 if m else 84),(7.9,60 if m else 55),(8.29,32 if m else 26),(8.50,15 if m else 11)])
 # Temporal width and jawline, ear root. Ear helix reaches x=67px from centre.
 ear=smooth(ax,.673,.736)*smooth(y,6.73,6.90)*smooth(y,7.42,7.34)*smooth(z,.885,.669)*smooth(z,.14,.32)
 scale_x=pp(y,[(5.0,73),(5.65,74),(6.04,85 if m else 67),(6.19,85 if m else 69),(6.39,80 if m else 73),(6.7,76 if m else 72),(7.13,75.5 if m else 74),(7.42,74.5 if m else 73.5),(7.82,72.5),(8.50,73)])
 X=x*scale_x
 X+=sx*1.3*np.exp(-((ax-.318)/.17)**2)*smooth(z,.82,1.27)*np.exp(-((y-7.27)/.26)**2)
 X=mix(X,sx*(52.3+(ax-.684)*(79 if m else 73)),ear)
 # Narrow the temples so the lobes remain free from the cheek.
 X-=sx*1.0*(1-ear)*smooth(ax,.54,.71)*smooth(z,.83,.57)*smooth(y,6.7,6.93)*smooth(y,7.6,7.24)
 Y=mix(Y, (99 if m else 98)+(7.36-y)*(81 if m else 76),ear*.95)
 # chin underside: move it progressively upward towards the neck
 chin_mask=smooth(y,6.53,6.18)*smooth(y,6.00,6.16)
 Y-=chin_mask*(4.2*smooth(z,1.23,.86)+3.2*smooth(ax,.075,.35))
 # Frontmost profile measured independently, keep the bridge, upper lip, and chin.
 anchors=[(5.0,1.01,62),(5.22,.948,66 if m else 57),(5.40,.808,71 if m else 63),(5.64,.697,79 if m else 77),(5.79,.6917,86),(5.93,.710,88 if m else 85),(6.07,.746,82 if m else 79),(6.16,1.31,54 if m else 49),(6.21,1.432,47 if m else 42),(6.30,1.49,45 if m else 41),(6.42,1.493,44 if m else 41),(6.49,1.526,40 if m else 37),(6.55,1.567,39 if m else 35),(6.612,1.565,40 if m else 36),(6.682,1.602,37 if m else 32),(6.755,1.563,39 if m else 34),(6.80,1.57,37 if m else 33),(6.857,1.65,30 if m else 25),(6.91,1.681,27 if m else 23),(7.02,1.64,32 if m else 28),(7.14,1.56,38 if m else 33),(7.25,1.514,41 if m else 36),(7.33,1.505,41 if m else 36),(7.53,1.529,37 if m else 34),(7.72,1.514,41 if m else 35),(7.96,1.448,48 if m else 40),(8.15,1.32,55 if m else 47),(8.27,1.16,66 if m else 56),(8.5,.56,105 if m else 100)]
 Z0=(151 if m else 147.4 if i==5 else 146)-z*(73.8 if m else 73)
 prof=pp(y,[(a,c)for a,b,c in anchors]);mz=pp(y,[(a,b)for a,b,c in anchors])
 Z=mix(Z0,prof+(mz-z)*(66 if m else 67),smooth(z,.905,1.44)*smooth(ax,.57,.065))
 Z+=1.2*smooth(z,1.35,1.57)*smooth(y,7.30,7.12)*smooth(y,6.77,6.91) if i==5 else 0.
 Z=mix(Z,(45 if m else 41)+(1.49-z)*65,smooth(y,6.38,6.25)*smooth(z,.71,1.18)*smooth(ax,.41,.14))
 Y-=smooth(y,6.295,6.18)*smooth(z,1.30,1.462)*3.9
 # The origin of the ear on the side image is measured from its tragus.
 Z=mix(Z,(123.4 if m else 116.4 if i==5 else 114.4)-73*(z-.455),ear)
 # Eye and lip openings use the subject's painted features on a smooth eyelid.
 eye=smooth(z,1.06,1.30)*np.exp(-((y-7.272)/.171)**4-((ax-.319)/.20)**4)
 eye_d=(43.6 if m else 38.8 if i==5 else 38.0)+.019*X**2-4.1*np.exp(-((ax-.335)/.135)**2-((y-7.27)/.125)**2)
 Z=mix(Z,eye_d,eye*.96)
 Z=mix(Z,(40 if m else 36)+.016*X**2,np.exp(-((y-6.614)/.055)**2)*smooth(ax,.32,.19)*smooth(z,1.10,1.35)*.93)
 # round the inside of the nostril instead of projecting a dark slot through it
 Z=mix(Z,(34 if m else 30.0)+.029*X**2,.70*np.exp(-((y-6.812)/.044)**2-((ax-.087)/.062)**2)*smooth(z,1.23,1.48))
 # The narrow bridge to chest sits under each corresponding collar, never above.
 m_neck=smooth(y,6.22,6.14)*smooth(z,.09,.64)
 neckZ=pp(Y,[(170,72),(182,75 if m else 73),(194,83 if m else 81),(205,88 if m else 85),(219,81 if m else 76),(230,73 if m else 65),(239,71 if m else 64),(253,69 if m else 58),(282,63 if m else 52)])
 neckFront=pp(y,[(5.06,1.01),(5.25,.942),(5.377,.8359),(5.477,.7482),(5.637,.6974),(5.7815,.6917),(5.93,.7103),(6.07,.7456),(6.16,.851)])
 Z=mix(Z,neckZ+(neckFront-z)*72,m_neck)
 Z=mix(Z,(148 if m else 144)-z*(58 if m else 54),smooth(z,.28,-.20)*smooth(y,6.19,5.98))
  # Preserve original neckline so that only clothed areas overlap.
 Z+=smooth(Y,236,250)*3.5
 return np.stack([cx+X,Y,Z],1)
def full_fit(i,V):
 cx,cz,H,Hs,ht=D[i];m=i==2
 P=face(i,V);x,y,z=V.T;ax=abs(x);sg=np.sign(x)
 # Retarget neutral body to the dimensions of THIS drawing before hiding covered faces.
 T=pp(y,[(-8.17,H-9),(-7.43,H*.921),(-4.15,H*.745),(-.85,H*.541),(.95,H*.425),(2.75,H*.335),(4.62,H*.24),(5.19,255),(5.8,205)])
 X=x*pp(y,[(-8.17,42),(-4.,49),(-1.,50),(2,60),(4.9,65),(5.8,72)])
 Z=cz-(z-.08)*62
 upper=smooth(ax,1.31,2.05)*smooth(y,.44,1.76)
 hand_t=smooth(y,5.25,1.85);el=smooth(y,4.6,2.91)
 X=mix(X,sg*(116+17*el+3*hand_t+(ax-(1.69+(5.2-y)*.679))*44),upper)
 Z=mix(Z,cz+17-40*hand_t-41*(z-.9*hand_t),upper)
 T=mix(T,pp(y,[(.4,H*.59),(1.97,H*.516),(3.65,H*.339),(5.27,H*.214),(5.8,H*.168)]),upper)
 covered=np.stack([X+cx,T,Z],axis=1)
 return mix(covered,P,smooth(y,5.01,5.33)[:,None])
def headmesh(i):
 V,Q,T,A=parse();P=full_fit(i,V)
 face=(V[Q,1].min(1)>5.2)&(T[A].mean(1)[:,0]>.61)&(T[A].mean(1)[:,1]>.143)
 neck=(V[Q,1].min(1)>5.03)&(np.abs(V[Q,0]).max(1)<1.25)&(T[A].mean(1)[:,1]>.76)&(T[A].mean(1)[:,0]<.6)&(T[A].mean(1)[:,0]>.18)
 keep=face|neck
 # Repack original UV islands without splitting normals at the neck.
 uv=T.copy()
 uv[:,0]=(T[:,0]-.641)*1660+15;uv[:,1]=(T[:,1]-.149)*1120+10
 nids=np.unique(A[neck])
 uv[nids,0]=(T[nids,0]-.211)*1710+16;uv[nids,1]=(T[nids,1]-.797)*960+781
 F=tri(Q[keep]);B=tri(A[keep]);start=len(F)
 # Cap internal openings with smooth fans, preserving orbital loops and Cupid's bow.
 e=np.column_stack((F.ravel(),np.roll(F,-1,1).ravel()))
 vt=np.column_stack((B.ravel(),np.roll(B,-1,1).ravel()))
 _,idx,cnt=np.unique(np.sort(e,axis=1),axis=0,return_counts=True,return_index=True)
 e=e[idx[cnt==1]];vt=vt[idx[cnt==1]]
 _,label=connected_components(coo_matrix((np.ones(len(e)),e.T),shape=(len(V),len(V))),directed=False)
 for j in np.unique(label[e]):
  ss=label[e[:,0]]==j
  loop=e[ss];uvloop=vt[ss]
  if P[loop,1].mean()>218:continue
  assert len(loop) in [28,38],len(loop)
  center=P[loop[:,0]].mean(0);center[2]-=1.05 if len(loop)==28 else .43
  F=np.vstack([F,np.c_[loop[:,::-1],np.full(len(loop),len(P))]])
  B=np.vstack([B,np.c_[uvloop[:,::-1],np.full(len(loop),len(uv))]])
  P=np.vstack([P,center]);uv=np.vstack([uv,uv[uvloop[:,0]].mean(0)])
 # smooth ear and chin normals and take out the internal MH lips' recesses
 # Maintain a clean underlap with the original person's shirt neckline.
 x,y,z=P.T;dx=x-D[i][0];m=i==2
 rear=(154 if m else 139)+(7 if m else 3)*smooth(y,220,238)
 strength=smooth(y,164,185)
 z[:]=mix(z,rear-2.6*np.logaddexp(0,(rear-z)/2.6),strength)
 if m:z[:]-=smooth(z,138,178)*smooth(y,75,114)*10.5
 a=y+4.3*np.square(dx/37)
 front=np.interp(a,[191,205,217,227,233,236,239,242,246,254,267],[81,83,73,64,61,61,64,73,82,93,97])+(6 if m else 0)
 z[:]=mix(z,front+1.0*np.logaddexp(0,z-front),smooth(y,191,226)*.97)
 z[:]+=14*smooth(y,230,243)*smooth(z,115,68)
 width=pp(y,[(175,32),(190,38 if m else 31),(210,41 if m else 37),(229,45 if m else 42),(244,46 if m else 43),(267,48)])
 x[:]=mix(x,D[i][0]+np.sign(dx)*(abs(dx)-3*np.logaddexp(0,(abs(dx)-width)/3)),smooth(y,181,207))
 M=coo_matrix((np.ones(F.size),(F.ravel(),np.roll(F,-1,1).ravel())),shape=(len(P),len(P))).tocsr()
 count=np.maximum(1,M.sum(1).A);cx=D[i][0];x=abs(P[:,0]-cx);y=P[:,1]
 correction=smooth(x,50,35)*smooth(y,62,89)*smooth(y,173,159)*smooth(P[:,2],87,68)
 for u in range(4):
  p1=M@P/count
  b=smooth(y,160,177)*smooth(y,211,186)*smooth(P[:,2],91,78)
  P=mix(P,p1,b[:,None]*.50)
 for u in range(5):
  p1=M@P/count
  P[:,2]=mix(P[:,2],p1[:,2],.43*correction)
 for u in range(4):
  p1=M@P/count;alp=.41*smooth(x,47,53)*smooth(y,123,136)*smooth(y,151,136)
  P=mix(P,p1,alp[:,None])
 # secondary relaxation at the neck base, jaw underside and lobes
 for k in range(5):
  p1=M@P/count
  band=smooth(y,185,203)*smooth(y,238,217)
  b=np.maximum(band*smooth(x,19,31)*.51,smooth(y,168,182)*smooth(y,207,188)*smooth(P[:,2],78,54)*.47)
  P=mix(P,p1,b[:,None])
 # Round the submental tangent without modifying the projected lip.
 P[:,2]+=np.exp(-((y-(191 if m else 183))/3.5)**2)*smooth(P[:,2],71,48)*2.8
 # hm08 outer ear charts, isolated from temple. Keep the helix and rounded free lobes.
 idx=np.arange(len(P));ea=(((idx>=5405)&(idx<=5543))|((idx>=5564)&(idx<=5770))|((idx>=12004)&(idx<=12142))|((idx>=12161)&(idx<=12367))).astype(float)
 for k in range(2):ea=.63*ea+.37*(M@ea/count[:,0])
 xx=P[:,0]-cx;ax=np.abs(xx);y=P[:,1]
 lobe=smooth(y,119,136)*smooth(y,154,138)*smooth(P[:,2],83,103)*smooth(P[:,2],136,117)*smooth(ax,45,54)
 P[:,2]+=ea*(4.5 if m else 3.5)
 P[:,1]+=lobe*2.75*ea
 P[:,0]-=np.sign(xx)*lobe*3.15
 P[:,0]+=np.sign(xx)*ea*smooth(y,106,130)*1.0
 # one shallow continuous lid surface to support the original painted eyes
 lid=smooth(ax,7,16)*smooth(ax,43,36)*smooth(abs(y-(107 if m else 104)),18,7)*smooth(P[:,2],70,57)
 shapeZ=(47 if m else 43 if i==5 else 42.5)+.011*xx**2-2.8*np.exp(-((ax-24)/13)**2-((y-(107 if m else 104))/6.2)**2)
 P[:,2]=mix(P[:,2],shapeZ,lid*.94)
 # Tuck transitions and round mandible in the frontal silhouette.
 for k in range(3):
  p1=M@P/count
  aux=smooth(y,136,155)*smooth(y,191,163)*smooth(ax,21,32)*smooth(P[:,2],102,76)
  P=mix(P,p1,aux[:,None]*.30)
 N=normals(P,F)
 N=N*.59+.41*(M@N/count)
 for j in range(3):
  t=smooth(y,142,160)*smooth(y,200,183)*smooth(P[:,2],114,79)*.5
  N=mix(N,M@N/count,t[:,None])
 N/=np.maximum(1e-8,np.linalg.norm(N,axis=1)[:,None])
 keys,ind=np.unique(np.c_[F.ravel(),B.ravel()],axis=0,return_inverse=True)
 ff=ind.reshape(-1,3);v,j=keys.T
 from relief import fit
 return fit(i,P[v],ff,uv[j],N[v],ea[v])
if __name__=='__main__':
 for i in (1,2,5):
  P,F,uv,N,ea=headmesh(i)
  print(i,P.min(0),P.max(0),len(F),uv.min(0),uv.max(0))
  preview([(P,F,None,None,N)],i,[0,45,90],save/('bare%d.jpg'%i),width=420,height=514,dist=264,y=132)

