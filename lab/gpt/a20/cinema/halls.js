// AN'S CINEMA • R12. East x, north y, heights in metres.
// Every opening, stair profile, landing and section uses these plan coordinates.
function buildHalls(C) {
  const {THREE:T,box,bar,art,text,wall,obstacle,layer,tally,cyl,plane,glow,label}=C;
  const halls=C.halls=[],wheel=C.wheelchairSeats=[],metrics=C.hallMetrics=[];
  C.hallInterferences=[];
  // The alternate 3/4 auditorium view is part of the 1F cinema.
  // The 2F and 3F building sections still render the prior survey.
  const access1912=C.floor12===1;
  const gold='#B89B6A',bronze='#6E5233',brass='#8C6A43',black='#0B0B0D',navy='#1F2A44',
        wood='#5A3B26',steel='#6B6E72',fabric='#1A1A1C',body='#1E1F22',vent='#8A8D92',
        led=glow('#3FA9F5',.85),strip=glow('#FFB060',.15),lamp=glow('#FFF8EE',.6);
  const chairMat=C.mtl('#ffffff').clone(); chairMat.vertexColors=true;
  const shadow=(x,y,h,w,d,a=.63)=>C.ao(x,y,h,w,d,a);
  const lift=(c,t)=>new T.Color(c).multiplyScalar(t).getHex();
  const near=(v,l,r)=>l<=v && v<r;
  const opposite={N:'S',S:'N',W:'E',E:'W'},rotation={S:0,N:Math.PI,E:Math.PI/2,W:-Math.PI/2};
  // Booth rectangles are [west,east,south,north,floor,ceiling].
  const profiles=[
    null,
    {name:'IMAX',group:'main',x0:22.5,x1:46,y0:13,y1:36.4,base:0,top:13.4,
     carpet:'#2A1E22',acoustic:'#2C2724',lid:'#111111',seat:'#5B1F2B',back:lift('#5B1F2B',.76),
     screen:[24.50,24.7,6.7,20,11,'E'],projection:[46.3,24.7,5.95],booth:[46.3,49.7,20,30,4.5,7],
     doors:[['H1-IN','E',15.9,1.8],['H1-OUT','W',24.7,1.8]]},
    {name:'4D',group:'low',x0:22.5,x1:40,y0:42,y1:58,base:0,top:6.2,
     carpet:'#22252B',acoustic:'#26282C',lid:'#111111',seat:'#1E1E1E',back:'#1A1A1A',
     screen:[24.54,50,2.9,12,6.5,'E'],projection:[40,50,4.85],booth:[40,43.4,47,53,3.1,6.8],
     doors:[['D10','E',56,1.8],['H2-OUT','W',49.8,1.8]]},
    {name:'Recliner',group:'high',x0:22.5,x1:40,y0:42,y1:58,base:7,top:15,
     carpet:'#2B2420',acoustic:'#3A2E26',lid:'#151B2E',seat:'#7A5236',back:lift('#7A5236',.76),
     screen:[22.8,50,9.8,9,3.8,'E'],projection:[40,50,11.35],booth:[40.3,43.4,47,53,9.7,12.9],
     doors:[['H3-IN','E',44.12,1.8],['H3-OUT','W',48.3,1.8]]},
    {name:'Premium',group:'high',x0:50,x1:60,y0:15,y1:37.5,base:7,top:16,
     carpet:navy,acoustic:'#4A3020',lid:'#0E1222',seat:navy,back:lift(navy,.73),
     screen:[55,37.2,10.3,8.5,4.6,'S',25],projection:[55,15,14.35],booth:[51,59,12.8,15,13.2,16],
     doors:[['H4-IN','W',32.99,1.8],['H4-OUT','W',35.65,1.8],['H4S','S',55,1.8,10.75,'access']]}
  ];
  if(C.ground199){
    // One public exit per hall, both opening on the west return. There is
    // no opening through the northern fire separation behind Hall 2.
    profiles[1].y1=36.37;
    profiles[1].doors[1]=['H1-OUT','W',24.7,1.8];
    profiles[2].y0=41.6;
    profiles[2].doors[1]=['H2-OUT','W',49.8,1.8];

  }
  function block(x0,x1,y0,y1,b,t,c){
    if(x1>x0&&y1>y0&&t>b)return box((x0+x1)/2,(y0+y1)/2,b,x1-x0,y1-y0,t-b,c);
  }
  function offset(x,y,face){
    const a=rotation[face],u=Math.cos(a),v=Math.sin(a);
    return (s,q)=>[x+u*s+v*q,y+v*s-u*q];
  }
  // Individual chairs share a mould. X is depth, positive towards the backrest.
  // The rounded profile, dark lower edge, piping and small changes of value are in
  // vertex colours, so no separate draw is needed for armrests or head pads.
  function seatMould(id,p,distant=false,folded=false) {
    const P=[],K=[],cushion=p.seat, hi=lift(cushion,1.36);
    const recline=id===3, motion=id===2, lux=id===4;
    const width=[0,.82,.735,.79,.617][id], inner=width-(lux?.119:.183);
    const armCol=motion?'#26282C':id===1?'#1A1A1A':lift(cushion,.79);
    const colors=new Map();
    function point(a,c) {
      P.push(a[0],a[2],-a[1]);
      if(!colors.has(c))colors.set(c,new T.Color(c).convertSRGBToLinear());
      const k=colors.get(c), gain=a[3]??1; K.push(k.r*gain,k.g*gain,k.b*gain);
    }
    function tri(a,b,c,col) {point(a,col);point(b,col);point(c,col)}
    function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
    function cushionShell(rings,col,back=col,round=true) {
      let prev;
      for(const [h,X,Y,d,w,shade=1,cut=.043] of rings){
        const a=X-d/2,b=X+d/2,c=Y-w/2,d1=Y+w/2,r=Math.min(cut,d*.29,w*.24);
        const line=(round? [[a+r,c],[b-r,c],[b,c+r],[b,d1-r],[b-r,d1],[a+r,d1],[a,d1-r],[a,c+r]]
                         : [[a,c],[b,c],[b,d1],[a,d1]]).map(([x,y])=>[x,y,h,shade]);
        if(prev)for(let j=0;j<line.length;j++) {
          const j2=(j+1)%line.length;
          const rear=round? (j>0 && j<4) : j===1;
          quad(prev[j],prev[j2],line[j2],line[j],rear?back:col);
        }
        prev=line;
      }
      for(let j=1;j<prev.length-1;j++)tri(prev[0],prev[j],prev[j+1],col);
    }
    function solid(x,y,h,d,w,H,col,a=.52,b=1) {
      cushionShell([[h,x,y,d,w,a],[h+H,x,y,d,w,b]],col,col,false);
    }
    function toGeometry(){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(P,3));
      g.setAttribute('color',new T.Float32BufferAttribute(K,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length*2/3),2));
      g.computeVertexNormals();g.computeBoundingBox();
      return g;
    }
    const top=lux?1.05:motion?1.19:recline?1.12:1.09;
    const xb=recline?.39:lux?.291:.268;
    if(distant){
      // 18 triangles. Keep the row pitch, seat pad and a visibly raked back.
      // The long leather footrest has its own silhouette even at overview scale.
      const d=folded?.007:recline?-.617:motion?-.461:-.323,w=width*.462;
      const edge=y=>[[d,y,.025,.30],[d,y,.475,1.06],[.10,y,.475,.74],
        [xb-.12,y,top,1.23],[xb+.069,y,top,1.57],[.243,y,.025,.34]];
      let lo=edge(-w),hi=edge(w);
      for(let i=0;i<5;i++)quad(lo[i],lo[i+1],hi[i+1],hi[i],i===4?p.back:i===0?armCol:cushion);
      for(let [i,j,k] of [[0,1,2],[0,2,5],[5,2,4],[4,2,3]]){
        tri(lo[k],lo[j],lo[i],armCol);tri(hi[i],hi[j],hi[k],armCol);
      }
      return toGeometry();
    }
    // Under-seat support and cushion, seat top .475 above every landing.
    if(folded){
      solid(.165,0,.004,.233,width*.87,.036,bronze);
      for(let s of [-1,1])solid(.164,s*.193,.034,.107,.052,.36,black);
      solid(.132,0,.36,.169,width*.94,.053,bronze);
    }else solid(.01,0,.017,.392,width*.66,.342,black,.25,.85);
    if(motion)solid(-.285,0,.08,.37,width*.78,.052,'#3A3C40');
    if(recline){
      solid(-.274,0,.132,.282,inner*.52,.099,'#3A2E26');
      cushionShell([[.145,-.484,0,.31,inner-.03,.5],[.287,-.470,0,.355,inner,.85],
                    [.337,-.461,0,.307,inner-.04,1.13]],cushion);
    }
    if(folded)cushionShell([[.381,.039,0,.129,inner-.01,.74],[.826,.058,0,.117,inner,1.0],
                         [.856,.056,0,.092,inner-.025,1.35]],cushion);
    else cushionShell([[.325,-.050,0,.48,inner-.02,.53],[.427,-.067,0,.53,inner,1.15],
                       [.475,-.060,0,.469,inner-.052,1]],cushion);
    cushionShell([[.344,.178,0,.132,inner,.5],[.70,.217,0,.161,inner+.012,.87],
                  [top-.064,xb,0,.163,inner-.012,1.26],[top,xb+.003,0,.123,inner-.09,1.65]],cushion,p.back);
    cushionShell([[top-.261,xb-.11,0,.065,inner*.79,.84],[top-.077,xb-.083,0,.096,inner*.815,1.23],
                  [top-.048,xb-.072,0,.077,inner*.74,1.51]],hi);
    if(lux||motion)solid(xb+.076,0,top-.153,.016,inner-.074,.028,bronze,1,1.6);
    if(folded)return toGeometry();
    for(const side of [-1,1]){
      const ay=side*(width+inner)/4,aw=(width-inner)*.482;
      cushionShell([[.20,.01,ay,.337,aw,.44],[.583,-.02,ay,.55,aw,.85],
                    [.643,-.024,ay,.505,aw-.006,1.44]],armCol,armCol,false);
      if(motion){
        solid(.21,ay,.627,.188,aw*.94,.221,armCol);
        solid(.192,ay,.84,.162,aw*.91,.021,bronze);
      }
    }
    // A shared cup well in the padded divider on the person's right.
    if(lux||recline){
      const y=(width+inner)/4, r=lux?.027:.042;
      let prev,innerPrev;
      for(let k=0;k<=8;k++){
        const a=Math.PI*k/4,dx=Math.cos(a)*r,dy=Math.sin(a)*r;
        const curr=[-.175+dx,y+dy,.645],in1=[-.175+dx*.73,y+dy*.73,.645];
        if(k){quad(prev,curr,in1,innerPrev,gold);tri(innerPrev,in1,[-.175,y,.645],black)}
        prev=curr;innerPrev=in1;
      }
    }
    return toGeometry();
  }
  const moulds=profiles.map((p,i)=>i?seatMould(i,p):null);
  const farMoulds=profiles.map((p,i)=>i?seatMould(i,p,true):null);
  const flip=seatMould(4,profiles[4],false,true),farFlip=seatMould(4,profiles[4],true,true);
  function chair(id,x,y,h,row,k,companion=false){
    const mesh=new T.Mesh(companion?flip:moulds[id],chairMat);
    mesh.position.set(x,h,-y);
    if(id===4)mesh.rotation.y=-Math.PI/2;
    mesh.userData={cinemaSeat:id,row,number:k,companion,farGeo:companion?farFlip:farMoulds[id]};
    if(companion)delete mesh.userData.cinemaSeat;
    C.add(mesh);if(!companion&&row<=4)C.flicker(id,mesh);
    if(access1912&&companion&&id<=2)obstacle(x+.175,y,.404,.58);
    else if(id<=2)obstacle(x,y,.75,id===1?.82:.735);
    shadow(x,y,h,id===4?.82:id===3?1.80:1.36,id===4?1.13:1.25,.79);
    if(companion){tally('companion'+id);return}
    C.seats.push([id,x,y,h,row,k]);tally('seats'+id);
  }
  function bay(id,x,y,h){
    // Painted wheelchair pictogram, heading towards the screen.
    const w=id>=3?.90:1.4,d=id>=3?1.4:.90;
    wheel.push([id,x,y,h,w,d]);tally('wheelchair'+id);
    for(const s of [-1,1]){
      box(x,y+s*(d/2-.013),h+.004,w,.026,.004,gold);
      box(x+s*(w/2-.013),y,h+.004,.026,d,.004,gold);
    }
    const blue='#1F5AA6',ink='#FFFFFF', H=h+.014;
    box(x,y,h+.008,.55,.55,.003,blue);
    // Local top-down drawing, no platform-dependent glyphs.
    const mark=(u,v,u2,v2,t)=>{
      const a=Math.atan2(v2-v,u2-u);
      box(x+(u+u2)/2,y+(v+v2)/2,H,Math.hypot(v2-v,u2-u)+.007,t,.002,ink,a);
    };
    C.cyl(x-.061,y+.174,H,.046,.003,ink,10);
    mark(-.064,.108,-.043,-.044,.044);mark(-.06,.058,.048,.058,.035);
    mark(-.048,-.033,.077,-.033,.04);mark(.068,-.043,.129,-.159,.039);
    mark(.121,-.156,.175,-.133,.035);
    for(let i=0;i<8;i++){
      const a=1.99+.49*i,b=a+.49;
      mark(-.073+.125*Math.cos(a),-.079+.125*Math.sin(a),-.073+.125*Math.cos(b),-.079+.125*Math.sin(b),.032);
    }
  }


  // Hinges are measured in the plane of the jamb. Local +q always points
  // out of the auditorium. Static and animated leaves share the batch buffers.
  function swing(id,x,y,h,w,face,kind='hall',staff=false) {
    const xy=offset(x,y,face),a=rotation[face],H=staff?2.18:2.30;
    const frame=kind==='fire'?steel:brass,leaves=[];
    const solid=(u,q,b,W,D,Z,c)=>box(...xy(u,q),h+b,W,D,Z,c,a);
    for(const k of [-1,1])solid(k*(w/2+.034),0,0,.068,.20,H+.07,frame);
    solid(0,0,H,w+.136,.20,.07,frame);
    for(const k of staff?[1]:[-1,1]){
      const width=w/(staff?1:2),parts=[];
      const piece=(l,q,b,W,D,Z,c)=>{
        const m=solid(k*(w/2-l),q,b,W,D,Z,c);
        parts.push({m,l,q});
      };
      piece(width/2,0,.014,width-.014,.065,H-.024,kind==='fire'?steel:'#4A3020');
      if(kind==='fire'){
        piece(width/2,-.043,.91,width-.13,.044,.072,body);
        piece(width/2,-.067,.928,width-.18,.02,.035,vent);
        piece(.195,-.043,H-.128,.24,.026,.076,body);
      }else{
        piece(width/2,-.037,.146,width-.175,.018,H-.276,fabric);
        piece(width/2,.038,.145,width-.185,.016,H-.292,wood);
        for(const l of [.067,width-.067])piece(l,.042,.047,.013,.018,H-.094,brass);
        piece(width/2,.047,.054,width-.08,.014,.086,bronze);
      }
      for(const q of kind==='fire'?[.08]:[-.083,.083]){
        piece(width-.124,q,.875,.035,.035,.355,kind==='fire'?body:gold);
        for(const z of [.88,1.19])piece(width-.124,q*.66,z,.04,.05,.035,frame);
      }
      leaves.push({k,parts,width});
    }
    const d={id,x,y,h,w,face,kind,open:0,outward:true,leaves,staffOnly:staff,fireRated:kind==='fire',setOpen(t){
      t=this.open=Math.min(1,Math.max(t,0));
      for(const {k,parts} of leaves){
        const b=k*t*1.55;
        for(const {m,l,q} of parts){
          const loc=xy(k*w/2-k*l*Math.cos(b)+q*Math.sin(b),q*Math.cos(b)+k*l*Math.sin(b));
          m.position.x=loc[0];m.position.z=-loc[1];m.rotation.y=a+b;
          m.updateMatrix();m.userData.rewrite?.();
        }
      }
    }};
    C.doors.push(d);
    return d;
  }
  function exitSign(x,y,h,face){
    const xy=offset(x,y,face);
    box(x,y,h-.115,.532,.052,.23,body,rotation[face]);
    label('hallEgress',...xy(0,.029),h,.50,.20,face,(g,w,H)=>{
      g.scale(w/500,H/200);
      g.fillStyle='#009A44';g.fillRect(0,0,500,200);
      g.fillStyle='#FFFFFF';g.fillRect(189,15,126,170);
      g.fillStyle='#009A44';g.beginPath();g.arc(268,47,15,0,7);g.fill();
      const path=(colour,n,pts)=>{
        g.strokeStyle=colour;g.lineWidth=n;g.lineCap='round';g.lineJoin='round';
        g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
      };
      path('#009A44',15,[[203,96],[224,68],[256,77],[231,119],[267,133],[288,176]]);
      path('#009A44',14,[[231,119],[202,159],[169,159]]);
      path('#009A44',13,[[254,75],[274,99],[299,93]]);
      for(const q of [-1,1]){
        path('white',10,[[250+q*95,101],[250+q*180,101]]);
        path('white',10,[[250+q*130,71],[250+q*95,101],[250+q*130,131]]);
      }
    });
    tally('auditoriumExitSigns');
  }
  function evacuationMap(id,p,x,y,h,face){
    const xy=offset(x,y,face);
    box(x,y,h-.245,.645,.025,.49,brass,rotation[face]);
    label('hallEscape'+id,...xy(0,.016),h,.60,.45,face,(g,w,H)=>{
      g.scale(w/600,H/450);
      g.fillStyle='#F2F2F2';g.fillRect(0,0,600,450);
      g.fillStyle=navy;g.fillRect(0,0,600,69);
      g.fillStyle='#FFFFFF';g.font='bold 34px "Malgun Gothic", sans-serif';
      g.fillText(id+'관   피난 안내도',32,49);
      g.strokeStyle=navy;g.lineWidth=6;g.strokeRect(51,117,498,281);
      g.fillStyle=steel;
      for(let v=0;v<8;v++)for(let u=0;u<12;u++)g.fillRect(156+u*24,181+v*19,19,14);
      g.fillStyle=body;
      if(id===4)g.fillRect(151,122,298,14);else g.fillRect(56,166,12,186);
      p.doors.forEach(([name,F,v,width,z,kind],i)=>{
        const x=F==='W'?51:F==='E'?549:51+(v-p.x0)*498/(p.x1-p.x0);
        const y=F==='N'?117:F==='S'?398:398-(v-p.y0)*281/(p.y1-p.y0);
        g.fillStyle=kind==='access'&&!access1912?navy:'#009A44';
        g.fillRect(x-18,y-13,36,26);
        if(kind!=='access'||access1912){
          g.beginPath();g.strokeStyle='#009A44';g.lineWidth=8;
          g.moveTo(x<300?140:460,y<259?169:345);g.lineTo(x,y);g.stroke();
        }
      });
    });
    tally('auditoriumEvacMaps');
  }
  function returnStation(id,p){
    // R19.10 One shared five-bay unit. Ground cabinets sit in the two
    // recesses cut by cinema199. Their fronts are only 125 mm off the wall.
    const ground=id<=2;
    const [x,y,face]=ground?[20.255,id===1?26.7:47.5,'E']:[null,[49.64,34.3,'W'],[41.2,42.325,'N'],[25.54,42.38,'N'],[47.18,31.34,'N']][id];
    const xy=offset(x,y,face),h=p.base,a=rotation[face],w=1.70,d=.46,across=face==='W'||face==='E';
    const B=(u,v,z,W,D,H,c)=>box(...xy(u,v),h+z,W,D,H,c,a);
    const metal='#AEB0AD',tile='#242932',rim='#C4AA80',dark='#10151E';
    B(0,-.022,.026,w-.075,d-.065,.88,tile);
    B(0,.022,.012,w-.126,d-.05,.076,dark);
    B(0,0,.898,w,d,.042,metal);
    B(0,-.197,.928,w,.056,.473,tile);
    for(let k=0;k<=5;k++)B(-.825+.33*k,.186,.084,.012,.025,.81,rim);
    for(const [k,title] of ['음료','컵','얼음','팝콘통','일반'].entries()){
      const u=(k-2)*.33;
      B(u,.192,.091,.296,.021,.773,k%2?'#393D44':'#31353C');
      B(u,.206,.744,.115,.012,.022,metal);
      if(k===0||k===2){
        B(u,.023,.940,.267,.252,.009,'#595F65');
        for(let j=0;j<5;j++)B(u,.023+.04*(j-2),.95,.235,.012,.006,metal);
        if(!k)cyl(...xy(u,.024),h+.953,.034,.002,dark,12);
      }else if(k===1){
        cyl(...xy(u,.024),h+.94,.129,.009,rim,20);
        cyl(...xy(u,.024),h+.95,.106,.005,dark,20);
      }else B(u,.018,.941,.263,.248,.006,dark);
      C.label('cinema1910:bin:'+k,...xy(u,-.165),h+1.172,.311,.372,face,(g,W,H)=>{
        g.fillStyle=tile;g.fillRect(0,0,W,H);g.save();g.scale(W/100,H/120);
        const ink=k<3?'#ABE0E9':'#EBC78A';
        g.strokeStyle=ink;g.lineWidth=5;g.lineJoin='round';
        if(k===2){
          g.strokeRect(27,18,24,24);g.strokeRect(53,42,24,24);
        }else if(k===4){
          g.strokeRect(34,26,32,39);g.fillStyle=ink;g.fillRect(27,17,46,5);g.fillRect(43,11,14,5);
        }else{
          g.beginPath();g.moveTo(29,22);g.lineTo(71,22);g.lineTo(64,63);g.lineTo(36,63);g.closePath();g.stroke();
          if(k===3){for(let j=-1;j<2;j++){g.beginPath();g.arc(50+j*12,16,5,0,6.29);g.stroke()}}
          else if(k===0){g.fillStyle=ink;g.fillRect(38,44,24,12)}
          else{g.beginPath();g.moveTo(50,35);g.lineTo(54,10);g.lineTo(68,7);g.stroke()}
        }
        g.fillStyle='#F7F6EF';g.font='700 25px Pretendard,sans-serif';g.textAlign='center';g.fillText(title,50,101,91);g.restore();
      });
    }
    if(id<=2)obstacle(x,y,across?d:w,across?w:d);
    metrics[id].returnStation=[x,y,h];tally('returnStations');
  }
  function hallDoors(id,p){
    for(const [index,[name,face,v,w,h=p.base,kind='hall']] of p.doors.entries()){
      const x=face==='E'?p.x1:face==='W'?p.x0:v,y=face==='N'?p.y1:face==='S'?p.y0:v;
      const inner=opposite[face],xy=offset(x,y,face),a=rotation[face];
      const d=swing(name,x,y,h,w,face,kind);
      d.use=index===0?'in':index===1?'out':kind;
      d.publicUse=index<2;
      d.canExit1910=d.publicUse||(access1912&&kind==='access');
      metrics[id].doors.push({name,use:d.use,x,y,h,w});
      if(kind==='access'){
        if(access1912){
          // The projector slab is only 2.34 m above the landing. Mount
          // the outside plaque on the wall, east of the opening.
          box(...xy(1.68,.096),h+1.48,1.25,.020,.210,brass);
          text('휠체어 전용 출입구',...xy(1.68,.108),h+1.585,1.22,.18,face,'#FFFFFF',navy);
          exitSign(...xy(-.515,-.136),h+2.525,inner);
          // Keep the plate clear of the central surround cabinet.
          box(...xy(.70,-.108),h+2.376,.932,.074,.208,body);
          text('휠체어 출구 · EV',...xy(.70,-.148),h+2.48,.91,.18,inner,'#FFFFFF','#009A44');
          C.light(...xy(0,-.54),h,1.36,1.22,'#009A44',.08);
        }else{
          text('휠체어 전용',...xy(0,.121),h+2.44,.72,.17,face,'#FFFFFF',navy);
          text('EV',...xy(0,-.125),h+2.46,.46,.18,inner,'#FFFFFF',navy);
        }
        // Flat +10.75 landing. The return is beyond the east jamb.
        // A 1.60 m deep pocket opens west to the rear cross-aisle.
        const L=53.82,R=access1912?55.95:56.02,Y=16.74,t=.085;
        wall(L,Y,R+t/2,Y,h,2.40,fabric,t);
        wall(R,y+.07,R,Y-t/2,h,2.40,fabric,t);
        box((L+R)/2,Y,h+2.4,R-L+t,.093,.025,black);
        box((L+R)/2,Y-.047,h+.096,R-L,.01,.024,strip);
        text('←  휠체어석',54.92,Y-.045,h+1.31,.93,.17,'S',gold,navy);
        text(access1912?'휠체어 출구  →': 'EV  →',54.92,Y+.045,h+1.31,access1912?1.13:.68,.17,'N',gold,navy);
        metrics[id].accessTrap={opening:'W',x:[L,R],y:Y,clear:Y-t/2-y-.07,
          turning:[[55,15.88,1.5],[52.88,15.88,1.5],[52.88,17.68,1.5]]};
        tally('accessLightTraps');
        continue;
      }
      exitSign(...xy(0,-.136),h+2.516,inner);
      C.light(...xy(0,-.57),h,1.45,1.65,'#009A44',.08);
      // R19.10 Keep the full 1.5 m apron free. Acoustic returns run in
      // the plane of the wall; no dogleg in the public path.
      const fsg=face==='E'?1:-1;
      if(index===0){
       const sy=[0,17.48,54.46,45.61,31.62][id];
       box(...xy(0,.09),h+2.429,1.20,.056,.345,'#0B0D12',a);
       text(id+'관 입구',...xy(0,.122),h+2.60,1.10,.285,face,'#D9DDE2','#0B0D12');
       text(String(id),x+fsg*.094,sy,h+1.60,.60,.60,face,'#D9DDE2','#0B0D12');
       evacuationMap(id,p,x-fsg*.093,sy,h+1.48,inner);
       C.light(...xy(0,.57),h,1.03,1.41,'#FFC98A',.15);
       tally('portableEmergencyLights');
      }else{
       exitSign(...xy(0,.126),h+2.516,face);
       for(const s of [-1,1])text('출구',...xy(0,.117*s),h+2.765,.48,.156,s>0?face:inner,'#D9DDE2','#0B0D12');
       returnStation(id,p);
      }
    }
  }

  // Side walls lift away with the lid. The rear wall remains intact, with
  // actual apertures through both its skins and those of the adjoining booth.
  function enclosure(id,p){
    const {x0,x1,y0,y1,base,top,group}=p;
    const rear=id===4?'S':'E',screen=id===4?'N':'W',premium=id===4;
    const centre=p.projection[premium?0:1],height=p.projection[2];
    const openings=[
      [centre,.5,.4,'lens'],
      [centre+(premium?1.03:-.98),.3,.2,'observation']
    ];
    if(id===1)openings.push([centre+1.045,.5,.4,'lens']);
    metrics[id].ports=openings.map(([s,w,H,type])=>({type,w,H,x:premium?s:p.projection[0],y:premium?15:s,h:height}));
    function edge(face,start,end,pos,liftBy=0){
      const vertical=face==='E'||face==='W',sign=(face==='E'||face==='N')?1:-1;
      const pt=(s,q)=>vertical?[pos+sign*q,s]:[s,pos+sign*q];
      const rect=(l,r,b,t,q,d,c)=>{
        if(r-l<.0001||t-b<.0001)return;
        box(...pt((l+r)/2,q),b,vertical?d:r-l,vertical?r-l:d,t-b,c).userData.wall18=face;
      };
      const port=face===rear,film=face===screen;
      const slots=p.doors.filter(e=>e[1]===face&&near(e[2],start,end));
      const outer=slots.some(e=>!e[5]);
      const cut=(port||film)?top:base+4.575+liftBy;
      const skin=film?'#0A0A0A':p.acoustic;
      const holes=slots.map(([name,f,s,w,h=base])=>{const j=name==="H4-IN"?.040:.068;return [s-w/2-j,s+w/2+j,h,h+2.37]});
      if(port)for(const [s,w,H] of openings)holes.push([s-w/2,s+w/2,height-H/2,height+H/2]);
      // Sort a pair of 1-D edge sweeps so stacked door and port intervals
      // share jambs and neither the cladding nor joints can seal the opening.
      const pieces=(lo,hi,q,d,material,decorate=false)=>{
        let xs=Array.from(new Set([start,end,...holes.flatMap(h=>h.slice(0,2))])).sort((a,b)=>a-b);
        function draw(l,r,b,t){
          if(r-l<.0001||t-b<.0001)return;
          rect(l,r,b,t,q,d,material);
          if(b===base&&base===0&&t-b>.25)obstacle(...pt((l+r)/2,0),vertical?d:r-l,vertical?r-l:d);
          if(!decorate||film)return;
          const pitch=premium?.06:1.2;
          // Reveal lines are planes sharing the solid batch. Slicing the
          // grid per rectangle also leaves the projector glass unobscured.
          const first=Math.floor((l-start)/pitch)+1;
          for(let i=first;start+i*pitch<r-.009;i++){
            const s=start+i*pitch;
            plane(...pt(s,-.073),(b+t)/2,.02,t-b,opposite[face],C.mtl('#0A0A0A')).userData.wall18=face;
          }
          if(!premium)for(let z=base+2.4;z<t;z+=2.4)if(z>b+.009)
            plane(...pt((l+r)/2,-.075),z,r-l,.02,opposite[face],C.mtl('#0A0A0A')).userData.wall18=face;
          if(b===base)rect(l,r,b,b+.11,-.078,.022,black);
          if(C.ground199&&id<=2&&face!=='W'&&b<base+3.55){
            const code=(face==='S'&&id===1)?3:2.4
            if(b<base+code)rect(l,r,b,Math.min(t,base+code),.074,.007,'#1C1D21')
            if(t>base+code)rect(l,r,Math.max(b,base+code),Math.min(t,base+3.55),.074,.007,'#23252A')
            if(b===base)rect(l,r,b+.075,b+.101,.079,.002,glow('#FCE8CE',.42))
          }else if(outer&&b<base+2.9){
            rect(l,r,b,Math.min(t,base+2.92),.074,.015,'#2B2E3A');
            rect(l,r,base+2.72,base+2.92,.084,.014,'#4A3020');
          }
        }
        for(let i=1;i<xs.length;i++){
          const l=xs[i-1],r=xs[i];let y=lo;
          for(const [a,b,c,d] of holes.filter(a=>a[0]<r&&a[1]>l&&a[3]>lo&&a[2]<hi).sort((a,b)=>a[2]-b[2])){
            draw(l,r,y,c);y=Math.max(y,d);
          }
          draw(l,r,y,hi);
        }
      };
      pieces(base,cut,0,.14,skin,true);
      rect(start,end,cut-.018,cut+.002,0,.16,black);
      if(cut<top){
        layer(group+'Lid');pieces(cut,top,0,.14,skin,true);layer(group);
      }
      if(port){
        const [a,b,c,d,f,t]=p.booth;
        const gap=premium?0:a-pos,frame0=-.076,frame1=gap+.093;
        if(gap>.001){
          const origStart=start,origEnd=end;
          start=c;end=d;
          pieces(f,t,gap,.12,'#2E2F33');
          start=origStart;end=origEnd;
        }else if(t>top)rect(c,d,top,t,0,.14,'#2E2F33');
        for(const [s,w,H,type] of openings){
          const b=height-H/2,t=height+H/2;
          for(const k of [-1,1]){
            const j=s+k*(w/2+.025),z=height+k*(H/2+.025);
            rect(j-.025,j+.025,b-.05,t+.05,(frame0+frame1)/2,frame1-frame0,body);
            rect(s-w/2,s+w/2,z-.025,z+.025,(frame0+frame1)/2,frame1-frame0,body);
            rect(s-w/2,s+w/2,z-.005,z+.005,-.078,.004,steel);
          }
          rect(s-w/2,s+w/2,b,t,id===3?0:gap,.012,C.glass('#DCE6E8',.23));
          tally(type==='lens'?'lensWindows':'observationWindows');
        }
      }
    }
    edge('S',x0,x1,y0+(id===2&&!C.ground199?.063:0));
    edge('N',x0,x1,y1);
    for(const [face,x] of [['E',x1],['W',x0]]){
      if(premium){
        edge(face,y0+.07,18.8,x,2.60);
        edge(face,18.8,23.95,x,2.00);
        edge(face,23.95,28.55,x,1.15);
        edge(face,28.55,31.5,x,.58);
        edge(face,31.5,y1-.07,x);
      }else edge(face,y0+.07,y1-.07,x);
    }
    hallDoors(id,p);
    layer(group+'Lid');
    box((x0+x1)/2,(y0+y1)/2,top,x1-x0,y1-y0,.1,p.lid);
    layer(group);
  }

  function masking(id,p){
    const [x,y,h,w,H,f,r]=p.screen;
    const z0=h-H/2,z1=h+H/2;
    // Screen 2 is taller than its 6.20 m room: the full 6.50 panel returns
    // into a 350 mm recess. A black skirt hides its lowest strip.
    const surface=C.screen(id,...p.screen);
    if(id<4){
      const deep=id===3?.045:.095;
      for(const t of [-1,1]){
        if(id===1)box(x-deep,y+t*(w/2+.024),z0-.03,.14,.048,H+.065,black);
        else box(x-deep,y+t*(w/2+.075),z0-.03,.14,.15,H+.065,black);
        const curtain=id===3?'#3A2E26':'#111111';
        for(let i=0;i<(id<=2?1:id===3&&t<0?3:7);i++){
          const Y=y+t*(w/2+(id===1?-.058:.195)+.108*i);
          const hem=Math.max(z0-.42,p.base+.045);
          box(id===1?x-.074:x+.045+.032*(i%2),Y,hem,id===1?.069:.15,.103,Math.min(H+.375,p.top-hem-.035),
              i%2?curtain:lift(curtain,1.47),t*(i%2?.20:-.22));
        }
      }
      if(id!==2){
        box(x-deep,y,z1,.14,w+.30,.15,black);
        box(x-deep,y,z0-.15,.14,id===1?w+.096:w+.30,.15,black);
      }else{
        box(x-.074,y,z1,.14,w+.31,.05,black);
        box(x+.04,y,-.42,.05,w+.31,.43,black);
      }
      if(id===1){
        box(x-.045,y,.001,.16,w+.096,z0-.14,black);
        box(x+.10,y,.025,.40,w+.096,.107,black);
      }
      if(id<=2){
        obstacle(x+(id===1?.064:0),y,id===1?.483:.334,w+(id===1?.096:.53));
        for(const s of [-1,1])obstacle(x+.372,y+s*w*.34,.65,1.04)
        // Route traces follow each side of the screen and the real rear
        // passage, rather than passing through the screen or the seat bank.
        const k=id===1,exit=k?24.7:49.8;
        (C.screenRoutes1910||=[]).push(...[-1,1].map(side=>{
          if(access1912&&side===(k?-1:1)){
            // Stay on the level approach around the END of the handrail.
            // At the IMAX mask move 17 cm south to clear the bottom trim.
            const route=k?[[30.4,15.9],[33.985,15.9],[33.985,14.21],[31,14.21],
              [26.4,14.21],[25.2,14.04],[24.10,14.04],[23.555,14.04],[23.555,24.7],[21.42,24.7]]:
              [[29.66,56.0],[29.66,57.2],[25.40,57.2],[23.555,57.2],[23.555,49.8],[21.42,49.8]];
            return {hall:id,side,route};
          }
          const by=k?(side<0?13.86:35.55):(side<0?42.70:57.04);
          const Y=k?(side<0?15.86:33.48):(side<0?43.93:55.9);
          const lead=k?26.12:25.70;
          const route=[[lead,Y],[lead,by],[23.555,by],[23.555,exit],[21.42,exit]];
          return {hall:id,side,route}
        }))
      }

    }else{
      // 25 m radius, bowing approximately 36 cm towards the audience.
      const bend=t=>y-r+Math.sqrt(r*r-t*t);
      for(const s of [-1,1]){
        const x1=x+s*(w+.15)/2;
        box(x1,bend(w/2)-.012,z0-.15,.153,.115,H+.30,black,-s*.17);
        // Stack the left velvet return against the north wall, beyond
        // the entrance jamb. The curved frame still has its full width.
        for(let i=0;i<6;i++)
          box(x+s*(w*.5+.193+i*.076),s<0?37.257-.001*i:bend(w*.5)+.09-.019*i,p.base+.01,
              .091,.184,z1-p.base+.42,i%2?'#5E1F2A':lift('#5E1F2A',.57),s*(i%2?.4:-.4));
      }
      for(let i=0;i<16;i++){
        const a=(i/16-.5)*w,b=a+w/16,mid=(a+b)*.5;
        for(const z of [z0-.15,z1])box(x+mid,bend(mid)+.007,z,Math.hypot(b-a,bend(b)-bend(a))+.004,.10,.15,black,Math.atan2(bend(b)-bend(a),b-a));
      }
    }
    return surface;
  }

  function extinguisher(x,y,h,face){
    fireKit12(C).ext(x,y,h,face);
    tally('hallExtinguishers');
  }
  function rail(x,y,h,u,v,z,rise=1.09,metal=steel){
    const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)/1.74));
    for(const level of [rise,.42])bar(x,y,h+level,u,v,z+level,.023,metal,6);
    for(let i=0;i<=n;i++){
      const f=i/n;
      bar(x+(u-x)*f,y+(v-y)*f,h+(z-h)*f-.04,x+(u-x)*f,y+(v-y)*f,h+(z-h)*f+rise,.018,metal,6);
    }
  }
  // Each flight has at least 1.2 m clear BETWEEN the two handrails.
  const access=C.projectionAccess18={flights:[],walks:[],hatches:[]};
  function steelRun(x,y,X,Y,base,top,n){
    const length=Math.hypot(X-x,Y-y),step=length/n,rise=(top-base)/n;
    const u=(X-x)/length,v=(Y-y)/length,a=Math.atan2(v,u);
    const pt=(d,l=0)=>[x+d*u-l*v,y+d*v+l*u];
    for(const k of [-.632,.632]){
      bar(...pt(0,k),base-.035,...pt(length,k),top-.035,.055,steel,4);
      rail(...pt(0,k),base+rise,...pt(length-step,k),top,1.075);
      bar(...pt(length,k),top-.04,...pt(length,k),top+1.075,.018,steel,6);
      for(const level of [.42,1.075]){
        bar(...pt(length-step,k),top+level,...pt(length,k),top+level,.023,steel,6);
        for(const side of [-1,1]){
          const c=side<0?0:length, H=(side<0?base+rise:top)+level;
          let a=[...pt(c,k),H]
          for(let i=1;i<=5;i++){
            const t=i*Math.PI/5,p=[...pt(c+side*.065*Math.sin(t),k),H-.065*(1-Math.cos(t))]
            bar(...a,...p,.023,steel,6);a=p
          }
          bar(...pt(c,k),H-.145,...pt(c,k),H+.003,.025,steel,6)
        }
      }
    }
    for(let i=0;i<n;i++){
      const mid=(i+.5)*step,h=base+(i+1)*rise;
      box(...pt(mid),h-.045,step,1.30,.045,steel,a);
      for(const s of [.035,.067])box(...pt(i*step+s),h,.013,1.18,.004,'#404449',a);
    }
    access.flights.push({start:[x,y,base],end:[X,Y,top],width:1.218,n,step,rise});
    tally('projectionFlights');
  }
  function gallery(l,r,s,n,h){
    block(l,r,s,n,h-.105,h,'#5A5C60');
    access.walks.push([l,r,s,n,h]);
  }
  function hatch(id,x,y,h,t){
    const W=1.04,D=1.28;
    box(x,y,h-.094,W-.01,D-.01,.091,'#41464D');
    for(const k of [-1,1]){
      box(x+k*(W-.04)/2,y,h-.003,.03,D-.01,.006,steel);
      box(x,y+k*(D-.04)/2,h-.003,W-.07,.03,.006,steel);
      box(x+.36*k,y,h-.003,.036,.17,.005,black);
      box(x+.36*k,y,h+.002,.012,.145,.004,steel);
    }
    text('장비 반입',x,y,h+.005,.56,.13,'U',gold,body);
    // The lifting eye is attached to the beam directly above the hatch.
    box(x,y,t-.095,1.18,.14,.095,steel);
    box(x,y,t-.132,.194,.16,.038,body);
    for(let i=0;i<10;i++){
      const pt=i=>[x+.053*Math.sin(i*Math.PI/5),y,t-.18+.059*Math.cos(i*Math.PI/5)];
      bar(...pt(i),...pt(i+1),.013,brass,6);
    }
    access.hatches.push({id,x,y,h,width:W,depth:D,beam:t});
  }
  function staffGate(id,x,y,h,w,face){
    const d=swing('BOOTH-'+id,x,y,h,w,face,'fire',true);
    const xy=offset(x,y,face);
    const dir=id===1?-1:1;
    text('관계자 외 출입금지',...xy(0,.115*dir),h+1.66,.777,.157,dir>0?face:opposite[face],'#FFFFFF',body);
    text(id+'관 영사실',...xy(0,.116*dir),h+1.891,.63,.16,dir>0?face:opposite[face],gold,body);
    // Plates travel with the door as do its latch, closer and panic hardware.
    const kids=C.groups[profiles[id].group+(access1912&&id===4?'Lid':'')].children;
    for(const m of kids.slice(-2))d.leaves[0].parts.push({m,l:w/2,q:.115*dir,plate:true});
    if(dir<0){
      const open=d.setOpen;
      d.setOpen=function(t){
        open.call(this,t);
        for(const {m,plate} of this.leaves[0].parts)if(plate){m.rotation.y+=Math.PI;m.updateMatrix();m.userData.rewrite?.()}
      };
    }
    metrics[id].staffDoor=[x,y,h];tally('projectionFireDoors');
  }
  function serviceAccess(id,p){
    if(id===1){
      // R5 is free of stair treads at grade. The gallery turns north of
      // BOOTH-1, above the R7 cross-aisle and south of the core at y=40.
      gallery(48.605,49.925,30,38.55,4.5);
      gallery(43.91,49.925,38.55,39.83,4.5);
      for(const x of [48.635,49.90])rail(x,30.12,4.5,x,x<49?38.58:39.8,4.5,1.09);
      rail(48.635,38.58,4.5,43.88,38.58,4.5,1.09);
      rail(49.9,39.8,4.5,45.11,39.8,4.5,1.09);
      box(49.354,31.26,4.501,1.03,.029,.004,gold);
    }else if(id===2){
      // The two nine-riser flights turn inside the staff room. The gallery
      // crosses behind EV-R2, then runs west of the existing escape core.
      steelRun(53.75,59.31,56.30,59.31,0,1.55,9);
      gallery(56.30,57.59,58.66,61.30,1.55);
      rail(57.56,58.687,1.55,57.56,61.272,1.55);
      for(const v of [58.687,61.272])rail(56.30,v,1.55,57.56,v,1.55);
      steelRun(56.30,60.65,53.75,60.65,1.55,3.1,9);
      obstacle(55.67,59.98,3.84,2.64);
      gallery(43.85,53.75,60,61.30,3.1);
      gallery(43.85,45.17,53,60,3.1);
      rail(43.88,53,3.1,43.88,61.27,3.1,1.09);
      rail(43.88,61.27,3.1,53.75,61.27,3.1,1.09);
      rail(45.14,53,3.1,45.14,60.03,3.1,1.09);
      rail(45.14,60.03,3.1,53.75,60.03,3.1,1.09);
      gallery(43.4,45.95,47,53,3.1);
      for(const y of [47.03,52.97]){
        rail(45.11,y,3.1,45.92,y,3.1,1.09);
        rail(43.45,y,3.1,43.91,y,3.1,1.09);
      }
      rail(45.92,47,3.1,45.92,53,3.1,1.09);
      rack(45.385,49.94,3.1,'W');
      box(45.714,48.38,3.1,.32,1.11,1.85,body);
      for(const s of [-1,1]){
        const y=48.38+s*.235;
        cyl(45.5,y,3.15,.034,1.51,brass,8);
        bar(45.51,y,4.08,45.41,y,4.08,.045,steel,8);
        bar(45.415,y,4.08,45.397,y,4.08,.106,s<0?'#AB3B39':'#30799D',12);
      }
      text('4D   밸브',45.548,48.38,4.65,.82,.18,'W',gold,body);
      text('4D   서버',44.875,49.94,4.97,.52,.12,'W',gold,body);
      gallery(43.85,45.17,39.83,44.6,4.5);
      for(const x of [43.88,45.14])rail(x,39.83,4.5,x,44.6,4.5,1.09);
      steelRun(44.51,47,44.51,44.6,3.1,4.5,8);
      access.route=[[53.2,59.31,0],[53.75,59.31,0],[56.30,59.31,1.55],
        [57,59.31,1.55],[57,60.65,1.55],[56.30,60.65,1.55],[53.75,60.65,3.1],
        [44.51,60.65,3.1],[44.51,52.33,3.1],[44.51,47,3.1],[44.51,44.6,4.5],
        [44.51,39.19,4.5],[49.4,39.19,4.5],[49.4,30,4.5]];
    }else if(id===3){
      steelRun(45.28,47.44,45.28,51.64,7,9.7,16);
      gallery(44.63,45.93,47,47.44,7);
      gallery(43.4,45.93,51.64,53,9.7);
      rail(43.4,51.67,9.7,44.63,51.67,9.7);
      rail(43.4,52.98,9.7,45.95,52.98,9.7);
      box(44.63,47.96,7.95,.057,.94,.157,steel);
      text('관계자 외 출입금지',44.597,47.96,8.03,.92,.137,'W','#FFFFFF',body);
    }else{
      steelRun(52.47,12.94,50.63,12.94,10.75,11.975,7);
      gallery(49.29,50.63,12.29,14.95,11.975);
      rail(49.32,12.317,11.975,49.32,14.923,11.975);
      for(const y of [12.317,14.923])rail(49.32,y,11.975,50.63,y,11.975);
      steelRun(50.63,14.30,52.47,14.30,11.975,13.2,7);
      box(52.57,14.398,10.75,.105,.938,2.34,body);
      box(52.643,14.398,11.68,.043,.89,.19,steel);
      text('관계자 외 출입금지',52.668,14.398,11.775,.86,.141,'E','#FFFFFF',body);
    }
  }
  function projectorMachine(id,x,y,h,f){
    const face=id===4?'N':'W',xy=offset(x,y,face),a=rotation[face];
    const block=(u,q,b,w,d,H,c)=>box(...xy(u,-q),b,w,d,H,c,a);
    const axis=(q,r,R,c)=>bar(...xy(0,-q),h,...xy(0,-r),h,R,c,16);
    const table=h-.30;
    block(0,.90,f,.756,1.07,.085,steel);
    block(0,.90,f+.085,.674,.979,table-f-.146,body);
    block(0,.90,table-.061,.852,1.254,.061,steel);
    block(0,.90,table,.80,1.20,.573,body);
    block(0,.90,h+.273,.75,1.15,.027,'#3A3C40');
    block(0,.305,table+.028,.747,.034,.505,black);
    for(const s of [-1,1]){
      block(s*.397,.86,h-.18,.019,.82,.359,black);
      for(let j=0;j<9;j++)block(s*.408,.86,h-.173+.04*j,.009,.773,.018,'#3A3C40');
      block(s*.28,.90,h+.301,.034,.926,.014,steel);
    }
    for(let j=0;j<11;j++)block(0,.669+j*.043,h+.301,.455,.021,.008,black);
    block(0,1.509,h-.124,.468,.021,.242,black);
    block(.062,1.523,h-.075,.286,.009,.109,glow('#3FA9F5',.25));
    for(let i=0;i<4;i++)block(-.178+i*.041,1.524,h+.056,.02,.01,.019,i%2?gold:led);
    axis(.31,.218,.174,steel);axis(.218,.133,.149,black);
    axis(.131,.119,.149,vent);axis(.117,.093,.128,black);
    axis(.092,.087,.105,led);axis(.086,.08,.069,glow('#FFF8EE',1.1));
    shadow(...xy(0,-.87),f,1.80,1.69);
    tally('projectors');
  }
  function rack(x,y,f,face){
    const xy=offset(x,y,face),a=rotation[face];
    box(x,y,f,.6,1,2,body,a);
    for(let i=0;i<10;i++){
      box(...xy(0,.505),f+.105+i*.174,.518,.021,.149,'#3A3C40',a);
      box(...xy(.047,.52),f+.151+i*.174,.347,.018,.049,black,a);
      box(...xy(-.19,.526),f+.161+i*.174,.033,.018,.026,i%3?led:gold,a);
    }
    for(const s of [-1,1])box(...xy(s*.269,0),f+2,.018,.98,.015,steel,a);
    tally('projectionRacks');shadow(x,y,f,1.65,1.62);
  }
  function consoleDesk(id,x,y,f,face){
    const xy=offset(x,y,face),a=rotation[face],motion=id===2,w=motion?1.4:1.6,d=motion?.70:.60;
    for(const s of [-1,1])box(...xy(s*(w/2-.07),0),f,.07,d-.08,.74,steel,a);
    box(x,y,f+.74,w,d,.065,vent,a);
    box(...xy(0,-.138),f+.805,.082,.054,.348,steel,a);
    box(...xy(0,-.132),f+.967,.686,.047,.388,body,a);
    label(motion?'fxConsole':'boothConsole',...xy(0,-.106),f+1.16,.638,.34,face,(g,w,H)=>{
      g.fillStyle=navy;g.fillRect(0,0,w,H);
      g.fillStyle='#3FA9F5';g.fillRect(5,7,w-10,3);
      for(let i=0;i<12;i++){
        const v=H*(.1+.43*Math.sin(i*1.466)**2);
        g.fillStyle=i>9?gold:'#3FA9F5';
        g.fillRect(8+i*w*.078,H-v-9,w*.049,v);
      }
      g.fillStyle='#FFFFFF';g.font='bold 12px sans-serif';
      g.fillText(motion?'4D   •   FX  CONTROL':'DCP    /    PLAYBACK',8,25);
    });
    box(...xy(0,.126),f+.805,.469,.15,.023,body,a);
    for(let i=0;i<4;i++)box(...xy(-.01,.074+i*.031),f+.828,.407,.015,.004,steel,a);
    if(motion){
      for(let i=0;i<4;i++)for(let j=0;j<3;j++)box(...xy(.344+.078*i,.041+j*.069),f+.807,.052,.046,.028,(j+i)%3?led:gold,a);
      tally('fxConsoles');
    }
    const chair=xy(0,.65);
    cyl(...chair,f,.21,.041,body,8);
    cyl(...chair,f+.041,.043,.386,steel,8);
    box(...chair,f+.426,.43,.427,.071,body,a);
    box(...xy(0,.866),f+.446,.437,.065,.423,body,a);
    shadow(x,y,f,1.71,1.78);
    tally('projectionDesks');tally('projectionChairs');
  }
  function projector(id,p){
    const [a,b,c,d,f,t]=p.booth,[x,y,h]=p.projection;
    const ac='#2E2F33',deck='#5A5C60',lid='#3A3C40';
    const panel=(l,r,s,n)=>block(l,r,s,n,f,t,ac);
    // In the 1F high cut the projection booth lifts with the ceiling
    // so the H4S refuge and elevator apron are visible from above.
    const liftBooth=access1912&&id===4;
    layer(p.group+((C.ground199&&id<=2)||liftBooth?'Lid':''));
    if(id===4){
      // A real floor opening over the west end of the EV landing.
      block(52.47,b,c,d,f-.11,f,deck);
      panel(52.47,b,c,c+.12);
      panel(b-.055,b+.055,c+.12,d-.07);
      panel(53.51,53.63,c+.12,14.0);
      block(53.51,53.63,14,14.9,f+2.18,t,ac);
      staffGate(id,53.57,14.45,f,.90,'W');
      rack(58.50,13.48,f,'N');
      consoleDesk(id,57.07,13.46,f,'N');
      extinguisher(54.75,12.92,f,'N');
    }else{
      if(id<=2){
        const [X,Y]=id===1?[48.11,27.73]:[41.96,51.88];
        block(a,X-.52,c,d,f-.095,f,deck);block(X+.52,b,c,d,f-.095,f,deck);
        block(X-.52,X+.52,c,Y-.64,f-.095,f,deck);
        block(X-.52,X+.52,Y+.64,d,f-.095,f,deck);
        hatch(id,X,Y,f,t);
      }else block(a,b,c,d,f-.095,f,deck);
      panel(a+.055,b,c-.055,c+.055);
      if(id===1){
        block(b,49.93,29.14,d,f-.095,f,deck);
        panel(b-.055,b+.055,c+.055,29.14);
        panel(b-.055,49.94,29.08,29.2);
        panel(49.88,49.98,29.2,30.05);
        panel(a+.055,48.95,d-.055,d+.055);
        panel(49.85,49.88,d-.055,d+.055);
        block(48.95,49.85,d-.055,d+.055,f+2.18,t,ac);
        staffGate(id,49.4,30,f,.9,'S');
      }else{
        panel(a+.055,b,d-.055,d+.055);
        panel(b-.055,b+.055,c+.055,51.88);
        panel(b-.055,b+.055,52.78,d-.055);
        block(b-.055,b+.055,51.88,52.78,f+2.18,t,ac);
        staffGate(id,b,52.33,f,.90,'E');
      }
      for(let i=.6;a+i<b-.1;i+=.6){
        box(a+i,c+.057,f,.011,.006,t-f,body);
        if(a+i<(id===1?48.94:b-.1))box(a+i,d-.057,f,.011,.006,t-f,body);
      }
      for(const z of [1.2,2.4])if(f+z<t-.03)box((a+b)/2,c+.058,f+z,b-a-.16,.007,.013,body);
      rack(b-.57,c+.523,f,'W');
      consoleDesk(id,a+.436,c+1.043,f,'E');
      extinguisher(a+.52,d-.056,f,'S');
      if(id===1){
        projectorMachine(id,x,y+1.045,h,f);
        // A cable raceway feeds both projection plinths from the rack.
        box(49.412,24.07,f+.004,.103,6.08,.032,steel);
        for(const v of [y,y+1.045])box(48.60,v,f+.004,1.61,.097,.032,steel);
      }
      for(const [s,n] of id===1?[[c+.32,29.06]]:[[c+.31,d-.42]])block(b-.5,b-.1,s,n,t-.405,t-.005,vent);
    }
    projectorMachine(id,id===3?a:x,y,h,f);
    if(id===4)block(a+.2,b-.2,c+.132,c+.532,t-.406,t-.006,vent);
    const [dx,dy]=id===4?[58.54,c+.346]:[b-.3,c+.585];
    // Pressed seams and inspection bands identify the suspended extract run.
    if(id===4){
      for(let u=a+.36;u<b-.1;u+=.92)box(u,c+.334,t-.414,.025,.414,.423,steel);
    }else{
      for(let v=c+.493;v<(id===1?29.04:d-.42);v+=1.08)box(b-.30,v,t-.414,.414,.025,.422,steel);
    }
    box(dx,dy,t-.423,.359,.35,.018,body);
    for(let i=0;i<7;i++)box(dx,dy-.146+.048*i,t-.432,.343,.021,.01,steel);
    cyl(dx+(id===4?-.416:0),dy+(id===4?0:.58),t-.449,.055,.047,'#F2F2F2',10);
    tally('projectionHeatDetectors');tally('projectionDucts');
    C.light((a+b)/2,(c+d)/2,f,b-a,d-c,'#FFD9A8',.16);
    // The booth is above the circulation ceiling. The old staff
    // mezzanine ran beyond the new firewall into the department store.
    if(liftBooth)layer(p.group);
    if(!C.ground199||id>2)serviceAccess(id,p);
    layer(p.group+'Lid');
    block(id===4?52.47:a,b,c,d,t,t+.063,lid);
    if(id===1)block(b,49.97,29.14,d,t,t+.063,lid);
    box((a+b)/2,(c+d)/2,t-.029,id===4?1.55:.185,id===4?.185:1.55,.029,glow('#FFF8EE',.52));
    layer(p.group);
    tally('projectionRooms');
  }


  function surround(id,p){
    const {x0,x1,y0,y1,base,top}=p;
    function speaker(x,y,z,face,sub=false){
      const xy=offset(x,y,face),a=rotation[face];
      const w=sub?1.04:.40,H=sub?.61:.6,d=sub?.57:.25;
      box(x,y,z,w,d,H,black,a);
      box(...xy(0,d/2),z+.023,w-.035,.014,H-.046,body,a);
      for(const [at,dh,r] of sub?[[-.232,.309,.225],[.232,.309,.225]]:[[0,.211,.147],[0,.457,.063]]){
        bar(...xy(at,d/2+.005),z+dh,...xy(at,d/2+.017),z+dh,r,black,10);
        bar(...xy(at,d/2+.017),z+dh,...xy(at,d/2+.029),z+dh,r*.45,'#26282C',8);
      }
      if(!sub)box(...xy(0,-d/2-.025),z+.112,.215,.071,.348,steel,a);
      else shadow(x,y,z,1.58,.98);
      tally(sub?'subwoofers':'surroundSpeakers');
    }
    let side=0;
    for(const k of [-1,1]){
      const L=id===4?y1-y0:x1-x0,n=Math.round(L/3.5);
      for(let i=0;i<n;i++){
        const along=(L-(n-1)*3.5)/2+i*3.5;
        if(id===4)speaker(k<0?x0+.254:x1-.254,y0+along,base+3.62+Math.max(0,(13-along)*.061),k<0?'E':'W');
        else speaker(x0+along,k<0?y0+.254:y1-.254,base+3.55+along*.026,k<0?'N':'S');
        side++;
      }
      if(id===4)speaker(55+k*2.91,36.463,base+.013,'S',true);
      else speaker(p.screen[0]+.372,p.screen[1]+k*p.screen[3]*.34,base+.014,'E',true);
    }
    for(const k of [-1,0,1]){
      if(id===4)speaker(55+k*3.42,15.254,k===0?13.36:13.525,'N');
      else speaker(x1-.254,p.projection[1]+k*(id===1?6.04:4.62),base+3.55,'W');
    }
    metrics[id].speakers={side,rear:3,sub:2};
    if(id===2){
      for(let j=0;j<6;j++){
        const y=45.15+1.94*j;
        box(24.565,y,.021,.33,.415,.263,body);obstacle(24.616,y,.45,.42);
        bar(24.725,y,.143,24.767,y,.143,.107,steel,10);
        bar(24.767,y,.143,24.779,y,.143,.082,black,10);
        bar(24.771,y,.177,24.829,y,.189,.023,brass,8);
        tally('motionJets');
      }
      for(let y of [42.206,57.822])for(let x of [27,30.5,34]){
        const s=y<50?1:-1;
        const bottom=access1912&&s<0?2.44:1.20;
        box(x,y,bottom,.36,.153,.205,body);
        for(let i=0;i<3;i++)bar(x-.105+i*.105,y,bottom+.10,x-.105+i*.105,y+s*.086,bottom+.10,.032,steel,8);
        tally('motionSideJets');
      }
      layer('lowLid');
      for(const x of [28.13,34.28])for(const y of [46.68,53.32]){
        box(x,y,top-.20,.40,.30,.20,body);
        for(let k of [-1,1])cyl(x+.094*k,y,top-.245,.043,.053,steel,8);
        tally('fogNozzles');
      }
      layer('low');
    }
  }
  function hallSafety(id,p){
    const {base,top,x0,x1,y0,y1,group}=p,white='#F2F2F2';
    const units=[null,
      [[45.925,17.4,'W'],[45.925,32,'W'],[22.575,17.15,'E'],[22.575,32.05,'E'],[32.82,36.325,'S'],[32.82,13.075,'N',.60]],
      [[39.925,54.4,'W'],[39.925,45.6,'W'],[22.575,46.06,'E'],[22.575,53.76,'E']],
      [[39.925,42.58,'W'],[39.925,57.4,'W'],[22.575,45.23,'E'],[24.82,57.925,'S']],
      [[50.075,34.41,'E'],[59.925,32.87,'W'],[51.95,15.075,'N',10.75]]
    ][id];
    for(const [x,y,face,h=base] of units)extinguisher(x,y,h,face);
    if(id===2)fireKit12(C).cab(39.925,52.2,base,'W');
    if(id===3)fireKit12(C).cab(25.78,57.925,base,'S');
    if(id===4)fireKit12(C).cab(59.925,17.63,10.75,'W');
    if(id===1){
      for(const s of [-1,1]){
        const y=s<0?13.235:36.165;
        // Uprights belong to the room, so the two assemblies keep a
        // visible mounting when the removable top side panels are off.
        box(32.05,s<0?13.102:36.298,4.572,.48,.063,3.652,p.acoustic);
        box(36.4,s<0?13.102:36.298,4.572,.19,.063,5.57,p.acoustic);
        box(32.05,y,7.8,.48,.31,.40,steel);
        bar(32.05,y,8,32.05,y-s*.36,7.83,.087,'#B3202A',8);
        box(36.4,y,9.92,.16,.31,.16,body);
        bar(36.4,y,10,36.4,y-s*.177,10,.054,steel,8);
        tally('hallWaterMonitors');tally('hallBeamDetectorHeads');
      }
    }
    layer(group+'Lid');
    if(id!==1){
      const nx=Math.ceil((x1-x0)/3.2),ny=Math.ceil((y1-y0)/3.2);
      for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
        const x=x0+(i+.5)*(x1-x0)/nx,y=y0+(j+.5)*(y1-y0)/ny;
        cyl(x,y,top-.029,.04,.024,white,8);
        cyl(x,y,top-.061,.017,.035,gold,6);
        tally('hallSprinklers');
      }
      for(let i=0;i<2;i++){
        cyl((x0+x1)/2+.3,y0+(.24+.52*i)*(y1-y0),top-.054,.055,.04,white,8);
        tally('hallSmokeDetectors');
      }
    }
    for(const s of [-1,1]){
      const n=id===1||id===4?3:2;
      for(let i=0;i<n;i++){
        const x=id===4?55+s*3.46:x0+(i+.5)*(x1-x0)/n;
        const y=id===4?y0+(i+.5)*(y1-y0)/n:(y0+y1)/2+s*((y1-y0)/2-2);
        box(x,y,top-.035,.15,.15,.028,'#EDEDED');
        tally('hallEmergencyLights');
      }
      for(const dx of id===1?[-5,5]:[0]){
        const x=(x0+x1)/2+dx,y=(y0+y1)/2+s*(y1-y0)*.28;
        box(x,y,top-.055,.60,.60,.048,body);
        for(let j=0;j<8;j++)box(x,y-.251+.072*j,top-.062,.562,.026,.016,steel);
        tally('hallSmokeGrilles');
      }
    }
    layer(group);
  }

  // The floor wash, side coves and downlights use one linear brightness
  // value per hall. A single position/colour buffer holds the radial pools.
  // The only scene lights in the room are the host's film spotlights.
  const dimmers=[];
  C.hallDim=(id,value)=>{
    const m=dimmers[id];
    if(!m)return;
    const b=metrics[id].house=Math.max(.05,Math.min(.4,value));
    m.color.setRGB(b,b,b);
  };
  function houseLights(id,p){
    const {base,top,x0,x1,y0,y1,group}=p;
    const m=dimmers[id]=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,
      blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
    const warm=new T.Color('#FFD9A8').convertSRGBToLinear();
    let P=[],K=[];
    function point(x,y,h,b){P.push(x,h,-y);K.push(warm.r*b,warm.g*b,warm.b*b)}
    function disc(x,y,h,r,k,outer=0,n=9){
      for(let i=0;i<n;i++){
        const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;
        point(x,y,h,k);point(x+r*Math.cos(a),y+r*Math.sin(a),h,outer);point(x+r*Math.cos(b),y+r*Math.sin(b),h,outer);
      }
    }
    function band(x,y,u,v,h,w,k){
      const a=Math.atan2(v-y,u-x),dx=w*Math.sin(a),dy=-w*Math.cos(a);
      point(x,y,h,k);point(u,v,h,k);point(u+dx,v+dy,h,0);
      point(u+dx,v+dy,h,0);point(x+dx,y+dy,h,0);point(x,y,h,k);
    }
    function push(name){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(P,3));
      g.setAttribute('color',new T.Float32BufferAttribute(K,3));
      g.computeBoundingSphere();
      const o=new T.Mesh(g,m);
      o.name=name+' '+id;
      C.add(o,true);P=[];K=[];
    }
    for(const s of [-1,1]){
      const x=s<0?x0+.102:x1-.102,y=s<0?y0+.102:y1-.102;
      if(id===4){
        band(x,y0+.1,x,y1-.1,base+4.45,-s*.135,.92);
        band(x,y0+.1,x,y1-.1,base+4.45,-s*.545,.076);
      }else{
        band(x0+.16,y,x1-.16,y,base+4.436,s*.138,.92);
        band(x0+.16,y,x1-.16,y,base+4.436,s*.53,.076);
      }
    }
    for(const [s,x,y,h,row,k] of C.seats)if(s===id&&k%2===1)
      disc(id===4?x+.304:x-.28,id===4?y+.13:y+.381,h+.017,id===4?.611:.793,.047,0,7);
    for(const s of [-1,1]){
      if(id===4)for(let y=16.7;y<35.9;y+=1.1)disc(55+s*3.43,y,C.hall4Height(55+s*3.43,y)+.022,.598,.11,0,8);
      else for(let x=x0+2;x<x1-1;x+=1.36){
        const y=(y0+y1)/2+s*([0,8.8,5.95,5.5][id]);
        disc(x,y,C['hall'+id+'Height'](x,y)+.025,.695,.106,0,8);
      }
    }
    push('House lighting');
    layer(group+'Lid');
    for(const s of [-1,1]){
      const x=s<0?x0+.084:x1-.084,y=s<0?y0+.085:y1-.085;
      band(x,y0+.08,x,y1-.08,top-.07,-s*.5,.74);
      band(x0+.08,y,x1-.08,y,top-.07,s*.5,.74);
    }
    if(id!==1){
      const nx=Math.floor((x1-x0)/3),ny=Math.floor((y1-y0)/3);
      for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
        const x=(x0+x1)/2+3*(i-(nx-1)/2),y=(y0+y1)/2+3*(j-(ny-1)/2);
        disc(x,y,top-.021,.06,1.64,1.13,8);
        disc(x,y,top-.017,.386,.219,0,8);
        tally('houseDownlights');
      }
    }
    if(id===4){
      let seed=419;
      const rand=()=>((seed=seed*16807%2147483647)/2147483647);
      for(let i=0;i<300;i++){
        const x=x0+.1+rand()*(x1-x0-.2),y=y0+.1+rand()*(y1-y0-.2),r=.011+.018*rand(),b=.25+rand();
        point(x-r,y-r,top-.005,b);point(x+r,y-r,top-.005,b);point(x,y+r,top-.005,b);
      }
      tally('premiumStars',300);
    }
    push('House ceiling');
    layer(group);
    C.hallDim(id,.4);
  }


  // Row-end labels are lit on both the aisle face and the top of the arm.
  function rowMarker(id,x,y,h,row,k) {
    const face=id===4?(k===1?'E':'W'):(k===1?'N':'S');
    const s=String.fromCharCode(65+row),xy=offset(x,y,face),a=rotation[face];
    box(x,y,h+.011,.158,.034,.57,body,a);
    box(...xy(0,.023),h+.415,.102,.012,.102,bronze,a);
    text(s,...xy(0,.032),h+.466,.08,.08,face,'#FFF8EE',null);
    text(s,...xy(0,-.02),h+.588,.081,.08,'U','#FFF8EE',null);
    box(...xy(0,.022),h+.12,.1,.013,.06,lamp,a);
    C.light(...xy(0,.128),h,.5,.5,'#FFF8EE',.06);
    tally('rowLights');
  }
  function stepLight(x,y,h,face) {
    const xy=offset(x,y,face);
    box(x,y,h,.121,.039,.2,body,rotation[face]);
    box(...xy(0,.023),h+.12,.10,.009,.06,lamp,rotation[face]);
    tally('aisleLights');
  }

  function seatsFacingWest(id,p){
    const is1=id===1,is2=id===2,is3=id===3;
    const base=p.base,carpet=p.carpet,first=is1?26.80:is2?26:28.6;
    const pitch=is3?2:1.5,rows=is1?7:is2?5:6,step=is3?.165:.15;
    const centre=is1?24.7:is2?49.9:50;
    const half=is1?8.1:is2?5.3:4.9,aisle=is1?1.4:is2?1.35:1.275;
    const split=is1?3:is2?2:6,gap=is1?2.90:is2?2.48:0;
    const frontOf=r=>first+r*pitch+(r>=split?gap:0);
    const end=is3?39.92:frontOf(rows),final=base+(rows-1)*step*2;
    const sideTreads=[],cross0=first+split*pitch,cross1=cross0+gap;
    const level=base+2*step*(split-1),eastern=is1?43.4:is2?38.10:end;
    const stage=(x,y,X,Y,h)=>block(x,X,y,Y,base,h,carpet);
    for(let row=0;row<rows;row++){
      const front=frontOf(row),h=base+step*2*row;
      const behind=row===rows-1?end:front+pitch;
      if(is3&&row===4){
        // A pocket in the last two rows meets the platform lift at F.
        const turn=access1912?46.44:centre-half;
        if(access1912){
          stage(front,centre-half,36.63,turn,h);
          stage(36.63,45.10,37.812,turn,final);
        }
        stage(front,turn,37.812,49.99,h);
        stage(front,49.99,behind,centre+half,h);
        stage(37.812,centre-half,behind,49.99,final);
      }else if(is3&&row===5){
        stage(front,access1912?45.10:45.5,behind,access1912?54.90:54.5,h);
      }else stage(front,centre-half,behind,centre+half,h);
      const changeE=access1912&&is3&&row===4,changeF=access1912&&is3&&row===5;
      // E1 moves to F6. Four slimmer 260 mm tables keep pairs on E.
      const count=changeE?9:changeF?6:(row===rows-1)?(is1?15:is2?9:5):(is1?18:is2?12:10);
      const x=front+(is1?1.04:is2?1.01:row===5?.79:1.225);
      for(let j=0;j<count;j++){
        const offset=is3&&row===5?5+j:j;
        const y=changeE?46.86+.80*j+.28*Math.floor(j/2):changeF?50.41+.80*j:
          is3&&row===5?50.37+.8*j+.25*Math.floor((j+1)/2):centre+(is1?(j-(count-1)/2)*.86:
          is2?(j-(count-1)/2)*.773+(Math.floor(j/4)-1)*.417:
               -4.5+.80*offset+.45*Math.floor(offset/2));
        const xx=is3&&row===4&&j<5?37.296:x;
        chair(id,xx,y,h,row+1,j+1);
        if(j===0&&!changeE||j===count-1){
          const sign=j===0?-1:1;
          rowMarker(id,xx-.125,y+sign*(is1?.435:is2?.392:.419),h,row,sign);
        }
        if(changeE&&j%2===1){
          box(xx-.054,y+.54,h,.252,.19,.576,'#3A2E26');
          box(xx-.14,y+.54,h+.576,.568,.26,.055,wood);
          box(xx-.14,y+.54,h+.632,.516,.22,.006,lift(wood,1.24));
        }else if(!changeE&&is3&&row!==5&&offset%2===1&&offset!==9){
          box(xx-.054,y+.625,h,.252,.27,.576,'#3A2E26');
          box(xx-.14,y+.625,h+.576,.568,.405,.055,wood);
          box(xx-.14,y+.625,h+.632,.516,.351,.006,lift(wood,1.24));
        }
        if(is2&&j%4===0){
          const n=Math.min(4,count-j);
          box(xx-.09,y+.773*(n-1)/2,h,.58,.773*n-.07,.142,body);
          box(xx-.388,y+.773*(n-1)/2,h+.092,.018,.773*n-.18,.015,bronze);
        }
      }
      for(const side of [-1,1]){
       if(changeF||is3&&(row===rows-1||changeE)&&side===-1)continue;
       const A=front+pitch*.61,B=Math.min(behind-.055,A+.47);
       const y=centre+side*(half-.029);
       if(B>A+.15)rail(A,y,h,B,y,h,1.035,bronze)
      }
      if(is3)box(front+.027,centre,h+(changeF?.002:.01),.044,half*2-.18,changeF?.005:.016,strip);
      if(row===0)continue;
      const a=row===split?cross1-.66:front-pitch+.65,b=front+.071;
      sideTreads.push([a,(a+b)/2,h-step,1],[(a+b)/2,row===rows-1?end:
        row===split-1?cross1-.66:front+.65,h,1]);
    }
    if(!is3){
      const n=(rows-1)*2,d=(eastern-end)/n;
      for(let i=0;i<n;i++)sideTreads.push([end+d*i,end+d*(i+1),final-step*i,-1]);
      stage(cross0,centre-half,cross1,centre+half,level);
      for(const s of [-1,1])box(s<0?cross0+.056:cross1-.056,centre,level+.003,.019,2*half,.005,brass);
    }
    const rampSide=is1?-1:1;
    const rampY=is1?14.21:access1912?57.20:57.22,rampWidth=is1?1.64:access1912?1.30:1.25;
    const exitX=is1?26.10:25.40,exitCross=is1?33.30:cross0,exitRun=exitCross-exitX;
    const exitHeight=x=>level*(x-exitX)/exitRun;
    const rampX=is1?34.71:31.13,rampEnd=is1?42.61:37.58;
    const rampTop=(x)=>Math.min(level,level*(rampEnd-x)/(rampEnd-rampX));
    const hAt=(x,y)=>{
      if(is3){
        if(access1912&&near(x,36.63,end)&&near(y,45.10,46.44))return final;
        if(access1912&&near(x,38.60,end)&&near(y,54.50,54.90))return final;
        if(x>=38.23&&y<54.5&&y>=45.5&&x<end)return final;
        if(x>=38.23&&(y<45.5||y>54.5)&&!(x<38.31&&y>=43.65&&y<45.1))return base;
        if(x>=37.812&&x<=end&&near(y,45.10,49.99))return final;
        if(near(x,36.63,38.31)&&near(y,43.65,45.1))return metrics[3].platformLift?.height??final;
        if(near(y,56.175,57.60)&&near(x,34.0,37.59))return 7.99-step*Math.max(0,Math.floor((x-35.25)/.39));
      }
      if(access1912&&!is3&&x>=exitX&&x<=exitCross&&Math.abs(y-rampY)<=rampWidth/2+1e-8)return exitHeight(x);
      if(access1912&&!is3&&x>=cross0&&x<=rampEnd){
        if(Math.abs(y-rampY)<=rampWidth/2+1e-8)return rampTop(x);
        if(x<=rampX&&Math.sign(y-centre)===rampSide&&Math.abs(y-centre)<=Math.abs(rampY-centre)&&
          Math.abs(y-centre)>=half+aisle-1e-8)return level;
      }else if(!is3&&near(x,cross0,rampEnd)){
        if(Math.abs(y-rampY)<rampWidth/2)return rampTop(x);
        if(x<=rampX&&Math.sign(y-centre)===rampSide&&Math.abs(y-centre)<=Math.abs(rampY-centre))return level;
      }
      if(Math.abs(y-centre)<half){
        if(x<first||x>=end)return base;
        if(near(x,cross0,cross1))return level;
        return base+2*step*Math.min(rows-1,Math.floor((x-first-(x>=cross1?gap:0)+1e-8)/pitch));
      }
      if(Math.abs(y-centre)>=half+aisle)return base;
      for(const [a,b,H] of sideTreads)if(near(x,a,b))return H;
      return base;
    };
    C['hall'+id+'Height']=hAt;
    for(const s of [-1,1]){
      const ay=centre+s*(half+aisle/2);
      const edge=centre+s*(half+aisle-(access1912&&is2&&s>0?.064:.015));
      let i=0;
      for(const [a,b,h,dir] of sideTreads){
        const stop=is3?Math.min(b,s===-1?36.63:38.31):b;
        if(a>=stop)continue;
        stage(a,ay-aisle/2,stop,ay+aisle/2,h);
        const nose=dir===1?a+.024:stop-.024;
        box(nose,ay+s*(aisle/2-.34),h+.002,.02,.6,.01,strip);
        if(i++%3===0)stepLight(nose,edge-s*.065,h,s>0?'S':'N');
      }
      const banister=(a,b,h1,h2)=>{
        if(a>=b)return;
        bar(a,edge,h1+1.19,b,edge,h2+1.19,.026,bronze,6);
        bar(a,edge,h1+.55,b,edge,h2+.55,.016,bronze,6);
        const parts=Math.ceil((b-a)/1.86);
        for(let k=0;k<=parts;k++){
          const f=k/parts,x=a+(b-a)*f;
          bar(x,edge,Math.max(base,hAt(x,edge)-.028),x,edge,h1+(h2-h1)*f+1.19,.018,bronze,5);
        }
        if(id<=2)obstacle((a+b)/2,edge,b-a,.052);
      };
      if(is3){
        banister(first,s===1?34:36.54,base,s===1?7.99:8.35);
        if(s===1)banister(35.25,38.30,7.99,final);
      }else{
        // A 120 mm return before the first tread leaves the side turn clear.
        banister(first+.53,cross0,base,level);
        if(s!==rampSide)banister(cross0,cross1-.66,level,level);
        banister(cross1-.66,frontOf(rows-1),level,final);
        banister(frontOf(rows-1),end,final,final);
        banister(end,eastern,final,base);
        // Close the former gap along both exposed rear returns.
        const q=centre+s*(half+.024);
        rail(end,q,final,eastern,q,base,1.18,bronze);
        rail(end-.032,centre+s*(half-.113),final,end,q,final,1.18,bronze);
      }
    }
    if(is3){
      accessibleF(p);
    }else{
      // Step-free side ramp to the cross aisle. The handrail breaks at
      // the landing, so both the plan route and the physical floor connect.
      const y0=rampY-rampWidth/2,y1=rampY+rampWidth/2;
      const toe=centre+rampSide*(half+aisle);
      stage(exitCross,Math.min(y0,toe),rampX,Math.max(y1,toe),level);
      const run=rampEnd-rampX;
      if(access1912){
        // Align the top face, NOT the centre of the tilted slab, to both
        // finished levels. The brass inlays follow the same local normal.
        const deck=(a,b,h,t,exit)=>{
          const slope=Math.atan2(t-h,b-a),length=Math.hypot(b-a,t-h);
          const stripAt=(y,w,off,depth,c)=>{
            const m=box((a+b)/2-off*Math.sin(slope),y,(h+t)/2+off*Math.cos(slope)-depth/2,length,w,depth,c);
            m.rotation.z=slope;
          };
          stripAt(rampY,rampWidth,-.028,.056,carpet);
          if(exit){
            // Flush, photo-luminescent guidance remains readable when
            // the house lights dim. Align the inlay with the actual slope.
            const x=b-1.22,z=exitHeight(x);
            const marker=label('exit-ramp-1912',x,rampY,z+.004,1.12,.40,'U',(g,w,h)=>{
              g.scale(w/280,h/100);
              g.fillStyle='#095C52';g.fillRect(0,0,280,100);
              g.strokeStyle=g.fillStyle='#EDF4E6';g.lineWidth=2;
              g.strokeRect(4,4,272,92);g.lineWidth=7;g.lineCap='round';g.lineJoin='round';
              g.beginPath();g.moveTo(23,50);g.lineTo(75,50);g.moveTo(44,29);
              g.lineTo(23,50);g.lineTo(44,71);g.stroke();
              g.beginPath();g.arc(112,24,7,0,2*Math.PI);g.fill();
              g.beginPath();g.arc(113,60,19,.46,4.32);g.stroke();
              g.beginPath();g.moveTo(114,37);g.lineTo(118,55);g.lineTo(138,55);
              g.lineTo(148,75);g.lineTo(155,72);g.moveTo(116,43);g.lineTo(132,43);g.stroke();
              g.font='700 42px Pretendard,sans-serif';g.textAlign='center';g.textBaseline='middle';
              g.fillText('출구',215,52,90);
            });
            marker.rotateOnWorldAxis(new T.Vector3(0,0,1),slope);
          }
          for(const sign of [-1,1]){
            const y=rampY+sign*(rampWidth/2-.020);
            stripAt(y,.03,.003,.005,brass);
            const outer=sign===rampSide;
            // The IMAX screen plinth guards the last 0.73 m of the
            // inside edge. Butt the handrail into it, never through it.
            const start=a,top=exit?exitHeight(start):h;
            rail(start,y,top,b,y,t,1.075,bronze);
            bar(start,y,top+.86,b,y,t+.86,.018,brass,10);
            obstacle((start+b)/2,y,b-start,.046);
            if(exit){
              const count=Math.ceil((b-start)/1.45);
              for(let j=0;j<count;j++){
                const x=start+(b-start)*(j+.5)/count;
                const guide=box(x,y-sign*.063,exitHeight(x)+.002,.235,.026,.005,strip);
                guide.rotation.z=slope;
              }
            }
            if(exit&&outer){
              rail(exitCross,y,level,rampX,y,level,1.075,bronze);
              bar(exitCross,y,level+.86,rampX,y,level+.86,.018,brass,10);
              obstacle((exitCross+rampX)/2,y,rampX-exitCross,.046);
            }
          }
        };
        deck(exitX,exitCross,base,level,true);
        deck(rampX,rampEnd,level,base,false);
        metrics[id].exitRamp={start:[exitCross,rampY,level],end:[exitX,rampY,base],width:rampWidth,
          clear:rampWidth-.086,ratio:exitRun/level,landing:[exitX-1.5,exitX],handrails:2};
      }else{
        const angle=-Math.atan2(level,run),length=Math.hypot(run,level);
        const ramp=box((rampEnd+rampX)*.5,rampY,level*.5-.056,length,rampWidth,.056,carpet);
        ramp.rotation.z=angle;
        for(const s of [-1,1]){
          const y=rampY+s*(rampWidth/2-.028);
          const trim=box((rampEnd+rampX)*.5,y,level*.5+.006,length,.032,.008,brass);
          trim.rotation.z=angle;
          if(s===rampSide){
            rail(rampX,y,level,rampEnd,y,0,1.075,bronze);
            rail(cross0,y,level,rampX,y,level,1.075,bronze);
            obstacle((cross0+rampEnd)/2,y,rampEnd-cross0,.05);
          }
        }
      }
      const y=centre+rampSide*(half-1.47),x=cross0+.726;
      for(const s of [-1,1]){
        const yp=y-rampSide*(s===-1?0:1.91);
        bay(id,x,yp,level);
        chair(id,x+(access1912&&is2?.10:.266),yp-.9*rampSide,level,split,0,true);
      }
      if(!access1912){
        if(is1)rail(cross0,toe,level,cross0,y0,level,1.075,bronze);
        rail(rampX,rampY-rampSide*(rampWidth/2-.028),level,rampEnd,rampY-rampSide*(rampWidth/2-.028),0,1.075,bronze);
      }
      metrics[id].ramp={start:[rampEnd,rampY,base],end:[rampX,rampY,level],width:rampWidth,ratio:run/level};
      metrics[id].crossAisle=[cross0,cross1,level];
      rail(end-.032,centre-half+.113,final,end-.032,centre+half-.113,final,1.075,bronze);
      obstacle(end-.032,centre,.09,2*half-.186);
    }
  }
  function accessibleF(p){
    // The entry is at +7.00 and the destination row at +8.65. A short
    // vertical platform lift connects them without taking out seats.
    const list=C.groups[p.group].children;
    const moving=list.length;
    block(36.63,38.31,43.65,45.10,8.568,8.65,'#55585C');
    for(const x of [36.67,38.27]){
      rail(x,43.72,8.65,x,45.04,8.65,1.01,brass);
      box(x,44.375,7,.074,1.435,1.57,steel);
    }
    text('휠체어 리프트',37.47,44.375,8.663,.93,.246,'U','#FFFFFF','#1F5AA6');
    for(const y of [43.70,45.032])box(37.47,y,8.65,1.57,.032,.009,brass);
    const platform=list.slice(moving).map(m=>{
      m.userData.articulated=true;
      return {m,z:m.position.y,skirt:m.userData.block&&m.scale.y===1.57};
    });
    for(const x of [36.67,38.27]){
      box(x,43.725,7,.095,.12,2.91,steel);
      box(x,43.659,7.866,.067,.03,.182,body);
      box(x,43.639,7.92,.044,.012,.048,led);
    }
    for(const x of [36.67,38.27]){
      box(x,45.02,7,.094,.11,2.82,steel);
      box(x,44.36,7.698,.083,.953,.049,steel);
    }
    for(const y of [46.31,48.39]){
      bay(3,39.31,y,8.65);
      chair(3,39.51,y+1.047,8.65,6,0,true);
    }
    // A second run returns from the rear row to the level exit passage.
    for(let i=0;i<6;i++){
      const x=35.25+i*.39,h=7.99-i*.165;
      block(x,x+.39,56.175,57.60,7,h,p.carpet);
      box(x+.325,57.228,h+.004,.02,.60,.009,strip);
      if(!(i%3))stepLight(x+.303,57.52,h,'S');
    }
    block(34.0,35.25,56.175,57.60,7,7.99,p.carpet);
    rail(35.25,57.59,7.99,37.59,57.59,7,1.19,bronze);
    rail(34,57.59,7.99,35.25,57.59,7.99,1.12,bronze);
    rail(34,56.175,7.99,34,57.59,7.99,1.12,bronze);
    rail(35.25,56.20,7.99,37.59,56.20,7,1.19,bronze);
    rail(38.31,54.925,8.65,38.31,56.155,8.65,1.065,bronze);
    rail(access1912?38.34:38.31,45.11,8.65,39.886,45.11,8.65,1.065,bronze);
    const rearEdge=access1912?54.875:54.481;
    rail(39.862,rearEdge,8.65,38.325,rearEdge,8.65,1.065,bronze);
    if(access1912){
      rail(36.655,45.19,8.65,36.655,46.415,8.65,1.075,bronze);
      rail(36.655,46.415,8.65,37.835,46.415,8.65,1.075,bronze);
      rail(37.835,46.415,8.65,37.835,49.99,8.65,1.075,bronze);
      metrics[3].liftLanding={level:8.65,deck:[36.63,45.10,37.812,46.44],opening:1.68-2*(.04+.047),
        turn:46.415-.023-45.10,moved:'E1 → F6'};
    }
    const lift=metrics[3].platformLift={x:37.47,y:44.375,w:1.68,d:1.45,stops:[7,8.65],height:8.65,target:8.65};
    // Recessed landing guards rise as the car leaves either stop.
    // They sit outside the moving platform and retract below the sill.
    const guards=[];
    if(access1912){
      for(const [y,stop] of [[43.61,7],[45.14,8.65]]){
        for(const x of [36.67,38.27])box(x,y,stop,.064,.062,1.09,steel);
        for(const dh of [.47,1.035]){
          const z=stop+dh-(stop===lift.height?1.08:0);
          const arm=bar(36.70,y,z,38.24,y,z,.021,brass,10);
          arm.userData.articulated=true;
          guards.push({arm,stop,dh});
        }
      }
      text('리프트 호출',37.47,43.34,7.008,.79,.18,'U','#FFFFFF','#1F5AA6');
    }
    C.callSeatLift=h=>{
      if(!lift.stops.includes(h))return false;
      lift.target=h;
      return true;
    };
    C.hooks.push(dt=>{
      if(lift.height===lift.target)return;
      const z=lift.height+=Math.sign(lift.target-lift.height)*Math.min(dt*.25,Math.abs(lift.target-lift.height));
      for(const {arm,stop,dh} of guards){
        arm.position.y=stop+dh-1.08*Math.max(0,1-Math.abs(z-stop)/.085);
        arm.updateMatrix();arm.userData.rewrite?.();
      }
      for(const o of platform){
        if(o.skirt){
          o.m.scale.y=Math.max(.001,z-7-.08);
          o.m.position.y=7+o.m.scale.y/2;
        }else o.m.position.y=o.z+z-8.65;
        o.m.updateMatrix();o.m.userData.rewrite?.();
      }
    });
    tally('wheelchairLifts');
  }
  function premium(p){
    const carpet=p.carpet;
    for(let n=0;n<12;n++){
      const front=32-1.15*n,h=7.15+.30*n,length=n===11?.55:1.15;
      // Last row meets the +10.75 m flat at y=18.8. The cushion noses
      // project slightly forward so the clear floor of the landing stays open.
      box(55,front-length*.5,7,5.8,length,h-7,carpet);
      const inset=n===11?.165:n===10?.454:.665;
      for(let k=0;k<8;k++)chair(4,52.52+(k+.5)*.62,front-inset,h,n+1,k+1);
      for(const s of [-1,1]){
        const x=55+s*3.58;
        if(n<11)rail(55+s*2.87,front-.674,h,55+s*2.87,front-1.094,h,1.035,bronze)
        rowMarker(4,55+s*2.515,front-inset+.15,h,n,s);
        box(55+s*2.68,front-length/2,h+.004,.026,length,.004,gold);
        C.light(x,front-.17,h,.77,.69,'#FFBC7A',.18);
      }
    }
    const walk=[];
    for(let j=0;j<24;j++){
      const y=j<10?32-j*.575:j===10?26.25:j===11?24.97:j===12?24.63:j===13?24.29:j===23?19.075:32-j*.575;
      const t=j===10?1.28:j===11||j===12||j===13?.34:j>21?.275:.575;
      const z=7.15+j*.15;
      walk.push({from:y,to:y-t,z});
      for(const s of [-1,1]){
        const x=55+s*3.58,r=55+s*4.235;
        box(x,y-t*.5,7,1.36,t,z-7,carpet);
        box(55+s*4.60,y-t*.5,7,.68,t,z-6.965,carpet);
        box(x+s*.201,y-.035,z+.004,.6,.02,.009,strip);
        if(!(j%3))stepLight(x+s*.49,y-.067,z,s>0?'W':'E');
        box(x+s*.612,y-t/2,z+.005,.028,t,.004,gold);
        if(j===10)box(x,25.61,z+.001,1.282,.021,.003,brass);
        if(j%2===0||j===23)bar(r,y-.092,z+.012,r,y-.092,z+1.077,.019,bronze,5);
      }
    }
    for(const s of [-1,1]){
     const r=55+s*4.235;
     for(const [yy,h0,vv,h1] of [[32,7.15,26.25,8.65],[26.25,8.65,24.97,8.65],[24.97,8.80,23.95,9.25],[23.95,9.25,19.35,10.45],[19.35,10.45,19.075,10.60],[19.075,10.60,18.80,10.60]]){
      bar(r,yy,h0+1.10,r,vv,h1+1.10,.026,bronze,6);
      bar(r,yy,h0+.49,r,vv,h1+.49,.016,bronze,6)
     }
     bar(r,24.97,9.14,r,24.97,9.90,.019,bronze,6)
     bar(r,18.80,11.04,r,18.80,11.88,.019,bronze,6)
    }
    metrics[4].aisle1910={walk,width:1.36,landing:1.28};
    box(55,16.9,7,9.858,3.8,3.75,carpet);
    bay(4,57.24,16.08,10.75);bay(4,58.34,16.08,10.75);
    // Two companion fold-down positions: separate from 12 x 8 numbered seats.
    for(const x of access1912?[56.34,59.24]:[56.42,59.16])chair(4,x,16.08,10.75,13,0,true);
    for(const x of [51.3,59.42])box(x,16.9,10.754,.034,3.8,.005,gold);
    C.hall4Height=(x,y)=>{
      if(y>=32)return 7;
      if(y<18.8)return 10.75;
      if(Math.abs(x-55)>=2.9)return walk.find(e=>y<=e.from&&y>=e.to)?.z??10.75;
      const n=Math.min(11,Math.floor((32-y)/1.15));
      return 7.15+.30*n+((Math.abs(x-55)>=2.9 && (32-1.15*n-y)>=(n===11?.275:.575))?.15:0);
    };
  }

  for(let id=1;id<=4;id++){
    const p=profiles[id];
    metrics[id]={id,doors:[],baffles:[],lens:p.projection,booth:p.booth};
    layer(p.group);
    block(p.x0,p.x1,p.y0,p.y1,p.base-.17,p.base,p.carpet);
    enclosure(id,p);
    masking(id,p);projector(id,p);
    if(id===4)premium(p);else seatsFacingWest(id,p);
    surround(id,p);hallSafety(id,p);houseLights(id,p);
    halls.push({id,...p,rows:[0,7,5,6,12][id]});
    tally('auditoria');
  }
  if(access1912){
    const accessDoor=C.doors.find(d=>d.id==='H4S');
    C.toggleHallAccess1912=id=>{
      if(id==='H3')return C.callSeatLift(metrics[3].platformLift.target===7?8.65:7);
      if(id!=='H4S')return false;
      accessDoor.setOpen(C._alarm199||accessDoor.open<.5?1:0);
      return true;
    };
    // One reversible trip per bay. The duplicate XY pair on H3 is a
    // platform transfer (callSeatLift), not a riser or a sloping surface.
    // Heights are in cinema coordinates and include changes of grade.
    C.wheelchairRoutes1912=wheel.map(([id,x,y,h])=>{
      let entry,exit,door;
      if(id<=2){
        const k=id===1,r=metrics[id].ramp,lead=k?44.34:39.00;
        const turn=k?32.60:29.94,pass=k?17.27:54.53,aisle=k?33.46:30.84;
        const [a,b]=profiles[id].doors,apron=[profiles[id].x1,a[2],0];
        const trace=C.screenRoutes1910.find(q=>q.hall===id&&q.side===(k?-1:1));
        const landing=[turn,r.start[1],h];
        const branch=[landing,[turn,pass,h],[aisle,pass,h],[aisle,y,h],[x,y,h]];
        entry=[apron,[lead,a[2],0],[lead,r.start[1],0],r.start,r.end,...branch];
        exit=[...branch.slice().reverse(),metrics[id].exitRamp.start,
          ...trace.route.slice(k?3:2)
          .map(([u,v])=>[u,v,C['hall'+id+'Height'](u,v)])];
        door=b[0];
      }else if(id===3){
        const lift=metrics[3].platformLift;
        const branch=[[lift.x,42.91,7],[lift.x,lift.y,7],[lift.x,lift.y,h],
          [lift.x,45.78,h],[38.60,45.78,h],[38.60,y,h],[x,y,h]];
        entry=[[40,44.12,7],[39.01,44.12,7],[39.01,42.91,7],...branch];
        exit=[...branch.slice().reverse(),[27.5,42.91,7],[27.5,44,7],[23.59,44,7],[23.59,48.3,7],[21.42,48.3,7]];
        door='H3-OUT';
      }else{
        entry=[[55,13.30,h],[55,15.88,h],[53,15.88,h],[53,17.68,h],[x,17.68,h],[x,y,h]];
        exit=entry.slice().reverse();
        door='H4S';
      }
      return {hall:id,bay:[x,y,h],door,entry,exit};
    });
  }
  const previousAlarm1910=C.setCinemaEmergency199;
  C.setCinemaEmergency199=function(state){
    previousAlarm1910?.(state)
    if(!previousAlarm1910)for(const d of C.doors)if(d.canExit1910)d.setOpen(state?1:0)
  }
  layer('main');
}
