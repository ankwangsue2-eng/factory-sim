"""One texture per subject. Source coordinates in the registered front and profile images."""
from shape import *
from PIL import Image
import io
res=(2048,1280)
chart=dict(Torso=(8,8,1007,1263),Arm_L=(1032,8,493,564),Arm_R=(1544,8,493,564),Leg_L=(1032,595,493,676),Leg_R=(1544,595,493,676))
def sample(img,x,y):
 ix=np.clip(np.rint(x).astype(np.int32),0,img.shape[1]-1);iy=np.clip(np.rint(y).astype(np.int32),0,img.shape[0]-1)
 return img[iy,ix].astype(np.float32)
def limits(d,name):
 if name=='Torso':return 0,d['split']
 if name.startswith('Arm'):return d['armStart'],d['armEnd']
 return d['split'],1.
def texture(d):
 atlas=np.zeros((res[1],res[0],3),'u1')+72
 F=extended(d['F'],d['FM']);S=extended(d['S'],d['SM'])
 H,W=d['H'],d['W'];h,w=d['H2'],d['W2']
 # Replace sparse JPEG shading beyond the actual jaw by one-sided continuation.
 sx0,sx1,_=profile(d['SM'])
 for name,(ox,oy,ww,hh) in chart.items():
  ta,tb=limits(d,name)
  step=(tb-ta)/(hh-1);th=np.linspace(-np.pi,np.pi,ww,dtype='f4')[None,:]
  chunks=[]
  for start in range(0,hh,192):
   t=(ta+np.arange(start,min(start+192,hh),dtype='f4')[:,None]*step)
   x,z,u,v=surface(d,name,t,th)
   xf=d['cx']+x*H;zs=d['cz']-z*h
   if name.startswith('Arm'):
    # Source profile includes sleeve and shirt flank. Use only the actual narrowing sleeve.
    xs=zs
   elif name.startswith('Leg'):
    xs=zs
   else:xs=zs
   f=sample(F,xf,(H-1)*t)
   s=sample(S,xs,(h-1)*t)
   sidew=smooth(abs(u),.665,.965)
   if name=='Torso':
    # A forward eye is never duplicated onto the profile. The temple blends into same-person hair.
    sideface=smooth(abs(u),.686,.974)
    sidew=mix(sideface,sidew,smooth(t,.151,.18))
    # Preserve the complete jacket pattern without projecting a second arm onto it.
    sidew*=1-.95*smooth(t,.17,.235)*(1-smooth(t,.568,.62))*smooth(v,.095,.68)
   if name.startswith('Arm'):
    # Exposed arm is sampled from its side, inner arm shaded with the same cuff.
    sgn=1 if name.endswith('L') else -1
    sidew*=.04+.96*smooth(u*sgn,-.30,.72)
   if name.startswith('Leg'):
    # Both legs share this person's sole direction, shoes shaded in their own atlas sectors.
    sidew=mix(sidew*.72,sidew,smooth(t,.89,.95))
   front=f*(1-sidew[...,None])+s*sidew[...,None]
   # Back fabric colour comes from rear edge of that person's profile.
   rr=np.interp(t,d['t'],d['torso'][3])*h
   sx1t=np.interp(t,np.linspace(0,1,h),sx1)
   depth=.29+.095*np.cos(u*5.4)
   xx=sx1t-depth*rr
   if name.startswith('Arm'):
    xx=zs*.82+np.interp(t,d['t'],d['arms'][1 if name.endswith('L') else -1][2])*(-.18*h)+.18*d['cz']
   if name.startswith('Leg'):xx=sx1t-np.maximum(1.,depth*rr*.84)
   rear=sample(S,xx,(h-1)*t)
   rs=smooth(-v,.145,.74)
   back=s*(1-rs[...,None])+rear*rs[...,None]
   if name=='Torso':
    # avoid a duplicate arm along the hidden back edge below the sleeve
    use=1-smooth(t,.17,.27)*(1-smooth(t,.534,.61))
    back=mix(back,rear,smooth(-v,.11,.52)[...,None]*(1-use[...,None]))
   cols=mix(front,back,smooth(-v,-.1,.15)[...,None])
   # Separating source classes prevents lateral occluders being baked onto
   # the centre thigh, under cuffs and onto the concealed rear of the coat.
   if name=='Torso':
    tarm=smooth(t,.179,.237)*(1-smooth(t,.623,.677))
    tx=np.abs(u*np.interp(t,d['t'],d['torso'][1]))
    hair=(smooth(t,.034,.060)*(1-smooth(t,.15,.169)))
    # Source cheek is mapped to the face near the ear instead of the loose hair.
    txface=mix(.032,.020,smooth(t,.109,.158))
    cutoff=smooth(tx,txface,txface+.012)
    overlap_x=np.interp(t,np.linspace(0,1,h),sx0)
    overlap_r=np.interp(t,np.linspace(0,1,h),sx1)
    st=np.clip((zs-overlap_x)/(overlap_r-overlap_x+1.),0,1)
    skinx=xs+(.010*h)*(1-smooth(st,.135,.50))
    cheek=sample(S,skinx,(h-1)*t)
    mask=cutoff*hair*smooth(v,-.15,.14)*(1-smooth(v,.07,.44))
    cols=mix(cols,cheek,mask[...,None])
    # Keep the uninterrupted drawing across the neck with no facial features
    # reprojected on the underside of the jaw.
    neckline=smooth(t,.126,.165)*(1-smooth(t,.19,.241))
    cols=mix(cols,f,(smooth(v,.55,.90)*neckline)[...,None])
    # Foreground hair and under-jaw remain directly from front over the inner cheek.
    slot=t-d['chin']
    facemask=smooth(t,.022,.060)*(1-smooth(slot,.020,.042))
    earzone=smooth(t,.055,.079)*(1-smooth(slot,-.051,-.018))
    # Front and profile meet at the temples, no lending of incompatible skin/hair hues.
    useSide=1-smooth(v,.29+.28*earzone,.68+.12*earzone)
    same=np.abs(f.mean(2)-cheek.mean(2))<90.
    frontHair=(f.mean(2)<112)&(cheek.mean(2)>135)&(v>.15)
    if d['female']:useSide=1.-smooth(v,.43,.79)
    facemix=mix(f,cheek,useSide[...,None])
    cols=mix(cols,facemix,(facemask*smooth(v,-.436,-.012))[...,None])
    # The arm occludes the flank in profile: recover a narrow band of cloth
    # from the front. No other person's skin or clothing contributes.
    inner=np.interp(t,d['t'],d['torso'][1]);mid=np.interp(t,d['t'],d['torso'][0])
    width=.756+.057*abs(v)-.126*smooth(t,.427,.482)*(1-smooth(t,.595,.612))
    sidef=sample(F,d['cx']+(mid+inner*np.sign(u)*width)*H,(H-1)*t)
    edge=sample(S,overlap_r-(.027+.086*abs(u))*(overlap_r-overlap_x),(h-1)*t)
    # Rear cloth drawn from a narrow uniform region near the rear silhouette.
    # Retain soft weave variation without duplicating vertical outlines.
    rwidth=(overlap_r-overlap_x)
    rawrear=sample(S,overlap_r-(.06+.061*(.5+.5*u))*rwidth,(h-1)*t)
    field=nd.gaussian_filter(np.median(rawrear,axis=1)[:,None,:],(8.,0.,0))
    weave=nd.gaussian_filter(rawrear,(6.5,8.,0))
    rearcloth=mix(field,weave,.24)*(.972+.029*(u*u))[...,None]
    # Reconstruct hidden hip/pant region without the hand.
    hip=mix(sidef,rearcloth,smooth(-v,.12,.7)[...,None])
    edgeOcclusion=smooth(t,.306,.406)*(1-smooth(t,.577,.615))
    occluded=smooth(abs(u),.845-.218*edgeOcclusion,.989-.214*edgeOcclusion)
    fclean=mix(f,sidef,occluded[...,None])
    body=mix(fclean,hip,(1-smooth(v,-.10,.39))[...,None])
    body=mix(body,f,(smooth(v,.05,.61)*(1-smooth(t,.244,.252)))[...,None])
    cols=mix(cols,body,tarm[...,None])
    # At the neck and upper chest use one surface sample across the seam.
    hairshade=nd.gaussian_filter(S,(2.6,2.6,0))
    xx=overlap_r-(.08+.115*(.5+.5*u))*rwidth
    rearhair=sample(hairshade,xx,(h-1)*t)
    cols=mix(cols,rearhair,(smooth(-v,.36,.69)*(1-smooth(t,.15,.23)))[...,None])
    # Retain the garment back and avoid a horizontal underarm transition.
    cols=mix(cols,rearcloth,(smooth(-v,.27,.70)*smooth(t,.174,.219)*(1-smooth(t,.24,.274)))[...,None])
   elif name.startswith('Arm'):
    sgn=1 if name.endswith('L') else -1;a0,ar=d['arms'][sgn][:2]
    ce=np.interp(t,d['t'],a0);rr=np.interp(t,d['t'],ar)
    donor=sample(F,d['cx']+H*(ce+rr*(.57*u+.13*sgn)),t*(H-1))
    clean=mix(f,donor,smooth(np.abs(u),.84,1.)[...,None])
    rearcloth=mix(donor,nd.gaussian_filter(donor,(1.9,3.3,0)),.28)
    palm=np.percentile(donor,63,1)[:,None,:]
    rearcloth=mix(rearcloth,palm,(.82*smooth(t,.497,.531))[...,None])
    brush=mix(clean,rearcloth,smooth(-v,-.16,.30)[...,None])
    # The outside is allowed to refer to the side sleeve. Its hidden back
    # and hand retain the hue of this source cuff rather than the trousers.
    sleeve=smooth(u*sgn,.46,.916)*(1-smooth(t,.471,.52))
    sleeve*=smooth(v,-.84,-.45)
    cols=mix(brush,s,sleeve[...,None])
    cols=mix(cols,palm,(.69*smooth(t,.496,.534)*(1-smooth(v,.1,.73)))[...,None])
   else:
    sgn=1 if name.endswith('L') else -1;a0,ar=d['legs'][sgn][:2]
    ce=np.interp(t,d['t'],a0);rr=np.interp(t,d['t'],ar)
    donor=sample(F,d['cx']+H*(ce+rr*(.55*u+.036*sgn)),t*(H-1))
    legcloth=mix(donor,nd.gaussian_filter(donor,(2.4,3.4,0)),.35)
    restricted=mix(f,donor,smooth(abs(u),.69,.97)[...,None])
    zone=mix(restricted,legcloth,smooth(-v,-.31,.36)[...,None])
    sideLimb=nd.gaussian_filter(s,(1.,1.9,0))
    leg=mix(f,sideLimb,(smooth(abs(u),.54,.94)*.97)[...,None])
    regular=mix(leg,legcloth,smooth(-v,-.045,.58)[...,None])
    regular=mix(regular,cols,smooth(t,.9,.952)[...,None])
    cols=mix(zone,regular,smooth(t,.59,.62)[...,None])
   chunks.append(np.clip(cols,0,255).astype('u1'))
  data=np.concatenate(chunks,axis=0)
  atlas[oy-6:oy+hh+6,ox-6:ox+ww+6]=np.pad(data,((6,6),(6,6),(0,0)),mode='edge')
 target=io.BytesIO();Image.fromarray(atlas).save(target,'JPEG',quality=92,subsampling=0,optimize=True)
 return target.getvalue()

