// R11 • cinema support spaces. All dimensions use cinema plan metres.
// The roof slab, full auditorium shell and plaza deck are built by their owners.
function buildService(C) {
  const {THREE:T,box,cyl,bar,wall,door,art,text,light,tally,obstacle}=C;
  const bronze='#8C6A43', gild='#C3A069', edge='#6E5233', navy='#1F2A44', stone='#D9C7A7',
        oak='#5A3B26', ivory='#ECE5D9', ink='#272728', porcelain='#F6F2E9', steel='#8E9794',
        lamp=C.glow('#FFDEAA',0.84), warm=C.glow('#FFC47D',.48), pane=C.glass('#CFE3E8',.25);
  const P=PLAN, B=P.gate, G=B+.04, roof=P.roof;
  const all=!C.mode||C.mode==='all',isRoof=all||C.mode==='roof',isGate=all||C.mode==='gate',
        isCinema=all||(!isGate&&!isRoof);
  const audit=C.service={wc:[],escalators:[],elevators:[],stairs:[],shutters:[],gateHeight:B};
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
  function toilets(num,zone,h,x0,y0,x1,y1) {
    const up=num===3, tall=3, slate=up?'#4A4F57':navy,
      finish=up?'#E9E4DA':'#CFC6B8',stoneTop=up?'#EDEAE3':'#EDE6DA';
    const data={num,level:h,bounds:[x0,y0,x1,y1],female:0,male:0,urinal:0,accessible:0,washF:0,washM:0,change:0};
    audit.wc.push(data);tally('restrooms');
    function count(k){data[k]++;tally('wc'+num+'_'+k)}
    layer(zone);
    box((x0+x1)/2,(y0+y1)/2,h-.14,x1-x0,y1-y0,.14,up?'#4E4A47':'#8E8A84');
    grid(x0,y0,x1,y1,h,.9,.9,up?'#3D3938':'#77736F');
    const X=(y,a,b,gaps=[],co=finish,t=.10)=>boundary('x',y,a,b,h,tall,co,gaps,t);
    const Y=(x,a,b,gaps=[],co=finish,t=.10)=>boundary('y',x,a,b,h,tall,co,gaps,t);
    function blocks(x,y,w,d){if(!h)obstacle(x,y,w,d)}
    // A bank of cubicles is constructed in the plane of its back wall.
    function bank(x,y,face,n,w,d,gender='female'){
      const side=onWall(x,y,h,face),{p,b,q,ell}=side;
      b(0,d-.057,2.025,n*w,.06,.041,bronze);
      for(let i=0;i<=n;i++)b((i-n/2)*w,d/2,.094,.04,d-.05,1.94,slate);
      for(let i=0;i<n;i++) {
        const u=(i-(n-1)/2)*w;count(gender);
        b(u,d-.046,.122,w-.069,.037,1.88,slate);
        q(u+w*.33,d-.024,.91,.04,.19,gild);
        q(u+w*.33,d-.023,1.123,.039,.017,'#73AB89');
        b(u,.144,.28,.397,.170,.48,porcelain);
        q(u,.23,.61,.146,.07,steel);
        bowl(side,u,.474,.428,.187,.262,.332);
        ell(u,.485,.006,.264,.398,up?'#403C3A':'#706D68');
      }
      const hor=face==='S'||face==='N';
      const [xx,yy]=p(0,d/2);
      blocks(xx,yy,hor?n*w:d,hor?d:n*w)
    }
    function urinals(x,y,face,n,spacing){
      const side=onWall(x,y,h,face),{p,b,q}=side;
      for(let i=0;i<n;i++){
        const u=(i-(n-1)/2)*spacing;count('urinal');
        b(u,.148,.37,.348,.149,.64,porcelain);
        q(u,.225,.52,.228,.349,'#CFD2CC');
        q(u,.227,1-.034,.078,.034,ink);
        bowl(side,u,.309,.499,.185,.19,.204);
        if(i)b(u-spacing/2,.295,.32,.045,.484,1.06,slate)
      }
      const [xx,yy]=p(0,.265),hor=face==='N'||face==='S';
      blocks(xx,yy,hor?n*spacing:.53,hor?.53:n*spacing)
    }
    function vanity(x,y,face,n,w,key='washF'){
      const side=onWall(x,y,h,face),{p,b,q,ell}=side;
      b(0,.085,.097,w,.067,2.32,oak);
      b(0,.309,.204,w-.08,.406,.534,'#62432B');
      b(0,.337,.74,w,.499,.079,stoneTop);
      q(0,.59,.748,w-.03,.013,gild);
      q(0,.129,1.077,w-.044,1.08,edge);
      q(0,.136,1.10,w-.092,1.032,'#809494');
      q(0,.138,1.14,w-.096,.943,'#A6B6B5');
      q(0,.139,1.17,w-.096,.311,'#97A7A2');
      b(0,.155,2.145,w-.032,.054,.031,lamp);
      const [xx,yy]=p(0,.32),hor=face==='N'||face==='S';
      blocks(xx,yy,hor?w:.62,hor?.62:w);
      const [ex,ey]=p(0,.94);
      light(ex,ey,h,hor?w+.4:1.5,hor?1.5:w+.4,'#FFE4B2',.26);
      for(let i=0;i<n;i++){
        const u=(i-(n-1)*.5)*w/n;count(key);
        bowl(side,u,.38,.871,.225,.149,.052);
        b(u,.202,.82,.032,.042,.188,steel);
        b(u,.267,.989,.032,.149,.028,steel);
        q(u,.35,1.16,.009,.913,gild);
      }
    }
    function change(x,y,f) {
      const {b,q}=onWall(x,y,h,f);count('change');
      b(0,.112,.75,.931,.123,.572,ivory);
      q(0,.176,.787,.825,.5,'#D9D5CD');q(0,.182,1.213,.301,.038,bronze);
    }
    function accessible(x,y,face,baby=false) {
      const side=onWall(x,y,h,face),{b,q}=side;count('accessible');
      b(0,.13,.236,.42,.16,.544,porcelain);
      q(0,.218,.661,.14,.067,steel);
      bowl(side,0,.49,.459,.213,.302,.385);
      for(const s of [-1,1]) {
        b(.344*s,.426,.713,.041,.643,.037,bronze);
        b(.344*s,.121,.637,.093,.13,.198,steel);
      }
      q(-.36,.099,1.061,.122,.122,'#A44230');
      b(-.36,.082,1.041,.156,.035,.159,ivory);
      if(baby)change(x+.91,y,face);
    }
    function veil(x,y,X2,Y2,co=finish){wall(x,y,X2,Y2,h,2.26,co,.086)}
    function plaque(x,y,f,type){pictogram(x,y,h+1.61,f,type)}
    // ① and ③ share an envelope, not a duplicated fit-out.
    if(num===1||num===3){
      X(46,50.5,60,up?[[53.2,2.4]]:[[53.2,2.4],[59,.9,'WC1-A2','S','auto']],finish,.14);
      X(57.5,50.5,60);
      Y(60,46,57.5);
      Y(50.5,56,57.5);
      pictogram(53.2,45.63,h+2.68,'S','FMA',.17);
      // Header suspension cantilevers out from the north wall.
      for(const s of [-1,1])box(53.2+s*.324,45.82,h+2.976,.02,.416,.032,bronze);
      // Two chamfered reveals with no hinged door into the common lobby.
      veil(52,46.03,51.69,46.34,oak);veil(54.4,46.03,54.69,46.32,oak);
      if(!up){
        X(48,50.5,60,[[52,1.2],[55.5,1.0]]);
        Y(55,48,57.5);Y(56,46,48,[[47,.9,'WC1-A1','W','auto']]);Y(58,46,48);
        plaque(51.13,47.926,'S','F');plaque(54.74,47.926,'S','M');
        plaque(55.943,46.28,'W','A');plaque(58.263,45.917,'S','A');
        // A second west-facing door would lead into the first accessible stall.
        // Give the east cubicle its own direct entrance from the south.
        accessible(57.38,47.97,'S');accessible(58.48,47.97,'S',true);
        bank(50.5,54.75,'E',5,1.1,1.5);bank(55,54.75,'W',5,1.1,1.5);
        bank(55,55.65,'E',3,1.1,1.5,'male');urinals(60,53.25,'W',5,.9);
        vanity(53.81,48,'N',4,2.19);vanity(57.81,48,'N',3,2.34,'washM');
        veil(50.54,49.65,52.61,49.65);veil(55.06,49.65,56.33,49.65);
        change(50.5,50.94,'E');
      }else{
        X(47.5,50.5,55.5,[[52.05,1.25]]);Y(55.5,47.5,57.5);
        Y(57,46,49,[[47.28,1,'WC3-A','W','auto']]);
        X(49,55.5,60,[[56.25,1.13]]);
        plaque(51.1,47.437,'S','F');plaque(56.941,48.31,'W','M');
        plaque(56.941,46.416,'W','A');
        accessible(58.1,48.976,'S',true);
        bank(50.5,55.44,'E',4,1,1.6);bank(55.5,55.44,'W',4,1,1.6);
        bank(56.66,57.5,'S',2,1.063,1.6,'male');urinals(60,53.62,'W',4,.8);
        vanity(54.06,47.5,'N',3,2.44);vanity(58.38,49,'N',2,1.77,'washM');
        veil(50.54,49.32,52.84,49.32);veil(55.53,50.72,56.97,50.72);
      }
    }else if(num===2){
      X(19,54,60);X(31,54,60);Y(60,19,31,[],finish,.14);
      Y(54,19,31,[[23.8,1.2],[26.5,1],[30,.9,'WC2-A','W','auto']],oak,.14);
      X(25,54,60);X(29,54,56);Y(56,29,31);
      plaque(53.92,22.95,'W','F');plaque(53.92,25.78,'W','M');plaque(53.92,30.74,'W','A');
      pictogram(53.65,25.15,2.76,'W','FMA',.04);
      for(const s of [-1,1])box(53.825,25.15+s*.324,2.93,.356,.02,.04,bronze);
      bank(56.85,19,'N',3,1.1,1.5);bank(60,22.7,'W',4,1.1,1.5);
      bank(60,26.18,'W',2,1.07,1.5,'male');urinals(60-2.1,31,'S',3,.89);
      accessible(55.48,30.974,'S');
      vanity(54,21.7,'E',3,2.4);vanity(54,28,'E',2,1.62,'washM');
      change(57.46,25,'S');
      veil(55.755,24.96,55.755,23.31);veil(55.716,25.04,55.716,26.91);
    }else{
      X(38.5,29,46,[[33,1.2],[40.5,1],[45,.9,'WC4-A','S','auto']],finish,.14);
      X(41.94,29,46);Y(29,38.5,42);
      Y(37.5,38.5,42);Y(44,38.5,42);
      Y(45.956,38.5,42);
      plaque(32.1,38.418,'S','F');plaque(39.74,38.418,'S','M');plaque(44.29,38.418,'S','A');
      pictogram(37.5,38.194,2.687,'S','FMA',.11);
      for(const s of [-1,1])box(37.5+s*.324,38.344,2.936,.02,.34,.033,bronze);
      bank(32.75,42,'S',5,1.1,1.5);bank(38.16,42,'S',1,1.061,1.5,'male');
      urinals(41.873,41.908,'S',3,.81);
      accessible(44.73,41.897,'S');
      vanity(36.48,38.5,'N',2,1.76);vanity(42.878,38.5,'N',2,1.85,'washM');
      // The fourth room is only 3.5 m deep. Put the privacy returns just
      // outside the cubicle run so its 1.5 m clear strip remains continuous.
      veil(33.62,38.587,34.125,38.918,oak);veil(39.99,38.549,39.52,38.883,oak);
    }
    layer(zone+'Lid');
    box((x0+x1)/2,(y0+y1)/2,h+3,x1-x0,y1-y0,.08,ivory);
    for(let x=x0+1.24;x<x1-.5;x+=2.7)for(let y=y0+1.67;y<y1-.54;y+=2.66)cyl(x,y,h+2.979,.112,.023,lamp,8);
  }

  // Bronze, centre-opening landing doors. The two through lifts face south at
  // the food hall and plaza, then north at the back row and future roof yard.
  function lift(x,y,h,f,label,w=2.2,d=3) {
    const {p,b,q}=onWall(x,y,h,f);
    b(0,-d+.071,0,w-.015,.14,3.02,stone);
    for(const t of [-1,1]){
      b((w/2-.075)*t,-d/2,0,.14,d-.20,3.02,stone);
      b((w/4+.286)*t,-.071,0,w/2-.568,.14,3.02,stone);
      b(.276*t,-.074,.021,.545,.054,2.26,t===-1?'#95724A':'#A8885A');
      b(.564*t,-.002,0,.051,.09,2.33,edge);
      q(.532*t,-.042,.041,.007,2.218,gild);
      q(.131*t,-.042,.041,.038,2.218,'#B29266');
      q(.408*t,-.042,.041,.024,2.218,'#855F3C');
      b(.568*t,.046,.04,.009,.008,2.245,gild);
      b((w/4+.29)*t,.001,.003,w/2-.578,.024,.092,edge);
    }
    b(0,-.071,2.31,1.137,.14,.71,stone);
    b(0,-.002,2.28,1.164,.091,.084,edge);
    b(0,-.004,.005,1.155,.159,.019,gild);
    b(.772,.021,1.01,.161,.044,.408,bronze);
    q(.772,.044,1.05,.092,.274,ink);
    q(.772,.045,1.23,.048,.036,lamp);
    q(.772,.045,1.116,.048,.036,gild);
    b(0,.019,2.441,.59,.051,.221,ink);
    text(label,...p(0,.052,2.551),.508,.174,f,'#FFD698','#151513');
    b(0,.028,2.803,1.315,.052,.026,warm);
    b(0,-d/2,.004,w-.24,d-.23,.013,'#655748');
    // In-car mirror rail and four-stop button panel remain visible in section.
    b(0,-d+.164,.945,w-.325,.041,.055,gild);
    b(.531,-.129,.919,.127,.041,.436,edge);
    for(let n=0;n<4;n++)q(.533,-.151,1.008+n*.078,.044,.036,gild);
    tally('liftLandingDoors');
  }
  function lifts(){
    for(const [i,[x,north,width]] of P.liftDoors.entries()){
      const [west,east,south]=P.lift[i];
      audit.elevators.push({x,bay:[west,south,east,north],doorWidth:width,capacity:17,kg:1150,
        stops:[[B,south,'S'],[P.main,south,'S'],[P.rear,north,'N'],[roof,north,'N']]});
      tally('cinemaLifts');
      if(isGate){layer('gate');lift(x,south,G,'S','B1');}
      if(!isCinema)continue;
      layer('main');lift(x,south,P.main,'S','1F');
      layer('high');lift(x,north,P.rear,'N','3·4관');
      // Continuous shaft skin between cuts. No headroom box on top of the roof.
      for(const y of [9.876,12.724])box(x,y,3.019,2.181,.141,7.737,stone);
      for(const t of [-1,1])box(x+t*1.03,11.3,3.019,.124,2.753,7.737,stone);
      layer('highLid');
      box(x,11.3,P.rear+3.02,2.188,2.99,P.soffit-P.rear-3.03,stone);
    }
    if(isCinema){
    layer('main');
    obstacle(56.2,11.3,4.4,3);
    // A wall bracket supports the S7 panel at the side of the crescent.
    for(const t of [-1,1]){
      box(56.2+t*.792,9.55,2.974,.024,.564,.024,bronze);
      box(56.2+t*.792,9.289,2.879,.024,.024,.101,bronze);
    }
    box(56.2,9.289,2.561,2.168,.058,.339,bronze);
    text('상영관 3 · 4 ↑ EV',56.2,9.255,2.73,2.11,.296,'S','#EFD1A2',navy);
    layer('high');
    box(56.2,13.15,10.53,4.4,.70,.22,'#57432E');
    tile(54,12.8,58.4,13.5,10.753,stone);
    for(const x of [54.026,58.374]){
      box(x,13.15,10.75,.038,.699,1.05,pane);
      box(x,13.15,11.786,.061,.70,.051,bronze);
    }
    }
    if(!isRoof)return;
    layer('roof');
    // Reveal lining and flush threshold rebates, no terminal structure above 17.
    for(const [i,[x,north,width]] of P.liftDoors.entries()) {
      const [west,east,south]=P.lift[i],ry=(north+south)/2,rx=(east-west)/2;
      box(x,ry,roof-2.09,2*rx-.005,north-south-.001,.159,'#27272A');
      for(const t of [-1,1]){
        box(x+t*(rx-.062),ry,roof-1.98,.118,north-south-.003,1.98,stone);
        box(x+t*(rx*.5+width*.25),north-.064,roof-1.98,rx-.5*width,.126,1.98,stone);
        box(x+t*(rx-.224),ry,roof-1.98,.058,.145,1.968,steel);
      }
      box(x,south+.066,roof-1.98,rx*2-.01,.127,1.98,stone);
      box(x,north-.082,roof-.116,width,.108,.114,bronze);
    }
    const [x1,x2,y1,y2]=P.coreLift;
    box((x1+x2)/2,(y1+y2)/2,roof-1.43,x2-x1-.001,y2-y1-.002,.05,'#302B28');
    for(const x of [x1+.07,x2-.07])box(x,(y1+y2)/2,roof-1.4,.129,y2-y1-.02,1.4,stone);
    box((x1+x2)/2,y2-.072,roof-.117,1.1,.135,.117,bronze);
  }
  function stairCore() {
    // The R12 stair has two runs per turn and an independent eastern bypass.
    // The west/north approach to R11 stays on grade all the way past WC ④.
    const sandstone='#C8BDAE', riser='#91887C', tread='#BAAE9C', plaster='#D1C7B6';
    function flight(i,h,bRise,roofOnly=false) {
      const north=i%2===0,dir=north?1:-1;
      const [left,right,lo,hi]=P.stairs;
      const x=north?left+.678:right-.694,w=1.352;
      const n=10,step=(hi-lo)/n,start=north?lo:hi;
      const y=j=>start+dir*j*step;
      if(!roofOnly)audit.stairs.push([x,start,h,x,y(n),h+bRise,n]);
      for(let j=0;j<n;j++){
        const z=h+bRise*j/n,z2=h+bRise*(j+1)/n;
        const a=x-dir*w/2,b=x+dir*w/2;
        tile(x-w/2,Math.min(y(j),y(j+1)),x+w/2,Math.max(y(j),y(j+1)),z2,tread);
        quad(riser,[a,y(j),z],[b,y(j),z],[b,y(j),z2],[a,y(j),z2]);
        tile(x-w/2+.04,Math.min(y(j)+.015*dir,y(j)+.045*dir),x+w/2-.04,
             Math.max(y(j)+.015*dir,y(j)+.045*dir),Math.min(roof-.001,z2+.003),edge);
      }
      // Side cheeks connect the stair stringers; top run has a recessed rail.
      for(const t of [-1,1]) {
        const xc=x+t*w/2, xa=xc-t*.041;
        const verts=[[xc,y(0),h-.10],[xc,y(n),h+bRise-.10],[xc,y(n),h+bRise],[xc,y(0),h]];
        if(t*dir<0)verts.reverse();
        quad(riser,...verts);
        const limit=Math.min(n,(roof-.036-h-.895)*n/bRise);
        if(limit>0){
          bar(xa,y(0),h+.895,xa,y(limit),h+bRise*limit/n+.895,.026,bronze,6);
          for(let j=0;j<=limit;j+=5)
            box(xa,y(j),h+bRise*j/n,.032,.032,.898,bronze)
        }
      }
      if(!roofOnly && h+bRise<roof-.001){
        const z=h+bRise;
        box(47.529,north?48.224:44.442,z-.151,2.879,north?1.447:1.016,.151,sandstone);
        box(47.532,north?48.885:44.013,z+.08,2.76,.042,.027,warm);
      }
    }
    if(isCinema)for(const [zone,h,n,rise,level] of [['low',P.main,4,P.upper-P.main,'1F'],['high',P.upper,6,roof-P.upper,'3·4관']]){
      layer(zone);
      const high=h>0,k=rise/n;
      const w=high?[[54,1.8,'C7-W','W','fire']]:[[43,1.8],[54,1.8]];
      const e=high?[[43,1.8,'C7-E','E','fire']]:[[43,1.8]];
      const s=high?[[48,1.8,'C7-S','S','fire']]:[[48,2.2]];
      boundary('x',40,46,50.5,h,3,plaster,s,.118);
      boundary('x',56,46,50.5,h,3,plaster);
      boundary('y',46.052,40,56,h,3,plaster,w,.104);
      boundary('y',50.5,40,56,h,3,oak,e,.122);
      boundary('x',49,46,50.5,h,3,plaster,[[48.2,1.8,high?'C7-inner':'D17','S','fire']]);
      box(48.25,42.475,h-.161,4.5,4.95,.161,sandstone);
      box(49.727,46.975,h-.161,1.546,4.05,.161,sandstone);
      box(48.25,52.5,h-.161,4.5,7,.161,sandstone);
      if(!high){
        box(47.53,46.976,-.161,2.863,4.052,.161,sandstone);
        obstacle(47.53,46.976,2.87,4.053);
        obstacle(49.15,51.4,2.4,2.1);
      }
      lift(49.15,52.45,h,'N',level,2.4,2.1);
      // Stairs are cut at the middle landing in a floor view. Remaining turns
      // are still present when a ceiling/whole-building view is selected.
      for(let i=0;i<n;i++){
        if(i===2)layer(zone+'Lid');
        flight(i,h+i*k,k);
      }
      // Vertical shaft continuation behind the cut plane.
      for(const x of [46.052,50.5])box(x,48,h+3,.104,16,rise-3.09,plaster);
      for(const y of [40,56])box(48.25,y,h+3,4.5,.104,rise-3.09,plaster);
      box(49.15,50.875,h+3.02,2.399,3.144,rise-3.112,sandstone);

    }
    if(!isRoof)return;
    layer('roof');
    const [x1,x2,y1,y2]=P.stairs, dz=(roof-P.upper)/6;
    box((x1+x2)/2,(y1+y2)/2,roof-dz*2-.28,x2-x1-.002,y2-y1-.001,.072,'#3A3532');
    flight(4,roof-dz*2,dz,true);flight(5,roof-dz,dz,true);
  }
  function escalators(zone) {
    layer(zone);
    const top=27.5, length=(P.main-B)*Math.sqrt(3), toe=top+length;
    const zAt=x=>P.main-Math.min(P.main-B,Math.max(0,(x-top)/Math.sqrt(3)));
    if(zone==='main'){
      for(const [y,heading] of [[9.55,'up'],[8.25,'down']]){
        audit.escalators.push({y,heading,top:[25,top],bottom:[36,38.5],rise:P.main-B,angle:30,treadWidth:1,span:1.3});
        tally('escalators');
      }
      obstacle(30.523,8.9,11.05,2.73);
    }
    // A single, shared pair of moving step bands with a level run at both ends.
    // All triangles are generated in place without allocating new geometry each frame.
    const geo=new T.BufferGeometry(), white=C.mtl('#ffffff').clone();
    white.vertexColors=true;
    const step=length/25, n=31, a=top-3*step, b=toe+3*step, per=18, count=2*(n+1)*per;
    const pos=new T.BufferAttribute(new Float32Array(3*count),3);
    const nor=new T.BufferAttribute(new Float32Array(3*count),3);
    const col=new T.BufferAttribute(new Float32Array(3*count),3);
    const colours=['#747471','#494A49','#F2BC51'].map(v=>new T.Color(v).convertSRGBToLinear());
    for(let i=0;i<count;i++){
      const k=Math.floor((i%per)/6),m=colours[k];
      nor.setXYZ(i,k===1?1:0,k===1?0:1,0);
      col.setXYZ(i,m.r,m.g,m.b);
    }
    geo.setAttribute('position',pos);geo.setAttribute('normal',nor);geo.setAttribute('color',col);
    let index=0;
    function strip(x,z,X,Z,y){
      const N=-y-.5,S=-y+.5;
      pos.setXYZ(index++,x,z,S); pos.setXYZ(index++,X,Z,S); pos.setXYZ(index++,X,Z,N);
      pos.setXYZ(index++,x,z,S); pos.setXYZ(index++,X,Z,N); pos.setXYZ(index++,x,z,N);
    }
    function move(time){
      index=0;
      for(const y of [8.25,9.55]){
        const phase=(time*(y===9.55?-1:1)*.44/step)%1;
        for(let i=-1;i<n;i++){
          const x=a+(i+(phase+1)%1)*step;
          const s=Math.max(a,x),e=Math.min(b,x+step);
          // The B1 tile finish sits 4 cm above structural level. Terminate in a
          // level boarding run flush with the comb, clear of that finish.
          const z=Math.max(G+.021,zAt(x)+.019),z2=Math.max(G+.021,zAt(x+step)+.019);
          strip(s,z,e,z,y);strip(e,z,e,z2,y);
          strip(Math.max(s,e-.023),z+.003,e,z+.003,y);
        }
      }
      pos.needsUpdate=true;
    }
    move(0);
    geo.computeBoundingSphere();
    geo.boundingSphere.radius+=.45;
    pos.setUsage(T.DynamicDrawUsage);
    const band=new T.Mesh(geo,white);
    band.name='Coupled escalators · '+zone;
    C.add(band,true);
    C.hooks.push((dt,t)=>{
      for(let m=band;m;m=m.parent)if(!m.visible)return;
      move(t);
    });
    // Bronze sloping skirts, translucent balustrades and handrails.
    function ramp(x1,x2,y,h,d,H,c){
      const u=zAt(x1)+h,v=zAt(x2)+h,s=y-d/2,t=y+d/2;
      quad(c,[x1,s,u],[x2,s,v],[x2,s,v+H],[x1,s,u+H]);
      quad(c,[x1,t,u+H],[x2,t,v+H],[x2,t,v],[x1,t,u]);
      quad(c,[x1,s,u+H],[x2,s,v+H],[x2,t,v+H],[x1,t,u+H]);
      quad(c,[x1,t,u],[x2,t,v],[x2,s,v],[x1,s,u]);
    }
    for(const [x1,x2] of [[25.35,top],[top,toe],[toe,38.1]]){
      ramp(x1,x2,8.9,-.666,2.535,.453,'#62462F');
      for(const y of [7.676,8.9,10.124]){
        const d=y===8.9?.28:.147;
        ramp(x1,x2,y,-.698,d,.882,bronze);
        ramp(x1,x2,y,.175,d+.011,.027,gild);
        ramp(x1,x2,y,.201,.043,.777,pane);
        ramp(x1,x2,y,.963,.059,.048,gild);
        ramp(x1,x2,y,1.01,.095,.076,'#302C29');
        ramp(x1,x2,y,.938,.061,.023,warm);
      }
    }
    for(const y of [7.676,8.9,10.124]){
      for(const x of [25.35,38.10]){
        const sign=x<30?-1:1,z=zAt(x)+.767;
        // A continuous return loop. Shared corners avoid capped cylinder seams.
        function curve(j,u,v){
          const t=j*Math.PI/6;
          return [x+sign*(.28+u)*Math.sin(t),y+v,z+(.28+u)*Math.cos(t)];
        }
        for(let j=0;j<6;j++){
          const c='#302C29',r=.041;
          detail=1;
          for(let k=0;k<4;k++){
            const u=k<2?-r:r,v=k===0||k===3?-r:r;
            const U=k===0||k===3?-r:r,V=k<2?r:-r;
            quad(c,curve(j,u,v),curve(j+1,u,v),curve(j+1,U,V),curve(j,U,V));
          }
          detail=-1;
          quad(c,curve(j,-r,0),curve(j+1,-r,0),curve(j+1,r,0),curve(j,r,0));
          detail=0;
        }
        box(x,y,z-.645,.104,.093,.428,edge);
        box(x,y,z-.3,.073,.066,.59,steel);
      }
      for(let i=0;i<8;i++){
        const x=top+i*length/7;
        box(x,y,zAt(x)+.12,.032,.05,.93,bronze);
      }
    }
    for(const y of [8.25,9.55]){
      for(const [x,x2,z] of [[25,a,.016],[b,38.5,G+.021]]){
        box((x+x2)/2,y,z-.103,x2-x,1.026,.103,'#797775');
        for(let j=0;j<13;j++)tile(x,y-.453+j*.071,x2,y-.442+j*.071,z+.003,'#4F514F');
        const ex=x<30?x2-.061:x+.005;
        tile(ex,y-.504,ex+.056,y+.504,z+.004,'#D4A454');
      }
    }
    if(zone==='main'){
      // Fixed 1.1 m glass guard on the upper floor edges; the boarding ends stay open.
      for(const y of [7.535,10.265]){
        box(31.75,y,.016,8.51,.045,1.032,pane);
        box(31.75,y,1.049,8.55,.068,.051,bronze);
        box(31.75,y,.017,8.52,.059,.079,edge);
        for(let j=0;j<=6;j++)box(27.5+8.5*j/6,y,.042,.024,.051,1.03,bronze);
      }
      box(36.025,8.9,.016,.046,2.733,1.036,pane);
      box(36.025,8.9,1.049,.067,2.768,.051,bronze);
      box(36.025,8.9,.016,.061,2.733,.093,edge);
      // Suspended panel over the west arrival, anchored to the walnut wall.
      for(const y of [8.31,9.49])box(25.705,y,2.881,.019,.019,.319,bronze);
      box(25.705,9.575,3.179,.032,2.807,.041,bronze);
      box(25.705,8.9,2.572,.086,1.752,.321,bronze);
      text('B1 푸드홀 ↓',25.654,8.9,2.734,1.689,.282,'W','#EFD2A0',navy);
    }else{
      C.ao(32.73,8.9,G,12.22,4.5,.65);
      for(const y of [8.31,9.49])box(38.181,y,G+2.894,.019,.019,1.58,bronze);
      box(38.181,8.9,G+2.572,.086,1.752,.333,bronze);
      text('영화관 ↑',38.23,8.9,G+2.734,1.69,.29,'E','#EFD2A0',navy);
      // Preliminary shutter tracks and a 0.50 m smoke baffle at the soffit.
      for(const y of [6.60,11.20]) {
        box(31.75,y,B+4.449,10.5,.106,.051,edge);
        box(31.75,y,B+3.949,10.5,.028,.50,pane);
        box(31.75,y,B+3.946,10.5,.032,.018,bronze);
      }
      for(const x of [26.5,37.0])box(x,8.9,B+4.447,.106,4.63,.054,edge);
      // The head of the up run must stay open. Extend the baffle over the
      // lower landing only; its glass is never placed across the boarding lane.
      box(37.,8.9,B+3.949,.028,4.63,.50,pane);
    }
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
        if(yf>Math.max(a,b))tile(x1,yf,x2,y2,G+.001,'#B8A68B');
        if(b<yf)tile(x2-.011,b,x2,y2,G+.001,'#B8A68B');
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
      box(x,3.728,G+1.636,1.42,.116,1.177,bronze);
      box(x,3.789,G+1.674,1.348,.038,1.102,'#0D141E');
      art('시간표_'+n+'.png',x,3.812,G+2.236,1.2,.675,'N');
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
      box((x1+x2)*.5,(y1+y2)*.5,B+4.5,x2-x1,y2-y1,.038,ivory);
    for(let i=0;i<12;i++)for(const y of [5.345,11.769]){
      const x=24.55+i*3.031;
      cyl(x,y,B+4.472,.107,.03,C.glow('#FFE2B1',i<5?1.4:i<8?1.2:1),10);
    }
  }
  if(isCinema){
    toilets(1,'low',P.main,50.5,46,60,57.5);
    toilets(2,'low',P.main,54,19,60,31);
    toilets(3,'high',P.upper,50.5,46,60,57.5);
    toilets(4,'main',P.main,29,38.5,46,42);
  }
  if(isCinema||isRoof)stairCore();
  lifts();
  if(isCinema)escalators('main');
  if(isGate){escalators('gate');gate();}
  flush();
  return audit;
}
