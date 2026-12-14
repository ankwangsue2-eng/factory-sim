// R12. All quantities in the fire schedule are provisional, pending review.
// h is a floor level, z is the device centre or the underside of its soffit.
function fireKit12(C) {
  if(C.fire12)return C.fire12;
  const {box,cyl,bar,text,glow,tally,light}=C, log=C.fireSchedule12=[];
  const white='#F2F2F2',brass='#B89B6A',red='#B3202A',rubber='#1A1A1A';
  const units={N:[0,1],S:[0,-1],E:[1,0],W:[-1,0]};
  function mark(type,x,y,z,f) {tally('fire_'+type);log.push({type,x,y,z,f})}
  function side(x,y,h,f){
    const [a,b]=units[f],p=(u,v,z)=>[x-b*u+a*v,y+a*u+b*v,h+z];
    return {p,rect:(u,v,z,w,d,H,c)=>box(...p(u,v,z),a?d:w,a?w:d,H,c),
      disc:(u,v,z,r,c)=>bar(...p(u,v,z),...p(u,v+.028,z),r,c,10)}
  }
  function ext(x,y,h,f,k=false){
    mark(k?'K':'ABC',x,y,h,f);
    const {p,rect}=side(x,y,h,f),paint='#C8202A';
    cyl(...p(0,.16,.006),.105,.039,paint,8);
    cyl(...p(0,.16,.045),.065,.41,paint,10);
    cyl(...p(0,.16,.455),.065,.04,paint,10,.024);
    cyl(...p(0,.16,.234),.066,.115,white,10);
    rect(-.02,.16,.493,.14,.032,.032,rubber);
    bar(...p(.04,.16,.51),...p(.109,.16,.235),.015,rubber,6);
    text(k?'K급 소화기':'소화기',...p(0,.102,.95),.25,.1,f,white,paint);
  }
  function cab(x,y,h,f){
    mark('cabinet',x,y,h,f);mark('call',x,y,h+1.34,f);
    const {p,rect,disc}=side(x,y,h,f);
    rect(0,.004,.035,.75,.18,1.8,red);
    rect(0,.097,.068,.69,.02,1.088,'#D42A2A');
    rect(.277,.112,.567,.024,.024,.18,'#6B6E72');
    text('소화전',...p(0,.112,.68),.44,.15,f,white,red);
    disc(-.18,.093,1.43,.075,'#6B6E72');
    disc(-.18,.119,1.43,.065,'#D42A2A');
    disc(.144,.093,1.34,.077,white);
    disc(.144,.12,1.34,.051,red);
    disc(0,.093,1.696,.03,glow('#FF3B30',1));
    text('비상벨',...p(.144,.095,1.49),.22,.079,f,white,red);
  }
  function exit(x,y,z,f){mark('exit',x,y,z,f);C.exit(x,y,z,f);
    const [a,b]=units[f];if(z<17)light(x+a*.45,y+b*.45,z-2.46,1.2,1.2,'#009A44',.08)}
  function guide(x,y,z,f,dir=1) {mark('guide',x,y,z,f);text(dir>0?'→':'←',x,y,z,.36,.12,f,'#FFFFFF','#009A44')}
  function head(x1,y1,x2,y2,z){
    const n=Math.ceil((x2-x1)/3.2),m=Math.ceil((y2-y1)/3.2);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const x=x1+(i+.5)*(x2-x1)/n,y=y1+(j+.5)*(y2-y1)/m;
      mark('sprinkler',x,y,z);
      cyl(x,y,z-.024,.04,.023,white,8);
      cyl(x,y,z-.048,.019,.024,brass,6);
    }
  }
  function alarm(x,y,z,heat=false){
    mark(heat?'heat':'smoke',x,y,z);
    cyl(x,y,z-.04,.055,.04,white,10);
    cyl(x,y,z-.045,.031,.005,heat?red:'#6B6E72',8);
  }
  function em(x,y,z){mark('emergency',x,y,z);box(x,y,z-.026,.15,.15,.025,'#EDEDED')}
  function baffle(x,y,u,v,z,shutter=false,drop=.6,opaque=false){
    const w=Math.hypot(x-u,y-v),angle=Math.atan2(v-y,u-x),a=(x+u)/2,b=(y+v)/2;
    if(shutter){
      box(a,b,z-.102,w,.18,.102,'#6B6E72',angle);
      box(a,b,z-.107,w,.038,.009,rubber,angle);
      mark('shutter',a,b,z);
    }
    if(drop){
      box(a,b,z-drop,w,.026,drop,opaque?'#F4F1EA':C.glass('#CFE3E8',.24),angle);
      box(a,b,z-drop,w,.04,.024,'#8C6A43',angle);
      mark('baffle',a,b,z);
    }
  }
  function high(x,y,z,f,type) {
    mark(type,x,y,z,f);
    const {p,rect}=side(x,y,z,f);
    rect(0,.15,-.16,.31,.26,.32,'#6B6E72');
    if(type==='monitor'){
      cyl(...p(0,.26,-.11),.11,.22,red);
      bar(...p(0,.27,.075),...p(0,.64,-.057),.062,red,8);
    }else rect(0,.29,-.064,.134,.036,.135,rubber);
  }
  function grille(x,y,z,f,w=.8){
    mark('grille',x,y,z,f);const {rect}=side(x,y,z,f);
    rect(0,.075,-.3,w,.04,.6,'#3A3C40');
    for(let i=0;i<6;i++)rect(0,.098,-.263+.096*i,w-.028,.026,.025,'#8A8D92')
  }
  return C.fire12={ext,cab,exit,guide,head,alarm,em,baffle,high,grille,log};
}

