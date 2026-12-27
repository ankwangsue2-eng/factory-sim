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
  // a24 (광수 19): wall units keep the full door width + 0.3 m clear on the
  // same wall, at the same storey. Any door already built is respected.
  const moved=C.fireNudged12=[];
  function clearOfDoors(x,y,h,f,half){
    const along=f==='N'||f==='S';
    for(let pass=0;pass<4;pass++){
      let hit=false;
      for(const d of C.doors||[]){
        if(!Number.isFinite(d?.x)||!Number.isFinite(d?.y))continue;
        if(Math.abs((d.h??0)-h)>2)continue;
        const w=d.w??d.width??1;
        const off=along?y-d.y:x-d.x,run=along?x-d.x:y-d.y;
        if(Math.abs(off)>.5)continue;
        const need=w/2+.3+half;
        if(Math.abs(run)>=need)continue;
        const shift=(run<0?-1:1)*(need-Math.abs(run)+.01);
        if(along)x+=shift;else y+=shift;
        hit=true;
      }
      if(!hit)break;
    }
    return [x,y];
  }
  function ext(x,y,h,f,k=false){
    {const [u,v]=clearOfDoors(x,y,h,f,.2);if(u!==x||v!==y){moved.push(['ext',x,y,u,v,h]);x=u;y=v}}
    mark(k?'K':'ABC',x,y,h,f);
    const {p,rect}=side(x,y,h,f),paint='#C8202A';
    // Coordinates are surveyed at the wall surface. A solid, wall-hung
    // steel return backs the label so the reverse cannot show mirrored text.
    rect(0,.011,.41,.374,.022,.856,red);
    rect(0,.024,.46,.323,.012,.762,'#EEE9DD');
    for(const s of [-1,1])rect(s*.177,.096,.41,.02,.174,.856,red);
    for(const z of [.41,1.242])rect(0,.102,z,.337,.172,.024,red);
    cyl(...p(-.02,.105,.434),.074,.051,rubber,10);
    cyl(...p(-.02,.105,.485),.069,.448,paint,12);
    cyl(...p(-.02,.105,.933),.069,.054,paint,12,.024);
    cyl(...p(-.02,.105,.612),.070,.122,white,12);
    rect(-.02,.105,.997,.174,.043,.034,rubber);
    bar(...p(.047,.119,1.014),...p(.115,.118,.875),.014,rubber,7);
    bar(...p(.115,.118,.875),...p(.093,.118,.553),.014,rubber,7);
    rect(0,.013,1.385,.38,.026,.164,red);
    text(k?'K급 소화기':'소화기',...p(0,.028,1.467),.36,.145,f,white,red);
    if(h===0)C.obstacle(...p(0,.10).slice(0,2),units[f][0]?.20:.38,units[f][0]?.38:.20);
  }
  function cab(x,y,h,f){
    {const [u,v]=clearOfDoors(x,y,h,f,.4);if(u!==x||v!==y){moved.push(['cab',x,y,u,v,h]);x=u;y=v}}
    mark('cabinet',x,y,h,f);mark('call',x,y,h+1.34,f);
    const {p,rect,disc}=side(x,y,h,f);
    rect(0,-.012,.035,.75,.12,1.8,red);
    rect(0,.052,.068,.69,.012,1.088,'#D42A2A');
    rect(.277,.068,.567,.024,.024,.18,'#6B6E72');
    text('소화전',...p(0,.061,.68),.44,.15,f,white,red);
    disc(-.18,.048,1.43,.075,'#6B6E72');
    disc(-.18,.075,1.43,.065,'#D42A2A');
    disc(.144,.048,1.34,.077,white);
    disc(.144,.075,1.34,.051,red);
    disc(0,.048,1.696,.03,glow('#FF3B30',1));
    text('비상벨',...p(.144,.051,1.49),.22,.079,f,white,red);
  }
  function exit(x,y,z,f){mark('exit',x,y,z,f);C.exit(x,y,z,f);
    const [a,b]=units[f];if(z<17)light(x+a*.45,y+b*.45,z-2.46,1.2,1.2,'#009A44',.08)}
  function guide(x,y,z,f,dir=1) {mark('guide',x,y,z,f);if(window.Sign26?.here(C,z,x,y))return window.Sign26.note(C,x,y,z,{E:Math.PI/2,W:-Math.PI/2,N:Math.PI,S:0}[f],'g');text(dir>0?'→':'←',x,y,z,.36,.12,f,'#009A44','#FBFDF8')}/* 통로유도등 = 흰 바탕 초록(형식승인 9조 2항) */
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
  const P=PLAN, B=P.gate, G=B+.01, roof=P.roof;
  const all=!C.mode||C.mode==='all',isRoof=all||C.mode==='roof',isGate=all||C.mode==='gate',
        isCinema=all||(!isGate&&!isRoof);
  const F=fireKit12(C);
  // pack11 clones each colour into the solid stream. The metal and WC panel
  // use the same sRGB grey with different finishes. Scope the distinction
  // to this terrace instance without changing the shared cinema palette.
  let storeMetal;
  if(terrace){
    class Steel198 extends T.Color {}
    storeMetal=C.mtl('#4A4F57').clone();
    storeMetal.color=new Steel198().copy(storeMetal.color);
    const prior=C.lookup13||lookup12;
    const finish={
      '8a8f94':[.5,.4,.4,0],'4a4d50':[.5,.4,.4,0],'3a3f44':[.5,.4,.4,0],
      '7e8a5a':[.9,0,0,0],'cfc2aa':[.85,0,.3,3],'e9e4da':[.4,0,.7,0],
      '4e4a47':[.85,0,.2,0],'4a4f57':[.7,0,.2,0],'edeae3':[.2,0,.8,3]
    };
    C.lookup13=color=>color instanceof Steel198?[.7,.3,.4,0]:
      finish[color.clone().convertLinearToSRGB().getHexString()]||prior(color)
  }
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
  // u along the wall to the viewer's right, v out of the wall toward the viewer.
  function onWall(x,y,h,f) {
    const [fx,fy]={N:[0,1],S:[0,-1],E:[1,0],W:[-1,0]}[f];
    function p(u,v,z=0){return [x-fy*u+fx*v,y+fx*u+fy*v,h+z]}
    function b(u,v,z,w,d,H,m) {return box(...p(u,v,z),fx?d:w,fx?w:d,H,m)}
    function q(u,v,z,w,H,m){quad(m,p(u-w/2,v,z),p(u+w/2,v,z),p(u+w/2,v,z+H),p(u-w/2,v,z+H))}
    return {p,b,q};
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
        const solid=kind==='store'||/^R12-E[4-7]$/.test(id);
        if(kind==='fire'||solid)for(const leaf of handle?.leaves||[])
          for(const part of leaf.parts)if(part.m.scale.y>.8){
            part.m.material=solid?storeMetal:C.mtl('#6B6E72');
            if(solid&&part.m.scale.x>.5)part.m.scale.x=leaf.width+.0002
          }
        if(kind==='auto')for(const leaf of handle?.leaves||[])
          for(const part of leaf.parts)if(part.m.material.transparent)part.m.material=C.mtl(navy);
      }
      u=v+w/2;
    }
    body(u,end);
  }
  const coreStops=[0,7,17,21.5,26,30.5], cinemaStops=[0,P.rear,17];
  const descriptions=[
    ...P.lift.map(([a,b,c,d],i)=>({id:'EV-C'+(i+1),bay:[a,c,b,d],through:true,speed:1.75,stops:cinemaStops})),
    {id:'EV-R1',bay:[47.6,52,50.35,55.35],speed:1.75,stops:coreStops},
    {id:'EV-R2',bay:[47.6,55.35,50.35,58],speed:1,stops:coreStops}];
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
  // The same object is filled from the common shaft schedule by section12.
  const cars=C.liftCars12||(C.liftCars12={});
  audit.callLift=(id,stop,credentials)=>cars[id]?.call(stop,credentials)??false;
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
    // One travelling cab and the selected stop's leaves are drawn with
    // the department bank. Keep other visible stops physically closed.
    const active=C.floor12&&((h===0&&C.floor12===1)||
      (h===7||h===P.rear)&&C.floor12>1&&C.floor12<4||
      h===17&&C.floor12===4||h>17&&C.floor12===4+Math.round((h-17)/4.5))
    if(!active){
      b(0,-.192,.005,d+.088,.393,.018,gild);
      for(const s of [-1,1])b(d*.25*s,-.081,.022,d/2-.006,.039,2.258,bronze);
    }
    b(0,.027,2.808,1.289,.045,.027,warm);
    data.landings.push(h);tally('liftLandingDoors');
    if(data.landings.length===1)tally(through?'cinemaLifts':'coreLifts');
  }
  // R19.12 · 1F cinema's upper view. Use the actual 1F east cinema
  // car, not the former pair of dummy doors facing north at y=12.8.
  function cinemaLanding1912(){
    layer('high');
    const id='EV-C2',h=P.rear,shaft=lifts18.survey('1F').shafts.find(s=>s.id===id);
    const {x:X,z:Z,w}=shaft.faces[0],x=X-260,y=18-Z,L=52.47,R=58.4;
    const [a,b,c,d]=[shaft.bay[0]-260,18-shaft.bay[3],shaft.bay[2]-260,18-shaft.bay[1]];
    const cx=(a+c)/2,cy=(b+d)/2;
    const row=liftsById[1];
    Object.assign(row,{x:cx,doorWidth:w,through:false,car:[c-a-.58,d-b-.58],
      stops:shaft.cn.st.map(k=>[k,x,'W']),landings:[0,h]});
    // Two non-overlapping slabs. The east alcove is clear of the
    // projector stairs to the west and of both H4S door sweeps.
    const slabs=[[L,d,R,15],[L,b,x,d]];
    for(const [l,s,r,n] of slabs){
      box((l+r)/2,(s+n)/2,h-.22,r-l,n-s,.211,edge);
      box((l+r)/2,(s+n)/2,h-.009,r-l,n-s,.009,stone);
    }
    function guard(x1,y1,x2,y2){
      const dx=x2-x1,dy=y2-y1,N=Math.ceil(Math.hypot(dx,dy)/1.27);
      for(let j=0;j<N;j++){
        const q=(j+.5)/N;
        box(x1+q*dx,y1+q*dy,h+.064,dx?Math.abs(dx)/N-.018:.023,dy?Math.abs(dy)/N-.018:.023,1.011,pane);
      }
      for(let j=0;j<=N;j++)cyl(x1+j*dx/N,y1+j*dy/N,h,.021,1.10,bronze,10);
      bar(x1,y1,h+1.10,x2,y2,h+1.10,.023,gild,10);
      bar(x1,y1,h+.061,x2,y2,h+.061,.028,edge,8);
    }
    guard(L+.026,b+.026,x-.01,b+.026);
    guard(L+.026,b+.026,L+.026,12.28);
    guard(L+.026,13.615,L+.026,14.96);
    guard(c-.01,d+.026,R-.026,d+.026);
    guard(R-.026,d+.026,R-.026,14.96);
    // Honed stone returns, bronze jambs, flush steel threshold and
    // a two-stage centre-opening landing door driven by the actual cab.
    const sill=3.57; // Continue the 1F jambs up to the cinema landing.
    for(const k of [-1,1])box(cx,cy+k*((d-b)/2-.06),sill,c-a,.12,16.4-sill,stone);
    box(c-.06,cy,sill,.12,d-b-.24,16.4-sill,stone);
    box(a+.06,cy,sill,.12,d-b-.24,h-sill,edge);
    box(a+.06,cy,h+2.24,.12,d-b-.24,16.4-h-2.24,stone);
    const leaves=[];
    for(const k of [-1,1]){
      const span=(d-b-w)/2-.12;
      box(a+.06,y+k*(w+span)/2,h,.12,span,2.24,edge);
      box(a-.014,y+k*(w/2+.032),h,.064,.062,2.244,bronze);
      for(let j=0;j<2;j++){
        const dw=w/4,pos=y+k*dw*(j+.5);
        for(const [dx,dz,dep,len,col] of [[.072,0,.026,dw-.004,bronze],[.055,-k*(dw/2-.018),.008,.013,gild]]){
          const leaf=box(x+dx+j*.036,pos+dz,h+.004,dep,len,2.215,col);
          leaf.userData.live11=true;
          leaves.push([leaf,leaf.position.z,-k*dw*(2-j)]);
        }
      }
    }
    box(x+.151,y,h-.017,.332,w+.028,.017,steel);
    box(x-.016,y,h+2.222,.082,w+.135,.059,bronze);
    text('EV-C2   ·   1F ↓',x-.025,y,h+2.474,1.29,.235,'W',porcelain,navy);
    box(x-.036,y+.82,h+.87,.076,.144,.31,navy);
    text('↓',x-.079,y+.82,h+1.025,.112,.16,'W',porcelain,'#007D75');
    const rx=57.2,ry=13.37,side=1.72,green='#116663';
    C.label('H4S-refuge',rx,ry,h+.005,side,side,'U',(g,W,H)=>{
      g.fillStyle=green;g.fillRect(0,0,W,H);g.strokeStyle='#F7E9CA';g.lineWidth=5;
      g.strokeRect(9,9,W-18,H-18);g.translate(W/2,H*.38);g.scale(W/100,H/100);
      g.strokeStyle=g.fillStyle='#FFFFFF';g.lineWidth=3.1;g.lineCap='round';g.lineJoin='round';
      g.beginPath();g.arc(-5,-19,4.4,0,Math.PI*2);g.fill();
      g.beginPath();g.arc(-6,6,13,.48,4.24);g.stroke();
      g.beginPath();g.moveTo(-5,-12);g.lineTo(-3,2);g.lineTo(10,2);g.lineTo(16,15);
      g.lineTo(21,13);g.moveTo(-4,-6);g.lineTo(7,-6);g.stroke();
      g.font='700 10px Pretendard, sans-serif';g.textAlign='center';g.fillText('휠체어 대피공간',0,38,84);
    });
    text('←  EV',54.99,12.59,h+.006,1.03,.28,'U',porcelain,green);
    text('1F ↓',53.43,11.59,h+.006,.91,.30,'U',porcelain,green);
    const route=[[55,13.30,h],[53.4,13.30,h],[53.4,y,h],[x,y,h],[cx,y,h],[cx,y,0],[x,y,0],[53.55,y,0],[53.55,12.32,0]];
    audit.rearLanding=[L,d,R,15,h];
    const landing=audit.h4Landing1912={id,h,slabs,route,refuge:[rx,ry,side,side],door:w,clear:x-L-.049,
      shown:()=>C.groups.high.visible,open:0,slide(q){this.open=q;for(const [o,z,k] of leaves)o.position.z=z+k*q}};
    for(const r of C.wheelchairRoutes1912)if(r.hall===4){
      r.toLift=route;r.toRefuge=[route[0],[rx,ry,h]];
    }
    tally('liftLandingDoors');
    // A press at the landing calls the car. When fully open a second
    // press sends it to the opposite end of this wheelchair route.
    C.rideH41912=()=>{
      const car=cars[id],here=landing.shown()?h:0;
      if(!car)return false;
      return car.call(Math.abs(car.h-here)<.001&&car.open>.98?h-here:here);
    };
  }
  function throughLifts(upperOnly=false){
    for(let i=0;i<2;i++){
      if(isCinema){
        if(!upperOnly){layer('main');lift(i,0,'1F')}
        layer('high');lift(i,P.rear,'4관',C.floor12===2?2.65:3);   // 2층 보기: 승강장 벽이 그 높이(13.4 m)에서 깨끗이 끝나게
        const x=liftsById[i].x;
        for(const [a,d] of [[upperOnly?7:3,P.rear-(upperOnly?7:3)],[P.rear+3,17-P.rear-3]]){
          for(const y of [9.872,12.728])box(x,y,a,2.193,.142,d,stone);
          for(const sign of [-1,1])box(x+sign*1.035,11.3,a,.12,2.753,d,stone);
        }
      }
      if(isRoof){layer('roof');lift(i,17,'4F 마당',3.5)}
    }
    if(!isCinema)return;
    if(!upperOnly){
    layer('main');obstacle(56.2,11.3,4.4,3);
    for(const sign of [-1,1])box(56.2+sign*.797,9.582,2.934,.025,.523,.028,bronze);
    box(56.2,9.328,2.579,2.168,.063,.357,bronze);
    text('상영관 4 · 마당 ↑ EV',56.2,9.293,2.757,2.111,.307,'S','#FFC98A',navy);
    }
    layer('high');
    box(55.435,13.9,10.53,5.93,2.2,.22,'#BFB29B');
    tile(52.47,12.8,58.4,15,10.753,stone);
    box(58.378,13.9,10.752,.04,2.2,1.05,pane);
    box(58.378,13.9,11.79,.057,2.2,.048,bronze);
    // 영사실로 오르는 철계단(폭 1.3 m, y 12.29~13.59)의 첫 단이 바닥판 남쪽 끝(12.8)보다 0.51 m 밖에 나가 있었음(12/25)
    // → 계단이 닿는 자리만 바닥판을 승강기 벽 옆까지 넓히고, 난간도 그 끝으로 옮김.
    box(53.23,12.52,10.53,1.52,.56,.22,'#BFB29B');
    tile(52.47,12.24,53.99,12.8,10.753,stone);
    box(53.23,12.262,10.752,1.52,.042,1.05,pane);
    box(53.23,12.262,11.79,1.52,.057,.048,bronze);
    box(53.23,12.262,10.752,1.52,.057,.05,bronze);
    for(const x of [52.505,53.23,53.965])box(x,12.262,10.752,.045,.045,1.05,bronze);
    if(C.floor12===2)box(56.2,11.3,P.rear,.03,2.98,2.65,stone);   // 맞붙은 두 통로 벽 사이 12 mm 틈
    audit.rearLanding=[52.47,12.8,58.4,15,P.rear]
  }
  const shaftStone='#D8CBB4',coreFloor='#DCD3C4',slab='#CFC2AA';
  function stair(zone,h,rise,runs,west=false,arrival=false){
    const [a,b,y1,y2]=west?[22.68,25.32,56.91,60.29]:P.stairs;
    const half=(b-a)*.5,dx=west?1.26:half-.075,dy=y2-y1;
    const dz=rise/runs,n=Math.ceil(dz/.18);
    if(!west&&arrival&&h===7){
      if(!C.ground199)cinemaStair1910(C,zone,true)
      // The ground-level section already carries the complete physical flight.
      text('↑ 1F',46.92,51.44,7.021,.93,.265,'U',ivory,navy).rotation.z=-Math.PI/2
      return
    }
    layer(zone);
    // Stair193. Cinema landings stop at the projection level (+7),
    // terrace (+17), and the west cafe levels. No phantom stop at +12.
    const over=h===0?'3·4관':h===7?'4F':(5+Math.round((h-17)/4.5))+'F'
    const below=h===7?'1F':h===17?'3·4관':(3+Math.round((h-17)/4.5))+'F'
    const sign=arrival?'↓ '+below:'↑ '+over
    text(sign,a+half*(arrival?1.5:.5),y1-.46,h+.025,Math.min(dx-.12,1.08),.32,'U',ivory,navy);
    function run(i){
      const k=arrival?runs-1:i,north=k%2===0,dir=north?1:-1,x=a+half*(north?.5:1.5);
      const y=j=>(north?y1:y2)+dir*(j/n)*dy;
      const low=arrival?h-dz:h+k*dz,z=j=>low+dz*j/n;
      if(!arrival){
        audit.stairs.push([x,y(0),low,x,y(n),z(n),n,west?'W':'R12']);tally('stairFlights')
      }
      // 4F stands on the cinema roof and nothing is drawn below it. Show the
      // whole flight down to its landing and close the well around it.
      const well=arrival&&h===17&&!west;
      if(well){
        const wall=(X,Y,w,d)=>box(X,Y,low-.18,w,d,h-.58-low+.18,shaftStone);
        box((a+b)/2,(y1+y2)/2,low-.18,b-a,dy,.18,coreFloor);
        wall(a-.05,(y1+y2)/2,.1,dy+.2);wall(b+.05,(y1+y2)/2,.1,dy+.2);
        wall((a+b)/2,y1-.05,b-a,.1);wall((a+b)/2,y2-.02,b-a,.04)
      }
      const min=arrival&&!well?Math.floor(n*.31):0;
      for(let j=min;j<n;j++){
        tile(x-dx*.5,Math.min(y(j),y(j+1)),x+dx*.5,Math.max(y(j),y(j+1)),z(j+1),coreFloor);
        quad(coreFloor,[x-dx*.5,y(j),z(j)],[x+dx*.5,y(j),z(j)],[x+dx*.5,y(j),z(j+1)],[x-dx*.5,y(j),z(j+1)]);
        tile(x-dx*.5+.04,Math.min(y(j)+.016*dir,y(j)+.046*dir),x+dx*.5-.04,
          Math.max(y(j)+.016*dir,y(j)+.046*dir),z(j+1)+.005,bronze)
      }
      for(const s of [-1,1]){
        const u=x+s*dx*.5;
        quad(slab,[u,y(min),z(min)-.105],[u,y(n),z(n)-.105],[u,y(n),z(n)+.08],[u,y(min),z(min)+.08]);
        for(const [offset,radius] of [[.46,.012],[.92,.019],[1.075,.022]])
          bar(u,y(min),z(min)+offset,u,y(n),z(n)+offset,radius,bronze,7);
        for(const j of [min,Math.round(min*.667+n*.333),Math.round(min*.333+n*.667),n])
          box(u,y(j),z(j),.034,.034,1.075,bronze);
      }
      if(north||k<runs-1){
        const length=west?1.24:1.39;
        box((a+b)/2,y(n)+dir*length/2,z(n)-.158,b-a,length,.158,coreFloor)
        const Y=y(n)+dir*(length-.042)
        for(const zRail of [.46,.92,1.075]){
          const zf=z(n)+zRail
          for(const X of [a+.04,b-.04])bar(X,y(n),zf,X,Y,zf,.019,bronze,6)
          bar(a+.04,Y,zf,b-.04,Y,zf,.019,bronze,6)
        }
        for(const X of [a+.04,(a+b)/2,b-.04])box(X,Y,z(n),.034,.034,1.075,bronze)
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
    const doorE=terrace?[...(level===4?[[43,1.8,'R12-yard','E']]:[])]:[[43,1.8,upper?'C7-E':'D17','E']];
    if(h)boundary('x',40,46,50.5,h,3,m,upper?[[48,1.8,'C7-S','S']]:[]);
    boundary('y',46.05,40,58.5,h,3,m,doorW,.10);
    boundary('y',50.45,40,58.5,h,3,m,doorE,.1);
    boundary('x',58.45,46,50.5,h,3,m,[],.1);
    function deck(x,y,w,d){box(x+w/2,y+d/2,h-.18,w,d,.18,coreFloor)}
    if(!terrace||level!==4){
      const [a,b,y1,y2]=P.stairs;
      if(!h)deck(a,y1,b-a,y2-y1);
      deck(46,40,4.5,y1-40);deck(46,y1,a-46,y2-y1);deck(b,y1,50.5-b,y2-y1);
      deck(46,52,1.6,6.0);deck(50.35,52,.15,6.0)
      deck(46,58,4.5,.5)

    }
    if(!exterior){
      // The transverse door sits in the existing passage west of the
      // shaft. Its north reveal is 1.69 m beyond the return landing,
      // rather than directly under the edge of the half-level slab.
      if(h)boundary('x',50.735,46,47.95,h,3,m,[[47.0,1.8,'R12-'+levelName,'S']],.1)
      else boundary('x',49.21,46,50.5,h,3,m,[[46.985,1.8,'R12-'+levelName,'S']],.1);
      if(!h){
        obstacle(48.975,50.25,2.75,3.5);obstacle(48.975,55,2.75,6)
      }
      lift(2,h,levelName);lift(3,h,levelName);
      F.grille(50.385,54.39,h+(terrace?2.69:2.42),'W'); // clear the new door head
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
    const shared=exterior&&level===7,cap=shared?.9:rise-3;
    for(const x of [46.05,50.45])box(x,49.25,h+3,.1,18.5,cap,m);
    for(const y of [40.05,58.45])box(48.25,y,h+3,4.3,.1,cap,m);
    if(!exterior){
      for(const [s,n] of [[52,55.35],[55.35,58]]){
        for(const x of [48.01,50.29])box(x,(s+n)/2,h+3,.12,n-s,rise-3,stone);
        for(const y of [s+.06,n-.06])box(49.15,y,h+3,2.16,.12,rise-3,stone)
      }
      box(48.25,54.225,h+3,4.5,3.55,.08,coreFloor);
      for(const x of [46.9,49.28])cyl(x,54.23,h+2.968,.103,.031,lamp,8);
      F.head(46,52.45,50.5,56,h+3);F.alarm(47.79,54.01,h+3)
    }
    if(level===7)greenCap198(48.25,4.5,shared);
    layer(zone)
  }
  function westCore(h,level,exterior){
    layer('roof');
    const gap=[[24,1.32,'West-'+level,'S']];
    boundary('x',55.36,22.5,25.5,h,3,shaftStone,gap,.12);
    for(const x of [22.56,25.44])wall(x,55.30,x,61.9,h,3,shaftStone,.12);
    wall(22.5,61.57,25.5,61.95,h,3,shaftStone,.11);
    box(24,56.135,h-.18,3,1.55,.18,coreFloor);
    if(!exterior){
      if(level===4)box(24,59.265,h-.19,2.96,4.71,.19,coreFloor);
      if(level>4)stair('roof',h,4.5,2,true,true);
      if(level<7)stair('roof',h,4.5,2,true);
      if(level===7)box(23.29,58.60,h-.2,1.404,3.38,.2,coreFloor);
      F.em(24.28,56.41,h+3.56)
    }
    layer('roofLid');
    const head195=level===7?(exterior?.615:.915):1.5
    for(const x of [22.56,25.44])box(x,58.6,h+3,.12,6.6,head195,shaftStone)
    box(24,55.36,h+3,3,.12,head195,shaftStone)
    wall(22.5,61.57,25.5,61.95,h+3,head195,shaftStone,.11)
    layer('roof')
  }
  // The sign of the incline and the sign of travel are independent. Every
  // mezzanine continues on the opposite lane at the same end of the opening.
  function escalator20(zone){
    layer(zone)
    const down=zone==='gate',gold='#C29A5B',rail='#252525',steel='#4B4B50',rise5=5,rise7=7
    const spec=[['A',8.82,42.54,40.10,31.44,29,-5,0],['B1',10.35,42.20,39.70,31.04,28.6,0,-5]]
    if(!down)spec.push(['B',10.35,29,31.44,43.56,46,0,7],['C',11.88,46,43.56,31.44,29,7,0])
    const list=[],mat=C.glass('#BFD8DE',.118)
    // Only the immobile 2F cinema stringers and glass panels share geometry.
    // Moving treads, buttons, signs and handrails keep their own transforms.
    const strips21=new Map()
    const plane=(q,col)=>{
      if(C.floor12===2&&!down){
       const material=col.isMaterial?col:C.mtl(col)
       if(!strips21.has(material))strips21.set(material,[])
       const XYZ=strips21.get(material)
       for(const i of [0,1,2,0,2,3])XYZ.push(q[i][0],q[i][2],-q[i][1])
       return
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute([0,1,2,0,2,3].flatMap(i=>[q[i][0],q[i][2],-q[i][1]]),3))
      g.computeVertexNormals()
      const face=col.isMaterial?col:C.mtl(col),m=new T.Mesh(g,face)
      m.userData.stair18=true;C.add(m,true);return m
    }
    for(const [id,y,x0,x1,x2,x3,h0,h1]of spec){
      const sign=Math.sign(x2-x1),L=Math.abs(x2-x1),slope=(h1-h0)/L,n=Math.round(L/.376),step=L/n
      const z=u=>h0+slope*Math.min(L,Math.max(0,u))
      const pts=[[x0,h0],[x1,h0],[x2,h1],[x3,h1]]
      const row={id:'ESC-20-'+id,y,heading:h1>h0?'up':'down',levels:[Math.min(h0,h1),Math.max(h0,h1)],rise:Math.abs(h1-h0),angle:Math.atan(Math.abs(slope))*180/Math.PI,direction:sign,span:1.53,treadWidth:1,from:[x0,y,h0],to:[x3,y,h1],speed:.5,travel:0,flatTreads:3,top:h1>h0?[x2,x3]:[x0,x1],bottom:h0<h1?[x0,x1]:[x2,x3]}
      audit.escalators.push(row);tally('escalators')
      const lo=h=>Math.min(h0,h1)<0?h-.78:Math.max(-.02,h-.84)
      for(let j=0;j<3;j++){
       let [x,a]=pts[j],[u,b]=pts[j+1]
       if(down){
        if(Math.min(a,b)>-1.42)continue
        if(a>-1.42){x=x+(u-x)*(-1.42-a)/(b-a);a=-1.42}
        if(b>-1.42){u=x+(u-x)*(-1.42-a)/(b-a);b=-1.42}
       }
       for(const dir of [-1,1]){
        const d=y+dir*.752,e=y+dir*.677
        plane([[x,d,a],[u,d,b],[u,d,lo(b)],[x,d,lo(a)]],steel)
        plane([[x,e,a+.045],[u,e,b+.045],[u,e,b+.924],[x,e,a+.924]],mat)
        bar(x,e,a+.947,u,e,b+.947,.046,rail,8);bar(x,d,a+.026,u,d,b+.026,.037,gold,7)
        bar(x,e,a+.109,u,e,b+.109,.036,steel,6)
        if(j===1)bar(x,e,a+.136,u,e,b+.136,.012,C.glow('#FFF2D8',.86),5)
        if(j!==1){const l=(j===0?x:u),h=j===0?a:b;bar(l,e,h,l,e,h+.94,.042,rail,7)}
       }
       plane([[x,y-.752,lo(a)],[u,y-.752,lo(b)],[u,y+.752,lo(b)],[x,y+.752,lo(a)]],steel)
       if(j!==1){
        const len=Math.abs(u-x),h=a
        box((x+u)/2,y,h-.043,len,1.285,.055,'#777B7E')
        for(let k=-6;k<=6;k++)box((x+u)/2,y+.082*k,h+.013,len,.012,.004,'#555859')
        const X=j===0?x+sign*.61:u-sign*.61
        box(X,y,h+.021,.103,1.07,.015,gold)
        for(const d of [-1,1])box(X,y+d*.11,h+.041,.36,.042,.025,'#EBF7D4',-d*sign*.59)
        if(j===0)for(const d of [-1,1])box(x+sign*.04,y+d*.682,h+.4,.081,.082,.13,C.glow('#76DCB1',.93))
       }
      }
      list.push({row,y,n,sign,x1,L,z,step})
    }
    const count=list.reduce((q,r)=>q+18*(r.n+8),0)
    const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(count*3),3),color=new T.BufferAttribute(new Float32Array(count*3),3)
    const palette=['#888F90','#44484C','#EBBD43'].map(c=>linear11(c))
    for(let i=0;i<count;i++){const c=palette[Math.floor(i/6)%3];color.setXYZ(i,c.r,c.g,c.b)}
    geo.setAttribute('position',pos);geo.setAttribute('color',color)
    pos.setUsage(T.DynamicDrawUsage)
    function move(dt){
     let i=0
     for(const {row,y,n,sign,x1,L,z,step} of list){
      row.travel=(row.travel+dt*row.speed*Math.cos(Math.PI/6))%step
      const strip=(x,h,u,v)=>{
       const a=-y-.528,b=-y+.528
       pos.setXYZ(i++,x,h,b);pos.setXYZ(i++,u,v,b);pos.setXYZ(i++,u,v,a)
       pos.setXYZ(i++,x,h,b);pos.setXYZ(i++,u,v,a);pos.setXYZ(i++,x,h,a)
      }
      for(let j=-4;j<n+4;j++){
       let t=j*step+row.travel,l=Math.max(-3*step,t),r=Math.min(L+3*step,t+step)
       const a=z(t)+.046,b=z(t+step)+.046
       if(down&&Math.max(a,b)>-1.42||r<=l){for(let k=0;k<18;k++)pos.setXYZ(i++,x1,-5,-y);continue}
       const x=x1+sign*l,u=x1+sign*r
       strip(x,a,u,a);strip(u,a,u,b);strip(u-sign*.027,a+.005,u,a+.005)
      }
     }
     pos.needsUpdate=true
    }
    move(0);geo.computeBoundingSphere()
    const band=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
    for(const [m,v]of strips21){
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals()
     const panel=new T.Mesh(g,m);panel.name='R21 · 에스컬레이터 고정판'
     panel.userData.stair18=true;C.add(panel,true)
    }
    band.name='Coupled escalators · '+zone;band.userData.stair18=true
    C.add(band,true);let prior=0
    C.hooks.push((dt,clock)=>{if(!dt&&Number.isFinite(clock))dt=Math.max(0,Math.min(.13,clock-prior));prior=clock;if(dt>0)move(dt)})
    if(!down){
     obstacle(35.58,9.58,8.34,3.06)
     for(const y of [8.05,11.11])lifts18.guard(C,[[31.4,y],[39.7,y]],.002)
     box(35.6,9.59,-5.22,20,5.63,.211,'#C4B9A7')
     text('3·4관  ↑',28.26,10.34,.026,1.035,.313,'U','#FFF1DC','#29282B').rotation.z=-Math.PI/2
     text('B1  ↓',43.03,10.35,.024,1.01,.307,'U','#FFE1C4','#25232A').rotation.z=-Math.PI/2
    }
    C.esc20=spec
  }
  function landing20(){
   layer('high')
   const slab=(x,u,y,v)=>box((x+u)/2,(y+v)/2,6.761,u-x,v-y,.238,'#B5A58B')
   slab(46,50,7.9,13);slab(46.1,49.9,13,31)
   const guard=path=>lifts18.guard(C,path,7.01,1.2)
   // a24 (부장 베이지 판): the +7 link west of the 3관 door is part of the
   // 2F passage. Same navy carpet and gold edge as the passage it joins,
   // butted to the 1관 north wall, a 1.2 m glass guard on its open west
   // edge, and a finished soffit seen from the 1F corridor below.
   box(43,39.185,6.75,6,5.63,.25,'#1F2A44')
   box(40.4,39.185,7.004,.04,5.5,.006,'#B89B6A')
   box(43,39.185,6.488,6,5.63,.012,'#E9E4DA')
   guard([[40.03,36.4],[40.03,42]])
   bar(40.03,36.4,8.21,40.03,42,8.21,.025,'#8C6A43',6)
   for(const y of [36.45,39.2,41.95])bar(40.03,y,7.01,40.03,y,8.2,.014,'#6B6E72',5)
   guard([[46,9.53],[46,7.93],[49.98,7.93],[49.98,12.95],[49.88,12.95],[49.88,30.9]])
   guard([[46.12,13.05],[46.12,30.98]])
   for(const x of [46.2,47.43,48.75,49.8]){
    box(x,13,7,.133,.63,.93,'#554A41')
    box(x,13,7.93,.17,.65,.045,'#8A7256')
    box(x,12.85,7.981,.14,.22,.014,C.glow(x===49.8?'#C87954':'#7ACFA3',.85))
   }
   text('3관   ·   4관    ↑',48,13,9.43,2.44,.31,'S','#F1E2C6','#252430')
   for(const x of [46.32,49.68])bar(x,13,7,x,13,9.63,.035,'#927455',7)
   box(48,13,9.58,3.4,.08,.059,'#927455')
   for(let y=15;y<31;y+=2.5)box(48,y,7.004,3.69,.028,.005,'#997955')
   layer('main')
  }
  function escalatorPair(zone,floor,cutFloor){
    if(!floor&&(zone==='main'||zone==='gate')){
      escalator20(zone)
      if(zone==='main')landing20()
      return
    }
    layer(zone);
    const ground=C.ground199&&zone==='main',matched=ground||zone==='gate';
    const signal1910=lifts18.way1910(T,C.add(new T.Group(),true),zone==='gate'?'B1':'1F',lifts18.survey('1F').levels,true)
    ;(C.escWay1910||={})[zone]=signal1910.stats
    const t=floor>=4,h=t?17+(floor-4)*4.5:B,rise=t?4.5:-B,
      from=t?28:matched?28.6:25,to=t?40.8:matched?42.2:38.5,start=t?30.5:matched?39.7-rise*Math.sqrt(3):27.5,end=t?38.3:start+rise*Math.sqrt(3),
      n=t?23:25,step=(end-start)/n,a=start-3*step,b=end+3*step,
      lanes=t?[59.45,61.15]:[8.25,9.55],span=t?1.7:1.3;
    const records=lanes.map((y,k)=>{
      const highEast=matched||t&&k===1,up=t?k===(floor===5?0:1):k===1,sign=highEast?1:-1,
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
    const mid=t&&floor===cutFloor,cutLength=3.34*Math.sqrt(3);
    const sectionB1=zone==='gate'&&C.mode==='gate',ceilingB1=h+3.60;
    const clearSide=matched?C.glass('#F4F3EE',.085):pane;
    const geo=new T.BufferGeometry(),white=C.mtl('#FFFFFF').clone();white.vertexColors=true;
    const stripCount=n+7,per=18,count=2*stripCount*per,
          pos=new T.BufferAttribute(new Float32Array(3*count),3),
          nor=new T.BufferAttribute(new Float32Array(3*count),3),
          col=new T.BufferAttribute(new Float32Array(3*count),3);
    const colours=['#5E5E60','#3E3E40','#B89B6A'].map(v=>new T.Color(v).convertSRGBToLinear());
    for(let i=0;i<count;i++){
      const k=Math.floor((i%per)/6),m=colours[k],s=matched||t&&i>=per*stripCount?-1:1;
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
          if(sectionB1){
            const limit=start+3.575*Math.sqrt(3);
            l=Math.min(l,limit);e=Math.min(e,limit);
            if(e<=l){for(let j=0;j<per;j++)pos.setXYZ(index++,l,zAt(l),-r.y);continue}
          }
          if(mid&&!(dt&&C.groups?.roofLid?.visible)){
            if(r.y>60)l=Math.min(l,start+cutLength),e=Math.min(e,start+cutLength);
            else l=Math.max(l,end-cutLength),e=Math.max(e,end-cutLength);
            if(e<=l){for(let j=0;j<per;j++)pos.setXYZ(index++,l,zAt(l),-r.y);continue}
          }
          const z=Math.max(t?h+.018:G+.021,zAt(x)+.018),v=Math.max(t?h+.018:G+.021,zAt(sectionB1?e:x+step)+.018);
          strip(l,z,e,z,r.y);strip(e,z,e,v,r.y);strip(Math.max(l,e-.023),z+.004,e,z+.004,r.y)
        }
      }
      pos.needsUpdate=true
    }
    move(0);geo.computeBoundingSphere();geo.boundingSphere.radius+=.5;pos.setUsage(T.DynamicDrawUsage);
    const band=new T.Mesh(geo,white);band.userData.stair18=true;band.name=t?'ESC-T '+floor+'F':'Coupled escalators · '+zone;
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
        if(sectionB1){
          if(zAt(x1)+offset+H>=ceilingB1)return;
          x2=Math.min(x2,start+(3.60-offset-H)*Math.sqrt(3));
          if(x2<=x1)return;
        }
        const u=zAt(x1)+offset,v=zAt(x2)+offset,s=y-d/2,q=y+d/2;
        quad(c,[x1,s,u],[x2,s,v],[x2,s,v+H],[x1,s,u+H]);
        quad(c,[x1,q,u+H],[x2,q,v+H],[x2,q,v],[x1,q,u]);
        quad(c,[x1,s,u+H],[x2,s,v+H],[x2,q,v+H],[x1,q,u+H]);
        quad(c,[x1,q,u],[x2,q,v],[x2,s,v],[x1,s,u])
      }
      const split=r.direction*(r.heading==='up'?1:-1)>0?start+cutLength:end-cutLength;
      const list=mid?[from+.35,start,split,end,to-.35]:[from+.35,start,end,to-.35];
      for(let i=1;i<list.length;i++){
        const x1=list[i-1],x2=list[i];
        if(mid)layer(zAt((x1+x2)/2)>h+3.38?'roofLid':'roof');
        ramp(x1,x2,y,-.53,outer*2,.312,edge);
        for(const s of [-1,1]){
          // Two 1.70 m flights share the same 3.40 m floor opening. The
          // housings end 6 mm inside their own bay, clear of the 1.8 m aisle.
          const yy=y+s*outer,d=t?.256:.143;
          ramp(x1,x2,yy,-.538,d,.721,bronze);
          ramp(x1,x2,yy,.18,.053,.787,t?'#F4F1EA':clearSide);
          ramp(x1,x2,yy,.939,.071,.042,warm);
          ramp(x1,x2,yy,.982,.092,.084,bronze)
        }
      }
      for(const s of [-1,1]){
        const west=s<0,x=west?from+.35:to-.35,z=zAt(x),enter=s*r.direction<0,
              ySign=y+(west?-1:1)*outer;
        if(sectionB1&&!west)continue;
        if(mid)layer(z>h+3.38?'roofLid':'roof');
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
        // Render just the landing belonging to this cut, never a floating
        // destination sign clipped out of the other storey.
        if(t||(zone==='gate'?z<B+.1:z>-.1)){
          for(const v of [-1,1])box(x+s*.306,y+v*outer,z+.829,.087,.132,.136,ink)
          const dest=t?(floor+(r.heading==='up'?1:0))+'F':r.heading==='up'?'1F':'B1'
          signal1910.landing(r.id,enter,r.heading==='up',dest,x+s*.352,z,-y,s,0,outer,.36,.041,matched?3.60:3.36)
          tally('escSignals',2)
        }
      }
      layer(zone)
    }
    signal1910.finish()
    if(ground){
      obstacle(35.4,8.9,13.6,2.86);
      lifts18.guard(C,C.cine199.void,.003);
      box(35.40,8.9,B-.21,14.12,3.42,.204,'#BDAC95');
      for(const s of [-1,1]){
        box(35.4,8.9+s*1.39,B-.04,13.57,.071,-B-.278,'#BEAF99');
        box(35.4,8.9+s*1.35,B+.123,13.56,.013,.05,warm)
      }
      // Lower west end opens onto B1. No cross-wall in the boarding lane.
    }else if(zone==='main'){
      obstacle(30.523,8.9,11.05,2.73);
      // The U-shaped glass and both slab cuts use the same tangent arcs.
      lifts18.guard(C,lifts18.slot(),.003);
      // Continue to the B1 concourse even when only this floor is loaded.
      box(31.75,8.9,B-.21,14.12,3.42,.204,'#BDAC95');
      for(const side of [-1,1]){
        box(31.75,8.9+side*1.39,B-.04,13.57,.071,-B-.278,'#BEAF99');
        box(31.75,8.9+side*1.35,B+.123,13.56,.013,.05,warm);
      }
      box(38.68,8.9,B-.01,.082,2.85,-B-.24,'#B0A38F');
      for(const y of [8.31,9.49])box(25.705,y,2.881,.019,.019,.319,bronze);
      box(25.705,10.391,3.179,.032,3.218,.041,bronze);
      box(25.705,8.9,2.572,.086,1.752,.321,bronze);
      text('B1 푸드홀 ↓',25.654,8.9,2.734,1.689,.282,'W','#FFC98A',navy)
    }else if(zone==='gate'){
      C.ao(35.4,8.9,G,12.22,4.5,.65);
    }
  }
  function fireRing(x1,y1,x2,y2,z,opaque=false){
    for(const y of [y1,y2])F.baffle(x1,y,x2,y,z,true,.5,opaque);
    for(const x of [x1,x2])F.baffle(x,y1,x,y2,z,true,opaque||x===x1?0:.5,opaque)
  }
  // Cafe22. The separate 8F lounge supplies the caps above the north seating
  // strip in exterior mode. Its coordinates already include the 0.30 m datum.
  function greenCap198(x,w,shared){
    if(shared){
      box(x,46,34.40,w,12,.10,shaftStone) // 윗면은 8층 하늘 마당의 쉼터 바닥(terrace195A roofs)
    }else box(x,49.25,34.81,w,18.5,.19,shaftStone)
  }
  function storeRacks26(h,mid){
    const steel='#7C868B',tray='#A9B2B5',kraft=['#C99F6A','#B98A54','#D6B383'],bins=['#4C7FA8','#5E8F5A','#D9A441'];
    // 물건 자리: 남 = 원두·차 / 가운데 = 컵·포장, 우유·음료, 시럽 / 북 = 청소·예비품
    for(const [s,n,name,kind] of [[40.35,44.15,'원두 · 차',0],[45.85,49.55,'컵 · 포장',1],[49.55,53.35,'음료 · 시럽',2],[55.05,58.2,'청소 · 예비품',3]]){
      const L=n-s,bay=Math.max(1,Math.round(L/1.25)),cy=(s+n)/2;
      for(let j=0;j<=bay;j++)for(const u of [-.58,0,.58])box(mid+u,s+.02+j*(L-.04)/bay,h,.04,.04,2.12,steel);
      for(let r=0;r<4;r++){
        const z=.14+r*.6;box(mid,cy,h+z,1.2,L,.03,tray);
        for(const u of [-.58,.58])box(mid+u,cy,h+z-.035,.03,L,.06,'#D08A3C');
        const N=Math.floor((L-.1)/.46);
        for(const side of [-1,1])for(let i=0;i<N;i++){
          const t=(i*7+r*5+(side>0?3:0)+kind)%9,X=mid+side*.3,Y=s+.05+(i+.5)*(L-.1)/N,H=[.3,.36,.25][t%3];
          if(t===8)continue; // 군데군데 빈 자리
          if(kind===0&&t%2){for(const k of [-1,1])box(X,Y+k*.1,h+z+.03,.34,.17,.34,k>0?'#5A3A26':'#2F5140');continue}
          if(kind===1&&t%3===0){for(const k of [-1,0,1])for(const m of [-.12,.12])cyl(X+m,Y+k*.13,h+z+.03,.05,.38,k?'#F3EEE2':'#E2D2B6',8);continue}
          if(kind===2&&t%2===0){box(X,Y,h+z+.03,.44,.36,.2,bins[t%3]);for(const k of [-1,0,1])for(const m of [-.12,.05])cyl(X+m,Y+k*.11,h+z+.1,.04,.24,['#F4F2EA','#B5653A','#8FA765'][(k+1+t)%3],8,.022);continue}
          if(kind===3&&t%3===1){box(X,Y,h+z+.03,.4,.36,.26,bins[(t>>1)%3]);continue}
          box(X,Y,h+z+.03,.46,.38,H,kraft[t%3]);box(X,Y,h+z+.03+H,.46,.06,.004,'#E9D9B8');
          box(X+side*.232,Y,h+z+.1,.004,.16,.1,'#F4F0E6')
        }
      }
      // 선반 끝(통로 쪽)과 옆에 무엇이 있는지 이름표
      for(const [Y,f] of [[s-.01,'S'],[n+.01,'N']])text(name,mid,Y,h+1.72,.95,.2,f,ivory,navy);
      for(const [X,f] of [[mid+.62,'E'],[mid-.62,'W']])text(name,X,cy,h+1.95,.95,.17,f,ivory,navy)
    }
    // 통로 바닥 띠와 글씨
    for(const c of [45,54.2]){
      for(const k of [-1,1])box(mid,c+k*.72,h+.004,4.1,.05,.004,'#5E8F5A');
      text('직원 통로',mid,c,h+.012,1.2,.28,'U','#2F5B3A',null)
    }
    // 화물용 손수레 한 대(동쪽 통로 북쪽 끝 벽)
    box(mid+1.7,51.2,h+.16,.55,.85,.04,'#4C7FA8');for(const u of [-1,1])for(const v of [-1,1])cyl(mid+1.7+u*.2,51.2+v*.33,h+.03,.06,.12,'#23272B',10);
    for(const u of [-1,1])box(mid+1.7+u*.24,50.8,h+.2,.03,.03,.8,'#A9B2B5');box(mid+1.7,50.8,h+.98,.51,.03,.03,'#A9B2B5');box(mid+1.7,51.3,h+.2,.4,.45,.3,kraft[0])
  }
  function westStore198(h,level,exterior){
    const [a,b,s,n]=P.westBox,mid=(a+b)/2,y=(s+n)/2,w=b-a,d=n-s;
    layer('roof');
    const west=[[54.2,1.8,'R12-Store'+level,'W','store']];
    const east=[[45,1.8,'R12-Staff'+level,'E','store'],[57.2,1.8,'R12-StaffN'+level,'E','store']];
    boundary('y',a,s,n,h,3,shaftStone,west,.10);
    boundary('y',b,s,n,h,3,shaftStone,east,.10);
    for(const v of [s+.05,n-.05])wall(a+.05,v,b-.05,v,h,3,shaftStone,.10);
    // 4·6층 화장실 남쪽(테라스 쪽) 뒤벽: 옆 창고 벽과 한 줄·같은 돌·같은 줄눈(광수 12/25)
    if(level===4||level===6)wall(22.5,40.05,a,40.05,h,3.6,shaftStone,.10);
    // 광수 12/25: 가운데 있던 것 = 창고 선반인데 속이 꽉 찬 18 m 상자로 그려져 무엇인지 모르고, 서쪽(창고 문)과 동쪽(카페 직원 문)을 막고 있었음.
    // → 물건이 보이는 열린 철제 선반 세 덩어리로 새로 만들고, 문 앞 두 곳(y 45, 54.2)에 폭 1.6 m 직원 통로를 냄.
    box(mid,y,h-.177,w+.10,d,.18,coreFloor);
    if(!exterior){
      storeRacks26(h,mid);
    }
    for(const [v,,id,f] of [...west,...east]){
      const staff=f==='E';
      text(staff?'직원 전용':'창고 · 직원 통로',staff?b+.08:a-.08,v,h+2.465,staff?.61:1.05,.155,f,ivory,navy)
      if(!exterior){ // 직원 카드 단말: 문 옆 1.1 m 높이
        const X=staff?b+.075:a-.075,Y=v+(staff?-1.08:1.08),s=staff?1:-1;
        box(X,Y,h+1.05,.03,.09,.14,'#23272B');box(X+s*.017,Y,h+1.15,.006,.05,.018,C.glow('#5BD08A',1))
      }
    }
    // The inspection panel is above the north staff door, never in its swing.
    const hatch=onWall(b+.073,57.5,h,'E');
    hatch.b(0,0,2.58,.6,.028,.6,'#6B6E72');
    hatch.q(0,.015,2.60,.56,.56,'#8A8F94');
    hatch.q(-.18,.017,2.81,.043,.142,'#4A4D50');
    // Limestone courses on the three exposed walls. The east side is finished
    // by the room-specific cafe12 lining. Joints stop at each reveal.
    for(const [x,v,f,L] of [[a-.051,y,'W',d],[mid,s-.001,'S',w+.1],[mid,n+.001,'N',w+.1],...(level===4||level===6?[[(22.5+a-.05)/2,s-.001,'S',a-.05-22.5]]:[])]){
      const {q}=onWall(x,v,h,f);
      for(let i=0;i<4;i++){
        const z=i*.75,cut=f==='W',centre=y-54.2;
        for(const [u,U] of cut?[[-L/2,centre-.97],[centre+.97,L/2]]:[[-L/2,L/2]]){
          if(i)q((u+U)/2,.001,z,U-u,.01,'#C8BBA3');
          for(let j=-L/2+(i%2?.75:1.5);j<U-.01;j+=1.5)if(j>u+.01)q(j,.001,z,.01,.75,'#C8BBA3')
        }
      }
    }
    // Sections above level 4 still see the lower tower from the courtyard.
    const lower=!exterior&&C.mode!=='all'&&level>4;
    if(lower)box(mid,y,17,w+.1,d,h-17,shaftStone);
    if(level===4||lower)box(mid,41,16.4,w+.124,2,.6,'#3A3F44');
    const belt=z=>{
      for(const x of [a-.05,b+.05])box(x,y,z,.018,d,.107,slab);
      for(const v of [s,n])box(mid,v,z,w+.10,.018,.107,slab)
    }
    if(lower)for(let k=4;k<level;k++)belt(17+4.5*(k-4)+4.39);
    layer('roofLid');
    const shared=exterior&&level===7;
    box(mid,y,h+3,w+.1,d,shared?.9:1.5,shaftStone);
    if(!shared)belt(h+4.39);
    if(level===7)greenCap198(mid,w+.10,shared);
    layer('roof')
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
        if(a===46)shape11(C,[[a+.12,b+.12],[c-.12,b+.12],[c-.12,d-.12],[a+.12,d-.12]],
          [[48.08,50.22,49.43,52.32],[48.08,50.22,56.13,58.37]],h-3.239,.091,'#4E4A47');
        else box((a+c)/2,(b+d)/2,h-3.33,c-a-.24,d-b-.24,.091,'#4E4A47');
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
    westStore198(h,level,exterior);
    if(exterior)return;
    if(level===4||level===6){layer('roof');audit.wc.push(...wc13(C,'terrace'+level,h));layer('roof');
      // 문짝 없이 네모로 뚫려 안의 바닥이 보이던 남·여 입구: 안이 안 보이는 자동 미닫이문(평소 닫힘). 두 문이 같이 열려도 안 부딪히게 앞뒤로 비킴
      (level===4?[[26.5,52],[24.8,52]]:[[24.9,52.4],[27.1,52.4]]).forEach(([x,y],i)=>C.portal195('wc26-'+level+'-'+i,x,y,h,1.4,Math.PI,2.3,.11+.065*i,'#D9D0BF'))}
    layer('roof');
    // Numeric plates fixed to the west stair shaft.
    text(level+'F',25.526,60.345,h+1.77,.925,.6,'E',ivory,navy);
    const low=40+4*(level-4),wing=level===6?40:low;
    const zones=[],wc=audit.wc.find(w=>w.key==='terrace'+level)?.footprints||[];
    // The lower WC ceilings already have heads. Partition the high ceiling
    // by those exact footprints. No cell spans a room, stair or service core.
    function ceiling([a,b,c,d],index=0){
      if(c<=a||d<=b)return;
      for(let i=index;i<wc.length;i++){
        const [x,y,X,Y]=wc[i],l=Math.max(a,x),r=Math.min(c,X),s=Math.max(b,y),n=Math.min(d,Y);
        if(l>=r||s>=n)continue;
        ceiling([a,b,c,s],i+1);ceiling([a,n,c,d],i+1);
        ceiling([a,s,l,n],i+1);ceiling([r,s,c,n],i+1);
        return
      }
      zones.push([a,b,c,d])
    }
    ceiling([22.5,wing,29.55,55.5]);ceiling([25.5,55.5,29.55,58.5]);
    ceiling([33.95,low,46.05,58.5]);ceiling([50.45,wing,57.5,58.5]);
    ceiling([25.5,58.5,57.5,62]);
    audit.terrace198={level,zones,wc};
    // Keep the equipment on solid returns. Former y=44/53.5 east mounts and
    // y=57.9 staff mount now lie in working door openings.
    F.ext(25.126,55.491,h,'S');
    F.ext(45.972,55.546,h,'W');
    F.ext(45.972,level===5?46.45:low+1,h,'W');
    if(level===4)F.ext(34.02,50.7,h,'E',true);
    if(level===5)F.ext(22.647,44.46,h,'E');
    F.ext(50.505,level===4?45.5:level===7?52.57:low+1.5,h,'E');
    F.ext(57.4,level===4?52:level===7?56.5:58,h,'W');
    F.ext(34.02,55.7,h,'E');
    if(level===7)F.ext(34.02,52.5,h,'E');
    F.cab(45.972,54.59,h,'W');
    // The old 750 mm cabinet stopped 39 mm short of the west stair opening.
    // Turn it around that stair's east return, clear of both bridge approaches.
    F.cab(25.495,56.18,h,'E');
    F.cab(50.505,level===4?50:level===7?56:51.6,h,'E');
    layer('roofLid');
    const z=h+3.6;
    for(const p of zones)F.head(...p,z);
    const smoke=[[35,low+3.62],[43,57.145],[31.75,60.25],[54,level===4?44:low+3],[54,level===4?55:58]];
    if(level===4||level===6)smoke.push([27.3,54.5]);
    else smoke.push([26,low+2.26]);
    if(level===6)smoke.push([54,43]);
    for(const [x,y] of smoke)F.alarm(x,y,z);
    if(level===4)F.alarm(35.2,46,z,true);
    for(const x of [36,37.63,43.99])for(const y of [low+1.11,57.77])F.em(x,y,z);
    for(const x of [52.2,55.7])for(const y of [wing+1.11,57.77]){
      if(!wc.some(([a,b,c,d])=>x>=a&&x<=c&&y>=b&&y<=d))F.em(x,y,z)
    }
    if(level===5||level===7)F.em(24.4,low+1.11,z);
    F.em(26.2,57.77,z);
    // Combination detector and light. Keep their common datum, separate faces.
    F.em(31.75,60.25,z-.046);
    for(const [x,f] of [[31.8,'E'],[48.2,'W']]){
      box(x,60.2,z-.91,.038,.40,.16,'#009A44');
      for(const y of [60.06,60.34])box(x,y,z-.75,.013,.013,.75,bronze);
      F.guide(x+(f==='E'?.020:-.020),60.2,z-.83,f,f==='E'?1:-1)
    }
    F.baffle(46.05,58.5,50.45,58.5,z,false,.6,true);
    layer('roof')
  }
  // One 27 m² room. The east door leads to a marked staff passage in the
  // court rather than directly into either bank of WC ①.
  function backOfHouse13(){
    layer('low');
    const a=50.65,c=57.85,s=57.60,n=61.35,t=3.00;
    const staff=audit.staff13={level:0,office:[a,s,c,n],area:27,passage:[49.2,58.51,a,60],
      entrance:[a+.05,59.23,.9],rear:[c-.05,58.45,.9],court:[60,58.45,1.1],
      lane:[[60.14,58.45],[58.84,58.45],[57.8,58.45],[54.45,58.45],[53.5,58.75],[53.2,59.565]],
      lockers:8,shelves:5,projection:C.projectionAccess18};
    box((a+c)/2,(s+n)/2,-.24,c-a,n-s,.243,'#918170');
    box((49.2+a)/2,59.255,-.24,a-49.2,1.49,.24,'#646056');
    for(const y of [s+.05,n-.05])boundary('x',y,a,c,0,t,ivory,[],.10);
    boundary('y',a+.05,s+.10,n-.10,0,t,oak,[[59.23,.9,'1F-Staff','W','staff']],.10,true);
    boundary('y',c-.05,s+.10,n-.10,0,t,ivory,[[58.45,.9,'1F-Staff-Rear','E','staff']],.10,true);
    // section12 opens the matching 1.1 m aperture in the inner façade.
    door('1F-Staff-Court',60.135,58.45,0,1.1,'E','staff');
    box(60.135,58.45,2.3,.255,1.1,.30,ivory);
    for(const [x,y,dir,width] of [[a+.05,59.23,-1,.9],[c-.05,58.45,1,.9],[60.135,58.45,1,1.1]]){
      const side=width>1?.134:.05,Y=y+width/2+.203;
      box(x+dir*(side+.031),Y,1.117,.06,.113,.213,ink);
      box(x+dir*(side+.063),Y,1.263,.008,.074,.021,C.glow('#2FBF5A',.70));
      box(x+dir*(side+.063),Y,1.163,.008,.071,.05,steel);
      box(x+dir*(side+.038),y,2.603,.075,width,.029,lamp);
      const d=C.doors.findLast(d=>Math.abs(d.x-x)<.001&&Math.abs(d.y-y)<.001);
      d.staffOnly=true;d.cardReader=[x+dir*(side+.063),Y,1.23];
      tally('staffDoors13')
    }
    // The two rear leaves swing into different spaces. Keep their sweeps,
    // and the 1.30 m strip bordering the WC wall, free of furniture.
    box(58.925,58.45,-.24,2.15,1.54,.24,'#595959');
    for(const y of [57.8,59.1])box(58.925,y,.002,2.15,.038,.003,gild);
    text('←   직원 전용',58.925,58.45,.007,1.31,.30,'U',porcelain,navy);
    text('영사실  ↑',53.1,59.18,.009,.78,.22,'U',porcelain,navy).rotation.z=-Math.PI/2;
    box(58.925,59.179,0,2.15,.105,1.05,'#777069');
    box(58.925,59.179,1.05,2.15,.112,.043,bronze);
    obstacle(58.925,59.179,2.15,.105);
    for(let i=0;i<8;i++){
      const x=50.96+.356*i,y=n-.396;
      box(x,y,.005,.35,.552,1.907,i%2?'#A69984':'#968875');
      box(x+.116,y-.297,.89,.025,.035,.212,edge);
      text('0'+(i+1),x,y-.278,1.44,.1,.07,'S',ivory,ink);
      for(let j=0;j<3;j++)box(x,y-.279,1.68+j*.042,.163,.01,.014,'#3A2F25');
    }
    obstacle(52.206,n-.396,2.842,.552);
    for(let i=0;i<5;i++)box(52.086,58.04,.155+i*.395,2.582,.64,.046,bronze);
    for(const x of [50.823,53.349])for(const y of [57.76,58.321])box(x,y,.006,.037,.037,1.789,steel);
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
      box(51.266+j*.82,58.04,.201+i*.395,.638,.49,.276,i%2?'#BD9E70':'#CCB896');
      box(51.266+j*.82,58.29,.373+i*.395,.17,.01,.068,ivory);
    }
    obstacle(52.086,58.04,2.582,.64);
    C.ao(52.206,n-.505,0,3,1.33,.55);
    C.ao(52.086,58.04,0,3.26,1.77,.51);
    for(const x of [52.23,55.79])light(x,59.35,0,3.36,3.8,'#FFE2B1',.18);
    F.ext(50.75,60.2,0,'E');
    layer('lowLid');
    box((a+53.71)/2,(s+n)/2,t,53.71-a,n-s,.089,'#E6DED2');
    box((53.71+c)/2,58.3,t,c-53.71,1.4,.089,'#E6DED2');
    box(52.23,59.4,t-.04,.45,1.31,.04,lamp);
    box(55.79,58.3,t-.04,1.31,.45,.04,lamp);
    F.head(a,s,53.71,n,t);F.head(53.71,s,c,59,t);F.alarm(52.23,59.84,t);
    layer('low')
  }
  function gate(){
    layer('gate');
    audit.gate=audit.gate13={floor:'foodHall',overlay:0,oldLandings:0,staffRoom:false,wideLight:0,
      sofas:0,signWall:false,letters:'CINEMA',source:'logo_1.jpg',escalator:[28.6,8.05,42.54,11.11]};
    // Use the inclined south bronze truss panel itself as the lettering wall.
    // Copy the CINEMA portion of the supplied revolving-door wordmark. No font,
    // extra sign wall, hanging sign, queue stanchions, wall washer or floor tint.
    const x=36.58,y=8.056,letterZ=-(x-31.44)/Math.sqrt(3)-.35,
      sheet=document.createElement('canvas'),im=new Image();
    sheet.width=768;sheet.height=140;
    const texture=new T.CanvasTexture(sheet);texture.anisotropy=4;texture.encoding=T.sRGBEncoding;
    const ink=new T.MeshBasicMaterial({map:texture,alphaTest:.28});
    const word=C.plane(x,y,letterZ,1.55,1.55*140/768,'S',ink);
    word.rotation.z=-Math.PI/6;
    word.name='CINEMA · B1';tally('gateLogo');
    im.src=cinemaAssets['logo_1.jpg'];
    C.pending.push(im.decode().then(()=>{
      const g=sheet.getContext('2d'),w=sheet.width,h=sheet.height;
      g.drawImage(im,im.width*.420,im.height*.394,im.width*.497,im.height*.212,0,0,w,h);
      const pixels=g.getImageData(0,0,w,h);
      for(let i=0;i<pixels.data.length;i+=4){
        const a=(224-pixels.data[i+2])*1.36;
        pixels.data[i]=255;pixels.data[i+1]=239;pixels.data[i+2]=207;pixels.data[i+3]=a
      }
      g.putImageData(pixels,0,0);texture.needsUpdate=true
    }));
    
    // B1 market1910 owns the final B1 washroom geometry and entries.
    // Keep the overhead night shutter in its track in the normal open cut.
    // There are no split posts in the restored dining area.
    layer('gateLid');
    box(38.5,13.968,G+3.14,31,.146,.173,edge);
    audit.shutters.push([23,54,14]);tally('gateShutters');
    layer('gate');
    const shutter=C.dynamic(box(38.5,13.968,G+.018,30.99,.041,3.12,pane));
    const rail=C.dynamic(box(38.5,13.968,G+.012,31,.058,.055,bronze));
    C.serviceNight=on=>{shutter.visible=rail.visible=audit.night=!!on};
    C.serviceNight(false)
  }

  function fireSystems(){
    if(isGate){
      // B1's wall schedule belongs to the food hall. Suspend the direction
      // signs from the soffit, clear of both glass lifts and the stair well.
      layer('gate');
      for(const [x,dir] of [[32,-1],[48,1]]){
        for(const s of [-1,1])box(x+s*.14,5.6,G+2.83,.013,.013,1.65,bronze);
        box(x,5.6,G+2.659,.395,.044,.171,ink);
        F.guide(x,5.575,G+2.744,'S',dir);F.guide(x,5.625,G+2.744,'N',-dir)
      }
      layer('gateLid');
      const z=B+4.5;
      fireRing(26.5,6.6,37,11.2,z);
      F.baffle(23,13.74,54,13.74,z,true,0);
      for(const p of [[23,3.5,27.5,14],[27.5,3.5,36,7.6],[27.5,10.2,36,14],[36,3.5,60,14]])F.head(...p,z);
      for(const x of [25.8,42.9,53.32])F.alarm(x,8.26,z);
      for(const x of [25.7,33.47,42.21,51.64])for(const y of [5.9,11.754])F.em(x,y,z)
    }
    if(!isCinema)return;
    // Public front of house, staff passages and equipment room. Auditorium
    // devices and rooftop garden devices are placed in their own builders.
    layer('entry');
    F.ext(35.132,-10,0,'E');F.ext(44.868,-10,0,'W');
    F.cab(35.132,-9.15,0,'E');
    for(const x of [36.6,43.4])F.exit(x,-11.78,2.878,'N');
    box(40,3.902,3.782,.448,.084,.175,bronze);
    for(const x of [39.849,40.151])box(x,3.902,3.952,.012,.012,1.047,bronze);
    F.exit(40,3.854,3.866,'S');
    layer('entryLid');
    F.head(35.2,-12,44.8,-8,3.4);F.alarm(40.14,-10.28,3.4);F.head(35,-8,45,4,5);
    for(const x of [36.32,43.68])for(const y of [-6.69,1.38])F.em(x,y,5);
    layer('main');
    for(const p of [[26.06,11.92,'S'],[35.66,11.92,'S'],[46.056,10.79,'E'],
        [50.08,18.49,'E'],[53.943,21.16,'W'],[59.921,37.48,'W'],[59.921,45.41,'W'],
        [53.943,28.23,'W'],[34.15,38.445,'S'],[46.085,13.78,'E'],[46.085,27.16,'E'],
        [23.26,38.574,'N'],[22.427,25.06,'W'],[22.427,49.98,'W']])F.ext(p[0],p[1],0,p[2]);
    F.ext(56.34,13.048,0,'N',true);
    for(const [x,y,f,z=0] of [[26.75,11.92,'S',.126],[46.055,11.41,'E',.126],[49.913,24,'W',.126],[50.079,24,'E',.126],
         [59.922,43.98,'W',.126],[30,12.925,'S'],[28,38.445,'S']])F.cab(x,y,z,f);
    box(52,12.896,2.381,.465,.066,.162,bronze);
    for(const x of [51.84,52.16])box(x,12.896,2.544,.014,.014,.954,bronze);
    F.exit(52,12.854,2.46,'S');F.exit(59.783,42,2.926,'W');
    F.guide(50.107,25.43,.879,'E');F.guide(59.91,39.24,.84,'W',-1);
    F.guide(46.129,22.97,.882,'E');F.guide(34.62,38.419,.89,'S');
    layer('mainLid');
    for(const x of [28.21,43.24])F.high(x,12.004,8,'S','monitor');
    F.high(24.21,10.9,10,'E','beamTx');F.high(53.983,10.9,10,'W','beamRx');
    layer('main');
    F.grille(35.083,.841,3.946,'E');F.grille(44.917,.841,3.946,'W');
    layer('mainLid');
    // 14.5 m 높이 환기 살창은 천장과 함께만 보임(층 보기에서 객석 위에 떠 보였음, 12/24)
    for(const x of [24.78,29.23,33.68,38.13,42.58,47.03])F.grille(x,12.94,14.5,'S');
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
    F.ext(51.072,45.944,0,'S');F.ext(40.085,52.938,0,'E');
    // Solid divider on the lobby side, between the two WC entrances.
    F.ext(54.10,47.943,0,'S');
    // Keep the R11 staff stair landing clear of the cabinet.
    F.cab(46,45.94,0,'W');
    layer('lowLid');
    F.head(40,42,46,58,2.9);F.alarm(42.18,45.74,2.9);
    F.em(43.13,44.04,2.9);F.em(43.13,55.1,2.9);F.baffle(40,46,46,46,2.9);
    upperFire1910()
  }
  function upperFire1910(){
    layer('high');
    F.ext(51.16,45.944,7,'S');F.ext(59.921,40.42,7,'W');
    F.cab(55,45.944,7,'S');F.cab(46,46.48,7,'W');
    layer('highLid');
    for(const [x,y,u,v,z] of [[40,42,46,58,9.6],[46,31,50,40,10],[50.5,37.5,60,46,12.3]]){
      F.head(x,y,u,v,z);F.alarm(x+.37*(u-x),y+.37*(v-y),z);
      for(const t of [.19,.81])F.em(x+t*(u-x),y+t*(v-y),z)
    }
    layer('main')
  }
  if(C.ground199){
    // No inherited landing pair in front of the new C10 bank. The four
    // cinema lift jambs/cars come from the shared ground survey.
    // The alternate 3/4 view on 1F and the regular upper cut share one
    // core, one accessible landing and the same actual upper room doors.
    cinemaLanding1912()
    core('high',7,2)
    const surveyed=lifts18.survey('1F').shafts
    for(const row of audit.elevators){
      const source=surveyed.find(r=>r.id===row.id);
      if(source)row.bay=[source.bay[0]-260,18-source.bay[3],source.bay[2]-260,18-source.bay[1]]
    }
    layer('main'); audit.wc.push(...wc13(C,'cinema'));
    layer('main'); escalatorPair('main',0);
    for(const x of [31,49])F.high(x,12.845,8,'S','monitor');
    for(const [x,f] of [[24.21,'E'],[53.983,'W']])F.high(x,10.9,10,f,'beam'+(f==='E'?'Tx':'Rx'));
    layer('mainLid');fireRing(30.1,6.6,40.8,11.2,16.4);
    // High-level smoke baffles are ceiling items. No upright dividers
    // or furnishings occupy the newly opened lobby circulation.
    for(const [x,y,u,v] of [[46,28.6,50.35,28.6],[36.98,36.4,36.98,38.5],[50.35,23.68,54.96,23.68],[50.5,39.824,59.86,39.824]])
      F.baffle(x,y,u,v,3.5)
    F.baffle(59.12,40.46,59.12,43.54,3.5,true,0)
    upperFire1910()
    layer('main');flush();return audit
  }
  if(terrace){
    for(const n of terrace.exterior?[4,5,6,7]:[Number(terrace.floor)||4])terraceSystem(n,!!terrace.exterior)
  }else{
    if(isCinema){
      
      backOfHouse13();
      layer('main');audit.wc.push(...wc13(C,'cinema'));layer('main');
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
