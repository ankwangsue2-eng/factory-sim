/* Site in world metres. Ground sheets are cut, not hidden with depth masks. */
async function buildSite(){
  const stats={}, meshes=[], plots=[], ramps=[], approaches=[], lamps=[], beds=[], benches=[], gates=[];
  const pi=Math.PI, tau=pi*2, min=Math.min, max=Math.max, abs=Math.abs;
  let seed=111414;
  function rnd(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296 }
  function group(){return {p:[],c:[],i:[],uv:[]}}
  const skin=group(), lawn=group(), paving=group(), lit=group(), pools=group();
  const colors=new Map(), gray=0xa49b8e,dark=0x3a4142,bronze=0xb99c6d,cream=0xefe9d8,curb=0xc9c6bb,gold=0xf3be45;
  function rgb(c){
    if(!colors.has(c)){
      const col=new T.Color(c);
      if(!T.ColorManagement||T.ColorManagement.legacyMode!==false) col.convertSRGBToLinear();
      colors.set(c,col.toArray())
    }
    return colors.get(c)
  }
  function face(g,c,p,q,r,s,shade=1){
    const n=g.p.length/3, col=rgb(c), pts=s?[p,q,r,s]:[p,q,r],
    a=q[0]-p[0],b=q[1]-p[1],d=q[2]-p[2], e=r[0]-q[0],f=r[1]-q[1],h=r[2]-q[2],
    nx=abs(b*h-d*f),ny=abs(d*e-a*h),nz=abs(a*f-b*e);
    const u=nx>ny&&nx>nz?2:0,v=ny>=nx&&ny>=nz?2:1;
    for(let j=0;j<pts.length;j++){
      const point=pts[j], k=typeof shade==='number'?shade:shade[j];
      g.p.push(...point);g.c.push(col[0]*k,col[1]*k,col[2]*k);
      if(g===pools)g.uv.push(j>=2?1:0,j===1||j===2?1:0);
      else g.uv.push(point[u],point[v]);
    }
    g.i.push(n,n+1,n+2);
    if(s)g.i.push(n,n+2,n+3)
  }
  function flat(g,c,x0,x1,z0,z1,y,k=1){face(g,c,[x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0],k)}
  function box(c,x0,x1,z0,z1,y0,y1,g=skin,k=1){
    const a=[x0,y0,z0],b=[x1,y0,z0],d=[x0,y0,z1],e=[x1,y0,z1],A=[x0,y1,z0],B=[x1,y1,z0],D=[x0,y1,z1],E=[x1,y1,z1];
    const t=[.78*k,k,k,.78*k];
    face(g,c,A,D,E,B,k);face(g,c,a,b,e,d,.75*k);
    face(g,c,a,A,B,b,t);face(g,c,b,B,E,e,t);face(g,c,e,E,D,d,t);face(g,c,d,D,A,a,t)
  }
  function band(c,bot,top,g=skin,k=1){
    for(let i=0;i<top.length;i++){const j=(i+1)%top.length;face(g,c,bot[i],top[i],top[j],bot[j],k)}
  }
  function round(x,z,y,r,n=10){return Array.from({length:n},(_,i)=>[x+r*Math.cos(i*tau/n),y,z+r*Math.sin(i*tau/n)])}
  function lid(c,ring,y,x,z,g=skin){for(let i=0;i<ring.length;i++)face(g,c,[x,y,z],ring[(i+1)%ring.length],ring[i])}
  function post(c,x,z,y0,y1,r,s=r,n=10,g=skin,close=true){
    const top=round(x,z,y1,s,n);band(c,round(x,z,y0,r,n),top,g,[.82,1,1,.82]);if(close)lid(c,top,y1,x,z,g)
  }
  function glow(x,z,y,a,b,k=1){flat(pools,0xffd495,x-a,x+a,z-b,z+b,y,k)}
  // Neutral film grain, local granite joints, and a periodic clipped grass field.
  async function texture(type){
    const w=512, bytes=new Uint8Array(w*w*4), n=[4,16,64,128], knots=n.map(s=>Float32Array.from({length:s*s},()=>rnd()-.5));
    function value(i,X,Z){
      const m=n[i], u=X*m/w,v=Z*m/w,a=u|0,b=v|0,A=(a+1)%m,B=(b+1)%m,x=u-a,y=v-b,t=knots[i];
      return (1-y)*(t[b*m+a]*(1-x)+t[b*m+A]*x)+y*(t[B*m+a]*(1-x)+t[B*m+A]*x)
    }
    for(let z=0;z<w;z++){
     if(phone&&z&&z%128===0)await boot.frame()
     for(let x=0;x<w;x++){
      const p=(x+z*w)*4,grain=rnd()-.5;
      let y=241+grain*27,a=255,b=0;
      if(type==='lawn'){
        const patch=value(0,x,z)*19+value(1,x,z)*22+value(2,x,z)*20;
        y=211+patch+value(3,x,z)*30+grain*68+Math.sin((x+z)*tau/w*3)*6;
        b=patch*.48+grain*18;
      }else if(type==='stone'){
        const i=(x>>6)+8*(z>>6), sx=x%64,sz=z%64;
        y=235+grain*24+value(1,x,z)*7+knots[1][i]*17;
        if(sx===0||sz===0)y*=.68;else if(sx===1||sz===1)y+=14;
      }else if(type==='glow'){
        const r=Math.hypot(x-256,z-256)/256; y=255;a=255*max(0,1-r*r)**3;
      }
      bytes[p]=min(255,y+b);bytes[p+1]=min(255,y);bytes[p+2]=min(255,y-b);bytes[p+3]=a
    }
    }
    const tx=new T.DataTexture(bytes,w,w,T.RGBAFormat);
    const repeat=type==='lawn'?1/17:type==='stone'?1/8:type==='glow'?1:1/6;
    tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(repeat,repeat);tx.generateMipmaps=true;
    tx.magFilter=T.LinearFilter;tx.minFilter=T.LinearMipmapLinearFilter;tx.anisotropy=4;tx.needsUpdate=true;return tx
  }
  const lambert=async type=>new T.MeshLambertMaterial({vertexColors:true,map:type?await texture(type):null});
  function bake(label,b,m,cast=false,receive=true){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));geo.setIndex(b.i);
    if(b.normals)geo.setAttribute('normal',new T.Float32BufferAttribute(b.normals,3));else geo.computeVertexNormals();
    geo.computeBoundingSphere();
    const o=new T.Mesh(geo,m);o.name=label;o.matrixAutoUpdate=false;o.castShadow=cast;o.receiveShadow=receive;
    S.add(o);meshes.push(o);stats[label]=b.i.length/3; return o
  }
  // The reveal under the section and its brass fillet are separate from the pavement.
  const base=[218,397,-105,111];
  function edge(y,d){return [[218+d,y,-105+d],[397-d,y,-105+d],[397-d,y,111-d],[218+d,y,111-d]]}
  const layers=[[-4.65,.75,0],[-4.43,.54,0x34393d],[-4.08,.54,0x424648],[-3.97,.19,0x797875],[-3.86,.09,0xc4ab7f],[-3.74,.09,0x6c6155],[-3.62,0,0x948271],[-2.45,0,0x968371],[-.62,0,0xb19b82],[-.41,0,0xbbaa96],[-.24,0,0xc4b6a3],[-.125,.045,0xe5d9c7],[-.02,.045,0xb7ac9d]];
  for(let i=1;i<layers.length;i++){
    const [y,d,c]=layers[i], [b,r]=layers[i-1];
    band(c,edge(b,r),edge(y,d),skin,[.87,1,1,.87])
  }
  face(skin,0x3b4144,...edge(-4.65,.75));
  // Vertical cut faces of the front avenue below the separately modelled paving.
  flat(skin,gray,218,397,71,111,-.027);
  face(skin,gray,[218,-.03,111],[397,-.03,111],[397,.15,111],[218,.15,111]);
  for(const x of [218,397]){
    for(const [a,b,y] of [[71,75.5,.15],[75.5,103.5,0],[103.5,111,.15]]){
      const end=[[x,-.03,a],[x,-.03,b],[x,y,b],[x,y,a]];
      face(skin,gray,...(x===218?end:end.reverse()))
    }
  }
  for(const [a,b] of [[218,226],[235,242.5],[253.4,374.8],[379.5,397]]){
    const l=a+(a===218?0:1.35), r=b-(b===397?0:b===226?1.35:3.6);
    face(skin,gray,[l,-.03,71],[l,.15,71],[r,.15,71],[r,-.03,71]);
    if(l>a)face(skin,gray,[a,0,71],[l,.15,71],[l,0,71]);
    if(r<b)face(skin,gray,[r,0,71],[r,.15,71],[r+1.35,0,71])
  }
  // Occlusion on the CSS backdrop. The distance field follows the plinth's corners at every zoom.
  const contact=new T.ShaderMaterial({
    transparent:true,depthWrite:false,vertexShader:`varying vec2 v;
      void main(){v=(modelMatrix*vec4(position,1.)).xz-vec2(307.5,3.0);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;
      float penumbra(vec2 p) {vec2 d=abs(p)-vec2(88.8,107.3);return max(0.,length(max(d,0.))+min(0.,max(d.x,d.y)));}
      void main() {float a=penumbra(v),b=penumbra(v-vec2(1.2,1.45));
        gl_FragColor=vec4(0.,0.,0.,.38*exp(-.73*a)+.23*exp(-.22*b)+.08*exp(-.094*b));}`
  });
  const desk=new T.Mesh(new T.PlaneGeometry(306,340),contact);desk.rotation.x=-pi/2;desk.position.set(307.5,-4.675,3);desk.name='Plinth shadow';desk.renderOrder=-6;S.add(desk);
  // Rectangular overlays partition the entire site. No buried lawn under a ramp or road.
  const fields=[['grass',218,397,-105,71,.032]];
  function surface(key,x0,x1,z0,z1,y=.082){
    const old=fields.splice(0);
    for(const [m,a,b,c,d,h] of old){
      if(a>=x1||b<=x0||c>=z1||d<=z0){fields.push([m,a,b,c,d,h]);continue}
      if(a<x0)fields.push([m,a,x0,c,d,h]);if(b>x1)fields.push([m,x1,b,c,d,h]);
      if(c<z0)fields.push([m,max(a,x0),min(b,x1),c,z0,h]);if(d>z1)fields.push([m,max(a,x0),min(b,x1),z1,d,h])
    }
    if(key)fields.push([key,x0,x1,z0,z1,y]);
  }
  const plot=[242.5,374.8,-91.9,71];
  surface('walk',245.5,354.5,-78.2,46.9);
  surface('walk',292,308,46.9,71);
  surface('walk',292,308,-94.4,-78.2);
  surface('walk',235,245.5,-24,-15);
  surface('walk',354.5,374.8,-24,-15);
  surface('walk',371.3,374.8,-94.4,64.5);
  surface('walk',235,238.5,-94.4,71);
  surface('walk',222.6,226,-105,71);
  surface('walk',218,397,-105,-101.4);
  surface('walk',218,397,-94.4,-91.9);
  surface('walk',255,292,45.8,49.3);
  surface('walk',308,354.5,45.8,49.3);
  const roads=[[226,235,-105,71],[218,397,-101.4,-94.4],[235,240.5,-91.35,-80.45],[374.8,379.5,64.5,71]];
  for(const r of roads)surface('road',...r,0);
  const holes=[[240.5,275.5,-91.35,-80.45],[242.5,253.4,40,71],[350,374.8,64.5,71]];
  for(const r of holes)surface(null,...r);
  for(const [key,a,b,c,d,y] of fields){
    const g=key==='grass'?lawn:key==='walk'?paving:skin, col=key==='grass'?0x708e61:key==='walk'?0xcdc7bb:0x55595e;
    if(key==='grass'){
      // Same world-space swath across field cuts, with shaded edges at the walks.
      const nearby=fields.filter(([key,x0,x1,z0,z1])=>key==='walk'&&x0<b+1&&x1>a-1&&z0<d+1&&z1>c-1);
      const tone=(x,z)=>{
        let k=.94+.044*Math.sin(.27*x+.13*z)+.039*Math.sin(.45*z-.083*x);
        for(const [,x0,x1,z0,z1] of nearby)
          if(max(x0-x,x-x1,z0-z,z-z1)<.35)return k*.77;
        return k
      };
      for(let u=a;u<b-.001;u+=3.1)for(let v=c;v<d-.001;v+=3.1){
        const U=min(b,u+3.1),V=min(d,v+3.1);
        flat(g,col,u,U,v,V,y,[tone(u,v),tone(u,V),tone(U,V),tone(U,v)])
      }
    }else flat(g,col,a,b,c,d,y);
    plots.push([a,b,c,d,y]);
    // vertical foundation faces at grade transitions
    const hi=[[a,y,c],[b,y,c],[b,y,d],[a,y,d]];
    band(key==='grass'?0x797d55:0xafa99c,hi.map(([x,_,z])=>[x,-.028,z]),hi)
  }
  function kerb(x,z,h,nX,nZ,alongX=false){
    const n=Math.ceil(h/1.45);
    for(let i=0;i<n;i++){
      const a=i*h/n+.009,b=(i+1)*h/n-.009;
      box(0xc7c4b9,x+(alongX?a:min(0,nX*.22)),x+(alongX?b:max(0,nX*.22)),z+(alongX?min(0,nZ*.22):a),z+(alongX?max(0,nZ*.22):b),-.01,.136,skin,.92+.1*rnd())
    }
  }
  for(const [a,b] of [[218,226],[235,397]]){
    kerb(a,-101.4,b-a,0,-1,true);kerb(a,-94.4,b-a,0,1,true)
  }
  kerb(226,-94.4,165.4,-1,0);kerb(235,-94.4,3.05,1,0);kerb(235,-80.45,151.45,1,0);
  kerb(226,-105,3.6,-1,0);kerb(235,-105,3.6,1,0);
  kerb(379.5,64.5,6.5,1,0);kerb(374.8,64.5,4.7,0,-1,true);
  // Edge strips, worn tyre paths, flush gullies and inset centre marking.
  for(const [a,b] of [[218,225],[236,397]]){
    flat(skin,0xe4b85b,a,b,-97.97,-97.83,.013);
    for(const s of [-1,1]){
      const z=-97.9+s*3.18;flat(skin,cream,a,b,z-.055,z+.055,.011);
      for(const k of [1.06,2.53]){
        const t=-97.9+s*k; flat(skin,0x52555a,a,b,t-.21,t+.21,.006,[1,.97,.97,1])
      }
    }
  }
  for(const x of [226.4,234.6])for(const [a,b] of [[-93.7,-91.6],[-80.2,70.8]])flat(skin,cream,x-.058,x+.058,a,b,.011);
  flat(skin,cream,226.342,226.458,-91.6,-80.2,.011);
  for(let z=-93.4;z<68.2;z+=6)flat(skin,cream,230.43,230.57,z,z+3.2,.013);
  for(const x of [227.42,229.08,231.92,233.58])flat(skin,0x505358,x-.21,x+.21,-94.35,71,.006);
  flat(skin,cream,230.65,234.48,-93.8,-93.45,.013);
  for(let z=-76;z<69;z+=21)for(const x of [226.18,234.82]){
    flat(skin,0x33393a,x-.137,x+.137,z-.36,z+.36,.012);
    for(let i=-4;i<=4;i++)flat(skin,0x797d7b,x-.125,x+.125,z+i*.079-.017,z+i*.079+.017,.018)
  }
  // A flush stone spine joins the architectural walk to the south crossing.
  for(const s of [-1,1]){
    for(const a of [6.1,6.43,7.84]){
      const x=300+s*a;
      flat(skin,a===6.43?bronze:gray,x-.085,x+.085,46.04,71,.095)
    }
  }
  // Longitudinal U runs from the surface to each portal, lateral V to the driver's right.
  function trench(id,x,z,ux,uz,width,length,depth,clear,mid){
    const h=width/2, staff=id==='B1',out=id==='SW';
    const Y=u=>-depth*max(0,min(1,u/length)), P=(u,v,y)=>[x+ux*u-uz*v,y,z+uz*u+ux*v];
    function slab(c,u0,u1,v0,v1,y0,y1,g=skin){
      const [a,,b]=P(u0,v0,0),[d,,e]=P(u1,v1,0);box(c,min(a,d),max(a,d),min(b,e),max(b,e),y0,y1,g)
    }
    function ramp(c,a,b,l,r,y=0,k=1){
      face(skin,c,P(a,l,Y(a)+y),P(a,r,Y(a)+y),P(b,r,Y(b)+y),P(b,l,Y(b)+y),k)
    }
    const line=[P(0,-h,0),P(0,h,0),P(length,h,-depth),P(length,-h,-depth)];
    ramps.push({id,corners:line,width,length,depth,clearance:clear,grade:depth/length});
    ramp(0x5b5e63,0,length-3,-h,h,0,[1,1,.93,.93]);
    ramp(0x5b5e63,length-3,length,-h,h,0,[.93,.93,.4,.4]);
    for(let u=1;u<length-1;u+=4)ramp(mid,u,min(length-.25,u+2),-.07,.07,.012);
    // Copings and pickets sit clear of the driveable lane.
    function rail(a,b,lateral,cross=false){
      function bar(col,s,t,r,low,high){if(cross)slab(col,lateral-r,lateral+r,s,t,low,high);else slab(col,s,t,lateral-r,lateral+r,low,high)}
      for(const y of [.66,1.04,1.42])bar(0x596162,a,b,.024,y,y+.04);
      bar(0x787d7a,a,b,.045,1.52,1.595);
      const n=Math.ceil((b-a)/1.55);
      for(let i=0;i<=n;i++){
        const k=a+i*(b-a)/n;
        bar(0x5c6161,k-.04,k+.04,.04,.54,1.53);
        bar(dark,k-.074,k+.074,.075,.55,.6)
      }
    }
    for(const s of [-1,1]){
      const v=s*h, off=staff&&s===-1?-.49:0, a=v+s*off;
      // Sidewalls with expansion joints, dark toe course and an illuminated guidance strip.
      const n=Math.ceil(length/3);
      for(let j=0;j<n;j++){
        let u0=length*j/n,u1=length*(j+1)/n;
        if(s<0)[u0,u1]=[u1,u0];
        const F=(u,t)=>P(u,v,Y(u)+t);
        face(skin,j%2?0xbab6ae:0xc6c1b5,F(u0,0),P(u0,v,.18),P(u1,v,.18),F(u1,0),[.53,1,1,.53]);
        const u=min(u0,u1);
        if(j)slab(0x837e73,u,u+.027,v-s*.013,v,Y(u),.22)
      }
      slab(0xc1baac,0,length,a,a+s*.495,.005,.52);
      slab(0xdcd6ca,0,length,a-s*.028,a+s*.52,.52,.56);
      rail(.11,length-.11,a+s*.245);
      ramp(0x333739,.02,length,min(v-s*.4,v-s*.08),max(v-s*.4,v-s*.08),.007);
      ramp(cream,.05,length-.25,min(v-s*.51,v-s*.61),max(v-s*.51,v-s*.61),.013);
      for(let u=2;u<length;u+=3.6)slab(0xffe5ac,u-.38,u+.38,a-s*.04,a,.235,.306,lit);
      const forward=out?-1:staff?s:1, loc=length*.37, lane=h*.48*s;
      const p=(u,v)=>P(loc+forward*u,lane+forward*v,Y(loc+forward*u)+.02);
      ramp(cream,min(loc-1.8*forward,loc+.62*forward),max(loc-1.8*forward,loc+.62*forward),lane-.11,lane+.11,.016);
      face(skin,cream,p(.62,-.57),p(.62,.57),p(1.65,0));
    }
    // Light traps recede several metres into the covered tunnel.
    const L=length, top=-depth+clear+.255, reach=L+(out?2.3:6);
    if(out){
      // This piece of coping returns around the tree's flush planting grille.
      slab(0xbab6aa,L,L+.5,-h-.49,h+.49,top,.105);
      for(const [left,right] of [[-h-.49,.49],[2.31,h+.49]]){
        slab(0xbab6aa,L,L+.5,left,right,.105,.51);
        slab(0xd9d2c4,L,L+.5,left,right,.51,.56)
      }
      rail(-h-.246,.48,L+.25,true);rail(2.32,h+.246,L+.25,true);
      for(const k of [.48,2.32]){
        slab(0xbab6aa,L-1,L,k-.085,k+.085,.035,.56);
        rail(L-.96,L+.25,k)
      }
      slab(0xbab6aa,L-1.045,L-.875,.4,2.4,.035,.56);
      rail(.48,2.32,L-.96,true)
    }else{
      slab(0xbab6aa,L,L+.5,-h-(staff?0:.49),h+.49,top,.51);
      slab(0xd9d2c4,L,L+.5,-h-(staff?0:.52),h+.52,.51,.56);
      rail(-h+(staff?.246:-.246),h+.246,L+.25,true)
    }
    const k=Math.round(width/.8);
    for(let j=0;j<k;j++){
      const v=(width-.8)/k;
      slab(j%2?0x303336:gold,L-.076,L-.015,-h+.4+j*v,-h+.4+(j+1)*v,top-.25,top)
    }
    for(const s of [-1,1]){
      slab(0x868881,L-.09,L+.44,s*h,s*(h-.24),-depth,top);
      slab(0x242832,L,reach,s*h,s*(h-.14),-depth,top);
      for(let u=L+.45;u<reach;u+=1.65)
        slab(0xf5dc9c,u,u+.76,s*(h-.33),s*(h-.19),-depth+.78,-depth+.85,lit)
    }
    slab(0x0e1116,reach,reach+.04,-h,h,-depth,top);
    slab(0x1e242a,L,reach,-h,h,top,top+.05);
    ramp(0x36393b,L,reach,-h,h,0,[.8,.8,.1,.1]);
    // Bar grating across the opening at grade.
    ramp(0x272b2b,.15,.41,-h+.12,h-.12,.012);
    for(let j=-h+.16;j<h-.14;j+=.125)ramp(0x858782,.165,.39,j,j+.065,.017);
    if(staff){
      // Central access pedestal, dual arm and card readers with a contactless icon.
      slab(0x7c7e78,.5,4.2,-.257,.257,-.5,.09);
      slab(0xdacfb9,.5,4.2,-.26,.26,.09,.15);
      for(const s of [-1,1]){
        const u=s===1?2.1:2.65,r=u-1.1*s;
        slab(dark,u-.185,u+.185,-.19,.19,.15,1.19);
        slab(bronze,u-.199,u+.199,-.2,.2,.91,1.03);
        slab(0xf2eede,u-.043,u+.043,s*.174,s*2.95,1.04,1.138);
        for(let j=0;j<5;j++)slab(0xe15640,u-.048,u+.048,s*(.45+j*.56),s*(.67+j*.56),1.035,1.143);
        slab(dark,r-.075,r+.075,-.075,.075,.15,1.13);
        slab(0x6d7575,r-.158,r+.158,-.235,.235,1.02,1.41);
        slab(0x18252a,r-.132,r+.132,s*.235,s*.251,1.06,1.37);
        const [cx,,cz]=P(r,0,0);
        post(0x99ffb5,cx,cz,1.417,1.488,.061,.054,8,lit);
        for(const rad of [.055,.105,.155]){
          const q=(i,R)=>P(r+R*Math.sin(i*.32),s*.254,.0+1.13+R*Math.cos(i*.32));
          for(let i=-2;i<2;i++){
            const v=[q(i,rad),q(i+1,rad),q(i+1,rad+.012),q(i,rad+.012)];
            face(lit,0x7bf2ba,...(s===-1?v.reverse():v))
          }
        }
        gates.push({arm:P(u,s*2.95,1.09),reader:P(r,s*.25,1.21)})
      }
    }
  }
  trench('NW',240.5,-85.9,1,0,10.9,35,3.9,2.3,cream);
  // The final two metres of the original 33m opening are flush with the new boulevard apron.
  trench('SW',247.95,71,0,-1,10.9,31,3.9,3.05,gold);
  ramps[1].opening=[242.5,253.4,40,73];
  ramps[1].flushApron=[242.5,253.4,71,73];
  trench('B1',374.8,67.75,-1,0,6.5,24.8,2.75,2.1,gold);
  // Projecting pads preserve surveyed coordinates of the original light and tree.
  box(curb,251.38,253.45,44.23,45.37,-.13,.15);
  box(curb,248.39,250.31,40,41.045,-.18,.15);
  approaches.push([226,235,71],[242.5,253.4,71],[374.8,379.5,71]);
  // Public lighting, in addition to the ten fixtures on the original walk.
  function streetLight(x,z,dx,dz){
    lamps.push([x,z,dx,dz]);
    post(dark,x,z,.082,.19,.233,.21);post(0x404645,x,z,.19,.62,.139,.118);
    post(bronze,x,z,.62,.70,.124,.124);post(0x495052,x,z,.7,5.75,.095,.066);
    function bar(c,a,b,l,lo,hi,g){
      box(c,x+min(a*dx,b*dx)-l*abs(dz),x+max(a*dx,b*dx)+l*abs(dz),
          z+min(a*dz,b*dz)-l*abs(dx),z+max(a*dz,b*dz)+l*abs(dx),lo,hi,g)
    }
    bar(dark,-.11,1.65,.073,5.66,5.79);bar(dark,1.1,2.18,.213,5.626,5.802);
    bar(0xffe3ad,1.14,2.14,.177,5.58,5.63,lit);
    glow(x+dx*2.4,z+dz*2.4,.149,5,5,.76)
  }
  for(const z of [-73,-46,-19,8,35,62])streetLight(235.82,z,-1,0);
  for(const x of [243,268,293,318,343,368,391])streetLight(x,-102.32,0,1);
  for(const x of [292.82,307.18]){
    streetLight(x,56.35,x<300?1:-1,0);
    for(const z of [48.2,50.05,63.6,65.45,67.3,69.15]){
      post(dark,x,z,.082,.82,.107,.095,8);
      post(bronze,x,z,.82,.86,.098,.098,8);
      post(0xffe7ae,x,z,.86,.925,.098,.098,8,lit);
      post(dark,x,z,.925,.966,.098,.088,8)
    }
  }
  // Street furnishings stop outside the 43 original plates.
  function bench(x,z,dx,dz){
    const plank=(color,a,b,l,r,bottom,top)=>{
      const p=[x+a*dx-l*dz,z+a*dz+l*dx],q=[x+b*dx-r*dz,z+b*dz+r*dx];
      box(color,min(p[0],q[0]),max(p[0],q[0]),min(p[1],q[1]),max(p[1],q[1]),bottom,top)
    };
    for(const s of [-.72,.72]){
      plank(0x484c4a,s-.055,s+.055,-.265,.24,.082,.146);
      plank(0x555755,s-.04,s+.04,-.183,.145,.136,.456);
      plank(dark,s-.037,s+.037,-.265,.25,.43,.474);
      plank(dark,s-.038,s+.038,-.277,-.221,.47,.91);
    }
    for(let i=0;i<5;i++)plank(i%2?0xaa764a:0xb98553,-1.065,1.065,-.205+i*.102,-.115+i*.102,.47,.531);
    for(let i=0;i<2;i++)plank(i?0xb67e48:0x996844,-1.065,1.065,-.215,-.166,.66+i*.132,.773+i*.132);
    benches.push([x,z])
  }
  for(const x of [265.6,281.75,318.25,334.4])bench(x,48.78,-1,0);
  for(const z of [-57.25,-31.25,-7.25,18.75,43.75])bench(372,z,0,-1);
  // Low ground cover is distinct from the 692 surveyed plants. Baked tonal variation
  // lets the planting read at both overview and pedestrian scales.
  const foliage=[0x668449,0x798348,0x557742,0x5f8153,0x8e9958,0x6e8f4f,0x889452,0x577953];
  const leaves=group();leaves.normals=[];
  let plantSeed=57713;
  const pr=()=>((plantSeed=Math.imul(plantSeed,1664525)+1013904223)>>>0)/4294967296;
  // Painted-to-scale foliage. A tile contains a shaded spray of leaves, with
  // small clusters of blooms in selected variants. Margins remain transparent.
  function plantMap(){
    const w=512,t=128,data=new Uint8Array(w*w*4);
    for(let i=0;i<w*w;i++){data[i*4]=91;data[i*4+1]=117;data[i*4+2]=67}
    const tones=[[110,134,69],[89,124,71],[122,142,85],[98,135,71]];
    const flowers=[[236,218,163],[243,228,204],[207,139,122],[196,175,188]];
    for(let tile=0;tile<16;tile++){
      const offset=((tile>>2)*w+tile%4)*t,palette=tones[tile%4];
      function oval(x,y,r,s,angle,tint,light){
        const dx=Math.cos(angle),dy=Math.sin(angle),R=max(r,s);
        for(let j=max(2,Math.floor(y-R));j<=min(125,y+R);j++)for(let i=max(2,Math.floor(x-R));i<=min(125,x+R);i++){
          const a=((i-x)*dx+(j-y)*dy)/r,b=((j-y)*dx-(i-x)*dy)/s;
          const edge=a*a+b*b;if(edge>1)continue;
          const p=(offset+j*w+i)*4,k=light*(b<0?.84:1.01)*(1.04-edge*.14);
          data[p]=min(255,k*tint[0]); data[p+1]=min(255,k*tint[1]); data[p+2]=min(255,k*tint[2]); data[p+3]=255
        }
      }
      // Dense understory prevents holes at low mip levels.
      for(let i=0;i<9;i++)
        oval(64+26*Math.cos(i*2.4),48+19*Math.sin(i*2.4),20,22,0,palette,.6+pr()*.16);
      for(let i=0;i<180;i++){
        const a=i*2.4,r=Math.sqrt(pr());
        oval(64+46*r*Math.cos(a),49+40*r*Math.sin(a),4+pr()*4,2+pr()*2,a+.72,palette,.62+pr()*.41)
      }
      for(let row=0;row<29;row++){
        const q=(row+.5)/29,lean=(q-.5)*1.86,dx=49*Math.sin(lean*1.52),dy=(1-abs(lean)*.59)*(76+pr()*26);
        const x=64+dx*.16,y=6+pr()*7;
        oval(x+dx*.5,y+dy*.5,Math.hypot(dx,dy)*.5,1,Math.atan2(dy,dx),[105,104,56],.8);
        for(let j=0;j<17;j++){
          const f=j/17,angle=Math.atan2(dy,dx)+(j%2?1:-1)*(.45+pr()*.64);
          const r=3+pr()*4.7,l=r*.74;
          oval(x+dx*f+Math.cos(angle)*l,y+dy*f+Math.sin(angle)*l,r,r*(.29+.19*pr()+.12*(tile%2)),
            angle,palette,.84+pr()*.52+.26*f)
        }
      }
      if(tile>=8)for(let i=0;i<4;i++){
        const x=25+i*24+pr()*9,y=65+pr()*25;
        for(let j=0;j<7;j++){
          const X=x+pr()*14-7,Y=y+pr()*13-6;
          for(let k=0;k<5;k++){
            const a=tau*k/5;
            oval(X+1.5*Math.cos(a),Y+1.5*Math.sin(a),1.65,1.19,a,flowers[tile%4],.85+pr()*.38)
          }
          oval(X,Y,1.15,1.15,0,[221,164,68],1)
        }
      }
    }
    const map=new T.DataTexture(data,w,w);map.encoding=T.sRGBEncoding;
    map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;
    return map
  }
  function plantVert(p,n,tile,u,v,tint,shade){
    leaves.p.push(...p);leaves.normals.push(...n);
    leaves.uv.push((tile%4+u)*.25,((tile>>2)+v)*.25);
    leaves.c.push(tint[0]*shade,tint[1]*shade,tint[2]*shade)
  }
  function clump(x,z,y,r,h,c){
    const tint=rgb(c).map((v,i)=>.31+.69*v/rgb(0x6b8850)[i]);
    const phase=pr()*tau,species=pr()*8|0,flower=pr()<.29?8+(pr()*8|0):-1;
    // Layered outward-growing sprays, with curved lighting independent of
    // camera orientation. Staggering the tips keeps the crown asymmetrical.
    for(let i=0;i<16;i++){
      const outer=i<9,angle=phase+i*2.4+pr()*.26,ca=Math.cos(angle),sa=Math.sin(angle),
        width=r*(outer?.535:.48)*(.87+.16*pr()),H=(outer?.56+pr()*.35:.96+pr()*.28)*h,
        base=outer?.49:.04,top=outer?.76+.15*pr():.38+.17*pr(),
        tile=flower>=0&&pr()<.34?flower:pr()<.67?species:pr()*8|0,
        j=leaves.p.length/3;
      for(const side of [-1,1]){
        const A=angle+side*.59,dx=Math.cos(A),dz=Math.sin(A),w=width*side;
        const root=[x+r*ca*base-sa*w*.79,y,z+r*sa*base+ca*w*.79];
        const tip=[x+r*ca*top-sa*w,y+H*(.93+.13*pr()),z+r*sa*top+ca*w];
        plantVert(root,[dx*.94,.34,dz*.94],tile,side<0?0:1,0,tint,outer?.31:.44);
        const u=outer?.54:.26;
        plantVert(tip,[dx*u,Math.sqrt(1-u*u),dz*u],tile,side<0?0:1,1,tint,.91+pr()*.31)
      }
      leaves.i.push(j,j+1,j+2,j+1,j+3,j+2)
    }
    // Inner broad-leaf canopy, also visible from the overhead camera.
    const j=leaves.p.length/3;
    plantVert([x,y+h*.91,z],[0,1,0],species,.53,.57,tint,.83);
    for(let k=0;k<8;k++){
      const a=phase+tau*k/8,dx=Math.cos(a),dz=Math.sin(a);
      plantVert([x+.8*r*dx,y+h*(.26+pr()*.2),z+.8*r*dz],[dx*.8,.6,dz*.8],species,.5+.345*dx,.46+.285*dz,tint,.42);
      leaves.i.push(j,j+(k+1)%8+1,j+k+1)
    }
  }
  function border(x0,x1,z0,z1,raised=true){
    const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0,t=raised?.403:.068,
      s=min(w,d),cut=min(.7,s*.22),along=w>d;
    const profile=(y,margin)=>{
      const a=x0+margin,b=x1-margin,c=z0+margin,e=z1-margin;
      return [[a+cut,y,c],[b-cut,y,c],[b,y,c+cut],[b,y,e-cut],[b-cut,y,e],[a+cut,y,e],[a,y,e-cut],[a,y,c+cut]]
    };
    if(raised){
      band(0x88857f,profile(.025,.09),profile(.128,.09));
      band(0xc6bba7,profile(.126,.015),profile(t-.045,.015),skin,[.71,1,1,.71]);
      band(0xe2dac8,profile(t-.045,0),profile(t,.045));
      lid(0xd5cdbd,profile(t,.045),t,x,z)
    }
    lid(0x5a713b,profile(t+.006,raised?.158:0),t+.006,x,z);
    const rows=max(1,Math.floor(s/1.26)),count=Math.ceil(max(w,d)/1.28);
    for(let i=0;i<count;i++)for(let j=0;j<rows;j++){
      const u=(i+.5+(.25*rnd()-.125))/count, v=(j+.5+(.27*rnd()-.135))/rows;
      const X=x0+w*(along?u:v),Z=z0+d*(along?v:u);
      const r=min(.92,X-x0,x1-X,Z-z0,z1-Z)*(.87+.22*rnd()),h=r*(.48+.65*rnd());
      clump(X,Z,t+.01,r,h,foliage[Math.floor(rnd()*foliage.length)]);
    }
    beds.push([x0,x1,z0,z1])
  }
  for(const x of [261.4,277.55,314.05,330.2])border(x,x+8.4,49.4,51.55);
  for(const x of [264,278.6,309,323.6])border(x,x+12.4,68.3,70.86);
  for(const z of [-62,-36,-12,14,39])border(369.1,371.24,z,z+9.5);
  for(const z of [-72,-45,-14,9,36])border(238.58,240.58,z,z+13);
  for(const z of [-86,-59,-32,-5,22,49])border(219.95,222.42,z,z+17,false);
  for(const z of [-85,-61,-37,-13,11,35,59])border(389.4,393.2,z,z+11.6,false);
  for(const x of [277,312,332,352])border(x,x+14,-91.76,-89.34,false);
  // Tapered sweeps of low, mixed ground cover follow the long lawn margins.
  const drifts=[],plantEdges=[];
  function drift(x,z,a,b,rot){
    const co=Math.cos(rot),si=Math.sin(rot),n=24;
    const p=(u,v,y)=>[x+co*u-si*v,y,z+si*u+co*v];
    const ring=Array.from({length:n},(_,i)=>{
      const t=i*tau/n,r=.941+.04*Math.sin(t*3)+rnd()*.042;
      return p(a*Math.cos(t)*r,b*Math.sin(t)*r,.041)
    });
    plantEdges.push(...ring);
    const core=ring.map(([X,Y,Z])=>[x+(X-x)*.77,.139,z+(Z-z)*.77]);
    band(0x5d7845,ring,core,lawn,[1,.61,.61,1]);
    lid(0x466139,core,.153,x,z,lawn);
    const count=Math.ceil(a*b*.98);
    const bunch=[0x587044,0x778e4b,0x85934d,0x416343,0x678d4b,0x8e9b5a,0x626f43,0x779767,0x52694a];
    for(let i=0;i<count;i++){
      const ang=i*2.4,t=.87*Math.sqrt(i/count),u=a*t*Math.cos(ang),v=b*t*Math.sin(ang);
      const [X,_,Z]=p(u,v,0),r=min(1.44,1.38-t*.4)*(.64+.43*rnd()),h=r*(.62+.62*rnd());
      const C=bunch[(rnd()*bunch.length)|0];
      plantEdges.push(...round(X,Z,.1,r*1.11));
      clump(X,Z,.079,r,h,C);
    }
    drifts.push([x,z,a,b,rot])
  }
  for(const [z,a,b] of [[-79,8,3.5],[-55,11,3.1],[-33,8,3.6],[-14,8,3],[6,10,3.1],[29,8,3.8],[48,9,3.3],[63,5,2.8]])
    drift(z===63?384:382.35+1.28*Math.cos(z*.064),z,a,b,pi/2+.29*Math.sin(z*.12));
  for(const z of [-65,-34,-4,27,54])drift(361.8,z,7.5,3.3,pi/2+.34*Math.cos(z*.2));
  for(const [x,z,a,b,rot] of [[285,-83.9,5,2.2,-.3],[323,-83.5,8.5,2.4,.15],[345,-84,6,2.5,-.1],
    [259.3,60.5,7.6,3.4,-1.23],[286.5,58.3,5.65,2.45,-1.03],
    [313.5,58.3,5.65,2.45,1.03],[340.7,60.5,7.6,3.4,1.23]])drift(x,z,a,b,rot);
  await checkpoint('garden')
  const section=bake('Section, roads and fixtures',skin,await lambert('grain'),true);
  await checkpoint('grain')
  const shrubs=new T.MeshLambertMaterial({vertexColors:true,map:plantMap(),alphaTest:.39,side:T.DoubleSide});
  shrubs.onBeforeCompile=sh=>{
    sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>',
      T.ShaderChunk.normal_fragment_begin.replace('normal = normal * faceDirection;',''));
  };
  shrubs.customProgramCacheKey=()=> 'site-shrubs';
  bake('Low planting',leaves,shrubs,true);
  await checkpoint('shrubs')
  bake('Grass',lawn,await lambert('lawn'));bake('Granite',paving,await lambert('stone'));
  const lights=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  const haze=new T.MeshBasicMaterial({map:await texture('glow'),vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
  bake('Site LEDs',lit,lights,false,false);const spill=bake('Street wash',pools,haze,false,false);
  function night(n){lights.color.setScalar(.68+n*.69);haze.opacity=.29*n;spill.visible=n>.001}
  night(0);
  function audit(){
    const overlap=(a,b)=>max(0,min(a[1],b[1])-max(a[0],b[0]))*max(0,min(a[3],b[3])-max(a[2],b[2]));
    const area=plots.concat(holes).reduce((a,[l,r,b,t])=>a+(r-l)*(t-b),0);
    const check=[];
    if(abs(area-179*176)>1e-4)check.push('대지 면적');
    for(let j=0;j<plots.length;j++)if([...holes,...plots.slice(j+1)].some(x=>overlap(x,plots[j])>.0001))check.push('램프 지면 중첩 '+j);
    for(let j=0;j<beds.length;j++)if([...holes,...beds.slice(j+1)].some(x=>overlap(x,beds[j])>.0001))check.push('화단 중첩 '+j);
    const obstacles=fields.filter(([name])=>name!=='grass').map(row=>row.slice(1,5));
    for(let i=0;i<beds.length;i++)if(obstacles.some(x=>overlap(x,beds[i])>.0001))check.push('보행로 점유 '+i);
    for(const [a,b,c,d] of [...obstacles,...holes,...beds])
      if(plantEdges.some(([x,_,z])=>x>a&&x<b&&z>c&&z<d))check.push('식재 경계 '+a+', '+c);
    // Confirm that the visible, indexed triangles leave a continuous driveable grade.
    const samples=[],down=new T.Vector3(0,-1,0);
    const expected=[[240.5,-85.9,1,0,35,3.9],[247.95,71,0,-1,31,3.9],[374.8,67.75,-1,0,24.8,2.75]];
    for(const [index,[x,z,ux,uz,length,depth]] of expected.entries()){
      for(const t of [.21,.53,.93]){
        const u=length*t,xx=x+ux*u-uz*.94,zz=z+uz*u+ux*.94;
        const ray=new T.Raycaster(new T.Vector3(xx,2,zz),down);
        const hit=ray.intersectObject(section,false)[0];
        if(!hit||abs(hit.point.y+t*depth)>.025)check.push('경사면 '+index+' / '+t);
        else samples.push(hit.point.toArray().map(x=>+x.toFixed(4)))
      }
    }
    for(const o of meshes)if(!Number.isFinite(o.geometry.boundingSphere.radius))check.push(o.name+' 형상');
    if(gates.length!==2||ramps.length!==3)check.push('램프 / 차단기');
    return {errors:check,base,plot,roads,approaches,ramps,samples,gates,streetLights:lamps.length,planters:beds.length,groundCover:drifts.length,benches:benches.length,area,stats};
  }
  return {night,audit}
}
