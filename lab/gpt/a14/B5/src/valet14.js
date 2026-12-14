// B2 valet. Eight bespoke meshes; dimensions mm, local forward +Z, centred by body length.
// Stations are rear-to-nose. Each tuple gives width fraction, centreline and wing height.
// Greenhouse: rear/front glass at belt, rear/front glass at roof, base/top half widths.
function makeValet14(T){
 const fleet=[
 ['E-14','Lamborghini Aventador SVJ','Verde Alceo',0x75953a,4943,2098,1136,2700,1245,343,361,
  [-.52,.501,-.278,.089,.828,.642],
  [[.81,.82,.78],[.95,.841,.845],[1,.845,.872],[.966,.846,.812],[.914,.793,.748],[.937,.782,.739],[.973,.735,.786],[.97,.635,.758],[.92,.525,.61],[.775,.462,.445]]],
 ['E-15','Lamborghini Urus Performante','Arancio Borealis',0xee660b,5137,2026,1618,3006,992,394,394,
  [-.84,.443,-.445,.13,.864,.722],
  [[.9,1.065,1.028],[.963,1.117,1.078],[1,1.1,1.062],[.99,1.073,1.017],[.961,1.055,.986],[.962,1.042,.974],[.993,1.004,1],[1,.933,.981],[.956,.886,.881],[.844,.846,.805]]],
 ['E-17','Ferrari 488 GTB','Rosso Corsa',0xe22319,4568,1952,1213,2650,1076,343,358,
  [-.632,.476,-.32,.096,.79,.577],
  [[.84,.819,.808],[.944,.87,.844],[1,.909,.923],[.971,.875,.811],[.913,.826,.75],[.927,.794,.738],[.989,.705,.817],[.98,.635,.794],[.908,.587,.633],[.77,.515,.496]]],
 ['E-18','Porsche Cayenne Turbo E-Hybrid','Chalk',0xc9c6bc,4930,1995,1687,2895,978,393,399,
  [-.846,.455,-.537,.141,.874,.739],
  [[.84,1.063,1.046],[.958,1.144,1.086],[1,1.114,1.076],[.988,1.052,1.024],[.968,1.053,.989],[.965,1.044,.995],[.997,1.03,1.026],[.999,.931,1.017],[.96,.84,.938],[.847,.764,.76]]],
 ['E-20','Rolls-Royce Wraith','English White',0xefe9dd,5285,1947,1507,3112,925,382,382,
  [-.719,.357,-.327,.119,.863,.711],
  [[.881,1.02,.967],[.982,1.066,1.026],[.998,1.069,1.035],[.989,1.068,1.016],[.978,1.069,1.022],[.978,1.076,1.022],[.991,1.075,1.015],[1,1.059,1.012],[.988,1.043,.982],[.903,1.015,.95]]],
 ['E-22','Mercedes-Maybach S 680 4MATIC','Obsidian Black / Mojave Silver',0x171c23,5469,1921,1510,3396,924,355,355,
  [-.71,.431,-.413,.16,.851,.707],
  [[.833,.911,.877],[.971,1.034,.97],[1,1.051,.991],[.98,1.016,.95],[.974,1.008,.938],[.979,1.011,.941],[.989,1.007,.959],[1,.946,.936],[.953,.88,.844],[.832,.807,.771]]],
 ['E-23','Bentley Continental GT V8','Sequin Blue',0x12679d,4850,1966,1405,2849,895,368,368,
  [-.682,.376,-.335,.07,.843,.64],
  [[.832,.888,.849],[.949,.958,.937],[1,1.008,1.003],[.965,.977,.92],[.95,.96,.9],[.954,.958,.894],[.994,.939,.947],[1,.917,.959],[.952,.887,.875],[.872,.828,.798]]],
 ['E-24','Porsche 911 Carrera (992.1)','Racing Yellow',0xffce00,4519,1852,1298,2450,1001,334,362,
  [-.778,.457,-.338,.14,.774,.618],
  [[.831,.75,.712],[.943,.877,.861],[1,.947,.916],[.968,.926,.887],[.934,.9,.85],[.94,.889,.835],[.988,.824,.873],[1,.721,.872],[.953,.637,.813],[.73,.541,.601]]]
 ].map(([bay,name,finish,paint,l,w,h,wb,oh,rf,rr,canopy,body],id)=>({
   id,bay,name,finish,paint,L:l/2000,W:w/2000,H:h/1000,front:(l/2-oh)/1000,rear:(l/2-oh-wb)/1000,
   wheelbase:wb/1000,rf:rf/1000,rr:rr/1000,canopy,body,offset:id===5?.17:id===4?.07:0
 }))
 // A hand-lettered, tiny cloisonné badge per manufacturer. No downloaded art.
 function crests(){
  const c=document.createElement('canvas');c.width=1024;c.height=512
  const a=c.getContext('2d'),gold='#f2c14f',white='#e3e7ee',ink='#0f1521',red='#b71c24'
  function trace(d,col,line,width=4){
   const path=new Path2D(d)
   if(col){a.fillStyle=col;a.fill(path)}
   if(line){a.strokeStyle=line;a.lineWidth=width;a.stroke(path)}
  }
  function type(t,x,y,n,col=white,face='Georgia'){
   a.fillStyle=col;a.textAlign='center';a.font='bold '+n+'px '+face;a.fillText(t,x,y)
  }
  function horse(col){
   trace('M99 206L114 173Q91 154 122 130L114 102L95 104L84 122L76 123L88 94L110 84L103 69L89 78L78 74L91 54L88 42L100 49L108 41L109 52Q143 55 139 82L140 92L158 115Q164 145 179 123Q186 110 177 95Q197 108 190 133Q177 155 154 142L151 169L163 183L157 209L146 210L151 186L128 166L130 181L110 209L98 213Z',col)
  }
  for(let i=0;i<8;i++){
   a.save();a.translate((i%4)*256,(i>>2)*256)
   if(i<2){
    trace('M23 34Q128 -9 233 34Q235 171 128 244Q22 171 23 34Z',ink,gold,10)
    type('LAMBORGHINI',128,62,23,gold,'Arial')
    trace('M65 134Q35 113 53 96Q55 112 80 113Q94 89 123 103Q158 86 186 109Q202 90 186 81Q218 91 196 118L181 135L172 160L186 177L170 188L157 162L154 141L116 141L97 157L85 183L65 182L85 152L78 134L62 146L48 143Z',gold)
   }else if(i===2){
    trace('M46 22H210L206 141Q197 210 128 242Q56 209 49 141Z','#ffdb23',ink,7)
    for(let j=0;j<3;j++){a.fillStyle=['#178745',white,red][j];a.fillRect(51+51*j,26,52,14)}
    horse(ink);type('S',98,196,22,ink);type('F',169,196,22,ink)
   }else if(i===3||i===7){
    trace('M20 25Q128 3 236 25L224 151Q205 216 128 242Q51 214 32 151Z',gold,ink,6)
    type('PORSCHE',128,49,28,ink,'Arial')
    for(let j=0;j<4;j++){a.fillStyle=j%2?red:ink;a.fillRect(140,52+19*j,79,18);a.fillRect(55+j*9,128+j*19,68-j*9,18)}
    trace('M75 84Q128 64 181 84L178 149Q175 178 128 197Q83 179 78 149Z',gold,ink,4)
    a.translate(55,55);a.scale(.56,.56);horse(ink)
   }else if(i===4){
    a.fillStyle=white;a.fillRect(44,12,168,232)
    trace('M48 18H208V238H48ZM48 57H208M48 199H208',null,ink,6)
    type('ROLLS',128,50,34,ink);type('ROYCE',128,231,32,ink);type('R',112,162,132,ink);type('R',140,186,132,ink)
   }else if(i===5){
    trace('M13 205Q22 116 110 27Q128 10 146 27Q234 116 243 205Q128 244 13 205Z',ink,white,11)
    trace('M44 187L88 87L128 140L168 87L212 187M82 187L95 145L128 189L162 145L178 187',null,white,11)
   }else{
    for(const s of [-1,1]){
     a.save();a.translate(128,0);a.scale(s,1)
     for(let j=0;j<10;j++)trace('M15 123L'+(82+4*j)+' '+(180-12*j)+'L'+(96+3*j)+' '+(174-12*j)+'L19 91Z',white,ink,3)
     a.restore()
    }
    trace('M85 123A43 62 0 1 0 171 123A43 62 0 1 0 85 123Z',ink,white,9);type('B',128,160,109)
   }
   a.restore()
  }
  const atlas=new T.CanvasTexture(c);atlas.anisotropy=4;return atlas
 }
 const vertexShader=`
  attribute vec4 varnish;
  varying vec4 tone;
  varying vec3 wp,wn;
  varying vec2 sticker;
  void main(){
   tone=varnish;sticker=uv;
   vec4 p=modelMatrix*vec4(position,1.);
   wp=p.xyz;wn=mat3(modelMatrix)*normal;
   gl_Position=projectionMatrix*viewMatrix*p;
  }`
 const fragmentShader=`
  uniform sampler2D ceilingLight,emblems;
  varying vec4 tone;
  varying vec3 wp,wn;
  varying vec2 sticker;
  void main(){
   vec3 n=normalize(wn+vec3(.000001)),v=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
   if(dot(n,v)<0.) n=-n;
   vec3 r=reflect(-v,n);
   float k=tone.w,a=1.;
   vec3 paint=tone.rgb;
   if(sticker.x>=0.){
    vec4 mark=texture2D(emblems,sticker);
    if(mark.a<.35)discard;
    paint=pow(mark.rgb,vec3(2.2));
   }
   float key=max(dot(n,normalize(vec3(.56,1.,.56))),0.);
   float fill=max(dot(n,normalize(vec3(-.74,.5,-.62))),0.);
   vec3 base=paint*(vec3(.37,.396,.425)+vec3(.44,.41,.384)*key+.21*fill+.1*max(0.,n.y));
   if(k>1.9){base=paint;}
   else if(k>.015){
    vec2 hit=wp.xz+r.xz*((4.2-wp.y)/max(.1,r.y));
    vec2 uv=(hit-vec2(242.5,-91.9))/vec2(132.3,162.9);
    float led=texture2D(ceilingLight,vec2(uv.x,1.-uv.y)).r*smoothstep(.12,.44,r.y);
    float edge=pow(1.-abs(dot(n,v)),4.);
    float stripe=1.-smoothstep(.016,.068,abs(r.y-.34));
    float windowBand=smoothstep(.006,.14,r.y)*(1.-smoothstep(.32,.55,r.y));
    // Reflect the soffit, warm bay markers, the door-height rail and the fluted ceiling.
    float wall=.5+.5*sin(r.x*9.+r.z*6.+wp.x*.67);
    float soffit=1.-smoothstep(.028,.085,abs(r.y-.768+.096*r.z));
    float window2=1.-smoothstep(.044,.14,abs(r.y+.29));
    float fleck=max(0.,1.-abs(n.y));
    float rim=.082*soffit+.04*window2+.045*wall*windowBand;
    float bounce=.1*windowBand+.21*stripe+.029*smoothstep(.1,.81,r.y)+rim;
    float rail=pow(max(0.,dot(r,normalize(vec3(-.72,.84,.5)))),51.);
    vec3 env=vec3(.83,.926,1.)*(bounce+.57*led+.17*edge+.138*rail);
    if(k>1.25){
     base=vec3(.009,.025,.04)+env*.64+vec3(.036,.059,.081)*smoothstep(-.2,.88,r.y);
     a=min(.95,.63+.18*edge+.12*led);
    }else{
     base+=env*k*(.86+.12*fleck);
     if(k>1.01)base*=.55+.54*abs(r.y)+.39*windowBand;
    }
   }
   base*=.54+.46*smoothstep(.02,.71,wp.y);
   gl_FragColor=vec4(clamp(base,0.,.988),a);
   #include <encodings_fragment>
  }`
 const silver=0xc7cdd0,chrome=0xe4e6de,black=0x0d1115,carbon=0x202529,tire=0x1d2022,glass=0x153845,clear=0xf5fbff,red=0xd21816
 const tau=2*Math.PI,{abs,sin,cos,sqrt,max,min}=Math,lerp=(a,b,t)=>a+(b-a)*t
 const seq=n=>Array.from({length:n+1},(_,i)=>i/n)
 function make(c,near){
  const {id,paint:P,L,W,H,front,rear,rf,rr,body}=c
  const av=id===0,ur=id===1,f=id===2,cy=id===3,roy=id===4,may=id===5,bent=id===6,p911=id===7
  const gt=av||f, suv=ur||cy, lux=may||roy||bent, doors=suv||may
  const top=may?0xc9bca9:P,bottom=suv?.185:gt?.124:.15
  const parts=[{p:[],i:[],u:[],t:[]},{p:[],i:[],u:[],t:[]}]
  let b=parts[0]
  const tintCache=new Map()
  function point(v,color,k,u=-1,w=-1){
   let cc=tintCache.get(color)
   if(!cc){cc=new T.Color(color).convertSRGBToLinear();tintCache.set(color,cc)}
   b.p.push(...v);b.t.push(cc.r,cc.g,cc.b,k);b.u.push(u,w);return b.p.length/3-1
  }
  function patch(rows,color,k=.03){
   let prev=null
   for(const row of rows){
    let line=row.map(v=>point(v,color,k))
    if(prev)for(let j=1;j<line.length;j++)b.i.push(prev[j-1],line[j-1],line[j],prev[j-1],line[j],prev[j])
    prev=line
   }
  }
  function poly(v,color,k=.03){
   let a=v.map(q=>point(q,color,k))
   for(let j=2;j<a.length;j++)b.i.push(a[0],a[j-1],a[j])
  }
  function badge(quad){
   const ii=quad.map((q,j)=>point(q,chrome,.21,((id%4)+((j===1||j===2)?.998:.002))/4,1-((id>>2)+(j<2?.998:.002))/2))
   b.i.push(ii[0],ii[1],ii[2],ii[0],ii[2],ii[3])
  }
  const mix=(p,q,t)=>p.map((a,i)=>lerp(a,q[i],t))
  function trim(path,w,dim,color,k=.1){
   patch([-.5,.5].map(d=>path.map(p=>p.map((v,i)=>i===dim?v+w*d:v))),color,k)
  }
  function box(x,y,z,w,h,d,color,k=.08,lean=0){
   let ring=t=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>[x+u*w*.5,y+t*h*.5,z+v*d*.5+lean*t])
   let a=ring(-1),e=ring(1)
   poly(a,color,k);poly(e,color,k)
   for(let i=0;i<4;i++)poly([a[i],a[(i+1)%4],e[(i+1)%4],e[i]],color,k)
  }
  const oval=(n,fn)=>seq(n).map(t=>fn(cos(t*tau),sin(t*tau)))
  function disk(n,x,y,z,w,h,col,k=.2,depth=0){
   poly(oval(n,(u,v)=>[x+w*u,y+h*v,z+depth*v]).slice(1),col,k)
  }
  function ring(n,x,y,z,w,h,r,col,k=.2,depth=0){
   patch([1,r].map(d=>oval(n,(u,v)=>[x+w*u*d,y+h*v*d,z+depth*v*d])),col,k)
  }
  function panelCoords(i,z){ // C1 Hermite interpolation; adjacent stations control curvature
   const r=min(9,max(0,(z/L+1)*4.5)),a=min(8,Math.floor(r)),t=r-a
   let p=body[a][i],q=body[a+1][i],m=(q-body[max(0,a-1)][i])*.5,n=(body[min(9,a+2)][i]-p)*.5
   return lerp(p,q,t*t*(3-2*t))+t*(t-1)*(m*(t-1)+n*t)
  }
  const width=z=>W*min(1,panelCoords(0,z)),tail=roy?.062:av?.073:.126,nose=roy?.08:av?.243:p911?.169:.126
  function bow(z,u){
   return z-Math.sign(z)*(z>0?nose:tail)*abs(u)**3*max(0,(abs(z)/L-.75)*4)
  }
  function hood(z,u,off=0){
   const mid=panelCoords(1,z),edge=panelCoords(2,z),t=abs(u)
   const bulge=(s,r)=>Math.max(0,2*r+.088-edge)*Math.exp(-(((z-s)/.403)**2))
   const high=(rho,s,r)=>rho+bulge(s,r)
   const flared=high(high(edge,front,rf),rear,rr)
   const crease=(gt||ur?.013:.008)*Math.exp(-(((t-.68)/.12)**2))*Math.max(0,z/L)
   const round=av?.023:roy?.049:suv?.076:.063
   const edgeDepth=round*t**10
   const y=lerp(mid,flared,t*t*(2-t))-edgeDepth+crease-(suv?.016:.033)*abs(z/L)**44
   return [u*width(z),y+off,bow(z,u)]
  }
  function side(s,z,t,o=0){ // t height from top seam
   const y=hood(z,1)[1],u=max(0,min(1,t/(y-bottom)))
   const flank=(.022+(gt?.017:.004))*Math.exp(-((u-.61)**2)/.044)
   const belt=(gt?.024:.019)*Math.exp(-((u-.13)**2)/.009)
   return [s*(width(z)*(1-(suv?.055:.082)*u**2-flank+belt)+o), y-t,bow(z,1)]
  }
  const wheel=[[rear,rr],[front,rf]],sides=[-1,1]
  const stations=[-L,-.901*L,-.795*L,-.345*L,0,.357*L,.81*L,.9*L,L]
  const edgeAt=new Map()
  for(let [z,r] of wheel){
   const a=r+(suv?.066:.042)
   for(let j=stations.length-1;j>=0;j--)if(abs(stations[j]-z)<a+.039)stations.splice(j,1)
   for(const t of seq(near?16:6)){
    const q=z-a*cos(t*Math.PI)
    edgeAt.set(q,r+a*sin(t*Math.PI));stations.push(q)
   }
   stations.push(z-a-.018,z+a+.018)
  }
  stations.sort((a,b)=>a-b)
  const [backFoot,frontFoot,backTop,frontTop,wb,wt]=c.canopy
  const z0=L*backFoot,z1=L*frontFoot,zt0=L*backTop,zt1=L*frontTop
  stations.push(z0,z1);stations.sort((a,b)=>a-b)
  if(near)stations.push(...[-.983,-.95,-.225,-.1,.116,.232,.95,.983].map(t=>t*L))
  stations.sort((a,b)=>a-b)
  for(let q of stations)for(let [z,r] of wheel){
   const y2=(r+(suv?.066:.042))**2-(q-z)**2
   if(y2>0)edgeAt.set(q,r+sqrt(y2))
  }
  const edgeBands=near?[0,.066,.137,.18,.37,.55,.687,.848,.93,1]:[0,.47,1]
  for(const s of sides){
   const panels=stations.map(z=>{
    const y=hood(z,1)[1],d=y-(edgeAt.get(z)||bottom)
    return edgeBands.map(t=>side(s,z,t*d))
   })
   patch(panels,P,.77)
   if(near){
    const lower=panels.map(r=>r.at(-1))
    patch([lower,lower.map(([x,y,z])=>[s*.62,y,z])],black,.08)
    patch([lower.map(([x,y,z])=>[s*.62,y,z]),lower.map(([x,y,z])=>[s*.62,bottom,z])],black)
    for(let [z,r] of wheel){
     const lip=stations.filter(q=>edgeAt.has(q)&&abs(z-q)<.5).map(q=>panels[stations.indexOf(q)].at(-1))
     patch([lip,lip.map(([x,y,q])=>[x+s*.005,y+(suv?.033:.014),q])],suv?carbon:P,.57)
    }
   }
  }
  box(0,bottom+.052,0,1.244,.1,L*1.84,black)
  const columns=near?[-1,-.988,-.96,-.91,-.81,-.67,-.58,-.41,0,.41,.58,.67,.81,.91,.96,.988,1]:[-1,-.745,0,.745,1]
  const row=z=>columns.map(u=>hood(z,u))
  const gap=stations.filter(z=>z>=z0&&z<=z1)
  for(let s of sides){
   const k=s===1?z1:z0,Z=L*s
   const apron=stations.filter(z=>(z-k)*s>=0)
   patch(apron.map(row),top,.82)
   patch(gap.map(z=>(near?[0,.44,.76,.94,1]:[0,.5,1]).map(t=>hood(z,s*lerp(wb/width(z),1,t)))),top,.83)
   const frontEdge=row(Z)
   const bumper=[frontEdge,frontEdge.map(([x,y,z])=>[x*.998,y*.93,z-.003*s]),frontEdge.map(([x,y,z])=>[x*.995,y*.83,z-.007*s]),frontEdge.map(([x,y,z])=>[x*.97,bottom+.038,z-.029*s]),frontEdge.map(([x,y,z])=>[x*.958,bottom,z-.035*s])]
   patch(bumper,P,.62)
   for(let end of sides){
    const bodyEdge=bumper.map(row=>row.at(end===1?-1:0))
    patch([bodyEdge,bodyEdge.map(([x,y,z])=>side(end,Z,hood(Z,1)[1]-y))],P,.57)
   }
   if(near){
    const corners=frontEdge.map(([x,y,z])=>[x*.993,bottom+.047,z+s*.011])
    patch([corners,corners.map(([x,y,z])=>[x,bottom,z+s*.016])],lux?chrome:carbon,lux?1.1:.21)
   }
  }
  const capY=H-(gt?.065:.081)
  const glassSteps=near?[0,.14,.32,.52,.72,.89,1]:[0,.56,1]
  function screen(end,t,u){
   const foot=end===1?z1:z0,roof=end===1?zt1:zt0
   const base=hood(foot,wb*u/width(foot)),y=lerp(base[1],capY+.043*(1-u*u),t)+.03*sin(Math.PI*t)
   return [u*(lerp(wb,wt,t)+.041*sin(Math.PI*t)),y,lerp(foot,roof,t)+end*((.125-.055*u*u)*sin(Math.PI*t)+.103*(1-u*u)*t)]
  }
  function windowAt(t,r){
   const z=lerp(z0,z1,r),p=mix(screen(-1,t,1),screen(1,t,1),r)
   const belt=hood(z,wb/width(z))
   p[1]+=(1-t)*(belt[1]-lerp(screen(-1,0,1)[1],screen(1,0,1)[1],r))
   p[0]+=.018*sin(r*Math.PI)*sin(t*Math.PI)
   return p
  }
  const roofU=near?seq(10):seq(4)
  function roof(t,u){
   const p=mix(screen(-1,1,u),screen(1,1,u),t);p[1]+=(H-capY-.043)*sin(t*Math.PI);return p
  }
  patch((near?seq(6):seq(2)).map(t=>roofU.map(u=>roof(t,2*u-1))),ur?carbon:top,.87)
  const silverTrim=lux||cy?chrome:black
  for(const s of sides){
   b=parts[+near]
   patch(glassSteps.map(t=>roofU.map(u=>screen(s,t,2*u-1))),glass,near?1.6:.69)
   const pane=(t,r,extra=0)=>{const [x,y,z]=windowAt(t,r);return [(x+extra)*s,y,z]}
   const start=t=>gt?.317-.238*t:roy?.211-.185*t:.149-.102*t
   const band=(t,u)=>pane(t,lerp(start(t),1,u))
   patch(glassSteps.map(t=>(near?seq(9):[0,.5,1]).map(u=>band(t,u))),glass,near?1.6:.68)
   b=parts[0]
   patch(glassSteps.map(t=>[pane(t,0),pane(t,start(t)*.56,.028),pane(t,start(t))]),top,.83)
   if(near){
    const post=(u,w,col,k)=>patch(glassSteps.map(t=>[-w,w].map(d=>pane(t,u(t)+d,.007))),col,k)
    if(doors)post(t=>.489,.018,black,.42)
    if(!gt)post(t=>doors?.22:.36-.06*t,.008,black,.4)
    const surround=(u,q,w)=>patch(glassSteps.map(t=>[pane(t,u(t),.013),q(t)]),w,.76)
    surround(t=>.977,t=>screen(1,t,s*.936),top)
    surround(start,t=>pane(t,start(t)+.015,.009),silverTrim)
    const seal=(u,h,col)=>patch([u,u+h].map(t=>seq(13).map(r=>pane(t,lerp(start(t),1,r),.006))),col,.63)
    seal(.927,.073,black);seal(.967,.042,silverTrim);seal(0,.061,black);seal(0,.028,silverTrim)
    trim(glassSteps.map(t=>screen(1,t,s*.94)),.024,0,black,.32)
    trim(glassSteps.map(t=>screen(-1,t,s*.954)),.043,0,black,.28)
    trim(roofU.map(u=>screen(s,.037,2*u-1)),.023,1,black,.36)
    trim(roofU.map(u=>screen(s,.963,2*u-1)),.022,1,black,.36)
    const doorBack=doors?-.04:gt?-.605:roy?-.955:-.66
    const seam=(z,lean=0,lim=.95)=>trim(seq(14).map(t=>{
     let d=z+t*lean,q=lim*t*(hood(d,1)[1]-bottom)
     return side(s,d,q,.014)
    }),.011,2,black)
    seam(min(z1,front-rf-.095),-.053);seam(doorBack,.092)
    if(doors)seam(rear+.43,.36)
    for(let z of doors?[doorBack+.156,rear+.682]:[roy?z1-.14:doorBack+.171]){
     const q=side(s,z,.132,.014)
     box(...q,.035,.033,.189,lux?chrome:carbon,.84)
     box(q[0],q[1]-.012,q[2],.039,.012,.161,black)
    }
    const sk=seq(8).map(t=>{let z=lerp(rear+rr+.081,front-rf-.08,t);return side(s,z,hood(z,1)[1]-bottom-.064,.014)})
    trim(sk,.074,1,lux?P:carbon,.53);trim(sk.map(([x,y,z])=>[x+s*.002,y+.024,z]),.015,1,lux?chrome:P,.8)
    // Door mirrors have a painted upper housing and a polished inset lens.
    let z=z1-.25,y=hood(z,1)[1]+.095,bx=s*([2.273,2.181,2.137,2.195,2.108,2.109,2.187,2.024][id]*.5-.129)
    box(s*(W-.069),y-.047,z,.239,.035,.074,carbon)
    const mirror=([v,w,h])=>oval(10,(u,t)=>[bx+s*u*w,y+t*h,z+v])
    patch([[-.051,.108,.05],[-.04,.129,.067],[.017,.127,.061],[.073,.009,.006]].map(mirror),P,.83)
    disk(12,bx,y,z-.052,.112,.05,0x788995,1.13)
    // Side inlet and contrasting sill are cut to the curved flank at each station.
    if(gt||bent){
     const inlet=av?[[-.94,.05],[-.42,.044],[-.819,.449],[-.963,.29]]:f?[[-.887,.029],[-.385,.084],[-.722,.242],[-.921,.2]]:[[.97,.135],[.41,.17],[.86,.188],[.92,.324]]
     poly(inlet.map(([d,h])=>side(s,d,h,.024)),black)
     trim(inlet.slice(0,2).map(([d,h])=>side(s,d,h,.037)),.021,1,bent?chrome:P,.89)
    }
    if(f||may){
     const ax=f?.814:z0+.197,ay=f?.642:hood(ax,1)[1]+.079
     const mark=([u,v])=>f?side(s,ax-s*u*.041,hood(ax,1)[1]-ay-.056*v,.012):pane(.32+v*.071,.049-s*u*.013,.041)
     badge([[-1,-1],[1,-1],[1,1],[-1,1]].map(mark))
    }
   }
  }
  if(near){
   // Passenger compartment, including seat bolsters, trim, dash, head restraints and steering.
   const hide=gt||p911||ur?0x423836:roy?0x8b2527:may?0xd9c6ac:bent?0xb88b58:0x724035
   const seatZ=gt?-.172:-.081,shoulder=H-.264
   box(0,.378,0,1.34,.25,2.64,black)
   box(0,hood(z0,0)[1]-.146,z0+.253,1.47,.156,.662,carbon)
   for(let s of sides)box(s*.683,hood(z0,0)[1]-.212,z0+.525,.112,.276,.807,carbon)
   function leather(x,z,profile,c,segments=10){
    const round=q=>Math.sign(q)*abs(q)**.58
    patch(profile.map(([h,w,d,xtra])=>oval(segments,(a,j)=>[x+round(a)*w,h,z+xtra+round(j)*d])),c,.046)
   }
   for(let s of sides){
    const x=s*.39
    for(let v of doors?[seatZ,seatZ-.94]:[seatZ]){
     leather(x,v,[[shoulder-.366,.201,.196,.15],[shoulder-.291,.228,.221,.155],[shoulder-.265,.19,.186,.144],[shoulder-.26,0,0,.134]],hide,8)
     leather(x,v,[[shoulder-.338,.20,.069,.077],[shoulder-.215,.228,.073,.017],[shoulder-.096,.209,.082,-.012],[shoulder-.024,.181,.062,-.021],[shoulder,.084,.049,-.028]],hide)
     for(let p of sides)leather(x+p*.164,v,[[shoulder-.271,.034,.061,.102],[shoulder-.187,.052,.091,.063],[shoulder-.095,.042,.071,.026],[shoulder-.048,.012,.02,.001]],gt?P:hide,6)
     leather(x,v,[[shoulder-.023,.089,.043,-.021],[shoulder+.034,.122,.071,-.032],[shoulder+.127,.114,.062,-.042],[shoulder+.146,.086,.039,-.042],[shoulder+.146,0,0,-.044]],hide)
     for(let j=1;j<4;j++)box(x,shoulder-.179+j*.027,v+.081-j*.008,.222,.005,.006,gt?P:carbon)
    }
    box(s*.701,shoulder-.401,-.23,.146,.374,Math.min(1.77,2*z1-.2),carbon)
   }
   const dash=screen(1,0,0)[1]-.075
   box(0,dash-.073,z1-.269,1.392,.139,.524,black)
   box(0,dash-.049,z1-.535,1.35,.028,.027,lux?0xb18f64:silver)
   box(0,dash+.019,z1-.469,.288,.148,.047,0x173041)
   box(0,dash-.17,.248,.207,.104,.735,carbon)
   box(0,dash-.097,.167,.048,.081,.049,0x666f75,.71)
   const sx=.393,sz=z1-.644,sy=dash+.041
   ring(18,sx,sy,sz,.17,.15,.842,black,.09,.074)
   box(sx,sy,sz,.302,.034,.031,carbon)
   box(sx,sy,sz,.123,.101,.067,black)
   box(sx,sy-.089,sz-.029,.023,.095,.013,silver,1.08,.019)
   box(0,capY-.029,zt1+.057,.029,.081,.034,black)
   box(0,capY-.061,zt1+.037,.196,.059,.045,carbon)
   for(let i=0;i<2;i++)trim(seq(6).map(u=>screen(1,.108-.028*u,u*.82-.871+i*.84)),.013,1,black)
   if(ur||cy||may){
    patch(seq(6).map(t=>seq(8).map(u=>{let [x,y,z]=roof(.12+t*.773,1.67*u-.835);return [x,y+.004,z]})),0x22343e,.91)
   }
  }
  // Lathed tyre, sidewall, disc, caliper, sculpted individual spokes and centre lock.
  for(let s of sides)for(let [z,r] of wheel){
   const ax=s*(width(z)-.023),w=gt&&z<0?.313:suv?.279:.247,hub=[.259,.279,.253,.267,.257,.255,.267,.251][id]+(z<0&&gt?.01:0)
   const rad=(d,h,t)=>[ax+s*h,r+d*cos(t),z+d*sin(t)]
   const rim=(d,h)=>oval(near?24:12,(u,v)=>[ax+s*h,r+d*u,z+d*v])
   if(near){
    patch([[0,-w],[.93*r,-w],[r,-w+.037],[r,-.043],[r*.973,-.017],[r*.91,-.002],[hub,.002],[hub,-.037],[0,-.037]].map(q=>rim(...q)),tire,.058)
    patch([rim(hub,.005),rim(hub-.015,.009)],lux||cy?chrome:0x484c50,1.09)
    poly(rim(.71*hub,-.025).slice(1),0x747572,.26)
    if(!lux)box(ax-.011*s,r-.021,z-.141,.022,.148,.06,cy?0xa6cd27:av?0xffbf26:red,.18)
    let count=[7,5,5,10,7,15,10,5][id]
    const style=av||f||ur||p911||roy
    for(let j=0;j<count;j++){
     const a=j*tau/count,polished=av||ur?0x45494e:chrome
     for(let k of style?[-1,1]:[0]){
      const wa=roy?.085:may?.167:style?.046:.083
      const fan=(q,v,g,shift)=>[-1,1].map(sign=>rad(hub*q,v,a+shift+g*sign))
      patch([fan(.16,.021,.205,.0),fan(.51,.006,wa*1.6,k*.085),fan(.975,.011,wa,k*.155+(bent||av?.122:0))],polished,1.09)
     }
    }
    poly(rim(.057,.027).slice(1),carbon,.74)
    badge([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[ax+s*.029,r+v*.04,z-s*u*.033]))
   }else{
    patch([rim(r,-w),rim(r,-.015),rim(hub,0)],tire)
    poly(rim(hub,0).slice(1),lux?0x90959a:0x585d63,.56)
   }
  }
  // Fascias and lighting signatures. All z offsets follow the rounded bumper section.
  const face=(x,y,d=.018,sign=1)=>[x,y,bow(sign*L,x/width(sign*L))+sign*d]
  function field(pts,col,k=.15,d=.018,sign=1){
   if(!near)return poly(pts.map(([x,y])=>face(x,y,d,sign)),col,k)
   // Slice a curved insert into ruled sections so no chord vanishes into the bumper.
   let x0=min(...pts.map(q=>q[0])),x1=max(...pts.map(q=>q[0]))
   let xx=Array.from(new Set(pts.map(q=>q[0]).concat(seq(Math.ceil((x1-x0)/.14)).map(t=>lerp(x0,x1,t))))).sort((a,b)=>a-b)
   patch(xx.map(x=>{
    let ys=[]
    for(let i=0;i<pts.length;i++){
     const [a,u]=pts[i],[b,v]=pts[(i+1)%pts.length]
     if(x>=min(a,b)-.00001&&x<=max(a,b)+.00001)ys.push(a===b?u:lerp(u,v,(x-a)/(b-a)))
    }
    return [face(x,min(...ys),d,sign),face(x,max(...ys),d,sign)]
   }),col,k)
  }
  const pill=(x,y,w,h,o=.02)=>[[x-w/2+o,y-h/2],[x+w/2-o,y-h/2],[x+w/2,y-h/2+o],[x+w/2,y+h/2-o],[x+w/2-o,y+h/2],[x-w/2+o,y+h/2],[x-w/2,y+h/2-o],[x-w/2,y-h/2+o]]
  function grille(x,y,w,h,col){
   field(pill(x,y,w,h,.051),col,.98,.024)
   field(pill(x,y,w-.041,h-.046,.045),black,.11,.032)
  }
  const grilleW=roy?.762:may?.883:bent?.922:cy?1.03:ur?.924:.86,grilleY=roy?.675:may?.575:bent?.559:cy?.506:ur?.531:gt?.243:.311
  const grilleH=roy?.61:may?.419:bent?.393:cy?.434:ur?.421:gt?.143:.194
  if(!av&&!f){
   grille(0,grilleY,grilleW,grilleH,lux?chrome:carbon)
   if(near){
    if(lux){
     for(let i=-11;i<=11;i++){
      let z=i*(grilleW-.131)/22
      for(let m of bent?[-1,1]:[0]){
       const slat=s=>{let t=(grilleH-.077)/2
        let q=m>0?min(t,.5*grilleW-.055-s*z):m<0?min(t,.5*grilleW-.055+s*z):t
        return face(z+m*s*q,grilleY+s*q,.046)}
       trim([slat(-1),slat(1)],bent?.011:roy?.017:.012,0,bent?silver:chrome,1.08)
      }
     }
    }else{
     for(let j=-2;j<=2;j++)trim(seq(6).map(t=>face((grilleW-.09)*(t-.5),grilleY+j*(grilleH-.086)*.227,.036)),.017,1,0x545962,.72)
    }
   }
  }
  for(let s of sides){
   const profile=pts=>pts.map(([x,y])=>[x*s,y])
   const led=(pts,w,col,d=.041,k=2)=>trim(profile(pts).map(([x,y])=>face(x,y,d)),w,1,col,k)
   const noseLamp=(pts,col,k,d=.026)=>field(profile(pts),col,k,d)
   if(av||f){
    noseLamp(av?[[.044,.143],[.359,.379],[.759,.397],[.838,.219],[.721,.144]]:[[.041,.339],[.55,.423],[.752,.399],[.743,.152],[.329,.145],[.132,.192]],black,.14,.033)
    if(near){
     led(av?[[.211,.174],[.424,.347],[.677,.399]]:[[.121,.269],[.481,.278],[.726,.32]],.03,0x43484c,.052,.82)
     noseLamp(av?[[.371,.136],[.281,.136],[.633,.401]]:[[.3,.151],[.138,.158],[.522,.41]],P,.7,.064)
     if(av)noseLamp([[.128,.404],[.324,.451],[.232,.397]],black,.14,.035)
    }
   }else{
    const hx=roy?.629:cy?.672:ur?.653:bent?.665:.61,hy=roy?.318:cy?.435:ur?.461:bent?.264:may?.321:.314
    noseLamp(pill(hx,hy,ur?.318:roy?.39:.341,suv?.354:roy?.162:may?.189:.157,.041),black,.18,.052)
    if(near){
     if(ur)noseLamp([[.47,.29],[.576,.463],[.534,.628],[.67,.479]],P,.61,.071)
     for(let i=0;i<(suv?4:2);i++)led([[hx-.131,hy-.052+i*.05],[hx+.108,hy-.054+i*.05]],.015,lux?silver:0x494e56,.062,.6)
     if(lux)noseLamp(pill(.005,.244,.81,.128,.027),black,.11,.021)
    }
   }
   if(av||f||p911){
    // Lens wells sit on the rising tops of the front fenders.
    const lamp=(u,v,off=.015)=>{
     const dz=av?.984-v*.159:f?.964-v*.24:.909-v*.089
     const xx=av?.593+u*.267+v*.105:f?.725+u*(.22-.118*v)+.117*v:.792+.141*u
     return hood(dz*L,s*xx,off)
    }
    if(p911){
     const lens=(r,d)=>oval(near?24:8,(u,v)=>lamp(u*r,v*r,d))
     poly(lens(1,.019).slice(1),black,.58)
     patch([lens(.906,.045),lens(.794,.049)],clear,2)
     if(near){
      poly(lens(.766,.046).slice(1),0x34424b,.84)
      for(let a of sides)for(let e of sides)poly(oval(8,(u,v)=>lamp(a*.386+.106*u,e*.403+.108*v,.061)).slice(1),clear,2)
      led([[.454,.487],[.636,.474],[.751,.517]],.02,clear)
     }
    }else{
     patch((near?seq(6):[0,1]).map(v=>[lamp(av?v*.429:.1*v,v,.019),lamp(1,v,.019)]),black,.4)
     if(near){
      const wire=(pts,w,col)=>patch([-w,w].map(d=>pts.map(([u,v])=>lamp(u+d,v,.032))),col,2)
      if(av){
       wire([[.234,.069],[.599,.389],[.73,.889]],.072,clear)
       wire([[.899,.132],[.599,.389]],.074,clear)
      }else{
       wire([[.759,.078],[.781,.48],[.693,.948]],.094,clear)
       for(let j=0;j<5;j++)wire([[.279,.4+j*.1],[.32,.437+j*.1]],.139,silver)
      }
      poly(oval(10,(u,v)=>lamp(.409+.145*u,.201+.077*v,.039)).slice(1),0xacbccc,1.12)
     }
    }
   }else if(bent){
    for(let [x,w] of [[.588,.111],[.804,.079]]){
     let z=face(x,.669,.026)[2],y=x>.7?.687:.66
     disk(near?22:9,x*s,y,z,w,w*.953,black,.3,-.017)
     ring(near?22:9,x*s,y,z+.009,w,w*.95,.81,chrome,1.06,-.017)
     if(near){
      ring(20,x*s,y,z+.018,w*.761,w*.699,.86,clear,2,-.017)
      disk(14,x*s,y,z+.017,w*.419,w*.392,0x69818e,.92,-.01)
     }
    }
   }else{
    const spec=ur?[[.37,.773],[.793,.777],[.791,.677],[.594,.65]]:roy?pill(.634,.797,.418,.181,.048):may?[[.414,.736],[.617,.765],[.785,.717],[.744,.591],[.52,.608]]:[[.416,.674],[.51,.73],[.791,.69],[.77,.573],[.485,.557]]
    noseLamp(spec,black,.34,.045)
    if(near){
     if(ur){
      led([[.44,.755],[.598,.717],[.782,.761]],.018,clear,.062)
      led([[.598,.717],[.653,.676]],.021,clear,.062)
     }else if(roy){
      led([[.467,.837],[.624,.857],[.802,.837]],.018,clear,.053)
      led([[.48,.736],[.742,.736],[.801,.765]],.014,clear,.053)
     }else if(may)led([[.455,.721],[.611,.751],[.775,.725]],.019,clear,.066)
     else{
      for(let y of [.605,.678])for(let x of [.545,.707])led([[x-.038,y],[x+.026,y]],.024,clear,.064)
     }
     if(!cy)for(let u of [0,.106]){
      let x=.582+u,y=ur?.708:roy?.793:.669
      disk(11,x*s,y,face(x,y,.067)[2],ur?.033:.043,ur?.021:.032,0xb1bfca,1.09)
     }
    }
   }
   if(near){
    // Hood shutlines, crests, chamfers, rear light treatment and exhausts.
    let shut=seq(12).map(t=>hood(lerp(z1,.99*L,t),s*(.626-.18*t+.043*sin(t*Math.PI)),.005))
    trim(shut,.01,0,black,.22)
    const y=hood(-L,0)[1]-.113
    if(f||bent){
     const lens=(scale,d)=>oval(20,(u,v)=>face(s*(.636+.117*u*scale),y-.026+(bent?.064:.103)*v*scale,d,-1))
     patch([lens(1,.021),lens(.01,.021)],black,.21)
     patch([lens(.87,.039),lens(.61,.039)],0xe52222,2)
    }else if(roy){
     field(pill(s*.731,y-.093,.166,.31,.027),red,.55,.043,-1)
     field(pill(s*.731,y-.088,.121,.243,.022),0x9f1117,.74,.049,-1)
    }else{
     const lens=profile([[.316,y+.036],[.819,y+.016],[.73,y-.083],[.367,y-.059]])
     field(lens,0x710f12,.64,.04,-1)
     trim(profile([[p911||suv?0:.348,y+.014],[.61,y+.014],[.794,y-.006]]).map(([x,v])=>face(x,v,.056,-1)),.026,1,0xef2726,2)
     if(av)trim(profile([[.38,y-.039],[.528,y+.007],[.632,y-.057]]).map(([x,v])=>face(x,v,.059,-1)),.022,1,0xff3920,2)
    }
    const ex=s*(av?.226:.599),ey=av?.546:bottom+.103
    const pipe=(d,r)=>oval(16,(u,v)=>face(ex+.101*r*u,ey+.072*r*v,d,-1))
    patch([pipe(.041,1),pipe(.078,1),pipe(.078,.802)],silver,1.06)
    poly(pipe(.067,.939).slice(1),black)
   }
  }
  if(near){
   const dy=bottom+(gt?.215:.178)
   field([[-.72,bottom+.017],[.72,bottom+.017],[.769,dy-.04],[.521,dy],[0,dy-.032],[-.521,dy],[-.769,dy-.04]],carbon,.31,.034,-1)
   for(let j=-3;j<=3;j++)if(j&&gt)box(.132*j,bottom+.074,-L-.026,.017,.151,.091,black)
   if(av||f){
    field(pill(0,.535,1.44,.169,.059),black,.22,.019,-1)
    for(let j=0;j<3;j++)trim(seq(10).map(u=>face((u-.5)*1.26,.492+j*.038,.035,-1)),.011,1,0x474953,.63)
   }
   if(!av&&!f){
    trim(seq(10).map(u=>face((u-.5)*1.453,hood(-L,0)[1]-.199,.055,-1)),.018,1,lux?silver:carbon,.75)
    if(!p911&&!cy)badge([[-.05,-.042],[.05,-.042],[.05,.042],[-.05,.042]].map(([x,h])=>face(-x,hood(-L,0)[1]-.117+h,.041,-1)))
   }
   if(suv){
    box(0,capY-.027,zt0-.059,wt*1.802,.049,.237,ur?carbon:P,.68)
    box(0,capY-.021,zt0-.181,.788,.025,.01,red,.88)
   }
   if(av){
    for(let s of sides){
     box(s*.525,.93,-1.836,.06,.233,.165,carbon,.61,.107)
     box(s*.911,1.048,-1.914,.021,.128,.375,carbon,.56,.057)
    }
    box(0,1.04,-1.91,1.84,.043,.29,carbon,.61,.05)
   }
   if(av||f||p911){
    const start=backFoot-.014,end=p911?-.909:-.863
    patch(seq(5).map(t=>[-.559,0,.559].map(u=>hood(lerp(start,end,t)*L,u,.012))),carbon,.39)
    for(let i=0;i<8;i++)trim(seq(6).map(t=>hood(lerp(start,end,(i+.5)/8)*L,(t-.5)*1.09,.021)),.026,2,0x474b4d,.46)
   }
   if(roy){
    badge([[-.053,.891],[.053,.891],[.053,1.013],[-.053,1.013]].map(([x,y])=>face(x,y,.063)))
    box(0,1.04,L-.093,.046,.075,.046,chrome,1.08)
    for(let s of sides)poly([[0,1.041,L-.086],[.024*s,1.104,L-.086],[s*.081,1.135,L-.152],[s*.029,1.064,L-.122]],chrome,1.09)
   }else if(may){
    ring(20,0,.952,L-.236,.052,.052,.89,chrome,1.08)
    for(let i=0;i<3;i++)poly([[.008,.957,L-.234],[-.008,.947,L-.234],[.053*sin(i*tau/3),.952+.053*cos(i*tau/3),L-.234]],chrome,1.09)
    box(0,.877,L-.236,.011,.063,.015,chrome,1.08)
   }else{
     const w=bent?.138:.048,h=bent?.082:.063,z=bent?.93:av?.957:.939
    badge([[-w,h],[w,h],[w,-h],[-w,-h]].map(([x,d])=>hood(z*L+d,x/W,.029)))
   }
   field(pill(0,gt?.231:.351,.431,.108,.008),0xe1e3df,.247,.089)
   field(pill(0,gt?.337:.473,.431,.108,.008),0xe1e3df,.247,.086,-1)
  }
  return parts.filter(q=>q.i.length).map(q=>{
   const g=new T.BufferGeometry()
   // Body dimensions include the licence plate and nose trim, not just the painted skin.
   // Fit only the front and rear bumper caps. The axles and their arches stay fixed.
   for(let i=0;i<q.p.length;i+=3){
    const z=q.p[i+2],end=z>0?front+rf+.113:-rear+rr+.113
    if(abs(z)>end)q.p[i+2]=Math.sign(z)*lerp(end,L,(abs(z)-end)/(L+(z>0?.089:.086)-end))
    if(q.p[i+1]>H)q.p[i+1]=H
   }
   for(let [name,v,n] of [['position',q.p,3],['varnish',q.t,4],['uv',q.u,2]])g.setAttribute(name,new T.Float32BufferAttribute(v,n))
   g.setIndex(q.i);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
   return g
  })
 }
 return {fleet,make,crests,vertexShader,fragmentShader}
}
// Standalone transforms are part of B5Guide's actual occupancy list, including when
// culled. Only the active geometry enters the cached static pass. No work in animate().
const valetFleet14=LEVEL==='B2'?(()=>{
 const {fleet,make,crests,vertexShader,fragmentShader}=makeValet14(T)
 const spaces=new Map(fleet.map(c=>[c.bay,c]))
 const group=new T.Group();group.name='B2.valet';S.add(group)
 const uniforms={ceilingLight:{value:null},emblems:{value:null}}
 const material=trans=>new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,side:T.DoubleSide,transparent:trans,depthWrite:!trans})
 const solid=material(false),glassMaterial=material(true)
 function park(c,x,z,r){
  const node=c.node=new T.Group()
  node.name=c.bay+' '+c.name;node.position.set(x,0,z);node.rotation.y=r;node.updateMatrix()
  node.matrixAutoUpdate=false
  group.add(node)
  origin(x,z,r);layer='contact'
  place(flat,0,.023,0,3.43,c.L*2.69,1,0xffffff,0,-H,0,underCar)
  for(let s of [-1,1])for(let j of [c.rear,c.front])place(flat,s*(c.W-.124),.026,j,.91,1.11,1,0xffffff,0,-H,0,shadow)
  layer='';origin()
 }
 async function finish(){
  uniforms.ceilingLight.value=carFinish.uniforms.overhead.value
  uniforms.emblems.value=crests()
  for(let c of fleet){
   if(!c.node)throw Error('발렛 칸 없음 '+c.bay)
   const meshes=(high)=>make(c,high).map((g,i)=>{
    const m=new T.Mesh(g,i?glassMaterial:solid)
    m.name=c.name+(high?(i?' · glass':' · body'):' · overview')
    m.matrixAutoUpdate=false;m.visible=!high;c.node.add(m)
    return m
   })
   c.near=meshes(true);c.far=meshes(false)
   c.radius=c.near[0].geometry.boundingBox.max.x
   c.sphere=new T.Sphere(c.node.position.clone().setY(c.H/2),Math.hypot(c.radius,c.L,c.H/2))
   if(c.id%2===1||boot.mobile)await boot.frame()
  }
 }
 function select(span,hide,frustum){
  let triangles=0,visible=0,near=span<29
  for(const c of fleet){
   if(!(c.node.visible=!hide&&frustum.intersectsSphere(c.sphere)))continue
   for(const m of c.far)m.visible=!near
   for(const m of c.near)m.visible=near
   for(const m of near?c.near:c.far)triangles+=m.geometry.index.count/3
   visible++
  }
  return {visible,triangles,near}
 }
 function inspect(){
  const sum=ms=>ms.reduce((s,m)=>s+m.geometry.index.count/3,0)
  return fleet.map(c=>({bay:c.bay,name:c.name,paint:c.finish,position:c.node.position.toArray(),
   yaw:c.node.rotation.y,near:sum(c.near),far:sum(c.far),visible:c.node.visible,detail:c.near[0].visible}))
 }
 return {spaces,park,finish,select,inspect,matrices:()=>fleet.map(c=>c.node.matrix),
  find:(x,z)=>fleet.find(c=>abs(c.node.position.x-x)<.002&&abs(c.node.position.z-z)<.002)}
})():null
