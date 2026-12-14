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

// R13: this is ONE shaft survey, shared by the entrance slab, the B1 cut and 1F.
// u is along the door and d runs from the flat back toward the central walkway.
// World X 295..296.9 and 303.1..305. North adjustment: world Z 14.2..16.4.
const GATE13=Object.freeze({walls:[35,45],center:2.70,r:1.10,straight:.80,
  pit:1.20,headroom:3.60,stops:[-5,0],clear:6.20,car:[1.60,1.40],opening:.90});
function glazedLifts13(C,zone,h,audit){
  C.layer(zone);
  const D=GATE13, {box,plane,glass,tally,obstacle,glow,bar}=C,gate=h===PLAN.gate,
    cars=C.liftCars12||={},gold='#B89B6A',edge='#6E5233',bronze='#8C6A43',steel='#C9CCCF',
    dark='#3A2F25',lit=glow('#FFDEAA',1),clear=glass('#CFE3E8',.20),
    carGlass=glass('#DCE6E8',.17),shadow='#3A3C40',glint=glass('#F4F1EA',.35);
  for(const [i,x] of D.walls.entries()){
    const s=i?-1:1,face=i?'W':'E',y=D.center,r=D.r,id='EV-G'+(i+1),z=h+(gate?.01:0),
      reach=r+D.straight,bay=[Math.min(x,x+s*reach),y-r,Math.max(x,x+s*reach),y+r],
      p=(u,d,H)=>[x+s*d,y+s*u,z+H],
      b=(u,d,H,w,t,N,c)=>box(...p(u,d,H),t,w,N,c),
      at=(a,R=r,H=0)=>p(R*Math.sin(a),D.straight+R*Math.cos(a),H);
    let data=audit?.elevators.find(o=>o.id===id);
    if(!data){
      data={id,kind:'glass-D',bay,world:[260+bay[0],18-bay[3],260+bay[2],18-bay[1]],
        speed:1,car:D.car,doorWidth:D.opening,pit:D.pit,headroom:D.headroom,landings:[],
        stops:D.stops.map(H=>[H,x+s*reach,face])};
      audit?.elevators.push(data)
    }
    if(data.landings.includes(h))continue;
    data.landings.push(h);tally('glassLiftLandings');tally('liftLandingDoors');
    if(!gate)obstacle(x+s*reach/2,y,reach,r*2);
    const car=cars[id]||={h,open:0,hold:0,call(stop){
      // A single floor cut can only operate its own exposed landing.
      if(!this.bays[stop])return false;
      this.target=stop;this.hold=3.1;return true
    },bays:{},target:h};
    const leaves=[],opening=Math.asin((D.opening/2+.015)/(r-.046)),
          top=gate?4.95:D.headroom,lower=2.30;
    function revolve(o,k){
      o.userData.articulated=true;
      leaves.push({o,k,x:o.position.x-x-s*D.straight,z:o.position.z+y,a:o.rotation.y});
      return o
    }
    // Thin glazing, curved header and sill. Each sliding leaf follows its own
    // concentric rail, so an open panel never cuts through the adjacent sidelight.
    function sweep(start,end,R,H,height,mat,n,move=0){
      for(let j=0;j<n;j++){
        const a=start+(end-start)*(j+.5)/n,t=(end-start)/(2*n),
          o=plane(...at(a,R*Math.cos(t),H+height*.5),2*R*Math.sin(t)+.0006,height,s*Math.PI/2+a,mat?.isMaterial?mat:C.mtl(mat));
        if(move)revolve(o,move)
      }
    }
    const half=Math.PI*.5;
    for(const k of [-1,1]){
      const lo=k<0?-half:opening,hi=k<0?-opening:half;
      sweep(lo,hi,r,.064,lower-.064,clear,10);
      sweep(lo,hi,r+.0001,.024,.066,bronze,10);
      sweep(lo,hi,r-.003,.090,.017,lit,10);
      sweep(lo,hi,r+.0001,1.03,.022,gold,10);
      sweep(k*opening,0,r-.046,.046,lower-.070,glass('#CFE3E8',.29),6,k);
      for(const [H,N,m] of [[.021,.058,bronze],[1.031,.019,gold],[2.247,.049,bronze]])
        sweep(k*opening,0,r-.043,H,N,m,6,k);
      revolve(b(.012*k,reach-.046,.045,.021,.023,lower-.047,gold),k);
      const A=k*opening;
      box(...at(A,r-.018,.003),.054,.042,lower,bronze,A);
      box(...at(A,r+.006,.072),.007,.013,2.175,lit,A);
      // Vertical edges and narrow reflections rather than painted-on windows.
      for(const [angle,w] of [[.76,.021],[.794,.009],[1.38,.026]]){
        const a=k*angle;
        plane(...at(a,r+.002,top/2),w,top-.24,s*half+a,glint)
      }
      b(k*(r-.011),.412,.024,.013,.785,top-.064,clear);
      b(k*(r-.017),.792,.021,.035,.042,top-.044,bronze);
      b(k*(r-.019),.793,.20,.040,.011,top-.420,gold);
      for(const [H,N,m] of [[.02,.074,bronze],[1.03,.022,gold],[lower,.125,bronze],[top-.108,.105,bronze],[top-.127,.022,lit]])
        b(k*(r-.015),.413,H,.031,.785,N,m);
      b(k*.972,.106,.014,.070,.079,top-.03,edge);
      b(k*.967,.154,.022,.025,.022,top-.043,gold);
    }
    for(const [H,N,M] of [[lower,.125,bronze],[lower+.126,.019,lit],[top-.108,.105,bronze],[top-.127,.022,lit]])
      sweep(-half,half,r,H,N,M,28);
    sweep(-half,half,r,lower+.146,top-lower-.273,clear,28);
    const outline=[[0,-r],[0,r]];
    for(let j=0;j<=28;j++){
      const a=half-j*Math.PI/28;
      outline.push([D.straight+r*Math.cos(a),r*Math.sin(a)])
    }
    const plate=(H,t,m)=>shape11(C,outline.map(([d,u])=>[x+s*d,y+s*u]),[],z+H,t,m);
    // The cut reveals the top face of the bronze frame as well as its
    // vertical surface. Leave the centre open over the clear cab ceiling.
    const collar=outline.map(([d,u])=>[x+s*d,y+s*u]);
    collar.push(p(-r,.046,0).slice(0,2),p(-r+.045,.046,0).slice(0,2));
    for(let j=28;j>=0;j--){
      const a=half-j*Math.PI/28,R=r-.045;
      collar.push(at(a,R).slice(0,2))
    }
    collar.push(p(r-.045,.045,0).slice(0,2),p(-r+.045,.045,0).slice(0,2));
    shape11(C,collar,[],z+top,0,gold);
    shape11(C,collar,[],z+lower+.125,0,gold);
    // Only the curved sill between the car and the landing is solid. Do
    // not seal the 1F aperture again with a full shaft-width floor plate.
    const sill=[p(-.48,1.556,0).slice(0,2),p(.48,1.556,0).slice(0,2)];
    for(let j=0;j<=12;j++)sill.push(at(opening*(1-j/6)).slice(0,2));
    shape11(C,sill,[],z+.022,.069,bronze);
    if(!gate)plate(top-.034,.018,glass('#DCE6E8',.12));
    if(gate){
      // The food floor is left untouched. The pit and its rails stay below it.
      plate(-D.pit,.08,shadow);
      for(const k of [-1,1])b(k*.972,.106,-D.pit,.07,.09,D.pit,edge);
    }else{
      // In a detached 1F cut, occult the exterior lawn below the two
      // apertures. This dark section plane is absent in a connected shaft.
      if(C.mode&&C.mode!=='all')plate(-.174,0,shadow);
      // Reinforced perimeter of the 1F opening. The two fillets outside the D
      // close the unused corners of the rectangular structural void.
      for(const k of [-1,1]){
        b(k*1.06,.95,-.34,.08,1.90,.12,steel);
        b(0,k<0?.045:1.855,-.34,2.04,.09,.12,steel);
        const pts=[p(k*r,reach,0).slice(0,2)];
        for(let j=0;j<=14;j++)pts.push(at(k*j*half/14).slice(0,2));
        shape11(C,pts,[],h,.25,'#D9C7A7')
      }
    }
    // Brushed bronze backplate, cabin floor light, mirror rail, call and car buttons.
    b(0,.044,.01,2.195,.084,top-.012,dark);
    b(0,.101,.07,1.817,.025,top-.14,bronze);
    for(const k of [-1,1]){
      b(k*.87,.115,.10,.024,.025,top-.2,lit);
      b(k*.914,.126,.017,.044,.035,top-.066,steel)
    }
    const buttonAngle=.583;
    box(...at(buttonAngle,r+.011,.978),.04,.143,.33,bronze,buttonAngle);
    box(...at(buttonAngle,r+.035,.99),.012,.112,.305,shadow,buttonAngle);
    bar(...at(buttonAngle,r+.044,1.141),...at(buttonAngle,r+.054,1.141),.037,lit,12);
    const cabin=[];
    function panel(...args){
      if(car.updating)return; // One car even when both cuts are built for QA.
      const o=b(...args);o.userData.articulated=true; cabin.push([o,o.position.y-h])
    }
    panel(0,.83,.01,1.62,1.42,.021,lit);
    panel(0,.83,.031,1.566,1.365,.011,'#D9C7A7');
    panel(0,.129,.044,1.612,.018,2.31,'#DCE6E8');
    panel(0,.151,1.039,1.50,.037,.037,bronze);
    panel(0,.829,2.350,1.635,1.426,.026,carGlass);
    panel(0,.829,2.327,1.579,.058,.020,lit);
    for(const k of [-1,1]){
      panel(k*.803,.838,.042,.014,1.40,2.311,carGlass);
      panel(k*.80,1.54,.04,.022,.019,2.325,steel);
      panel(k*.769,.812,1.03,.031,1.24,.045,bronze);
      panel(k*.802,.838,2.313,.025,1.415,.041,bronze);
      panel(k*.632,1.538,.042,.346,.019,2.29,carGlass)
    }
    panel(.787,1.218,1.08,.026,.123,.452,shadow);
    for(const a of [1.18,1.279])panel(.77,1.218,a,.017,.052,.047,gold);
    C.ao(x+s*.98,y,z-.001,2.91,3.31,.52);
    C.light(x+s*1.784,y,z+.0005,1.37,1.96,'#FFC98A',.19);
    car.bays[h]={setOpen(v){
      const a=Math.max(0,Math.min(1,v))*(opening+.026);
      for(const q of leaves){
        const t=q.k*a,c=Math.cos(t),sn=Math.sin(t),o=q.o;
        o.position.x=x+s*D.straight+q.x*c+q.z*sn;
        o.position.z=-y+q.z*c-q.x*sn;
        o.rotation.y=q.a+t;o.updateMatrix();o.userData.rewrite?.()
      }
    }};
    if(!car.updating){
      car.updating=true;tally('glassLifts');
      car.setOpen=t=>{
        // A remote call while open must still let the present door close.
        if(car.h!==car.target&&t>car.open)return;
        car.open=Math.min(1,Math.max(0,t));car.bays[car.h]?.setOpen(car.open)
      };
      let lastClock;
      C.hooks.push((dt,clock)=>{
        // The food-floor overlay calls hooks with an absolute clock only.
        if(gate&&Number.isFinite(clock)){
          if(!(dt>0))dt=Math.max(0,Math.min(.25,clock-(lastClock??clock)));
          lastClock=clock
        }
        if(!(dt>0)||(!car.hold&&!car.open&&car.h===car.target))return;
        const move=car.target!==car.h;
        if(move||car.hold<=0)car.setOpen(car.open-dt*1.32);
        else {car.setOpen(car.open+dt*1.32);car.hold=Math.max(0,car.hold-dt)}
        if(move&&!car.open){
          car.h+=Math.sign(car.target-car.h)*Math.min(Math.abs(car.target-car.h),dt*data.speed);
          for(const [m,v] of cabin){m.position.y=car.h+v;m.updateMatrix();m.userData.rewrite?.()}
        }
      })
    }
  }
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
        if(kind==='fire')for(const leaf of handle?.leaves||[])
          for(const part of leaf.parts)if(part.m.scale.y>.8)part.m.material=C.mtl('#6B6E72');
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
    if(level===4||level===6){layer('roof');audit.wc.push(...wc13(C,'terrace'+level,h));layer('roof')}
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
  // 13차 21:45/22:03 supersedes the provisional B1 room and corridor scheme.
  // This is the service return behind WC ①. Door access is from the west,
  // directly off the north staff passage, never through the WC or a lift bay.
  function backOfHouse13(){
    layer('low');
    const a=50.65,b=55.05,c=57.85,s=57.60,n=61.35,t=3.00;
    const staff={level:0,office:[a,s,b,n],stock:[b,s,c,n],passage:[50,58.51,a,60],
      entrance:[a,59.23,.9],internal:[b,59.23,.9],provisional:true};
    audit.staff13=staff;
    for(const [x,u,col] of [[a,b,'#918170'],[b,c,'#A89D8D']]){
      box((x+u)/2,(s+n)/2,-.24,u-x,n-s,.243,col)
    }
    box((50+a)/2,59.255,-.24,a-50,1.49,.24,'#3C3A38');
    for(const y of [s+.05,n-.05])boundary('x',y,a,c,0,t,ivory,[],.10);
    boundary('y',a+.05,s+.10,n-.10,0,t,oak,[[59.23,.9,'1F-Staff','W','staff']],.10,true);
    boundary('y',b,s+.10,n-.10,0,t,ivory,[[59.23,.9,'1F-Stock','W','staff']],.10);
    boundary('y',c-.05,s+.10,n-.10,0,t,ivory,[],.10);
    for(const x of [a+.05,b]){
      box(x-.084,59.91,1.155,.06,.081,.17,ink);
      box(x-.116,59.91,1.263,.012,.05,.017,C.glow('#2FBF5A',.70));
      box(x-.084,59.23,2.603,.09,1.1,.029,lamp);
      tally('staffDoors13')
    }
    for(let i=0;i<8;i++){
      const x=a+.42+.506*i,y=n-.411;
      box(x,y,.025,.500,.552,1.897,i%2?'#A69984':'#968875');
      box(x+.167,y-.297,.89,.025,.035,.212,edge);
      for(let j=0;j<3;j++)box(x,y-.279,1.68+j*.042,.163,.01,.014,'#3A2F25');
    }
    obstacle((a+b)/2,n-.411,b-a-.24,.552);
    for(let i=0;i<5;i++)box(c-.49,59.45,.155+i*.395,.641,2.589,.046,bronze);
    for(const x of [c-.76,c-.22])for(const y of [58.20,60.70])box(x,y,.006,.037,.037,1.999,steel);
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
      box(c-.49,58.63+j*.82,.208+i*.395,.561,.638,.276,i%2?'#BD9E70':'#CCB896');
      box(c-.78,58.63+j*.82,.373+i*.395,.016,.17,.068,ivory);
    }
    obstacle(c-.49,59.45,.641,2.59);
    C.ao((a+b)/2,n-.505,0,b-a,1.33,.55);
    C.ao(c-.59,59.45,0,1.77,3.26,.51);
    for(const x of [(a+b)/2,(b+c)/2])light(x,59.35,0,3.36,3.8,'#FFE2B1',.18);
    layer('lowLid');
    box((a+c)/2,(s+n)/2,t,c-a,n-s,.09,'#E6DED2');
    for(const x of [(a+b)/2,(b+c)/2])box(x,59.4,t-.04,.45,1.31,.04,lamp);
    F.head(a,s,c,n,t);F.alarm(52.23,59.84,t);
    layer('low')
  }
  function gate(){
    layer('gate');
    audit.gate=audit.gate13={floor:'foodHall',overlay:0,oldLandings:0,staffRoom:false,wideLight:0,
      sofas:0,signWall:false,letters:'CINEMA',source:'logo_1.jpg',escalator:[25,7.6,38.5,10.2]};
    // Use the inclined south bronze truss panel itself as the lettering wall.
    // Copy the CINEMA portion of the supplied revolving-door wordmark. No font,
    // extra sign wall, hanging sign, queue stanchions, wall washer or floor tint.
    const x=33,y=7.602,letterZ=-(x-27.5)/Math.sqrt(3)-.175,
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
    glazedLifts13(C,'gate',B,audit);
    audit.wc.push(...wc13(C,'B1',B));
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
      // No fixtures floating where the two provisional walls used to be.
      // Recess the cabinet against the west shaft spine. Route indicators
      // face outward, clear of both inward-facing lift doors.
      layer('gate');
      F.cab(34.985,2.64,G,'W');
      F.ext(35,3.42,G,'W');F.ext(45,2.09,G,'E');
      F.guide(34.955,1.98,G+.87,'W',1);F.guide(45.045,3.37,G+.87,'E',-1);
      box(25.428,9.55,G,.102,.344,4.46,edge);
      F.ext(25.373,9.55,G,'W');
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
    F.grille(35.083,.841,3.946,'E');F.grille(44.917,.841,3.946,'W');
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
      glazedLifts13(C,'entry',0,audit);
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
