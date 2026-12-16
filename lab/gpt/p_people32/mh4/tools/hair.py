"""Individual guides, swept along the head. Reference colours are from this id alone."""
from face import *
from hair_curve import coiffure,fibrous
from scipy.interpolate import CubicSpline as cs
folder=root/'hair';folder.mkdir(exist_ok=True)
# y, x inner, z inner, z foremost, X outer, z outer, Z back
girl=[
 [0,0,95,95,.5,96,97],[2,0,77,77,19,97,119],[5,0,66,66,28,96,132],
 [10,0,54,53,39,97,145],[18,0,43,41,51,98,157],[30,0,36,33,61,98,168],
 [40,0,36,28.3,66,103,174],[42,0,38,28.1,67,105,175],[44,11,40,28.2,68,106,176],
 [48,21,41,29.0,69,109,177],[58,31,47,37,72,112,180],[70,38,53,48,75,117,182],
 [82,43,62,56,76,123,184],[93,49,77,69,77,129,185],[99,51,88,84,77,133,186],
 [106,52,96,94,77,136,187],[116,50,106,103,77,138,188],[122,48,108,107,77,139,189],
 [132,45,109,108,78,142,190],[142,40,108,107,79,143,191],[156,35,108,106,80,145,192],[175,30,112,109,84,149,195],
 [191,27,123,119,86,153,197],[212,30,150,148,87,170,202],[231,34,170,168,82,185,208],
 [249,25,181,180,76,197,213],[282,16,190,187,70,207,220],[314,8,191,188,63,208,222],[338,1,192,190,59,203,216],
 [356,.2,195,194,50,198,201]]
bob=[r[:] for r in girl[:15]]+[
 [106,52,97,94,78,134,188],[116,51,106,103,79,135,189],[122,48,110,108,80,136,189],
 [132,45,109,108,81,137,190],[144,41,109,107,82,138,190],[155,36,108,105,81,138,188],
 [168,32,105,102,78,138,184],[178,30,102,100,72,133,176],[188,32,102,99,62,126,160],[192,36,102,101,52,119,137]]
boy=[
 [3,0,87,87,1,88,89],[5,0,68,68,19,96,124],[9,0,54,52,32,99,141],[18,0,43,41,48,105,154],
 [25,0,36,33,56,108,163],[35,0,34,31,63,111,174],[44,0,33,31,65,114,180],
 [50,0,36,32,65,115,182],[52,2,43,33,65,115,183],[54,22,46,35,65,115,183],[57,35,54,43,65,115,184],
 [63,42,66,54,64,119,185],[75,46,75,65,61,119,185],[87,49,84,76,60,120,183],
 [94,50,92,84,60,126,182],[101,52,97,91,58,131,180],[109,53,100,96,56,138,177],[116,50,104,101,53,141,174],
 [126,45,128,126,49,147,169],[141,38,139,138,42,150,163],[154,32,146,145,35,152,161],[161,22,145,144,28,150,158]]