function service12(C,terrace){
  const {THREE:T,box,cyl,bar,wall,door,art,text,light,tally,obstacle}=C;
  const bronze='#8C6A43', gild='#C3A069', edge='#6E5233', navy='#1F2A44', stone='#D9C7A7',
        oak='#5A3B26', ivory='#ECE5D9', ink='#272728', porcelain='#F4F2EE', steel='#C9CCCF',
        lamp=C.glow('#FFDEAA',0.84), warm=C.glow('#FFC47D',.48), pane=C.glass('#CFE3E8',.25);
  const P=PLAN, B=P.gate, G=B+.04, roof=P.roof;
  const all=!C.mode||C.mode==='all',isRoof=all||C.mode==='roof',isGate=all||C.mode==='gate',
        isCinema=all||(!isGate&&!isRoof);
  const F=fireKit12(C);
  const audit=C.service||={fire:F.log,provisional:true,wc:[],escalators:[],elevators:[],stairs:[],shutters:[],gateHeight:B};
  // Keep tiny physical details (inlays, icons, risers, etc.) as faces, not 3D cubes.
  let faces=new Map(),detail=0;
  function tri(c,...points) {
    if(!faces.has(c))faces.set(c,{near:[],far:[],changed:false});
    const arr=faces.get(c);
    if(detail)arr.changed=true;
    for(const [x,y,h] of points){
      if(detail>=0)arr.near.push(x,h,-y);
      if(detail<=0)arr.far.push(x,h,-y);
    }
  }
  function quad(c,a,b,d,e){tri(c,a,b,d,a,d,e)}
  function tile(x1,y1,x2,y2,h,c) {quad(c,[x1,y1,h],[x2,y1,h],[x2,y2,h],[x1,y2,h])}
  function flush() {
    function geom(p){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(2*p.length/3),2));
      g.computeVertexNormals();
      return g;
    }
    for(const [m,rec] of faces) {
      if(!rec.near.length)continue;
      const mesh=new T.Mesh(geom(rec.near),m&&m.isMaterial?m:C.mtl(m));
      if(rec.changed)mesh.userData.farGeo=geom(rec.far);
      mesh.name='Cinema service | inlays';
      C.add(mesh);
    }
    faces.clear();
  }
  function layer(name) {flush();C.layer(name)}
  function grid(x1,y1,x2,y2,h,w,d,col){
    for(let x=x1+w;x<x2-.04;x+=w)tile(x-.005,y1,x+.005,y2,h+.002,col);
    for(let y=y1+d;y<y2-.04;y+=d)tile(x1,y-.005,x2,y+.005,h+.0025,col);
  }
  // u along the wall to the viewer's right, v out of the wall toward the viewer.
  function onWall(x,y,h,f) {
    const [fx,fy]={N:[0,1],S:[0,-1],E:[1,0],W:[-1,0]}[f];
    function p(u,v,z=0){return [x-fy*u+fx*v,y+fx*u+fy*v,h+z]}
    function b(u,v,z,w,d,H,m) {return box(...p(u,v,z),fx?d:w,fx?w:d,H,m)}
    function q(u,v,z,w,H,m){quad(m,p(u-w/2,v,z),p(u+w/2,v,z),p(u+w/2,v,z+H),p(u-w/2,v,z+H))}
    function ell(u,v,z,a,r,m){ // flat ellipse, top face
      const ring=Array.from({length:8},(_,i)=>p(u+a*Math.cos(i*Math.PI/4),v-r*Math.sin(i*Math.PI/4),z));
      for(let i=2;i<8;i++)tri(m,ring[0],ring[i-1],ring[i]);
    }
    return {p,b,q,ell};
  }
  // Recessed and suspended signs use real silhouette pictograms. No system emoji.
  function pictogram(x,y,z,f,types,hang=0) {
    const {p,b,q}=onWall(x,y,z,f), w=.30*types.length;
    b(0,0,-.15,w,.042,.30,bronze);
    q(0,.023,-.139,w-.022,.278,navy);
    if(hang>0)for(const s of [-1,1])b(s*w*.36,0,.15,.016,.016,hang,bronze);
    const a=0.025;
    function stripe(u,z,U,Z,d,m){
      const len=Math.hypot(U-u,Z-z),ex=-(Z-z)/len*d/2,ey=(U-u)/len*d/2;
      quad(m,p(u-ex,a,z-ey),p(U-ex,a,Z-ey),p(U+ex,a,Z+ey),p(u+ex,a,z+ey))
    }
    for(let i=0;i<types.length;i++){
      const X=(i-(types.length-1)*.5)*.285,k=types[i],co=k==='F'?'#F4C79A':ivory;
      const head=X-(k==='A'?.036:0);
      detail=-1;
      q(X,a,-.091,.036,.162,co);
      q(X,a,.076,.037,.028,co);
      detail=1;
      for(let j=0;j<8;j++){
        const pt=l=>p(head+Math.cos(l*Math.PI/4)*.022,a,.085+Math.sin(l*Math.PI/4)*.022);
        tri(co,p(head,a,.085),pt(j),pt(j+1));
      }
      if(k==='A'){
        for(let j=0;j<9;j++){
          const point=l=>[X-.025+Math.cos((2.1+.46*l))*.05,-.045+Math.sin(2.1+.46*l)*.05];
          stripe(...point(j),...point(j+1),.012,ivory);
        }
        stripe(X-.036,.06,X-.021,-.02,.019,ivory);
        stripe(X-.025,-.015,X+.036,-.015,.018,ivory);
        stripe(X+.030,-.012,X+.065,-.08,.016,ivory);
      }else{
        q(X,a,-.037,.055,.093,co);
        if(k==='F')tri(co,p(X-.050,a,-.041),p(X+.050,a,-.041),p(X,a,.05));
        for(const s of [-1,1]){
          stripe(X+s*.02,.048,X+s*.055,-.015,.016,co);
          stripe(X+s*.016,-.025,X+s*.016,-.105,.017,co);
        }
      }
      detail=0;
    }
  }
  // Obstacle geometry and the solid parts of a wall are produced together.
  // A gap without an id is an open privacy entrance, not a dummy door.
  function boundary(axis,coord,start,end,h,H,c,gaps=[],depth=.12,foot=false){
    const xRun=axis==='x', pt=t=>xRun?[t,coord]:[coord,t];
    const segment=(a,b,z,hi,col,t=depth)=>{
      if(b-a>.001&&hi>.001)wall(...pt(a),...pt(b),z,hi,col,t);
    };
    let u=start;
    const body=(a,b)=>{
      segment(a,b,h,H,c);
      if(foot){
        segment(a,b,h+.015,.094,edge,depth+.018);
        segment(a,b,h+H-.046,.049,bronze,depth+.008);
      }
    };
    for(const [v,w,id,face,kind='fire'] of gaps) {
      body(u,v-w/2);
      const clear=kind==='auto'?2.6:2.32;
      segment(v-w/2,v+w/2,h+clear,H-clear,c);
      if(id){
        const handle=door(id,...pt(v),h,w,face,kind);
        // All automatic doors in this part of the plan serve private cubicles.
        // Keep the standard moving-door handle but use opaque sliding panels.
        if(kind==='fire')for(const leaf of handle?.leaves||[])
          for(const part of leaf.parts)if(part.m.scale.y>.8)part.m.material=C.mtl('#6B6E72');
        if(kind==='auto')for(const leaf of handle?.leaves||[])
          for(const part of leaf.parts)if(part.m.material.transparent)part.m.material=C.mtl(navy);
      }
      u=v+w/2;
    }
    body(u,end);
  }
  // Continuous elliptical ceramic shell, flared lip and recessed bowl.
  function bowl(side,u,v,Z,w,d,depth) {
    const {ell,p}=side, ring=(r,z)=>Array.from({length:8},(_,i)=>
      p(u+Math.cos(i*Math.PI/4)*r*w,v-Math.sin(i*Math.PI/4)*r*d,z));
    const lo=ring(.68,Z-depth), hi=ring(1,Z), inside=ring(.72,Z);
    detail=1;
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      quad('#E3E1DA',lo[i],lo[j],hi[j],hi[i]);
      quad(porcelain,hi[i],hi[j],inside[j],inside[i]);
    }
    ell(u,v,Z-.001,w*.73,d*.73,'#B8C2BF');
    detail=-1;
    ell(u,v,Z,w,d,porcelain);
    quad('#B8C2BF',p(u-w*.58,v+d*.5,Z+.003),p(u+w*.58,v+d*.5,Z+.003),
      p(u+w*.58,v-d*.5,Z+.003),p(u-w*.58,v-d*.5,Z+.003));
    detail=0;
  }
  // One dimensioned family of fittings for all six rooms (sketch 107).
  function wcRoom(num,zone,h,x0,y0,x1,y1) {
    const roofRoom=h>=17,up=h>0,tall=3,slate=up?'#4A4F57':navy,
          finish=up?'#E9E4DA':'#CFC6B8',stoneTop=up?'#EDEAE3':'#EDE6DA',
          china='#F4F2EE',chrome='#C9CCCF',screen='#CFC6B8';
    const data={num,level:h,bounds:[x0,y0,x1,y1],female:0,male:0,urinal:0,accessible:0,
      washF:0,washM:0,common:0,washChild:0,childUrinal:0,change:0,cleaning:0,doors:[],screens:[],island:null,basins:[]};
    audit.wc.push(data);tally('restrooms');
    function count(k){data[k]++;tally('wc'+num+'_'+k)}
    layer(zone);
    // P-R11 remains completely open, including its floor, lid and trim.
    const areas=num===4?[[29,38.5,42,42],[44,38.5,46,42]]:[[x0,y0,x1,y1]];
    for(const [a,b,c,d] of areas){
      box((a+c)/2,(b+d)/2,h-(roofRoom?.033:.14),c-a,d-b,roofRoom?.063:.14,up?'#4E4A47':'#8E8A84');
      if(!roofRoom)grid(a,b,c,d,h,up?.6:1.2,.6,up?'#3E3B38':'#7A7670');
    }
    const X=(y,a,b,gaps=[],co=finish,t=.10)=>boundary('x',y,a,b,h,tall,co,gaps,t);
    const Y=(x,a,b,gaps=[],co=finish,t=.10)=>boundary('y',x,a,b,h,tall,co,gaps,t);
    function blocks(x,y,w,d){if(!h)obstacle(x,y,w,d)}
    function bank(x,y,face,n,gender='female',d=1.6) {
      const side=onWall(x,y,h,face),{p,b,q,ell}=side,w=1,clean=gender==='cleaning';
      b(0,d-.032,2.007,n*w,.058,.044,bronze);
      for(let i=0;i<=n;i++)b((i-n/2)*w,d/2,.004,.036,d,2.022,slate);
      for(let i=0;i<n;i++){
        const u=i-(n-1)/2;count(gender);
        for(const k of [-1,1])b(u+k*.425,d-.028,.004,.147,.041,2.004,slate);
        // Front leaves pivot inside, with the occupied ones fully closed.
        const vacant=!clean&&(i+String(num).length)%4!==2,
              a=vacant?.48+.13*(i%3):0,du=u-.35;
        const point=t=>p(du+t*Math.cos(a),d-.029-t*Math.sin(a));
        const [x0,y0]=point(0),[x1,y1]=point(.696);
        const theta=Math.atan2(y1-y0,x1-x0);
        box((x0+x1)/2,(y0+y1)/2,h+.004,.696,.032,1.99,slate,theta);
        const [hx,hy]=point(.616);
        box(hx,hy,h+.894,.042,.089,.164,bronze,theta);
        if(clean){
          text('청소도구',...p(u,d+.008,1.486),.42,.12,face,ivory,slate);
          b(u,.31,.24,.78,.38,.056,chrome);
          for(const k of [-1,1]){b(u+k*.16,.57,.12,.024,.024,1.42,bronze);b(u+k*.16,.57,.065,.27,.1,.062,ivory)}
        }else{
          data.doors.push({x:x0,y:y0,width:.7,inward:true,vacant,angle:a});
          b(u,d-.028,2.052,.156,.06,.065,ink);
          const status=C.glow(vacant?'#2FBF5A':'#D93A3A',.8);
          b(u,d+.004,2.065,.12,.012,.04,status);
          b(u,d-.021,2.117,.12,.04,.003,status);
          b(u,.144,.28,.397,.17,.48,china);
          q(u,.23,.61,.146,.07,chrome);
          bowl(side,u,.474,.428,.187,.262,.332);
          ell(u,.485,.035,.264,.398,up?'#3E3B38':'#7A7670');
        }
      }
      const [xx,yy]=p(0,d/2),hor=face==='S'||face==='N';
      blocks(xx,yy,hor?n:d,hor?d:n)
    }
    function urinals(x,y,face,n,child=true){
      const side=onWall(x,y,h,face),{p,b,q}=side;
      for(let i=0;i<=n;i++){
        const u=(i-n/2)*.9;
        b(u,.225,.3,.035,.45,1.4,navy);
        for(const z of [.44,1.28])b(u,.04,z,.064,.075,.047,bronze)
      }
      for(let i=0;i<n;i++){
        const u=(i-(n-1)/2)*.9,kid=child&&i===0,r=kid?.75:1,lip=kid?.35:.55;count('urinal');
        if(kid)count('childUrinal');
        b(u,.103*r,lip-.11*r,.35*r,.156*r,.647*r,china);
        q(u,.183*r,lip+.01,.228*r,.319*r,'#EDE6DA');
        q(u,.187*r,lip+.448*r,.079*r,.037*r,ink);
        bowl(side,u,.281*r,lip,.184*r,.169*r,.206*r);
      }
      const [xx,yy]=p(0,.225),hor=face==='N'||face==='S';
      blocks(xx,yy,hor?n*.9:.45,hor?.45:n*.9)
    }
    function island(x,y,n,alongX=false){
      const side=onWall(x,y,h,alongX?'S':'E');
      side.b(0,0,0,.9*n,.3,1.5,screen);side.b(0,0,1.47,.9*n+.012,.306,.031,bronze);
      for(const t of [-1,1])urinals(x+(alongX?0:t*.15),y+(alongX?t*.15:0),
          alongX?(t>0?'N':'S'):(t>0?'E':'W'),n,t<0);
      data.island={x,y,axis:alongX?'x':'y',back:[.3,1.5],rows:[n,n]};
      tally('urinalIslands')
    }
    function vanity(x,y,face,n,key='washF',spacing=.85,child=true,dryer=true){
      const side=onWall(x,y,h,face),{p,b,q}=side,w=n*spacing;
      b(0,.074,.094,w,.047,2.161,oak);
      q(0,.104,1.044,w-.033,1.102,bronze);
      q(0,.108,1.072,w-.087,1.041,'#C9CCCF');
      for(let i=0;i<n;i++){
        const kid=child&&i===0,r=kid?.75:1,z=kid?.6:.8,u=(i-(n-1)*.5)*spacing;
        count(key);if(kid)count('washChild');
        data.basins.push({pos:p(u,.38,z),kid,face});
        b(u,.317,.165,spacing-.041,.454,z-.217,oak);
        b(u,.33,z-.063,spacing-.004,.54,.063,stoneTop);
        b(u,.584,z-.056,spacing-.012,.04,.014,bronze);
        bowl(side,u,.387,z+.016,.216*r,.149*r,.052);
        b(u,.181,z,.032,.04,.184*r,chrome);
        b(u,.244,z+.164*r,.033,.148,.027,chrome);
        b(u,.127,2.126,spacing-.064,.054,.041,lamp);
        q(u-spacing/2+.022,.111,1.073,.009,1.03,bronze);
      }
      if(dryer){
        b(w/2-.132,.179,1.131,.225,.173,.285,china);
        q(w/2-.132,.268,1.166,.161,.04,ink);tally('handDryers')
      }
      const [xx,yy]=p(0,.3),[ex,ey]=p(0,.97),hor=face==='N'||face==='S';
      blocks(xx,yy,hor?w:.6,hor?.6:w);
      if(!roofRoom)light(ex,ey,h,hor?w+.5:1.5,hor?1.5:w+.5,'#FFE4B2',.17);
    }
    function accessible(x,y,face,chgX,chgY,chgF) {
      const side=onWall(x,y,h,face),{b,q}=side;count('accessible');
      b(0,.13,.236,.42,.16,.544,china);q(0,.218,.661,.14,.067,chrome);
      bowl(side,0,.49,.459,.213,.302,.385);
      for(const s of [-1,1]) {
        b(.344*s,.426,.713,.041,.643,.037,bronze);b(.344*s,.121,.637,.093,.13,.198,chrome);
      }
      b(-.36,.082,1.041,.156,.035,.159,ivory);q(-.36,.102,1.061,.117,.119,'#D42A2A');
      const t=onWall(chgX,chgY,h,chgF);count('change');
      t.b(0,.112,.75,.896,.123,.572,ivory);
      t.q(0,.176,.787,.825,.5,stoneTop);t.q(0,.182,1.213,.301,.038,bronze);
    }
    function privacy(x,y,f,shift=0,w=2){
      const {p,b}=onWall(x,y,h,f),[a,c]=p(shift,1.2);
      if(w<2){
        // Short rooms turn the last part of the screen back along the side wall.
        const tail=2-w;
        b(shift+Math.sign(shift)*(w/2-.046),1.2-tail/2,0,.092,tail,2.1,screen);
        b(shift+Math.sign(shift)*(w/2-.046),1.2-tail/2,2.074,.096,tail,.026,bronze)
      }
      b(shift,1.2,0,w,.094,2.1,screen);b(shift,1.2,2.074,w+.012,.099,.026,bronze);
      const hor=f==='N'||f==='S';blocks(a,c,hor?w:.094,hor?.094:w);
      data.screens.push({entrance:[x,y],width:1.4,x:a,y:c,length:2,front:w,height:2.1});
      for(const t of [-1,1]){
        const [x0,y0]=p(.7*t,.03),[x1,y1]=p(.967*t,.3);
        box((x0+x1)/2,(y0+y1)/2,h,.381,.054,2.097,finish,Math.atan2(y1-y0,x1-x0))
      }
    }
    function plaque(x,y,f,type){pictogram(x,y,h+1.61,f,type)}
    function hang(x,y,f){
      pictogram(x,y,h+2.715,f,'FMA',.135);
      const {b}=onWall(x,y,h,f);
      for(const sign of [-1,1])b(sign*.324,-.13,2.971,.02,.275,.029,bronze)
    }
    const doorA=(n,k=1,f='S',w=.9)=>[n,w,'WC'+num+'-A'+k,f,'auto'];
    if(num===1||num===3){
      X(46,50.5,60,up?[[53.2,2.4]]:[[53.2,2.4],doorA(59,2)],finish,.14);
      X(57.5,50.5,60);Y(60,46,57.5);
      // The core covers the entire west side.
      hang(53.2,45.76,'S');

      X(48,50.5,55,[[52,1.4]]);Y(55,48,57.5);
      privacy(52,48,'N');plaque(51.02,47.917,'S','F');
      bank(50.5,up?54:54.5,'E',up?4:5,'female',1.5);
      bank(55,up?54:54.5,'W',up?4:5,'female',1.5);
      // Keep full 0.85 m centres along the entrance return.
      vanity(55,up?49.647:49.942,'W',up?3:4);
      if(!up){
        X(48,55,60,[[55.7,1.4]]);Y(56,46,47.7,[doorA(46.98,1,'W')]);
        box(56.2,47.85,h,.5,.083,3,finish,Math.atan2(.3,.4));
        Y(58,46,48);plaque(55.93,46.225,'W','A');plaque(58.27,45.91,'S','A');
        accessible(57.42,48,'S',58,46.88,'W');accessible(58.68,48,'S',60,46.88,'W');
        privacy(55.7,48,'N',-.3);plaque(54.78,47.919,'S','M');
        island(57.5,52.15,3);bank(56.5,57.5,'S',3,'male');bank(58.75,57.5,'S',1,'cleaning');
        vanity(58.873,48,'N',2,'washM');vanity(60,49.808,'W',2,'washM',.85,false,false);
      }else{
        X(49,55,57,[[55.78,1.4]]);Y(57,46,49,[doorA(47.22,1,'W',1)]);
        X(49,57,60);plaque(56.914,46.298,'W','A');plaque(56.762,48.918,'S','M');
        accessible(58.12,49,'S',60,47.45,'W');privacy(55.78,49,'N',-.22);
        island(57.5,51.9,2);bank(56.5,57.5,'S',2,'male');bank(58.47,57.5,'S',1,'cleaning');
        vanity(60,50.593,'W',3,'washM');
      }
    }else if(num===2){
      X(19,54,60);X(31,54,60);Y(60,19,31,[],finish,.14);
      Y(54,19,31,[[23.6,1.4],[25.6,1.4],doorA(30,1,'W')],oak,.14);
      X(24.8,54,60);X(29,54,56);Y(56,29,31);
      plaque(53.918,22.7,'W','F');plaque(53.918,24.6,'W','M');plaque(53.918,30.711,'W','A');
      hang(53.695,24.77,'W');privacy(54,23.6,'E');privacy(54,25.6,'E',.087);
      bank(56.9,19,'N',3);bank(60,22.6,'W',4);
      bank(57.4,31,'S',2,'male');bank(59,31,'S',1,'cleaning');island(57.3,26.9,2,true);
      accessible(55.31,31,'S',56,29.93,'W');
      vanity(54,20.784,'E',3);vanity(54,28.107,'E',2,'washM');vanity(55.415,29,'S',1,'washM',.85,false,false);
    }else if(num===4){
      X(38.5,29,42,[[31,1.4],[37.6,1.4]],finish,.14);
      X(41.94,29,42);for(const x of [29,36.5,41.95])Y(x,38.5,42);
      X(38.5,44,46,[doorA(45)]);X(41.94,44,46);Y(44.05,38.5,42);Y(45.946,38.5,42);
      plaque(30.06,38.417,'S','F');plaque(38.68,38.417,'S','M');plaque(44.28,38.417,'S','A');
      hang(35.54,38.242,'S');privacy(31,38.5,'N',-.3);privacy(37.6,38.5,'N',-.13);
      bank(33.5,42,'S',5);bank(38.5,42,'S',1,'male',1.5);urinals(40.55,41.897,'S',3);
      accessible(45.18,41.94,'S',44.05,40.218,'E');
      vanity(28.962,40.58,'E',2);vanity(36.5,40.932,'E',2,'washM');
    }else if(num==='4F'){
      X(42,22.5,29.5,[doorA(23.5),doorA(25.5,2)]);
      X(52,22.5,29.5,[[24,1.4],[27,1.4]]);Y(29.5,42,52);Y(22.56,42,52);
      Y(24.5,42,44);Y(26.5,42,44);X(44,22.5,26.5);
      accessible(23.28,44,'S',24.5,43,'W');accessible(25.28,44,'S',26.5,43,'W');
      plaque(22.812,41.912,'S','A');plaque(24.788,41.912,'S','A');
      plaque(24.96,52.078,'N','F');plaque(27.968,52.078,'N','M');hang(25.52,52.16,'N');
      // The seventh bay faces the west row so the first six doors remain usable.
      Y(25.66,45,49.68);X(49.68,25.66,26.17);Y(26.17,49.68,52);
      privacy(24,52,'S',.162);privacy(27,52,'S',.15);
      bank(22.56,47,'E',6);bank(27.26,44.5,'W',1);
      X(45,25.66,27.26);Y(27.26,44,45);X(44,26.5,27.26);
      bank(28,42,'N',2,'male');bank(25.66,46,'E',1,'cleaning');
      urinals(29.444,46.2,'W',4);
      vanity(22.525,50.975,'E',3,'washF',.626);vanity(29.5,50.014,'W',3,'washM');
    }else{
      // Recess the multipurpose room to give both short entrances a shared return.
      X(53.2,28,34,[[28.91,1.4],[31.344,1.03],[33.09,1.4]]);X(56.8,28,34);
      for(const x of [28,34])Y(x,53.2,56.8);
      for(const x of [30,32])Y(x,53.2,56.8);
      X(54.8,30,32,[doorA(31)]);
      accessible(30.77,56.8,'S',32,55.787,'W');
      bank(29,56.8,'S',2);bank(33.5,56.8,'S',1,'male');urinals(32.55,56.743,'S',1);
      vanity(28,53.854,'E',1,'washF',.74,false);vanity(34,53.854,'W',1,'washM',.74,false);
      vanity(30.419,53.2,'N',1,'common',.663,true,false);
      privacy(28.91,53.2,'N',.263,1.183);privacy(33.09,53.2,'N',-.263,1.183);
      plaque(29.883,53.13,'S','F');plaque(32.12,53.13,'S','M');plaque(30.287,54.723,'S','A');
      hang(31,53.01,'S');
    }
    layer(zone+'Lid');
    for(const [a,b,c,d] of areas){
      box((a+c)/2,(b+d)/2,h+3,c-a,d-b,.08,'#F3EEE4');
      for(let x=a+1.1;x<c-.32;x+=2.74)for(let y=b+1.47;y<d-.34;y+=2.69){
        cyl(x,y,h+2.976,.103,.024,chrome,8);cyl(x,y,h+2.974,.093,.003,lamp,8);
      }
      F.head(a,b,c,d,h+3);
      if(!roofRoom){
        F.alarm((a+c)/2+.22,(b+d)/2+.23,h+3);
        F.em(a+.49,b+.44,h+3);F.em(c-.49,d-.44,h+3)
      }
    }
    layer(zone)
  }
  const coreStops=[0,7,17,21.5,26,30.5], cinemaStops=[B,0,P.rear,17];
  const descriptions=[
    ...P.lift.map(([a,b,c,d],i)=>({id:'EV-C'+(i+1),bay:[a,c,b,d],through:true,speed:1.75,stops:cinemaStops})),
    {id:'EV-R1',bay:[47.95,49.3,50.35,52.45],speed:1.75,stops:coreStops},
    {id:'EV-R2',bay:[47.95,56,50.35,58.5],speed:1,stops:coreStops}];
  const liftsById=descriptions.map(({id,bay,speed,through=false,stops},i)=>{
    const existing=audit.elevators.find(v=>v.id===id);
    if(existing)return existing;
    const [a,c,b,d]=bay;
    const lift={id,bay,x:(a+b)/2,speed,through,capacity:through?17:15,kg:through?1150:1000,
      car:[1.6,through?2.1:1.4],doorWidth:through?1.1:.9,
      stops:stops.map(h=>(through?h>0:i===2)?[h,d,'N']:[h,c,'S']),landings:[]};
    audit.elevators.push(lift);
    return lift
  });
  // A single car per shaft. Landing leaves and car travel are coupled.
  // The model only accepts calls to landings present in the current cut.
  const cars=C.liftCars12||(C.liftCars12={});
  audit.callLift=(id,stop)=>cars[id]?.call(stop)??false;
  function lift(i,h,name,H=3,shaftOnly=false) {
    const data=liftsById[i],{x,id,bay,through,doorWidth:d}=data;
    const [a,south,e,north]=bay,w=e-a,dep=north-south,
          [_,y,f]=data.stops.find(v=>v[0]===h),{p,b,q}=onWall(x,y,h,f);
    if(data.landings.includes(h))return;
    const onRoof=through&&h===17;
    if(!onRoof){
      b(0,-dep+.064,0,w-.012,.124,H,stone);
      for(const s of [-1,1])b((w/2-.064)*s,-dep/2,0,.12,dep-.204,H,stone)
    }
    for(const s of [-1,1]){
      b((w+d)*s/4,-.067,0,(w-d)/2,.133,H,onRoof?'#D8CBB4':stone);
      b((d+.05)*s/2,-.016,0,.052,.102,2.31,edge);
      q((d+.05)*s/2,.038,.02,.012,2.29,gild);
    }
    b(0,-.065,2.307,d,.128,H-2.307,onRoof?'#D8CBB4':stone);
    b(0,-.034,2.273,d+.125,.154,.076,edge);
    b(0,-.192,.005,d+.088,.393,.018,gild);
    const doors=[];
    for(const sign of [-1,1]){
      const leaf=b(d*.25*sign,-.081,.022,d/2-.006,.039,2.258,bronze);
      const inlay=b(d*.214*sign,-.06,.031,.025,.004,2.232,gild);
      for(const m of [leaf,inlay]){
        m.userData.articulated=true;
        doors.push([m,m.position.x,-(f==='N'?1:-1)*sign*d/2])
      }
    }
    b(.797,.014,1.017,.162,.052,.391,bronze);
    q(.797,.042,1.054,.101,.308,ink);q(.797,.044,1.239,.055,.051,lamp);q(.797,.044,1.105,.055,.051,gild);
    b(0,.014,2.423,.658,.062,.243,ink);
    text(name,...p(0,.051,2.542),.611,.167,f,'#FFC98A',ink);
    b(0,.027,2.808,1.289,.045,.027,warm);
    data.landings.push(h);tally('liftLandingDoors');
    if(shaftOnly)return;
    if(!cars[id]){
      const parts=[],[cw,cd]=data.car,cy=through?(south+north)/2:y+(f==='N'?-1:1)*(cd/2+.29);
      function panel(u,v,k,width,depth,height,m){
        const obj=box(x+u,cy+v,h+k,width,depth,height,m);
        obj.userData.articulated=true;parts.push([obj,obj.position.y-h])
      }
      panel(0,0,-.107,cw+.08,cd+.08,.122,'#6B6E72');
      panel(0,0,.015,cw,cd,.012,stone);
      for(const s of [-1,1]){
        panel(s*.82,0,.006,.04,cd,2.32,'#C9CCCF');
        panel(s*.759,0,.937,.039,cd-.16,.046,bronze);
        if(!through&&((f==='N'&&s<0)||(f==='S'&&s>0)))panel(0,s*(cd/2+.018),0,cw,.036,2.31,stone);
        else for(const t of [-1,1])panel(t*(cw+d)/4,s*(cd/2+.012),0,(cw-d)/2,.026,2.31,bronze);
      }
      panel(.77,0,.984,.026,.16,.51,ink);
      for(let j=0;j<data.stops.length;j++)panel(.756,0,1.027+.074*j,.013,.044,.033,gild);
      const car=cars[id]={h,target:h,hold:0,open:0,bays:{},call(stop){
        if(!this.bays[stop])return false;
        this.target=stop;this.hold=2.8;return true
      }};
      tally(through?'cinemaLifts':'coreLifts');
      C.hooks.push(dt=>{
        if(!dt||!car.hold&&!car.open)return;
        const start=car.h,motion=start!==car.target,old=car.open;
        if(motion||car.hold<=0)car.open=Math.max(0,old-dt*1.6);
        else{car.open=Math.min(1,old+dt*1.6);car.hold=Math.max(0,car.hold-dt)}
        if(old!==car.open)for(const [m,v,dx] of car.bays[start]||[]){
          m.position.x=v+dx*car.open;m.updateMatrix();m.userData.rewrite?.()
        }
        if(!car.open&&motion){
          const dx=car.target-start;car.h+=Math.sign(dx)*Math.min(Math.abs(dx),dt*data.speed);
          for(const [m,k] of parts){m.position.y=car.h+k;m.updateMatrix();m.userData.rewrite?.()}
        }
      })
    }
    cars[id].bays[h]=doors
  }
  function throughLifts(){
    for(let i=0;i<2;i++){
      if(isGate){layer('gate');lift(i,B,'B1',5)}
      if(isCinema){
        layer('main');lift(i,0,'1F');
        layer('high');lift(i,P.rear,'4관');
        const x=liftsById[i].x;
        for(const [a,d] of [[3,P.rear-3],[P.rear+3,17-P.rear-3]]){
          for(const y of [9.872,12.728])box(x,y,a,2.193,.142,d,stone);
          for(const sign of [-1,1])box(x+sign*1.035,11.3,a,.12,2.753,d,stone);
        }
      }
      if(isRoof){layer('roof');lift(i,17,'4F 마당',3.5)}
    }
    if(!isCinema)return;
    layer('main');obstacle(56.2,11.3,4.4,3);
    for(const sign of [-1,1])box(56.2+sign*.797,9.582,2.934,.025,.523,.028,bronze);
    box(56.2,9.328,2.579,2.168,.063,.357,bronze);
    text('상영관 4 · 마당 ↑ EV',56.2,9.293,2.757,2.111,.307,'S','#FFC98A',navy);
    layer('high');
    box(55.2,13.9,10.53,6.4,2.2,.22,'#6E5233');
    tile(52,12.8,58.4,15,10.753,stone);
    for(const x of [52.022,58.378]){
      box(x,13.9,10.752,.04,2.2,1.05,pane);
      box(x,13.9,11.79,.057,2.2,.048,bronze);
    }
    box(53,12.821,10.752,2,.042,1.05,pane);
    box(53,12.821,11.79,2,.057,.048,bronze);
    audit.rearLanding=[52,12.8,58.4,15,P.rear]
  }
  const shaftStone='#D8CBB4',coreFloor='#DCD3C4',slab='#CFC2AA';
  function stair(zone,h,rise,runs,west=false,arrival=false){
    const [a,b,y1,y2]=west?[22.68,25.32,56.86,60.56]:P.stairs;
    const half=(b-a)*.5,dx=west?1.2:half-.075,dy=y2-y1;
    const dz=rise/runs,n=Math.round(dz/.172);
    layer(zone);
    function run(i){
      const k=arrival?runs-1:i,north=k%2===0,dir=north?1:-1,x=a+half*(north?.5:1.5);
      const y=j=>(north?y1:y2)+dir*(j/n)*dy;
      const low=arrival?h-dz:h+k*dz,z=j=>low+dz*j/n;
      if(!arrival){
        audit.stairs.push([x,y(0),low,x,y(n),z(n),n,west?'W':'R12']);tally('stairFlights')
      }
      const min=arrival?Math.floor(n*.31):0;
      for(let j=min;j<n;j++){
        tile(x-dx*.5,Math.min(y(j),y(j+1)),x+dx*.5,Math.max(y(j),y(j+1)),z(j+1),coreFloor);
        quad(slab,[x-dx*.5,y(j),z(j)],[x+dx*.5,y(j),z(j)],[x+dx*.5,y(j),z(j+1)],[x-dx*.5,y(j),z(j+1)]);
        tile(x-dx*.5+.04,Math.min(y(j)+.016*dir,y(j)+.046*dir),x+dx*.5-.04,
          Math.max(y(j)+.016*dir,y(j)+.046*dir),z(j+1)+.003,bronze)
      }
      for(const s of [-1,1]){
        const u=x+s*dx*.5;
        quad(slab,[u,y(min),z(min)-.105],[u,y(n),z(n)-.105],[u,y(n),z(n)+.08],[u,y(min),z(min)+.08]);
        bar(u,y(min),z(min)+.92,u,y(n),z(n)+.92,.027,bronze,6);
        for(const j of [min,Math.round((min+n)*.5),n])box(u,y(j),z(j),.034,.034,.92,bronze);
      }
      if(north||k<runs-1){
        const length=west?1.21:1.39;
        box((a+b)/2,y(n)+dir*length/2,z(n)-.158,b-a,length,.158,slab)
      }
    }
    if(arrival)run(0);
    else for(let i=0;i<runs;i++){
      if(i===2)layer(zone+'Lid');
      run(i)
    }
    layer(zone)
  }
  function core(zone,h,level,exterior=false){
    const upper=h===7,terrace=h>=17,rise=terrace?4.5:upper?10:7,
          levelName=terrace?level+'F':upper?'3·4관':'1F',m=terrace?shaftStone:'#CFC6B8';
    layer(zone);
    const doorW=terrace?[[45,1.8,'R12-W'+level,'W'],[57.2,1.8,'R12-EV'+level,'W']]
      :[[54,1.8,upper?'C7-W':'D21','W']];
    const doorE=terrace?(level===4?[[44,1.8,'R12-yard','E']]:[]):[[43,1.8,upper?'C7-E':'D17','E']];
    if(h)boundary('x',40,46,50.5,h,3,m,upper?[[48,1.8,'C7-S','S']]:[]);
    boundary('y',46.05,40,58.5,h,3,m,doorW,.10);
    boundary('y',50.45,40,58.5,h,3,m,doorE,.1);
    boundary('x',58.45,46,50.5,h,3,m,[],.1);
    function deck(x,y,w,d){box(x+w/2,y+d/2,h-.18,w,d,.18,coreFloor)}
    if(!terrace||level!==4){
      const [a,b,y1,y2]=P.stairs;
      if(!h)deck(a,y1,b-a,y2-y1);
      deck(46,40,4.5,y1-40);deck(46,y1,a-46,y2-y1);deck(b,y1,50.5-b,y2-y1);
      deck(46,y2,4.5,49.3-y2);deck(46,49.3,1.95,3.15);
      deck(46,52.45,4.5,3.55);deck(46,56,1.95,2.5);deck(50.35,49.3,.15,3.15);deck(50.35,56,.15,2.5);
    }
    if(!exterior){
      boundary('x',49.21,46,50.5,h,3,m,[[46.985,1.8,'R12-'+levelName,'S']],.1);
      if(!h){
        obstacle(48.915,45.8,2.87,3.7);obstacle(49.15,50.875,2.4,3.15);obstacle(49.15,57.25,2.4,2.5)
      }
      lift(2,h,levelName);lift(3,h,levelName);
      F.grille(50.385,54.39,h+2.42,'W');
      if(!terrace)light(48.86,54.22,h,3.85,3.4,'#FFE4B2',.156);
      for(const [x,y,f] of [[46.176,53.97,'E'],[50.32,43,'W']]){
        if(!terrace)F.exit(x,y,h+2.46,f)
      }
      for(const [x,y] of [[46.81,48.2],[49.742,54.11]])F.em(x,y,h+3);
      if(terrace||upper)stair(zone,h,upper?7:level===4?10:4.5,upper?4:level===4?6:2,false,true);
      if(level!==7)stair(zone,h,rise,terrace?2:upper?6:4);
      if(level===7){
        const [a,b,y1,y2]=P.stairs;
        box(a+(b-a)*.25,(y1+y2)/2,h-.18,(b-a)/2,y2-y1,.18,coreFloor);
      }
    }
    layer(zone+'Lid');
    for(const x of [46.05,50.45])box(x,49.25,h+3,.1,18.5,rise-3,m);
    for(const y of [40.05,58.45])box(48.25,y,h+3,4.3,.1,rise-3,m);
    if(!exterior){
      for(const [s,n] of [[49.3,52.45],[56,58.5]]){
        for(const x of [48.01,50.29])box(x,(s+n)/2,h+3,.12,n-s,rise-3,stone);
        for(const y of [s+.06,n-.06])box(49.15,y,h+3,2.16,.12,rise-3,stone)
      }
      box(48.25,54.225,h+3,4.5,3.55,.08,coreFloor);
      for(const x of [46.9,49.28])cyl(x,54.23,h+2.968,.103,.031,lamp,8);
      F.head(46,52.45,50.5,56,h+3);F.alarm(47.79,54.01,h+3)
    }
    if(level===7)box(48.25,49.25,34.81,4.5,18.5,.19,'#7E8A5A');
    layer(zone)
  }
  function westCore(h,level,exterior){
    layer('roof');
    const gap=[[24,1.2,'West-'+level,'S']];
    boundary('x',55.56,22.5,25.5,h,3,shaftStone,gap,.12);
    for(const x of [22.56,25.44])wall(x,55.5,x,61.9,h,3,shaftStone,.12);
    wall(22.5,61.57,25.5,61.95,h,3,shaftStone,.11);
    box(24,56.18,h-.18,3,1.36,.18,coreFloor);
    if(!exterior){
      if(level===4)box(24,59.24,h-.19,2.96,4.76,.19,coreFloor);
      if(level>4)stair('roof',h,4.5,2,true,true);
      if(level<7)stair('roof',h,4.5,2,true);
      if(level===7)box(23.29,58.71,h-.2,1.404,3.7,.2,coreFloor);
      F.em(24.28,56.41,h+3.56)
    }
    layer('roofLid');
    for(const x of [22.56,25.44])box(x,58.7,h+3,.12,6.4,1.5,shaftStone);
    box(24,55.56,h+3,3,.12,1.5,shaftStone);wall(22.5,61.57,25.5,61.95,h+3,1.5,shaftStone,.11);
    if(level===7)box(24,58.71,34.82,3,6.42,.18,'#7E8A5A');
    layer('roof')
  }
  // The sign of the incline and the sign of travel are independent. Every
  // mezzanine continues on the opposite lane at the same end of the opening.
  function escalatorPair(zone,floor,cutFloor){
    layer(zone);
    const t=floor>=4,h=t?17+(floor-4)*4.5:B,rise=t?4.5:-B,
      from=t?28:25,to=t?40.8:38.5,start=t?30.5:27.5,end=t?38.3:start+rise*Math.sqrt(3),
      n=t?23:25,step=(end-start)/n,a=start-3*step,b=end+3*step,
      lanes=t?[59.45,61.15]:[8.25,9.55],span=t?1.7:1.3;
    const records=lanes.map((y,k)=>{
      const highEast=t&&k===1,up=t?k===(floor===5?0:1):k===1,sign=highEast?1:-1,
        direction=up?sign:-sign,heading=up?'up':'down',
        top=highEast?[end,to]:[from,start],bottom=highEast?[from,start]:[end,to],
        id=(t?'ESC-T'+floor:'ESC-B1')+(k?'-N':'-S');
      const zAt=x=>h+rise*Math.min(1,Math.max(0,(highEast?x-start:end-x)/(end-start)));
      const row={id,y,heading,top,bottom,levels:[h,h+rise],rise,direction,angle:30,
        treadWidth:1,span,flatTreads:3,from:[direction>0?from:to,y,up?h:h+rise],
        to:[direction>0?to:from,y,up?h+rise:h],speed:.2,hold:0,travel:0};
      if(!audit.escalators.some(v=>v.id===id)){audit.escalators.push(row);tally('escalators')}
      return {row,zAt}
    });
    const mid=t&&floor>4&&floor===cutFloor;
    const geo=new T.BufferGeometry(),white=C.mtl('#FFFFFF').clone();white.vertexColors=true;
    const stripCount=n+7,per=18,count=2*stripCount*per,
          pos=new T.BufferAttribute(new Float32Array(3*count),3),
          nor=new T.BufferAttribute(new Float32Array(3*count),3),
          col=new T.BufferAttribute(new Float32Array(3*count),3);
    const colours=['#5E5E60','#3E3E40','#B89B6A'].map(v=>new T.Color(v).convertSRGBToLinear());
    for(let i=0;i<count;i++){
      const k=Math.floor((i%per)/6),m=colours[k],s=t&&i>=per*stripCount?-1:1;
      nor.setXYZ(i,k===1?s:0,k===1?0:1,0);
      col.setXYZ(i,m.r,m.g,m.b)
    }
    geo.setAttribute('position',pos);geo.setAttribute('normal',nor);geo.setAttribute('color',col);
    let index=0;
    function strip(x,z,X,Z,y){
      const N=-y-.5,S=-y+.5;
      pos.setXYZ(index++,x,z,S);pos.setXYZ(index++,X,Z,S);pos.setXYZ(index++,X,Z,N);
      pos.setXYZ(index++,x,z,S);pos.setXYZ(index++,X,Z,N);pos.setXYZ(index++,x,z,N)
    }
    function move(dt){
      index=0;
      for(const {row:r,zAt} of records){
        const [xx,yy,zz]=r.from;
        if(C.nav?.actors?.some(o=>Math.abs(o.x-xx)<1.8&&Math.abs(o.y-yy)<span*.62&&Math.abs((o.h||0)-zz)<1)
           ||C.escSensor12?.(r.id))r.hold=32;
        r.hold=Math.max(0,r.hold-dt);
        const speed=r.hold>0?.5:.2;
        r.speed+=Math.max(-dt*.6,Math.min(dt*.6,speed-r.speed));
        r.travel=(r.travel+r.speed*Math.cos(Math.PI/6)*dt)%step;
        const phase=(r.direction*r.travel/step+1)%1;
        for(let i=-1;i<n+6;i++){
          const x=a+(i+phase)*step;
          let l=Math.max(a,x),e=Math.min(b,x+step);
          if(mid&&!(dt&&C.groups?.roofLid?.visible)){
            if(r.y>60)l=Math.min(l,start+2.95),e=Math.min(e,start+2.95);
            else l=Math.max(l,end-2.95),e=Math.max(e,end-2.95);
            if(e<=l){for(let j=0;j<per;j++)pos.setXYZ(index++,l,zAt(l),-r.y);continue}
          }
          const z=Math.max(t?h+.018:G+.021,zAt(x)+.018),v=Math.max(t?h+.018:G+.021,zAt(x+step)+.018);
          strip(l,z,e,z,r.y);strip(e,z,e,v,r.y);strip(Math.max(l,e-.023),z+.004,e,z+.004,r.y)
        }
      }
      pos.needsUpdate=true
    }
    move(0);geo.computeBoundingSphere();geo.boundingSphere.radius+=.5;pos.setUsage(T.DynamicDrawUsage);
    const band=new T.Mesh(geo,white);band.name=t?'ESC-T '+floor+'F':'Coupled escalators · '+zone;
    // At an intermediate floor show both landing pairs at once. The upper
    // flight is behind the section, while the incoming one remains below.
    let gateTime=0;
    C.add(band,true);C.hooks.push((dt,clock)=>{
      for(let m=band;m;m=m.parent)if(!m.visible)return;
      // The B1 overlay passes absolute time only, including on paused frames.
      if(zone==='gate'&&Number.isFinite(clock)){
        if(!dt)dt=Math.max(0,Math.min(.25,clock-gateTime));
        gateTime=clock
      }
      if(dt>0||mid)move(dt||0)
    });
    for(const {row:r,zAt} of records){
      const y=r.y,outer=t?.716:.572;
      function ramp(x1,x2,y,offset,d,H,c){
        const u=zAt(x1)+offset,v=zAt(x2)+offset,s=y-d/2,q=y+d/2;
        quad(c,[x1,s,u],[x2,s,v],[x2,s,v+H],[x1,s,u+H]);
        quad(c,[x1,q,u+H],[x2,q,v+H],[x2,q,v],[x1,q,u]);
        quad(c,[x1,s,u+H],[x2,s,v+H],[x2,q,v+H],[x1,q,u+H]);
        quad(c,[x1,q,u],[x2,q,v],[x2,s,v],[x1,s,u])
      }
      const split=r.direction*(r.heading==='up'?1:-1)>0?start+2.95:end-2.95;
      const list=mid?[from+.35,start,split,end,to-.35]:[from+.35,start,end,to-.35];
      for(let i=1;i<list.length;i++){
        const x1=list[i-1],x2=list[i];
        if(mid)layer(zAt((x1+x2)/2)>h+1.8?'roofLid':'roof');
        ramp(x1,x2,y,-.53,outer*2,.312,edge);
        for(const s of [-1,1]){
          const yy=y+s*outer,d=t?.403:.143;
          ramp(x1,x2,yy,-.538,d,.721,bronze);
          ramp(x1,x2,yy,.18,.053,.787,t?'#F4F1EA':pane);
          ramp(x1,x2,yy,.939,.071,.042,warm);
          ramp(x1,x2,yy,.982,.092,.084,bronze)
        }
      }
      for(const s of [-1,1]){
        const west=s<0,x=west?from+.35:to-.35,z=zAt(x),enter=s*r.direction<0,
              ySign=y+(west?-1:1)*outer;
        if(mid)layer(z>h+1.8?'roofLid':'roof');
        for(const v of [-1,1]){
          const yy=y+v*outer;
          for(let j=0;j<6;j++){
            const point=(j,d)=>[x+s*d*Math.sin(j*Math.PI/6),yy,z+.728+d*Math.cos(j*Math.PI/6)];
            quad(bronze,point(j,.255),point(j+1,.255),point(j+1,.337),point(j,.337));
          }
          box(x,yy,z,.126,.087,.976,bronze);
          box(x+s*.176,yy,z+.145,.026,.044,.368,t?'#F4F1EA':gild)
        }
        const u=west?from:b,v=west?a:to,finish=Math.max(t?h+.018:G+.021,z+.018);
        box((u+v)/2,y,finish-.106,v-u,1.033,.106,'#5E5E60');
        for(let j=0;j<12;j++)tile(u,y-.45+j*.079,v,y-.439+j*.079,finish+.002,'#3E3E40');
        const comb=west?v-.058:u+.006;
        tile(comb,y-.5,comb+.052,y+.5,finish+.003,gild);
        box(x+s*.192,ySign,z+.488,.138,.188,.193,ink);
        C.label('ESC12-'+enter,x+s*.264,ySign,z+.583,.173,.173,west?'W':'E',(g,w,d)=>{
          g.fillStyle=ink;g.fillRect(0,0,w,d);g.scale(w/100,d/100);
          g.strokeStyle=enter?'#2FBF5A':'#D93A3A';g.lineWidth=12;g.beginPath();
          if(enter){g.moveTo(50,86);g.lineTo(50,15);g.moveTo(20,45);g.lineTo(50,15);g.lineTo(80,45)}
          else{g.moveTo(18,18);g.lineTo(82,82);g.moveTo(82,18);g.lineTo(18,82)}
          g.stroke()
        });
        if(enter){tile(u+.08,y-.45,u+.116,y+.45,finish+.004,C.glow('#2FBF5A',.8))}
        tally('escSignals')
      }
      layer(zone)
    }
    if(zone==='main'){
      obstacle(30.523,8.9,11.05,2.73);
      for(const y of [7.535,10.265]){
        box(31.75,y,.016,8.51,.045,1.032,pane);box(31.75,y,1.049,8.55,.068,.051,bronze);
        box(31.75,y,.017,8.52,.059,.079,edge);
        for(let j=0;j<=6;j++)box(27.5+8.5*j/6,y,.042,.024,.051,1.03,bronze)
      }
      box(36.025,8.9,.016,.046,2.733,1.036,pane);box(36.025,8.9,1.049,.067,2.768,.051,bronze);
      for(const y of [8.31,9.49])box(25.705,y,2.881,.019,.019,.319,bronze);
      box(25.705,10.391,3.179,.032,3.218,.041,bronze);
      box(25.705,8.9,2.572,.086,1.752,.321,bronze);
      text('B1 푸드홀 ↓',25.654,8.9,2.734,1.689,.282,'W','#FFC98A',navy)
    }else if(zone==='gate'){
      C.ao(32.73,8.9,G,12.22,4.5,.65);
      for(const y of [8.31,9.49])box(38.181,y,G+2.894,.019,.019,1.58,bronze);
      box(38.181,8.9,G+2.572,.086,1.752,.333,bronze);
      text('영화관 ↑',38.23,8.9,G+2.734,1.69,.29,'E','#FFC98A',navy)
    }
  }
  function fireRing(x1,y1,x2,y2,z,opaque=false){
    for(const y of [y1,y2])F.baffle(x1,y,x2,y,z,true,.5,opaque);
    for(const x of [x1,x2])F.baffle(x,y1,x,y2,z,true,opaque||x===x1?0:.5,opaque)
  }
  function terraceSystem(level,exterior){
    const h=17+(level-4)*4.5;
    // Lower enclosed cores remain visible in the facade of a high floor cut.
    if(level>4&&!exterior&&C.mode!=='all'){
      layer('roof');
      const H=h-17;
      for(const [a,b,c,d] of [[46,40,50.5,58.5],[22.5,55.5,25.5,61.89]]){
        for(const x of [a+.06,c-.06])box(x,(b+d)/2,17,.12,d-b,H,shaftStone);
        for(const y of [b+.06,d-.06])box((a+c)/2,y,17,c-a-.24,.12,H,shaftStone);
        box((a+c)/2,(b+d)/2,h-3.33,c-a-.24,d-b-.24,.091,'#4E4A47');
        for(let r=0;r<level-4;r++){
          const z=21.39+r*4.5;
          for(const x of [a,c])box(x,(b+d)/2,z,.018,d-b,.107,slab);
          for(const y of [b,d])box((a+c)/2,y,z,c-a,.018,.107,slab)
        }
      }
      box(50.511,44,17,.049,1.8,2.3,'#6B6E72');
      for(const y of [43.1,44,44.9])box(50.548,y,17,.034,.043,2.31,bronze);
      F.exit(50.572,44,19.46,'E')
    }
    core('roof',h,level,exterior);westCore(h,level,exterior);
    if(level===7){
      // The highest garden stops north of the west R12 stair door.
      box(45.032,46.04,h-.21,1.936,3.92,.21,coreFloor);
      for(const x of [44.08])box(x,46.04,h,.052,3.915,1.11,bronze);
      box(45.032,44.103,h,1.92,.052,1.11,bronze)
    }
    if(exterior)return;
    if(level===4)wcRoom('4F','roof',h,22.5,42,29.5,52);
    if(level===6)wcRoom('6F','roof',h,28,53.2,34,56.8);
    if(level>4)escalatorPair('roof',level-1,level);
    if(level<7)escalatorPair('roof',level,level);
    layer('roof');
    // Numeric plates fixed to the west stair shaft.
    text(level+'F',25.526,60.345,h+1.77,.925,.6,'E',ivory,navy);
    for(const y of [58.617,61.951]){
      box(34.4,y,h,7.82,.047,1.026,'#F4F1EA');box(34.4,y,h+1.02,7.833,.074,.065,bronze)
    }
    if(level===7)for(const [x,y] of [[30.488,61.15],[38.305,59.45]]){
      box(x,y,h,.042,1.66,1.04,'#F4F1EA');box(x,y,h+1.04,.072,1.7,.066,bronze)
    }
    const low=40+4*(level-4);
    F.ext(25.126,55.491,h,'S');F.ext(45.992,55.546,h,'W');F.ext(45.92,Math.max(46.45,low+1),h,'W');
    if(level===4)F.ext(39.87,55.924,h,'N',true);
    // A thin pier between the two lanes keeps the landing plate clear.
    box(40.761,60.3,h,.16,.75,1.913,shaftStone);
    F.cab(40.8,60.3,h,'E');
    layer('roofLid');
    fireRing(28,58.47,40.8,61.928,h+3.6,true);
    const plan=level===4?[[22.5,low,46,42],[29.5,42,46,52],[22.5,52,46,58.6]]
      :level===6?[[22.5,low,46,53.2],[22.5,53.2,28,58.6],[34,53.2,46,58.6],[28,56.8,34,58.6]]:[[22.5,low,46,58.6]];
    for(const p of plan)F.head(...p,h+3.6);
    F.head(25.5,58.6,30.5,62,h+3.6);F.head(38.3,58.6,46,62,h+3.6);
    for(const [x,y] of [[26,low+2.26],[35,low+3.62],[43,57.145]])F.alarm(x,y,h+3.6);
    if(level===4)F.alarm(36.47,54.29,h+3.6,true);
    for(const x of [24.4,31.27,37.63,43.99])for(const y of [low+1.11,57.77])F.em(x,y,h+3.6);
    layer('roof')
  }
  function gate(){
    layer('gate');
    // Independent finish over the B1 food-floor mesh. The corners follow the
    // surveyed edge of hall S and the diagonal ESC-S, neither of which is moved.
    const southEdge=x=>Math.max(3.5,4.06-Math.max(0,x-24.2)*.67,Math.min(5.16,3.5+(x-55.55)*.549));
    const swatches=['#D9C7A7','#D7C5A8','#DBCAAD','#DECCAF','#D7C6AB','#DCC9AA'];
    for(let j=0;j<18;j++){
      const y1=3.5+j*.6,y2=Math.min(14,y1+.6);
      for(let i=0;i<32;i++){
        const x=23+i*1.2-(j%2)*.6,x1=Math.max(x,23),x2=Math.min(60,x+1.2);
        if(x2<=x1)continue;
        const a=Math.min(y2,Math.max(y1,southEdge(x1))),b=Math.min(y2,Math.max(y1,southEdge(x2)));
        if(a===y2&&b===y2)continue;
        const c=swatches[(i*i+13*j+7*i*j+21*i)%6];
        quad(c,[x1,a,G],[x2,b,G],[x2,y2,G],[x1,y2,G]);
        const yf=y2-.009;
        if(yf>Math.max(a,b))tile(x1,yf,x2,y2,G+.001,'#BFAE90');
        if(b<yf)tile(x2-.011,b,x2,y2,G+.001,'#BFAE90');
      }
    }
    // Inlaid bronze edges, recessed wall washers and a navy, ribbed sign wall.
    tile(38,4.219,54,4.248,G+.004,gild);
    tile(38,4.120,54,4.13,G+.004,edge);
    wall(38,3.584,54,3.584,G,3.50,navy,.162);
    for(const z of [0,3.35])box(46,3.686,G+z,16,.055,.15,bronze);
    for(const z of [.163,3.323])box(46,3.688,G+z,15.73,.043,.021,warm);
    for(const x of [38.078,53.922])box(x,3.688,G+.151,.15,.055,3.199,bronze);
    const side=onWall(46,3.584,G,'N');
    for(let i=0;i<98;i++){
      const x=-7.762+i*.16;
      side.q(x,.084,.18,.015,3.134,'#101C31');
      side.q(x+.016,.085,.18,.013,3.134,'#30415E');
    }
    for(const x of [40.44,43.854,48.146,51.56]){
      box(x,3.73,G+.36,.102,.107,2.601,edge);
      box(x,3.791,G+.467,.042,.028,2.37,lamp);
      light(x,4.201,G,2.3,2.8,'#FFCD7B',.58);
    }
    for(const [x,n] of [[39.31,'01'],[52.69,'02']]) {
      box(x,3.728,G+.874,1.215,.116,2.046,bronze);
      box(x,3.789,G+.925,1.145,.038,1.943,'#0D141E');
      C.media('S-B1-'+Number(n),x,3.812,G+1.898,1.05,1.05*16/9,'N');
      tally('gateTimetables');
    }
    box(46,3.730,G+1.787,2.854,.09,1.218,navy);
    art('로고_01_dark.png',46,3.784,G+2.40,2.4,.96,'N');
    tally('gateLogo');
    // A three-layer upholstered seat with bevels all the way around each cushion.
    function cushion(x,y,z,w,d,H,c,bend=0) {
      const r=.056;
      function ring(Z,t) {
        const a=w/2-t,b=d/2-t,R=r-t*.5;
        return [[-a+R,-b],[a-R,-b],[a,-b+R],[a,b-R],[a-R,b],[-a+R,b],[-a,b-R],[-a,-b+R]]
          .map(([u,v])=>[x+u,y+v-bend*Z,z+Z]);
      }
      const low=ring(0,.025),broad=ring(.036,0),rim=ring(H-.033,0),seat=ring(H,.034);
      for(let i=0;i<8;i++){
        const j=(i+1)%8;
        quad(c,low[i],low[j],broad[j],broad[i]);
        quad(c,broad[i],broad[j],rim[j],rim[i]);
        quad(c,rim[i],rim[j],seat[j],seat[i]);
      }
      for(let i=2;i<8;i++)tri(c,seat[0],seat[i-1],seat[i]);
    }
    for(let i=0;i<4;i++){
      const x=41.5+3*i,y=5.24;
      const vel=i===0||i===3?'#2F4A3A':'#5B1F2B',mid=i===0||i===3?'#3B594B':'#723441';
      C.ao(x,y,G,3.6,1.89,.68);
      box(x,y,G+.065,2.201,.676,.146,edge);
      box(x,y,G+.199,2.458,.852,.163,vel);
      box(x,y+.43,G+.19,2.43,.016,.022,bronze);
      for(const sign of [-1,1]){
        cushion(x+sign*1.128,y,G+.207,.222,.946,.52,vel);
        cushion(x+sign*.509,y+.139,G+.351,1.007,.665,.152,mid);
        cushion(x+sign*.509,y-.269,G+.375,1.008,.243,.622,vel,.17);
      }
      tally('gateSofas');
    }
    // Provisional B1 staff room and supply room behind the queue.
    boundary('x',11,40.5,49.5,G,2.965,oak,[[43,.9,'B1-Staff','S','staff'],[47.8,.9,'B1-Stock','S','staff']],.12,true);
    boundary('x',13.934,40.5,49.5,G,2.965,ivory);
    for(const x of [40.562,46,49.438])boundary('y',x,11,14,G,2.965,ivory);
    for(const [x,u] of [[43,1],[47.8,-1]]){
      box(x+.65*u,10.917,G+1.294,.082,.064,.191,ink);
      box(x+.65*u,10.88,G+1.438,.044,.012,.021,'#5FA487');
      box(x,10.923,G+2.654,1.331,.102,.031,lamp);
      light(x,10.5,G,3,2.2,'#FFDA98',.29);
      tally('gateStaffDoors');
    }
    tile(40.624,11.081,45.924,13.851,G+.005,'#918170');
    tile(46.081,11.078,49.366,13.851,G+.005,'#A89D8D');
    for(let i=0;i<8;i++) {
      const x=40.982+i*.657;
      box(x,13.587,G+.02,.639,.509,1.904,i%2?'#968875':'#A69984');
      box(x+.21,13.324,G+.86,.024,.035,.223,edge);
    }
    for(let i=0;i<5;i++)box(48.97,12.475,G+.155+i*.395,.641,2.589,.046,bronze);
    for(const x of [48.677,49.241])for(const y of [11.234,13.721])box(x,y,G,.037,.037,1.999,steel);
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
      box(48.968,11.621+j*.82,G+.208+i*.395,.561,.638,.276,i%2?'#BD9E70':'#CCB896');
      box(48.677,11.621+j*.82,G+.373+i*.395,.016,.17,.068,ivory);
    }
    // Glass fire-separation shutters. Day position is fully inside the head track.
    const shutters=[];
    for(const [a,b] of [[23,40.5],[49.5,54]]){
      const w=b-a,x=(a+b)/2;
      box(x,13.968,G+3.144,w,.146,.173,edge);
      box(x,13.893,G+3.189,w-.101,.016,.032,warm);
      for(const t of [-1,1])box(x+t*(w/2-.038),13.966,G,.072,.133,3.155,bronze);
      const glass=box(x,13.963,G+.07,w-.124,.042,3.078,pane);
      const skirt=box(x,13.963,G+.01,w-.124,.068,.062,bronze);
      for(const part of [glass,skirt]){C.dynamic(part);part.visible=false;shutters.push(part)}
      audit.shutters.push([a,b,14]);tally('gateShutters');
    }
    C.serviceNight=on=>{for(const panel of shutters)panel.visible=!!on};
    // Flush inlaid queue lane along the western 3.5 m, with 3.5 m kept clear.
    for(const x of [23.28,24.748,26.208])tile(x,11.21,x+.025,13.684,G+.003,bronze);
    for(const x of [23.28,26.208])for(const y of [11.21,13.684]){
      cyl(x,y,G,.133,.043,bronze,12);
      cyl(x,y,G+.043,.028,.845,gild,8);
      cyl(x,y,G+.884,.047,.07,bronze,8);
    }
    for(let i=0;i<3;i++)light(54.6-i*9.27,8.71,G,10.43,8.06,'#FFE6AD',.058+i*.044);
    layer('gateLid');
    // Retain a true x27.5..36, y7.6..10.2 void over the escalator.
    for(const [x1,x2,y1,y2] of [[23,27.5,3.5,14],[36,60,3.5,14],[27.5,36,3.5,7.6],[27.5,36,10.2,14]])
      box((x1+x2)*.5,(y1+y2)*.5,B+4.5,x2-x1,y2-y1,.038,'#E6DED2');
    for(let i=0;i<12;i++)for(const y of [5.345,11.769]){
      const x=24.55+i*3.031;
      cyl(x,y,B+4.472,.109,.03,steel,10);
      cyl(x,y,B+4.467,.097,.006,C.glow('#FFE2B1',i<5?1.4:i<8?1.2:1),10);
    }
  }
  function fireSystems(){
    if(isGate){
      layer('gate');
      for(const [x,y,f] of [[30,3.5,'N'],[49.5,12.5,'E'],[57,4.53,'N']])F.ext(x,y,G,f);
      F.cab(36,3.5,G,'N');F.guide(38.05,3.728,G+.86,'N',-1);F.guide(53.46,3.728,G+.86,'N');
      layer('gateLid');
      const z=B+4.5;
      fireRing(26.5,6.6,37,11.2,z);
      for(const [a,b] of [[23,40.5],[49.5,54]])F.baffle(a,13.74,b,13.74,z,true,0);
      for(const p of [[23,3.5,27.5,14],[27.5,3.5,36,7.6],[27.5,10.2,36,14],[36,3.5,60,14]])F.head(...p,z);
      for(const x of [25.8,42.9,53.32])F.alarm(x,8.26,z);
      for(const x of [25.7,33.47,42.21,51.64])for(const y of [5.9,11.754])F.em(x,y,z)
    }
    if(!isCinema)return;
    // Public front of house, staff passages and equipment room. Auditorium
    // devices and rooftop garden devices are placed in their own builders.
    layer('entry');
    F.ext(35.4,-10,0,'E');F.ext(36,-7.8,0,'E');
    for(const x of [36.6,43.4])F.exit(x,-11.78,2.878,'N');
    box(40,3.902,3.782,.448,.084,.175,bronze);
    for(const x of [39.849,40.151])box(x,3.902,3.952,.012,.012,1.047,bronze);
    F.exit(40,3.854,3.866,'S');
    layer('entryLid');
    F.head(35.2,-12,44.8,-8,3.4);F.alarm(40.14,-10.28,3.4);F.head(35,-8,45,4,5);
    for(const x of [36.32,43.68])for(const y of [-6.69,1.38])F.em(x,y,5);
    layer('main');
    for(const p of [[24.5,12,'S'],[45.8,10.6,'S'],[53.6,9.6,'S'],
        [50,17.35,'E'],[53.955,21.64,'W'],[59.94,37.62,'W'],[59.931,44.63,'W'],
        [54.051,28.41,'W'],[34.15,38.46,'S'],[47.23,13.08,'N'],[46.11,27.16,'E'],
        [23.26,38.54,'N']])F.ext(p[0],p[1],0,p[2]);
    F.ext(57.95,17.6,0,'W',true);
    // The twin flush doors on R5 serve the street and the entrance passage.
    for(const [x,y,f] of [[24.2,12,'S'],[54,10.4,'W'],[50,24,'W'],[50,24,'E'],[60,36,'W'],
         [30,13,'S'],[28,38.5,'S']])F.cab(x,y,0,f);
    box(52,12.896,2.381,.465,.066,.162,bronze);
    for(const x of [51.84,52.16])box(x,12.896,2.544,.014,.014,.954,bronze);
    F.exit(52,12.854,2.46,'S');F.exit(59.783,42,2.926,'W');
    F.guide(50.107,25.43,.879,'E');F.guide(59.91,39.24,.84,'W',-1);
    F.guide(46.129,22.97,.882,'E');F.guide(34.62,38.419,.89,'S');
    for(const x of [28.21,43.24])F.high(x,12.004,8,'S','monitor');
    F.high(24.21,10.9,10,'E','beamTx');F.high(53.983,10.9,10,'W','beamRx');
    for(const x of [24.78,29.23,33.68,38.13,42.58,47.03])F.grille(x,12.94,14.5,'S');
    F.grille(35.083,2.514,3.946,'E');F.grille(44.917,2.514,3.946,'W');
    layer('mainLid');
    F.baffle(59.897,40.46,59.897,43.54,3.5,true,0);
    fireRing(26.5,6.6,37,11.2,16.4);
    for(const x of [25.21,33.76,42.31,50.85])for(const y of [7,11.43])F.em(x,y,16.4);
    for(const [x,y,u,v,z] of [[22.5,12,46,13,3.5],[46,10,50,13,3.5],[46,13,50,36.4,3.5],
        [22.5,36.4,50,38.5,3.5],[22.5,38.5,29,42,2.8],[42,38.5,44,42,3.5]]){
      F.head(x,y,u,v,z);F.alarm((x+u)/2+.23,(v+y)/2,z,x===22.5&&v===42);
      for(const t of [.23,.77])F.em(x+t*(u-x),y+t*(v-y),z)
    }
    F.baffle(46,28.6,50,28.6,3.5);F.baffle(36.98,36.4,36.98,38.5,3.5);
    F.baffle(50,23.68,54,23.68,3.5);F.baffle(50.5,39.824,60,39.824,3.5);
    for(const b of [[50,13,60,19],[50,19,54,31],[50,31,60,40],[50.5,40,60,46]])F.head(...b,3.5);
    for(const [x,y] of [[52.34,14.337],[52.61,21.78],[52.32,28.31],[54.72,32.14],[57.43,39.74],[55.7,44.7]])F.alarm(x,y,3.5);
    for(const [x,y] of [[57.14,16.62],[58.04,33.3]])F.alarm(x,y,3.5,true);
    for(const x of [51.15,53.38])for(const y of [15.8,22.75,29.7,36.65,43.6])F.em(x,y,3.5);
    layer('low');
    F.ext(51.072,45.94,0,'S');F.ext(40.107,52.938,0,'E');
    // Keep the R11 staff stair landing clear of the cabinet.
    F.cab(46,45.94,0,'W');
    layer('lowLid');
    F.head(40,42,46,58,3.5);F.alarm(42.18,45.74,3.5);
    F.em(43.13,44.04,3.5);F.em(43.13,55.1,3.5);F.baffle(40,46,46,46,3.5);
    layer('high');
    F.ext(51.16,45.94,7,'S');F.ext(59.826,40.42,7,'W');
    F.cab(55,46,7,'S');F.cab(46,46.48,7,'W');
    layer('highLid');
    for(const [x,y,u,v,z] of [[40,42,46,58,9.6],[46,31,50,40,10],[50.5,37.5,60,46,12.3]]){
      F.head(x,y,u,v,z);F.alarm(x+.37*(u-x),y+.37*(v-y),z);
      for(const t of [.19,.81])F.em(x+t*(u-x),y+t*(v-y),z)
    }
    layer('main')
  }
  if(terrace){
    for(const n of terrace.exterior?[4,5,6,7]:[Number(terrace.floor)||4])terraceSystem(n,!!terrace.exterior)
  }else{
    if(isCinema){
      wcRoom(1,'low',P.main,50.5,46,60,57.5);wcRoom(2,'low',P.main,54,19,60,31);
      wcRoom(3,'high',P.upper,50.5,46,60,57.5);wcRoom(4,'main',P.main,29,38.5,46,42);
      core('low',0,1);core('high',7,2);
    }
    throughLifts();
    if(isCinema)escalatorPair('main',0);
    if(isGate){escalatorPair('gate',0);gate()}
    fireSystems()
  }
  flush();
  return audit
}
function buildService(C){return service12(C,null)}
function terraceService12(C,opts={}){return service12(C,opts)}
