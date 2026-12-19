;(()=>{
const {PLAN,linear11,face11,kit11,cinemaStrip12,makePerson,screen11,board12,shape11,wc13,reflect12,cin11,still12,fireKit12,reel12,cinemaAssets}=globalThis.theatreImports18;

;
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

;
/* R12 · Concourse and concessions. Plan metres +x east, +y north. */
function buildStreet(C) {
  function cinemaFront197(m){m.userData.live11=true;m.userData.wallSign197=true;m.userData.signYaw197=-Math.PI/2;return m}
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
    const g=map.getContext('2d',{willReadFrequently:true});if(!g)return null;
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
    const y=h?37.78:12,dir=h?1:-1; // R19 #6. Clear 2.02 m in front of C7-S.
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
      Y(x,y,h+H,r*1.3,.015,cream,10,r*.7)
      // Model the visible kernels in the three sizes of concession bucket.
      for(let j=0;j<25;j++){
        const a=2.39996*j, d=Math.sqrt(j/25), q=r*.244*(1+.18*sin(j*3.7));
        const X=x+cos(a)*d*r*1.064,Z=y+sin(a)*d*r*1.064;
        Y(X,Z,h+H+.006+(1-d)*r*.52,q,.021+q*.75,j%4?cream:cheese,6,q*.69)
      }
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
    const ctx=sheet.getContext('2d',{willReadFrequently:true}),menu=new T.CanvasTexture(sheet);menu.encoding=T.sRGBEncoding;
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
    cinemaFront197(text('스낵',57.875,15.9,2.846,.85,.15,'W','#ffe2ab',nfmt(navy)));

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
    const pen=heatCanvas.getContext('2d',{willReadFrequently:true}),fade=pen.createLinearGradient(0,0,0,128);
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
    const g=steamCanvas.getContext('2d',{willReadFrequently:true}),fog=g.createRadialGradient(32,32,0,32,32,32);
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
      entry.x=x;entry.y=y;entry.yaw=angle;entry.speed21=speed;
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
    cinemaFront197(text('카페',59.78,34.5,2.6,.892,.26,'W','#ffe2ab',nfmt(navy)));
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

;
/* Public-cinema navigation. Keep this in the plan's metric frame (+x east,
   +y north). The avatar skin maps it to Three's x, height, -y only once. */
function cinemaGrid(C){
 const cell=.25,x0=20,y0=-21,W=161,H=333,N=W*H
 const {floor,round,min,max,sqrt,abs,hypot}=Math
 const xOf=i=>x0+(i%W)*cell,yOf=i=>y0+floor(i/W)*cell
 const idx=(x,y)=>round((x-x0)*4)+round((y-y0)*4)*W
 const restricted=C.ground199&&!C._alarm199
 const base=(x,y)=>{
  const transfer=-1
  if(x<20.25)return transfer
  if(y<-19||x>60||y>(C.ground199?(x<22.5?62:58):60))return -1
  if(y<-12.02)return min(10-abs(x-40),y+19)
  const passage=C.ground199?max(min(4.78-abs(x-40),6-y),min(8.6-abs(x-40),1.38-abs(y-1.3))):min(4.78-abs(x-40),6-y)
  if(y<=4)return passage
  const south=14-10*sqrt(max(0,1-((x-40)/20)**2))
  return max(transfer,passage,min(x-20.25,60-x,(y-south)*.80,(C.ground199?(x<22.5?62:58):60)-y))
 }
 const nodes=new Float32Array(N),bins=new Map(),pts=[]
 const key=(x,y)=>floor(y/2)*64+floor(x/2)
 const rect=(x,y,w,d,circle=false)=>{
  const a=w*.5,b=d*.5,f=(u,v)=>{
   const dx=abs(u-x),dy=abs(v-y)
   return circle?hypot(dx,dy)-a:hypot(max(0,dx-a),max(0,dy-b))
  }
  pts.push(f)
  for(let i=floor((x-a-1)/2);i<=floor((x+a+1)/2);i++)for(let j=floor((y-b-1)/2);j<=floor((y+b+1)/2);j++){
   const q=j*64+i
   if(!bins.has(q))bins.set(q,[])
   bins.get(q).push(f)
  }
 }
 for(const [x,y,w,d,shape] of C.obstacles)rect(x,y,w,d,shape==='circle')
 const reverseD12=(x,y,u,v)=>restricted&&x>22.30&&u<=22.30&&Math.abs(y+(v-y)*(x-22.30)/(x-u)-37.45)<1.08
 // The rotating drum has its own sweep. Walking routes use D2 and D3.
 rect(40,-12,4.2,4.2,true)
 if(C.ground199){rect(40,2.73,2.4,2.4,true);rect(42.22,2.73,.94,.30)}
 function clearance(x,y){
  let v=base(x,y)
  const arr=bins.get(key(x,y))
  if(arr)for(let i=0;i<arr.length&&v>0;i++)v=min(v,arr[i](x,y))
  return v
 }
 let cells=0
 for(let i=0;i<N;i++){nodes[i]=clearance(xOf(i),yOf(i));if(nodes[i]>=.30)cells++}
 function line(x,y,u,v,r=.31){
  if(reverseD12(x,y,u,v))return false
  const n=Math.ceil(hypot(u-x,v-y)/.061)
  for(let i=0;i<=n;i++){
   const t=n?i/n:1
   if(clearance(x+(u-x)*t,y+(v-y)*t)<r)return false
  }
  return true
 }
 function closest(x,y,r){
  let best=Infinity,cellId=-1
  const k=idx(x,y)
  for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++){
   const i=k+dx+dy*W
   if(i<0||i>=N||nodes[i]<r)continue
   const u=xOf(i),v=yOf(i),cost=(x-u)**2+(y-v)**2
   if(cost<best&&line(x,y,u,v,r)){best=cost;cellId=i}
  }
  return cellId
 }
 const scored=new Float32Array(N),prev=new Int32Array(N),closed=new Uint8Array(N),heap=[]
 const searchInfo={routes:0,direct:0,expanded:0,failed:0}
 function insert(id,score){
  let j=heap.length
  while(j>0){
   const p=(j-1)>>1
   if(heap[p][1]<=score)break
   heap[j]=heap[p];j=p
  }
  heap[j]=[id,score]
 }
 function take(){
  const id=heap[0][0],end=heap.pop()
  if(heap.length){
   let j=0,left=1
   while(left<heap.length){
    if(left+1<heap.length&&heap[left+1][1]<heap[left][1])left++
    if(end[1]<=heap[left][1])break
    heap[j]=heap[left];j=left;left=2*j+1
   }
   heap[j]=end
  }
  return id
 }
 function path(x,y,u,v,r=.31){
  searchInfo.routes++
  if(line(x,y,u,v,r)){searchInfo.direct++;return [[u,v]]}
  const start=closest(x,y,r),end=closest(u,v,r)
  if(start<0||end<0){searchInfo.failed++;return null}
  const tx=xOf(end),ty=yOf(end)
  scored.fill(Infinity);closed.fill(0);heap.length=0
  insert(start,0);prev[start]=-1;scored[start]=0
  while(heap.length){
   const p=take()
   if(closed[p])continue
   if(p===end){
    const raw=[[u,v]]
    for(let h=p;h>=0;h=prev[h])raw.push([xOf(h),yOf(h)])
    const out=[]
    let a=x,b=y
    for(let k=raw.length-1;k>=0;){
     let j=0
     for(;j<=k;j++)if(line(a,b,raw[j][0],raw[j][1],r))break
     if(j>k){searchInfo.failed++;return null}
     const q=raw[j]
     if(hypot(q[0]-a,q[1]-b)>.001)out.push(q)
     a=q[0];b=q[1];k=j-1
    }
    return out
   }
   closed[p]=1;searchInfo.expanded++
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    if(!a&&!b)continue
    const q=p+a+b*W
    if(q<0||q>=N||closed[q]||nodes[q]<r)continue
    if(reverseD12(xOf(p),yOf(p),xOf(q),yOf(q)))continue
    if(a&&b&&(nodes[p+a]<r||nodes[p+b*W]<r))continue
    const cost=scored[p]+(a&&b?1.41421356:1)+max(0,.44-nodes[q])*.9
    if(cost>=scored[q])continue
    scored[q]=cost;prev[q]=p;insert(q,cost+hypot(xOf(q)-tx,yOf(q)-ty)/cell)
   }
  }
  searchInfo.failed++;return null
 }
 return {cell,x0,y0,W,H,cells,obstacles:pts.length,clearance,nodes,idx,line,path,searchInfo}
}

/* Batch ten independent rigs. A single vertex-texture palette supplies all
   their joints. Distant views keep the same rig, gait and stroller footprint. */
function cinemaCrowd(C,actors){
 const T=C.THREE,root=new T.Group(),rig=[],full=[]
 root.name='관람객'
 const hiEnds=[0],loEnds=[0],contactEnds=[0]
 const P=[],I=[],UV=[],V=[],Tones=[],S=[],W=[],J=[]
 function shell(rows,color,n=5){
  const col=new T.Color(color).convertSRGBToLinear().multiplyScalar(1.25).toArray()
  const st=V.length/3
  for(const [b,y,w,d,z=0,x=0] of rows){
   for(let j=0;j<n;j++){
    const theta=Math.PI*2*(j+.5)/n
    V.push(x+w*Math.sin(theta),y,z+d*Math.cos(theta))
    Tones.push(...col);S.push(b,0,0,0);W.push(1,0,0,0)
   }
  }
  for(let a=0;a<rows.length-1;a++)for(let j=0;j<n;j++){
   const t=st+a*n+j,u=st+a*n+(j+1)%n
   J.push(t,u,u+n,t,u+n,t+n)
  }
  const top=st+n*(rows.length-1)
  for(let j=1;j<n-1;j++)J.push(st,st+j+1,st+j,top,top+j,top+j+1)
 }
 function proxy(a,b){
  const [coat,tr,hair,scarf,cap]=a.model.userData.r11.palette
  const small=a.id===2,n=small?1.28:1
  const c=b.coat,h=b.head
  shell([[b.hem,0,.248,.216],[c,.08,.222,.164],[c,.396,.235,.169],[c,.456,.113,.111]],coat,6)
  shell([[c,.359,.158,.171,.019],[c,.489,.154,.144,.019]],scarf,5)
  shell([[h,-.106*n,.103*n,.098*n,.019],[h,.074*n,.114*n,.124*n,.009]],0xe1ac89)
  shell([[h,-.036*n,.132*n,.139*n,-.029],[h,.093*n,.135*n,.138*n],[h,.145*n,.067*n,.069*n]],cap||hair,6)
  for(const i of [-1,1]){
   shell([[b['sole'+i],-.081,.089,.182,.054],[b['sole'+i],.012,.083,.188,.054]],0x59423a,4)
   shell([[b['shin'+i],0,.084,.092],[b['knee'+i],0,.104,.106],[b['hip'+i],0,.115,.121]],tr,4)
   shell([[b['wrist'+i],.018,.057,.058],[b['elbow'+i],0,.085,.086],[b['arm'+i],.026,.098,.095]],coat,4)
   if((a.id===1||a.id===6)&&i===-1||a.id===10&&i===1)shell([[b['grip'+i],-.398,.158,.226,0,i*.037],[b['grip'+i],-.118,.158,.226,0,i*.037]],a.id===10?0x763343:0xbf8c58,4)
  }
  if(a.id===3){
   shell([[b.pushchair,.19,.33,.529],[b.pushchair,.64,.35,.519],[b.pushchair,1.008,.302,.304,-.17]],0x355749,6)
   for(const i of [-1,1])for(const f of [-1,1]){
    const u=b['wheel'+i+'_'+f]
    shell([[u,-.108,.064,.123],[u,.108,.064,.123]],0x21262c,4)
   }
  }
  if([4,5,7].includes(a.id))shell([[b.parcel,-.086,.146,.132],[b.parcel,.106,.159,.148]],a.id===4?0xe7b065:a.id===7?0xbd7430:0x702535,6)
 }
 for(const a of actors){
  const model=a.model=makePerson(T,{id:a.id,shadowY:.024})
  root.add(model)
  const [skin,sole]=model.children,bones={}
  skin.visible=false;sole.visible=false
  for(const j of skin.skeleton.bones){bones[j.name]=rig.length;rig.push(j)}
  const offset=rig.length-skin.skeleton.bones.length
  proxy(a,bones)
  loEnds.push(J.length)
  full.push([skin.geometry,offset])
  const face=sole.geometry
  const st=P.length/3
  P.push(...face.attributes.position.array)
  UV.push(...face.attributes.uv.array)
  for(const i of face.index.array)I.push(i+st)
  contactEnds.push(I.length)
 }
 function attr(g,key,array,num){
  g.setAttribute(key,new (key==='skinIndex'?T.Uint16BufferAttribute:T.Float32BufferAttribute)(array,num))
 }
 const par=new T.BufferGeometry(),far=new T.BufferGeometry(),blot=new T.BufferGeometry()
 const index=[]
 let st=0
 for(const [g] of full){
  for(const k of g.index.array)index.push(k+st)
  hiEnds.push(index.length)
  st+=g.attributes.position.count
 }
 par.setIndex(index)
 for(const key of ['position','normal','color','skinWeight','skinIndex']){
  const size=key.indexOf('skin')===0?4:3
  const target=key==='skinIndex'?new Uint16Array(st*size):new Float32Array(st*size)
  let start=0
  for(const [g,offset] of full){
   const a=g.attributes[key].array
   target.set(a,start)
   if(key==='skinIndex')for(let i=0;i<a.length;i+=4)target[start+i]+=offset
   start+=a.length
  }
  attr(par,key,target,size)
 }
 for(const [key,A,n] of [['position',V,3],['color',Tones,3],['skinWeight',W,4],['skinIndex',S,4]])attr(far,key,A,n)
 far.setIndex(J);far.computeVertexNormals()
   // Both resolutions share bones and a single vertex buffer. Keep small,
   // peripheral figures cheap before reducing foreground coat/face detail.
   const simple=J.map(v=>v+st)
   for(const key of Object.keys(par.attributes)){
    const a=par.attributes[key],b=far.attributes[key],arr=new a.array.constructor(a.array.length+b.array.length)
    arr.set(a.array);arr.set(b.array,a.array.length)
    par.setAttribute(key,new T.BufferAttribute(arr,a.itemSize))
   }
   par.setIndex(index.concat(simple))
 const skeleton=new T.Skeleton(rig,rig.map(()=>new T.Matrix4()))
 const skin=new T.SkinnedMesh(par,actors[0].model.children[0].material)
 skin.bind(skeleton,new T.Matrix4())
 skin.name='관객 스킨';skin.frustumCulled=false;skin.castShadow=true;skin.receiveShadow=true
 root.add(skin)
 attr(blot,'position',P,3);attr(blot,'uv',UV,2);attr(blot,'density',new Float32Array(P.length/3),1);blot.setIndex(I)
 const shade=new T.Mesh(blot,actors[0].model.children[1].material)
 shade.name='발 밑';shade.frustumCulled=false;root.add(shade)
 C.layer('main');C.add(root,true)
 function refresh(){
  const p=blot.attributes.position,d=blot.attributes.density
  let n=0
  for(const a of actors){
   const attrs=a.model.children[1].geometry.attributes
   const s=a.model.scale.x,cs=Math.cos(a.angle)*s,sn=Math.sin(a.angle)*s
   for(let j=0;j<attrs.position.count;j++){
    const A=attrs.position,x=A.getX(j),y=A.getY(j),z=A.getZ(j)
    p.setXYZ(n,a.x+cs*x+sn*z,a.h+s*y,-a.y-sn*x+cs*z);d.setX(n,attrs.density.getX(j));n++
   }
  }
  p.needsUpdate=true;d.needsUpdate=true
 }
 // Keep the original per-person index slices. Changes in the view rebuild
 // only the three index buffers, never the skeleton or the vertex streams.
 const all=(1<<actors.length)-1
 function slices(geometry,ends){
  const target=geometry.index.setUsage(T.DynamicDrawUsage)
  const original=target.array.slice(),parts=actors.map((a,i)=>original.subarray(ends[i],ends[i+1]))
  let last=all
  geometry.setDrawRange(0,original.length)
  return mask=>{
   if(mask===last)return
   let n=0
   for(let i=0;i<parts.length;i++)if(mask&(1<<i)){
    target.array.set(parts[i],n);n+=parts[i].length
   }
   geometry.setDrawRange(0,n)
   if(n>0){
    target.updateRange.offset=0;target.updateRange.count=n;target.needsUpdate=true
   }
   last=mask
  }
 }
 const writeContact=slices(blot,contactEnds)
 let wantHigh=true,previous=-1
 const projected=new T.Vector3(),order=[],importance=[]
 const hi=actors.map((_,i)=>index.slice(hiEnds[i],hiEnds[i+1]))
 const lo=actors.map((_,i)=>simple.slice(loEnds[i],loEnds[i+1]))
 const attrIndex=par.index.setUsage(T.DynamicDrawUsage)
 const draw={full:index.length/3+I.length/3,low:J.length/3+I.length/3,calls:2,bones:rig.length,
   visible:actors.length,mask:all,current:index.length/3+I.length/3}
 const vp=new T.Matrix4(),mvp=new T.Matrix4(),frustum=new T.Frustum()
 // Boxes include coat hems, the widest shopping bags, shadows, a seated
 // person's outstretched legs and the entire front wheel sweep of the pram.
 const bounds=actors.map(a=>new T.Box3(new T.Vector3(-.65,-.33,-.64),new T.Vector3(.65,1.96,a.id===3?1.73:.98)))
 function commit(mask,count){
  writeContact(mask)
  let chosen=0,left=(C.peopleLimit??45000)*3-blot.drawRange.count
  order.length=0
  for(let i=0;i<actors.length;i++)if(mask&(1<<i)){order.push(i);left-=lo[i].length}
  if(wantHigh){
   order.sort((a,b)=>importance[a]-importance[b])
   for(const i of order)if(left>=hi[i].length-lo[i].length){
    chosen|=1<<i;left-=hi[i].length-lo[i].length
   }
  }
  const code=chosen*1024+mask
  if(code!==previous){
   previous=code;let cursor=0
   for(let i=0;i<actors.length;i++)if(mask&(1<<i)){
    const fragment=chosen&(1<<i)?hi[i]:lo[i]
    attrIndex.array.set(fragment,cursor);cursor+=fragment.length
   }
   par.setDrawRange(0,cursor);attrIndex.updateRange.offset=0;attrIndex.updateRange.count=cursor
   if(cursor)attrIndex.needsUpdate=true
   draw.fineMask=chosen
  }
  skin.visible=shade.visible=!globalThis.Model21&&mask!==0
  draw.mask=mask;draw.visible=count
  draw.current=(skin.geometry.drawRange.count+blot.drawRange.count)/3
  draw.calls=mask?2:0
 }
 function cull(camera){
  if(!camera){commit(all,actors.length);return all}
  // root.updateWorldMatrix pulls in the plan origin and every parent
  // transform even before WebGLRenderer has updated the scene this frame.
  camera.updateWorldMatrix(true,false)
  root.updateWorldMatrix(true,false)
  vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(root.matrixWorld)
  let mask=0,count=0
  for(let i=0;i<actors.length;i++){
   const model=actors[i].model
   if(model.matrixAutoUpdate)model.updateMatrix()
   frustum.setFromProjectionMatrix(mvp.multiplyMatrices(vp,model.matrix))
   if(frustum.intersectsBox(bounds[i])){
    mask|=1<<i;count++
    projected.set(0,.94,0).applyMatrix4(mvp)
    importance[i]=projected.x**2+projected.y**2-((draw.fineMask||0)&(1<<i)?.055:0)
   }
  }
  commit(mask,count)
  return mask
 }
 function detail(near=true){
  wantHigh=near
  commit(draw.mask,draw.visible)
 }
 return {refresh,draw,root,detail,cull,dispose(){
  root.removeFromParent();skeleton.dispose();par.dispose();far.dispose();blot.dispose()
  for(const a of actors)a.model.dispose()
 }}
}

﻿function buildNav(C){
 if(C.ground199)return lobbyCrowd199(C)
 const {PI,sin,cos,hypot,min,max,abs,atan2}=Math
 const grid=cinemaGrid(C),actors=[]
 const stats={
  grid:{cell:grid.cell,walkable:grid.cells,obstacles:grid.obstacles},search:grid.searchInfo,
  seconds:0,steps:0,rounds:0,tickets:0,ticketOrder:[],entered:0,sittings:0,departed:0,
  doorWaits:0,blocked:0,routeFailures:0,minClearance:Infinity,minSpacing:Infinity,
  wallHits:0,bodyHits:0,doorHits:0,examples:[],stops:0,waitMax:0
 }
 const problem=(key,data)=>{
  stats[key]++
  if(stats.examples.length<12&&!stats.examples.some(v=>v.key===key&&v.data[0]===data[0]))stats.examples.push({key,data,t:stats.seconds})
 }
 const doors=(C.doors||[]).filter(d=>abs(d.h||0)<.08)
 const angle=(x,y)=>atan2(x,-y)
 const lerp=(x,y,k)=>x+(y-x)*k
 const wrap=r=>atan2(sin(r),cos(r))
 const delta=(a,b,c)=>max(-c,min(c,b-a))
 function create(id,x,y,yaw,r,speed,state){
  const a={id,x,y,h:0,r,angle:yaw,state,normal:speed,speed:0,distance:0,path:[],timer:0,
   waiting:0,sit:0,desired:yaw,lift:0,look:0,blocked:false,wall:'',fixture:null,goal:''}
  actors.push(a)
  return a
 }
 // Keep one-way paths on opposite sides of the main doors. Only gate
 // transitions use H1-IN and H1-OUT at the two stair landings.
 const adult=create(1,40,0,0,.311,1.1,'family')
 const child=create(2,40,0,0,.192,1.1,'family')
 const pram=create(3,52,16,0,.313,.86,'stroller')
 const patrons=[
  create(4,45.30,9.59,PI,.298,1.24,'ticket'),
  create(5,45.30,8.65,PI,.298,1.23,'queue'),
  create(8,44.68,7.82,PI,.298,1.22,'queue'),
  create(9,43.40,-14.28,PI,.298,1.26,'arrive')
 ]
 const shopper=create(6,37.27,9.66,PI,.31,1.05,'kiosk')
 const gift=create(7,36.6,-15.23,PI,.322,1.16,'portal')
 const guest=create(10,42.67,9.62,PI,.31,1.13,'kiosk')
 actors.sort((a,b)=>a.id-b.id)
 const queue=[[45.30,9.59],[45.30,8.65],[44.68,7.82],[44.33,6.78]]
 const hall=(C.seats||[]).filter(s=>+s[0]===1)
 for(let j=0;j<patrons.length;j++){
  const a=patrons[j],row=j+3
  const candidates=hall.filter(s=>s[4]===row).sort((a,b)=>a[2]-b[2])
  if(!candidates.length){problem('routeFailures',[a.id,'row',row]);continue}
  const [hallId,x,y,h,r,col]=candidates[0]
  a.seat={x,y,h,row:r,col,aisle:x-.706}
  a.slot=j
 }
 const startTick=2.48,ticketSecs=3.65
 let service=startTick,phase='tickets',tick=0,next=0,elapsed=0,startWatch=0
 let enterOrder=patrons.slice(),rowOut=[],exitAt=Infinity
 function setPath(a,goal,nodes){
  const out=[]
  let x=a.x,y=a.y
  for(const [u,v] of nodes){
   if(hypot(x-u,y-v)<.006)continue
   const steps=grid.path(x,y,u,v,a.r)
   if(!steps){
    problem('routeFailures',[a.id,a.state,goal,x,y,u,v,grid.clearance(x,y),grid.clearance(u,v)])
    a.path=[];a.state='stranded';a.speed=0;return
   }
   out.push(...steps)
   x=u;y=v
  }
  a.goal=goal;a.path=out
  if(!out.length)a.state=goal
 }
 function aim(a,point){
  if(abs(point[0]-a.x)+abs(point[1]-a.y)<.001)return
  a.desired=angle(point[0]-a.x,point[1]-a.y)
 }
 // The staff side of the reader stays reserved, even between shows.
 const aisleIn=[[46.61,9.65],[47.02,11.46],[47.03,13.48],[47.25,15.9],[45.39,15.9],[45.39,14.22],[43.96,14.22],[43.96,15.9],[43.05,15.9]]
 const aisleOut=[[43.96,33.5],[43.96,35.16],[45.39,35.16],[45.39,33.5],[47.3,33.5],[47.3,15.13],[47.03,13.48],[47.02,11.46],[46.65,9.92]]
 const cinemaHeight=(x,y)=>C.hall1Height&&x<=46&&y>13.05&&y<36.38?C.hall1Height(x,y):0
 function join(a){
  a.state='approach'
  const j=enterOrder.indexOf(a)
  const way=[queue[j]]
  if(a.id===9&&a.y<2)way.unshift([43.4,-10.87],[42.58,-8.8],[42.58,-7.23],[42.45,3.14],[44.13,6.47])
  setPath(a,'queue',way)
 }
 function goIn(a){
  if(!a.seat)return
  const {aisle,y}=a.seat
  a.state='gate';setPath(a,'sitDown',[...aisleIn,[aisle,15.9],[aisle,y]])
 }
 function goOut(a){
  const {aisle}=a.seat
  a.state='out'
  setPath(a,'return',[[aisle,33.5],...aisleOut,[46.51,max(7.31,queue[a.slot][1])],queue[a.slot]])
 }
 join(patrons[3])
 const westRoute=[[36.6,-10.87],[37.42,-8.8],[37.42,-7.23],[37.42,4.87],[38.86,9.64]]
 setPath(gift,'giftKiosk',westRoute)
 function change(a,point){
  a.desired=angle(point[0]-a.x,point[1]-a.y)
 }
 function blockedByDoor(x,y,r){
  for(const d of doors){
   if(d.open===undefined||d.open>.86||abs(d.x-x)>2||abs(d.y-y)>2)continue
   const side=d.face==='E'||d.face==='W'
   const across=abs(side?y-d.y:x-d.x),along=abs(side?x-d.x:y-d.y)
   if(across<d.w/2+r&&along<r+.42)return true
  }
  return false
 }
 // Measure distance to the real moving leaves in door-local plan axes.
 // Automatic doors translate. The two walnut leaves swing toward -Q,
 // into the hall for D8a (E-facing, decreasing x), as in kit11.setOpen.
 function leafHit(a){
  for(const d of doors){
   const dx=a.x-d.x,dy=a.y-d.y
   if(abs(dx)>2.1||abs(dy)>2.1||abs(d.h-a.h)>1.8)continue
   const u=d.face==='S'?1:d.face==='N'?-1:0,v=d.face==='E'?1:d.face==='W'?-1:0
   const x=dx*u+dy*v,y=dx*v-dy*u,w=d.w*.5
   const sliding=d.kind==='auto',t=d.open||0,leaf=d.kind==='staff'?d.w:w
   for(let k=d.kind==='staff'?1:-1;k<=1;k+=2){
    const z=k*w*(sliding?1+t:1),p=-k*leaf*(sliding?1:cos(t*1.55)),q=sliding?0:(d.outward?1:-1)*leaf*sin(t*1.55)
    const r=max(0,min(1,((x-z)*p+y*q)/(p*p+q*q)))
    if(hypot(x-z-r*p,y-r*q)<a.r+.043)return d.id
   }
  }
  return false
 }
 function clearOfGuests(a,x,y){
  for(const b of actors){
   if(a===b||abs(x-b.x)>2||abs(y-b.y)>2||abs(a.h-b.h)>1.5)continue
   const limit=a.r+b.r+.15
   if(hypot(x-b.x,y-b.y)<limit&&hypot(x-b.x,y-b.y)<hypot(a.x-b.x,a.y-b.y))return false
  }
  return true
 }
 function move(a,dt){
  if(!a.path.length)return
  const p=a.path[0]
  aim(a,p)
  const L=hypot(p[0]-a.x,p[1]-a.y)
  const step=a.x<45.5&&a.y>30?.826:a.normal
  const bend=abs(wrap(a.desired-a.angle))
  const travel=min(step*dt*(bend>1.26?.13:bend>.69?.65:1),L)
  const x=lerp(a.x,p[0],travel/L),y=lerp(a.y,p[1],travel/L)
  const wall=grid.clearance(x,y)<a.r-.0007,door=blockedByDoor(x,y,a.r)
  if(wall||door||!clearOfGuests(a,x,y)){
   if(wall)problem('blocked',[a.id,x,y,a.goal])
   if(door&&!a.blocked)stats.doorWaits++
   if(!a.blocked)stats.stops++
   a.blocked=true;a.waiting+=dt;stats.waitMax=max(stats.waitMax,a.waiting);return
  }
  a.blocked=false;a.waiting=0
  const prev=a.x
  a.x=x;a.y=y
  if(y>14.95&&y<16.88||y>32.45&&y<34.55){
   if(x<46&&prev>=46){stats.entered++;a.state='toSeat'}
   if(x>=46&&prev<46){stats.departed++;a.state='out'}
  }
  // Filter root height over a foot span. Shoes sample the actual risers.
  a.h=cinemaHeight(x,y)
  if((y>32.85&&y<34.2||y>15.1&&y<16.7)&&x<45.72){
   for(let i=1;i<=4;i++)a.h+=cinemaHeight(x+i*.051,y)+cinemaHeight(x-i*.051,y)
   a.h/=9
  }
  if(L<=travel+.000001){
   a.path.shift()
   if(!a.path.length){
    a.state=a.goal;a.timer=0
    if(a.state==='sitDown')a.desired=-PI/2
    if(a.state==='queue'||a.state==='return'||a.state==='giftKiosk')a.desired=PI
    if(a.state==='outside')a.desired=0
   }
  }
 }
 function ledger(dt){
  if(phase==='tickets'){
   const a=enterOrder[0]
   if(a&&(a.state==='queue'||a.state==='ticket')&&a.path.length===0){
    if(hypot(a.x-queue[0][0],a.y-queue[0][1])>.01){join(a);return}
    a.state='ticket'
    if((service-=dt)<=0){
     stats.tickets++
     if(stats.ticketOrder.length<24)stats.ticketOrder.push(a.id)
     goIn(a)
     enterOrder.shift();service=ticketSecs
     for(const b of enterOrder)if(b.y>6.31)join(b)
     if(!enterOrder.length)phase='watch'
    }
   }
  }else if(phase==='watch'){
   if(patrons.every(a=>a.state==='seated')){
    startWatch=elapsed;phase='screen'
   }
  }else if(phase==='screen'&&elapsed-startWatch>9.25){
   rowOut=patrons.slice().sort((a,b)=>b.seat.x-a.seat.x)
   for(let i=0;i<rowOut.length;i++)rowOut[i].slot=i
   exitAt=elapsed;phase='release'
  }else if(phase==='release'&&elapsed>=exitAt&&rowOut.length){
   const a=rowOut.shift();a.state='rise';a.timer=0;exitAt+=3.13
   if(!rowOut.length)phase='regroup'
  }else if(phase==='regroup'&&patrons.every(a=>a.state==='return')){
   stats.rounds++;enterOrder=patrons.slice().sort((a,b)=>a.slot-b.slot)
   // Reverse the seat assignment with each trip, so the deepest customer
   // always leads the next party and nobody has to pass on a narrow stair.
   const chairs=patrons.map(a=>a.seat).sort((a,b)=>a.x-b.x)
   for(let i=0;i<enterOrder.length;i++){
    const a=enterOrder[i];a.state='queue';a.seat=chairs[i]
   }
   service=4.3;phase='tickets'
  }
 }
 // A pair or a stroller needs a turning radius, not point turns. Follow a
 // rounded capsule with a shared tangent. Every footprint is tested below.
 function circuit(cx,lo,hi,r,s){
  const n=hi-lo,p=PI*r,L=2*(n+p)
  s=((s%L)+L)%L
  if(s<n)return [cx-r,lo+s,PI]
  if((s-=n)<p){const t=s/r;return [cx-r*cos(t),hi+r*sin(t),PI-t]}
  if((s-=p)<n)return [cx+r,hi-s,0]
  const t=(s-n)/r;return [cx+r*cos(t),lo-r*sin(t),-t]
 }
 function placePair(a,x,y,yaw,offset=0,front=0){
  a.x=x+offset*cos(yaw)+front*sin(yaw)
  a.y=y+offset*sin(yaw)-front*cos(yaw);a.angle=a.desired=yaw
 }
 function loops(t){
  const [x,y,dir]=circuit(40.24,-4.03,4.92,1.38,t*.992+6.64)
  placePair(adult,x,y,dir,-.35,-.02);placePair(child,x,y,dir,.35,.02)
  // The new outside sliding leaves and pulls project 197 mm at WC ②.
  placePair(pram,...circuit(51.96,15.41,30.16,.874,t*.82+1.06))
 }
 loops(0)
 function advance(dt){
  elapsed+=dt;stats.seconds=elapsed;stats.steps++
  for(const a of actors){a.px=a.x;a.py=a.y}
  loops(elapsed)
  ledger(dt)
  for(const a of actors){
   a.timer+=dt
   if(a.path.length)move(a,dt)
   if(a.state==='sitDown'||a.state==='rise'){
    const {aisle,x,h}=a.seat
    const t=max(0,min(1,(a.timer-.432)/.795)),progress=t*t*(3-2*t)
    a.sit=a.state==='rise'?1-progress:progress
    a.x=lerp(aisle,x,a.sit);a.h=h
    a.desired=-PI/2
    if(progress>=1){
     if(a.state==='rise')goOut(a)
     else{a.state='seated';stats.sittings++}
    }
   }
   if(a.state==='giftKiosk'&&a.timer>=4.63){
    a.state='leave';setPath(a,'outside',[...westRoute.slice(0,-1).reverse(),[36.6,-15.23]])
   }else if(a.state==='outside'&&a.timer>=1.72){
    a.state='portal';setPath(a,'giftKiosk',westRoute)
   }
   a.angle+=delta(0,wrap(a.desired-a.angle),dt*4.33)
   const d=hypot(a.x-a.px,a.y-a.py)
   const effort=a.sit>0?0:d
   a.speed+=delta(a.speed,effort/dt,dt*(effort>0?6:4.6))
   if(a.seat){
    const standard=1.134*(a.model?.scale.x||1)
    const ramp=a.y>32.82?max(0,min(1,(a.x-41.31)/.45,(45.79-a.x)/.45)):0
    a.cycle=lerp(standard,.60,ramp)
    a.gait=((a.gait??(a.id*.23606797)%1)+effort/a.cycle)%1
    if(ramp>0){
     const t=(a.state==='out'?a.x-41.64:45.36-a.x)/.30
     const correction=wrap(PI*2*(t-2*a.gait))/(4*PI)
     a.gait+=correction*min(1,dt*10*ramp)
    }
   }
   a.distance+=effort
  }
 }
 const render=C.THREE?cinemaCrowd(C,actors):null
 if(render)stats.draw=render.draw
 function pose(){
  for(const a of actors){
   if(!a.model)continue
   const group=a.model
   group.position.set(a.x,a.h,-a.y);group.rotation.y=a.angle
   const tap=a.state==='kiosk',s=a.id===6?1:-1
   const pending=a.state==='ticket'
   const terrain=a.y>32.85&&a.y<34.2&&a.x<45.72?(x,z)=>
     cinemaHeight(a.x+cos(a.angle)*x+sin(a.angle)*z,a.y+sin(a.angle)*x-cos(a.angle)*z)-a.h:null
   group.setPose({distance:a.distance,time:elapsed,speed:a.speed,seatAlpha:a.sit,terrain,gait:a.gait,cycle:a.cycle,
    hold:tap?s:undefined,hand:tap?[s*.148,1.292+.078*sin(elapsed*2.68+a.id),.53+.037*sin(elapsed*5.34+a.id)]:undefined,
    look:a.sit?0:pending?.153:a.id===7?.12*sin(elapsed*.9):0})
  }
  render?.refresh()
 }
 function monitor(){
  for(const a of actors){
   if(a.sit===0){
    const k=grid.clearance(a.x,a.y)-a.r
    stats.minClearance=min(stats.minClearance,k)
    if(k<-.001)problem('wallHits',[a.id,a.x,a.y,k])
    const hit=leafHit(a)
    if(hit)problem('doorHits',[a.id,hit,a.x,a.y])
   }
   if(a.id===3){
    for(const offset of [.36,.74,1.12]){
     const x=a.x+offset*sin(a.angle),y=a.y-offset*cos(a.angle)
     const k=grid.clearance(x,y)-.344
     stats.minClearance=min(stats.minClearance,k)
     if(k<-.001)problem('wallHits',[a.id,x,y,k])
    }
   }
   for(const b of actors)if(a.id<b.id&&abs(a.h-b.h)<1.5){
    const gap=hypot(a.x-b.x,a.y-b.y)-a.r-b.r
    stats.minSpacing=min(stats.minSpacing,gap)
    if(gap<-.001)problem('bodyHits',[a.id,b.id,a.x,a.y,b.x,b.y,gap])
   }
  }
 }
 function update(dt,time){
  dt=max(0,min(dt,.24))
  const parts=max(1,Math.ceil(dt*30))
  if(dt>0)for(let i=0;i<parts;i++){advance(dt/parts);monitor()}
  pose()
 }
 function check(seconds=240){
  // Offline replay uses the exact wall, seat and door arrays of the built hall.
  const copy=doors.map(d=>({...d,open:d.id==='D12'?1:0})),sim=buildNav({...C,doors:copy,THREE:null})
  const dt=1/30
  for(let i=0;i<seconds*30;i++){
   sim.update(dt,dt*i)
   for(const d of copy){
    if(d.id==='D12'||d.kind==='staff'||d.kind==='fire'||d.h>=6||d.h<-.5)continue
    const near=sim.actors.some(a=>hypot(a.x-d.x,a.y-d.y)<1.5)
    d.open=near?min(1,d.open+dt/.38):max(0,d.open-dt/.46)
   }
  }
  return sim.stats
 }
 pose()
 return {actors,stats,grid,update,check,detail:near=>render?.detail(near),cull:camera=>render?.cull(camera),dispose:()=>render?.dispose(),get phase(){return phase}}
}



function lobbyCrowd199(C){
 let grid=cinemaGrid(C);const actors=[],{sin,cos,hypot,atan2,PI,min,max}=Math
 const stats={cell:grid.cell,obstacles:grid.obstacles,cells:grid.cells,problems:[],routes:0}
 function add(id,x,y,angle,state='visitor',steps=[]){
  const path=[[x,y],...steps],r=.28
  const a={id,x,y,h:0,angle,state,r,path,lane:0,dir:1,wait:id*.231,distance:0,speed:0,gait:id*.062}
  if(steps.length)stats.routes++
  actors.push(a)
  return a
 }
 // Reuse the ten occupants. Escort, stroller, check-in family and service
 // agents stay clear of the escalator, reveal lines and the emergency lane.
 add(1,43.58,6.3,-.21,'family')
 add(2,44.18,6.31,-.27,'family')
 add(3,31.45,6.19,-PI/2,'stroller')
 add(4,51.15,24.05,PI*.46,'visitor',[[53.47,24.05],[53.47,27.02]])
 add(5,47.60,33.8,0,'arriving',[[47.60,14.17],[47.60,11.30]])
 const k=C.cine199.tills[1]
 add(6,k.x-.71*sin(k.a),k.y+.71*cos(k.a),k.a,'kiosk')
 // Walk out once via the door side of C17, leaving the swing clear.
 // Subsequent pacing stays on the lobby side of the one-way transfer.
 const out=add(7,21.42,24.70,PI,'leaving',[[21.42,34.14],[20.83,35.14],[20.83,37.48],[24.55,37.48],[37.55,37.48],[45.67,37.48],[48.55,37.48],[48.55,19.01]])
 for(const [i,p] of C.cine199.staff.entries())add(i+8,p[0],p[1],-PI/2,'C8')
 add(10,51.35,17.33,PI,'cafe',[[51.35,21.61]])
 // Two ordinary shoppers, approaching opposite ends of the shared hall.
 // Neither is allowed to step across a closed sliding leaf.
 add(11,32.19,1.15,PI/2,'shopping',[[37.64,1.15],[37.64,-3.95]])
 add(12,42.84,-4.37,PI,'shopping',[[42.84,1.03],[47.79,1.03]])
 const render=C.THREE?cinemaCrowd(C,actors):null
 if(render)stats.draw=render.draw
 function step(a,dt){
  if(a.path.length===1)return
  if(a.wait>0){a.wait-=dt;a.speed=0;return}
  let [x,y]=a.path[a.lane+a.dir],u=x-a.x,v=y-a.y,d=hypot(u,v)
  if(d<.01){
   a.lane+=a.dir
   if(a===out&&a.lane===5&&a.path.length>5){
    a.path=a.path.slice(5);a.lane=0;a.dir=1;a.wait=.1;return
   }
   if(a.lane===0||a.lane===a.path.length-1){a.dir=-a.dir;a.wait=.8}
   a.speed=0;return
  }
  const angle=atan2(u,-v)-a.angle,tau=atan2(sin(angle),cos(angle))
  a.angle+=max(-dt*4,min(dt*4,tau))
  const q=min(d,dt*1.04*max(0,cos(tau))),nx=a.x+q*u/d,ny=a.y+q*v/d
  if(a.state==='shopping'&&C.section12?.slides199?.some(g=>g.open<.6&&Math.abs(nx+260-g.X)<.44))return
  if(grid.clearance(nx,ny)<a.r||actors.some(b=>b!==a&&hypot(nx-b.x,ny-b.y)<a.r+b.r+.246)){a.speed=0;return}
  a.x=nx;a.y=ny;a.speed=dt?q/dt:0;a.distance+=q;a.gait=(a.gait+q/1.16)%1
 }
 let t=0
 function update(dt,clock){
  t=clock;C.cineStep199?.(clock)
  const d12=C.doors.find(d=>d.id==='D12')
  if(d12&&!C._alarm199){
   const exiting=actors.some(a=>a.x<=(d12.open>.001?23.89:22.3)&&a.x>=20.28&&Math.abs(a.y-37.45)<2.44)
   const value=exiting?min(1,d12.open+dt/.52):max(0,d12.open-dt/.65)
   if(value!==d12.open)d12.setOpen(value)
  }
  const stair=C.doors.find(d=>d.id==='C-ST')
  if(stair&&!C._alarm199){
   const near=actors.some(a=>Math.abs(a.y-stair.y)<1.15&&Math.abs(a.x-stair.x)<1.65)
   const value=near?min(1,stair.open+dt/.50):max(0,stair.open-dt/.67)
   if(value!==stair.open)stair.setOpen(value)
  }
  for(const a of actors){
   step(a,dt);const G=a.model
   if(!G)continue
   G.position.set(a.x,0,-a.y);G.rotation.y=a.angle
   G.setPose({distance:a.distance,time:t,speed:a.speed,seatAlpha:0,gait:a.gait,cycle:1.16,
    hold:a.state==='kiosk'?1:undefined,hand:a.state==='kiosk'?[.106,1.24+.063*sin(t*2.68),.444]:undefined,
    look:a.state==='C8'?.09*sin(t*.76+a.id):0})
  }
  render?.refresh()
 }
 function check(){
  const failures=[]
  for(const a of actors){
   if(grid.clearance(a.x,a.y)<a.r)failures.push(['wall',a.id])
   for(const b of actors)if(b.id>a.id&&hypot(a.x-b.x,a.y-b.y)<a.r+b.r)failures.push(['pair',a.id,b.id])
  }
  return {pass:!failures.length,errors:failures,stats}
 }
 // Switch between two static grids only at a hatch state boundary.
 // Do not rebuild the entire plan at animation frame rate.
 const openGrid=grid
 let closedGrid=null,fireGrid=null
 C.refreshSnackGrid1910=()=>{
  if(C._alarm199)grid=fireGrid??=cinemaGrid(C)
  else if(C.cine199.hatch.clear)grid=openGrid
  else grid=closedGrid??=cinemaGrid({...C,obstacles:[...C.obstacles,[55.35,23.80,.70,1.20]]})
  stats.cells=grid.cells;stats.obstacles=grid.obstacles
 }
 C.refreshSnackGrid1910()
 return {actors,stats,get grid(){return grid},update,check,detail:near=>render?.detail(near),cull:camera=>render?.cull(camera),dispose:()=>render?.dispose(),get phase(){return 'lobby'}}
}


;
globalThis.theatreFns18={buildNav,buildStreet,buildHalls,cinemaGrid,cinemaCrowd}
})()