def hairgrid(i,s):
 if i!=2:return coiffure(i,s,D[i][0])
 spec=np.array([girl,boy,None,None,bob][i-1],float)
 m=i==2;cx=D[i][0]
 # An asymmetric part and different visible temple on each side.
 y=spec[:,0];yr=y[-1];rows=np.r_[np.concatenate([np.linspace(a,b,int(np.ceil((b-a)/10.5)),endpoint=False) for a,b in zip(y,y[1:])]),yr]
 y=rows;x0,z0,zmin,x1,zmax,z1=pchip(spec[:,0],spec[:,1:])(rows).T
 if i==5 and s<0:
  t=smooth(y,53,119)*smooth(y,174,133);z0-=t*21;zmin-=t*18
  x0-=t*4
 if i==5:z1+=2*smooth(y,30,90)
 if i==2 and s<0:
  zmin-=4*np.exp(-((y-43)/26)**2);x1+=2*np.exp(-((y-43)/22)**2)
 if i==1:
  # The long hair folds behind the jacket collar and flares again below.
  x0*=1-smooth(y,180,238)*.99
 n=34;u=np.linspace(0,1,n+1)[None,:];v=y[:,None]
 # The cut above the ear turns behind the helix; a compact tucked edge meets scalp.
 pull=(1-smooth(y,89,105))*(x0>0)
 cusp=(x0<.001).astype(float)
 end=1-cusp
 a=np.stack([x0*.88,x0+(x1-x0)*.13,x0+(x1-x0)*.38,x0+(x1-x0)*.82,x1,x1*.91,x1*.61,x1*.30,0*x1],1)
 b=np.stack([z0+end*6,zmin+.43*(z0-zmin),zmin+(zmax-zmin)*.08,zmin+(zmax-zmin)*.42,zmax,zmax+(z1-zmax)*.46,zmax+(z1-zmax)*.82,zmax+(z1-zmax)*.961,z1],1)
 # upper dome is a half-ellipse, arranged about the individual part
 ua=np.array([0,.058,.15,.32,.45,.62,.78,.90,1.])
 L=np.sin(ua*np.pi);V=(1-np.cos(ua*np.pi))/2
 blend=smooth(y,60 if not m else 62,42 if not m else 51)[:,None]
 a=mix(a,x1[:,None]*L,blend)
 b=mix(b,zmin[:,None]+(z1-zmin)[:,None]*V,blend)
 ear=smooth(y,90,107)*smooth(y,147,130)
 if i==5 and s<0:ear*=0
 for j in range(1,4):
  a[:,j]=mix(a[:,j],np.minimum(a[:,j],np.array([1,51,52.5,57.5])[j] if not m else [1,53,53,54][j]),ear)
  b[:,j]+=([0,1.,1,1.8][j] if m else [0,1.5,2,3][j])*ear
 if m:
  b[:,5:]+=smooth(y,85,125)[:,None]*smooth(y,162,132)[:,None]*3
  for k in [0,1,2,3,4,5,6,7]:
   a[:,k]*=1-.12*smooth(y,138,161)
   b[:,k]-=4.5*smooth(y,137,162)
 if i==1:
  r=smooth(y,162,210)
  a[:,0]*=(1-r)
  for k in range(1,5):a[:,k]=mix(a[:,k],x1*[0,.39,.74,.965,1][k],r)
 # Recess the inner lip at the hairline, relax the peak above the forehead.
 tx0=x0*.875
 a[:,0]=tx0
 # Flatten the first 2 arc divisions at the center part and form a smooth rolled hairline.
 for j in (1,2,3,4,5):
  q=np.array([0,.098,.257,.524,.72,.62])[j]
  a[:,j]=np.maximum(a[:,j],tx0+(x1-tx0)*q*(1-.48*ear))
 b[:,0]+=end*2.
 for k0 in [1,2]:
  b[:,k0]=np.maximum(b[:,k0],b[:,0]*(1-.24*k0)+zmin*.24*k0-end*8)
 # Avoid a disconnected arc where the hairline meets forehead
 if not m:
  b[:,0]=mix(b[:,0],np.interp(y,[35,42,44,48,55,65],[38,41,43,48,53,58]),smooth(y,35,42)*smooth(y,65,55))
  b[:,1]=mix(b[:,1],np.interp(y,[27,35,42,44,48,55,65,72],[36,30,28.0,28.2,29.7,36,46,52]),smooth(y,22,35)*smooth(y,72,58))
 else:
  b[:,0]=mix(b[:,0],np.interp(y,[42,52,56,63],[40,48,57,68]),smooth(y,42,52)*smooth(y,67,57))
  b[:,1]=mix(b[:,1],np.interp(y,[35,44,49,52,57,63],[33,31,32,38,49,59]),smooth(y,30,44)*smooth(y,68,58))
 X=pchip(ua,a,axis=1)(u[0]);Z=pchip(ua,b,axis=1)(u[0])
 # Relax quads along the inner fringe, leaving the silhouette, part and tucked ear intact.
 for k0 in range(3):
  mixw=.47*smooth(u,.36,.12)*smooth(v,15,38)*smooth(v,92,58)
  for arr in (X,Z):
   arr[1:-1]=mix(arr[1:-1],(arr[2:]+arr[:-2])*.5,mixw[1:-1])
 X[:,0]=np.where(y<=(50 if m else 42),0.,X[:,0]);X[:,-1]=0
 wave=2*np.pi*(u*8+.31*np.sin(v/49)+.7*smooth(v,94,195))+s*.58
 X+=.52*np.sin(wave)*np.sin(u*np.pi)*smooth(v,3,30)
 Z+=.35*np.sin(wave*1.3)*np.sin(u*np.pi)
 if not m:Z-=(4 if s>0 else 8)*np.exp(-((v-59)/14)**2)*np.exp(-((u-.107)/.090)**2)
 if i!=2:Z-=2.6*np.exp(-((v-62)/22)**2)*np.sin(np.pi*u)*smooth(u,.51,.18)
 if i==1:
  Z-=smooth(v,178,235)*smooth(v,371,330)*(11-8*smooth(Z,182,214))
 if m:
  Z+=smooth(v,80,110)*smooth(v,135,121)*smooth(u,.24,.36)*smooth(u,.74,.48)*3.8
 for l0 in range(3):
  mixw=.36*smooth(v,18,29)*smooth(v,91,66)*smooth(u,.50,.24)
  Z[1:-1]=mix(Z[1:-1],(Z[2:]+Z[:-2])*.5,mixw[1:-1])
 Y=np.broadcast_to(v,X.shape).copy()
 if m:
  Y+=5.9*np.exp(-((Z-109)/9)**2)*np.exp(-((Y-101)/19)**2)*smooth(u,.48,.22)
 Y-=np.exp(-((v-47)/12)**2)*np.exp(-((X-13)/11)**2)*.82
 if i==1:
  Y-=smooth(v,260,356)*(9+6*np.cos(11*wave/7)+2*np.cos(6*wave)+u*1.5)
 if i==5:Y-=smooth(v,161,191)*(5+2.5*np.sin(41*u)+1.5*np.sin(88*u)+s*1.2)
 if m:
  Y+=smooth(v,159,103)*smooth(v,62,23)*((1.1*np.sin(57*u)+1.6*np.cos(36*u))*np.sin(np.pi*u))
  Y-=smooth(v,145,161)*(3+1.17*np.cos(22*u)+5*u)
  Y-=smooth(v,84,38)*(1.6*np.cos(13*u+v*.17))*np.sin(u*np.pi)
  X+=np.exp(-((Y-45)/29)**2)*np.sin(u*np.pi)*(2.2+.93*np.cos(11*u))
  Z-=np.exp(-((Y-30)/18)**2)*np.exp(-((u-.14)/.14)**2)*3.
 if not m and not (s<0 and i==5):
  Z+=7.5*smooth(u,.215,.427)*smooth(u,.71,.467)*smooth(Y,75,100)*smooth(Y,160,123)
  cover=smooth(Y,95,110)*smooth(Y,145,128)*smooth(Z,90,106)*smooth(Z,138,126)
  # Hold the swept hair behind the ear, instead of running through the helix.
  X=mix(X, np.minimum(X,48), cover)
 # part at the crown set by the marked line, flatten at the rear midline
 shift=(12 if not m else 13)*(1-smooth(v,7,45))*(1-smooth(u,.05,.80))
 X=cx+X*s+shift
 Y+=1.8*np.exp(-((X-cx-12)/4)**2)*smooth(Y,30,3)*smooth(u,.68,.32)
 P=np.stack([X,Y,Z],-1)
 return P
