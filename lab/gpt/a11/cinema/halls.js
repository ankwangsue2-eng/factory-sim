// AN'S CINEMA · plan x east / y north / heights in metres. R11.
// Visual risers and the navigation height sampler share the same runs and landings.
function buildHalls(C) {
  const {THREE:T,box,bar,art,text,wall,door,obstacle,layer,tally}=C;
  const halls=C.halls=[],wheel=C.wheelchairSeats=[];
  const gold='#B89B6A', bronze='#6E5233',black='#0B0B0D';
  const strip=C.glow('#FFB060',.15), lamp=C.glow('#FFF1CC',.6);
  const chairMat=C.mtl('#ffffff').clone(); chairMat.vertexColors=true;
  const shadow=(x,y,h,w,d,a=.63)=>C.ao(x,y,h,w,d,a);
  const lift=(c,t)=>new T.Color(c).multiplyScalar(t).getHex();
  const near=(v,l,r)=>l<=v && v<r;
  const profiles=[
    null,
    // Layer, bounds, carpet, wall face, ceiling, colour of seats, height and projected screen.
    {name:'IMAX',group:'main',x0:22.5,x1:46,y0:13,y1:36.4,base:0,top:13.4,
     carpet:'#2A1E22',acoustic:'#2C2724',lid:'#111111',seat:'#5B1F2B',back:'#1A1A1A',
     screen:[23.95,24.7,6.7,20,11,'E'],projection:[45.85,24.7,5.95],
     doors:[['D8a','E',33.5,1.8],['D8b','E',30,1.8],['D9a','W',15.5,1.8,0,'fire'],['D9b','W',33.5,1.8,0,'fire']]},
    {name:'4D',group:'low',x0:22.5,x1:40,y0:42,y1:58,base:0,top:6.2,
     carpet:'#22252B',acoustic:'#26282C',lid:'#111111',seat:'#1E1E1E',back:'#161719',
     screen:[24,50,2.9,12,6.5,'E'],projection:[39.85,50,4.85],
     doors:[['D10','E',55.5,1.8],['D11a','W',44,1.5,0,'fire'],['D11b','N',25,1.5,0,'fire']]},
    {name:'Recliner',group:'high',x0:22.5,x1:40,y0:42,y1:58,base:7,top:15,
     carpet:'#2B2420',acoustic:'#3A2E26',lid:'#151B2E',seat:'#7A5236',back:'#5C3B29',
     screen:[22.8,50,9.8,9,3.8,'E'],projection:[39.85,50,11.35],
     doors:[['H3a','E',43.5,1.8],['H3b','E',56.5,1.8],['H3W','W',50,1.8,7,'fire']]},
    {name:'Premium',group:'high',x0:50,x1:60,y0:13.5,y1:37.5,base:7,top:16,
     carpet:'#1F2A44',acoustic:'#4A3020',lid:'#0E1222',seat:'#1F2A44',back:'#172134',
     screen:[55,37.2,10.3,8.5,4.6,'S',25],projection:[55,15.62,14.35],
     doors:[['H4W','W',34.5,1.8],['H4E','E',34.5,1.8,7,'fire'],['H4S','S',55,1.8,10.75]]}
  ];
  // Individual chairs share a mould. X is depth, positive towards the backrest.
  // The rounded profile, dark lower edge, piping and small changes of value are in
  // vertex colours, so no separate draw is needed for armrests or head pads.
  function seatMould(id,p,distant=false,folded=false) {
    const P=[],K=[],cushion=p.seat, hi=lift(cushion,1.36);
    const recline=id===3, motion=id===2, lux=id===4;
    const width=[0,.82,.735,.79,.617][id], inner=width-(lux?.119:.183);
    const armCol=motion?'#282A2F':id===1?'#19181B':lift(cushion,.79);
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
    if(motion)solid(-.285,0,.08,.37,width*.78,.052,'#393C40');
    if(recline){
      solid(-.274,0,.132,.282,inner*.52,.099,'#342823');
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
    C.add(mesh);if(row<=4)C.flicker(id,mesh);
    if(id<=2)obstacle(x,y,.75,id===1?.82:.735);
    shadow(x,y,h,id===4?.82:id===3?1.80:1.36,id===4?1.13:1.25,.79);
    if(companion){tally('companion'+id);return}
    C.seats.push([id,x,y,h,row,k]);tally('seats'+id);
  }
  function bay(id,x,y,h){
    // Painted wheelchair pictogram, heading towards the screen.
    const w=id>=3?.90:1.4,d=id>=3?1.4:.90;
    wheel.push([id,x,y,h,w,d]);tally('wheelchair'+id);
    for(const s of [-1,1]){
      box(x,y+s*(d/2-.013),h+.004,w,.026,.004,'#8798AE');
      box(x+s*(w/2-.013),y,h+.004,.026,d,.004,'#8798AE');
    }
    const blue='#1F5AA6',ink='#FEFEFE', H=h+.014;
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

  // The material skin is split on every door axis: no invisible wall is put
  // across the opening. The upper portion moves to the removable ceiling layer.
  function enclosure(id,p){
    const {x0,x1,y0,y1,base,top,group}=p;
    layer(group);
    const isPremium=id===4;
    function edge(face,start,end,at,rise=0){
      const vert=face==='E'||face==='W',sign=(face==='N'||face==='E')?1:-1;
      const pt=(a,depth)=>vert?[at+sign*depth,a]:[a,at+sign*depth];
      const faceBox=(mid,dp,h,len,thickness,H,color)=>box(...pt(mid,dp),h,vert?thickness:len,vert?len:thickness,H,color);
      const slots=p.doors.filter(e=>e[1]===face&&near(e[2],start,end)).sort((a,b)=>a[2]-b[2]);
      const screenSide=isPremium?face==='N':face==='W';
      const landingSide=isPremium&&face==='S';
      const cap=landingSide?13.155:screenSide?top:base+3.025+rise;
      function segment(a,b){
        if(b-a<.003)return;
        wall(...pt(a,0),...pt(b,0),base,cap-base,p.acoustic,.14);
        faceBox((a+b)*.5,0,cap-.034,b-a,.159,.035,'#1B1919');
        if(!screenSide) {
          const pitch=isPremium?.155:1.2;
          const span=b-a;
          for(let i=1;i*pitch<span;i++){
            const mid=a+i*pitch;
            // Walnut battens in hall 4, textile reveal joints in the other rooms.
            const color=isPremium?'#1B110E':'#0E0C0D',w=isPremium?.032:.017;
            if(C.plane)C.plane(...pt(mid,-.073),(base+cap-.038)*.5,w,cap-base-.038,
                               {E:'W',W:'E',N:'S',S:'N'}[face],C.mtl(color));
            else faceBox(mid,-.074,base,w,.012,cap-base-.038,color);
          }
          faceBox((a+b)/2,-.074,base+2.385,span,.012,.02,'#131215');
          faceBox((a+b)/2,-.073,base,span,.014,.116,'#131215');
          if(slots.some(s=>!s[5])){
            faceBox((a+b)/2,.074,base,span,.016,cap-base-.035,'#2B2E3A');
            faceBox((a+b)/2,.084,base+2.72,span,.016,.19,'#4A3020');
            faceBox((a+b)/2,.084,base+.10,span,.016,.023,strip);
          }
        }
      }
      let s=start;
      for(const [did,side,v,w,h=base,kind='hall'] of slots){
        segment(s,v-w/2);
        if(h>base)faceBox(v,0,base,w,.14,h-base,p.acoustic);
        if(cap-h>2.3)faceBox(v,0,h+2.3,w,.14,cap-h-2.3,p.acoustic);
        door(did,...pt(v,0),h,w,face,kind);
        if(kind==='hall'&&!landingSide){
          faceBox(v,.088,h+2.43,.965,.056,.345,bronze);
          art('관사인_0'+id+'.png',...pt(v,.121),h+2.6,.9,.3,face);
        }
        if(face==='E'&&id===4)text('비상구',...pt(v,-.113),h+2.695,.46,.13,'W','#EFFEE4','#155A3A');
        s=v+w*.5;
      }
      segment(s,end);
      if(cap<top){
        layer(group+'Lid');
        faceBox((start+end)*.5,id===1&&face==='E'?-.021:0,cap,end-start,.14,top-cap,p.acoustic);
        for(let v=start+1.2;v<end-.04;v+=1.2)
          faceBox(v,-.075,cap,.018,.012,top-cap,black);
        for(let z=base+4.8;z<top;z+=2.4)if(z>cap)
          faceBox((start+end)*.5,-.075,z,end-start,.012,.02,black);
        layer(group);
      }
    }
    edge('S',x0,x1,y0+(id===2?.06:0));edge('N',x0,x1,y1);
    for(const [side,pos] of [['E',x1],['W',x0]]){
      if(isPremium){
        // Section line rises with the bank of seats so backs never stick
        // above an apparent gap between the side wall and the rear landing.
        edge(side,y0+.07,18.8,pos,3.13);
        edge(side,18.8,23.95,pos,2.80);
        edge(side,23.95,28.55,pos,1.70);
        edge(side,28.55,32,pos,.85);
        edge(side,32,y1-.07,pos);
      }else edge(side,y0+.07,y1-.07,pos);
    }
    function number(x,y,F,sub){
      const sg=F==='W'?-1:1;
      const H=id===1?.90:.64;
      text(String(id),x+sg*.098,y,base+1.59,.615,H*1.07,F,'#FED599',null);
      text(String(id),x+sg*.115,y,base+1.59,.569,H,F,'#A98151',null);
      if(sub)text(sub,x+sg*.105,y,base+1.59-H/2-.137,.60,.142,F,'#C7A975',null);
      C.light(x+sg*.15,y,base,.72,1.10,'#FFBD6B',.2);
    }
    if(id===1)number(46,31.8,'E','IMAX');
    if(id===2)number(40,54,'E','4D');
    if(id===3){number(40,45,'E');number(40,55,'E')}
    if(id===4)number(50,32.96,'W');
    layer(group+'Lid');
    box((x0+x1)/2,(y0+y1)/2,top,x1-x0,y1-y0,.1,p.lid);
    if(isPremium){
      let seed=419;
      const rand=()=>((seed=seed*16807%2147483647)/2147483647);
      const P=[],K=[];
      for(let i=0;i<300;i++){
        const x=x0+.1+rand()*9.8,y=y0+.1+rand()*23.8,r=.011+.018*rand(),h=top-.006;
        const c=new T.Color('#FFF4DC').convertSRGBToLinear().multiplyScalar(.10+.40*rand());
        P.push(x-r,h,-y-r,x+r,h,-y-r,x+r,h,-y+r,x-r,h,-y-r,x+r,h,-y+r,x-r,h,-y+r);
        for(let j=0;j<6;j++)K.push(c.r,c.g,c.b);
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();
      g.setAttribute('color',new T.Float32BufferAttribute(K,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length*2/3),2));
      C.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true})));
      tally('premiumStars',300);
    }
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
        box(x-deep,y+t*(w/2+.075),z0-.03,.14,.15,H+.065,black);
        const curtain=id===1?'#131112':id===2?'#141416':'#2D2021';
        for(let i=0;i<7;i++){
          const Y=y+t*(w/2+.195+.108*i);
          const hem=Math.max(z0-.42,p.base+.045);
          box(x+.045+.032*(i%2),Y,hem,.15,.103,Math.min(H+.375,p.top-hem-.035),
              i%2?curtain:lift(curtain,1.47),t*(i%2?.20:-.22));
        }
      }
      if(id!==2){
        box(x-deep,y,z1,.14,w+.30,.15,black);
        const foot=box(x-deep,y,z0-.15,.14,w+.30,.15,black);
        // The approved H3W and display share a centre line. Preserve both
        // survey points. In the open-door test roll up the lower edge first.
        if(id===3&&surface?.isMesh&&foot?.isMesh){
          const door3=C.doors.find(d=>d.id==='H3W');
          const swing=door3.setOpen.bind(door3),baseY=foot.position.y;
          foot.userData.articulated=true;
          door3.setOpen=function(v){
            const u=Math.min(1,Math.max(0,v)),rise=Math.min(1,u*3)*1.72;
            surface.scale.y=1-rise/H;surface.position.y=h+rise*.5;
            foot.position.y=baseY+rise;foot.updateMatrix();foot.userData.rewrite?.();
            this.clearHeight=z0-.15+rise-p.base;
            swing(Math.max(0,(u-1/3)*1.5));
          };
          door3.setOpen(0);
        }
      }else{
        box(x-.074,y,z1,.14,w+.31,.05,black);
        box(x+.04,y,-.42,.05,w+.31,.43,black);
      }
      if(id===1){
        box(x-.045,y,.001,.16,w+.30,z0-.14,black);
        box(x+.10,y,.025,.40,w+.6,.107,'#1B1718');
      }
      if(id<=2)obstacle(x,y,.25,w+1.8);
      if(id===3)C.hallInterferences=[{door:'H3W',screen:id,deltaX:.3}];
    }else{
      // 25 m radius, bowing approximately 36 cm towards the audience.
      const bend=t=>y-r+Math.sqrt(r*r-t*t);
      for(const s of [-1,1]){
        const x1=x+s*(w+.15)/2;
        box(x1,bend(w/2)-.012,z0-.15,.153,.115,H+.30,black,-s*.17);
        for(let i=0;i<6;i++)
          box(x+s*(w*.5+.193+i*.076),bend(w*.5)+.09-.019*i,p.base+.01,
              .091,.184,z1-p.base+.42,i%2?'#5E1F2A':'#451C24',s*(i%2?.4:-.4));
      }
      for(let i=0;i<16;i++){
        const a=(i/16-.5)*w,b=a+w/16,mid=(a+b)*.5;
        for(const z of [z0-.15,z1])box(x+mid,bend(mid)+.007,z,Math.hypot(b-a,bend(b)-bend(a))+.004,.10,.15,black,Math.atan2(bend(b)-bend(a),b-a));
      }
    }
    return surface;
  }
  function projector(id,p){
    layer(p.group+'Lid');
    if(id===1||id===3){
      const [a,b,c,d,f,t]=id===1?[46.3,49.7,20,30,4.5,7]:[40.3,43.4,47,53,9.7,12.9];
      box((a+b)/2,(c+d)/2,f-.10,b-a,d-c,.10,'#27252B');
      for(const y of [c,d])box((a+b)/2,y,f,b-a,.12,t-f,p.acoustic);
      box(b,(c+d)/2,f,.12,d-c,t-f,p.acoustic);
      box(a,(c+d)/2,f,.12,d-c,.76,p.acoustic);
      const l=p.projection[2];
      for(const y of [p.projection[1],p.projection[1]+.78]){
        box(a+.78,y,f,.57,.73,l-f-.16,black);
        box(a+.58,y,l-.17,.88,.54,.39,'#484547');
        bar(a+.22,y,l,a+.019,y,l,.116,black,12);
        box(p.x1-.083,y,l-.15,.032,.4,.30,'#141619');
        box(p.x1-.106,y,l-.085,.03,.256,.17,lamp);
      }
    }
    if(id===4){
      box(55,14.5,13.10,8,2,.10,'#211C1B');
      for(const x of [51,59])box(x,14.5,13.2,.122,2,2.8,p.acoustic);
      box(55,15.5,13.2,8,.095,2.8,p.acoustic);
      for(const x of [55,55.78]){
        box(x,14.9,13.2,.61,.54,1.02,black);box(x,14.8,14.2,.58,.88,.35,'#3A3B41');
        box(x,15.56,14.2,.40,.04,.30,black);box(x,15.59,14.27,.272,.03,.16,lamp);
      }
    }
    const [x,y,z]=p.projection;
    if(id===2){box(x,y,z-.15,.16,.55,.30,black);box(x-.082,y,z-.083,.02,.25,.166,lamp)}
    layer(p.group);
  }

  function seatsFacingWest(id,p){
    // Side aisles are honest stairs. Along the first two halls there is
    // another stair down at the east end from the last row to the vestibule.
    const is1=id===1,is2=id===2,is3=id===3;
    const first=is1?29.8:is2?27.4:28.6,pitch=is1?1.7:is2?1.56:2;
    const rows=is1?7:is2?5:6, halfRise=is3?.165:.15;
    const centre=is1?24.7:is2?49.78:50;
    const half=is1?8.1:is2?5.3:4.9,aisle=is1?1.4:is2?1.38:1.20;
    const end=is3?39.92:first+pitch*rows;
    const width=half*2;
    const base=p.base,carpet=p.carpet;
    const top=base+(rows-1)*halfRise*2;
    const sideTreads=[];
    let east=end;
    const stage=(x,y,X,Y,h,c)=>{
      if(h>base)box((x+X)/2,(y+Y)/2,base,X-x,Y-y,h-base,c);
    };
    for(let row=0;row<rows;row++){
      const front=first+row*pitch,h=base+halfRise*2*row;
      const behind=row===rows-1?end:front+pitch, label=String.fromCharCode(65+row);
      stage(front,centre-half,behind,centre+half,h,carpet);
      const count=(row===rows-1)?(is1?15:is2?9:5):(is1?18:is2?12:10);
      const x=front+(is1?1.16:is2?.99:row===5?.79:1.225);
      for(let j=0;j<count;j++){
        const offset=is3?(row===5?5+j:j):j;
        const y=centre+(is1?(j-(count-1)/2)*.86:
          is2?(j-(count-1)/2)*.773+(Math.floor(j/4)-1)*.417:
               -4.5+.80*offset+.45*Math.floor(offset/2));
        chair(id,x,y,h,row+1,j+1);
        if(is3&&offset%2===1&&offset!==9){
          box(x-.054,y+.625,h,.252,.27,.576,'#2A211A');
          box(x-.14,y+.625,h+.576,.57,.405,.055,'#5A3B26');
          box(x-.14,y+.625,h+.63,.516,.351,.006,'#765032');
        }
        if(is2&&j%4===0){
          const n=Math.min(4,count-j);
          box(x-.09,y+.773*(n-1)/2,h,.58,.773*n-.07,.142,'#111214');
          box(x-.388,y+.773*(n-1)/2,h+.092,.018,.773*n-.18,.015,bronze);
        }
      }
      if(is2){
        for(const s of [-1,1]){
          const yp=centre+s*((count-1)/2*.773+.847);
          box(x,yp,h,.29,.035,.42,bronze);
          text(label,x,yp+s*.026,h+.276,.18,.152,s===1?'N':'S','#F4DBAB','#30292A');
        }
      }
      if(is3)box(front+.027,centre,h+.01,.044,width-.18,.016,strip);
      if(row===0)continue;
      const a=first+(row-1)*pitch+.43;
      sideTreads.push([a,a+pitch/2,h-halfRise,1],
        [a+pitch/2,row===rows-1?end:a+pitch,h,1]);
    }
    if(!is3){
      const n=(rows-1)*2, d=is1?.30:.366;
      for(let i=0;i<n;i++)sideTreads.push([end+d*i,end+d*(i+1),top-halfRise*i,-1]);
      east=end+d*n;
    }
    const hAt=(x,y)=>{
      if(Math.abs(y-centre)<half){
        if(x<first||x>=end)return base;
        return base+2*halfRise*Math.min(rows-1,Math.floor((x-first+1e-8)/pitch));
      }
      if(Math.abs(y-centre)>=half+aisle)return base;
      for(const [a,b,H] of sideTreads)if(near(x,a,b))return H;
      return base;
    };
    C['hall'+id+'Height']=hAt;
    for(const s of [-1,1]){
      const ay=centre+s*(half+aisle/2);
      let ix=0;
      for(const [a,b,h,dir] of sideTreads){
        // Fold away the corner at the 3관 door, preserving its clear aperture.
        const cut=(is3&&b>39)?.52:0;
        const yy=ay-s*cut/2;
        stage(a,yy-(aisle-cut)/2,b,yy+(aisle-cut)/2,h,carpet);
        const nose=dir===1?a+.034:b-.034;
        box(nose,yy,h+.002,.033,aisle-cut-.06,.012,strip);
        if(!(ix++%2)){
          const edge=centre+s*(half+aisle-cut-.083);
          box(nose+.022*dir,edge,h+.011,.093,.058,.019,lamp);
          C.light(nose+.17*dir,edge-s*.16,h,.62,.83,'#FFB86B',.19);
        }
      }
      const edge=centre+s*(half+aisle-.016);
      function rail(a,b,h1,h2,y){
        bar(a,y,h1+.85,b,y,h2+.85,.028,bronze,6);
        const parts=Math.ceil((b-a)/2.26);
        for(let k=0;k<=parts;k++){
          const f=k/parts,x=a+(b-a)*f;
          bar(x,y,Math.max(base,hAt(x,y)-.035),x,y,h1+(h2-h1)*f+.85,.021,bronze,5);
        }
      }
      rail(first,first+(rows-1)*pitch,base,top,edge);
      const stop=is3?end-.97:end;
      rail(first+(rows-1)*pitch,stop,top,top,edge);
      if(!is3)rail(end,east,top,base,edge);
      if(id<=2)obstacle((first+east)/2,edge,east-first,.06);
    }
    if(is3){
      bay(id,39.20,45.95,8.65);bay(id,39.20,47.48,8.65);
    }else{
      // Step-free bays on the inner shoulders of row A.
      bay(id,first-1.03,centre-half+.57,base);
      bay(id,first-1.03,centre+half-.57,base);
      const ey=centre+half;
      // Rails at the upper landing, set back from both access aisles.
      bar(end-.032,centre-half+.113,top+.85,end-.032,ey-.113,top+.85,.028,bronze,6);
      for(let i=0;i<=8;i++){
        const y=centre-half+.113+(width-.226)*i/8;
        bar(end-.032,y,top,end-.032,y,top+.85,.022,bronze,5);
      }
      obstacle(end-.032,centre,.09,width-.186);
    }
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
        const x=55+s*3.45, rail=55+s*4.13;
        box(55+s*4.475,front-length*.5,7,.95,length,h-6.94,carpet);
        const half=length/2;
        for(let m=0;m<2;m++){
          const H=h+m*.15,y=front-m*half;
          box(x,y-half/2,7,1.1,half,H-7,carpet);
          box(x,y-.035,H+.004,1.047,.034,.009,strip);
          box(x+s*.477,y-.067,H+.02,.095,.064,.018,lamp);
          box(x+s*.459,y-half/2,H+.005,.028,half,.004,gold);
        }
        box(55+s*2.68,front-length/2,h+.004,.026,length,.004,gold);
        C.light(x,front-.17,h,.77,.69,'#FFBC7A',.18);
        if(n%2===0||n===11)bar(rail,front-.1,h+.037,rail,front-.1,h+.85,.019,bronze,5);
      }
    }
    for(const x of [50.87,59.13])bar(x,32.37,7.85,x,18.79,11.61,.028,bronze,6);
    box(55,16.15,7,9.858,5.30,3.75,carpet);
    bay(4,54.0,17.27,10.75);bay(4,55.2,17.27,10.75);
    // Two companion fold-down positions: separate from 12 x 8 numbered seats.
    for(const x of [53.055,56.145])chair(4,x,17.27,10.75,13,0,true);
    for(const x of [51.3,58.7])box(x,16.15,10.754,.034,5.3,.005,gold);
    C.hall4Height=(x,y)=>{
      if(y>=32)return 7;
      if(y<18.8)return 10.75;
      const n=Math.min(11,Math.floor((32-y)/1.15));
      return 7.15+.30*n+((Math.abs(x-55)>=2.9 && (32-1.15*n-y)>=(n===11?.275:.575))?.15:0);
    };
  }
  for(let id=1;id<=4;id++){
    const p=profiles[id];
    layer(p.group);
    box((p.x0+p.x1)*.5,(p.y0+p.y1)*.5,p.base-.17,p.x1-p.x0,p.y1-p.y0,.17,p.carpet);
    enclosure(id,p);
    masking(id,p);projector(id,p);
    if(id===4)premium(p);else seatsFacingWest(id,p);
    halls.push({id,...p,rows:[0,7,5,6,12][id]});
    tally('auditoria');
  }
  layer('main');
}
