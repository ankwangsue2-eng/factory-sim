/* R11 — The concourse. Plan metres +x east, +y north. No additional people are
   instantiated here; the same dimensions feed the 1F pedestrian grid. */
function buildStreet(C) {
  const {THREE:T,art,text,light,wall,door,obstacle,layer,tally,ao}=C;
  const tau=2*Math.PI, {sin,cos,min,max,sqrt}=Math;
  const walnut=0x5a3b26, darkWood=0x392619, bronze=0x8c6a43, edge=0xc4a16a, rim=0x6e5233;
  const black=0x181921, navy=0x1f2a44, ivory=0xede8e0, onyx=0xd9c7a7;
  const amber=C.glow(0xffc98a,.7),milk=C.glow(0xffebc7,.62),dim=C.glow(0xffb364,.26);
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
    fill('#38281d',0,0,512,512);
    g.save();g.beginPath();g.rect(0,0,512,512);g.clip();g.translate(256,256);g.rotate(Math.PI/4);
    const p=512/(16*Math.SQRT2);
    for(let j=-28;j<28;j++) for(let i=-4;i<5;i++) {
      for(let k=0;k<2;k++){
        g.save();g.translate((i*8-j+4*k)*p,j*p);g.rotate(k*Math.PI/2);
        if(k)g.translate(0,-p);
        fill(nfmt(tone(0x6b4a31,.86+rnd()*.28)),.4,.4,p*4-.85,p-.8);
        fill('#ffdab229',.6,.5,p*4-1,1);
        for(let q=0;q<13;q++)fill(rnd()>.5?'#341b0e22':'#f9deb516',rnd()*2*p,1+rnd()*(p-2),rnd()*1.93*p,.85);
        g.restore()
      }
    }
    g.restore();
    for(let i=0;i<16;i++){
      const x=512+i*24;
      fill('#25170f',x,0,24,512);fill(nfmt(tone(walnut,.86+.28*rnd())),x+.5,0,21,512);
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
    fill('#d8c7a8',768,512,256,256);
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
    fill('#fdfbf7',256,768,768,256);
    const tex=new T.CanvasTexture(map);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;
    return new T.MeshLambertMaterial({map:tex,side:T.DoubleSide,alphaTest:.29,vertexColors:true})
  }
  const finish=surfaces();
  const tiles={floor:[0,0,512,512],slats:[512,0,384,512],brass:[896,0,128,512],olive:[0,512,256,256],fig:[256,512,256,256],rug:[512,512,256,256],stone:[768,512,256,256],ui:[0,768,256,256]};
  let P=[],N=[],U=[],D=[],I=[],farIndices=[];
  const tint=v=>new T.Color(v).convertSRGBToLinear().toArray();
  function patch(a,b,c,d,tile,tint1=0xffffff,tint2=tint1,fw=1,fh=1){
    if(!finish)return;
    const idx=P.length/3,[x,y,w,h]=tiles[tile];
    const nc=new T.Vector3().crossVectors(new T.Vector3(b[0]-a[0],b[2]-a[2],a[1]-b[1]),new T.Vector3(d[0]-a[0],d[2]-a[2],a[1]-d[1])).normalize();
    for(let v of [a,b,c,d]){
      P.push(v[0],v[2],-v[1]);N.push(nc.x,nc.y,nc.z)
    }
    const l=(x+1.5)/1024,r=(x+1.5+(w-3)*fw)/1024,top=1-(y+1.5)/1024,bot=top-(h-3)*fh/1024;
    U.push(l,bot,r,bot,r,top,l,top);
    const ca=tint(tint1),cb=tint(tint2);D.push(...ca,...ca,...cb,...cb);
    I.push(idx,idx+1,idx+2,idx+2,idx+3,idx)
    if(tile!=='fig'&&tile!=='olive'||idx%16===0)farIndices.push(idx,idx+1,idx+2,idx+2,idx+3,idx)
  }
  function flush(name){
    if(!P.length)return;
    const g=new T.BufferGeometry();
    for(let [k,a,n] of [['position',P,3],['normal',N,3],['uv',U,2],['color',D,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,n));
    g.setIndex(I);const m=new T.Mesh(g,finish);m.name='concourse.'+name;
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
  function panels(x,y,a,b,lo,hi,t='slats',s=2.72){
    const L=Math.hypot(a-x,b-y),p=(u,z)=>[x+(a-x)*u/L,y+(b-y)*u/L,z];
    for(let u=0;u<L-.0001;u+=s){
      const v=min(u+s,L);
      patch(p(u,lo),p(v,lo),p(v,hi),p(u,hi),t,0xc4b3a0,0xffffff,(v-u)/s)
    }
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
  function extinguisher(x,y){
    Y(x,y,0,.135,.07,rim,8);Y(x,y,.07,.094,.39,0x9e302a,9);Y(x,y,.46,.094,.061,0xbb4738,9,.043);
    Y(x,y,.18,.095,.12,ivory,9);B(x,y,.53,.148,.045,.045,black);
    bar(x+.06,y,.545,x+.135,y,.429,.015,black,5);bar(x+.135,y,.429,x+.12,y,.14,.015,black,5);
    obstacle(x,y,.29,.28);tally('extinguishers')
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
    const wood=fig?0x604b36:0x6b5640;
    const spread=x>45?.69:(x<25?.70:.86);
    const leaf=fig?0x5d8b45:0x889b60;
    function clip(X,Y,z){
      const u=max(21.14,X);
      // Trim the few tips that extend beyond the elliptical reveal.
      const south=arc(u)+.105, north=10.81;
      return [u,max(south,min(Y,north)),z]
    }
    C.obstacles.push([x,y,2,2,'circle']);
    tally(fig?'figs':'olives');tally('planters');
    ao(x,y,0,4.8,4.4,.28);ao(x,y,0,2.68,2.68,.72);
    // Keep the back of the stone planter flush with the elliptical reveal.
    const ring=(r,h,R,H,c)=>{
      const a=[],ix=[],far=[],n=24;
      for(let i=0;i<n;i++){
        const k=tau*i/n;
        for(let [rad,t] of [[r,h],[R,H]]){
          const [X,Z]=clip(x+rad*cos(k),y+rad*sin(k),t);
          a.push(X,t,-Z)
        }
        const p=2*i,q=2*((i+1)%n);ix.push(p,q,p+1,q,q+1,p+1)
        if(i%3===0){const v=2*((i+3)%n);far.push(p,v,p+1,v,v+1,p+1)}
      }
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(ix);g.computeVertexNormals();
      const m=new T.Mesh(g,C.mtl(c));m.userData.farGeo=g.clone().setIndex(far);C.add(m)
    };
    ring(.85,0,.85,.102,rim);ring(.85,.102,.95,.124,dim);
    ring(.95,.124,1,.41,0xbfb39c);ring(1,.41,.97,.45,0xe4d8c2);
    ring(.97,.45,.68,.45,0xcfc2aa);ring(.68,.45,.65,.35,0x81735e);
    ring(.65,.35,0,.35,0x433626);
    for(let j=0;j<3;j++){
      const a=tau*j/3+.24,X=x+.51*cos(a),Z=y+.51*sin(a);
      Y(X,Z,.35,.082,.027,black,9);Y(X,Z,.377,.065,.004,milk,9);
      light(X,Z,.376,.68,.63,0xffc282,.52);tally('uplights')
    }
    for(let j=0;j<17;j++){
      const a=tau*j/17,r=.26+.32*rnd(),X=x+r*cos(a),Z=y+r*sin(a);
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
          clip(c[0]+l,c[1]+d,c[2]),clip(c[0]-l,c[1]-d,c[2]),fol,tone(leaf,t),tone(leaf,shade*t*1.49))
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
  function stoneBench(x,y){
    C.obstacles.push([x,y,2,2,'circle']);tally('stoneBenches');
    ao(x,y,0,2.8,2.8,.58);Y(x,y,.001,.77,.18,rim,24);
    Y(x,y,.18,.79,.038,amber,24);Y(x,y,.218,.89,.185,0xbfb39c,24,1);
    Y(x,y,.403,1,.047,0xd9ceb4,24,.96);
    for(let i=0;i<8;i++) light(x+.94*cos(tau*i/8),y+.94*sin(tau*i/8),0,1.28,1.28,0xffca7b,.2)
  }
  function tickets(){
    wall(21,11,34,11,0,6,walnut);wall(35,11,43.2,11,0,6,walnut);
    B(34.5,11,2.3,1,.14,3.7,walnut);door('D19',34.5,11,0,1,'S','staff');
    panels(21,10.922,34,10.922,0,6);panels(35,10.922,43.2,10.922,0,6);panels(34,10.922,35,10.922,2.3,6);
    B(33.87,10.894,1.12,.115,.063,.17,black);
    B(33.87,10.86,1.25,.07,.009,.014,amber);
    for(let x of [21.08,25.9,30.7,33.95,35.05,36.7,43.18,45.95])B(x,10.902,0,.041,.043,6,bronze);
    for(let [a,b] of [[21,34],[35,43.2]]){
      B((a+b)/2,10.91,.035,b-a,.079,.092,rim);B((a+b)/2,10.862,.126,b-a,.028,.021,dim)
    }
    B(33.5,10.893,5.86,25,.17,.14,bronze);B(33.5,10.798,5.955,25,.031,.042,amber);
    // Bronze-mounted cinema mark and schedule panels.
    B(40,10.86,2.75,2.12,.108,.9,bronze);
    B(40,10.797,2.785,2.035,.022,.83,0xf0e7d3);
    art('로고_01.png',40,10.777,3.2,2,.8,'S');
    B(42.23,10.81,2.007,1.66,.17,.96,black);
    art('시간표_01.png',42.23,10.719,2.487,1.6,.9,'S');tally('ticketDisplay');
    for(let i=0;i<8;i++){
      let x=37.2+.8*i;
      // Kiosk front at y=10.2, actual case depth .5 m.
      B(x,10.45,0,.743,.482,.093,rim);B(x,10.45,.093,.70,.446,.8,darkWood);
      panels(x-.341,10.221,x+.341,10.221,.103,.883,'slats',1.6);
      B(x,10.45,.881,.783,.49,1.019,bronze);
      B(x,10.225,.91,.73,.041,.953,black);
      patch([x-.317,10.198,.988],[x+.317,10.198,.988],[x+.317,10.198,1.787],[x-.317,10.198,1.787],'ui');
      art('hall'+(i%3+1)+'_poster.jpg',x-.134,10.191,1.472,.271,.407,'S');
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
    for(let x of [43.22,44.6,45.978])B(x,10.95,1.05,.046,.26,1.18,edge);
    for(let x of [43.9,45.3]){
      B(x,10.745,0,1.393,.67,.99,walnut);
      panels(x-.693,10.403,x+.693,10.403,.08,.99,'brass',1.38);
      B(x,10.711,.99,1.395,.995,.06,bronze);B(x,10.205,1.032,1.394,.02,.018,edge);
      B(x,10.969,1.367,1.32,.018,.82,C.glass('#cfe3e8',.21));
      B(x,10.968,1.346,1.35,.034,.021,bronze);
      B(x-.321,10.51,1.05,.201,.146,.039,black);
      B(x+.31,10.94,1.05,.08,.058,.22,rim);B(x+.31,10.94,1.182,.41,.061,.267,black);
      Y(x,11.645,.03,.22,.03,black,8);Y(x,11.645,.06,.036,.57,rim,6);
      pillow(x,11.645,.625,.48,.41,.086,navy);pillow(x,11.83,.686,.45,.084,.347,navy,0,.045);
      ao(x,10.333,0,1.63,1.46,.52);light(x,10.04,0,1.34,1.81,0xffd291,.24);tally('ticketWindows')
    }
    obstacle(44.6,10.71,2.8,1.0);
    [36.8,38.4,40,41.6,43.2].forEach(x=>divider(x,8.44,10.09,'ticketPosts'));
    for(let x of [37.2,38,38.8,39.6,40.4,41.2,42,42.8,43.9,45.3])
      for(let y of [8.5,9.29]) B(x,y,.003,.511,.028,.003,edge)
  }
  function checkIn(){
    B(48,12,-.102,4,2,.102,navy);
    for(let x of [46.35,49.65])B(x,12,.001,.04,2,.004,edge);
    B(48,12,0,.549,.401,.061,rim);B(48,12,.061,.413,.36,.971,bronze);
    panels(47.797,11.815,48.203,11.815,.075,1.02,'brass',.403);
    B(48,12,1.032,.58,.44,.068,black);B(48,12,1.1,.244,.212,.009,amber);
    obstacle(48,12,.58,.44);ao(48,12,0,1.2,1.16,.55);tally('ticketReader');
    for(let x of [47.06,48.94]) Y(x,11.11,2.935,.012,3.5-2.935,bronze,6);
    B(48,11.11,2.48,2.53,.105,.457,bronze);
    text('상영관 1 · 2 →',48,11.051,2.708,2.419,.381,'S','#ffddb0',nfmt(navy))
  }
  function pendant(x,y,ceiling=3.2) {
    Y(x,y,2.39,.009,ceiling-2.39,rim,5);
    Y(x,y,2.106,.125,.291,bronze,12);Y(x,y,2.095,.12,.012,milk,12);
    light(x,y,1.052,.69,1.24,0xffce90,.3)
  }
  function cup(x,y,h,c){
    Y(x,y,h,.041,.127,c,7,.053);Y(x,y,h+.127,.055,.012,ivory,7)
  }
  function popcorn(x,y){
    B(x,y,1.053,.504,.61,.118,0x641f2b);
    for(let u of [-1,1])for(let v of [-1,1])
      B(x+.228*u,y+.28*v,1.17,.025,.025,.654,edge);
    B(x,y,1.17,.49,.59,.64,C.glass('#f0e6cb',.19));
    B(x,y,1.17,.45,.553,.144,0xe5ad4b);
    for(let j=0;j<25;j++){
      const yy=(j%5-2)*.104,xx=(Math.floor(j/5)-2)*.083;
      Y(x+xx,y+yy,1.3,.065,.05+.065*rnd(),tone(0xffdf96,.83+.35*rnd()),5,.039)
    }
    Y(x,y,1.56,.134,.111,rim,9,.156);Y(x,y,1.67,.044,.18,bronze,7);
    B(x,y,1.811,.545,.651,.085,0x6a242c);B(x-.271,y,1.825,.011,.586,.018,amber);
    tally('popcornMachines')
  }
  function fountain(x,y){
    B(x,y,1.054,.5,.6,.067,black);B(x+.12,y,1.12,.26,.58,.65,0x363434);
    B(x,y,1.473,.5,.61,.346,0x213347);B(x-.256,y,1.747,.017,.534,.017,milk);
    for(let i=0;i<3;i++){
      const yy=y+.18*(i-1);
      B(x-.25,yy,1.538,.025,.124,.151,[0xbc7446,0x6b242e,0x335346][i]);
      Y(x-.14,yy,1.42,.028,.055,black,6);
      B(x-.12,yy,1.302,.028,.024,.14,bronze)
    }
    tally('drinkMachines')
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
    [50.5,52.15,53.9].forEach(x=>divider(x,11.53,12.9,'snackPosts'));
    for(let x of [51.325,53.025])for(let y of [11.55,12.32])B(x,y,.002,.54,.037,.003,edge);
    mat(54,13,60,19,.003,'stone',1.2);
    counter(55.02,16,5);tally('snackBars');
    backBar(14.87,2.90,false);
    for(let y of [14.098,14.927]) fountain(55.09,y);
    for(let y of [17.06,17.887]) popcorn(55.09,y);
    B(54.962,15.811,1.053,.18,.31,.069,black);
    for(let k=0;k<3;k++)cup(54.931,16.191+.125*k,1.054,k===1?ivory:0x762937);
    for(let i=0;i<4;i++)pendant(54.95,14.23+1.18*i);
    for(let i=0;i<2;i++){
      const y=15.58-1.7*i;
      B(59.827,y,2.119,.133,1.674,.967,black);
      art('메뉴판_0'+(i+1)+'.png',59.75,y,2.6,1.6,.9,'W');tally('menus')
    }
    B(59.85,17.97,2.44,.084,.892,.287,bronze);
    text('스낵',59.796,17.97,2.584,.81,.218,'W','#ffe2ab',nfmt(navy));
    light(54.31,16,0,2.8,7.1,0xffd4a1,.29)
  }
  function cafe(){
    B(55.145,34.51,.003,2.019,6.469,.008,0x5b1f2b);
    for(let i of [-1,1])B(55.145+.926*i,34.51,.011,.012,6.37,.003,0xb98b5b);
    counter(57.423,34.5,3.5);backBar(34.5,3.91,true);tally('cafeBars');
    text('카페',59.78,34.5,2.6,.892,.26,'W','#ffe2ab',nfmt(navy));
    B(59.855,34.5,2.435,.101,.964,.333,bronze);
    for(let i=0;i<3;i++){
      const y=32.36+i*2.15;
      pendant(57.381,33.35+1.15*i);
      Y(55.13,y,.011,.232,.033,rim,12);Y(55.13,y,.044,.03,.658,bronze,7);
      Y(55.13,y,.702,.41,.061,ivory,16);ao(55.13,y,.01,1.31,1.31,.46);tally('cafeTables');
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
    light(57.148,34.5,0,2.3,5.2,0xffd4a1,.21)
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
    for(let [x,y] of [[55.56,39.242],[58.35,39.242],[55.56,44.67]]){
      B(x,y,.004,2.685,2.362,.009,0x3a2e2a);
      for(let i of [-1,1])settee(x+i*.893,y,i);
      B(x,y,.018,.305,1.091,.286,bronze);pillow(x,y,.301,.502,1.283,.07,ivory);
      ao(x,y,.016,1.13,1.82,.641);obstacle(x,y,2.54,1.91);tally('marbleTables')
    }
  }
  function perspectiveWall(){
    wall(50,13,50,36.4,0,6,walnut);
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
    // Back-to-back direction and exit lights are independent of guest signage.
    if(typeof C.exit==='function')C.exit(59.9,42,2.759,'W');
    for(let y of [17.91,25.91,33.91]){
      B(50.091,y,.044,.036,1.25,3.08,bronze);B(50.117,y,.083,.019,1.19,3,0x7a6a58);
      B(50.13,y-.463,.088,.008,.041,2.987,0x9b846a)
    }
    B(50.091,24.7,.04,.062,23.4,.109,rim);B(50.123,24.7,.139,.015,23.4,.018,amber);
    for(let i=0;i<12;i++){
      const y=13.692+i*2.4;
      for(let sign of [-1,1]){
        let x=sign>0?50.105:(y>19&&y<31?53.887:59.892);
        if(y>36.36&&sign>0)continue;
        if(x<54&&sign<0&&y>19&&y<31)continue;
        B(x,y,0,.013,.023,5.964,bronze);
        sconce(x,y,sign)
      }
    }
    for(let y of [19.394,21.818,22.972,27.736])sconce(53.918,y,-1);
    for(let y of [39.572,43.829,45.723])sconce(59.887,y,-1);
    for(let y of [14.58,31.98])text('→',50.12,y,.724,.36,.12,'E','#009a44',nfmt(ivory));
    function sconce(x,y,dir){
      B(x+dir*.028,y,y>19&&y<31?2.312:3.242,.086,.141,.611,rim);
      B(x+dir*.087,y,y>19&&y<31?2.383:3.313,.034,.066,.462,milk);
      light(x+dir*.4,y,0,1.85,2.62,0xffbb65,.172);tally('wallLights')
    }
    for(let k=0;k<8;k++){
      const front=k<4,dir=front?1:-1,face=front?'E':'W';
      const y=front?16+4*k:16.975+4*(k-4),x=front?50.12:(k===4?59.88:53.87);
      B(x,y,.949,.084,1.1,1.602,bronze);
      B(x+dir*.047,y,.991,.016,1.016,1.518,navy);
      art('포스터_예정_0'+(k+1)+'.png',x+dir*.062,y,1.75,1,1.5,face);
      B(x+dir*.102,y,2.601,.245,.622,.064,bronze);B(x+dir*.155,y,2.596,.106,.538,.01,amber);
      tally('comingSoonFrames')
    }
    for(let i=0;i<3;i++){
      const y=16+8*i;
      light(50.47,y,0,2.51,5.1,0xffd498,.228)
    }
  }
  function lounge(){
    B(55,38.75,6.68,10,2.5,.32,navy);
    B(55.25,43,6.68,9.5,6,.32,navy);
    mat(50,37.5,60,40,7.003,'rug',2.5);mat(50.5,40,60,46,7.003,'rug',2.5);
    B(60,41.75,7,.14,8.5,5.3,walnut);panels(59.922,46,59.922,37.5,7,12.3);
    B(55,37.602,7,9.88,.047,5.3,walnut);panels(59.95,37.635,50.05,37.635,7,12.3);
    B(51.448,37.699,8.434,1.26,.088,.733,black);
    art('시간표_02.png',51.448,37.753,8.8,1.2,.675,'N');tally('upperDisplay');
    B(56.275,37.945,7.053,7.05,.057,1.131,C.glass('#dce6e8',.2));B(56.275,37.945,8.151,7.08,.068,.049,bronze);
    for(let i=0;i<6;i++){
      B(52.75+i*1.41,37.945,7,.042,.089,1.16,bronze);
      B(59.882,37.97+i*1.497,7,.04,.036,5.3,bronze)
    }
    for(let y of [39.958,43.022]){
      for(let i=0;i<3;i++){
        const x=55.486+i*1.318, side=y>41.5?1:-1;
        Y(x,y,7.014,.285,.055,rim,10);Y(x,y,7.064,.046,.194,bronze,7);
        pillow(x,y,7.21,.895,.896,.188,0x44352a);
        pillow(x,y-side*.063,7.368,.646,.731,.145,0x806d5a);
        pillow(x,y+side*.347,7.358,.876,.156,.613,0x6e5b4a,0,side*.073);
        for(let s of [-1,1])pillow(x+s*.369,y,7.32,.16,.826,.393,0x6e5b4a);
        ao(x,y,7.004,1.68,1.61,.491);tally('loungeChairs')
      }
      const x=59.246;
      Y(x,y,7.005,.253,.049,rim,12);Y(x,y,7.05,.024,1.309,bronze,7);
      Y(x,y,8.355,.332,.43,milk,14,.209);Y(x,y,8.334,.34,.026,edge,14);
      light(x,y,7.004,3.1,3.23,0xffd4a0,.38)
    }
    for(let [x,y] of [[51.32,39.234],[53.129,44.81],[55.61,40.816],[57.561,44.361]]){
      light(x,y,7.004,3.76,3.84,0xffe0ab,.139)
    }
  }
  function ceilings(){
    layer('mainLid');
    B(33.5,11,6,25,.141,10.395,0xe3d8c3);
    B(48,12,3.5,4,2,.095,0x151b2e);
    const pts=[];
    for(let i=0;i<=56;i++){
      const x=21+38.89*i/56;pts.push(new T.Vector2(x,arc(x)))
    }
    for(const a of [[59.89,13],[50,13],[50,11],[21,11]])pts.push(new T.Vector2(...a));
    const g=new T.ShapeGeometry(new T.Shape(pts));g.rotateX(-Math.PI/2);g.scale(1,-1,1);g.computeVertexNormals();
    const top=new T.Mesh(g,new T.MeshLambertMaterial({color:0x1b2238,side:T.DoubleSide}));
    top.position.y=16.365;C.add(top);
    const stars=[.31,.45,.6,.74,.9].map(s=>C.glow(0xfff4dc,s));
    for(let i=0;i<120;i++){
      const x=21.11+38.72*rnd(),y=arc(x)+(11-arc(x))*rnd();
      B(x,y,16.339,.03,.03,.02,stars[i%5])
    }
    tally('plazaStars',120);
    for(let i=0;i<48;i++)B(46+4*rnd(),11+2*rnd(),3.477,.031,.031,.018,stars[i%4]);
    layer('lowLid');
    B(50.85,29.5,6,1.7,33,.192,0xe6ded2);
    B(56.15,29.5,6,7.7,33,.192,0xe6ded2);
    B(52,29.5,6.15,.6,33,.042,ivory);B(52,29.5,6.127,.43,33,.023,milk);
    for(let k of [-1,1])B(52+.275*k,29.5,6,.05,33,.15,0xe6ded2);
    for(let [lo,hi] of [[13,19],[31,38]]){
      B(57,(lo+hi)*.5,3.216,6,hi-lo,.087,darkWood);
      for(let i=0;i<30;i++)B(54.103+.2*i,(lo+hi)*.5,3.197,.136,hi-lo,.028,walnut)
    }
    layer('highLid');
    B(55,41.75,12.3,10,8.5,.128,0x2e2c2a);
    for(let i=0;i<4;i++)for(let k=0;k<3;k++){
      Y(51.25+2.5*i,39+2.75*k,12.277,.084,.023,milk,8)
    }
  }
  layer('main');
  tickets();checkIn();
  planting(22.8,9.8,false,7.42);planting(31.5,5.8,true,8.16);planting(46,5.6,false,7.41);
  planting(49.5,7.2,true,8.67);planting(53,8.3,false,7.67);
  stoneBench(34,6.3);stoneBench(48,8.6);
  bin(24.452,10.635);bin(36.236,10.632);
  extinguisher(24.008,10.524);extinguisher(35.539,10.637);flush('garden');
  layer('low');
  // Slabs split around WC2 and the core, so neither floor is drawn twice.
  for(let [x0,y0,x1,y1] of [[50,13,54,40],[50.5,40,54,46],[54,13,60,19],[54,31,60,46]]){
    B((x0+x1)/2,(y0+y1)/2,-.114,x1-x0,y1-y0,.114,0x6b4a31);
    if(y0!==13||x0!==54)mat(x0,y0,x1,y1,.002,'floor',4)
  }
  perspectiveWall();snacks();cafe();seating();
  bin(54.592,18.694);bin(54.419,31.332);
  extinguisher(55.183,18.719);extinguisher(51.021,45.648);flush('street');
  layer('high');lounge();flush('lounge');
  ceilings();layer('main')
}