def haircolor(i,P,s,kind='main'):
 x,y,z=P.T;cx,cz,H,Hs,_=D[i];m=i==2
 sx=side_y(i,y)
 k=f'{i:02}';f=im(root/'ref'/f'{k}_front.png')[:420];sf=im(root/'ref'/f'{k}_side.png')[:420]
 # Keep hair colour inside the dark silhouette, without bleeds from face or background.
 def wall(a,mode):
  mk=ref(i,mode,'hair')[:len(a)]
  base=mk&(a.max(2)<(135 if m else 141))
  base=nd.binary_erosion(base,iterations=1)
  return dilate(a,base),base
 F,fm=wall(f,'front');S,sm=wall(sf,'side')
 fx=x.copy()
 front=sample(F,fx,y)
 side=sample(S,z,sx)
 wa=smooth(abs(x-cx),17,57)*smooth(z,43,87)
 wa=np.maximum(wa,smooth(z,90,142))
 # No colour close to the face edge may leak onto the opposite side.
 wa*=np.clip(.40+.6*sample(np.repeat(nd.distance_transform_edt(sm)[:,:,None],3,2),z,sx)[:,0]*.44,.4,1)
 wa=np.maximum(wa,smooth(z,111,134))
 blend=mix(front,side,wa[:,None])
 # At the hairline, sample continuously along the arc, a few pixels inside the pigment.
 L=sample(F,cx+(x-cx)*1.052,np.maximum(0,y-5))
 hairline=smooth(y,10,31)*smooth(y,114,70)*smooth(z,91,64)*smooth(abs(x-cx),62,42)
 blend=mix(blend,L,hairline[:,None]*.78)
 q=abs(x-cx)
 # Back painted from the same person's side hair, with curved strands.
 Y=np.minimum(sx,(132 if m else 153 if i==5 else 319))
 zx=pp(Y,[(0,96),(22,105),(60,125),(100,147),(130,148),(153,143),(175,163),(262,197),(320,207)])
 w=(23 if m else 19)*np.sin((x-cx)*.027+.003*y+.3*np.cos(.045*y))+.027*q
 other=sample(S,zx+w,Y)
 streak=1+.052*np.sin((x-cx)*1.48+.029*y+1.6*np.sin(.052*y))+.048*np.sin(.52*(x-cx)+.03*y)+.04*np.cos(.17*x-.024*y)
 rgb=other*streak[:,None]*.87
 wt=np.maximum(smooth(z,142,176)*smooth(q,62,32),smooth(z,154,188))
 if i==1:wt*=smooth(y,360,170)+.03
 if i==2:wt*=smooth(y,167,128)+.10
 out=mix(blend,rgb,np.minimum(1,wt[:,None]))
 if i==1:
  far=smooth(y,180,271)*smooth(q,86,47)
  out=mix(out,sample(S,zx+w*.43,Y)*streak[:,None],far[:,None])
 if not m:
  frontwing=smooth(z,175,114)*smooth(y,100,141)*smooth(q,18,39)
  tail=sample(F,cx+np.sign(x-cx)*np.clip(53+.33*(q-39),53,76),np.clip(y,102,175 if i==5 else 185))
  out=mix(out,tail,frontwing[:,None]*.88)
 # Keep the posterior hair flow predominantly vertical. No borrowed artwork.
 tone=sf[(sf.max(2)<82)&(sf.min(2)>10)]
 median=np.median(tone,axis=0)
 if not m:
  rear=smooth(z,132 if i==5 else 143,184)*smooth(y,42,112)
  u=x-cx+2.7*np.sin(.037*y+x*.011)+np.sin(y*.068)
  bands=.90+.10*np.cos(u*.25)+.061*np.cos(u*.56+.34)+.056*np.cos(u*1.66+.39)+.042*np.cos(u*2.6)
  bands+=.22*np.exp(-np.square((y-63+.15*(x-cx))/32))
  out=mix(out,median*bands[:,None],rear[:,None]*.88)
 return fibrous(i,P,cx,np.clip(out,8,136))
