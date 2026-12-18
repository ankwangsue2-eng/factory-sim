const tileColors=[0x596067,0x585f68,0x6b6c6e,0x52585d,0x63666a,0x555759,0x66655f,0x716c68,0x48535e,0x6a6b6c,0x656a73,0x4d6167,0x705850];
const plaster=[0xd3cbb9,0xbeb7a9,0xc9bfaa,0xe3dacc,0xb3ad9d,0xcfc4ad], brick=[0xa67c67,0xaf8a78,0x9b6a59,0x826055,0xb29c8c];
function ridgeRoof(b){
 const h=b.h,c=tint(pick(tileColors)),o=b.o;
 cap(o,h+.01,0x4b4843);
 if(!b.r){let r=b.p;for(let ring of o)for(let j=0;j<ring.length;j++){let a=ring[j],q=ring[(j+1)%ring.length];g.emit([at(a,h+.02),at(q,h+.02),at(r,h+.36*r[2])],c,2)}return}
 let [verts,fs]=b.r;
 // A continuous slope over every straight skeleton face, with hips rising slightly at their tips.
 let slope=min(.54,2.25/max(1,...verts.map(a=>a[2])));
 let Z=verts.map(a=>[a[0],a[1],h+.065+slope*a[2]]);
 for(let face of fs){
  if(face.length<3)continue;
  let a=Z[face[0]],p=Z[face[1]],ang=angle(a,p),u=cos(ang),v=sin(ang),A=face.map(i=>Z[i]),uv=A.map(([x,y])=>[(x-a[0])*u+(y-a[1])*v,(y-a[1])*u-(x-a[0])*v]);
  let idx=T.ShapeUtils.triangulateShape(uv.map(y=>new T.Vector2(...y)),[]),norm=V(v*slope,-u*slope,1).normalize().toArray();
  g.emit(A,tint(c,.035),b.k?10:2,uv,A.map(v=>v[2]<h+.1?.91:1.04),A.map(_=>norm),idx);
  if(dist(a,p)>.27){
   let f=between(a,p,h);f.box(0,0,.005,dist(a,p),.13,.15,lum(c,.79));
   if(dist(a,p)>1.9){detail();f.box(0,.012,-.124,dist(a,p),.092,.118,wood)
    for(let j=.13;j<dist(a,p);j+=.34)f.box(j-dist(a,p)/2,.10,-.136,.10,.22,.112,tint(0xb59266))
    basic()
   }
  }
  for(let j=1;j<face.length;j++){
   let l=face[j],r=face[(j+1)%face.length],a=Z[l],p=Z[r];
   if(r<=l||dist(a,p)<.44||max(a[2],p[2])<h+.32)continue
   let hip=min(a[2],p[2])<h+.2,sz=hip?.08:.123;
   pipe(at(a,a[2]+.035),at(p,p[2]+.035),sz,lum(c,.84),5,sz,false);
   if(!hip){detail();pipe(at(a,a[2]+.133),at(p,p[2]+.133),.077,lum(c,1.18),7);basic()}
  }
 }
}
function rooftop(b){
 let {p:[x,y,r],h,o}=b,c=tint(pick([0xbebbb1,0xb3b5aa,0xaaa9a2,0xbdb7aa,0x9aa89f,0xc6beb1,0xa6aea8]));
 cap(o,h,c,1);
 for(let ring of o)for(let i=0;i<ring.length;i++){
  let a=ring[i],e=ring[(i+1)%ring.length],w=dist(a,e);
  if(w<.085)continue;
  let f=between(a,e,h);
  f.box(0,-.034,.153,w+.037,.122,.38,lum(c,.91));
  if(w>.62){detail();f.box(0,-.028,.37,w+.05,.168,.058,lum(c,1.15));f.box(0,-.029,-.116,w+.015,.139,.11,lum(c,.7));basic()}
 }
 let f=frame([x,y,h],b.f.length?angle(...b.f[0]):.1);
 if(r<.9)return;
 if(r>2.32&&rand()>.22){
  let d=r*.41;f.box(-d,0,.95,1.9,1.72,1.9,tint(0xc5bcae),1);f.box(-d,0,1.94,2.07,1.86,.13,0xd3cfc1);
  f.box(-d,.867,.84,.84,.04,1.68,0x646c69)
 }
 if(r>1.12&&(rand()<.66||b.i==="B220")){
  let pt=f(r*.28,.12,0),c=tint(pick([0x979d9a,0x72838b,0x587989,0x487087,0xb5ad88,0x8c9892])),s=min(.69,.36*r)
  pipe(pt,at(pt,.21+h),s*.83,iron,9);pipe(at(pt,h+.21),at(pt,h+1.38),s,c,12);pipe(at(pt,h+1.38),at(pt,h+1.5),s,c,12,s*.56);
  detail();for(let z of [.25,.51,.9,1.29,1.35])pipe(at(pt,h+z),at(pt,h+z+.033),s+.018,lum(c,.75),12)
  pipe(at(pt,h+1.5),at(pt,h+1.58),.21,dk,10);f.rod(r*.28+s+.08,0,0,1.25,.027,0xcac6b7);basic()
 }
 detail()
 if(rand()<.66||b.i==="B220"){let a=f(0,-.58*r,.2);pipe(a,at(a,h+2.73),.02,iron,5);for(let j=0;j<6;j++)f.box(j*.16-.4,-.58*r,2.72,.022,.54-j*.055,.026,0x9e9d91);f.box(0,-.58*r,2.7,1.18,.021,.03,iron)}
 if(r>2){for(let j=-1;j<2;j++)pot(f(j*.45,r*.65,0),.15+rand()*.07,pick([0x734c34,0x533b2e,0x45352b]))
 if(rand()<.49||b.i==="B220")laundry(f,-r*.43,-r*.62,r*1.17,1.45)}
 basic()
}
function laundry(f,x,y,w,h){
 for(let p of [x,x+w])f.rod(p,y,0,h,.023,iron)
 cable(f(x,y,h),f(x+w,y,h),.08,.012,0xa39c8c)
 for(let j=.1;j<w-.45;j+=.56){
  let m=sin((j+.2)/w*PI),z=h-.055*m,H=.43+rand()*.32,c=pick([0xecdfd0,0xb7bccb,0x9e745e,0x667588,0xc6ab84,0xc2cfc7]);
  f.box(j+.2,y,z-H/2,.43,.042,H,c)
  for(let k of [-.135,.132])f.box(j+.2+k,y,z,.021,.065,.085,wood)
 }
}
function windowSet(f,x,y,z,w,H,old,detailOn){
 let c=old?0x674e3d:pick([0xcac9be,0x77807b,0x494e4e,0x868b86]);
 f.panel(x,y,z,w,H,old?0x8a8676:pick([0x7d8a8d,0x81919b,0x768081,0x576872,0x889197]),5)
 if(!detailOn)return;
 for(let t of [-1,1]){
  f.box(x+t*(w/2-.03),y+.025,z,.064,.088,H+.05,c)
  f.box(x,y+.02,z+t*H/2,w+.075,.11,.065,c)
 }
 f.box(x,y+.04,z,.046,.069,H,c);f.box(x,y+.068,z-H/2-.065,w+.18,.22,.078,old?wood:0xbebcaf)
 if(old){
  for(let j=-w*.41;j<w*.49;j+=.16)f.box(x+j,y+.045,z,.021,.03,H,wood)
  for(let j of [-.31,.0,.31])f.box(x,y+.045,z+H*j,w,.043,.022,wood)
 }else if(z<2&&rand()<.62){
  for(let j=-w*.425;j<w*.48;j+=.16)f.box(x+j,y+.1,z,.024,.03,H+.04,iron);
  f.box(x,y+.12,z,w,.043,.03,iron)
 }else f.box(x,y+.05,z+.16*H,w,.09,.04,c)
}
function gate(f,x,w,open){
 const c=tint(pick([0x427169,0x475a67,0x426551,0x78584a,0x627364]))
 f.panel(x,.026,1.01,w,2.02,0x2d2e2c);f.box(x,.11,2.086,w+.26,.32,.118,wood)
 for(let s of [-1,1]){
  let h=frame(f(x+w*.5*s,.08,0),f.a+(open?s*1.16:0)),xx=-s*w*.24;
  h.box(xx,0,.98,w*.475,.058,1.95,c)
  for(let z of [.085,.64,1.66,1.935])h.box(xx,.04,z,w*.49,.044,.042,lum(c,.7))
  for(let j of [-.37,-.17,0,.17,.37])h.box(xx+j*w*.475,.043,1.14,.026,.026,.95,lum(c,1.22))
  h.box(xx*1.64,.085,1,.05,.09,.16,iron);f.box(x+w*.5*s,.053,1.02,.12,.16,2.07,0x938576)
 }
}
function awning(f,x,w,z,d,c){
 let n=max(3,round(w/.29));if(n%2===0)n++;
 for(let i=0;i<n;i++){
  let a=x-w*.5+w*i/n,b=a+w/n,K=i%2===0?c:0xded4b9;
  g.emit([f(a,.08,z),f(a,d,z-.29),f(b,d,z-.29),f(b,.08,z)],K)
  f.panel((a+b)/2,d,z-.39,w/n,.2,K,0,[.86,.86,1,1])
 }
 for(let i of [-1,1])pipe(f(x+i*w*.45,.05,z-.63),f(x+i*w*.45,d,z-.29),.017,iron,4)
}
function shop(f,w,depth,height,index){
 w=min(7.1,w-.17);let c=pick([0x365d55,0x995244,0x797660,0x4e6473,0xab7243]);
 let H=min(height-.13,3.04);
 f.box(0,.09,H-.34,w,.17,.68,0x50463c);f.sign(0,.18,H-.34,w-.04,.62,'s'+index)
 f.panel(0,.03,1.06,w,2.12,0x475862,5)
 detail()
 let n=max(2,round(w/1.1));
 if(rand()>.77)f.panel(0,.066,1,w,2,0x9c9b93,6)
 for(let j=0;j<=n;j++)f.box(w*(j/n-.5),.094,1.04,.057,.106,2.09,0xb2ada0)
 f.box(0,.10,.34,w,.078,.084,c);f.box(0,.10,1.76,w,.078,.048,c)
 f.box(0,.085,.08,w,.16,.16,0xa7a399)
 if(depth>.88&&rand()>.17)awning(f,0,w+.035,H-.71,min(.87,depth*.61),c)
 if(depth>1.35&&height>3&&rand()>.51){
  let q=frame(f(-w*.41,.53,3.38),f.a+PI/2);q.box(0,0,0,.91,.14,.48,0xc8c1a8);q.sign(0,.075,0,.87,.39,'s'+index);
  let back=frame(q(),q.a+PI);back.sign(0,.075,0,.87,.39,'s'+index)
 }
 if(depth>1.47&&rand()>.36)flower(f(w*.42,.39,.07),.215)
 basic()
}
function house(b){
 let {o,h,n,u,k,p:[x,y,r]}=b;groupAt(x,y,b.i);
 if(b.i=='B243'){baseGroup=2;basic()}
 let old=k===0,shopUse=u!='집'&&u!='공장·창고',m=!old&&rand()<.38?3:1,wallC=tint(pick(m==3?brick:plaster));
 shell(o,-.02,h,wallC,m);
 if(k===1)rooftop(b);else{
  let r0=seed;ridgeRoof(b)
  if(b.i==='B025'||b.i==='B069'){seed=r0;rand();rand()}
 }
 if(b.extras){let r0=seed;for(let other of b.extras){
  shell(other.o,-.02,h,wallC,m);
  if(k===1)cap(other.o,h,0xbcb5ab,1);else ridgeRoof({...other,h,k})
 }seed=r0}
 for(let i=0;i<b.f.length;i++){
  let [a,b1,d]=b.f[i],f=between(a,b1),w=dist(a,b1);
  if(w<1.4)continue;
  if(b.i==='B292'&&f()[1]<125&&f()[0]>20)continue;
  if(b.i==='B495'&&i===0)continue;
  if(i===0&&shopUse){shop(f,w,d,h, floor(rand()*stores.length))}
  let count=max(1,floor(w/(old?2.55:2.32))),sw=w/count;
  if(i===0||w>2.35)f.panel(0,.012,.215,w,.42,lum(wallC,.64),1)
  if(w>1.9&&old){
   f.box(0,.025,h-.27,w,.10,.16,wood);
   detail();for(let j=0;j<=count;j++)f.box((j/count-.5)*(w-.11),.036,h*.49,.116,.12,h*.94,wood);basic()
  }
  for(let l=(i===0&&shopUse)?1:0;l<n;l++){
   let Z=l*2.83+1.454;
   for(let j=0;j<count;j++){
    let s=w*((j+.5)/count-.5),door=!l&&i===0&&j===0,ww=min(sw-.36,1.64);
    if(door){detail();gate(f,s,min(ww,1.47),d>1.47);basic();continue}
    if(ww<.84||d<.44||w<1.6)continue
    let focus=(i<=1||w>4.9)&&d>.62
    windowSet(f,s,.029,Z,ww,old?1.11:1.28,old,false)
    if(focus){detail();windowSet(f,s,.035,Z,ww,old?1.11:1.28,old,true);basic()}
   }
  }
  if(d>.89&&w>3.4){
   detail();f.rod(-w*.49,.085,.14,h-.11,.043,old?0x716961:0x8d9188)
   if(old&&rand()>.74)flower(f(-w*.4,.32,.06),.185);basic()
  }
 }
 if(old&&r>1.35&&rand()>.65){let f=frame([x,y,h]);f.box(0,0,.65,.38,.35,1.65,0x946854,3);f.box(0,0,1.52,.49,.49,.093,0xb7ac9a)}
 if(b.i!=='B292')for(let [a,e,t] of b.y){
  if(t<.54)continue;
  detail();let f=frame([a,e,.055],rand()*PI);
  for(let i=-1;i<=1;i++)pot(f(t*.41*i,.36*t,0),.15+min(.1,t*.032));
  if(t>1)laundry(f,-t*.59,-t*.34,1.18*t,1.6)
  if(t>.85){patch(f,0,.01,.029,1.09,.55,0xc49b61);for(let i=0;i<33;i++)box(f(rand()-.5,rand()*.4-.2,.078),.125,.035,.035,tint(0xbb3824,.21),rand()*PI)}
  basic()
 }
}

