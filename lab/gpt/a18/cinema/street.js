/* R12 · Concourse and concessions. Plan metres +x east, +y north. */
function buildStreet(C) {
  const {THREE:T,art,text,light,wall,door,obstacle,layer,tally,ao}=C;
  const tau=2*Math.PI, {sin,cos,min,max,sqrt}=Math;
  const walnut=0x5a3b26, darkWood=0x3e2817, bronze=0x8c6a43, edge=0xb89b6a, rim=0x6e5233;
  const black=0x121318, navy=0x1f2a44, ivory=0xede8e0, onyx=0xd9c7a7;
  const amber=C.glow(0xffc98a,.7),milk=C.glow(0xffebc7,.62),dim=C.glow(0xffb364,.26);
  const warm=C.glow(0xffd9a8,.83),cove=C.glow(0xffd6a5,.72);
  const strip=(...args)=>cinemaStrip12(C,...args);
  const westLamps=Array.from({length:10},(_,i)=>13.69+2.4*i);
  const eastLamps=[31.52,33.92,36.32,38.72,40.04,43.95,45.68];
  function wallWash(x,y,h,w,H,dir,o){
    const wash=light(x,y,h-.012,w,H,0xffd9a8,o);
    wash.rotation.set(0,dir,0);
    return wash
  }
  const arc=x=>14-10*sqrt(max(0,1-((x-40)/20)**2));
  let seed=27110607;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const tone=(c,t)=>[16,8,0].reduce((s,b)=>s+(min(255,Math.round((c>>b&255)*t))<<b),0);
  const nfmt=n=>'#'+n.toString(16).padStart(6,'0');
  // Distant views share the same solid footprints. The lower caps, rolled
  // cushion seams, curved plinth bevels and other subpixel parts lose facets.
  const coarse=new Map();
  function proxy(mesh,key,make){
    if(!mesh?.userData)return mesh;
    let g=coarse.get(key);
    if(!g){g=make();coarse.set(key,g)}
    mesh.userData.farGeo=g;return mesh
  }
  function empty(){
    const g=new T.BufferGeometry();
    for(let k of ['position','normal'])g.setAttribute(k,new T.Float32BufferAttribute([],3));
    return g
  }
  function capless(w=1,h=1,d=1,top=false){
    const g=new T.BoxGeometry(w,h,d),a=Array.from(g.index.array);
    g.setIndex(top?a.slice(12,18):a.filter((_,i)=>i<18||i>=24));return g
  }
  function B(x,y,h,w,d,H,c,angle=0,o=1){
    const m=C.box(x,y,h,w,d,H,c,angle,o);
    if(max(w,d,H)<.095)return proxy(m,'hide',empty);
    if(H<.03&&min(w,d)>H)return proxy(m,'tile',()=>capless(1,1,1,true));
    if(min(w,H,d)<.022){
      const k=w<=H&&w<=d?0:(d<H?24:12);
      return proxy(m,'strip'+k,()=>{const g=new T.BoxGeometry();g.setIndex(Array.from(g.index.array).slice(k,k+6));return g})
    }
    return proxy(m,'box',capless)
  }
  function cylinderLOD(mesh,r,H,n,ratio=1){
    if(!mesh?.userData)return mesh;
    const k=min(n,r>.6?10:r>.21?6:r>.087?5:4);
    if(r<.075&&H<.141)return proxy(mesh,'hide',empty);
    const top=H<.061&&r>.085,cap=H<.2||r>.1;
    return proxy(mesh,'tube'+[k,ratio,top,cap].join(':'),()=>{
      const g=new T.CylinderGeometry(ratio,1,1,k,1,!cap),a=Array.from(g.index.array);
      if(cap)g.setIndex(a.slice(top?6*k:0,9*k));return g
    })
  }
  function Y(x,y,h,r,H,c,n=12,rt=r){
    return cylinderLOD(C.cyl(x,y,h,r,H,c,n,rt),r,H,n,rt/r)
  }
  function bar(x,y,h,u,v,z,r,c,n=8){
    return cylinderLOD(C.bar(x,y,h,u,v,z,r,c,n),r,Math.hypot(u-x,v-y,z-h),n)
  }
  // A single deterministic atlas, one cutout batch per occupied level. Wood
  // grain follows each herringbone plank. No billboard tracks the camera.
  function surfaces(){
    if(typeof document==='undefined')return null;
    const map=document.createElement('canvas');map.width=map.height=1024;
    const g=map.getContext('2d');if(!g)return null;
    const fill=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    function stroke(c,t,x,y,a,b){g.strokeStyle=c;g.lineWidth=t;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
    fill('#3a2717',0,0,512,512);
    g.save();g.beginPath();g.rect(0,0,512,512);g.clip();g.translate(256,256);g.rotate(Math.PI/4);
    const p=512/(16*Math.SQRT2);
    for(let j=-28;j<28;j++) for(let i=-4;i<5;i++) {
      for(let k=0;k<2;k++){
        g.save();g.translate((i*8-j+4*k)*p,j*p);g.rotate(k*Math.PI/2);
        if(k)g.translate(0,-p);
        fill(nfmt(tone(0x6b4a31,.94+rnd()*.12)),.4,.4,p*4-.85,p-.8);
        fill('#ffdab229',.6,.5,p*4-1,1);
        for(let q=0;q<13;q++)fill(rnd()>.5?'#341b0e22':'#f9deb516',rnd()*2*p,1+rnd()*(p-2),rnd()*1.93*p,.85);
        g.restore()
      }
    }
    g.restore();
    for(let i=0;i<16;i++){
      const x=512+i*24;
      fill('#1e140c',x,0,24,512);fill(nfmt(tone(walnut,.86+.28*rnd())),x+.5,0,21,512);
      for(let j=0;j<34;j++){
        let X=x+2+18*rnd(),a=-220+rnd()*732;
        stroke(rnd()>.5?'#28110444':'#f0c69a1e',.3+rnd()*1.7,X,a,X+2*rnd()-1,a+90+rnd()*370)
      }
      fill('#c898655c',x+1,0,1.2,512)
    }
    const grad=g.createLinearGradient(896,0,1024,0);
    ['#6e5233','#b4925e','#d4b884','#886439','#ad8a54','#785531'].forEach((c,i)=>grad.addColorStop(i/5,c));
    fill(grad,896,0,128,512);
    for(let t=0;t<500;t++)fill(rnd()>.5?'#f6cd881a':'#4125081f',896,rnd()*512,128,.6);
    // Silvery olive leaves and broader, rounded fig leaves.
    function branch(tx,ty,fig){
      g.save();g.translate(tx,ty);g.beginPath();g.rect(0,0,256,256);g.clip();
      const leaf=(x,y,a,l)=>{
        g.save();g.translate(x,y);g.rotate(a);
        const w=l*(fig?.41:.21),s=fig?.53:.43;
        for(let side of [-1,1]){
          const shade=Math.round((side>0?182:210)+rnd()*45);
          g.fillStyle='rgb('+shade+','+shade+','+shade+')';
          g.beginPath();g.moveTo(0,0);g.bezierCurveTo(l*.2,side*w,l*s,side*w,l,0);
          g.quadraticCurveTo(l*s,side*w*.06,0,0);g.fill()
        }
        g.restore()
      };
      const X=t=>128+9*sin(t*6)+8*t;
      for(let j=0;j<13;j++){
        const k=j/13,x=X(k),y=251-214*k;
        const side=j%2?1:-1,u=side*(30+59*sin(k*Math.PI))*(.85+.15*rnd()),v=-28-20*rnd();
        stroke('#836852',3-2*k,x,y,X(k+1/13),y-17);
        stroke('#96836b',1.8,x,y,x+u,y+v);
        for(let t=1;t<=9;t++){
          const f=t/10;
          leaf(x+u*f,y+v*f,Math.atan2(v,u)+(t%2?1:-1)*(.55+rnd()*.65),(fig?29:22)+17*rnd())
        }
        leaf(x+u,y+v,Math.atan2(v,u),27)
      }
      g.restore()
    }
    branch(0,512,false);branch(256,512,true);
    // Jacquard carpet and sand-coloured veined stone.
    fill('#1f2a44',512,512,256,256);
    for(let i=0;i<=256;i+=64) for(let j=0;j<=256;j+=64){
      g.save();g.beginPath();g.rect(512,512,256,256);g.clip();
      g.translate(i+512,j+512);g.rotate(Math.PI/4);
      g.strokeStyle='#2a3757';g.lineWidth=2;g.strokeRect(-19,-19,38,38);
      g.strokeStyle='#354058';g.lineWidth=1;g.strokeRect(-15,-15,30,30);
      fill('#b89b6a99',-1,-1,2,2);g.restore()
    }
    fill('#d9c7a7',768,512,256,256);
    for(let i=0;i<920;i++)fill(rnd()>.4?'#7053310f':'#ffeecc29',768+rnd()*248,512+rnd()*254,1+rnd()*7,1+rnd());
    fill('#bfae90',768,512,256,1.4);fill('#bfae90',768,512,1.5,256);fill('#bfae90',768,640,256,1.4);
    // Abstract graphical controls. The poster thumbnails use supplied originals.
    const glass=g.createLinearGradient(0,768,256,1024);
    glass.addColorStop(0,'#303e5e');glass.addColorStop(.55,'#1a2841');glass.addColorStop(1,'#0e1729');
    fill(glass,0,768,256,256);fill('#b38d56',19,779,218,1.7);
    for(let i=0;i<3;i++){
      fill('#d7ad6f',132,805+i*40,98,3.2);fill('#8196b4',132,816+i*40,65,2.2);
      fill('#667997',132,822+i*40,44,2.2)
    }
    for(let k=0;k<4;k++)fill(k===0?'#b3905e':'#374661',19+56*k,944,49,19);
    fill('#dbc294',19,982,217,23);
    // Three free cells in the existing interior atlas: 10 cm tiles, rubber and stone.
    fill('#2a3757',256,768,256,256);
    for(let i=0;i<16;i++)for(let j=0;j<16;j++)
      fill(nfmt(tone(navy,.95+rnd()*.1)),256+i*16+.3,768+j*16+.3,15.4,15.4);
    fill('#3b3b3e',512,768,256,256);
    g.fillStyle='#333336';
    for(let i=0;i<32;i++)for(let j=0;j<32;j++){
      g.beginPath();g.arc(516+8*i,772+8*j,2,0,tau);g.fill()
    }
    for(let i=0;i<2;i++){
      const y=768+128*i;
      fill(i?'#3a3633':'#ede6da',768,y,256,128);
      g.save();g.beginPath();g.rect(768,y,256,128);g.clip();
      for(let j=0;j<(i?5:12);j++){
        let a=650+360*rnd();
        for(let k=0;k<64;k++){
          const b=a+rnd()*5-1;
          stroke(i?'#6e686288':'#d5ccbe99',.4+rnd()*.7,a,y+2*k,b,y+2*k+2);a=b
        }
      }
      g.restore()
    }
    map.id='cinemaAtlas1024';
    const tex=new T.CanvasTexture(map);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;
    return new T.MeshLambertMaterial({map:tex,side:T.DoubleSide,alphaTest:.29,vertexColors:true})
  }
  const finish=surfaces();
  const tiles={floor:[0,0,512,512],slats:[512,0,384,512],brass:[896,0,128,512],olive:[0,512,256,256],fig:[256,512,256,256],rug:[512,512,256,256],stone:[768,512,256,256],ui:[0,768,256,256],tile:[256,768,256,256],rubber:[512,768,256,256],marble:[768,768,256,128],dark:[768,896,256,128]};
  let P=[],N=[],U=[],D=[],I=[],farIndices=[],wallBands18=[];
  const tint=v=>new T.Color(v).convertSRGBToLinear().toArray();
  function patch(a,b,c,d,tile,tint1=0xffffff,tint2=tint1,fw=1,fh=1,u0=0,v0=0,irradiance=null){
    if(!finish)return;
    const idx=P.length/3,[x,y,w,h]=tiles[tile];
    const nc=new T.Vector3().crossVectors(new T.Vector3(b[0]-a[0],b[2]-a[2],a[1]-b[1]),new T.Vector3(d[0]-a[0],d[2]-a[2],a[1]-d[1])).normalize();
    for(let v of [a,b,c,d]){
      P.push(v[0],v[2],-v[1]);N.push(nc.x,nc.y,nc.z)
    }
    const l=(x+1.5+(w-3)*u0)/1024,r=l+(w-3)*fw/1024,top=1-(y+1.5+(h-3)*v0)/1024,bot=top-(h-3)*fh/1024;
    U.push(l,bot,r,bot,r,top,l,top);
    if(irradiance)for(let v of [a,b,c,d])D.push(...irradiance(v));
    else{const ca=tint(tint1),cb=tint(tint2);D.push(...ca,...ca,...cb,...cb)}
    I.push(idx,idx+1,idx+2,idx+2,idx+3,idx)
    if(tile!=='fig'&&tile!=='olive'||idx%16===0)farIndices.push(idx,idx+1,idx+2,idx+2,idx+3,idx)
  }
  function flush(name){
    if(!P.length)return;
    const g=new T.BufferGeometry();
    for(let [k,a,n] of [['position',P,3],['normal',N,3],['uv',U,2],['color',D,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,n));
    g.setIndex(I);const m=new T.Mesh(g,finish);m.name='concourse.'+name;
    if(wallBands18.length)m.userData.wallBands18=wallBands18;
    wallBands18=[];
    if(farIndices.length<I.length){
      const far=new T.BufferGeometry();
      for(const [k,a] of Object.entries(g.attributes))far.setAttribute(k,a);
      far.setIndex(farIndices);m.userData.farGeo=far
    }
    C.add(m);
    P=[];N=[];U=[];D=[];I=[];farIndices=[]
  }
  function mat(x0,y0,x1,y1,h,t='floor',s=4){
    for(let x=x0;x<x1-.0001;x+=s)for(let y=y0;y<y1-.0001;y+=s){
      const a=min(x1,x+s),b=min(y1,y+s);
      patch([x,y,h],[a,y,h],[a,b,h],[x,b,h],t,0xffffff,0xffffff,(a-x)/s,(b-y)/s)
    }
  }
  function panels(x,y,a,b,lo,hi,t='slats',s=2.4){
    const first18=P.length/3;
    const L=Math.hypot(a-x,b-y),p=(u,z)=>[x+(a-x)*u/L,y+(b-y)*u/L,z];
    // Bake warm light into the walnut panels at the same positions as
    // the sconces. Preserve the grain across the subdivided strips.
    const lampRow=hi===6&&x===a&&(x===50.077||x===59.923&&y>30)?(x<51?westLamps:eastLamps):null;
    const kiosk=hi===6&&b===y&&y<12.1;
    const irradiance=([,z,h])=>{
      let warmth=0;
      if(lampRow)for(let lamp of lampRow){
        const v=h-2.41,r=.23+.39*max(0,v);
        warmth+=Math.exp(-((z-lamp)**2/(r*r)+v*v/(v<0?.15:.39)))*1.8
      }
      if(kiosk)warmth+=1.72*Math.exp((h-6)*2.75);
      const ambient=.58+.42*min(1,h/.68);
      return [ambient+warmth,ambient+.68*warmth,ambient+.31*warmth]
    };
    const bands=[lo,...(lampRow?[.19,1.6,2.15,2.44,2.81,3.2]:[.15,.6,4.9,5.56,5.86]).filter(h=>h>lo),hi];
    for(let u=0;u<L-.0001;u+=s){
      const v=min(u+s,L);
      if(finish&&(lampRow||kiosk)){
        const n=lampRow?Math.ceil((v-u)/.30):1;
        for(let i=0;i<n;i++)for(let j=1;j<bands.length;j++){
          const l=u+i*(v-u)/n,r=u+(i+1)*(v-u)/n,h=bands[j-1],top=bands[j];
          patch(p(l,h),p(r,h),p(r,top),p(l,top),t,0,0,(r-l)/s,(top-h)/(hi-lo),(l-u)/s,(hi-top)/(hi-lo),irradiance)
        }
        continue
      }
      patch(p(u,lo),p(v,lo),p(v,hi),p(u,hi),t,0xc4b3a0,0xffffff,(v-u)/s)
    }
    if(hi-lo>=3&&P.length/3>first18)
      wallBands18.push([first18,P.length/3,(x+a)/2,(y+b)/2,Math.atan2(b-y,a-x)])
  }
  // Low-poly upholstered forms. Each section rolls over the seam instead of
  // exposing rectangular joints between pads and armrests.
  function pillow(x,y,h,w,d,H,c,a=0,lean=0){
    const m=[],v=[],p=cos(a),q=sin(a);
    const L=[[-.83,-1],[.83,-1],[1,-.8],[1,.8],[.83,1],[-.83,1],[-1,.8],[-1,-.8]];
    for(let [z,s] of [[0,.88],[.19,1],[.82,1],[1,.88]])for(let [r,t] of L){
      let X=r*w*.5*s, Z=t*d*.5*s+lean*z;
      v.push(x+p*X-q*Z,h+z*H,-y-q*X-p*Z)
    }
    for(let j=0;j<3;j++)for(let i=0;i<8;i++){
      const k=8*j+i,b=8*j+(i+1)%8;m.push(k,b,k+8,b,b+8,k+8)
    }
    for(let i=1;i<7;i++)m.push(24,24+i,25+i,0,i+1,i);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(m);g.computeVertexNormals();
    const m1=new T.Mesh(g,C.mtl(c));
    m1.userData.farGeo=capless(w,H,d).rotateY(a).translate(x-q*lean*.5,h+H*.5,-y-p*lean*.5);
    C.add(m1)
  }
  function bin(x,y){
    B(x,y,0,.65,.37,.72,rim);B(x,y,.72,.69,.41,.055,edge);
    panels(x-.32,y-.19,x+.32,y-.19,.04,.71,'brass',.33);
    for(let k of [-1,1])Y(x+.17*k,y,.775,.11,.008,black,10);
    obstacle(x,y,.69,.41);ao(x,y,0,1.22,.8,.36);tally('bins')
  }
  function divider(x,y0,y1,key){
    for(let y of [y0,y1]){
      Y(x,y,.004,.12,.035,rim,9,.102);Y(x,y,.032,.045,.805,bronze,7,.026);
      Y(x,y,.82,.052,.09,edge,8);ao(x,y,0,.52,.52,.44);tally(key)
    }
    for(let j=0;j<4;j++){
      const a=j/4,b=a+.25;
      bar(x,y0+(y1-y0)*a,.85-.16*sin(a*Math.PI),x,y0+(y1-y0)*b,.85-.16*sin(b*Math.PI),.027,navy,5)
    }
    B(x,(y0+y1)/2,.002,.03,y1-y0,.004,edge);obstacle(x,(y0+y1)/2,.18,y1-y0+.2)
  }
  function planting(x,y,fig,height){
    // 50 mm off the east stone cap leaves a clear turning circle at the
    // return from Hall 1. Its collision footprint uses the same radius.
    const scale=x<25?.60:x===46?1.15:1.20;
    const wood=fig?0x604b36:0x6b5640;
    const spread=x>45?.69:(x<25?.70:.86);
    const leaf=fig?0x5d8b45:0x889b60;
    function clip(X,Y,z){
      const u=max(21.14,X);
      // Trim the few tips that extend beyond the elliptical reveal.
      const south=arc(u)+.105, north=x<25?11.91:10.81;
      return [u,max(south,min(Y,north)),z]
    }
    C.obstacles.push([x,y,2*scale,2*scale,'circle']);
    tally(fig?'figs':'olives');tally('planters');
    ao(x,y,0,4.8,4.4,.28);ao(x,y,0,2.68,2.68,.72);
    // Keep the back of the stone planter flush with the elliptical reveal.
    const ring=(r,h,R,H,c)=>{
      const a=[],ix=[],far=[],n=24;
      for(let i=0;i<n;i++){
        const k=tau*i/n;
        for(let [rad,t] of [[r,h],[R,H]]){
          const [X,Z]=clip(x+scale*rad*cos(k),y+scale*rad*sin(k),t);
          a.push(X,t,-Z)
        }
        const p=2*i,q=2*((i+1)%n);ix.push(p,q,p+1,q,q+1,p+1)
        if(i%3===0){const v=2*((i+3)%n);far.push(p,v,p+1,v,v+1,p+1)}
      }
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(ix);g.computeVertexNormals();
      const m=new T.Mesh(g,C.mtl(c));m.userData.farGeo=g.clone().setIndex(far);C.add(m)
    };
    ring(.85,0,.85,.102,rim);ring(.85,.102,.95,.124,dim);
    ring(.95,.124,1,.41,0xcfc2aa);ring(1,.41,.97,.45,0xcfc2aa);
    ring(.97,.45,.68,.45,0xcfc2aa);ring(.68,.45,.65,.35,0x81735e);
    ring(.65,.35,0,.35,0x433626);
    for(let j=0;j<3;j++){
      const a=tau*j/3+.24,X=x+.51*scale*cos(a),Z=y+.51*scale*sin(a);
      Y(X,Z,.35,.082,.027,black,9);Y(X,Z,.377,.065,.004,milk,9);
      light(X,Z,.376,.68,.63,0xffc282,.52);tally('uplights')
    }
    light(x,y,0,2.4,2.4,0xffd9a8,.10);
    for(let j=0;j<17;j++){
      const a=tau*j/17,r=(.26+.32*rnd())*scale,X=x+r*cos(a),Z=y+r*sin(a);
      for(let f=0;f<2;f++){
        let b=a+f*1.1;
        patch([X-.11*cos(b),Z-.11*sin(b),.35],[X+.11*cos(b),Z+.11*sin(b),.35],
          [X+.16*cos(b),Z+.16*sin(b),.48+.16*rnd()],[X-.14*cos(b),Z-.14*sin(b),.49+.13*rnd()],
          'fig',0x59603c,0xb1a85c)
      }
    }
    function branch(a,b,r,s,n=5){
      const A=new T.Vector3(a[0],a[2],-a[1]),V=new T.Vector3(b[0],b[2],-b[1]).sub(A);
      const g=new T.CylinderGeometry(s,r,V.length(),n,1,true);
      // Three pools uplight each trunk, with a warm falloff at the canopy.
      const attr=g.attributes.position,col=[];
      for(let j=0;j<attr.count;j++){
        const m=attr.getY(j)>0?b[2]:a[2];
        const fall=2.35*Math.exp(-m*.76);
        col.push(1+fall,1+fall*.62,1+fall*.27)
      }
      g.setAttribute('color',new T.Float32BufferAttribute(col,3));
      const m=new T.Mesh(g,C.mtl(tone(wood,.85+.24*rnd())));
      m.position.copy(A.addScaledVector(V,.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),V.normalize());
      if(r<.04)proxy(m,'hide',empty);
      else m.userData.farGeo=new T.CylinderGeometry(s,r,g.parameters.height,4,1,true);
      C.add(m)
    }
    function crown(X,Z,h,r,j){
      const shade=.96+.30*rnd(), fol=fig?'fig':'olive';
      for(let k=0;k<15;k++){
        const a=(k*2.39996+j*2.21),f=.32+.68*sqrt(rnd()),sp=r*(.54+.27*rnd());
        const ex=X+r*cos(a)*f,ey=Z+r*sin(a)*f,ez=h+(.62-f)*r*.73+r*(rnd()-.4)*.73;
        const yaw=a+Math.PI*.5+(rnd()-.5)*1.3,l=sp*cos(yaw),d=sp*sin(yaw),o=.36+.78*rnd();
        const top=ez+sp*(1.4-o)*1.43,t=.74+.28*rnd();
        const c=clip(ex+sp*cos(a)*o,ey+sp*sin(a)*o,min(height,top));
        const bot=clip(ex-.45*sp*cos(a)*o,ey-.45*sp*sin(a)*o,ez-.46*sp);
        patch(clip(bot[0]-l*.8,bot[1]-d*.8,bot[2]),clip(bot[0]+l*.8,bot[1]+d*.8,bot[2]),
          clip(c[0]+l,c[1]+d,c[2]),clip(c[0]-l,c[1]-d,c[2]),fol,tone(leaf,t*(1+.83*(1-bot[2]/height))),tone(leaf,shade*t*1.35))
      }
    }
    const base=[x,y,.35],split=clip(x+.12*rnd(),y+.11,.99+rnd()*.72);
    branch(base,split,.19,.135,9);
    for(let k=0;k<3;k++){
      const u=2.0944*k+x*2.1,stem=clip(x+.37*cos(u),y+.37*sin(u),2.54+.57*rnd());
      branch(split,stem,.12,.09,7);
      for(let j=0;j<3;j++){
        const a=u+(j-1)*.74,r=(j===1?.64:1.22)*spread,b=height*(j===1?.8:.62)+rnd()*.45;
        const m=clip(x+cos(a)*r*.72,y+sin(a)*r*.72,(b+stem[2])/2);
        const v=clip(x+cos(a)*r,y+sin(a)*r,b);
        branch(stem,m,.081,.048);branch(m,v,.052,.028);
        for(let i=0;i<4;i++){
          const theta=a+i*1.57+.38*rnd(),rr=(.52+.45*rnd())*spread,z=b+(i===2?1.1:rnd()*.95);
          const e=clip(v[0]+cos(theta)*rr,v[1]+sin(theta)*rr,min(height-.54,z));
          branch(v,e,.032,.009,4);crown(...e,(.67+.31*rnd())*spread,i+4*j+k)
        }
      }
    }
  }
  function wallBench(east){
    // Pitch is measured along the oval. The east bench has a narrow
    // walnut shelf between its two banks to clear the existing fig bowl.
    const seats=C.lobbyBenchSeats18||=[],pitch=east?.475:.537;
    let x=east?47.46:20.85;
    const step=width=>{
      const left=x;
      for(let k=0;k<20;k++){
        const slope=(x-40)/(4*(14-arc(x)));
        x+=width*.05/sqrt(1+slope*slope)
      }
      const a=Math.atan2(arc(x)-arc(left),x-left),X=(x+left)/2,Y=(arc(x)+arc(left))/2;
      return {a,at:v=>[X-sin(a)*v,Y+cos(a)*v]};
    };
    for(let j=0;j<8;j++){
      if(east&&j===4)for(let k=0;k<4;k++){
        const {a,at}=step(.432);
        B(...at(.17),.487,.433,.165,.06,walnut,a);
        B(...at(.112),.547,.431,.052,.349,walnut,a);
        B(...at(.112),.896,.431,.055,.022,edge,a)
      }
      const {a,at}=step(pitch),base=.325,pad=pitch-.042;
      B(...at(base),.005,pitch-.04,.384,.113,rim,a);
      B(...at(base),.118,pitch-.042,.398,.023,dim,a);
      B(...at(base),.141,pitch-.033,.436,.182,0xe7dfd1,a);
      B(...at(base),.323,pitch-.034,.447,.052,walnut,a);
      B(...at(.119),.375,pitch-.02,.057,.524,walnut,a);
      B(...at(.119),.899,pitch-.02,.063,.019,edge,a);
      pillow(...at(.352),.375,pad,.382,.093,0x762839,a);
      pillow(...at(.196),.468,pad,.086,.401,0x62202d,a,-.027);
      ao(...at(.385),0,.97,.86,.32);
      const [X,Y]=at(.345);
      seats.push({x:X,y:Y,h:.468,face:a+Math.PI,bank:east?'E':'W',index:j+1});
      obstacle(X,Y,Math.abs(cos(a))*pitch+Math.abs(sin(a))*.48,Math.abs(sin(a))*pitch+Math.abs(cos(a))*.48)
    }
    tally('lobbyWallBenches');tally('lobbyWallSeats',8)
  }
  function tickets(){
    // At the escalator the wall recedes one metre. A short return closes
    // the end beside the first kiosk. No bins intrude on the 1.8 m passage.
    for(let [a,b,y] of [[21,34,12],[35,36.8,12],[36.8,43.2,11]]){
      wall(a,y,b,y,0,6,walnut);panels(a,y-.078,b,y-.078,0,6);
      B((a+b)/2,y-.09,.035,b-a,.079,.092,rim);B((a+b)/2,y-.138,.126,b-a,.028,.021,dim)
    }
    B(34.5,12,2.3,1,.14,3.7,walnut);panels(34,11.922,35,11.922,2.3,6);
    door('D19',34.5,12,0,1,'S','staff');
    wall(36.8,11,36.8,12,0,6,walnut);panels(36.72,12,36.72,11,0,6);
    B(33.87,11.894,1.12,.115,.063,.17,black);B(33.87,11.86,1.25,.07,.009,.014,amber);
    for(let x of [21.08,25.9,30.7,33.95,35.05,36.7,43.18,45.95])B(x,x<36.8?11.902:10.902,0,.041,.043,6,bronze);
    for(let [a,b,y] of [[21,36.8,12],[36.8,46,11]]){
      B((a+b)/2,y-.107,5.86,b-a,.17,.14,bronze);
      B((a+b)/2,y-.202,5.955,b-a,.031,.042,cove);
      strip(a,y-1.12,b,y-1.12,0,2.12,0xffd6a5,.14);
      strip(a,y-.12,b,y-.12,0,.46,0x121318,.29);
      for(let i=a+1;i<b;i+=2.15)wallWash(i,y-.084,5.77,3.5,1.13,0,.14)
    }
    B(36.7,11.5,5.86,.17,1,.14,bronze);B(36.598,11.5,5.955,.031,1,.042,amber);
    // Bronze-mounted cinema mark and schedule panels.
    B(40,10.86,2.75,2.12,.108,.9,bronze);
    B(40,10.797,2.785,2.035,.022,.83,0xf0e7d3);
    art('로고_01.png',40,10.777,3.2,2,.8,'S');
    B(42.23,10.81,2.007,1.66,.17,.96,black);
    if(C.media)C.media('S-LOBBY1',42.23,10.719,2.487,1.6,.9,'S');else art('시간표_01.png',42.23,10.719,2.487,1.6,.9,'S');tally('ticketDisplay');
    for(let i=0;i<8;i++){
      let x=37.2+.8*i;
      // Kiosk front at y=10.2, actual case depth .5 m.
      B(x,10.45,0,.743,.482,.093,rim);B(x,10.45,.093,.70,.446,.8,darkWood);
      panels(x-.341,10.221,x+.341,10.221,.103,.883,'slats',1.6);
      B(x,10.45,.881,.783,.49,1.019,bronze);
      B(x,10.225,.91,.73,.041,.953,black);
      patch([x-.317,10.198,.988],[x+.317,10.198,.988],[x+.317,10.198,1.787],[x-.317,10.198,1.787],'ui');
      art('hall'+(i%4+1)+'_poster.jpg',x-.134,10.191,1.472,.271,.407,'S');
      B(x,10.22,.667,.39,.038,.12,black);B(x,10.196,.722,.248,.013,.011,edge);
      B(x-.059,10.186,.667,.123,.026,.054,ivory);
      B(x+.222,10.219,.743,.129,.034,.12,black);B(x+.222,10.20,.787,.091,.016,.016,amber);
      B(x,10.212,1.881,.76,.019,.015,edge);
      ao(x,10.317,0,1.24,1.36,.54);light(x,9.95,0,1.05,1.44,0xffdb9b,.18);
      tally('kiosks')
    }
    obstacle(40,10.45,6.4,.5);
    // Manned windows hollow all the way through, with a desk on the staff side.
    B(44.6,11,2.21,2.8,.17,3.79,walnut);panels(43.2,10.905,46,10.905,2.21,6);
    B(44.6,10.842,2.313,2.43,.135,.362,bronze);
    text('매표  /  TICKET',44.6,10.768,2.494,2.31,.305,'S','#ffe5b0','#38281e');
    for(let x of [43.22,44.6,45.926])B(x,10.95,1.05,.046,.26,1.18,edge);
    for(let x of [43.9,45.3]){
      pendant(x,10.38,3.47);
      ao(x,11.645,0,.97,.86,.56);
      const trim=x>45?.05:0,desk=x-trim/2;
      B(desk,10.367,.076,1.383-trim,.024,.025,amber);
      B(desk,10.745,0,1.393-trim,.67,.99,walnut);
      panels(x-.693,10.403,x+.693-trim,10.403,.08,.99,'brass',1.38);
      B(desk,10.711,.99,1.395-trim,.995,.06,bronze);B(desk,10.205,1.032,1.394-trim,.02,.018,edge);
      B(desk,10.969,1.367,1.32-trim,.018,.82,C.glass('#cfe3e8',.21));
      B(desk,10.968,1.346,1.35-trim,.034,.021,bronze);
      B(x-.321,10.51,1.05,.201,.146,.039,black);
      B(x+.31,10.94,1.05,.08,.058,.22,rim);B(x+.31,10.94,1.182,.41,.061,.267,black);
      Y(x,11.47,.03,.22,.03,black,8);Y(x,11.47,.06,.036,.57,rim,6);
      pillow(x,11.47,.625,.48,.41,.086,navy);pillow(x,11.655,.686,.45,.084,.347,navy,0,.045);
      obstacle(x,11.5,.48,.50);
      ao(x,10.333,0,1.63,1.46,.52);light(x,10.04,0,1.4,1.4,0xffd9a8,.22);tally('ticketWindows')
    }
    obstacle(44.6,10.71,2.8,1.0);
    [36.8,38.4,40,41.6,43.2].forEach(x=>divider(x,8.44,10.09,'ticketPosts'));
    for(let x of [37.2,38,38.8,39.6,40.4,41.2,42,42.8,43.9,45.3])
      for(let y of [8.5,9.29]) B(x,y,.003,.511,.028,.003,edge)
  }
  function utilityRoom(){
    // Open the former cart cupboard to the back of ticketing. The staff
    // crossing and the two ticket windows retain their original openings.
    wall(46,10.25,46,12.05,0,3.5,walnut,.1);
    panels(46.054,10.25,46.054,12.05,0,3.5);
    B(46,11.625,3.5,.1,2.75,2.5,walnut);
    B(46.068,11.09,.06,.023,1.68,.1,bronze);
    B(46,12.5,2.3,.1,1,1.2,walnut);
    B(46,12.975,0,.1,.05,2.3,walnut);
    door('R2-STAFF',46,12.5,0,.9,'E','staff');
    B(46.075,11.876,1.12,.049,.11,.2,black);
    B(46.103,11.876,1.25,.01,.07,.012,amber);
    const steel=0xc9cccf;
    // Lockable south-wall cupboard with the cleaning cart in an open bay.
    B(37.8,11.103,0,1.50,.054,1.89,walnut);
    for(const x of [37.075,37.65,38.525])B(x,11.33,0,.042,.476,1.89,walnut);
    B(37.8,11.33,1.89,1.5,.476,.047,walnut);
    for(const x of [37.21,37.36,37.51]){
      bar(x,11.289,.225,x,11.289,1.72,.019,steel);
      Y(x,11.289,.102,.07,.20,ivory,8,.027)
    }
    B(37.36,11.262,1.38,.50,.06,.049,bronze);
    text('청소 도구',37.374,11.302,1.38,.474,.13,'N','#ffe2ab',nfmt(navy));
    for(const h of [.103,.7])B(38.09,11.34,h,.78,.29,.045,steel);
    for(let x of [37.76,38.42])for(let y of [11.245,11.435]){
      bar(x-.019,y,.06,x+.019,y,.06,.055,black);Y(x,y,.138,.017,.72,steel)
    }
    B(38.09,11.34,.166,.62,.258,.48,navy);
    B(38.36,11.34,.745,.20,.17,.14,ivory);B(38.36,11.34,.885,.19,.16,.045,navy);
    for(let x of [37.88,38.01,38.14]){
      Y(x,11.34,.745,.053,.177,ivory);Y(x,11.34,.922,.02,.042,bronze)
    }
    obstacle(37.8,11.33,1.5,.476);tally('cleaningCarts');
    ao(37.8,11.33,0,1.78,.96,.54);
    // North wall. Each seat has crossed legs, a hinge and a folding back.
    for(const x of [41.94,42.63]){
      for(const s of [-1,1]){
        const u=x+s*.2;
        bar(u,12.861,.014,u,12.45,.441,.018,steel);
        bar(u,12.445,.014,u,12.872,.485,.018,steel);
        bar(u,12.872,.485,u,12.901,.881,.018,steel);
        bar(u-.027,12.644,.229,u+.027,12.644,.229,.025,bronze)
      }
      pillow(x,12.656,.418,.439,.415,.057,0x763541);
      pillow(x,12.879,.612,.448,.058,.224,0x763541,0,.012);
      ao(x,12.667,0,.83,.77,.39);tally('staffFoldSeats')
    }
    B(41.12,12.78,.953,.794,.293,.048,walnut);
    for(const x of [40.83,41.41])B(x,12.896,.72,.048,.045,.236,bronze);
    for(const x of [40.965,41.115,41.265]){
      Y(x,12.78,1.001,.044,.182,0xb1d3e1,9);
      Y(x,12.78,1.045,.045,.071,ivory,9);
      Y(x,12.78,1.183,.044,.027,0xb1d3e1,9,.022);
      Y(x,12.78,1.21,.024,.025,navy,9)
    }
    bar(42.29,12.923,1.7,42.29,12.876,1.7,.191,bronze,24);
    bar(42.29,12.875,1.7,42.29,12.868,1.7,.17,ivory,24);
    for(let j=0;j<12;j++){
      const a=j*tau/12;
      bar(42.29+.136*cos(a),12.861,1.7+.136*sin(a),42.29+.151*cos(a),12.861,1.7+.151*sin(a),.006,navy)
    }
    bar(42.29,12.858,1.7,42.203,12.858,1.746,.009,black);
    bar(42.29,12.856,1.7,42.356,12.856,1.813,.007,black);
    obstacle(42.285,12.67,1.18,.49);obstacle(41.12,12.78,.794,.293);
    C.ticketStaff18={seats:[[41.94,12.656],[42.63,12.656]],cleaning:[37.8,11.33],clear:12.93-11.75};
    C.staffPassage=[[34.5,12],[34.5,12.50],[37.23,12.39],[39.56,12.17],[40.68,11.8],[43,11.8],[43.52,12.39],[45,12.39],[46,12.5],[46.71,12.5]];
  }
  function checkIn(h=0){
    const y=h?39:12,dir=h?1:-1;
    if(!h){
      B(48,12,-.102,4,2,.102,navy);
      for(let x of [46.4,49.6])B(x,12,.001,.04,2,.004,edge);
      obstacle(48,12,.6,.4);
      obstacle(48,12.82,.82,1.12);
      for(let x of [47.06,48.94]) Y(x,11.11,2.935,.012,3.5-2.935,bronze,6);
      B(48,11.11,2.48,2.53,.105,.457,bronze);
      text('상영관 1 · 2 →',48,11.051,2.708,2.419,.381,'S','#ffddb0',nfmt(navy))
    }
    B(48,y,h,.574,.39,.061,rim);B(48,y,h+.061,.488,.36,.971,bronze);
    panels(47.76,y-.184,48.24,y-.184,h+.075,h+1.02,'brass',.48);
    panels(48.24,y+.184,47.76,y+.184,h+.075,h+1.02,'brass',.48);
    B(48,y,h+1.032,.6,.4,.068,black);
    B(48,y,h+1.10,.22,.17,.054,navy);B(48,y,h+1.154,.164,.127,.014,C.glow(0x9fd3ff,.66));
    B(48,y+.068*dir,h+1.153,.187,.023,.084,black);
    B(48,y+.081*dir,h+1.195,.128,.005,.008,C.glow(0x2fbf5a,.8));
    ao(48,y,h,1.2,1.16,.55);tally('ticketReader')
  }
  function usherMarks(h){
    // Waypoints for the staff simulation only. No floor symbols.
    for(const [i,[x,y]] of (h?[[40.45,45.9],[49.55,34.72]]:[[46.45,17.45],[40.45,54.6]]).entries()){
      (C.usherPosts18||=[]).push({hall:(h?3:1)+i,x,y,h,world:[260+x,h,18-y]})
    }
  }
  function pendant(x,y,ceiling=2.95) {
    Y(x,y,ceiling-.035,.069,.035,bronze,12);
    Y(x,y,2.47,.009,ceiling-2.47,rim,5);
    Y(x,y,2.21,.125,.26,bronze,14);Y(x,y,2.198,.12,.012,warm,14);
    Y(x,y,2.211,.128,.017,edge,14);
    light(x,y,1.052,1.4,1.4,0xffd9a8,.22);tally('counterPendants')
  }
  function cup(x,y,h,c){
    Y(x,y,h,.041,.127,c,7,.053);Y(x,y,h+.127,.055,.012,ivory,7)
  }
  function counter(x,y,d){
    B(x+.05,y,0,.696,d-.126,.137,darkWood);
    B(x,y,.124,.76,d-.08,.84,bronze);
    panels(x-.387,y+d/2-.047,x-.387,y-d/2+.047,.131,.95,'brass',.82);
    B(x,y,.951,.808,d,.056,black);B(x,y,1.004,.84,d,.049,ivory);
    B(x-.386,y,.924,.021,d-.081,.018,dim);
    ao(x,y,0,2.2,d*1.43,.47);obstacle(x,y,.84,d)
  }
  function backBar(y,d,cafe){
    B(59.51,y,0,.73,d,.95,navy);B(59.48,y,.94,.8,d+.06,.063,ivory);
    obstacle(59.48,y,.8,d);
    B(59.884,y,1,.057,d,1.06,navy);
    for(let h of [1.39,1.876]){
      B(59.7,y,h,.36,d,.039,bronze);B(59.512,y,h,.02,d,.013,amber)
    }
    for(let j=-3;j<=3;j++){
      let yy=y+j*d/9;
      Y(59.661,yy,1.429,.089,.246+rnd()*.11,[ivory,0x91593b,edge][(j+3)%3],8);
      if(j%2===0)cup(59.36,yy,1.003,cafe?0x395144:0x7f2d35)
    }
    if(cafe){
      B(59.43,y+.34,1.003,.55,1.04,.09,black);B(59.57,y+.34,1.091,.29,1.011,.354,0x2b2927);
      B(59.43,y+.34,1.337,.55,1.062,.152,bronze);
      for(let k of [-1,1])Y(59.31,y+.34+k*.266,1.279,.052,.061,black,8)
    }
  }
  function snacks(){
    // Two rows turn around at x=51.03. Leave the two eastern gaps open.
    C.snackQueue=[[53.1,12.52],[52.41,12.52],[51.72,12.52],[51.03,12.52],[51.03,11.91],[51.72,11.91],[52.41,11.91],[53.1,11.91]];
    for(const [x,y] of C.snackQueue)B(x,y,.004,.033,.34,.003,edge);
    function rope(x,y,a,b){
      for(let i=0;i<6;i++){
        const u=i/6,v=(i+1)/6;
        bar(x+(a-x)*u,y+(b-y)*u,.85-.12*sin(u*Math.PI),x+(a-x)*v,y+(b-y)*v,.85-.12*sin(v*Math.PI),.022,navy,6);
      }
      obstacle((x+a)/2,(y+b)/2,Math.abs(a-x)||.045,Math.abs(b-y)||.045)
    }
    for(const y of [11.53,12.9]){
      for(const x of [50.5,52.15,53.9]){
        Y(x,y,.004,.112,.035,rim,9,.1);Y(x,y,.032,.034,.805,bronze,7,.025);
        Y(x,y,.82,.052,.09,edge,8);ao(x,y,0,.54,.54,.37);obstacle(x,y,.12,.12);tally('snackPosts')
      }
      rope(50.5,y,52.15,y)
    }
    rope(50.5,11.53,50.5,12.9);
    mat(54,13,60,19,.003,'stone',1.2);
    mat(55.85,13,57,19,.007,'rubber',1.28);
    tally('snackBars');
    const steel=0xc9cccf,ss=0xa8a8a8,wine=0x7f2d35,cream=0xf3e3b5,cheese=0xf2c14e,caramel=0xc8862e;
    const plate=0x3a3633,screen=0x1d1d1d,sign=0x2a1d14;
    const glass=C.glass('#dceff5',.25),hot=C.glow(0xffd27f,.84),pale=C.glow(0x9fd3ff,.7);
    const unit=t=>min(1,max(0,t)),sCurve=t=>unit(t)*unit(t)*(3-2*unit(t));
    const phase=(t,i)=>(t+37*i)%75;
    // Shared dynamic vertex buffer, independent from the static building
    // batches. Place every part in plan metres around its genuine hinge.
    const motors=[],groups=[];
    function hinge(x,y,h,parent=null){
      const p=new T.Group();p.position.set(x,h,-y);
      if(parent)parent.add(p);else groups.push(p);
      return p;
    }
    function moving(o,parent){
      o.removeFromParent();
      if(parent){
        o.position.sub(parent.getWorldPosition(new T.Vector3()));
        parent.add(o)
      }else groups.push(o);
      motors.push(o);return o
    }
    function drive(){
      let indices=[],colors=[],n=0;
      for(const m of motors){
        const g=m.geometry;
        m.userData.offset=n;
        if(g.index)for(let i of g.index.array)indices.push(n+i);
        else for(let i=0;i<g.attributes.position.count;i++)indices.push(n+i);
        for(let i=0;i<g.attributes.position.count;i++)m.material.color.toArray(colors,(n+i)*3);
        n+=g.attributes.position.count;
      }
      const g=new T.BufferGeometry(),color=new T.Float32BufferAttribute(colors,3);
      const pos=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage);
      const norm=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage);
      g.setAttribute('position',pos);g.setAttribute('normal',norm);g.setAttribute('color',color);g.setIndex(indices);
      const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x11100e,shininess:29});
      const mesh=C.add(new T.Mesh(g,mat),true);mesh.name='R14 · 조리기기 가동부';
      g.boundingSphere=new T.Sphere(new T.Vector3(56.55,1.45,-16),3.7);
      const v=new T.Vector3(),M=new T.Matrix3();
      return ()=>{
        for(const gr of groups)gr.updateMatrixWorld(true);
        for(const m of motors){
          const k=m.userData.offset,{position:a,normal:b}=m.geometry.attributes;
          M.getNormalMatrix(m.matrixWorld);
          for(let i=0;i<a.count;i++){
            v.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld).toArray(pos.array,3*(k+i));
            v.fromBufferAttribute(b,i).applyNormalMatrix(M).toArray(norm.array,3*(k+i));
            if(m.userData.lit){
              const q=m.userData.lit,c=m.material.color;
              color.setXYZ(k+i,c.r*q,c.g*q,c.b*q)
            }
          }
        }
        pos.needsUpdate=norm.needsUpdate=color.needsUpdate=true
      }
    }
    // Back stock room. The short wall at the south conceals the staff aisle
    // from the lift bank. The west and south sides of the popper stay glass.
    wall(55.85,13,60,13,0,2.95,0xe0dcd2,.09);
    wall(57.95,13,57.95,18.05,0,2.95,navy,.1);
    B(57.95,18.975,0,.1,.05,2.95,navy);
    B(57.95,18.5,2.3,.1,.9,.65,navy);
    for(let [a,b,lo] of [[13,18.05,.90],[18.05,19,2.37]]){
      for(let y=a;y<b;y+=1.6){
        const end=min(y+1.6,b);
        for(let h=lo;h<2.95;h+=1.6){
          let top=min(h+1.6,2.95);
          patch([57.895,end,h],[57.895,y,h],[57.895,y,top],[57.895,end,top],'tile',0xffffff,0xffffff,(end-y)/1.6,(top-h)/1.6)
        }
      }
    }
    const stockDoor=door('R14-STOCK',57.95,18.5,0,.90,'W','staff');
    B(58.007,15.52,0,.014,5.04,2.95,0xe0dcd2);
    B(59.905,16,0,.02,5.95,2.95,0xe0dcd2);
    B(59,18.915,0,1.81,.018,2.95,0xe0dcd2);
    const stock=0xb9bcbf;
    for(let h of [.15,.82,1.48,2.19])B(59.59,16.6,h,.53,4.36,.035,stock);
    for(let x of [59.34,59.8])for(let y of [14.44,18.76])Y(x,y,0,.017,2.25,ss);
    for(let y of [14.75,15.26,15.77,16.28,16.79,17.3,17.81,18.32]){
      pillow(59.58,y,.19,.41,.42,.53,cream,0,.04);
      B(59.58,y,.713,.034,.35,.053,ivory);
      B(59.6,y,.86,.36,.40,.48,wine);Y(59.42,y,1.08,.045,.088,steel);
      Y(59.6,y,1.525,.098,.46,y<16?ivory:wine,10,.139);
      for(let i=0;i<4;i++)Y(59.6,y,1.96+i*.025,.143,.012,cream);
    }
    B(59.36,13.69,0,.87,.84,1.42,stock);B(59.36,14.13,.73,.73,.062,.54,ss);
    B(59.36,14.17,1.18,.39,.048,.041,black);
    for(let i=0;i<6;i++)B(59.36,14.122,.23+.053*i,.65,.02,.021,black);
    for(let x of [58.26,58.61]){
      Y(x,13.46,0,.157,1.13,ss);Y(x,13.46,1.13,.157,.118,steel,12,.063);Y(x,13.46,1.23,.043,.126,bronze);
      bar(x,13.48,1.35,x,13.21,1.28,.016,screen);
    }
    obstacle(59,16,2,6);
    // Raised customer lip and separate 900 mm preparation surface.
    B(55.41,16.8,0,.746,3.58,.12,bronze);
    B(55.4,16.8,.12,.78,3.58,.735,0xede6da);
    B(55.125,16.8,.855,.24,3.58,.139,0xede6da);
    panels(55.002,18.58,55.002,15.02,.123,.987,'marble',1.8);
    B(55.125,16.8,.991,.25,3.6,.059,plate);B(55.525,16.8,.855,.55,3.6,.045,plate);
    mat(55,15,55.25,18.6,1.0505,'dark',.9);
    mat(55.25,15,55.8,18.6,.9005,'dark',.9);
    obstacle(55.4,16.8,.8,3.6);ao(55.4,16.8,0,2.12,4.75,.54);
    function bucket(x,y,h,H){
      let r=.35*H;
      Y(x,y,h,r,H,wine,14,r*1.31);
      for(let q of [.1,.76,.96])Y(x,y,h+H*q,r*(1.03+q*.31),.011,cream,14);
      Y(x,y,h+H,r*1.3,.027,cream,10,r*.7)
    }
    B(55.52,15.215,.903,.48,.39,.024,bronze);
    bucket(55.122,15.117,1.053,.18);bucket(55.122,15.318,1.053,.24);bucket(55.441,15.218,.927,.30);
    B(55.63,15.46,.902,.20,.23,.31,cheese);
    B(55.63,15.46,1.212,.2,.23,.03,steel);
    const pump=moving(Y(55.63,15.46,1.24,.024,.11,steel));
    const nozzle=moving(B(55.63,15.58,1.329,.039,.28,.023,steel));
    const butter=moving(Y(55.63,15.701,.959,.005,.34,cheese));
    const pos=[];
    for(let y of [15.9,17.3]){
      B(55.498,y,.9,.17,.20,.026,screen);B(55.46,y,.92,.052,.085,.197,screen);
      B(55.49,y,1.046,.054,.32,.266,screen);
      const display=moving(B(55.519,y,1.055,.007,.30,.25,pale));
      const front=moving(B(55.113,y,1.083,.009,.2,.15,pale));
      pos.push([display,front]);
      B(55.145,y,1.066,.05,.222,.181,screen);
      B(55.119,y+.246,1.054,.15,.08,.048,screen);B(55.119,y+.246,1.102,.07,.063,.003,pale);
      for(let i=-1;i<=1;i++)for(let j=0;j<3;j++)B(55.058+j*.014,y+.246+.016*i,1.103,.008,.01,.005,stock);
      tally('concessionPOS')
    }
    Y(55.115,17.98,1.05,.073,.139,bronze);
    for(let i=0;i<10;i++)Y(55.115+.041*sin(i*2.1),17.98+.041*cos(i*2.1),1.183,.005,.082+rnd()*.037,ivory,5);
    B(55.119,18.439,1.051,.159,.217,.112,bronze);B(55.119,18.439,1.163,.062,.163,.043,ivory);
    text('받는 곳',54.994,18.24,.82,.52,.136,'W','#1f2a44','#ede6da');
    const flap=hinge(55.4,18.60,.89);
    moving(B(55.4,18.79,.86,.8,.375,.045,plate),flap);bar(55.015,18.598,.89,55.795,18.598,.89,.022,bronze);
    for(let y of [15.4,16.4,17.4,18.2]){
      Y(55.4,y,2.918,.064,.032,bronze,12);
      Y(55.4,y,2.35,.009,.60,rim,5);
      Y(55.4,y,2.21,.12,.14,bronze,16);Y(55.4,y,2.2,.115,.01,hot,16);
      Y(55.4,y,2.214,.122,.015,edge,16);
      light(55.4,y,1.051,1.4,1.4,0xffd27f,.22);tally('snackPendants')
    }
    strip(55.04,13.1,55.04,18.6,.005,.58,0x121318,.32);
    strip(57.02,13.1,57.02,18,.007,.46,0x121318,.42);
    B(55.01,16.8,.101,.017,3.531,.014,dim);
    light(54.39,16,0,2.5,7.1,0xffd9a8,.19);
    // One shared texture with two pages. One horizontal band per monitor.
    const sheet=document.createElement('canvas');sheet.width=1536;sheet.height=576;
    const ctx=sheet.getContext('2d'),menu=new T.CanvasTexture(sheet);menu.encoding=T.sRGBEncoding;
    menu.repeat.y=.5;menu.anisotropy=4;
    const labels=[['팝콘','고소 · 카라멜 · 치즈 · 반반','S      M      L'],['세트','1인 · 2인 · 가족','팝콘   +   음료'],['음료 · 스낵','오징어 · 나초 · 핫도그','탄산음료   +   얼음']];
    for(let i=0;i<3;i++){
      B(57.827,14.3+1.6*i,2.05,.12,1.23,.7,0xb8923a);
      B(57.763,14.3+1.6*i,2.08,.01,1.17,.64,sign);tally('menus');
      for(let page=0;page<2;page++){
        ctx.save();ctx.translate(i*512,page*288);ctx.textBaseline='middle';ctx.textAlign='center';
        ctx.fillStyle='#2a1d14';ctx.fillRect(0,0,512,288);
        ctx.fillStyle='#b8923a';ctx.fillRect(66,105,380,3);
        ctx.fillStyle='#ffe2ab';ctx.font='650 53px Pretendard, "Malgun Gothic", sans-serif';ctx.fillText(labels[i][0],256,59,465);
        ctx.font='600 36px Pretendard, "Malgun Gothic", sans-serif';ctx.fillText(labels[i][1+page],256,168,468);
        ctx.font='500 27px Pretendard, "Malgun Gothic", sans-serif';ctx.fillText(labels[i][2-page],256,237,465);
        ctx.restore()
      }
    }
    const menuGeo=new T.BufferGeometry(),mp=[],mi=[],mu=[];
    for(let i=0;i<3;i++){
      let y=14.3+i*1.6,j=i*4;
      mp.push(57.752,2.08,-y-.585,57.752,2.08,-y+.585,57.752,2.72,-y+.585,57.752,2.72,-y-.585);
      mu.push(i/3,0,(i+1)/3,0,(i+1)/3,1,i/3,1);mi.push(j,j+1,j+2,j,j+2,j+3)
    }
    menuGeo.setAttribute('position',new T.Float32BufferAttribute(mp,3));menuGeo.setAttribute('uv',new T.Float32BufferAttribute(mu,2));menuGeo.setIndex(mi);
    C.add(new T.Mesh(menuGeo,new T.MeshBasicMaterial({map:menu,side:T.DoubleSide})),true);
    text('스낵',57.875,15.9,2.846,.85,.15,'W','#ffe2ab',nfmt(navy));

    // B1–B8 share one 4.9 m back counter.
    B(57.45,15.55,0,.896,4.9,.88,ss);B(57.45,15.55,.88,.9,4.9,.02,steel);
    obstacle(57.45,15.55,.90,4.9);tally('snackBackMachines',8);
    for(let i=0;i<10;i++){
      const y=13.345+i*.49;
      B(57.01,y,.091,.02,.478,.77,stock);B(56.992,y,.766,.025,.23,.031,steel)
    }
    const warmers=[];
    B(57.4,13.8,.9,.6,1.2,.7,glass);
    for(let i=0;i<4;i++){
      const y=13.2+i*.4;
      B(57.394,y,.90,.60,.024,.7,steel);
      if(i<3){
        const fill=moving(B(57.396,y+.2,.92,.573,.371,.29,[cream,caramel,cheese][i]));
        warmers.push(fill);
        B(57.395,y+.2,1.545,.52,.315,.02,hot);
        text(['고소','카라멜','치즈'][i],57.081,y+.20,1.468,.283,.084,'W','#ffe2ab','#2a1d14')
      }
    }
    B(57.4,13.8,1.565,.6,1.2,.035,steel);
    const mixer=hinge(57.42,14.675,1.366);
    Y(57.42,14.675,.9,.144,.303,ss);
    moving(Y(57.42,14.675,1.19,.118,.188,steel,14,.215),mixer);
    moving(Y(57.42,14.675,1.365,.212,.021,caramel,14),mixer);
    const stir=moving(B(57.42,14.675,1.39,.325,.023,.015,steel),mixer);
    Y(57.42,14.675,1.39,.017,.337,ss);B(57.53,14.675,1.679,.26,.11,.065,steel);
    B(57.655,14.675,.9,.046,.12,.831,stock);
    const tumbler=hinge(57.43,15.20,1.20);
    B(57.43,15.2,.9,.5,.49,.072,steel);
    moving(bar(57.207,15.2,1.20,57.657,15.2,1.20,.216,cheese,14),tumbler);
    for(let x of [57.201,57.646])moving(bar(x,15.2,1.20,x+.017,15.2,1.20,.223,steel,14),tumbler);
    moving(bar(57.19,15.2,1.2,57.20,15.2,1.2,.137,cheese,14),tumbler);
    moving(B(57.18,15.2,1.296,.017,.049,.033,bronze),tumbler);
    B(57.44,15.86,.9,.76,.62,.064,screen);
    B(57.7,15.86,.952,.236,.62,.61,steel);
    B(57.44,15.86,1.415,.76,.62,.385,0x213347);
    B(57.055,15.86,1.701,.012,.54,.024,hot);
    for(let i=0;i<8;i++){
      let y=15.599+i*.074;
      B(57.045,y,1.465,.038,.063,.134,[0xbc7446,0x6b242e,0x335346,0xdddddd][i%4]);
      Y(57.155,y,1.34,.023,.084,screen,7);B(57.204,y,1.24,.013,.022,.145,ss)
    }
    B(57.35,15.86,1.265,.114,.121,.156,steel);
    B(57.37,15.86,1.152,.019,.05,.155,steel);
    const pour=moving(Y(57.155,15.821,1.118,.006,.224,pale,6));
    cup(57.155,15.821,.964,wine);tally('drinkMachines');tally('drinkValves',8);
    for(let i=0;i<3;i++){
      let h=1.009+i*.2;
      B(57.808,16.35,h,.15,.295,.018,ss);
      for(let j=0;j<2;j++)for(let k=0;k<4;k++)Y(57.804,16.283+.134*j,h+.02+.017*k,.046,.107,ivory,8,.057)
    }
    B(57.33,16.825,.9,.45,.54,.156,0x8a8a8a);
    B(57.33,16.825,1.056,.4,.52,.019,screen);
    const press=hinge(57.545,16.825,1.075);
    moving(B(57.33,16.825,1.076,.445,.54,.135,0x666666),press);
    moving(B(57.072,16.825,1.172,.117,.37,.047,screen),press);
    B(57.4,17.31,.9,.40,.38,.42,glass);
    B(57.4,17.31,.90,.4,.38,.052,steel);B(57.4,17.31,1.319,.4,.38,.031,steel);
    B(57.4,17.31,1.29,.35,.33,.025,C.glow(0xe8a93b,.83));
    for(let i=0;i<15;i++)Y(57.28+.066*(i%5),17.23+.081*Math.floor(i/5),.95,.056,.055+.121*rnd(),cheese,3);
    Y(57.1,17.31,.9,.087,.25,cheese);Y(57.1,17.31,1.15,.017,.147,steel);
    B(57.064,17.31,1.278,.119,.021,.021,ss);
    B(57.36,17.775,.90,.45,.45,.148,stock);B(57.125,17.775,.94,.026,.21,.034,screen);
    const rollers=[];
    for(let i=0;i<5;i++){
      const y=17.596+i*.09;
      const roll=hinge(57.36,y,1.076);rollers.push(roll);
      moving(bar(57.143,y,1.076,57.574,y,1.076,.034,0xdddddd,9),roll);
      moving(B(57.36,y,1.104,.42,.015,.004,ss),roll);
      if(i<4)bar(57.193,y+.045,1.118,57.502,y+.045,1.118,.032,0xb5543a,8)
    }
    // ① The glass only covers the two viewing sides. The operator can scoop
    // through the raised rear hatch. A common heat gradient sits on its back.
    const cx=55.356,cy=14.015;
    B(55.425,cy,.01,.82,1.8,.11,bronze);
    B(55.425,cy,.12,.84,1.828,.75,steel);
    B(55.425,cy,.87,.85,1.83,.03,bronze);
    B(55.017,cy,.90,.012,1.798,.95,glass);
    B(cx,13.12,.90,.678,.012,.95,glass);B(cx,14.908,.90,.678,.012,.95,glass);
    for(let x of [55.018,55.693])for(let y of [13.121,14.908])B(x,y,.88,.038,.042,.986,bronze);
    B(55.767,cy,.891,.136,1.83,.07,ss);
    B(cx,cy,1.85,.71,1.83,.08,bronze);
    B(cx,cy,1.929,.51,1.573,.112,ss);
    for(let i=0;i<12;i++)B(cx,13.315+.124*i,2.04,.415,.057,.008,screen);
    B(55.07,cy,1.929,.097,1.126,.271,bronze);B(55.018,cy,1.949,.025,1.09,.232,sign);
    text('팝콘',55.001,cy,2.064,.73,.197,'W','#ffc46b','#2a1d14');
    for(let j=0;j<2;j++){
      const y=13.56+.91*j;
      B(55.003,y,.173,.009,.883,.651,stock);
      B(54.99,y,.72,.021,.192,.027,steel)
    }
    for(let i=0;i<6;i++)B(cx,13.095,.207+.052*i,.424,.011,.018,ss);
    const heatCanvas=document.createElement('canvas');heatCanvas.width=64;heatCanvas.height=128;
    const pen=heatCanvas.getContext('2d'),fade=pen.createLinearGradient(0,0,0,128);
    fade.addColorStop(0,'#ffb347b3');fade.addColorStop(.4,'#ffd27f19');fade.addColorStop(1,'#ffb34762');
    pen.fillStyle=fade;pen.fillRect(0,0,64,128);
    const heatTex=new T.CanvasTexture(heatCanvas);heatTex.encoding=T.sRGBEncoding;
    C.plane(55.69,cy,1.373,1.766,.947,'W',new T.MeshBasicMaterial({map:heatTex,transparent:true,depthWrite:false}));
    obstacle(55.425,cy,.85,1.83);ao(55.42,cy,0,1.7,2.9,.44);
    tally('popcornMachines');tally('popcornKettles',2);
    // A single stock mesh: a flat-bottomed box with a loosely mounded top.
    const bed=new T.BoxGeometry(.609,1,1.722,12,1,35);
    const surface=bed.attributes.position;
    for(let i=0;i<surface.count;i++){
      const x=surface.getX(i)/.305,z=surface.getZ(i)/.862;
      if(surface.getY(i)>.0){
        const wave=(.82+.18*cos(z*2*Math.PI))*(1-.18*Math.abs(x));
        surface.setY(i,-.5+wave*(.84+.16*rnd()));
      }
    }
    bed.computeVertexNormals();
    const pile=new T.Mesh(bed,C.mtl(cream));pile.position.set(cx,.97,-cy);
    moving(pile);
    const pots=[];
    for(let y of [13.55,14.48]){
      const pivot=hinge(cx,y,1.55);
      const lamp=moving(Y(cx-.116,y,1.808,.059,.026,C.glow(0xffb347,.98),14,.047));
      Y(cx-.116,y,1.834,.044,.019,bronze);
      Y(cx,y,1.55,.012,.30,ss);
      bar(cx+.15,y,1.55,cx+.337,y,1.55,.016,steel);
      moving(Y(cx,y,1.38,.055,.075,ss,18,.151),pivot);
      moving(Y(cx,y,1.455,.15,.095,ss,18,.18),pivot);
      moving(Y(cx,y,1.548,.168,.006,0xe0a84a,18),pivot);
      moving(bar(cx+.181,y,1.55,cx+.389,y,1.55,.021,screen),pivot);
      const rotor=moving(B(cx,y,1.555,.28,.014,.009,steel),pivot);
      const lids=[];
      for(let side of [-1,1]){
        const leaf=hinge(0,0,.012,pivot);lids.push(leaf);
        const g=new T.CylinderGeometry(.192,.192,.01,18,1,false,side>0?Math.PI*.5:-Math.PI*.5,Math.PI);
        const lid=new T.Mesh(g,C.mtl(steel));lid.position.set(cx,1.562,-y);moving(lid,leaf);
        moving(B(cx,y+.118*side,1.569,.053,.023,.017,bronze),leaf)
      }
      pots.push({y,pivot,lamp,rotor,lids});
    }
    // Both kettles share the same 96-slot buffer and one draw call.
    const particles=new T.InstancedMesh(new T.DodecahedronGeometry(.0125),C.glow(0xfff6da,.94),96);
    particles.name='R14 · 팝콘';particles.instanceMatrix.setUsage(T.DynamicDrawUsage);particles.count=0;
    particles.frustumCulled=false;C.add(particles,true);
    const tx=new T.Matrix4(),seeds=Array.from({length:96},()=>[rnd(),rnd(),rnd(),rnd()]);
    const steamCanvas=document.createElement('canvas');steamCanvas.width=steamCanvas.height=64;
    const g=steamCanvas.getContext('2d'),fog=g.createRadialGradient(32,32,0,32,32,32);
    fog.addColorStop(0,'#ffffffff');fog.addColorStop(.55,'#ffffff70');fog.addColorStop(1,'#ffffff00');
    g.fillStyle=fog;g.fillRect(0,0,64,64);
    const mist=new T.CanvasTexture(steamCanvas),sprites=[];
    for(let j=0;j<5;j++){
      const p=new T.Sprite(new T.SpriteMaterial({map:mist,transparent:true,depthWrite:false,opacity:0}));
      p.visible=false;sprites.push(C.add(p,true))
    }
    function puff(i,x,y,h,t,on){
      const p=sprites[i];p.visible=on;
      if(!on)return;
      const u=t%1;
      p.position.set(x+.032*sin(t*6),h+.20*u,-y+.054*cos(t*5));
      p.scale.set(.112+.108*u,.195+.103*u,1);p.material.opacity=.35*sin(Math.PI*u)
    }
    const displayState=C.concession={phases:[0,37],stock:.05,visible:false,kernels:0,menuPage:0};
    let active=false,lastTime=0;
    const frustum=new T.Frustum(),proj=new T.Matrix4(),sphere=new T.Sphere(new T.Vector3(cx,1.5,-cy),1.1);
    const eye=new T.Vector3();
    C.snackView=(camera,target,span)=>{
      C.scene.updateWorldMatrix(true,false);
      const anchor=camera.isOrthographicCamera&&target?.isVector3?target:camera.position;
      C.scene.worldToLocal(eye.copy(anchor));
      frustum.setFromProjectionMatrix(proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(C.scene.matrixWorld));
      active=C.groups.low.visible&&frustum.intersectsSphere(sphere)&&eye.distanceTo(sphere.center)<=18&&(!camera.isOrthographicCamera||span<=36);
      displayState.visible=active;
      if(!active){particles.visible=false;for(const p of sprites)p.visible=false}
      else update(0,lastTime)
    };

    // The test rigs are provided by staff12. Keep all movement deterministic,
    // including the once-per-ten-minute walk into the storeroom.
    const scoop=hinge(0,0,0),bag=hinge(0,0,0),drink=hinge(0,0,0);
    moving(bar(-.05,.0,.0,.09,.0,.0,.011,steel),scoop);
    moving(Y(-.128,0,-.065,.048,.10,steel,10,.069),scoop);
    moving(Y(-.128,0,.034,.064,.012,cream,9),scoop);
    moving(B(0,0,-.125,.202,.28,.315,cream),bag);moving(B(0,0,.174,.031,.256,.06,ivory),bag);
    moving(Y(0,0,-.07,.041,.139,wine,9,.057),drink);moving(Y(0,0,.069,.059,.012,ivory,9),drink);
    moving(Y(0,0,.08,.004,.061,cream,6),drink);
    const crewPath=[
      [0,14.17,-1],[9,14.31,-1],[12,13.69,-1],[20,13.69,-1],[21,14.18,-1],
      [23,14.6,-1],[26,14.6,-1],[27,14.19,-1],[28,14.19,1],[31,14.68,1],[34,14.68,1],[37,14.2,-1],
      [47,14.2,-1],[50,14.62,-1],[57,14.62,-1],[60,13.74,-1],[63,13.74,-1],[65,13.9,1],
      [69,13.9,1],[73,14.74,1],[75,14.17,-1]
    ];
    const cashierPath=[[0,16.5,-1],[1,15.98,-1],[5,15.98,-1],[6.6,15.98,1],[10.6,15.98,1],[12.7,14.26,1],
      [17.7,14.26,1],[21.9,18.06,-1],[23,18.06,-1],[25,16.50,-1]];
    const storePath=[[0,56.1,14.17],[4,56.14,18.47],[6,58.65,18.47],[8,58.65,18.47],
      [10,56.14,18.47],[14,56.14,14.18]];
    function sample(path,t){
      let k=1;
      while(k<path.length-1&&t>path[k][0])k++;
      const a=path[k-1],b=path[k],p=unit((t-a[0])/(b[0]-a[0]));
      return [a[1]+(b[1]-a[1])*p,a[2]+(b[2]-a[2])*sCurve(p),Math.abs(b[1]-a[1])/(b[0]-a[0])]
    }
    const hand=new T.Vector3();
    function gesture(i,x,y,angle,t,speed,aim,prop,tilt=0){
      const entry=C.snackStaff?.[i];if(!entry)return;
      const p=entry.root;
      p.position.set(x,0,-y);p.rotation.y=angle;
      entry.x=x;entry.y=y;entry.yaw=angle;
      p.setPose({speed,distance:t*.92,time:t,look:.12*sin(t*2),hand:aim,hold:aim?1:false});
      if(prop){
        prop.visible=true;prop.scale.setScalar(1);
        const grip=p.getObjectByName('grip1');
        if(grip){
          grip.getWorldPosition(hand);
          C.scene.worldToLocal(hand)
        }else hand.set(...aim).applyAxisAngle(T.Object3D.DEFAULT_UP,angle).add(p.position);
        prop.position.copy(hand);prop.rotation.set(0,angle+Math.PI/2,tilt,'YXZ')
      }
    }
    function serve(t){
      const a=t%75,b=t%25,c=t%600,trip=c>=525&&c<539;
      for(const o of [scoop,bag,drink])o.scale.setScalar(.00001);
      let [y,dir,v]=sample(crewPath,a);
      let [posY,orient,speed]=sample(cashierPath,b);
      if(trip){
        const u=c-525,[x,sy]=sample(storePath,u);
        const facing=u<4?Math.PI:u<8?Math.PI*.5:u<10?-Math.PI*.5:0;
        gesture(0,x,sy,facing,t,u>6&&u<8?0:1.0,[.09,1.1,.35],u>6.55?bag:null);
        stockDoor.setOpen(sCurve((u-4.2)*2)*sCurve((9.9-u)*2))
      }else{
        if(stockDoor.open>0)stockDoor.setOpen(0);
        // Pour into a kettle at 15–20 s, empty one at 55–60 s, then scoop.
        const p=[a,phase(t,1)].find(u=>u>=15&&u<=20||u>=55&&u<64);
        const feed=p>=15&&p<20,tip=p>=55&&p<60;
        const z=feed?1.49+.19*sCurve((p-15)/.3):tip?1.54:1.18+.145*sin(4*t);
        const tilt=feed?-.98*sCurve((p-15)/.3)*sCurve((20-p)/.5):-.28*sin(t*4);
        gesture(0,dir>0?56.62:56.122,y,dir*Math.PI/2,t,v,[.13,z,.45],tip?null:scoop,tilt)
      }
      if(trip)posY=16.49;
      // The narrower rear half of the aisle is used to pass at the warmer.
      posY=max(posY,y+.58);
      const getting=b>=6.6&&b<10.6,handOff=b>=21.9&&b<23.4;
      const x=trip||orient>0?56.65:56.10;
      const z=getting?1.12:handOff?1.19:b>12&&b<18?1.2+.126*sin(4*t):1.18+.045*sin(t*5);
      gesture(1,x,posY,orient*Math.PI/2,t,trip?0:speed,[.11,z,handOff?.565:.49],b>=9.6&&b<23.2?drink:null);
      flap.rotation.x=-1.42*sCurve((b-21.2)/.65)*sCurve((23.7-b)/.65)
    }
    const updateParts=drive();
    function update(_dt,t){
      lastTime=t;
      const a=phase(t,0),b=phase(t,1),reg=t%25;
      const level=p=>unit((p-35)/24)*unit((75-p)/15);
      const stock=.05+.23*max(level(a),level(b));
      displayState.phases[0]=a;displayState.phases[1]=b;displayState.stock=stock;
      displayState.menuPage=Math.floor(t/10)%2;menu.offset.y=.5*(1-displayState.menuPage);
      pile.scale.y=stock;pile.position.y=.901+stock*.5;
      for(let i=0;i<3;i++){
        const w=warmers[i],height=.16+.26*level((t+i*25)%75);
        w.position.y=.921+height/2;w.scale.y=height
      }
      let count=0;
      for(let i=0;i<2;i++){
        const p=i?b:a,hotNow=p>=35&&p<55,dump=p>=55&&p<60;
        const {y,pivot,rotor,lids,lamp}=pots[i];
        const tilt=sCurve((p-55)/.74)*sCurve((60-p)/.74);
        pivot.rotation.x=tilt*Math.PI*.25;
        rotor.rotation.y=p>=20&&p<55?(p-20)*tau*.75:0;
        lamp.userData.lit=hotNow?1.42:.87;
        const opening=hotNow?.43+.178*sin(13*t)+.079*cos(t*23):dump?.68:p>=15&&p<20?.61:0;
        lids[0].rotation.x=-opening;lids[1].rotation.x=opening;
        if(!active)continue;
        puff(i*2,cx-.065,y-.047,1.639,p*1.66,hotNow||dump);
        puff(i*2+1,cx+.044,y+.057,1.63,p*1.47+.46,hotNow||dump);
        const warm=p>=20&&p<35;
        const n=warm?3:hotNow?48:dump?20:0;
        for(let j=0;j<n;j++){
          const [r,u,w,s]=seeds[48*i+j];
          const age=warm?0:dump?p-55.5-.145*r:(p*.97+r)%1.05;
          if(age<0||age>.9)continue;
          const side=j%2===0?1:-1;
          const f=age/.9;
          const x=cx+(u-.5)*(.176+.381*f);
          const ny=y+(dump?-1:side)*(.057+w*.061+(.223+.09*s)*f);
          // Parametric ballistic flight down to the current surface, capped
          // by the 1.85 m cabinet roof and the glass at either end.
          const z=warm?1.564+.01*sin(18*t+3*j):1.565+(.9+stock*.78-1.565)*f+(dump?.41:1.32+.52*w)*f*(1-f);
          tx.makeRotationY(j+age*10);tx.setPosition(x,z,-ny);particles.setMatrixAt(count++,tx);
        }
      }
      particles.visible=active&&count>0;particles.count=count;displayState.kernels=count;
      if(count)particles.instanceMatrix.needsUpdate=true;
      if(active)puff(4,57.24,16.825,1.19,(t%20-3)*.72,t%20>=3&&t%20<4.35);
      if(!active&&t&&(C.groups.low.visible===false||_dt>0&&Math.floor(t*5)===Math.floor((t-_dt)*5)))return;
      mixer.rotation.z=.73*sCurve((a-67)/1.1)*sCurve((72-a)/1.2);stir.rotation.y=t*Math.PI;
      tumbler.rotation.x=t*tau;
      press.rotation.z=-.38*(1-sCurve(t%20/2)*sCurve((5-t%20)/1.45));
      for(let roll of rollers)roll.rotation.x=t*1.7;
      for(let i=0;i<2;i++)for(const panel of pos[i])panel.userData.lit=(Math.floor(t/25)%2===i&&reg<4)?.62+.51*Math.abs(sin(t*8)):.9;
      pour.scale.y=reg>6.6&&reg<10.6?.224:.00001;
      const flow=reg>17&&reg<17.5;butter.scale.y=flow?.332:.00001;
      pump.position.y=flow?1.26:1.295;nozzle.position.y=flow?1.304:1.34;
      serve(t);updateParts()
    }
    update(0,0);C.hooks.push(update)
  }

  function cafe(){
    B(55.145,34.51,.003,2.019,6.469,.008,0x3f1520);
    B(55.145,34.51,.011,1.819,6.269,.002,0x5b1f2b);
    for(let i of [-1,1]){
      B(55.145+.926*i,34.51,.011,.012,6.37,.003,edge);
      B(55.145,34.51+i*3.185,.011,1.861,.012,.003,edge)
    }
    counter(57.423,34.5,3.5);backBar(34.5,3.91,true);tally('cafeBars');
    text('카페',59.78,34.5,2.6,.892,.26,'W','#ffe2ab',nfmt(navy));
    B(59.855,34.5,2.435,.101,.964,.333,bronze);
    for(let i=0;i<3;i++){
      const y=32.36+i*2.15;
      pendant(57.381,33.35+1.15*i);
      Y(55.13,y,.011,.232,.033,rim,12);Y(55.13,y,.044,.03,.658,bronze,7);
      Y(55.13,y,.702,.41,.061,ivory,16);ao(55.13,y,.01,1.31,1.31,.46);tally('cafeTables');
      Y(55.13,y,.697,.411,.014,bronze,16);
      obstacle(55.13,y,.864,1.854);
      for(let k of [-1,1]){
        const yy=y+.686*k;
        Y(55.13,yy,.011,.182,.36,walnut,8,.133);
        Y(55.13,yy,.37,.249,.103,0x29453a,11);
        pillow(55.13,yy+k*.2,.436,.411,.095,.306,0x345246,0,k*.038);
        ao(55.13,yy,.012,.89,.83,.55);tally('cafeChairs')
      }
      if(i!==1)cup(55.12,y+.16,.763,0x3f5244)
    }
    for(let i=0;i<6;i++){
      let y=33.085+.566*i;
      Y(56.53,y,0,.186,.034,rim,8);Y(56.53,y,.031,.03,.614,bronze,7);
      Y(56.53,y,.645,.218,.018,edge,10);Y(56.53,y,.663,.213,.093,0x6e4330,10);
      B(56.65,y,.24,.24,.037,.019,edge);ao(56.53,y,0,.791,.791,.5);
      obstacle(56.53,y,.45,.45);tally('highStools');
      if(i===2||i===4)cup(57.216,y,1.053,ivory)
    }
    strip(57.02,32.75,57.02,36.25,0,.45,0x121318,.37);
    light(57.148,34.5,0,2.3,5.2,0xffd9a8,.14)
  }
  function settee(x,y,side){
    const v=side>0?0x2f4a3a:0x5b1f2b;
    B(x,y,.027,.581,1.632,.148,rim);pillow(x,y,.175,.718,1.865,.15,tone(v,.74));
    pillow(x+side*.301,y,.317,1.828,.137,.512,v,Math.PI/2,-side*.063);
    for(let k of [-1,1]){
      pillow(x-.048*side,y+.403*k,.315,.596,.794,.157,tone(v,1.095));
      pillow(x+.19*side,y+.406*k,.474,.773,.141,.324,tone(v,1.2),Math.PI/2,-side*.05);
      pillow(x,y+.87*k,.309,.71,.132,.333,v);
    }
    ao(x,y,.014,1.53,2.591,.55);tally(side>0?'greenSofas':'wineSofas')
  }
  function seating(){
    // Consecutive pairs share backs. Tables face the seated occupants.
    for(let [x,y] of [[55.375,39.18],[58.015,39.18],[55.74,44.6]]){
      B(x,y,.004,2.64,2.362,.008,0x3f1520);
      B(x,y,.012,2.44,2.162,.002,0x5b1f2b);
      for(const k of [-1,1]){
        B(x,y+k*1.119,.012,2.518,.012,.002,edge);
        B(x+k*1.259,y,.012,.012,2.25,.002,edge)
      }
      for(let i of [-1,1])settee(x+i*.894,y,i);
      B(x,y,.014,.374,1.152,.041,rim);B(x,y,.291,.459,1.229,.019,edge);
      B(x,y,.018,.305,1.091,.286,bronze);pillow(x,y,.301,.502,1.283,.07,ivory);
      ao(x,y,.016,1.13,1.82,.641);obstacle(x,y,2.54,1.91);tally('marbleTables')
    }
  }
  function perspectiveWall(){
    for(let [x,y] of [[59.63,39.2],[54.24,44.42]]){
      Y(x,y,.012,.19,.04,bronze);Y(x,y,.05,.024,1.28,bronze);Y(x,y,1.33,.265,.31,warm,14,.19);
      Y(x,y,1.316,.269,.016,rim,14);Y(x,y,1.64,.194,.014,bronze,14);
      ao(x,y,.01,.74,.74,.51);
      light(x,y,.02,1.6,1.6,0xffd9a8,.12);obstacle(x,y,.36,.36);tally("floorLamps")
    }
    // Structural wall supplied by passages(C) on main.
    panels(50.077,13,50.077,36.4,0,6);
    for(let [a,b] of [[13,19],[31,40.5],[43.5,46]]){
      wall(60,a,60,b,0,6,walnut);
      panels(59.923,b,59.923,a,0,6)
    }
    door('D14',60,42,0,3,'W','glass');B(60,42,2.6,.14,3,3.4,walnut);
    // Keep the shutter on the store side. It does not obscure the permanent
    // emergency sign or block the public lounge when lowered after closing.
    const shutter=new T.Group();
    shutter.name='D14.night';
    const shutterPanel=new T.Mesh(new T.BoxGeometry(.058,2.60,3.04),C.mtl(0x49392d));
    shutterPanel.position.set(60.127,1.3,-42);shutter.add(shutterPanel);
    const bars=[];
    for(let i=0;i<20;i++){
      const h=.021+.133*i;
      bars.push(60.095,h,-43.51,60.095,h,-40.49,60.095,h+.014,-40.49,
                60.095,h,-43.51,60.095,h+.014,-40.49,60.095,h+.014,-43.51)
    }
    const strips=new T.BufferGeometry();
    strips.setAttribute('position',new T.Float32BufferAttribute(bars,3));strips.computeVertexNormals();
    shutter.add(new T.Mesh(strips,C.mtl(bronze)));
    C.add(shutter,true);shutter.visible=false;
    C.streetNight=on=>{shutter.visible=!!on};
    // Seven supplied frames replace the three door-like mirror inserts.
    B(50.091,24.7,.04,.062,23.4,.109,rim);B(50.123,24.7,.139,.015,23.4,.018,amber);
    for(let y of westLamps)sconce(50.085,y,1,true);
    for(let y of eastLamps)sconce(59.91,y,-1,true);
    for(let y of [19.394,21.818,27.26,28.85])sconce(53.905,y,-1);
    for(let y of [39.16,40.82,44.98])sconce(y<40?50.087:50.593,y,1);
    function sconce(x,y,dir,tall=false){
      if(tall)B(x,y,0,.013,.023,5.964,bronze);
      B(x+dir*.024,y,2.078,.054,.15,.47,rim);
      B(x+dir*.062,y,2.162,.035,.12,.3,warm);
      for(let z of [2.123,2.461])B(x+dir*.055,y,z,.077,.154,.039,bronze);
      for(let k of [-1,1])B(x+dir*.075,y+k*.064,2.16,.021,.011,.303,edge);
      wallWash(x+dir*.012,y,2.40,1.19,1.60,dir*Math.PI/2,tall?.17:.26);
      wallWash(x+dir*.016,y,2.66,.51,.91,dir*Math.PI/2,.21);
      light(x+dir*.4,y,0,1.85,2.62,0xffd9a8,.15);tally('wallLights')
    }
    for(let [k,y] of [[1,14.89],[2,17.29],[3,19.69],[4,22.09],[6,26.89],[7,29.29],[8,34.09]]){
      const x=50.12,dir=1,face='E';
      B(x,y,.949,.084,1.1,1.602,bronze);
      B(x+dir*.047,y,.991,.016,1.016,1.518,navy);
      art('upcoming_0'+k+'.jpg',x+dir*.062,y,1.75,1,1.5,face);
      B(x+dir*.102,y,2.601,.245,.622,.064,bronze);B(x+dir*.155,y,2.596,.106,.538,.01,amber);
      wallWash(x+.014,y,2.59,1.38,1.1,Math.PI/2,.18);
      light(50.51,y,0,1.28,1.63,0xffd6a5,.12);
      tally('comingSoonFrames')
    }
    strip(52,13,52,46,0,4,0xffd6a5,.14);
    strip(50.13,13,50.13,36.4,0,1.28,0xffc98a,.10);
    for(let [a,b] of [[31.08,40.45],[43.55,45.94]]){
      B(59.90,(a+b)/2,0,.056,b-a,.13,rim);
      B(59.865,(a+b)/2,.12,.016,b-a,.023,amber);
      strip(59.867,a,59.867,b,0,1.18,0xffc98a,.085)
    }
  }
  function lounge(){
    B(55,38.75,6.68,10,2.5,.32,navy);
    B(55.25,43,6.68,9.5,6,.32,navy);
    mat(50,37.5,60,40,7.003,'rug',2.5);mat(50.5,40,60,46,7.003,'rug',2.5);
    B(60,41.75,7,.14,8.5,5.3,walnut);panels(59.922,46,59.922,37.5,7,12.3);
    B(55,37.602,7,9.88,.047,5.3,walnut);panels(59.95,37.635,50.05,37.635,7,12.3);
    B(51.448,37.699,8.434,1.26,.088,.733,black);
    B(51.448,37.679,8.404,1.322,.053,.793,bronze);
    wallWash(51.448,37.653,8.80,2.15,1.41,Math.PI,.18);
    if(C.media)C.media('S-LOBBY7',51.448,37.753,8.8,1.2,.675,'N');else art('시간표_02.png',51.448,37.753,8.8,1.2,.675,'N');tally('upperDisplay');
    B(56.275,37.945,7.053,7.05,.057,1.131,C.glass('#dce6e8',.2));B(56.275,37.945,8.151,7.08,.068,.049,bronze);
    for(let i=0;i<6;i++){
      B(52.75+i*1.41,37.945,7,.042,.089,1.16,bronze);
      B(59.882,37.97+i*1.497,7,.04,.036,5.3,bronze)
    }
    B(56.275,37.945,7.01,7.1,.074,.067,rim);
    B(59.887,41.73,7,.051,8.37,.106,rim);
    B(59.855,41.73,7.112,.012,8.37,.016,cove);
    strip(52.73,37.93,59.82,37.93,7.004,.91,0x121318,.32);
    strip(59.85,37.95,59.85,45.92,7.004,1.55,0xffd6a5,.11);
    strip(59.85,37.95,59.85,45.92,7.004,.21,0x121318,.27);
    for(let y of [40.86,41.92]){
      for(let i=0;i<3;i++){
        const x=55.486+i*1.318, side=y>41.5?-1:1;
        Y(x,y,7.014,.285,.055,rim,10);Y(x,y,7.064,.046,.194,bronze,7);
        pillow(x,y,7.21,.895,.896,.188,0x5c4b3c);
        pillow(x,y-side*.063,7.368,.646,.731,.145,0x6e5b4a);
        pillow(x,y+side*.347,7.358,.876,.156,.613,0x6e5b4a,0,side*.073);
        for(let s of [-1,1])pillow(x+s*.369,y,7.32,.16,.826,.393,0x6e5b4a);
        ao(x,y,7.004,1.68,1.61,.491);tally('loungeChairs')
      }
      const x=59.246,b=y<41?39.35:43.25;
      Y(x,b,7.005,.253,.049,rim,12);Y(x,b,7.05,.024,1.309,bronze,7);
      Y(x,b,7.055,.131,.029,edge,12,.052);
      Y(x,b,8.355,.332,.43,milk,14,.209);Y(x,b,8.334,.34,.026,edge,14);
      Y(x,b,8.785,.213,.019,bronze,14);Y(x,b,8.802,.047,.054,rim,10);
      light(x,b,7.004,1.8,1.8,0xffd6a5,.14);
      wallWash(59.901,b,8.61,1.75,2.27,-Math.PI/2,.21);
      ao(x,b,7.007,.94,.94,.56);tally('loungeLamps')
    }
    for(let i=0;i<4;i++)for(let k=0;k<3;k++){
      light(51.65+2.4*i,39.35+2.4*k,7.004,1.8,1.8,0xffd6a5,.14)
    }
  }
  function ceilings(){
    layer('mainLid');
    B(28.9,12,6,15.8,.141,10.395,0xe3d8c3);
    B(41.4,11,6,9.2,.141,10.395,0xe3d8c3);
    B(36.8,11.5,6,.14,1,10.395,0xe3d8c3);
    B(48,12,3.5,4,2,.095,0x151b2e);
    const pts=[];
    for(let i=0;i<=56;i++){
      const x=21+38.89*i/56;pts.push(new T.Vector2(x,arc(x)))
    }
    for(const a of [[59.89,13],[50,13],[50,11],[36.8,11],[36.8,12],[21,12]])pts.push(new T.Vector2(...a));
    const g=new T.ShapeGeometry(new T.Shape(pts));g.rotateX(-Math.PI/2);g.scale(1,-1,1);g.computeVertexNormals();
    const top=new T.Mesh(g,new T.MeshLambertMaterial({color:0x1b2238,side:T.DoubleSide}));
    top.position.y=16.365;C.add(top);
    const timer={value:0};
    const sparkle=C.glow(0xfff4dc,.8).clone();
    sparkle.onBeforeCompile=shader=>{
      shader.uniforms.sceneTime=timer;
      shader.vertexShader='uniform float sceneTime; varying float twinkle;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntwinkle=.6+.3*sin(1.19*sceneTime+instanceMatrix[3].x*12.8+instanceMatrix[3].z);');
      shader.fragmentShader='varying float twinkle;\n'+shader.fragmentShader.replace('#include <output_fragment>', 'outgoingLight*=twinkle;\n#include <output_fragment>');
    };
    const stars=new T.InstancedMesh(new T.OctahedronGeometry(.015,0),sparkle,120);
    for(let i=0;i<120;i++){
      const x=21.11+38.72*rnd(),y=arc(x)+(11-arc(x))*rnd();
      stars.setMatrixAt(i,new T.Matrix4().makeTranslation(x,16.34,-y))
    }
    C.add(stars,true);C.hooks.push((_,t)=>{timer.value=t});
    tally('plazaStars',120);
    for(let i=0;i<48;i++)B(46+4*rnd(),11+2*rnd(),3.477,.031,.031,.018,C.glow(0xfff4dc,.56));
    layer('lowLid');
    B(50.85,29.5,6,1.7,33,.192,0xe6ded2);
    B(56.15,29.5,6,7.7,33,.192,0xe6ded2);
    // The centre cove is a continuous 600 × 150 mm elliptical recess.
    // Brightness rolls off across its curved lip without extra lights.
    const xyz=[],rgb=[],idx=[];
    for(let i=0;i<=16;i++){
      const a=i*Math.PI/16,f=sin(a),x=52-.30*cos(a),h=6+.15*f;
      const shade=tint(0xffd6a5).map(q=>q*(.58+.50*f*f));
      xyz.push(x,h,-13,x,h,-46);rgb.push(...shade,...shade);
      if(i){const k=i*2;idx.push(k-2,k-1,k,k-1,k+1,k)}
    }
    const trough=new T.BufferGeometry();
    trough.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    trough.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    trough.setIndex(idx);trough.computeVertexNormals();
    C.add(new T.Mesh(trough,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
    for(let k of [-1,1])B(52+.313*k,29.5,5.991,.026,33,.022,bronze);
    for(let [lo,hi] of [[13,19],[31,38]]){
      B(57,(lo+hi)*.5,2.97,6,hi-lo,.23,darkWood);
      for(let i=0;i<40;i++)B(54.075+.15*i,(lo+hi)*.5,2.95,.146,hi-lo,.02,walnut)
    }
    layer('highLid');
    B(55,41.75,12.3,10,8.5,.128,0x2e2c2a);
    B(59.779,41.75,12.263,.063,8.24,.037,cove);
    B(54.98,37.81,12.263,9.55,.063,.037,cove);
    for(let i=0;i<4;i++)for(let k=0;k<3;k++){
      const x=51.65+2.4*i,y=39.35+2.4*k;
      Y(x,y,12.273,.098,.027,bronze,12);
      Y(x,y,12.267,.082,.008,cove,12);
      tally('loungeDownlights')
    }
  }
  layer('main');
  tickets();utilityRoom();checkIn();
  // R14. The 2.4 m seats are the stone rings around the two trees.
  // Clear the curved plinth without clipping either rim against it or
  // moving the glass edge of the escalator (south face at y = 7.50).
  planting(23,11.3,false,5);planting(31.70,6.25,true,8.16);planting(46,5.72,false,7.41);
  planting(49.5,7.2,true,8.67);planting(53,8.3,false,7.67);
  wallBench(false);wallBench(true);
  bin(24.07,11.652);bin(24.82,11.652);flush('garden');
  layer('low');
  // Slabs split around WC2 and the core, so neither floor is drawn twice.
  for(let [x0,y0,x1,y1] of [[50,13,54,40],[50.5,40,54,46],[54,13,60,19],[54,31,60,46]]){
    B((x0+x1)/2,(y0+y1)/2,-.114,x1-x0,y1-y0,.114,0x6b4a31);
    if(y0!==13||x0!==54)mat(x0,y0,x1,y1,.002,'floor',4)
  }
  perspectiveWall();snacks();cafe();seating();usherMarks(0);
  // Leave the full accessibility-door pocket on the outside of the WC wall free.
  bin(47.56,39.72);bin(48.29,39.72);flush('street');
  layer('high');lounge();checkIn(7);usherMarks(7);flush('lounge');
  ceilings();layer('main')
}