def buildhair(i):
 grids=[];V=[];F=[];U=[];N=[];W,H=1120,962
 for j,s in enumerate([-1,1]):
  P=hairgrid(i,s);r,c=P.shape[:2]
  UV=np.zeros((r,c,2));UV[:,:,0]=np.linspace(9+j*495,483+j*495,c)
  UV[:,:,1]=np.linspace(7,950,r)[:,None]
  k=np.arange((r-1)*c).reshape(r-1,c)[:,:-1].ravel();q=np.stack([k,k+1,k+c+1,k+c],1)
  f=tri(q) if s<0 else tri(q)[:,::-1]
  # indices tested against outside of back
  n=normals(P.reshape(-1,3),f).reshape(P.shape)
  if np.mean(n[:,c//2,0]*s)<0:f=f[:,::-1];n*=-1
  n[:,0,:]*=1.;grids.append([P,UV,n,f])
 aa,bb=grids
 for k in [0,c-1]:
  cap=(aa[0][:,0,1]<=(51 if i==2 else 44.4)) if k==0 else np.ones(r,dtype=bool)
  both=(aa[0][cap,k,:]+bb[0][cap,k,:])*.5
  aa[0][cap,k,:]=both;bb[0][cap,k,:]=both
 for P,UV,n,f in grids:
  # Close the last subpixel of the crown without a visible pole.
  P[0,:,:]=.5*(aa[0][0,:,:]+bb[0][0,:,:])
 bb[0][0,:,:]=aa[0][0,:,:]
 for P,UV,n,f in grids:
  n[:]=normals(P.reshape(-1,3),f).reshape(P.shape)
  n[0,:,:]=[0,-1,0]
  for _ in range(2):
   n[1:-1,1:-1]=.6*n[1:-1,1:-1]+.1*(n[2:,1:-1]+n[:-2,1:-1]+n[1:-1,2:]+n[1:-1,:-2])
  n[:]/=np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),1.e-8)
 for j,k in enumerate([0,c-1]):
  aa,bb=grids;sel=abs(aa[0][:,k,0]-bb[0][:,k,0])<.1
  n=(aa[2][sel,k,:]+bb[2][sel,k,:])/2;n/=np.maximum(np.linalg.norm(n,axis=1)[:,None],1e-7)
  aa[2][sel,k,:]=n;bb[2][sel,k,:]=n
 for P,UV,n,f in grids:
  F.append(f+sum(map(len,V)));V.append(P.reshape(-1,3));U.append(UV.reshape(-1,2));N.append(n.reshape(-1,3))
 V=np.vstack(V);U=np.vstack(U);F=np.vstack(F);N=np.vstack(N)
 yy,xx,k,b=raster(U,F,W,H)
 pts=np.einsum('ijk,ij->ik',V[F[k]],b)
 tex=np.zeros((H,W,3),np.uint8);mask=np.zeros((H,W),bool);mask[yy,xx]=True
 tex[yy,xx]=haircolor(i,pts,None)
 tex=dilate(tex,mask)
 # At each scalp edge, curl the mesh inward to meet the head, then
 # close the lower lock from the nape to the trimmed edge. Newly buried
 # faces sample the same hair colours on a dedicated underlayer strip.
 more=[];triangles=[];inside=[];ns=[]
 for s,(P,UV,n,f) in zip([-1,1],grids):
  # Start in the dark root. All inner faces stay behind the visible hairline.
  edge=P[P[:,0,1]>(50 if i==2 else 42),0]
  dx=edge[:,0]-D[i][0]
  y=edge[:,1]
  z=edge[:,2]
  depth=pp(y,[(36,76),(80,101),(126,126),(160,130),(195,137),(235,168),(293,180),(356,198)])
  if i==2:depth+=smooth(y,89,154)*15
  inset=np.linspace(0.,1.,7)[None,:]
  X=D[i][0]+dx[:,None]*(1-inset)
  Y=y[:,None]+np.sin(np.pi*inset)*smooth(y,109,166)[:,None]*.8
  Z=mix(z[:,None],depth[:,None],inset)
  K=np.stack([X,Y,Z],-1)
  row,col=K.shape[:2]
  indices=np.arange(row*col).reshape(row,col)[:-1,:-1].ravel()
  fi=tri(np.stack([indices,indices+1,indices+1+col,indices+col],1))
  if s<0:fi=fi[:,::-1]
  C=K.reshape(-1,3)
  # Rotate the underside back to the centre of the terminal ring.
  line=np.vstack([P[-1],K[-1,::-1]])
  mid=(line[:,:3].mean(axis=0)*.73+line[len(line)//2]*.27)
  mid[1]-=4
  lid=np.vstack([line,mid])
  li=np.arange(len(line)-1)
  cap=np.c_[li,li+1,np.full_like(li,len(line))]
  cap=np.vstack([cap,[len(line)-1,0,len(line)]])
  if s>0:cap=cap[:,::-1]
  cap=cap[np.linalg.norm(lid[cap[:,0]]-lid[cap[:,1]],axis=1)>.001]
  fi=np.vstack([fi,cap+len(C)])
  C=np.vstack([C,lid])
  ni=normals(C,fi)
  ni[np.linalg.norm(ni,axis=-1)<.01]=[0.,1.,0.]
  tex[8:950,985:996]=np.percentile(tex[36:838,75:453].reshape(-1,3),23,axis=0)
  uv=np.tile([990,203],(len(C),1))
  triangles.append(fi+len(V)+sum(map(len,more)))
  more.append(C);ns.append(ni);inside.append(uv)
 V=np.vstack([V,*more]);F=np.vstack([F,*triangles]);U=np.vstack([U,*inside]);N=np.vstack([N,*ns])
 V,F,U,N,tex=locks(i,V,F,U,N,tex)
 Image.fromarray(tex).save(folder/f'{i:02}.png')
 np.savez(folder/f'{i:02}.npz',P=V,F=F,UV=(U+.5)/[W,H],N=N,G=np.zeros(len(V)))
from hair_locks import locks
def inspect(i):
 parts=[loadpart(x,f'{i:02}') for x in ['fitted','details','jacket','hair'] if (root/x/f'{i:02}.npz').exists()]
 preview(parts,i,[0,45,90],folder/f'preview{i}.png',width=410,height=572,dist=290,y=137)
if __name__=='__main__':
 for i in list(map(int,sys.argv[1:]))or [1,2,5]:
  buildhair(i);inspect(i);print(i,flush=True)

