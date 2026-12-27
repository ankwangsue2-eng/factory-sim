/* AN'S • display forms | r147 | metres, +Y up, +Z toward the aisle.
 * No apparel placed over a fully modelled body. A panel is the outer surface.
 * Atelier III. The same last, cut and shaders serve interior, street and upstairs. */
(function (root) {
'use strict';
const {sin,cos,PI,hypot,sqrt,abs,min,max,pow,atan2}=Math, tau=PI*2, rad=PI/180
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i,tau*i/n))
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const k=(a,b)=>[a[0]*b,a[1]*b,a[2]*b], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const norm=a=>k(a,1/(hypot(...a)||1)), mix=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>min(b,max(a,v))
const blend=(a,b,t)=>add(a,k(sub(b,a),t)), sp=(a,p)=>Math.sign(a)*pow(abs(a),p)
const Y=[0,1,0],Z=[0,0,1],X=[1,0,0]
function yaw(p,a){return [cos(a)*p[0]+sin(a)*p[2],p[1],cos(a)*p[2]-sin(a)*p[0]]}
function rgb(hex){let c=parseInt(hex.slice(1),16);return [(c>>16)/255,(c>>8&255)/255,(c&255)/255]}
const paint=(hex,finish=0,pattern=0)=>[...rgb(hex),finish,pattern]
const tint=(c,s)=>[c[0]*s,c[1]*s,c[2]*s,c[3],c[4]]
const brass=paint('#c69752',3), steel=paint('#a3a9af',3), dark=paint('#28232a',2), sole=paint('#231f21',1), clay=paint('#643928',2)
const ivory=paint('#f3e8d6',4), skin=paint('#f3e8d5',1), pearl=paint('#fff6e4',1)
// id • family • design • stance • centre of mass • shoulder tilt • head turn • step • head pitch
// Top planes measured on the previous forms, excluding the pedestal rise.
const oldTops={V019:1.7790721,V020:1.779563,V021:1.7780169,V022:1.5712887,V023:1.7791751,V024:1.7801274,
 R019:1.7791172,R020:1.444964,R021:1.7788256,R022:1.7796381,R023:1.7794908,R024:1.7791235,
 G010:1.778425,Junior:1.2357135,Bust:1.5712887,Swim:1.778789}
