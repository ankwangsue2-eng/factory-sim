/* Korean urban house kit. Coordinates in the frame of the court, +t faces the lane. */
const lime=[0xD8CDB6,0xE2D8C4,0x9A5844,0xC9D3D4,0xCFC3A8,0xECE4D3],doorPaint=[0x3d6a52,0x3c5b7e,0x6a3b2e,0x6e9db0],oak=0x6e4a33;
const reserveTypes={SY:null,B3:null,MK:null,FR:null};
const lotByID=Object.fromEntries(plan.b.map(x=>[x.id,x]));
const yardFrame=h=>frame([h.r[0],h.r[1],0],h.r[2]),gateFrame=h=>frame([h.gate[0],h.gate[1],0],h.gate[2]);
const sceneRoles={1:'mass',2:'houses',3:'near',4:'walls',5:'things',6:'nearThings',7:'detailGround',35:'cinema',40:'park',41:'people'};
const foreground=k=>k==='S1'||k==='S2';
function clipped(f,x,y,z,w,d,H,c,r=.045,m=1){
 let b=w*.5,t=d*.5;r=min(r,b*.74,t*.74)
 let p=[[-b+r,t],[b-r,t],[b,t-r],[b,-t+r],[b-r,-t],[-b+r,-t],[-b,-t+r],[-b,t-r]].map(([a,b])=>f(x+a,y+b,z-H*.5))
 let top=p.map(q=>at(q,q[2]+H));
 g.emit(top,c,m);
 for(let j=0;j<8;j++)g.emit([p[j],p[(j+1)%8],top[(j+1)%8],top[j]],c,m,[[0,0],[dist(p[j],p[(j+1)%8]),0],[dist(p[j],p[(j+1)%8]),H],[0,H]],[.75,.75,1,1])
}
function flatCap(f,u,v,z,w,d,h,c,focus,m=1){
 if(focus)clipped(f,u,v,z,w,d,h,c,.045,m)
 else f.box(u,v,z,w,d,h,c,m)
}
function repairAge(h){return (h.number*23+h.win*7+h.fence*11)%7}
function bayDesign(h,side,l,j){
 let k=(h.number*37+h.set*7+side*13+l*2+j*5)%8
 return [1.716,1.944,1.455,1.27,1.903,1.505,1.519,1.783][k]
}
function ridge(f,w,d,H,e,form,pitch,capH,colour,hero,link=false){
 if(activeLot)colour=lum(colour,[.91,1.095,.982,1.044,.929,.953,1.126][repairAge(activeLot)])
 // Four planar faces. On a paljak the end gables stop above the half-hip.
 let a=w*.5+e,b=d*.5+e,flip=a<b;
 if(flip){[a,b]=[b,a];f=frame(f(),f.a+PI/2)}
 let slope=Math.tan(pitch*rad),rise=b*slope,hip=form==='hip',gable=form==='gable'
 let cut=gable?0:min(b*(hip?.89:.54),a*.745),z=H+.13,half=a-cut
 let A=f(-a,b,z),B=f(a,b,z),D=f(a,-b,z),E=f(-a,-b,z),L=f(-half,0,z+rise),R=f(half,0,z+rise)
 let k=lum(colour,.77),C=lum(colour,1.057),C2=lum(colour,1.155)
 function tile(ps,inv=false){
  let p=ps[0],ang=angle(p,ps[1]),u=cos(ang),v=sin(ang)
  let uv=ps.map(([x,y,h])=>[(x-p[0])*u+(y-p[1])*v,hypot((x-p[0])*v-(y-p[1])*u,h-p[2])])
  g.emit(ps,C,2,uv,ps.map(p=>.846+.211*(p[2]-z)/rise),null,ps.length===6?[[0,1,2],[0,2,5],[2,3,4],[2,4,5]]:null)
 }
 function band(a,b,r){
  if(!hero&&grade===0)return
  pipe(a,b,r,lum(colour,.89),hero?8:4,r,false)
  if(hero)pipe(at(a,a[2]+r*.75),at(b,b[2]+r*.75),r*.329,lum(colour,1.29),5,r*.415,false)
 }
 if(hip||gable){tile([A,B,R,L]);tile([D,E,L,R])}
 else {
  let t=b*.377,level=z+(b-t)*slope
  let j=f(-half,t,level),l=f(half,t,level),m=f(half,-t,level),n=f(-half,-t,level)
  tile([A,B,l,R,L,j]);tile([D,E,n,L,R,m])
  tile([B,D,m,l]);tile([E,A,j,n])
  for(let [v,w,q] of [[l,m,R],[n,j,L]]){
   g.emit([v,w,q],0xd2bf9b,1,[[0,0],[2*t,0],[t,z+rise-level]]);
   band(v,q,.092);band(w,q,.092)
   if(hero){
    pipe(v,w,.079,oak,6)
    pipe(q,mid(v,w),.045,oak,5)
    for(let r of [.225,.775])pipe(mid(v,w,r),mid(v,w,r<.5?0:1).map((val,i)=>mix(val,q[i],.456)),.032,oak,5)
   }
  }
  for(let [u,v]of [[A,j],[B,l],[D,m],[E,n]])band(u,v,.097)
 }
 if(hip)for(let [p,q,r]of [[B,D,R],[E,A,L]]){tile([p,q,r]);band(p,r,.089);band(q,r,.089)}
 if(gable)for(let [p,q,r]of [[B,D,R],[E,A,L]]){
  g.emit([p,q,r],0xd2c6a5,1,[[0,0],[b*2,0],[b,rise]])
  band(p,r,.092);band(q,r,.092)
  if(hero){pipe(p,q,.081,oak);pipe(mid(p,q),r,.062,oak)}
 }
 if(!grade){
  bar(at(L,z+rise+.109),at(R,z+rise+.109),.227,.226,lum(colour,1.34))
  for(let [p,q]of [[A,B],[B,D],[D,E],[E,A]])wall(p,q,z-.162,z,k,0)
  return
 }
 let len=2*half;
 f.box(0,0,z+rise+capH*.335,len+.134,.264,capH*.828,k);
 f.box(0,0,z+rise+capH*.631,len+.172,.271,.048,0xe8e2d6)
 pipe(f(-half-.129,0,z+rise+capH*.822),f(half+.129,0,z+rise+capH*.822),min(.116,capH*.31),C2,hero?8:4)
 if(hero)for(let side of [-1,1]){
  pipe(f(half*side,0,z+rise+capH*.82),f((half+.116)*side,0,z+rise+capH*1.07),.092,k,7,.072)
 }
 let bottom=z-.151
 patch(f,0,0,bottom,2*a,2*b,0x735036)
 for(let [p,q]of [[A,B],[B,D],[D,E],[E,A]]){
  let side=between(p,q,z),length=dist(p,q)
  side.panel(0,0,-.074,length,.16,k);
  if(!hero)continue
  clipped(side,0,-.069,-.153,length,.219,.075,0x624328,.029,24)
  side.box(0,-.036,-.104,length,.094,.042,0xd6cab4)
  let n=round(length/.203)
  for(let i=0;i<n;i++){
   let u=length*((i+.5)/n-.5)
   pipe(side(u,-.044,.016),side(u,.037,-.021),.079,lum(colour,.89+.17*rand()),5,.079,false)
   if(i%2)continue
   pipe(side(u,-.833,-.151),side(u,-.074,-.247),.069,oak,5,.074,false)
   pipe(side(u,-.076,-.247),side(u,-.06,-.248),.055,0xc8ad82,5,.055,false)
  }
 }
}
function flatRoof(h,f,w,d,z,e,body){
 let hero=h.hero,c=lum(parseInt(h.colour,16),.901+.034*repairAge(h))
 flatCap(f,0,0,z,w+.22,d+.22,.192,0xbdb7a6,hero)
 g.emit([f(-w/2,d/2,z+.101),f(w/2,d/2,z+.101),f(w/2,-d/2,z+.101),f(-w/2,-d/2,z+.101)],c,38,[[0,0],[1,0],[1,1],[0,1]])
 f.box(0,d*.5+e*.5,z-.105,w*.89,e,.117,0xb5ad9c)
 if(grade>0&&!h.french&&repairAge(h)>2){
  let k=repairAge(h)
  for(let i=0;i<(k-2);i++){
   let l=w*(.144+.056*i),b=d*(.078+.024*(i%2))
   let x=w*(-.245+.139*i),y=d*(.19-.147*i)
   g.emit([f(x-l*.5,y-b*.5,z+.106),f(x+l*.5,y-b*.5,z+.106),f(x+l*.5,y+b*.5,z+.106),f(x-l*.5,y+b*.5,z+.106)],lum(c,i%2?.839:1.101),7)
  }
 }
 if(h.french){frenchRoof(h,f,w,d,z);return}
 protectRoof(h,f,w,d,z,body)
}
function annex(f,w,d,z,focus){
 let l=w/2+.147,b=d/2+.147;
 let A=f(-l,b,z+.06),B=f(l,b,z+.06),C=f(l,-b,z+.54),D=f(-l,-b,z+.54)
 g.emit([A,B,C,D],0x8c7666,10,[[0,0],[2*l,0],[2*l,2*b],[0,2*b]])
 wall(D,C,z-.02,z+.54,0x936649)
 for(let e of [-1,1])g.emit([f(e*l,b,z),f(e*l,-b,z),f(e*l,-b,z+.54)],0xb9a980)
 f.box(.29*w,-d*.33,z+.05,.349,.339,2,0x985a45,3);f.box(.29*w,-d*.33,z+1.102,.471,.452,.153,0xa79e8e)
}
function housePane(f,x,y,z,w,h){
 let u=x-w/2,v=x+w/2,l=z-h/2,t=z+h/2
 let key=activeLot?.number||0,a=(key*7+floor(x*2.21)+floor(z*1.83))&7
 let glass=[0x83969f,0x92a3aa,0x798c97,0x738c9a,0x8b9796,0x879ba1,0x8493a3,0x8e979a][a]
 g.emit([f(u,y,l),f(v,y,l),f(v,y,t),f(u,y,t)],glass,39,[[2*a,0],[2*a+1,0],[2*a+1,1],[2*a,1]])
}
function aperture(f,x,z,w,H,style,frameC,door){
 let a=w/2,t=door?.113:.278,depth=door?24:5,shade=0x504c43,sillY=-.078,sillD=.372;
 if(!door&&surveyEdges)surveyEdges.apertures.push([activeLot.id,t,sillY+sillD/2])
 if(!door)for(let side of [-1,1]){
  let u=x+side*a,b=z+side*H*.5;
  g.emit([f(u,0,z-H*.5),f(u,-t,z-H*.5),f(u,-t,z+H*.5),f(u,0,z+H*.5)],0xb5a791,1,null,[.89,.51,.68,.88])
  g.emit([f(x-a,0,b),f(x-a,-t,b),f(x+a,-t,b),f(x+a,0,b)],side>0?0x826a55:0xc7b8a0,1,null,[.92,.57,.59,.94])
 }
 // Recess at the actual back plane. Reveal faces meet the exterior render.
 if(door)f.panel(x,-t,z,w,H,frameC,depth);else housePane(f,x,-t,z,w,H)
 for(let dir of [-1,1]){
  f.box(x+dir*(a-.029),-.031,z,.065,.157,H+.072,frameC)
  f.box(x,-.027,z+dir*H*.5,w+.066,.16,.066,frameC)
 }
 f.box(x,door?-.042:-.187,z,.044,.156,H,frameC)
 f.box(x,sillY,z-H*.5-.056,w+.147,sillD,.073,style===1?oak:0xbdb39b)
 if(door){
  for(let v of [-.69,.498,.839])f.box(x,-.032,z+v,w,.046,.063,lum(frameC,.735))
  for(let t of [-.071,.071])f.box(x+t,.047,z,.044,.11,.125,0xbea678)
  if(z<2.31)f.box(x,.182,.104,w+.29,.433,.123,0x97938a,1);return
 }
 if(style===1){
  for(let j=1,n=round(w/.174);j<n;j++)f.panel(x-a+j*w/n,-.018,z,.026,H,frameC)
  for(let d of [-.31,-.072,.174,.33])f.panel(x,-.011,z+d*H,w,.029,frameC)
 }else{
  let K=(activeLot.number+floor(abs(x)*3.418)+floor(z))%6
  if(K!==5)f.panel(x,-.017,z+(K===3?-.266:.249)*H,w,.05,frameC)
  if(K===0||K===3){
   for(let s of [-1,1]){
    f.box(x+s*w*.292,-.123,z,.039,.048,H,frameC)
    for(let i=0;i<3;i++)f.panel(x+s*(w*.457-i*w*.032),-.238,z,w*.036,H,lum(activeLot.number%2?0xd9cba4:0xb8b9a5,i%2?.91:1.04))
   }
  }
  if(style===0||style===2){
   for(let j=1,n=round(w/.18);j<n;j++)f.box(x-a+w*j/n,.045,z,.024,.022,H,iron)
   f.box(x,.055,z-.107*H,w,.033,.024,iron)
  }
  if(style===3){
   for(let t of [-1,1])for(let j=0;j<4;j++)f.panel(x+t*(w*.46-j*w*.037),-.086,z,.045*w,H,lum(0xd8ceba,j%2?.89:1.08))
   f.box(x,.069,z+H/2+.085,w+.244,.263,.086,0x476155)
  }
 }
}
function facade(h,f,w,H,top,old,side,aux,wing=0){
 let hero=h.hero,n=aux?1:h.levels,c=old?lime[h.wall]:[0xcfc3a8,0xd8cdb6,0xa85b45,0xb2654a,0xede4d3,0xc9d3d4][h.wall],m=h.wall===2||h.wall===3&&!old?3:1;
 if(!aux&&h.wings[0][5]==='flat')solidWall(h,f,w,H)
 let shop=wing===0&&h.shops&&side===h.front;
 let phase=h.win,N=max(1,round((w-.21)/(old?2.37:2.79))),bay=(w-.12)/N,wooden=old&&h.change!==2;
 if(!hero){
  f.panel(0,0,H/2,w,H,c,m,[.72,.72,.96,.96]);
  for(let l=shop?1:0;l<n;l++)for(let j=0;j<N;j++){
   let t=bay*(j-(N-1)/2),door=l===0&&side===h.entry&&j===floor(N/2);
   let ac=h.access2
   if(ac&&side===ac[0]&&l===1&&j===floor(N/2))door=true
   let u=min(bay-.317,door?1.21:bayDesign(h,side,l,j)),z=H*l/n+(door?1.1475:1.538+.0155*((j+phase)%4))
   if(grade===1){
    f.panel(t,.019,z,u+.115,door?2.12:1.39,old?oak:0xcebea6)
    if(!door){f.panel(t,.049,z,.044,1.28,iron);f.box(t,.039,z-.654,u+.13,.137,.079,ivory)}
   }
   if(door)f.panel(t,.036,z,u,2.01,wooden?oak:[0xa6a99e,0x685849,0x345759,0x8a7765][phase],24);else housePane(f,t,.036,z,u,1.22)
  }
  return
 }
 function part(x1,x2,z0,z1){
  if(x2-x1<.001||z1-z0<.001)return
  let shade=z=>.72+.28*cl((z-.06)/.51,0,1)-.35*cl((z-H+.39)/.35,0,1);
  let corner=x=>.88+.12*cl((w/2-abs(x))/.34,0,1)
  f.panel(.5*(x1+x2),0,(z0+z1)*.5,x2-x1,z1-z0,c,m,[shade(z0)*corner(x1),shade(z0)*corner(x2),shade(z1)*corner(x2),shade(z1)*corner(x1)])
 }
 for(let l=0;l<n;l++){
  if(!l&&shop)continue
  let z=H*l/n,u=H*(l+1)/n
  let ac=h.access2,lower=!l&&wing===h.entryWing&&h.doorX!=null&&side===h.entry,landing=lower||l===1&&!wing&&ac&&ac[0]===side;
  let center=lower?h.doorX:landing?ac[2]+(['gallery','balcony'].includes(ac[1])?ac[4]/2:((ac[1]==='straight')===(ac[5]===1)?ac[4]-.49:.49)):0
  let dj=landing?cl(round(center/bay+(N-1)/2),0,N-1):-1
  for(let j=0;j<N;j++){
   let x=bay*(j-(N-1)/2),a=x-bay*.5,b=x+bay*.5,door=(!landing&&!l&&(h.shops||aux)&&side===(old||aux?0:h.entry)&&j===(phase%2?0:floor(N/2)))||j===dj
   if(landing){
    if(j===dj){a=min(a,center-.528);b=max(b,center+.528)}
    if(j===dj-1)b=min(b,center-.528)
    if(j===dj+1)a=max(a,center+.528)
    if(j!==dj&&abs(x-center)<2.25){part(a,b,z,u);continue}
   }
   let wide=min(bay-.381,door?1.21:bayDesign(h,side,l,j)),hh=door?2.021:1.276+.031*((j+phase)%4),sill=z+(door?.137:.9)
   if(!door){
    let styleKey=(h.number*13+j*3+l*5+side*11)%9;
    if(!wooden&&styleKey<2){sill+=.317;hh-=.332;wide*=.85}
    else if(styleKey===4){sill-=.098;hh+=.094}
    if(b-a>wide+.425)x+=cl((styleKey-4)*.043,-(b-a-wide)*.21,(b-a-wide)*.21);
    let gap=min(b-x,x-a)-.108
    if(gap<.44){part(a,b,z,u);continue}
    wide=min(wide,gap*2)
   }
   if(landing&&j===dj){
    wide=lower?1.242:.914;x=center
   }
   let cc=wooden?oak:[0xa6a99e,0x685849,0x345759,0x8a7765][phase]
   if(j===0)a-=.014
   if(j===N-1)b+=.014
   part(a,x-wide*.5,z,u);part(x+wide*.5,b,z,u)
   part(x-wide*.5,x+wide*.5,z,sill);part(x-wide*.5,x+wide*.5,sill+hh,u)
   let jamb=f
   if(door&&lower&&h.recess){
    for(let d of [-1,1])f.box(x+wide*d/2,-h.recess/2,1.116,.038,h.recess,2.04,c,m)
    f.box(x,-h.recess/2,2.156,wide,h.recess,.058,c,m)
    f.box(x,-h.recess/2,.08,wide,h.recess,.112,0xb5aca0)
    jamb=frame(f(0,-h.recess),f.a)
   }
   aperture(jamb,x,sill+hh*.5,wide,hh,wooden&&phase!==0?1:phase,cc,door)
  }
  if(!old)f.box(0,.017,u-.034,w,.081,.099,0xc8bcaa)
 }
 if(h.recess&&side===h.entry&&wing===h.entryWing){
  for(let s of [-1,1]){let L=w*.5-s*h.doorX-.654;f.box(s*(w-L)*.5,.006,.189,L,.082,.339,0x83796d,23)}
 }else f.box(0,.006,.189,w-.045,.082,.339,0x83796d,23)
 if(old){
  f.box(0,.054,H-.333,w,.183,.184,oak,24)
  for(let j=0;j<=N;j++){
   let x=(j/N-.5)*(w-.126);if(h.doorX!=null&&wing===h.entryWing&&side===h.entry&&abs(x-h.doorX)<.765)continue
   f.box(x,.029,H*.497,.149,.157,H*.968,oak,24)
   f.box(x,.036,.198,.211,.206,.325,0x95897a,1)
   f.box(x,.059,H-.262,.281,.209,.159,0x694629)
  }
  if(wing===h.entryWing&&!aux&&!h.shops&&side===h.entry&&h.vestibule>1.87){
   let p=oak,W=w-.3
   f.box(0,.426,.323,W,.969,.318,0x624028,24)
   for(let j=0;j<7;j++)f.box(0,.142+.129*j,.496,W+.054,.122,.073,tint(0x996644,.15),24)
   for(let j of [-1,1])f.box(j*W*.387,.842,.236,.121,.149,.459,p)
   f.box(0,1.041,.153,1.49,.311,.267,0x8c877b)
  }
 }
 if(side===1||!old&&side===0){
  f.rod(w*.47,.102,.148,H,.043,0x736d62)
  for(let i=.536;i<H;i+=1.36)f.box(w*.47,.093,i,.137,.159,.052,iron)
 }
}
function wingHouse(h,W,j){
 let [u,v,w,d,e,type,H]=W,r=yardFrame(h),f=frame(r(u,v),r.a),hero=h.hero,aux=type==='A1',tile=type==='tile',body=lime[h.wall]
 for(let side=0;side<4;side++){
  let a=f.a+side*PI*.5,l=side%2?d:w,t=(side%2?w:d)/2,q=frame(f(),a)
  let s=frame(q(0,t),a)
  facade(h,s,l,H,H,tile,side,aux,j)
  if(hero){
   let p=s(l/2-.044,0),z=s(l/2,-.044)
   wall(p,s(l/2,-.044),0,H,body,1)
  }
 }
 if(type==='flat')flatRoof(h,f,w,d,H,e,body)
 else if(aux)annex(f,w,d,H,hero)
 else{
  if(j>0){
   // A short wing's cap continues 30 cm under the longer ridge.
   f=frame(f(0,e-.15),f.a);d+=.30-2*e
  }
  ridge(f,w,d,H,e,h.hip,h.pitch,h.rise,parseInt(h.colour,16),hero,j>0)
 }
}
function gateHouse(h){
 let f=gateFrame(h),w=h.gate[3],c=doorPaint[h.iron],old=h.t[0]==='H',isShop=h.t==='S1',big=false
 if(isShop)return
 for(let j of [-1,1]){
  let x=(w*.5+.102)*j
  f.box(x,-.111,1.081,.246,.254,2.155,0xbaaf98,1)
  f.box(x,-.111,2.151,.312,.31,.105,0xb9a991)
 }
 f.box(0,-.137,2.162,w+.509,.307,.132,old?oak:0xc4b89d)
 if(old){
  if(big){
   for(let s of [-1,1]){
    f.box(s*(w*.5+1.147),-.82,1.146,2.088,1.482,2.285,lime[h.wall],1)
    f.panel(s*(w*.5+1.147),-.067,1.381,.83,.64,oak,24)
   }
  }
  ridge(frame(f(0,big?-.96:-.421),f.a),w+(big?4.59:.398),big?1.56:.48,big?2.30:2.174,.139,big?'pal':'gable',26,.18,parseInt(h.colour,16),h.hero)
 }else f.box(0,-.238,2.211,w+.79,.638,.135,0x858173)
 if(!grade)return
 let n=w>1.2?2:1
 for(let s of [-1,1]){
  let x=(w/2+.038)*s
  f.box(x,-.124,1.074,.172,.128,2.065,c,30)
  if(!h.hero)continue
  for(let i=-1;i<=1;i++)f.box(x+.053*i,-.049,1.07,.013,.028,2.031,lum(c,1.21))
  for(let z of [.19,1.91])f.box(x,-.029,z,.174,.069,.046,lum(c,.74))
  f.rod(x,-.008,.934,1.181,.016,0xd0ad75)
 }
 if(h.hero){
  let letter=frame(f(0,-.119),f.a);mailBag(letter,w-.53,h)
  f.box(-w/2-.112,-.088,1.43,.29,.17,.287,pick([0x7a312b,0x414d4a,0x527273]),1)
  f.box(-w/2-.112,-.087,1.587,.31,.201,.038,0x544c42)
  f.panel(-w/2-.112,.003,1.495,.18,.044,0x231d1a)
  if(h.number%6===3||h.id==="S1")paste(f,-w/2-.112,.007,1.43,.288,.284,"E05")
  f.box(w/2+.099,.029,1.692,.157,.043,.249,0xd5bf91)
  for(let j=0;j<3;j++)f.panel(w/2+.099,.057,1.638+j*.062,.065,.022,dk)
  f.box(0,-.119,.059,w,.485,.08,0x998b7a)
 }
}
function border(h){
 let hero=h.hero,old=h.t[0]==='H',w=h.gate[3],m=[23,1,3][h.fence],H=h.bh,c=[0xbab4a3,0xd8c8a7,0xad6246][h.fence]
 let p=h.fenceRing||h.parcel[0],f=gateFrame(h),q=f()
 function section(a,b){
  let W=dist(a,b);if(W<.048)return;
  let frame1=between(a,b)
  let capType=(h.number*31+h.win)%5
  c=lum([0xbab4a3,0xd8c8a7,0xad6246][h.fence],.92+.036*capType)
  if(hero&&W>1.42){
   if(capType===1||capType===4){
    frame1.panel(0,.003,H-.266,W,.095,h.fence===2?0xd5b897:0x936c55,3)
    frame1.panel(0,.003,H-.367,W,.031,0x735549)
   }
   if(capType===3&&h.fence!==1){
    for(let j=0;j<floor(W/.427);j++)frame1.panel(-W*.5+.208+j*.427,.006,H*.663,.171,.064,0x554d40)
   }
   if(capType===2&&h.fence!==1)for(let i=.25;i<W-.14;i+=.36)
    frame1.box(i-W*.5,-.106,H+.071,.34,.203,.051,0x875344,3)
  }
  if(!hero){wall(a,b,.016,H,c,m);return}
  frame1.box(0,-.105,H*.5,W,.2,H,c,m)
  clipped(frame1,0,-.105,H+.022,W+.04,.233,.073,0xb4aa95,.029)
  frame1.panel(0,.002,.163,W,.267,lum(c,.71),23)
  if(grade===2&&W>2.45&&dist(q,frame1())<7.6&&abs(cos(f.a-frame1.a))>.92&&h.number%5===0){
   let k=(h.number%3)
   paste(frame1,1.05-W*.5,.006,min(H-.451,1.183),k===1?1.21:.731,k===1?.402:.487,['E02','E03','E04'][k])
  }
  if(h.fence===1){
   let front=.146,back=-.347,k=0x4e5354
   for(let d of [front,back]){
    let l=frame1(-W/2,d,H+.059),r=frame1(W/2,d,H+.059),t=frame1(W/2,-.107,H+.196),u=frame1(-W/2,-.107,H+.196)
    g.emit([l,r,t,u],k,2,[[0,0],[W,0],[W,.26],[0,.26]])
   }
   pipe(frame1(-W/2,-.107,H+.18),frame1(W/2,-.107,H+.18),.065,0x757474,5)
   for(let x=-W*.5+.086;x<W*.5;x+=.229)pipe(frame1(x,.088,H+.088),frame1(x,.15,H+.05),.052,0x555554,5)
  }else{
   for(let j=0;j*2.64+.2<W;j++)frame1.box(-W/2+.092+2.64*j,-.105,H*.511,.203,.229,H*1.022,lum(c,.894),m)
   if(h.fence===0)for(let t=-W*.5+.271;t<W*.483;t+=.484)frame1.panel(t,.005,H-.198,.245,.119,0x646058)
  }
 }
 for(let [a,b] of h.walls)section(a,b)
 if(!h.shops)gateHouse(h)
}
function cutHouse(h){
 if(h.id==="S2")checkBag()
 {
  // Orthographic cutaway leaves thresholds, the low masonry and the shade of the entry.

  cap(h.parcel,.037,h.set===2?0xaaa18c:0xb39872,7)
  let f=yardFrame(h),k=gateFrame(h),arr=h.parcel[0]
  for(let [u,v,w,d]of h.wings){
   clipped(f,u,v,.23,w,d,.449,0xd2b692,.046,1)
   clipped(f,u,v,.478,w+.029,d+.029,.072,0xcebda1,.05)
   patch(f,u,v,.518,w-.428,d-.428,0x987757,24)
  }
  for(let j=0;j<arr.length;j++){
   let a=arr[j],b=arr[(j+1)%arr.length],d=dist(a,b),frame1=between(a,b);
   const sill=(p,q)=>{let f=between(p,q),l=dist(p,q);
    f.box(0,-.112,.281,l,.205,.519,0xa79b89,23)
    f.box(0,-.112,.571,l,.246,.061,0xcbbaa1,1)}
   if(abs(dist(a,k())+dist(b,k())-d)<.00041){
    for(let s of [a,b])if(dist(s,k())>h.gate[3]*.5)sill(s,mid(k(),s,.5*h.gate[3]/dist(s,k())))
   }else sill(a,b)
  }
  k.box(0,-.059,.086,h.gate[3],.498,.113,0xa99985)
  for(let c of [-1,1])k.box(c*(h.gate[3]/2+.131),-.147,.365,.291,.271,.716,0xb3a189,23)
 }

}
function awning(f,x,w,z,d,c,serial=0){
 let fall=serial?.077+(serial%3)*.014:.29,lip=serial?.094:.2;
 let n=max(3,round(w/.29));if(n%2===0)n++;
 for(let i=0;i<n;i++){
  let a=x-w*.5+w*i/n,b=a+w/n,K=serial%3===1?lum(c,i%2?.94:1.06):i%2===0?c:0xded4b9;
  g.emit([f(a,.08,z),f(a,d,z-fall),f(b,d,z-fall),f(b,.08,z)],K,37,[[a,0],[a,1],[b,1],[b,0]])
  f.panel((a+b)/2,d,z-fall-lip*.5,w/n,lip,K,0,[.86,.86,1,1])
 }
 if(serial&&grade===2){f.box(0,d-.012,z-fall-.025,w,.038,.044,0xcaa977);pipe(f(-w*.456,.104,z-.119),f(w*.456,.104,z-.119),.022,0xffefca,6)}
 for(let i of [-1,1])pipe(f(x+i*w*.45,.05,z-fall-.288),f(x+i*w*.45,d,z-fall),.017,iron,4)
}
