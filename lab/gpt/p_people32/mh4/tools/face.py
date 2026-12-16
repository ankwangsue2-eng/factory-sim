from fitbody import *
def ref(i,kind,p):
 return np.array(Image.open(root/'ref'/f'{i:02}_{kind}_{p}.png'))>128
def fill_skin(id,kind):
 q=im(root/'ref'/f'{id:02}_{kind}.png')[:305]
 return q,ref(id,kind,'skin')[:305]
def facepaint(i,P,F,uv,N,ea):
 W=624;H=976;ix=uv.copy()
 yy,xx,k,b=raster(ix,F,W,H)
 def sample_at(attr):return np.einsum('ijk,ij->ik',attr[F[k]],b)
 Q=sample_at(P);n=sample_at(N)
 x,y,z=Q.T
 nx,ny,nz=n.T
 cx=D[i][0];ax=np.abs(x-cx);m=i==2;off={1:0,2:8,5:2}[i]
 y0=y-(4 if m else 0);sy=side_y(i,y)
 f,fm=fill_skin(i,'front');s,sm=fill_skin(i,'side')
 fy,fx=np.indices(fm.shape);ey,ex=np.indices(sm.shape)
 # Keep ear tones and hair out of jaw skin and map ear detail only to the helix.
 fmask=fm&(np.abs(fx-cx)<(54 if m else 53))&(fy<185+8*m)
 facebound=np.interp(abs(fx-cx),[0,10,20,30,39,45,53],[185,183,177,169,159,148,116])+m*7
 fmask&=(fy<facebound)&((fy>77)|(f[:,:,0]>178))
 fmask&=~((abs(fx-cx)>(36 if m else 39))&(fy<84)&(f[:,:,0]<198))
 fmask=nd.binary_erosion(fmask,iterations=1)
 facepic=dilate(f,fmask)
 facepic=nd.gaussian_filter(facepic,(.42,.42,0))
 si=sm&(ex<93+off)&(ex>59+off)&(ey<157)&(s[:,:,0]>192)&(s[:,:,1]>124)
 flat=nd.gaussian_filter(dilate(s,si),(1.85,1.85,0))
 # Reserve own cheek tone beyond the tail of the brow and corners of the eye.
 lip=pp(y0,[(0,39),(75,45),(106,46),(116,45),(140,41),(160,35),(176,20),(185,8)])
 tx=(x-cx);tx=np.sign(tx)*(np.minimum(np.abs(tx),lip)+np.maximum(0,np.abs(tx)-lip)*.61)
 tx*=1-.087*np.exp(-((y0-153)/10)**2)*smooth(ax,5,21)*smooth(ax,39,28)
 front=sample(facepic,cx+tx,y)
 cheek_ref=sample(flat,np.clip(z,68+off,87+off),np.clip(sy,78,147))
 side0=sample(flat,np.clip(z,65+off,88+off),np.clip(sy,87,149))
 side=mix(side0,cheek_ref,smooth(z,68+off,55+off)[:,None])
 # angular transfer across lateral brow, no ghost profile eye
 wt=smooth(z,52+off,78+off)*smooth(ax,30,50)
 wt=np.maximum(wt,.92*smooth(z,41+off,61+off)*smooth(y0,108,120)*smooth(y0,171,148)*smooth(ax,25,43))
 wt=np.maximum(wt,smooth(y0,145,169)*smooth(z,47,78)*smooth(ax,20,37)*.94)
 wt=np.maximum(wt,smooth(z,57,89)*smooth(ax,33,50)*smooth(y0,55,81))
 skin=mix(front,side,wt[:,None])
 skin=mix(skin,cheek_ref,smooth(z,86,115)[:,None])
 silhouette=(y0>158)&(z>80)
 # Different neck palette per person and a single jaw under-shadow.
 neckmask=fm&(fy>=188+8*m)&(fy<241)&(abs(fx-cx)<27+m*9)
 neckmap=dilate(f,nd.binary_erosion(neckmask,iterations=1))
 npic=sample(neckmap,cx+(x-cx)*.72,np.clip(y,190+8*m,237))
 necksm=sm&(ey>170+m*8)&(ey<206+m*6)&(ex>81+m*4)&(ex<103+m*10)&(s[:,:,0]>158)
 sc=sample(nd.gaussian_filter(dilate(s,nd.binary_erosion(necksm,iterations=1)),(2.7,2.7,0)),np.clip(z,87+4*m,109+8*m),np.clip(sy,175+m*10,197+m*9))
 npic=mix(npic,sc,(.88*smooth(z,71+off,104+off))[:,None])
 # follow the existing mandible in space from chin through the angle, not a flat cut.
 edge=pp(z-off,[(17,192),(48,187),(65,184),(75,180.5),(86,175),(96,165),(109,149),(124,144)])+m*7
 k_neck=smooth(y,edge-7,edge+5.4)
 inner=smooth(z-off,49,68)*smooth(ny,.14,.85)*smooth(y0,128,166)
 k_neck=np.maximum(k_neck,inner)
 skin=mix(skin,npic,k_neck[:,None])
 skin*=1-.10*(np.exp(-((y-edge+.4)/2.4)**2)*smooth(z,119,96)*smooth(z,45,64))[:,None]
 # texture only for the actual outer pinna. Deep cavities are shaded by shape.
 earzone=(ex>=101+off)&(ex<=129+off)&(ey>=89)&(ey<=(138 if m else 132))&sm&(s[:,:,0]>128)
 ep=dilate(s,earzone)
 fwd=(114+off)+(z-(115+off))*.94
 e=sample(ep,np.clip(fwd,102+off,126+off),np.clip(sy,91,135 if m else 130))
 col=mix(e,cheek_ref,.086)
 est=smooth(ax,47,52)*smooth(z,95+off,104+off)*smooth(z,139+off,127+off)*smooth(y,94,102)*smooth(y,148 if m else 142,135 if m else 133)
 ea_w=sample_at(ea[:,None])[:,0]
 est*=smooth(ea_w,.18,.76)
 skin=mix(skin,col,est[:,None])
 # Keep outer jaw emphasis just above cast shadow.
 lowline=pp(z-off,[(20,187),(48,185),(64,182),(80,178),(91,171),(100,161),(114,141)])
 ridge=np.exp(-((y-lowline-7*m)/1.75)**2)*smooth(z,40+off,54+off)*smooth(z,108+off,95+off)
 skin*=1-.133*ridge[:,None]
 skin*=1-.051*(smooth(y,117,140)*smooth(y,176,159)*smooth(z,97,74)*smooth(z,40,54))[:,None]
 # Amber falloff at helix root, taken from the same ear's shadow colour.
 skin*=1-(.014*np.exp(-((ea_w-.50)/.26)**2)*smooth(y,92,109)*smooth(y,149,137))[:,None]
 skin+=smooth(z,45+off,72+off)[:,None]*smooth(y,82,110)[:,None]*smooth(y,167,145)[:,None]*[4,6,6]
 from relief import depaint
 skin=depaint(i,x,y,z,n,skin)
 # Skin only. Moving highlights added in viewer.
 tex=np.zeros((H,W,3),np.uint8);mask=np.zeros((H,W),bool);mask[yy,xx]=True
 tex[yy,xx]=np.rint(skin.clip(0,255)).astype('uint8')
 tex=dilate(tex,mask)
 return tex,(uv+.5)/[W,H]
def build(i):
 P,F,uv,N,ea=headmesh(i)
 tex,uv=facepaint(i,P,F,uv,N,ea)
 Image.fromarray(tex).save(save/f'{i:02}.png')
 np.savez(save/f'{i:02}.npz',P=P,F=F,UV=uv,N=N,G=np.zeros(len(P)))
 from relief import facets
 a,b,t,col,n=facets(i,(P,F,uv,tex,N));j=root/'details';j.mkdir(exist_ok=True)
 Image.fromarray(col).save(j/f'{i:02}.png')
 np.savez(j/f'{i:02}.npz',P=a,F=b,UV=t,N=n,G=np.zeros(len(a)))
 parts=[(P,F,uv,tex,N),(a,b,t,col,n)]
 if (root/'jacket'/f'{i:02}.npz').exists():parts+=[loadpart('jacket',f'{i:02}'),loadpart('hair',f'{i:02}')]
 preview(parts,i,[0,45,90],save/f'face{i}.png',width=420,height=495,dist=233,y=111)
if __name__=='__main__':
 for i in list(map(int,sys.argv[1:])) or [1,2,5]:build(i)