// 고개 돌림은 모두 0: 얼굴·가슴이 같은 앞(+Z)을 봄(광수 12/24, 검사 tools/mannequin_dir_check.py)
const cuts={
 V019:['w','trench','step',-.022, .064, 0,.089,  3],
 V020:['w','gala','walk',.032,-.089, 0,.102,-4],
 V021:['w','boucle','waist',.025,-.07, 0,.053, 0],
 V022:['w','blouse','neck',-.031,.087, 0,-.046,0],
 V023:['w','tailor','pocket',-.024,.044,0,-.043,-3],
 V024:['w','rib','reach',.026,-.043,0,.036,6],
 R019:['m','field','duffle',.022,-.032,0,.05,3],
 R020:['m','suit','sit',0,.012, 0,.02,3],
 R021:['m','biker','lapel',-.023,.056, 0,-.046,-2],
 R022:['m','ulster','back',.012,-.04,0,.016,-4],
 R023:['m','linen','hip',-.017,.065,0,-.061,4],
 R024:['m','cable','pace',.022,-.06,0,.093,3],
 G010:['m','racing','straight',.002,.014,0,.017,-1],
 Junior:['c','track','run',-.019,.071,0,-.071,3],
 Bust:['w','tailor','bust',0,-.022,0,0,0],
 Swim:['w','swim','side',.029,-.08,0,.074,-2]
}
const palettes={V019:['#bd9062','#f0e1c7'],V020:['#27242e','#c6bba5'],V021:['#ce7f8a','#38272f'],V022:['#f4f0e6','#6e2037'],V023:['#223956','#fff2da'],V024:['#dac5a3','#784434'],R019:['#69704b','#dfccab'],R020:['#757f89','#732735'],R021:['#542e21','#263f5a'],R022:['#202f49','#93939b'],R023:['#e6d6b9','#b89e81'],R024:['#792a37','#9c643e'],G010:['#df6720','#2a2b32'],Junior:['#318382','#224059'],Bust:['#504355','#ead9c1'],Swim:['#15525c','#f3dfbd']}
// Indexed construction. Shared points carry the surface normal through joins.
// Only duplicate the GPU vertex at a change of fabric, retaining the same normal.
function pattern(id, options={}){
 const opt=options.option||{},[form0,design0,stance,hip,tilt,turn,stride,nod]=cuts[id]
 const form=opt.form||form0,design=opt.design||design0, m=form==='m', kid=form==='c'
 const pose=options.option?.stance||stance
 const sit=pose==='sit', bare=design==='gala'||design==='swim', bust=pose==='bust', neck=bust||pose==='neck'
 const coat=/trench|ulster/.test(design), skirt=!opt.lower&&/gala|boucle|blouse|rib/.test(design)
 const race=/racing|track/.test(design), metal=m?steel:brass
 const [c1,c2]=options.colors||palettes[id]
 const outer=paint(c1,opt.finish!=null?opt.finish:opt.leather||design==='biker'&&!opt.cloth?2:design==='gala'?5:race?6:0,
  opt.cloth||({boucle:1,cable:2,rib:3,linen:4,suit:5,tailor:5,field:4,ulster:1,trench:4,track:6,racing:6})[design]||0)
 const trim=paint(c2,design==='rib'?2:0,design==='blouse'?5:0)
 const under=opt.under,over=opt.over
 const trouser=opt.lower?paint(opt.low,opt.lowFinish||0,opt.lowCloth||4):opt.sport?paint(c2,0,opt.cloth||6):options.option&&!skirt&&!race&&!bare?paint(c2,0,design==='biker'?8:opt.cloth||4):skirt?(design==='blouse'?trim:outer):(/trench|ulster|field|linen/.test(design)?trim:
  design==='cable'?paint(c2,0,3):design==='biker'?paint(c2,0,8):outer)
 const shape=[], faces=[]
 const pt=p=>{shape.push(p);return shape.length-1}
 function tri(a,b,c,mat){if(a!==b&&b!==c&&c!==a)faces.push([a,b,c,mat])}
 function quad(a,b,c,d,mat){tri(a,b,c,mat);tri(a,c,d,mat)}
 function join(a,b,mat,skip){
  for(let i=0;i<a.length;i++){let j=(i+1)%a.length
   if(!skip||!skip(i))quad(a[i],a[j],b[j],b[i],typeof mat==='function'?mat(i):mat)
  }
 }
 function disk(r,top,mat){let c=pt(k(r.reduce((s,j)=>add(s,shape[j]),[0,0,0]),1/r.length))
  for(let i=0;i<r.length;i++){let j=(i+1)%r.length;tri(c,r[top?i:j],r[top?j:i],mat)}
 }
 function ring(n,fn){return seq(n,(i,a)=>pt(fn(a,i)))}
 function loop(p,w,d,n=12,f=1,ax=X,az=Z){
  return ring(n,a=>add(p,add(k(ax,sp(sin(a),f)*w),k(az,sp(cos(a),f)*d))))
 }
 function connect(rows,mat,ends=3){
  if(ends&1)disk(rows[0],false,mat)
  for(let i=1;i<rows.length;i++)join(rows[i-1],rows[i],mat)
  if(ends&2)disk(rows.at(-1),true,mat)
 }
 function slab(x,y,z,w,h,d,col,n=12,t=.37,bevel=.007){
  let b=min(h*.36,bevel), a=max(.82,1-2*b/w),c=max(.82,1-2*b/d)
  const levels=[[0,a,c],[b,1,1],[h-b,1,1],[h,a,c]]
  connect(levels.map(([dy,r,q])=>loop([x,y+dy,z],w*r*.5,d*q*.5,n,t)),col)
 }
 function path(ps,rs,col,n=8,axis=Z){
  const rows=[];let next=axis
  for(let i=0;i<ps.length;i++){
   let t=norm(sub(ps[min(i+1,ps.length-1)],ps[max(0,i-1)]))
   if(abs(dot(t,next))>.992)next=abs(t[1])>.9?X:Y
   let a=norm(cross(t,next));next=norm(cross(a,t))
   let r=Array.isArray(rs)?rs[i]:rs
   rows.push(loop(ps[i],r,r,n,1,a,next))
  }
  connect(rows,col)
 }
 const line=(p,q,r,c,n=7)=>path([p,q],r,c,n)
 function gem(p,w,h,d,col,n=8){
  let rows=[[-.94,.38],[-.45,.91],[.38,.94],[.93,.42]].map(([y,f])=>loop(add(p,[0,h*y,0]),w*f,d*f,n))
  connect(rows,col)
 }
 const a0=sit?-.209:0, y0=sit?-.337:0
 const rr=x=>x*rad
 function shift(h){return hip*(1-.69*clamp((h-1.02)/.52,0,1))}
 function spinal(h){return a0+(sit?.125*clamp((h-1)/.5,0,1):0)+.016*sin((h-1.17)*6)}
 const shoulder=m?.198:kid?.159:.173
 const chest=m?.184:kid?.149:.152
 const depth=m?.097:.089
 const waist=bare?.096:m?(race?.12:.128):kid?.118:coat?.115:.102
 const width=m?.158:kid?.135:.151
 // The torso is a shaped continuous tube. Two windows get sewn directly to the
 // sleeve rings below. Split the colour, never the surface, at a bare shoulder.
 const hem=opt.lower&&!coat?undefined:({gala:.165,rib:.364,trench:.428,ulster:.483,boucle:.531,blouse:.315})[design]
 const flare=({gala:.245,rib:.185,trench:.206,ulster:.206,boucle:.171,blouse:.25})[design]
 const profile=[]
 const loft=opt.quilt?1.09:1
 function row(h,w,d,fabric=outer,fold=0){const f=(h<1.45?loft:1)*(under&&under.tuck&&h<(under.waist||1.035)-.004?.87:1);profile.push({h,w:w*f,d:d*(f>1?1.17:min(f,1)),fabric,fold})}
 if(hem){
  let d=design==='boucle'?.134:design==='rib'?.148:design==='gala'?.183:.171, f=design==='blouse'?.023:design==='gala'?.012:coat?.0035:.004
  let cloth=skirt?trouser:outer
  row(hem,flare-.011,d-.01,tint(cloth,.63),f)
  row(hem+.004,flare,d,tint(cloth,.76),f)
  row(hem+.019,flare,d,cloth,f)
  row(mix(hem,.86,.45),mix(flare,width,.39),mix(d,.13,.4),cloth,f*.81)
  row(.805,width+.006+(coat?.009:0),coat?.126:.111,cloth,f*.38)
  row(.897,width+(coat?.009:0),coat?.118:.109,cloth,f*.19)
  if(design==='boucle'){row(.976,.133,.095,cloth);row(.979,.137,.098,dark);row(.995,.138,.1,outer)}
  else if(design==='blouse'){row(1.035,.111,.087,cloth);row(1.071,.11,.089,tint(trim,.7));row(1.08,.117,.093,outer,.008)}
  else row(.97,(waist+width)*.53,coat?.109:.096)
 }else{
  let y=sit?.91:race?.968:opt.top!=null?opt.top:bust?.971:design==='swim'?.836:design==='biker'||design==='cable'?.929:.819
  const ease=opt.lower&&!(under&&under.tuck)?(y<.8?.02:.008):0
  let w=width+ease+(bare?-.007:race?-.004:.004),d=ease+(bare?.093:sit?.14:race?.097:.108)
  if(race){row(.953,w-.007,d-.001,outer);row(1.012,waist+.012,.092,outer)}
  else{row(y,w-.012,d-.009,tint(outer,.52));row(y+.009,w,d,tint(outer,.75));row(y+.032,w+.001,d,outer,.002)
  if(y<.9)row(.92,w,d-.004,outer,.002)
  if(y<.98)row(.993,.5*(w+waist),.5*(d+.107),outer,.002)}
 }
 const blouse=design==='blouse'
 if(!blouse)row(1.058,waist+.004,coat?.09:m?.089:.078,outer,.002)
 row(1.116,waist+(blouse?.012:.002),m?.089:.081,outer,blouse?.008:.003)
 row(1.18,m?.151:blouse?.134:.122,m?.094:.087,outer,.002)
 if(bare)row(1.247,chest*.916,depth*1.077,outer,.001)
 const armStart=profile.length
 row(bare?1.318:1.289,chest*.951,depth*(m?1:1.145),outer,.001)
 row(1.35,chest,depth*(m?1:1.137),bare?skin:outer)
 row(1.417,chest+.005,depth*.921,bare?skin:outer)
 row(1.467,chest-(bare?.015:.001),depth*.759,bare?skin:outer)
 row(1.491,.102,m?.073:.068,bare?skin:outer)
 row(1.509,m?.068:.063,m?.064:.058,bare?skin:outer)
 const neckW=m?.044:.038
 row(1.52,neckW,.044,skin)
 row(1.557,neckW*.94,.041,skin)
 // map each pattern point to its final location; a lower front edge shapes the neckline
 function fit(r,a){
  let {h,w,d,fold}=r,s=sin(a),c=cos(a)
  let ripple=fold*(.87*cos(a*(blouse?9:8)+.4+1.27*h)+.32*sin(a*5-2*h))
  let x=(w+ripple)*s
  let y=h+x*tilt*clamp((h-1.17)*4.4,0,1)-x*tilt*.62*clamp((1.16-h)*4,0,1)
  if(h>=1.467&&h<=1.509)y-=.014*c*c*max(c,0)
  if(h>=1.285&&h<1.48)y-=(bare?.014:.001)*pow(abs(s),3)
  if(h<.86)y+=.009*cos(a*3+.4)*clamp((.88-h)*2,0,1)
  if(h>1.31&&h<1.51)y+=.008*sin((h-1.31)*PI/.2)*abs(s)
  if(h>1.014&&h<1.289&&!bare){
   let q=sin((h-1.014)*PI/.275)
   ripple+=.0045*q*sin(27*h+2*a)*sin(a)*sin(a)
   y+=.012*q*sin(5*a+h)*s
  }
  if(h===1.35&&bare)y-=.003*abs(s)+.003*c
  const z=(d+ripple)*c+(h<.92?-.011:0)+(m?-.003:0)
  return [shift(h)+x,y+y0,spinal(h)+z]
 }
 const N=20
 const rows=profile.map((r,j)=>ring(N,a=>fit(r,a)))
 for(let i=1;i<rows.length;i++){
  let cut=i>armStart&&i<=armStart+3
  const lap=over&&profile[i].h>1.3?tint(paint(over.color,over.finish||0,over.cloth||0),1):null
  join(rows[i-1],rows[i],lap?(j=>abs(sin(j*tau/N))>.5?lap:profile[i].fabric):profile[i].fabric,cut?(j=>(j>=3&&j<7)||(j>=13&&j<17)):null)
 }
 if(!hem&&!race)disk(rows[0],false,tint(outer,.68))
 if(neck){
  const end=loop([shift(1.557),1.562,spinal(1.557)],neckW*.88,.044,N)
  join(rows.at(-1),end,metal);disk(end,true,metal)
  slab(shift(1.557),1.562,spinal(1.557),.061,.008,.061,metal,14,1)
 }else{
  // A continuous neck, submental curve, jaw, temples and crown. The front stays blank.
  let prev=rows.at(-1), sw=(m?.991:.935)*(kid?1.055:1)
  const prof=[[1.565,.043,.056,.009],[1.573,.043,.066,.026],[1.594,.056,.078,.023],
   [1.624,.067,.086,.016],[1.663,.076,.092,.011],[1.698,.077,.092,.009],
   [1.728,.071,.085,.006],[1.754,.058,.069,.004],[1.77,.037,.046,.002],[1.778,.017,.021,.001]]
  for(let [h,w,d,e] of prof){
   let row=ring(N,a=>{
    let x=w*sw*sin(a), z=(d*sp(cos(a),.93)+e)*sw
    let q=clamp((h-1.556)/.041,0,1)
    let p=yaw([x,(h-1.665),z],rr(turn)*q)
    return add([shift(1.55),1.665+y0,spinal(1.556)], [p[0]+tilt*p[1]*q,p[1]-p[2]*rr(nod)*q,p[2]+p[1]*rr(nod)*q])
   })
   join(prev,row,skin);prev=row
  }
  disk(prev,true,skin)
 }
 // Sample the actual triangles. Lapels, welt pockets, clasps and embroidery use
 // barycentric interpolation, rather than a rectangle hovering over the chest.
 function at(u,y,offset=.002,back=false){
  let i=1
  while(i<rows.length-1&&profile[i].h<y)i++
  let v=clamp((y-profile[i-1].h)/(profile[i].h-profile[i-1].h),0,1)
  let t=N+(back?N*.5-u:u),j=Math.floor(t),l=j%N,r=(l+1)%N,f=t-j
  let a=shape[rows[i-1][l]],b=shape[rows[i-1][r]],c=shape[rows[i][r]],d=shape[rows[i][l]]
  let p=f>=v?add(add(k(a,1-f),k(b,f-v)),k(c,v)):add(add(k(a,1-v),k(d,v-f)),k(c,f))
  return add(p,[sin(t*tau/N)*offset,0,cos(t*tau/N)*offset])
 }
 function panel(points,col,off=.0025,back=false){
  const s=[]
  for(let i=0;i<points.length;i++){
   let [y,l,r]=points[i],steps=1
   if(i){let [b,x,z]=points[i-1];steps=Math.ceil(max(abs(y-b)/.023,abs(l-x)*1.7,abs(r-z)*1.7,1))}
   for(let t=1;t<=steps;t++){
    let [a,b,c]=points[max(i-1,0)],f=t/steps,o=mix(a,y,f)
    let strip=seq(6,j=>pt(at(mix(mix(b,l,f),mix(c,r,f),j/5),o,off,back)))
    if(s.length){
     let tail=s.at(-1)
     for(let j=0;j<5;j++)quad(tail[j],tail[j+1],strip[j+1],strip[j],col)
    }
    s.push(strip)
   }
  }
 }
 function welt(pts,mat,r=.0026,o=.004,back=false){path(pts.map(([x,h])=>at(x,h,o,back)),r,mat,6,Y)}
 function button(x,y,c=brass,s=.009,o=.006){
  let p=at(x,y,o);line(add(p,[0,0,-.005]),add(p,[0,0,.0028]),s,c,8)
 }
 function binding(h,h2,col,off=.004){
  let section=y=>ring(N,(a,j)=>at(j,y,off))
  join(section(h),section(h2),col)
 }


 // Separate skirt and open outer layers for the plain shop forms. Their rings
 // use the same body map, so tilt, stance and the final height warp agree.
 function wrap(list,mat,n,open=0,pleat=0){
  const count=open?n+1:n
  const rs=list.map(([h,w,d,g=open,fold=0])=>seq(count,i=>{
   const a=open?g+(tau-2*g)*i/n:tau*i/n
   const zig=pleat*(i%2?-1:1)*clamp((1.02-h)*5,0,1)
   return pt(fit({h,w:w+zig,d:d+zig,fold},a))
  }))
  for(let j=1;j<rs.length;j++)for(let i=0;i<n;i++){
   const l=(i+1)%count,f=typeof mat==='function'?mat(j,i):mat
   quad(rs[j-1][i],rs[j-1][l],rs[j][l],rs[j][i],f)
  }
  return rs
 }
 if(under){
  const u=under,col=paint(u.color,u.finish||0,u.cloth||0),e=u.tuck?.007:-.012,g=kid?.9:1
  const H0=u.hem,w1=width*g+e,wk=kid?.119:waist+.004,top=u.waist||1.035
  const list=[[H0-.004,u.flare-.01,u.depth-.009],[H0,u.flare,u.depth],[H0+.014,u.flare,u.depth]]
  if(u.kind==='bell')list.push([H0+.05,u.flare+.045,u.depth+.04],[mix(H0,.9,.5),u.flare+.05,u.depth+.04],[mix(H0,.95,.85),w1+.035,.14])
  else if(u.kind==='mermaid')list.push([H0+.17,.15,.13],[.42,.122,.108],[.62,.142,.115])
  else if(u.kind==='tier'){
   const n=u.tiers||3
   for(let k=1;k<=n;k++){
    const y=mix(H0,.95,k/n),w=mix(u.flare,w1,k/n),d=mix(u.depth,.111,k/n)
    list.push([y-.004,w-.012,d-.012]);if(k<n)list.push([y,w+.017,d+.017],[y+.012,w+.016,d+.016])
   }
  }else list.push([mix(H0,.86,.5),mix(u.flare,w1,u.kind==='slim'?.75:.45),mix(u.depth,.113,.45)])
  if(!u.high&&H0<.8)list.push([.862,w1,.112+e])
  list.push([.93,w1-.004,.107+e])
  if(top>.99)list.push([.985,mix(w1,wk+e,.55),.098+e])
  if(top>1.03)list.push([1.035,wk+e+.002,(m?.089:.08)+e])
  if(top>1.05)list.push([top,wk+e+.004,.086+e])
  list.sort((a,b)=>a[0]-b[0])
  const n=u.pleat?40:24
  const rs=wrap(list,(j)=>j===1?tint(col,.6):u.kind==='tier'&&list[j][0]-list[j-1][0]<.012&&j>3?tint(col,.72):col,n,0,u.pleat||0)
  under.list=list
  if(bust)disk(rs[0],false,tint(col,.45))
  const line2=(a0,h0,a1,h1,mat,rr=.003)=>{
   const P=seq(9,i=>{const h=mix(h0,h1,i/8),a=mix(a0,a1,i/8)
    let q=1;while(q<list.length-1&&list[q][0]<h)q++
    const f=clamp((h-list[q-1][0])/(list[q][0]-list[q-1][0]||1),0,1)
    return fit({h,w:mix(list[q-1][1],list[q][1],f)+.003,d:mix(list[q-1][2],list[q][2],f)+.003,fold:0},a)})
   path(P,rr,mat,5,Y);return P
  }
  if(u.front==='button'){for(const p of line2(0,H0+.03,0,.93,tint(col,.7),.002))gem(p,.008,.008,.006,brass,6)}
  if(u.front==='zip')line2(0,H0+.02,0,.95,steel,.0045)
  if(u.front==='slit')line2(0,H0+.004,0,H0+.24,tint(col,.45),.004)
  if(u.front==='wrap'){line2(-.5,H0+.01,.75,.97,tint(col,.6),.004)}
  if(u.belt){
   const b=paint(u.belt,2),y=top-.022
   const lo=wrap([[y-.018,wk+e+.008,.09+e],[y+.02,wk+e+.006,.09+e]],b,24)
   button(0,Math.max(y,1.0),brass,.013,.012+e)
  }
 }
 if(over){
  const c0=paint(over.color,over.finish||0,over.cloth||0),x=m?.02:0,H=over.hem,g=over.gap||.42
  const T=over.cape?[[1.497,.082,.082],[1.476,.163,.1],[1.44,.222,.12],[1.33,.258,.146],[1.15,.274,.163],[.9,.296,.18],[.4,.31,.2]]:
   [[1.495,.088,.079],[1.472,.176,.092],[1.417,.183,.108],[1.35,.175,.122],[1.18,.146,.113],[1.06,.133,.108],[.9,.175,.137],[.4,.205,.172]]
  const at0=h=>{let i=1;while(i<T.length-1&&T[i][0]>h)i++
   const f=clamp((T[i-1][0]-h)/(T[i-1][0]-T[i][0]),0,1)
   return [h,mix(T[i-1][1],T[i][1],f)+x,mix(T[i-1][2],T[i][2],f)+x*.4]}
  const hs=[H-.003,H,H+.014,...T.map(q=>q[0]).filter(h=>h>H+.05)].sort((a,b)=>a-b)
  const list=hs.map((h,i)=>{const q=at0(h);if(!i){q[1]-=.008;q[2]-=.008}
   q.push(g*(h>1.45?.8:1+.35*clamp(1.2-h,0,.8)),over.cape?.004:0);return q})
  const rs=wrap(list,j=>j===1?tint(c0,.6):c0,18,g)
  for(const k0 of [0,18])path(rs.slice(1).map(q=>add(shape[q[k0]],[0,0,.003])),over.fur?.019:.006,over.fur?paint(over.fur,0,1):tint(c0,.8),6,Y)
  if(over.fur)path(rs.at(-1).map(q=>shape[q]),.022,paint(over.fur,0,1),6,Y)
  else path(rs.at(-1).map(q=>shape[q]),.0085,tint(c0,.86),6,Y)
 }

 // A sleeve runs from the actual 14-point armhole through the deltoid and
 // elbow to the same wrist as the hand. The bind edge goes round the axilla.
 const grips={}
 if(bust&&!opt.junior){
  for(let s of [-1,1]){let top=armStart;for(let i=0;i<3;i++){
   let j=s===1?3:13
   for(let g=j;g<j+4;g++)quad(rows[top+i][g],rows[top+i][g+1],rows[top+i+1][g+1],rows[top+i+1][g],profile[top+i+1].fabric)
  }}
 }else for(const s of [-1,1]){
  const place=(x,h,z)=>[x*s+shift(h),y0+h,spinal(h)+z]
  const sw=m?1.014:kid?.955:.96, thick=sw*(opt.puff?1.12:opt.quilt?1.02:bare||opt.sleeveless?.68:race?.744:coat?.877:.792)
  const arm=s===1&&pose!=='waist'||(pose==='waist'&&s===-1)
  let A=[s*shoulder+shift(1.4),y0+(bare?1.39:1.409)+s*shoulder*tilt,spinal(1.408)]
  let B=place(shoulder+.043,s===1?1.136:1.142,-.015),W=place(shoulder+.063,.90,.074)
  let fingers=[-.013*s,-.144,.026]
  if(arm){
   if(pose==='waist'||pose==='hip'||pose==='side'){
    B=place(shoulder+.127,1.163,-.012);W=place(waist+.039,1.083,.07);fingers=[-s*.072,-.062,.043]
   }else if(pose==='pocket'){
    B=place(.273,1.168,-.058);W=place(.166,.984,.081);fingers=[-.048,-.104,.021]
   }else if(pose==='lapel'){
    B=place(.267,1.143,.047);W=place(.126,1.298,.17);fingers=[-.06,.096,-.056]
   }else if(pose==='duffle'){
    B=place(.267,1.124,-.028);W=place(.276,1.033,.177);fingers=[-.027,-.086,.085]
   }else if(pose==='reach'||pose==='run'){
    B=place(.25,1.161,.066);W=place(.271,1.086,.285);fingers=[-.033,-.061,.119]
   }else if(pose==='walk'){
    B=place(.242,1.146,-.031);W=place(.238,.917,.032)
   }else if(pose==='pace'){
    B=place(.274,1.154,-.083);W=place(.28,.913,-.062)
   }
  }
  if(!arm&&/pace|walk|run|step/.test(pose)){
   B=place(shoulder+.033,1.136,.032);W=place(shoulder+.048,.928,.151);fingers=[.008,-.139,.044]
  }
  if(sit){
   B=place(.25,1.11,.029);W=place(.134,1.014,.253);fingers=[-s*.081,-.067,.069]
  }
  if(pose==='back'){
   B=place(.259,1.151,-.098);W=place(.093,1.005,-.178);fingers=[-s*.116,-.042,-.015]
  }
  if(pose==='straight'){
   W=place(.269,.887,s===1?.026:.055);B=place(.261,1.137,-.022)
  }
  // Sleeve length and ease are independent of the trouser rise.
  if(!sit){
   const relax=W[1]<.955
   B[1]-=relax?.045:.017
   if(relax){ W[1]-=.104; W[0]-=s*.012; B[0]-=s*.012 }
   if(pose==='straight'){B[0]=s*.221;W[0]=s*.225}
   if(arm&&pose==='pocket'){W[0]-=.015;W[1]-=.024}
  }
  let hasHandle=({V019:-1,V020:-1,V023:-1,V024:-1,R019:1,R023:-1})[id]===s
  if(options.plain)hasHandle=!!opt.bag&&s===-1
  if(hasHandle&&pose!=='duffle')fingers=[-.006*s,-.105,.024]
  let edge=[]
  for(let [j,i]of [[1,3],[0,3],[0,4],[0,5],[0,6],[0,7],[1,7],[2,7],[3,7],[3,6],[3,5],[3,4],[3,3],[2,3]]){
   edge.push(rows[armStart+j][s===1?i:N-i])
  }
  const cloth0=opt.sleeve?paint(opt.sleeve,outer[3],opt.sleeveCloth!=null?opt.sleeveCloth:outer[4]):outer
  let c=bare||opt.sleeveless?skin:cloth0
  function stitch(f,paint){
   let row=ring(14,(a,i)=>f(a+PI/14,i))
   if(s>0)join(edge,row,paint);else join(row,edge,paint)
   edge=row
  }
  const dz=bare?.99:.91
  // Under a coat or cape the armhole seam takes the outer cloth.
  const real=c;if(over)c=paint(over.color,over.finish||0,over.cloth||0)
  stitch(a=>add(A,[-s*.030*sw*sin(a),-(.076*dz)*sin(a)-.004,.069*thick*cos(a)]),c)
  let t1=norm(sub(B,A)),t2=norm(sub(W,B)),inside=[s,0,0]
  function beam(p,dir,r,d,col,w=0){
   let ax=norm(sub(inside,k(dir,dot(dir,inside))))
   let bx=norm(k(cross(ax,dir),-s))
   stitch(a=>{
    let fl=w*(cos(3*a+.44)+.45*sin(5*a))+1
    return add(p,add(k(ax,-r*sin(a)*fl),k(bx,d*cos(a)*fl)))
   },col)
  }
  // radial frame: by default inner edge points towards the ribs, front is +Z
  let apex=add(A,[s*.008,-.033,.001])
  stitch(a=>add(apex,[-s*.052*thick*sin(a),-(bare?.046:.067)*sin(a),.065*thick*cos(a)]),c)
  if(!over||!over.cape)c=real
  const sleeve=(p,t,r,z,f=.012,mat=c)=>beam(p,t,r*thick,z*thick,mat,bare?0:f)
  sleeve(blend(A,B,.381),t1,.056,.062)
  c=real
  sleeve(blend(A,B,.66),t1,.049,.055,.023)
  if(opt.junior){
   sleeve(blend(A,B,.79),t1,.049,.055,.01,opt.lower?tint(cloth0,.8):trim);disk(edge,s===1,opt.lower?tint(cloth0,.6):trim);continue
  }
  const shortArm=(opt.tee||opt.sleeveless)&&!bare
  if(shortArm&&opt.sleeveless)c=skin
  else if(shortArm){sleeve(blend(A,B,.72),t1,.045,.049,.01,trim);c=skin}
  const bend=norm(add(t1,t2)), deep=dot(t1,t2)<.42
  sleeve(blend(A,B,deep?.76:.825),t1,.043,.048,.027)
  if(!bare&&!deep&&!shortArm)sleeve(blend(A,B,.908),norm(blend(t1,t2,.22)),.048,.053,.053)
  if(opt.glove)c=paint(opt.glove,5)
  sleeve(B,bend,.041,.046,.024)
  if(!bare&&!deep&&!shortArm)sleeve(blend(B,W,.097),norm(blend(t1,t2,.77)),.048,.05,.062)
  sleeve(blend(B,W,deep?.286:.182),t2,.044,.048,.022)
  sleeve(blend(B,W,.42),t2,blouse?.045:.042,blouse?.049:.046,blouse?.07:.021)
  sleeve(blend(B,W,.721),t2,blouse?.042:.036,blouse?.045:.039,blouse?.09:.033)
  if(!bare&&!shortArm){
   let cuff=(design==='boucle'&&!opt.lower)||race?dark:tint(cloth0,.82)
   sleeve(blend(B,W,.815),t2,blouse?.039:.037,blouse?.041:.04,.05)
   sleeve(blend(B,W,.857),t2,.037,.036,.01)
   sleeve(blend(B,W,.88),t2,.037,.036,.01,cuff)
   sleeve(blend(B,W,.964),t2,.036,.035,.01,blouse||design==='suit'?ivory:cuff)
   sleeve(blend(B,W,.978),t2,.021,.024,.01,tint(cuff,.53))
  }
  let f=norm(fingers), palm=opt.glove?c:race&&!opt.sport?dark:skin
  beam(W,t2,.0164*sw,.0215*sw,palm)
  let H=add(W,fingers),M=blend(W,H,.524)
  beam(blend(W,H,.202),norm(add(t2,f)),.0175*sw,.025*sw,palm)
  beam(M,f,.016*sw,.032*sw,palm)
  if(hasHandle){
   const P=add(H,[s*.004,.018,-.009])
   beam(blend(W,H,.81),f,.026,.039,palm)
   beam(H,f,.02,.03,palm)
   grips[s]=P
  }else{
   // A single joined hand. Four softly scalloped fingertips share the
   // knuckle web. Both sides meet along the curved tip, no separate rods.
   let ax=norm(sub(inside,k(f,dot(f,inside)))),bx=norm(k(cross(ax,f),-s))
   for(let u of [.735,.967,1]){
    let tip=u>.8,rad=u===1?.0028:tip?.007:.012
    stitch((a,i)=>{
     let j=i<7?i:13-i, v=(3-j)/3, groove=j%2
     let len=tip?(.004-.007*v*v-.006*groove+.004*v):0
     let x=-.014*(u-.5)*2-(i<7?1:-1)*rad*(1-.2*v*v-.2*groove)
     return add(add(blend(W,H,u),k(f,len)),add(k(ax,x),k(bx,v*(tip?.024:.029)*sw)))
    },palm)
   }
  }
  disk(edge,s===1,palm)
  path([blend(W,M,.37),add(M,[-s*.012,.001,.021]),add(M,[-s*.022,-.018,.026])],[.008,.009,.006],palm,7)
 }

 // Relax just the shoulder cap and chin. Pin edges used by the neckline.
 const smooth=[]
 const upperEdges=shape.map((p,j)=>{let h=p[1]-y0,x=abs(p[0]-shift(h))
  const strength=h>1.239&&h<1.492&&x>.081?clamp((x-.081)/.054,0,1)*(bare?.325:.212):
   h>=1.545&&h<1.641?.32:0
  if(strength)smooth.push([j,strength])
  return strength?new Set():null
 })
 for(let [a,b,c] of faces){upperEdges[a]?.add(b).add(c);upperEdges[b]?.add(a).add(c);upperEdges[c]?.add(a).add(b)}
 for(let pass=0;pass<4;pass++){
  let before=shape.slice()
  for(let [i,f] of smooth){
   let t=[0,0,0],neighbors=upperEdges[i]
   for(let j of neighbors)t=add(t,before[j])
   if(neighbors.size)shape[i]=blend(before[i],k(t,1/neighbors.size),f)
  }
 }
 // Lower silhouette. Shoes include the sole, waist of the last, heel and vamp.
 // A skirt or boot stops the hidden leg at its lining.
 const boot=opt.boot!=null?opt.boot:!opt.sport&&!opt.lower&&/blouse|rib|biker|racing/.test(design)
 const low=design==='swim'
 let ankles=[],yoke=[],bridge=[],tailored=!hem&&!sit&&!bust&&!low&&!under
 if(!bust)for(const s of [-1,1]){
  const x=s*(sit?.079:id==='R024'&&s>0?.068:m?.085:.066),z=sit?.035+s*.028:s*stride*.75-.017
  const foot=[x,0,z],twist=s*(s===1?id==='R024'?.05:.16:.25)
  ankles.push(foot)
  const shoe=low?skin:design==='linen'||design==='trench'||design==='field'?clay:dark
  function toe(n,levels,mat){
   const rs=levels.map(([y,w,d,e])=>ring(n,a=>{
    let widen=1+.105*cos(a)-(dressShoe?.32*max(0,cos(a)):0)
    return add(foot,yaw([sp(sin(a),.81)*w*widen,y+.002*max(0,cos(a)),e+d*sp(cos(a),.86)],twist))
   }))
   connect(rs,mat)
  }
  const dressShoe=under?!opt.boot&&!m:/gala|boucle|tailor/.test(design),long=m?1.07:dressShoe?.93:1
  toe(12,[[.001,.047*long,.113*long,.047],[.018,.049*long,.116*long,.047]],low?skin:sole)
  toe(12,[[.017,.048*long,.115*long,.047],[.039,.047*long,.113*long,.046],[.053,.044*long,.093,.033]],shoe)
  toe(12,[[.051,.044*long,.093,.033],[.076,.039,.065,.008],[.098,.036,.047,-.003]],dressShoe?skin:shoe)
  if(m&&!low&&design!=='linen'){
   for(let j=0;j<3;j++){
    const soleP=u=>add(foot,yaw([u,.088-j*.007,.035+j*.014],twist))
    line(soleP(-.021),soleP(.021),.0026,tint(shoe,1.78),5)
   }
  }
  if(design==='boucle'||design==='gala'||design==='linen'){
   path([add(foot,[-.042,.048,.049]),add(foot,[0,.082,.063]),add(foot,[.042,.048,.049])],.007,design==='boucle'?trim:brass)
  }
  if(design==='gala'||design==='boucle')slab(x,.084,z,.083,.012,.097,dark,10,1,.002)
  let rows=[],stuffs=[]
  let shin=skirt||low||!!under
  const legShade=shin?skin:trouser
  let baseH=boot?(design==='blouse'||opt.boot===2?.368:.175):.078
  let knee=[s*(sit?.093:.071)+hip*.52,sit?.476:.493,(sit?.122:s*stride*.45+.01)+(pose==='step'&&s===1?.028:0)]
  let joint=[s*(m?.074:.072)+hip,y0+.911,a0-.026]
  const lower=add(foot,[0,.084,0])
  const makeLeg=(p,r,d,mat,rot=0,w=0)=>{
   // Pin the front and back fold of each pressed leg to the same
   // meridian from cuff to thigh, including when the knee is bent.
   const pressed=!shin&&mat===legShade&&!race&&design!=='biker'
   const ease=shin?(p[1]<.23?.83:.90):race?.91:1
   rows.push(ring(12,(a,j)=>{
    let ridge=pressed&&j%6===0?.009:0, r0=r*ease
    let side=(d*ease+ridge)*cos(a)*(1+w*sin(3*a))
    return add(p,[r0*sin(a)*(1+w*cos(a*3)),side*sin(rot)+w*.047*sin(a+.27),side*cos(rot)])
   }))
   stuffs.push(mat)
  }
  const ll=(h,r,d,mat,w=0)=>makeLeg(blend(lower,knee,(h-.084)/(knee[1]-.084)),r,d,mat,0,w)
  if(boot&&!opt.short){
   ll(.064,.038,.05,shoe);ll(.113,.039,.047,shoe)
   ll(baseH-.025,design==='blouse'?.051:.043,design==='blouse'?.057:.049,shoe)
   ll(baseH-.008,design==='blouse'?.051:.043,design==='blouse'?.058:.049,tint(shoe,1.33))
   ll(baseH,design==='blouse'?.05:.043,design==='blouse'?.056:.047,shoe)
  }
  if(opt.short&&!shin){
   ll(.07,.029,.036,skin);ll(.154,.028,.033,skin)
   ll(.324,.046,.056,skin);ll(.456,.041,.046,skin)
   ll(.513,.043,.047,skin);ll(.562,.047,.054,skin)
   makeLeg(blend(knee,joint,.19),.052,.059,skin)
   makeLeg(blend(knee,joint,.196),.073,.081,tint(trouser,.7))
   makeLeg(blend(knee,joint,.232),.073,.081,trouser)
   makeLeg(blend(knee,joint,.52),.074,.084,trouser)
  }else if(shin){
   if(!boot){ll(.07,.03,.039,skin);ll(.114,.029,.037,skin)}
   if(baseH<.30){
    ll(.208,.036,.044,skin);ll(.332,.051,.059,skin)
   }
   if(!hem||hem>=.30){
    ll(.411,.047,.053,skin)
    ll(.481,.043,.046,skin);ll(.506,.046,.05,skin)
    ll(.544,.05,.054,skin)
    if(low){
     makeLeg(blend(knee,joint,.44),.065,.073,skin)
     makeLeg(blend(knee,joint,.688),.074,.082,skin)
     makeLeg(blend(knee,joint,.704),.076,.085,outer)
     makeLeg(blend(knee,joint,.85),.078,.091,outer)
     makeLeg(joint,.072,.08,outer)
    }else ll(.61,.06,.071,skin)
   }
  }else{
   let broad=design==='trench'?.96:design==='biker'?.78:race?.754:.89
   let h=boot?.153:.083
   ll(h-.007,.04,.045,shoe);ll(h,.057*broad,.067*broad,tint(legShade,.62))
   ll(h+.015,.058*broad,.066*broad,legShade,.016)
   ll(h+.049,.053*broad,.06*broad,legShade,.061)
   ll(h+.084,.057*broad,.068*broad,legShade,.049)
   ll(.327,.061*broad,.071*broad,legShade,.016)
   ll(.406,.059*broad,.068*broad,legShade,.018)
   ll(.429,.061*broad,.072*broad,legShade,.071)
   ll(.453,.057*broad,.071*broad,legShade,.047)
   if(sit){
    makeLeg(knee,.065,.081,legShade,.55,.033)
    makeLeg(blend(knee,joint,.128),.069,.085,legShade,1.06,.046)
    makeLeg(blend(knee,joint,.32),.078,.086,legShade,1.38,.025)
    makeLeg(blend(knee,joint,.77),.083,.104,legShade,1.375,.018)
    makeLeg(joint,.084,.11,legShade,1.31)
   }else{
    ll(.488,.062*broad,.074*broad,legShade,.032)
    makeLeg(blend(knee,joint,.066),.062*broad,.073*broad,legShade,0,.054)
    makeLeg(blend(knee,joint,.14),.063*broad,.072*broad,legShade,0,.031)
    makeLeg(blend(knee,joint,.42),.064,.076,legShade)
    }
  }
  if(!shin&&!sit){
    if(!coat){
     makeLeg(blend(knee,joint,.705),.071,.084,legShade)
     if(tailored){
      // Weld both inseams to one shared saddle. Outside arcs become a
      // single 12-point band all the way up to the inside of the tunic.
      const cap=seq(12,(j,a)=>{
       let l=s>0?j:(12-j)%12
       if(l===0||l>=6){
        if(bridge[l]==null)bridge[l]=pt([hip,.866-.052*abs(sin(a)),-.022+.095*cos(a)])
        if(l<=6)yoke[j]=bridge[l]
        return bridge[l]
       }
       return yoke[j]=pt([hip+.151*sin(a),.866-.008*sin(a),-.022+.095*cos(a)])
      })
      rows.push(cap);stuffs.push(legShade)
     }else makeLeg(joint,.079,.104,legShade)
    }
  }
  // Keep both legs inside the separate skirt, whatever the stride.
  if(under)for(let ring of rows)for(let idx of ring){
   const p=shape[idx],h=p[1],q=under.list;if(h<q[0][0]-.1)continue
   let i=1;while(i<q.length-1&&q[i][0]<h)i++
   const f=clamp((h-q[i-1][0])/(q[i][0]-q[i-1][0]),0,1),W=mix(q[i-1][1],q[i][1],f)-.016,D=mix(q[i-1][2],q[i][2],f)-.016
   const x=shift(h),z=spinal(h)-.011,rr2=hypot((p[0]-x)/W,(p[2]-z)/D),keep=mix(1,min(1,.93/rr2),clamp((h-q[0][0]+.1)/.09,0,1))
   p[0]=mix(x,p[0],keep);p[2]=mix(z,p[2],keep)
  }
  // Correct the inside of a bent trouser leg, following the coat lining.
  if(hem)for(let ring of rows)for(let idx of ring){
   const p=shape[idx],dy=p[1]-hem
   if(dy<-.113)continue
   let x=shift(hem),z=spinal(hem)-.011
   let margin=design==='blouse'?.044:coat?.046:.025
   let radius=hypot((p[0]-x)/(flare-margin),(p[2]-z)/(profile[1].d-margin))
   let keep=mix(1,min(1,.985/radius),clamp((dy+.113)/.103,0,1))
   p[0]=mix(x,p[0],keep);p[2]=mix(z,p[2],keep)
  }
  for(let j=1;j<rows.length;j++)join(rows[j-1],rows[j],stuffs[j])
  if(!tailored)disk(rows.at(-1),true,legShade)
 }
 if(tailored){
  let upperWaist=loop([hip,.916,-.021],.149,.096,12)
  join(yoke,upperWaist,trouser)
  if(race){
   // Connect the rise of the racing suit directly into its chest panel.
   // 12 lower and 20 upper spokes, every perimeter edge used exactly once.
   const b=rows[0]
   let i=0,j=0
   while(i<12||j<N){
    if((i+1)*N<=(j+1)*12){
     tri(upperWaist[i%12],upperWaist[(i+1)%12],b[j%N],outer);i++
    }else{tri(upperWaist[i%12],b[(j+1)%N],b[j%N],outer);j++}
   }
  }else join(upperWaist,loop([hip,.974,-.018],.14,.092,12),trouser)
 }else if(!hem&&!bust&&!low&&!under){
  let h=sit?.464:.83,rz=sit?.149:.115,levels=sit?[[.002,.69],[.057,.967],[.113,1],[.181,.98]]:[[0,.62],[.038,.905],[.10,1],[.154,.944],[.2,.832]]
  connect(levels.map(([dh,q])=>loop([hip,h+dh,a0-(sit?0:.021)],(sit?.148:.153)*q,rz*q,16,.83)),trouser)
 }
 if(sit){
  // The lower cube in this niche has its own decor. Keep the seat inboard.
  let c=paint('#69372b',2),w=paint('#523529',0,5)
  slab(.033,.403,-.16,.327,.042,.321,w,12,.24)
  slab(.033,.439,-.16,.325,.032,.319,c,12,.31)
  for(let s of [-1,1]){
   line([.02+s*.161,-.079,-.009],[.024+s*.141,.42,-.032],.013,brass)
   line([.028+s*.135,-.079,-.291],[.024+s*.147,.92,-.348],.013,w)
  }
  slab(.025,.619,-.35,.336,.308,.041,c,12,.21)
 }
 // Circular base, key line, aluminium inset and a lateral ankle pin.
 const plateStart=shape.length
 const riser=options.rise||0
 const br=options.window?.245:pose==='straight'?.157:sit?.157:.156
 let stand=[0,0,0]
 if(riser>.001){
  slab(0,-riser,0,br*1.91,riser,br*1.91,paint(m?'#716456':'#ccbaa0',3),24,1,.004)
 }
 slab(0,0,0,2*br,.012,2*br,metal,24,1,.003)
 slab(0,.0117,0,br*1.92,.004,br*1.92,paint('#a79d91',3),20,1,.001)
 if(!bust){
  let s=ankles[stride>0?1:0],p=[s[0]+Math.sign(s[0])*.044,.012,s[2]-.015]
  let a=add(p,[0,.126,0])
  line(p,a,.007,metal,8);line(a,[s[0],.138,s[2]],.006,metal,8)
 }else{
  line(stand,[0,.996,0],.014,brass,12);line([0,.897,0],[0,.983,0],.034,dark,12)
 }

 const baseVerts=shape.length-plateStart
 // Garment construction. Placket, arm trim, welt and piping use the surface
 // parameter around the torso. In particular there is no free white triangle.
 // Sweep a ribbon over actual boundary vertices (including the shoulder
 // seam), then out along the back. This also follows an uneven shoulder.
 function shoulderLine(s,width=.006){
  const p=[]
  for(let j=0;j<7;j++){
   const u=s*(2.73+(j/6)*4.54)
   let a=at(u,1.467,0),n=[s*.24,.86,.77*cos(PI*j/6)]
   p.push(add(a,k(norm(n),width)))
  }
  return p
 }
 function lace(a,b,c,d,col,r=.0022){
  let n=max(2,Math.ceil(abs(d-b)/.036)+1)
  welt(seq(n,j=>[mix(a,c,j/(n-1)),mix(b,d,j/(n-1))]),col,r)
 }
 const rowBtns=(x,arr,col,size)=>arr.forEach(h=>button(x,h,col,size))
 if(opt.trims){
  const t=opt.trims
  if(t.crew)binding(1.488,1.51,tint(outer,.82),.005)
  if(t.high)binding(1.488,1.553,tint(outer,.9),.009)
  if(t.round)for(const q of [-1,1])panel([[1.4,q*1.2-.3,q*1.2+.3],[1.46,q*1.3-1,q*1.3+1],[1.503,q*1.45-1.35,q*1.45+1.35]],tint(ivory,1),.012)
  if(t.fold)for(const q of [-1,1])panel([[1.399,1.56*q-.05,1.56*q+.05],[1.469,1.09*q-.59,1.09*q+.59],[1.503,1.13*q-.9,1.13*q+.9]],tint(outer,1.16),.009)
  if(t.fur){binding(1.44,1.53,paint(t.fur,0,1),.024)}
  if(t.placket){const y=opt.top||.86;lace(0,Math.max(y+.02,under&&under.tuck?1.04:0),0,1.485,tint(outer,.7),.0031)
   const a=Math.max(y+.06,under&&under.tuck?1.07:0),n=t.placket;rowBtns(0,seq(n,i=>mix(a,1.4,n>1?i/(n-1):.5)),t.wood?clay:pearl,t.wood?.0105:.0072)}
  if(t.zip)lace(t.zip===2?.9:0,.96,t.zip===2?-.5:0,1.47,steel,.0045)
  if(t.hooks){for(const q of [-1,1])lace(q*.9,1.01,q*1.25,1.29,tint(outer,.75),.003);rowBtns(0,seq(6,i=>1.02+i*.047),steel,.0068)
   binding(1.293,1.31,tint(outer,.78),.004)}
  if(t.straps)for(const q of [-1,1]){const pair=b=>seq(6,j=>at(q*(2+.1*j),1.31+.029*j,.005,b));path([...pair(false),...shoulderLine(q,.005),...pair(true).reverse()],t.straps,tint(outer,.92),6)}
  if(t.bib){panel([[1.03,-1.5,1.5],[1.2,-1.5,1.5],[1.36,-1.15,1.15]],paint(t.bib),.008)
   for(const q of [-1,1])path([at(q*1.1,1.35,.009),at(q*1.7,1.42,.009),...shoulderLine(q,.007)],.008,paint(t.bib))}
  if(t.pockets)for(const q of [-1,1])panel([[.89,q*1.75-.75,q*1.75+.75],[.985,q*1.75-.75,q*1.75+.75]],tint(outer,.84),.005)
  if(t.bow){const p=at(0,1.45,.012);for(const q of [-1,1]){gem(add(p,[q*.03,0,.004]),.028,.019,.012,trim,8);path([p,add(p,[q*.02,-.06,.01]),add(p,[q*.03,-.12,.006])],.0075,trim,6)}}
  if(t.belt)binding(1.045,1.088,paint(t.belt,2),.007)
 }
 if(opt.bareTrim===0&&design==='cable'){}
 else if(opt.shirt&&!bust){
  binding(1.492,1.529,tint(outer,.84),.006)
  for(let k of [-1,1])panel([[1.399,1.56*k-.05,1.56*k+.05],[1.469,1.09*k-.59,1.09*k+.59],[1.503,1.13*k-.9,1.13*k+.9]],tint(outer,1.14),.006)
  lace(0,.837,0,1.492,tint(outer,.74),.0031)
  rowBtns(0,[.93,1.051,1.161,1.279,1.387],pearl,.0064)
  lace(-2.281,1.239,-1.13,1.239,tint(outer,.76),.0037)
 }else if(/tailor|trench|ulster|suit|linen|biker/.test(design)){
  let inner=opt.inner?paint(opt.inner,0,3):design==='ulster'?paint('#664341',0,3):design==='biker'?paint('#a3917f',0,3):
   design==='trench'?paint('#644230',0,3):design==='tailor'?paint('#a1b3c0',5):
   design==='linen'?paint('#a3795b',0,3):paint('#e3e6e4',4)
  let base=design==='suit'?1.175:design==='biker'?1.237:design==='linen'?1.16:1.19
  let lap=tint(outer,design==='biker'?1.22:design==='tailor'||design==='ulster'?1.5:.82)
  panel([[base,-.15,.15],[1.351,-.72,.72],[1.457,-1.12,1.12],[1.506,-1.62,1.62]],inner,.0032)
  for(let s of [-1,1]){
   const piece=(list,c,h)=>panel(list.map(([y,l,r])=>s>0?[y,l,r]:[y,-r,-l]),c,h)
   piece([[base-.044,0,.05],[1.34,.56,1.46],[1.411,.845,2.06],[1.425,.929,1.375]],lap,.0065)
   piece([[1.402,.93,1.185],[1.446,.95,1.95],[1.49,1.09,2.23],[1.5,1.35,1.92]],lap,.007)
   lace(0,base-.038,s*.98,1.425,tint(outer,1.29),.00265)
   if(!bust&&!sit)lace(s*1.46,.969,s*2.68,1.006,tint(outer,.67),.0045)
  }
  if(design==='trench'||design==='linen')binding(1.5,1.534,inner,.004)
  if(design==='tailor'){binding(1.502,1.526,tint(inner,.8),.004);button(0,1.416,brass,.009)}
  if(design==='suit'){
   panel([[1.175,-.085,.085],[1.225,-.29,.29],[1.427,-.14,.14],[1.469,-.38,.38],[1.486,-.175,.175]],trim,.008)
   lace(-2.28,1.3,-1.39,1.287,ivory,.004)
  }
  if(coat){
   binding(1.033,1.081,design==='trench'?tint(outer,.73):outer)
   for(let s of [-1,1])rowBtns(s*.748,[1.183,1.302],design==='ulster'?brass:clay,.01)
   lace(.49,hem+.022,.56,1.067,tint(outer,.6),.0034)
   if(design==='trench'){
    button(-.29,1.055,brass,.022,.009);button(-.29,1.055,clay,.013,.012)
    panel([[.85,-1.01,-.57],[1.04,-.31,.08]],tint(outer,.93),.009)
   }
   if(design==='ulster')binding(1.495,1.555,opt.inner?inner:paint('#804241',0,3),.011)
  }else if(design==='biker'){
   lace(.023,.948,0,1.211,steel,.004);binding(.945,.98,dark);button(0,1.215,steel,.009)
  }else rowBtns(.014,design==='suit'?[1.04,1.121]:[1.11],design==='linen'?clay:metal,.0095)
 }else if(design==='boucle'||blouse){
  lace(0,blouse?1.077:.997,0,1.49,blouse?tint(outer,.88):trim,.006)
  rowBtns(.004,[1.113,1.207,1.301,1.395],blouse?pearl:brass,.0084)
  if(blouse){
   for(let s of [-1,1])panel([[1.377,s*1.2-.032,s*1.2+.032],[1.46,s*.87-.74,s*.87+.74],[1.51,s*1.21-1.029,s*1.21+1.029]],paint('#dcd1c3'),.007)
   binding(1.025,1.066,tint(trim,.77));button(.08,1.048,brass,.014)
  }else{
   binding(.981,1.012,trim);binding(1.486,1.503,trim)
   for(let s of [-1,1]){
    lace(1.06*s,1.237,2.28*s,1.237,trim,.0056)
    lace(1.19*s,1.069,2.74*s,1.08,trim,.005)
    button(1.71*s,1.224,brass,.009)
   }
  }
 }else if(design==='gala'){
  if(!opt.lower)binding(1.065,1.089,paint('#978565',3))
  for(let s of opt.lower?[]:[-1,1]){
    let pair=b=>seq(7,j=>at(s*(2.115+.095*j),1.304+.025*j,.005,b))
    path([...pair(false),...shoulderLine(s,.005),...pair(true).reverse()],.0054,outer,6)
   }
  if(!opt.lower)for(let j=-3;j<=3;j++)gem(at(j*.386,1.471+.0017*j*j,.006),.006,.006,.005,pearl,6)
 }else if(design==='rib'||design==='cable'){
  let hi=design==='rib'
  if(!opt.plain)binding(1.481,hi?1.559:1.524,tint(outer,.87),.01)
  if(hi){
   binding(1.034,1.102,trim)
   for(let h of [1.044,1.09])lace(-.38,h,.38,h,brass,.0044)
   for(let x of [-.38,.38])lace(x,1.044,x,1.09,brass,.0042)
  }else if((!under||!under.tuck)&&!opt.plain)binding(opt.top?opt.top+.009:.938,opt.top?opt.top+.052:.981,tint(outer,.87))
 }else if(opt.sport){
  const ink=tint(outer,.62)
  binding(1.49,1.51,ink)
  if(opt.zip){
   binding(1.493,1.549,tint(outer,.78),.009)
   lace(0,1.005,0,1.532,steel,.0034)
   button(0,1.45,steel,.008)
   for(let s of [-1,1])lace(s*1.22,1.068,s*2.27,1.191,ink,.0027)
  }else{
   for(let s of [-1,1])panel([[1.059,3*s-.12,3*s+.12],[1.157,2.91*s-.14,2.91*s+.14],[1.289,s*2.44-.18,s*2.44+.18]],tint(outer,.76),.003)
  }
  binding(.972,1.01,tint(trouser,.83),.004)
 }else if(race){
  binding(1.022,1.073,dark)
  binding(1.493,1.535,dark,.008)
  lace(0,1.076,0,1.499,dark,.006)
  for(let s of [-1,1]){
   panel([[1.079,1.93*s-.16,1.93*s+.16],[1.28,s*2.29-.33,s*2.29+.33],[1.448,s*2.49-.312,s*2.49+.312]],dark,.004)
   lace(s*1.186,1.42,s*2.41,1.374,ivory,.0053)
  }
  button(0,1.045,steel,.019)
 }else if(design==='field'){
  binding(1.479,1.538,tint(outer,.77),.009)
  for(let s of [-1,1])for(let h of [.893,1.199]){
   let l=s*1.68-.825,r=s*1.68+.825
   panel([[h,l+.151,r-.151],[h+.014,l,r],[h+.109,l,r]],tint(outer,.87),.004)
   panel([[h+.084,l,r],[h+.118,l,r]],tint(outer,1.1),.007)
   button(1.68*s,h+.095,brass,.0065,.009)
  }
  lace(0,.857,0,1.48,tint(outer,.68),.0045);rowBtns(0,[.967,1.113,1.259,1.366],brass,.0065)
 }else if(low){
  for(let s of [-1,1])path([at(2.23*s,1.306,.005),at(2.33*s,1.41,.008),...shoulderLine(s),at(2.32*s,1.41,.008,true),at(2.22*s,1.29,.004,true)],.012,outer)
  lace(-2.7,1.287,2.7,1.134,trim,.012);binding(.96,.991,trim)
 }
 // Leather accessories. Their anchor follows the fitted arm, not the nominal box.
 function bag(p,w,h,d,leather,kind,handle=0){
  const [x,y,z]=p
  const small=kind==='pearl', f=kind==='sport'?.72:small?.48:.32
  if(kind==='tote'||kind==='bucket'||kind==='sport'){
   const plan=kind==='bucket'?[[0,.78],[.04,.9],[.23,1],[.75,.99],[.91,.85],[1,.9]]:
     kind==='sport'?[[0,.69],[.08,.88],[.36,1],[.62,1],[.92,.83],[1,.58]]:
     [[0,.83],[.08,.86],[.895,1],[1,.985]]
   connect(plan.map(([v,b])=>loop([x,y+h*v,z],w*.5*b,d*.5*b,12,kind==='bucket'?.81:f)),leather)
  }else slab(x,y,z,w,h,d,leather,12,f,min(.028,h*.15))
  if(kind==='sport'){
   for(let s of [-1,1])path([[x+w*.235*s,y+.02,z+d*.414],[x+w*.235*s,y+h*.39,z+d*.489],[x+w*.235*s,y+h*.73,z+d*.455],[x+w*.235*s,y+h*.938,z+d*.27]],.005,clay,6)
  }else if(kind!=='bucket'){
   slab(x,y+h*.46,z+d*.458,w*.95,h*.435,.014,tint(leather,1.16),10,.31,.003)
   line([x,y+h*.5,z+d*.47],[x,y+h*.5,z+d*.57+.008],small?.008:.011,metal)
  }else{
   slab(x,y+h*.9,z,w*1.04,.014,d*1.025,tint(leather,.79),12,.7)
   path([[x-.045,y+h*.95,z+d*.51],[x,y+h*.85,z+d*.58],[x+.012,y+h*.32,z+d*.55]],.003,brass)
  }
  if(handle){
   let u=y+h
   const arch=seq(9,(j,a)=>[x-w*.31*cos(j*PI/8),u-.009+(handle+.01)*sin(j*PI/8),z])
   path(arch,small?.004:.007,small?brass:leather,6)
   if(small)for(let p of arch)gem(p,.008,.008,.008,pearl,5)
  }
 }
 const caseStart=shape.length
 if(!options.plain||opt.bag){
 if(!bust&&Object.keys(grips).length){
  const clutch=opt.bag==='ring'?[.17,.15,.07,paint('#d7bd86',2),'shoulder',.06]:[.2,.17,.1,paint('#594132',2),'tote',.095]
  let p=grips[1]||grips[-1],detail=({
   V019:[.22,.187,.113,clay,'tote',.097],V020:[.157,.096,.055,dark,'pearl',.078],
   V023:[.213,.153,.099,clay,'tote',.105],V024:[.158,.18,.135,clay,'bucket',.125],
   R019:[.253,.189,.147,clay,'sport',.085],R023:[.228,.213,.119,paint('#77654a',0,4),'sport',.143]})[id]
  bag(add(p,[0,-(detail||clutch)[1]-(detail||clutch)[5],0]),...(options.plain?clutch:detail))
 }
 if(options.plain){}else if(id==='V021'||id==='V022'){
  let pink=id==='V021',side=pink?1:-1, x=side*.174
  let c=pink?paint('#422534',2,7):clay
  bag([x,.859,.127],.159,.128,.076,c,'shoulder')
  path([[x-side*.039,.97,.148],at(side*2.78,1.16,.014),at(side*2.72,1.278,.009),at(side*2.67,1.35,.01),at(side*2.75,1.41,.008),at(side*2.73,1.444,.008),...shoulderLine(side,.0055),at(side*2.76,1.417,.009,true),[side*.186,1.28,-.036],[x,1.126,.006],[x,.965,.117]],pink?.0054:.007,pink?brass:clay)
 }else if(id==='R021'){
  bag([.017,1.009,-.183],.261,.358,.134,clay,'sport')
  for(let s of [-1,1])path([[s*.109,1.341,-.18],at(2.86*s,1.423,.015,true),...shoulderLine(s,.011).reverse(),at(s*2.88,1.392,.017),[s*.182,1.238,.075],[s*.18,1.159,-.058],[s*.096,1.116,-.178]],.012,clay,6)
 }else if(id==='R022'){
  let x=-.168
  bag([x,.046,.123],.127,.492,.137,clay,'travel',.047)
  for(let a of [-1,1])for(let b of [-1,1])gem([x+.041*a,.023,.123+b*.044],.018,.026,.021,dark,6)
 }else if(sit){
  bag([.226,.002,-.037],.122,.374,.197,clay,'case',.047)
 }else if(id==='R024'){
  panel([[1.068,2.06,2.7],[1.299,-.43,.19],[1.456,-2.62,-1.94]],dark,.006)
  bag([.075,1.124,.144],.178,.122,.066,dark,'satchel')
 }

 }
 // One continuous warp is shared by the pattern, lining, lapels, bags and
 // their piping. The footwear and the seated contact plane stay registered.
 const landmarks=sit?[[0,0],[.88,.88],[1.27,1.265],[1.49,1.478],[1.561,1.57],[1.78,1.78]]:
  [[0,0],[.10,.10],[.49,.544],[.856,.947],[.98,1.065],[1.065,1.126],[1.18,1.207],[1.35,1.342],[1.49,1.478],[1.56,1.569],[1.78,1.78]]
 function elevate(h){
  for(let i=1;i<landmarks.length;i++){
   let [x,y]=landmarks[i], [a,b]=landmarks[i-1]
   if(h<=x)return mix(b,y,(h-a)/(x-a))
  }
  return h
 }
 const stageMark=options.height||(kid?1.23:1.78)
 const lateral=options.widthScale||1
 const canonical=bust||pose==='neck'?1.58:sit?1.445:1.78
 // Stage elevation is measured to the top of the original riser. The plate sits
 // on it. Shift the dressed form by the plate thickness, keeping its height.
 for(let i=0;i<shape.length;i++){
  let p=shape[i]
  if((i<plateStart||i>=plateStart+baseVerts)&&!(i>=caseStart&&(sit||id==='R022'))){
   const h=p[1]-y0
   if(h>.099) p[1]=y0+elevate(h)
   if(h>1.56&&!neck) p[1]=y0+1.78-(1.78-p[1]+y0)*.982
  }
  if(i<plateStart){
   if(i>=caseStart&&(id==='R022'||sit))p[1]-=riser+(sit?.002:0)
   else if(p[1]<0)p[1]=-riser
   else p[1]=.015+p[1]*(1-.015/1.78)
  }
  if(bust&&i>=plateStart&&i<plateStart+baseVerts&&p[1]>.68)p[1]=elevate(p[1])
  if(options.height||kid){
   const gain=stageMark/canonical
   shape[i]=[p[0]*gain*lateral,p[1]*gain,p[2]*gain*lateral]
  }
 }
 // Rigid datum: retain the former crown height for each installed pose.
 // A change to pitch, neck length or a stand cannot accidentally lift the feet.
 const targetY=options.height||oldTops[id]
 const headY=shape.reduce((t,p)=>max(t,p[1]),-1)
 for(let p of shape)if(p[1]>.12)p[1]=.12+(p[1]-.12)*(targetY-.12)/(headY-.12)
 const normals=shape.map(()=>[0,0,0])
 for(const [a,b,c] of faces){
  const n=norm(cross(sub(shape[b],shape[a]),sub(shape[c],shape[a])))
  for(let j of [a,b,c])normals[j]=add(normals[j],n)
 }
 const info={id,shape,faces,normals:normals.map(norm)}
 if(faces.length>=6000||!shape.every(p=>p.every(Number.isFinite)))throw Error('mannequin26 geometry '+id+' '+faces.length)
 return info
}
// A bounded edge contraction. We key this on actual projected displacement,
// not a camera distance or a nominal LOD. Every retained corner has an original
// witness. Collapsed faces map continuously to their remaining edges.
function levelsOf(g,overview){
 const pos=g.shape,tri=g.faces,adj=pos.map(()=>[])
 for(const [a,b,c] of tri){adj[a].push(b,c);adj[b].push(a,c);adj[c].push(a,b)}
 const labels=new Map(),vtx=new Map(),points=[]
 let label=0
 for(let f of tri)if(!labels.has(f[3]))labels.set(f[3],label++)
 // The largest upstairs collection is only 12–15 pixels tall in a floor view.
 // Keep its last contraction below one pixel, even on the return trip.
 const scales=overview?[0,.015,.039,.085,.106]:[0,.015,.039,.085]
 return scales.map(e=>{
  const link=new Int32Array(pos.length).fill(-1)
  let dev=0
  for(let j=0;j<pos.length;j++){
   if(link[j]!==-1)continue
   link[j]=j
   if(!e)continue
   const p=pos[j],walk=[j]
   for(let i=0;i<walk.length;i++)for(let u of adj[walk[i]]){
    if(link[u]!==-1)continue
    let a=pos[u],dx=a[0]-p[0],dy=a[1]-p[1],dz=a[2]-p[2],d=dx*dx+dy*dy+dz*dz
    if(d<=e*e){link[u]=j;walk.push(u);dev=max(dev,d)}
   }
  }
  const buf=[]
  for(const [j,k,l,c]of tri){
   let a=link[j],b=link[k],d=link[l]
   if(a===b||a===d||b===d)continue
   let m=labels.get(c)
   for(let q of [a,b,d]){
    let key=q*label+m,index=vtx.get(key)
    if(index===undefined){index=points.length;points.push([pos[q],g.normals[q],c]);vtx.set(key,index)}
    buf.push(index)
   }
  }
  return {points,indices:buf,dev:sqrt(dev)}
 })
}
// One opaque shader for plaster, satin, knit, boucle, hide and spun metal.
// Spatial filtering suppresses the weave below two screen pixels and leaves
// the broad folds in the geometry. All hues are specified in display sRGB.
const vertexShader=[
 'attribute vec3 albedo, weft; attribute vec2 fabric; varying vec3 vN,vP,vC; varying vec2 vF;',
 'void main(){vN=normalMatrix*normal;vP=weft;vF=fabric;vC=albedo;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
].join('\n')
const fragmentShader=[
 'varying vec3 vN,vP,vC; varying vec2 vF; uniform float room;',
 'float sat(float f){return clamp(f,0.,1.);}',
 'void main(){',
 ' vec3 n=normalize(vN);vec3 key=normalize(vec3(-.46,.52,.74));',
 ' float a=dot(key,n),up=dot(n,vec3(.05,.815,.55));',
 ' float rim=pow(1.-abs(n.z),3.0),hi=max(0.,dot(n,normalize(key+vec3(0.,0.,1.))));',
 ' float light=.747+.228*a+.089*up+.048*max(0.,-n.x);',
 ' vec3 p=vP;float u=p.x+.6*p.z,v=p.y,finish=vF.x,design=vF.y;',
 ' float pp=length(fwidth(p));float weave=1.;',
 ' float amount=1.-smoothstep(.002,.008,pp);',
 ' if(design>8.5){float far=1.-smoothstep(.008,.022,pp);',
 '   if(design<9.5){float b=abs(sin(v*46.));weave*=1.+far*(.13*b-.36*pow(1.-b,5.));}',
 '   else if(design<10.5)weave*=1.-far*.2*pow(abs(cos(u*70.)),6.);',
 '   else if(design<11.5)weave*=1.-far*(.2*smoothstep(.6,.8,abs(sin(u*48.)))+.2*smoothstep(.6,.8,abs(sin(v*48.)))-.1);',
 '   else weave*=1.-far*.34*smoothstep(-.1,.1,sin(v*110.));',
 ' }else if(design>.5&&amount>.0){',
 '   float stripe=cos(u*488.0);float tile=sin(v*559.0)*sin(u*629.0);',
 '   if(design<1.5)weave+=amount*(.046*tile+.059*stripe*cos(v*215.)+.017*sin(u*151.));',
 '   else if(design<2.5)weave+=amount*(.06*cos(u*214.+.95*sin(v*108.))+.034*stripe+.03*tile);',
 '   else if(design<3.5)weave+=amount*(.106*stripe+.018*tile);',
 '   else if(design<4.5)weave+=amount*(.046*tile+.024*sin((u+v)*383.));',
 '   else if(design<5.5)weave+=amount*(.088*pow(.5+.5*cos(u*335.),4.)-.02);',
 '   else if(design<6.5)weave+=amount*(.025*cos((u+v)*633.));',
 '   else if(design>7.5)weave+=amount*(.059*sin((u-v*.71)*1040.)+.034*tile);',
 '   else weave-=amount*.18*pow(max(abs(sin((u+v)*83.)),abs(sin((u-v)*83.))),12.);',
 ' }',
 ' float soft=1.-smoothstep(.001,.0038,pp);',
 ' if(soft>0. && (finish<.5 || (finish>1.5 && finish<2.5))){',
 '   float fibre=sin(1391.*u+sin(512.*v))*cos(v*1259.+.79*sin(350.*u));',
 '   weave+=soft*(.036*fibre+.013*sin(2037.*u-432.*v));',
 ' }',
 ' vec3 col=vC*light*weave;float spec=.017*pow(hi,6.)+.023*rim;',
 ' if(finish>.5&&finish<1.5)spec+=.07*pow(hi,20.)+.025*rim;',
 ' if(finish>1.5&&finish<2.5)spec+=.14*pow(hi*weave,32.)+.032*rim;',
 ' if(finish>2.5&&finish<3.5){float r=reflect(vec3(0.,0.,-1.),n).y;col=vC*(.70+.16*up+.29*smoothstep(-.35,-.22,r)+.14*cos(14.*r));spec=.35*pow(hi,18.)+.17*rim;}',
 ' if(finish>4.5&&finish<5.5)spec+=.112*pow(hi,11.)+.041*rim;',
 ' if(finish>5.5)spec+=.048*pow(hi,23.);',
 ' col=(col+spec*vec3(1.,.978,.935))*room;',
 ' gl_FragColor=vec4(pow(clamp(col,vec3(0.),vec3(1.)),vec3(2.2)),1.);',
 ' #include <encodings_fragment>',
 '}'
].join('\n')
function assemble(T,records){
 let positions=[],normals=[],colors=[],fabrics=[],weft=[],count=0
 const lib=new Map(), catalogue=[]
 for(let r of records){
  const key=JSON.stringify([r.id,r.rise,r.height,r.colors,r.window,r.plain,r.widthScale,r.option])
  if(!lib.has(key))lib.set(key,levelsOf(pattern(r.id,r),!!r.option))
  let levels=lib.get(key),index=positions.length/3
  let box=new T.Box3(),v=new T.Vector3()
  for(let [p,n,c]of levels[0].points){
   let world=add(r.at,yaw(p,r.angle))
   positions.push(...world);weft.push(...p);normals.push(...yaw(n,r.angle));colors.push(c[0],c[1],c[2]);fabrics.push(c[3],c[4])
   box.expandByPoint(v.fromArray(world))
  }
  const group=levels.map(l=>({d:l.dev,ix:Uint32Array.from(l.indices,j=>j+index)}))
  count+=group[0].ix.length
  catalogue.push({id:r.id,slot:r.slot,box,base:r.at,angle:r.angle,group,lod:-1})
 }
 const attr=(a,n)=>new T.Float32BufferAttribute(a,n)
 const geo=new T.BufferGeometry(), indices=new T.BufferAttribute(positions.length/3>65534?new Uint32Array(count):new Uint16Array(count),1)
 indices.setUsage(T.DynamicDrawUsage);geo.setIndex(indices)
 geo.setAttribute('position',attr(positions,3));geo.setAttribute('normal',attr(normals,3))
 geo.setAttribute('weft',attr(weft,3))
 geo.setAttribute('albedo',attr(colors,3));geo.setAttribute('fabric',attr(fabrics,2))
 const mat=new T.ShaderMaterial({vertexShader,fragmentShader,side:T.DoubleSide,uniforms:{room:{value:1}},extensions:{derivatives:true},toneMapped:false})
 const mesh=new T.Mesh(geo,mat);mesh.name='ANS · Mannequin26';mesh.frustumCulled=false;mesh.userData.forms=catalogue
 const vp=new T.Matrix4(),fr=new T.Frustum()
 const stats={visible:0,tri:0,calls:0,errorPx:0,lods:[]}
 function update(cam,pixels,force=false,width=0){
  mesh.updateWorldMatrix(true,false);vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(mesh.matrixWorld);fr.setFromProjectionMatrix(vp)
  const p=cam.projectionMatrix.elements
  const scale=cam.isOrthographicCamera&&pixels>0?.5*max(pixels*abs(p[5]),width*abs(p[0])):Infinity
  let change=force
  for(let r of catalogue){
   let n=-1
   if(fr.intersectsBox(r.box)){
    n=0
    if(!force)for(let i=1;i<r.group.length;i++){
     // Hysteresis to avoid toggling at the zoom boundary.
     const limit=i===4?(r.lod===4?.98:.9):(i<=r.lod?1.78:1.53)
     if(scale*r.group[i].d<limit)n=i
    }
   }
   if(n!==r.lod)change=true
   r.lod=n
  }
  if(!change){
   if(stats.visible)stats.errorPx=catalogue.reduce((s,r)=>r.lod>0?max(s,scale*r.group[r.lod].d):s,0)
   return
  }
  let offset=0,shown=0,d=0,lods=Array(catalogue[0].group.length).fill(0)
  for(let r of catalogue)if(r.lod!==-1){
   let part=r.group[r.lod];indices.array.set(part.ix,offset);offset+=part.ix.length
   shown++;lods[r.lod]++;if(part.d)d=max(d,part.d*scale)
  }
  indices.updateRange.offset=0;indices.updateRange.count=offset
  indices.needsUpdate=offset!==0;geo.setDrawRange(0,offset);mesh.visible=!!offset
  Object.assign(stats,{visible:shown,tri:offset/3,calls:+mesh.visible,errorPx:d,lods})
 }
 mesh.visible=false
 return {mesh,catalogue,stats,update,dispose(){mesh.removeFromParent();mat.dispose();geo.dispose()}}
}
function install1(T,u){
 if(u.data.key!=='1F'||u.mannequin26)return
 const regs=[]
 for(const [no,b] of u.shelves23){
  if(!cuts[b.id])continue
  const o=u.objects.get(no)?.v,lot=b.lots.find(r=>r.g==='한')
  if(o?.kind!=='figure'||lot?.parts.length!==1)continue
  let [x,y,nx,ny]=o.basis,p=lot.parts[0]
  let at=[x-ny*p.x+nx*p.y,.036+p.z,-y-nx*p.x-ny*p.y]
  regs.push({id:b.id,at,rise:p.z-lot.bottom,angle:atan2(nx,-ny)})
 }
 if(!regs.length)return
 let group=assemble(T,regs)
 let view=u.view,free=u.free
 u.mannequin26=group;u.scene.add(group.mesh)
 u.scene.userData.forms26=new Set(regs.map(r=>r.id))
 const canvas=window.R6Health?.gl?.canvas||document.querySelector('canvas')
 u.view=function(cam,...args){
  const ret=view.call(this,cam,...args)
  group.update(cam,canvas?.height||0,false,canvas?.width||0)
  group.mesh.material.uniforms.room.value=typeof day==='number'?[1,.963,.898][day]||1:1
  return ret
 }
 u.free=function(){
  group.dispose();delete u.mannequin26;delete u.scene.userData.forms26
  u.view=view;u.free=free
  return free.apply(this,arguments)
 }
 return group
}
// Three r147 traverses an LOD before its mesh is uploaded. Compute the
// index range here so a newly visited floor cannot draw the previous view.
function mount(T,parent,records,name){
 if(!records.length)return null
 const unit=assemble(T,records),gate=new T.LOD()
 gate.name='Mannequin26 / '+name
 gate.add(unit.mesh)
 const canvas=root.R6Health?.gl?.canvas||document.querySelector('canvas')
 gate.update=function(camera){
  unit.update(camera,canvas?.height||0,false,canvas?.width||0)
  unit.mesh.material.uniforms.room.value=typeof day==='number'?[1,.963,.898][day]||1:1
 }
 parent.add(gate)
 const free=unit.dispose
 unit.dispose=function(){gate.removeFromParent();free()}
 return unit
}
function shopWindow(T,parent,rows){
 // Index is the original bay index. The three entries for bags stay empty.
 const ids=[null,null,'V021','V019','V023','V020','R022','V024',null,'V023','V024','V020','V021','R019','V019']
 const list=rows.map(([i,x,y,z,a,c,store])=>{
  const id=ids[i]||'V023',bag=[3,4,9,10].includes(store)
  return {slot:i+1,id,at:[x,y,z],angle:a,height:1.925,window:true,plain:!bag,colors:[c,palettes[id][1]]}
 })
 return root.Mannequin26.windows=mount(T,parent,list,'street')
}
// Upstairs: retain the surveyed transform (or the SKU pose on 4F). Product
// IDs rather than generic fixture types distinguish a necklace or a shoe stand.
// Shop wardrobe. One line per article keeps the garment that the stock list
// names: top cut, details, then the separate skirt or trouser, then any layer
// worn over it. 1F, the street windows and 5F keep their own cutting.
const wardrobe={
 // 4F
 'U10-1':'m field quilt high','U10-2':'m ulster','U33-1':'m cable placket2','U33-2':'w knit crew placket4 dress',
 'M17-1':'m biker leather','M17-2':'m field','M18-1':'w trench','M18-2':'m cable tee fold',
 'P08-1':'m shirt','P08-2':'bust shirt cap','L21-1':'bust corset long gown','L21-2':'m plain fold placket5 belt jump',
 'L22-1':'w cable fleece high zip bag','L22-2':'w plain velvet crew pockets dress-long','L46-1':'w corset long gown','L46-2':'w plain fold belt dress-long',
 'L47-1':'m cable fleece high zip','L47-2':'w cable placket4 coat:.6',
 'R38-17-1':'w cable bell','R38-17-2':'w cable tier3','R38-18-1':'bust cable crew mini-leather zipfront','R38-18-2':'w cable pleat',
 'R38-27-1':'bust plain round cap bib a','R38-27-2':'m cable stripes','R39-24-1':'w cable mesh','R39-24-2':'w plain nosleeve placket4 crop',
 'W13-1':'w plain puff round dress-long bag','W13-2':'w plain straps nosleeve dress','W16-1':'bust trench','W16-2':'w cable placket4 wood',
 'W17-1':'w tailor nosleeve','W17-2':'w shirt tuck pleat-long','W18-1':'w plain crew tuck a-button cape:.78','W18-2':'w plain crew tuck wrap',
 'J05-1':'m biker denim fur','J05-2':'bust trench denim','S13-1':'m shirt denim','S13-2':'w plain denim fold bow',
 'S17-1':'w plain nosleeve denim hooks','S17-2':'bust cable crew tuck slim-denim','S18-1':'bust plain fold placket5 tuck tier2-denim','S18-2':'w plain crew tuck wrap-denim',
 // 2F
 '2F-07-D09-1':'w tailor capelet','2F-07-D09-2':'w tailor a','2F-20-D21-1':'w tailor wide','2F-20-D21-2':'w plain satin straps nosleeve dress-gown shawl',
 '2F-20-D22-1':'w boucle a-tweed','2F-20-D22-2':'w cable high dress swap cape:.5','2F-20-D23-1':'w plain satin straps nosleeve glove dress-mermaid','2F-20-D23-2':'w boucle pleat',
 '2F-20-D24-1':'w plain satin straps nosleeve belt dress-gown','2F-20-D24-2':'w tailor capelet slimpants','2F-20-D55-1':'w shirt satin belt dress-long','2F-20-D55-2':'w field long',
 '2F-39-D14-1':'m suit','2F-39-D14-2':'m suit swap coat:.5','2F-39-D15-1':'m suit velvet','2F-39-D15-2':'m biker leather denimpants',
 '2F-39-D16-1':'m linen','2F-39-D16-2':'m ulster','2F-40-D20-1':'m suit cape:.62','2F-40-D20-2':'m linen plaid','2F-40-D21-1':'m biker suede wide','2F-40-D21-2':'m cable placket4',
 '2F-07-D13-1':'w plain satin crew dress-long bag','2F-07-D13-2':'w biker leather fur wide','2F-07-D14-1':'w shirt satin tuck long','2F-07-D14-2':'w tailor belt',
 '2F-07-D15-1':'w cable high long-satin','2F-07-D15-2':'w tailor wide',
 // 3F
 '3F-35-D01-1':'w tailor wide','3F-35-D01-2':'w ulster slim','3F-02-D17-1':'w boucle wide','3F-02-D17-2':'w boucle dress-tulip',
 '3F-07-D07-1':'w plain crew belt dress-long','3F-07-D07-2':'w cable tuck pleat','3F-07-D08-1':'w cable crew coat:.8 slimpants','3F-07-D08-2':'w cable crew vest:.6 wide',
 '3F-19-D21-1':'w cable high coat:.42 wide','3F-19-D21-2':'w boucle slim','3F-19-D22-1':'w cable high dress vest:.42','3F-19-D22-2':'w biker leather pleat-long',
 '3F-19-D23-1':'w plain fold belt dress-wrap shawl','3F-19-D23-2':'w trench denimpants','3F-30-D04-1':'w cable high coat:.62 slimpants','3F-30-D04-2':'w plain crew tunic wide',
 '3F-35-D13-1':'w shirt tuck wrap','3F-35-D13-2':'w plain straps dress coat:.4','3F-35-D14-1':'w tailor nosleeve wide','3F-35-D14-2':'w tailor plaid',
 '3F-35-D15-1':'w cable high a-button','3F-35-D15-2':'w field belt short','3F-38-D16-1':'w plain satin crew dress capefur:.9','3F-38-D16-2':'w tailor leatherpants wide',
 '3F-38-D17-1':'w plain satin straps nosleeve belt dress-gown','3F-38-D17-2':'w biker tier2','3F-38-D18-1':'w field quilt crop leatherpants','3F-38-D18-2':'w plain satin straps dress-slim coat:.42',
 '3F-39-D20-1':'w shirt tuck slit','3F-39-D20-2':'w tailor velvet satinpants','3F-39-D21-1':'w cable satin mini-leather','3F-39-D21-2':'w plain satin crew dress-gown capelet',
 '3F-07-D10-1':'w plain crew puff dress boots','3F-07-D10-2':'w shirt tuck wrap','3F-07-D11-1':'w biker slim','3F-07-D11-2':'w plain nosleeve rib long',
 '3F-19-D52-1':'w tailor velvet wide','3F-19-D52-2':'w cable high dress-a','3F-19-D53-1':'w biker fleece fur slim-leather','3F-19-D53-2':'w plain fold placket5 belt jump',
 '3F-38-D23-1':'w plain satin crew dress boots','3F-38-D23-2':'w trench leatherpants'
}
// 2F and 3F. Cloth colours, places and heights measured on the former pieces.
// 색 둘, 받침 가운데에서 잰 자리(받침의 가로·세로 방향, m), 키 — 받침을 옮기면 마네킹도 같이 감(12/25, 전에는 층 좌표라 받침만 옮겨졌음)
const fitted={
 '2F-20-D21-1':['#252333','#ede1cb',-0.415,0.066,1.748],
 '2F-20-D21-2':['#f0eadd','#252333',0.406,-0.066,1.772],
 '2F-20-D22-1':['#7d2b2b','#4f272e',-0.347,0.066,1.724],
 '2F-20-D22-2':['#9db0ba','#9db0ba',0.341,-0.066,1.748],
 '2F-20-D23-1':['#7d2b2b','#ede1cb',-0.347,0.066,1.700],
 '2F-20-D23-2':['#252333','#ede1cb',0.346,-0.066,1.724],
 '2F-20-D24-1':['#7d2b2b','#ede1cb',-0.297,0.066,1.772],
 '2F-20-D24-2':['#f0eadd','#878585',0.296,-0.066,1.700],
 '2F-20-D55-1':['#252333','#ede1cb',-0.372,0.023,1.724],
 '2F-20-D55-2':['#7d2b2b','#ede1cb',0.365,-0.023,1.748],
 '2F-39-D14-1':['#2f4436','#ede1cb',-0.407,0.066,1.700],
 '2F-39-D14-2':['#bd9367','#ede1cb',0.406,-0.066,1.724],
 '2F-39-D15-1':['#5e4331','#ede1cb',-0.407,0.066,1.772],
 '2F-39-D15-2':['#bd9367','#2f2e2f',0.406,-0.066,1.700],
 '2F-39-D16-1':['#2f4436','#ede1cb',-0.305,0.066,1.748],
 '2F-39-D16-2':['#bd9367','#2f2e2f',0.296,-0.066,1.772],
 '2F-40-D20-1':['#252333','#ede1cb',-0.355,0.066,1.748],
 '2F-40-D20-2':['#2f4436','#ede1cb',0.345,-0.067,1.772],
 '2F-40-D21-1':['#bd9367','#252333',-0.297,0.066,1.724],
 '2F-40-D21-2':['#2f4436','#ede1cb',0.291,-0.067,1.748],
 '2F-07-D09-1':['#be9367','#6f5a4b',-0.223,0.066,1.626],
 '2F-07-D09-2':['#405460','#ede1cb',0.218,-0.066,1.689],
 '2F-07-D13-1':['#212223','#212223',-0.372,0.023,1.724],
 '2F-07-D13-2':['#252333','#ede1cb',0.366,-0.023,1.748],
 '2F-07-D14-1':['#252333','#ede1cb',-0.297,0.023,1.700],
 '2F-07-D14-2':['#405460','#ede1cb',0.296,-0.023,1.724],
 '2F-07-D15-1':['#6e818d','#d0b6a7',-0.297,0.023,1.772],
 '2F-07-D15-2':['#252333','#ede1cb',0.295,-0.023,1.700],
 '3F-19-D21-1':['#efe7d8','#5e4634',-0.407,0.066,1.772],
 '3F-19-D21-2':['#666b4b','#252333',0.406,-0.066,1.700],
 '3F-19-D22-1':['#efe7d8','#efe7d8',-0.415,0.066,1.748],
 '3F-19-D22-2':['#666b4b','#ede1cb',0.406,-0.066,1.772],
 '3F-19-D23-1':['#666b4b','#666b4b',-0.297,0.066,1.724],
 '3F-19-D23-2':['#efe7d8','#252333',0.291,-0.066,1.748],
 '3F-19-D52-1':['#efe7d8','#5e4634',-0.372,0.023,1.724],
 '3F-19-D52-2':['#666b4b','#666b4b',0.365,-0.023,1.748],
 '3F-19-D53-1':['#666b4b','#ede1cb',-0.372,0.023,1.700],
 '3F-19-D53-2':['#efe7d8','#252333',0.370,-0.023,1.724],
 '3F-35-D01-1':['#232122','#ede1cb',-0.272,0.066,1.724],
 '3F-35-D01-2':['#be9439','#ede1cb',0.267,-0.066,1.748],
 '3F-35-D13-1':['#be9439','#ede1cb',-0.406,0.066,1.772],
 '3F-35-D13-2':['#232122','#232122',0.406,-0.067,1.700],
 '3F-35-D14-1':['#232122','#ede1cb',-0.355,0.066,1.748],
 '3F-35-D14-2':['#be9439','#2b2825',0.346,-0.067,1.772],
 '3F-35-D15-1':['#f3f1ed','#232122',-0.042,-0.268,1.724],
 '3F-35-D15-2':['#be9439','#252333',0.041,0.268,1.748],
 '3F-38-D16-1':['#3f4a52','#3f4a52',-0.347,0.066,1.772],
 '3F-38-D16-2':['#cfc4b2','#252333',0.346,-0.066,1.700],
 '3F-38-D17-1':['#1e2022','#1e2022',-0.355,0.066,1.748],
 '3F-38-D17-2':['#4a3b5c','#ede1cb',0.346,-0.066,1.772],
 '3F-38-D18-1':['#8d9294','#c9d65a',-0.297,0.066,1.724],
 '3F-38-D18-2':['#252333','#252333',0.291,-0.066,1.748],
 '3F-38-D23-1':['#3f4a52','#3f4a52',-0.372,0.023,1.724],
 '3F-38-D23-2':['#cfc4b2','#252333',0.366,-0.023,1.748],
 '3F-39-D20-1':['#1e2022','#ede1cb',-0.355,0.066,1.748],
 '3F-39-D20-2':['#cfc4b2','#222426',0.345,-0.066,1.772],
 '3F-39-D21-1':['#8d9294','#ede1cb',-0.297,0.066,1.724],
 '3F-39-D21-2':['#4a3b5c','#4a3b5c',0.290,-0.066,1.748],
 '3F-02-D17-1':['#b88e93','#252333',-0.305,0.066,1.748],
 '3F-02-D17-2':['#7b5e6a','#7b5e6a',0.296,-0.066,1.772],
 '3F-07-D07-1':['#c9c5bf','#c9c5bf',-0.347,0.066,1.700],
 '3F-07-D07-2':['#8e6671','#ede1cb',0.346,-0.066,1.724],
 '3F-07-D08-1':['#46584b','#d0b6a7',-0.297,0.066,1.772],
 '3F-07-D08-2':['#3e3240','#ede1cb',0.296,-0.066,1.700],
 '3F-07-D10-1':['#c9c5bf','#c9c5bf',-0.297,0.023,1.700],
 '3F-07-D10-2':['#8e6671','#ede1cb',0.296,-0.023,1.724],
 '3F-07-D11-1':['#46584b','#ede1cb',-0.297,0.023,1.772],
 '3F-07-D11-2':['#3e3240','#ede1cb',0.295,-0.023,1.700],
 '3F-30-D04-1':['#6e6a63','#48464a',-0.355,0.066,1.748],
 '3F-30-D04-2':['#8b6a4f','#252333',0.346,-0.066,1.772]
}
const skirts={
 a:{hem:.44,flare:.184,depth:.144},mini:{hem:.575,flare:.171,depth:.13},long:{hem:.205,flare:.198,depth:.162},
 slim:{hem:.36,flare:.137,depth:.108,kind:'slim',front:'slit'},pleat:{hem:.42,flare:.198,depth:.158,pleat:.009},
 bell:{hem:.47,flare:.158,depth:.132,kind:'bell'},tulip:{hem:.45,flare:.128,depth:.105,kind:'slim'},
 tier3:{hem:.42,flare:.2,depth:.16,kind:'tier',tiers:3},tier2:{hem:.4,flare:.198,depth:.16,kind:'tier',tiers:2},
 wrap:{hem:.4,flare:.172,depth:.137,front:'wrap'},slit:{hem:.24,flare:.168,depth:.136,front:'slit'},
 gown:{hem:.075,flare:.232,depth:.195},mermaid:{hem:.075,flare:.218,depth:.185,kind:'mermaid'}
}
const fade=(a,b,t)=>'#'+rgb(a).map((v,i)=>Math.round(255*mix(v,rgb(b)[i],t)).toString(16).padStart(2,'0')).join('')
function outfit(slot,name,c1,c2,f,index){
 const line=wardrobe[slot];if(!line)return
 const w=line.split(' '),has=x=>w.includes(x),get=x=>w.find(t=>t.startsWith(x+':'))?.split(':')[1]
 const bust=has('bust'),form=has('m')?'m':'w',skirtTok=w.find(t=>skirts[t.split('-')[0]]&&t!=='slim'||/^(slim|a)(-|$)/.test(t)),dressTok=w.find(t=>/^dress/.test(t))
 const dark=f===4?fade(c2,'#323442',.43):c2
 // 4F stock rows give a skirt's own colour first and its blouse second.
 let top=f===4&&skirtTok&&!dressTok&&!has('corset')?c2:c1,low=has('jump')&&f===4?top:dressTok&&f===4?top:skirtTok?(f===4&&!has('corset')?c1:c2):dark
 let outer=c1
 if(has('swap')){top=c2===c1?fade(c1,'#f4eee2',.55):c2;low=top}
 const fabric=has('denim')?8:has('quilt')?9:has('plaid')?11:has('mesh')?4:has('fleece')?1:has('knit')?2:undefined
 const design=['tailor','boucle','biker','field','cable','trench','ulster','suit','linen'].find(has)||'cable'
 const plain=has('plain')||has('corset')||has('shirt'),shine=has('satin')||has('velvet')
 const o={form,design,cloth:fabric??(plain?4:0),junior:has('cap'),shirt:has('shirt')&&!bust,plain:plain||has('fold')||has('crew')||has('high'),tee:has('tee'),sleeveless:has('nosleeve')||has('corset')||has('straps'),
  puff:has('puff'),quilt:has('quilt'),finish:shine?5:has('leather')||has('suede')?2:plain?0:undefined,boot:has('boots')?2:0,
  top:has('tuck')||has('corset')||dressTok?.94:has('crop')?.985:has('tunic')?.77:design==='cable'&&!plain?.9:undefined,
  lower:'pants',low,lowCloth:/denim/.test(line)?8:/leatherpants/.test(line)?0:4,lowFinish:/leatherpants/.test(line)?2:has('satinpants')?5:0,
  inner:fade(top,'#f4eee2',.62),short:has('short'),bag:has('bag')?(f===2?'ring':'tote'):0}
 if(has('shirt')&&o.top===undefined)o.top=.86
 if(plain&&o.top===undefined)o.top=.86
 if(design==='boucle'&&!dressTok)o.top=.93
 if(has('stripes')){o.sleeve=c2;o.sleeveCloth=12}
 const t=o.trims={}
 for(const k of ['crew','high','round','fold','zip','bow','pockets'])if(has(k))t[k]=1
 if(bust&&has('shirt')){o.top=.79;t.fold=1;t.placket=5}
 const pl=w.find(q=>/^placket/.test(q));if(pl){t.placket=+pl.slice(7);t.wood=has('wood')}
 if(has('corset')||has('hooks'))t.hooks=1
 if(has('straps'))t.straps=.0075
 if(has('fur'))t.fur='#eee6d8'
 if(has('belt'))t.belt=f===4?fade(top,'#5b4634',.55):c2===c1?fade(c1,'#252333',.85):c2
 if(has('bib'))t.bib=low
 if(has('glove'))o.glove=c2
 const token=dressTok?(dressTok.split('-')[1]||'a'):skirtTok
 if(token){
  const [k,cloth]=token.split('-'),u={...skirts[k],color:low,tuck:has('tuck')||!!dressTok||has('corset')}
  if(k==='pleat')u.cloth=10
  if(k==='pleat'&&cloth==='long'){u.hem=.2;u.flare=.21;u.depth=.168}
  if(cloth==='button')u.front='button'
  if(cloth==='denim'||has('denim')&&dressTok)u.cloth=8
  if(cloth==='tweed')u.cloth=1
  if(cloth==='leather')u.finish=2
  if(cloth==='satin'||dressTok&&shine)u.finish=5
  if(dressTok){u.cloth=u.cloth||o.cloth;u.waist=1.06}
  if(has('zipfront'))u.front='zip'
  if(has('tuck')&&!dressTok)u.belt=fade(low,'#2b2320',.55)
  if(design==='ulster'||design==='trench'){u.hem=.36;u.high=1;u.flare=.15;u.depth=.12;u.tuck=false;u.waist=.93}
  o.lower='skirt';o.under=u
 }
 const shiny=has('swap')?0:o.finish===5?5:0
 if(has('gown'))o.over={color:c2,hem:.24,gap:.95,finish:5}
 if(get('coat')){o.over={color:outer,hem:+get('coat'),finish:shiny,gap:.4};o.sleeve=outer;o.sleeveless=false
  if(f!==4&&!has('swap')){top=fade(outer,'#f4eee2',dressTok?.45:.7);if(dressTok)o.under.color=top;else o.inner=top}}
 if(get('vest')){o.over={color:outer,hem:+get('vest'),gap:.46};top=fade(outer,'#f4eee2',.72);if(dressTok)o.under.color=top}
 if(get('cape'))o.over={color:f===4?c2:outer,hem:+get('cape'),cape:1,gap:.62}
 if(get('capefur'))o.over={color:c2,hem:+get('capefur'),cape:1,gap:.5,cloth:1,fur:fade(c2,'#ffffff',.2)}
 if(has('capelet'))o.over={color:outer,hem:1.02,cape:1,gap:.3}
 if(has('shawl'))o.over={color:c2,hem:1.12,cape:1,gap:.5,cloth:1,fur:c2}
 const ids=form==='m'?['R023','R024','R019','R021','R022']:['V023','V024','V021','V019']
 let id=ids[index%ids.length]
 if(o.over&&!bust)o.stance=o.over.cape?'straight':index%2?'straight':'pocket'
 return {id:bust?'Bust':id,colors:[top,low],option:o}
}
// Upstairs: retain the surveyed transform (or the SKU pose on 4F). Product
// IDs rather than generic fixture types distinguish a necklace or a shoe stand.
function atlas(T,U,f){
 // Some pairs have less than one sleeve length between display centres.
 // Use the spare side of the plinth, keeping its anchor and size unchanged.
 const elbowRoom={
  'U10-1':'straight','U10-2':'straight','R38-27-2':'straight','R38-18-2':'straight',
  '2F-07-D14-2':'pocket','3F-02-D17-2':'walk','3F-38-D18-2':'lapel',
  '5F-02-D20-1':'pace','5F-02-D21-1':'walk','5F-04-D42-2':'lapel',
  '5F-07-D17-2':'back','5F-33-D15-1':'walk','5F-33-D16-1':'step'
 }
 const inventory=[],rows=new Set()
 function put(slot,P,angle,height,name,colors,stance,span=.62){
  const made=outfit(slot,name,...colors,f,inventory.length)
  if(made){
   if(elbowRoom[slot]&&!made.option.over)made.option.stance=elbowRoom[slot]
   // A headless form stops at the neck, 1.56 m on a 1.78 m rack.
   inventory.push({id:made.id,slot,at:P.toArray(),angle,height:made.id==='Bust'?height*.885:height,colors:made.colors,plain:true,option:made.option,widthScale:clamp(span/.54,.76,1)})
   return
  }
  const bust=/몸통|토르소/.test(stance), index=inventory.length
  const pick=(...ids)=>ids[index%ids.length]
  const short=/반바지|숏팬츠|치마바지|축구|농구/.test(name)&&!(/되는|긴팔/.test(name))
  const sport=f===5&&/달리기|육상|농구|운동|바람|축구|골키퍼|팀 지퍼/.test(name)
  const shirt=f===5&&/셔츠/.test(name)&&!/겉옷|뜨개/.test(name)
  const id=bust?'Bust':/수영복|수영 원피스/.test(name)?'Swim':
   /코르셋|속옷|잠옷|실내 원피스/.test(name)?'V024':
   /드레스|저녁 원피스|비단 원피스/.test(name)?'V020':
   /치마|스커트|원피스|가운/.test(name)&&!short?(/긴 |주름|플리츠|겹치/.test(name)?'V024':pick('V021','V024','V021')):
   /트위드/.test(name)?'V021':
   /외투|파카|코트|망토/.test(name)?(f===5?'R022':pick('V019','R022')):
   /가죽|청바지|데님|청 |청셔츠|옷깃 잡/.test(name+stance)?'R021':
   /니트|뜨개|스웨터|맨투맨/.test(name)?'R024':
   sport||short||/트랙|훈련/.test(name)?'G010':shirt?'R023':
   /조끼|사냥|산행|낚시|작업|탐험|솜/.test(name)?'R019':
   /정장|재킷|예복|셔츠|린넨/.test(name)?(f===5?'R023':'V023'):
   f===5?pick('R019','R023','R024'):pick('V023','R024','R019')
  const cloth=/데님|청 |청바지|청셔츠/.test(name)?8:/트위드/.test(name)?1:/뜨개|니트/.test(name)?2:/골지/.test(name)?3:/정장|모직/.test(name)?5:0
  inventory.push({id,slot,at:P.toArray(),angle,height,colors,plain:true,
   option:{cloth,short,sport,shirt,zip:/바람|지퍼|파카/.test(name),
    tee:/반소매|반팔|짧은 소매|반바지|농구/.test(name)&&!bust,
    stance:elbowRoom[slot]||(sport?pick('run','pace','reach','walk'):shirt?pick('pace','pocket','hip'):undefined),
    junior:f===6,leather:/가죽/.test(name)},
   widthScale:clamp(span/.54,.76,1)})
 }
 return {
  rows,
  row(q){return q?.상품?.[0]?.갈래==='M'&&q.상품.every(v=>!v.special)},
  pair(i,q,v,n,Q,H){
   const name=[v.이름,v.모양,v.pair].join(' ')
   rows.add(i)
   const isBottom=f===5&&/바지|치마/.test(v.이름)
   const alt=v.무늬색||'#bcb2a5'
   const colors=isBottom?[alt,v.색]:[v.색,(/정장|예복/.test(name)&&f===5)?v.색:alt]
   const fit=fitted[v.slot],new26=q.shop26&&window.Shops26?.at(f+'F',i,1)&&window.Shops26.at(f+'F',i,n)   // 곡선 매장 배치: 옮긴 단 위 그 자리
   if(new26){Q.x=new26[0];Q.z=-new26[1];if(fit){colors[0]=fit[0];colors[1]=fit[1];H=fit[4]}}
   else if(fit){const A=q.a||0,c=Math.cos(A),t=Math.sin(A);Q.x=q.x+fit[2]*c-fit[3]*t;Q.z=-(q.y+fit[2]*t+fit[3]*c);colors[0]=fit[0];colors[1]=fit[1];H=fit[4]}
   put(v.slot,Q,q.look??q.a??0,H,name,colors,'',fit?(/^2F-07-D09/.test(v.slot)?.45:.54):q.w*.439)
  },
  rack(s,u,P,a){
   put(s.번호,P,a,u.h,s.name,[u.dyed,s.sec],u.pose||'',u.w+.05)
  },
  child(i,Q,a,H,c,ac,s){
   rows.add(i)
   // Child's round-collar top with short sleeves and its matching skirt.
   inventory.push({id:'Bust',slot:'K'+i+(s<0?'A':'B'),at:Q.toArray(),angle:a,height:H,colors:[c,ac],plain:true,widthScale:1.06,
    option:{form:'c',design:'cable',plain:1,cloth:4,finish:0,junior:true,sleeve:ac,sleeveCloth:4,top:.95,lower:'skirt',low:ac,trims:{round:1,placket:3},
     under:{hem:.655,flare:.2,depth:.158,color:ac,cloth:4,tuck:true,waist:1.1,high:1,belt:fade(ac,'#2b2320',.25)}}})
  },
  finish(){
   if(!inventory.length)return
   const group=mount(T,U.root,inventory,f+'F')
   U.mannequin26=group;U.cleanup.push(group)
   U.report.forms26={count:inventory.length,slots:inventory.map(r=>r.slot),draw:group.stats}
  }
 }
}


root.Mannequin26={atlas,install1,assemble,mount,shopWindow,designs:Object.keys(cuts)}
})(window);
