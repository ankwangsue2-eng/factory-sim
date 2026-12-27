// West lobby only. All x and z anchors are on the surveyed floor, in metres.
// The original bench-end planting centres stay fixed. Faces share the room batch.
function westGarden(B){
 const {sin,cos,PI}=Math,turn=2*PI,phi=PI*(3-Math.sqrt(5))
 const plus=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t]
 const az=(a,r=1,y=0)=>[r*cos(a),y,r*sin(a)]
 let state=1928
 const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 const col=(c,s)=>{
   const clamp=b=>Math.min(255,Math.max(0,Math.round(b*s)))
   return (clamp(c>>16)<<16)|(clamp(c>>8&255)<<8)|clamp(c&255)
 }
 // The two bench vessels sleeve the original 282 mm radius game pots
 // inside their 300 mm footprints. The ribs meet both brass collars.
 function vessel(x,z,r,h,stone){
   const n=16,step=turn/n
   B.blob(x,z,1.93*r,1.93*r,.57)
   const at=(a,b,y)=>[x+cos(a)*b*r,y,z+sin(a)*b*r]
   const strip=(a,b,y,dy,p,q,c)=>B.quad(at(a,p,y),at(a,q,dy),at(b,q,dy),at(b,p,y),c)
   for(let i=0;i<n;i++){
    const a=i*step+.06,b=a+step
    const light=.83+.12*cos(a*3+.4)+.08*cos(a*2-.9)
    strip(a,b,.013,.039,.82,.954,0x29251f)
    strip(a,b,.039,.065,.954,.958,col(0xd3b37a,light))
    const outer=stone?0xd6cbb5:0x282524
    strip(a,b,.065,h-.038,.958,.99,col(outer,.91+.04*cos(i)))
    strip(a+.013,a+.065,.065,h-.038,.962,.994,col(stone?0x958871:0xb8995f,light))
    strip(a,b,h-.038,h-.013,.99,1,col(0xd2b173,light))
    strip(a,b,h-.013,h,1,.92,0xc6a267)
    B.tri([x,h-.008,z],at(b,.92,h),at(a,.92,h),i%2?0x3f3025:0x33291f)
   }
   return [x,h,z]
 }
 // Fold a leaf along its midrib and turn its tip. No camera-facing planes.
 function blade(base,a,rise,spread,droop,breadth,c,n,twist,vein){
   const V=az(a+PI/2)
   let last
   for(let i=0;i<=n;i++){
    const t=i/n,u=sin(t*PI),width=breadth*Math.pow(u,.68)*(.82+t*.36)
    const core=plus(plus(base,az(a,spread*t,rise*t-droop*t*t)),V,twist*t*t*.075)
    const roll=twist*(t-.24)*width*.9
    const end=(s)=>plus(plus(core,V,s*width),[0,s*roll+width*(.17-t*.42),0])
    const A=end(-1),D=end(1),top=[A,core,D]
    if(last)for(let side=0;side<2;side++){
     const tint=col(c,(side?.82:1.09)*(.66+.43*t))
     if(i===1)B.tri(last[1],top[side+1],top[side],tint)
     else if(i===n)B.tri(last[side],last[side+1],core,tint)
     else B.quad(last[side],last[side+1],top[side+1],top[side],tint)
    }
    if(vein&&last&&i<n){
     const offset=[0,.0016,0],p=plus(last[1],offset),q=plus(core,offset)
     B.quad(p,q,plus(q,V,.009*(1-t)),plus(p,V,.009*(1-t+1/n)),0x9da660)
    }
    last=top
   }
 }
 const greens=[0x1b482b,0x346230,0x2d592e,0x54732f,0x346528,0x194330,0x54803c]
 const grass=[0x285433,0x587337,0x789549,0x3b6528]
 function undergrowth(P,n,light=false){
  for(let i=0;i<n;i++){
   const a=i*phi+P[0]+P[2]
   const c=light&&i%3===0?0xb5b779:grass[i%4]
   blade(plus(P,az(a,.077+random()*.053,-.009)),a,.318+random()*.253,.136+random()*.068,.189+random()*.072,.053+random()*.021,c,3,random()-.5,false)
  }
 }
 // Three gently bending stems carry dense, overlapping leaves. The small leaves
 // near the surface are distinct from the arched upper canopy.
 function tree(x,z,theta,high){
  const P=vessel(x,z,high?.282:.296,high?.607:.583,high)
  for(let j=0;j<3;j++){
   const a0=theta+turn*j/3
   const origin=plus(P,az(a0,.041,-.007))
   const knee=plus(P,az(a0+.3,.084,high?.39:.187))
   const tip=plus(P,az(a0+.67,.124,(high?1.085:.771)-j*.088))
   B.rod(origin,knee,.02,0x67523b,5,.015)
   B.rod(knee,tip,.015,0x826640,4,.007)
   const m=11
   for(let k=0;k<m;k++){
    const a=a0+(.5+phi*k)+.34*random()
    const u=(k+.36)/(m-.64)
    const foot=plus(knee,[tip[0]-knee[0],tip[1]-knee[1],tip[2]-knee[2]],u)
    const start=plus(foot,az(a,.053,.051+.042*random()))
    B.rod(foot,start,.007,0x667141,3,.004)
    const r=(.295-.061*u+.042*random())*(high?.85:1)
    const reach=high&&cos(a)<0?Math.min(r,(start[0]-268.17)/-cos(a)):r
    const h=.104+.169*u+.088*random(),fall=.082+.19*(1-u)
    const c=col(greens[(j*3+k)%greens.length],.78+.32*u)
    blade(start,a,h,reach,fall,.083+random()*.024,c,k%3===0?5:4,random()-.5,(k+j)%4===0)
   }
  }
  undergrowth(P,12,high)
 }
 // Five cupped tepals, a russet throat and a golden lip, opening at different
 // points along a bent raceme. Angles face outwards and upwards.
 function orchid(p,a,R){
  const lift=.73+random()*.39,normal=az(a,cos(lift),sin(lift))
  const U=az(a-PI/2),V=az(a,-sin(lift),cos(lift))
  const pt=(u,v,w)=>plus(plus(plus(p,U,u*R),V,v*R),normal,w*R)
  for(let k=0;k<5;k++){
   const t=k*turn/5,h=(k===1||k===4)?.77:.54
   const q=(x,y,z)=>pt(x*cos(t)-y*sin(t),x*sin(t)+y*cos(t),z)
   const left=q(-h,.6,.17),right=q(h,.6,.17)
   const l2=q(-h*.52,1.12,.28),r2=q(h*.52,1.12,.28),c=q(0,.64,.045)
   B.tri(p,c,left,0xefd8bd);B.tri(p,right,c,0xf6ead7)
   B.tri(left,c,l2,0xfbf5e9);B.tri(c,right,r2,0xfffdf1);B.tri(l2,c,r2,0xfff6e1)
  }
  const l=pt(-.28,-.11,.34),r=pt(.28,-.11,.34),lip=pt(0,-.49,.44),axis=pt(0,.2,.41)
  B.tri(l,lip,r,0xa84a36);B.tri(axis,l,r,0xe6ab49)
  B.tri(p,axis,l,0xffdd82);B.tri(p,r,axis,0xe9a350)
 }
 function flowers(x,z,theta){
  const P=vessel(x,z,.257,.57,true)
  for(let i=0;i<16;i++){
   const a=theta+phi*i
   const up=i%3===1
   blade(plus(P,az(a,.018,-.011)),a,(up?.541:.354)+.19*random(),(up?.189:.263)+.053*random(),.209+.112*random(),.07+random()*.018,greens[(i+2)%7],4,.61*(random()-.5),i%2===0)
  }
  for(let j=0;j<3;j++){
   const a=theta+j*turn/3,h=[.765,.598,.68][j]
   const pos=t=>plus(P,az(a,.038+.204*t*t*t,t*h+.144*sin(PI*t)))
   let last=pos(0)
   for(const t of [.36,.59,.675,.78,.89,1]){
    const next=pos(t)
    B.rod(last,next,.006,0x596336,3,.005)
    if(t>.6){
     const heading=a+(t===.78||t===1?-.926:.76)
     const root=plus(next,az(heading,.058,.022))
     B.rod(next,root,.005,0x718041,3,.004)
     orchid(root,heading,.064+.014*random())
    }
    last=next
   }
  }
  undergrowth(P,8,true)
 }
 tree(271.625,-38.775,.61,false)
 tree(271.625,-35.975,2.47,false)
 tree(268.45,-40.65,.09,true)
 flowers(268.44,-31.40,.475)
 flowers(276.25,-44.03,1.218)
}
