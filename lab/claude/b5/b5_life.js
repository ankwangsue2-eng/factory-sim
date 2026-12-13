// 클로드 B5 — 사람(c13 걸음새를 three.js 로)과 차.
// 사람: 10점 발 자세 + 2마디 IK + 둥근 몸통, 부위마다 InstancedMesh. 색은 그 자리 구운 빛을 곱함.
(function(){
'use strict';
const K=window.B5K;
const L={};
const SHIRT=['#5b777d','#b68e72','#91977f','#72758b','#c4baa6','#8a4f45','#3e4a5c','#d8d3c9','#6b5b4e','#a3a88f','#b9a27a','#41545a'].map(K.hex);
const PANTS=['#4a5459','#2f3337','#6b6155','#3b4250','#8a8378','#24282c'].map(K.hex);
const HAIR=['#403b36','#2a2725','#5a4a3c','#77706a','#1f1d1c'].map(K.hex);
const SKIN=['#c89e80','#d2ab8e','#b98d70','#dcb79c'].map(K.hex);
const PAINT=['#e9e9e5','#e9e9e5','#bcbfc0','#6d7174','#232527','#232527','#2d3a52','#ded8cc','#8e2a28','#56604f'].map(K.hex);

// ── 차 몸통: 단면 고리를 앞뒤로 이어 붙임(유리 부분은 따로) ──
L.carGeo=function(THREE,len){const half=len/2,N=26;const body=[],glass=[];
  const st=[];for(let k=0;k<=N;k++){const u=-1+2*k/N;// -1 뒤, +1 앞
    const w=.9*(1-.32*Math.pow(Math.max(0,(Math.abs(u)-.72)/.28),2));
    const belt=u>.35?K.lerp(.88,.70,Math.pow((u-.35)/.65,1.2)):u<-.62?K.lerp(.92,.80,(-.62-u)/.38):(u>0?.88:K.lerp(.88,.92,-u/.62));
    const bot=.24+.14*Math.max(0,(Math.abs(u)-.82)/.18);
    let roof=belt,cab=false,glassTop=false;
    if(u<.40&&u>-.64){cab=true;if(u>.08){roof=K.lerp(1.42,belt,(u-.08)/.32);glassTop=true}else if(u<-.36){roof=K.lerp(1.42,belt,(-.36-u)/.28);glassTop=true}else roof=1.43+.02*Math.cos((u+.14)*6)}
    const wr=.70,z=u*half;
    const ring=[[-w*.9,bot,0],[-w,bot+.16,0],[-w,belt-.06,0],[-w*.97,belt,cab?1:0]];
    if(cab&&roof>belt+.04)ring.push([-wr,roof,glassTop?1:0],[wr,roof,cab?1:0]);else ring.push([-w*.82,belt+.03,0],[w*.82,belt+.03,0]);
    ring.push([w*.97,belt,0],[w,belt-.06,0],[w,bot+.16,0],[w*.9,bot,0]);
    st.push({z,ring})}
  for(let k=0;k<N;k++){const A=st[k].ring,B=st[k+1].ring;if(A.length!==B.length){// 고리 개수 다르면 가운데 점 맞춤
      continue}
    for(let i=0;i<A.length;i++){const j=(i+1)%A.length;const a=A[i],b=A[j],c=B[j],d=B[i];
      const isG=(a[2]===1&&b[0]!==a[0]&&i===3)||(i===4&&a[2]===1)||(i===5&&A.length===10&&false);
      const T=(i===3||i===5)&&A[3][2]===1&&B[3][2]===1?glass:(i===4&&A[4][2]===1&&B[4][2]===1?glass:body);
      T.push(a[0],a[1],st[k].z,c[0],c[1],st[k+1].z,b[0],b[1],st[k].z,a[0],a[1],st[k].z,d[0],d[1],st[k+1].z,c[0],c[1],st[k+1].z)}}
  // 고리 개수가 바뀌는 자리(앞·뒤 유리 시작)는 잇는 띠를 따로
  for(let k=0;k<N;k++){const A=st[k].ring,B=st[k+1].ring;if(A.length===B.length)continue;const sA=A.length===10?A:B,za=A.length===10?st[k].z:st[k+1].z,zb=A.length===10?st[k+1].z:st[k].z,o=A.length===10?B:A;
    // 같은 개수이므로 사실상 없음(둘 다 10개) — 안전망
  }
  // 앞뒤 마개
  for(const k of [0,N]){const R=st[k].ring,z=st[k].z;let cx=0,cy=0;R.forEach(p=>{cx+=p[0];cy+=p[1]});cx/=R.length;cy/=R.length;
    for(let i=0;i<R.length;i++){const a=R[i],b=R[(i+1)%R.length];if(k===0)body.push(cx,cy,z,b[0],b[1],z,a[0],a[1],z);else body.push(cx,cy,z,a[0],a[1],z,b[0],b[1],z)}}
  const mk=a=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.computeVertexNormals();return g};
  return {body:mk(body),glass:mk(glass)}};

L.create=function(THREE,S,opt){opt=opt||{};const rnd=K.rng(opt.seed||9);const grp=new THREE.Group();
  const toW=S.toW;
  const mat=new THREE.MeshLambertMaterial();
  const lightK=1.18;
  const litC=(c,x,z)=>{const l=S.lightAt(x,z);return [c[0]*l[0]*lightK,c[1]*l[1]*lightK,c[2]*l[2]*lightK]};
  // ── 사람 부위 묶음 ──
  const MAXP=opt.max||70;
  const limbG=new THREE.CapsuleGeometry(.5,1,3,8);
  const parts={limb:[limbG,MAXP*9],torso:[K.roundBox(THREE,.32,3),MAXP],pelvis:[K.roundBox(THREE,.3,2),MAXP],head:[new THREE.IcosahedronGeometry(.5,2),MAXP*6],foot:[K.roundBox(THREE,.3,2),MAXP*2]};
  const IM={};for(const k in parts){const m=new THREE.InstancedMesh(parts[k][0],mat,parts[k][1]);m.frustumCulled=false;m.castShadow=true;m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.setColorAt(0,new THREE.Color());grp.add(m);IM[k]=m}
  // 발밑 그림자(둥근 얼룩)
  const blobTex=(()=>{const n=64,d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const r=Math.hypot(x-n/2+.5,y-n/2+.5)/(n/2);const a=Math.max(0,1-r);const o=(y*n+x)*4;d[o]=d[o+1]=d[o+2]=0;d[o+3]=255*Math.pow(a,1.6)}const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.needsUpdate=true;t.magFilter=THREE.LinearFilter;return t})();
  const blobG=new THREE.PlaneGeometry(1,1);blobG.rotateX(-Math.PI/2);
  const blob=new THREE.InstancedMesh(blobG,new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false,opacity:.5,color:0x000000}),MAXP+8);blob.frustumCulled=false;blob.renderOrder=1;blob.count=0;grp.add(blob);
  const O=new THREE.Object3D(),Q=new THREE.Quaternion(),UP=new THREE.Vector3(0,1,0),V=new THREE.Vector3(),CC=new THREE.Color();
  const cnt={};
  const put=(k,col)=>{const m=IM[k];const i=cnt[k]++;O.updateMatrix();m.setMatrixAt(i,O.matrix);CC.setRGB(col[0],col[1],col[2]);m.setColorAt(i,CC)};
  const seg=(a,b,r,col)=>{V.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const len=V.length();if(!(len>1e-4))return;V.multiplyScalar(1/len);Q.setFromUnitVectors(UP,V);O.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);O.quaternion.copy(Q);O.scale.set(r*2,len/2,r*2);put('limb',col)};
  const part=(k,p,sx,sy,sz,yaw,pitch,col)=>{O.position.set(p[0],p[1],p[2]);O.rotation.set(pitch||0,yaw,0,'YXZ');O.scale.set(sx,sy,sz);put(k,col)};

  // ── 길(평면 좌표). y 있으면 에스컬레이터 높이, r=1 이면 그 구간 타고 감 ──
  const E1=S.esc[0],E2=S.esc[1];
  const P={door_out:[278.0,-36.5],door_in:[275.4,-36.5],lobA:[273.4,-36.2],lobN:[273.0,-32.2],w2:[272.6,-29.7],
    w2ev:[269.3,-29.4],toilet:[272.1,-44.0],strip_s:[275.7,-27.0],strip_n:[275.7,-14.0],w1:[274.3,-10.8],w1ev1:[271.6,-9.7],w1ev2:[271.6,-12.2]};
  const esc1=[[E1.x,E1.z0-.9,0],[E1.x,E1.z0,0],[E1.x,E1.zL,0,1],[E1.x,E1.zT,S.H],[E1.x,E1.zE,S.H]];
  const esc2=[[E2.x,E2.zE,S.H],[E2.x,E2.zT,S.H,1],[E2.x,E2.zL,0],[E2.x,E2.z0,0],[E2.x,E2.z0+1.4,0]];
  const lobbyIn=()=>{const r=rnd();
    if(r<.36)return {pts:[P.lobA,P.lobN,P.w2,...esc1],end:'vanish'};
    if(r<.58)return {pts:[P.lobA,P.lobN,P.w2,P.w2ev],end:'wait'};
    if(r<.78)return {pts:[P.lobA,[273.4,-40.5],P.toilet,rnd()<.5?[270.4,-47.2]:[273.5,-47.2]],end:'vanish'};
    return {pts:[P.lobA,P.lobN,[274.8,-29.6],P.strip_s,P.strip_n,P.w1,rnd()<.5?P.w1ev1:P.w1ev2],end:'wait'}};
  const lobbyOut=()=>{const r=rnd();
    if(r<.45)return [...esc2,[275.0,-12.2],P.strip_n,P.strip_s,[274.6,-30.0],P.lobA,P.door_in];
    if(r<.7)return [P.w2ev,P.w2,P.lobN,P.lobA,P.door_in];
    if(r<.85)return [rnd()<.5?P.w1ev1:P.w1ev2,P.w1,P.strip_n,P.strip_s,[274.6,-30.0],P.lobA,P.door_in];
    return [[272.1,-46.8],P.toilet,[273.4,-40.5],P.lobA,P.door_in]};
  // 주차 칸 ↔ 건널목
  const carSpot=()=>{const c=S.parked[Math.floor(rnd()*S.parked.length)];if(!c)return null;
    if(c.x<289.3){const side=rnd()<.5?-1:1;return [[c.x-1.0,c.z+side*1.25],[283.4,c.z+side*1.25]].concat(c.z+side*1.25>-36.5?[[283.4,-36.5]]:[[283.4,-36.5]])}
    const side=rnd()<.5?-1:1;return [[c.x+1.0,c.z+side*1.25],[295.3,c.z+side*1.25],[295.3,-40.3],[284.6,-40.3],[283.4,-36.5]]};
  const crossW=[[283.4,-36.5],[280.6,-36.5],P.door_out];
  const evA=[[278.2,-36.5],[278.0,-45.9],[283.2,-45.9],[287.6,-46.8],[287.6+(rnd()-.5)*3,-49.3]];
  const TYPES=[
    ()=>{const c=carSpot();if(!c)return null;const t=lobbyIn();return {pts:[...c,...crossW.slice(1),P.door_in,...t.pts],end:t.end}},
    ()=>{const t=lobbyIn();return {pts:[[287.6,-49.4],[287.6,-46.8],[283.2,-45.9],[278.0,-45.9],[278.2,-36.5],P.door_in,...t.pts],end:t.end}},
    ()=>{const o=lobbyOut();if(rnd()<.7){const c=carSpot();if(!c)return null;return {pts:[...o,P.door_out,[280.6,-36.5],...c.slice().reverse()],end:'vanish'}}return {pts:[...o,...evA],end:'wait'}},
    ()=>{// 로비에 머무는 사람
      const spots=[[266.4,-22.3],[266.6,-18.9],[268.6,-35.6],[268.2,-40.4],[272.2,-34.5],[275.8,-20.5],[266.8,-43.6],[272.0,-24.2]];const a=spots[Math.floor(rnd()*spots.length)];return {pts:[P.w2ev,P.w2,[a[0]+.4,a[1]+.4],a],end:'loiter'}},
    ()=>{const up=rnd()<.5;return {pts:up?[[263.1,-50.8],[263.1,-9.2]]:[[263.1,-9.2],[263.1,-50.8]],end:'vanish',staff:true}}];
  const WEIGHT=[.27,.08,.33,.22,.10];
  const people=[];
  function spawn(pre){let k=0,r=rnd(),acc=0;for(;k<WEIGHT.length;k++){acc+=WEIGHT[k];if(r<acc)break}const d=TYPES[Math.min(k,4)]();if(!d)return;
    const s=.93+rnd()*.13;const p={pts:d.pts.map(q=>q.slice()),i:0,t:0,end:d.end,sc:s,spd:(1.12+rnd()*.24)*s,dist:rnd()*10,lat:(rnd()-.5)*.6,yaw:0,wait:0,ride:false,
      shirt:d.staff?K.hex('#3c4a52'):SHIRT[Math.floor(rnd()*SHIRT.length)],pants:PANTS[Math.floor(rnd()*PANTS.length)],hair:HAIR[Math.floor(rnd()*HAIR.length)],skin:SKIN[Math.floor(rnd()*SKIN.length)],bag:rnd()<.3,loiter:d.end==='loiter'?2+Math.floor(rnd()*3):0};
    // 옆으로 비켜 걷기(같은 길 겹치지 않게)
    for(let i=0;i<p.pts.length;i++)if(p.pts[i][3]===undefined&&!(p.pts[i].length>=3)){const a=p.pts[Math.max(0,i-1)],b=p.pts[Math.min(p.pts.length-1,i+1)];const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;p.pts[i][0]+=-dz/l*p.lat;p.pts[i][1]+=dx/l*p.lat}
    if(pre){// 길 가운데쯤에서 시작
      const n=p.pts.length-1;p.i=Math.floor(rnd()*n*.8)}
    const a=p.pts[p.i],b=p.pts[Math.min(p.i+1,p.pts.length-1)];p.yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);
    people.push(p)}
  const pos=p=>{const a=p.pts[p.i],b=p.pts[Math.min(p.i+1,p.pts.length-1)];const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1e-3;const t=Math.min(1,p.t/l);
    return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,(a[2]||0)+((b[2]||0)-(a[2]||0))*t,l]};
  let density=1;
  function step(dt){
    const target=Math.round((opt.count||38)*density);
    if(people.length<target&&rnd()<dt*1.6)spawn(false);
    for(let k=people.length-1;k>=0;k--){const p=people[k];
      if(p.wait>0){p.wait-=dt;if(p.wait<=0){if(p.end==='loiter'&&p.loiter>0){p.loiter--;const spots=[[266.4,-22.3],[266.6,-18.9],[268.6,-35.6],[272.2,-34.5],[275.8,-20.5],[266.8,-43.6]];const a=spots[Math.floor(rnd()*spots.length)];const c=p.pts[p.pts.length-1];p.pts=[c,[a[0]+(rnd()-.5),a[1]+(rnd()-.5)]];p.i=0;p.t=0}else if(p.end==='loiter'){const c=p.pts[p.pts.length-1];p.pts=[c,P.w2,P.w2ev];p.i=0;p.t=0;p.end='vanish'}else{people.splice(k,1)}}continue}
      const a=p.pts[p.i];const riding=a[3]===1;const sp=riding?.5:p.spd;p.ride=riding;
      p.t+=sp*dt;if(!riding)p.dist+=sp*dt;
      let q=pos(p);while(p.t>=q[3]&&p.i<p.pts.length-1){p.t-=q[3];p.i++;if(p.i>=p.pts.length-1)break;q=pos(p)}
      if(p.i>=p.pts.length-1){if(p.end==='wait'){p.wait=4+rnd()*10;p.i=p.pts.length-1;p.t=0}else if(p.end==='loiter'){p.wait=8+rnd()*22}else{people.splice(k,1)}continue}
      const b=p.pts[p.i+1];const want=Math.atan2(b[0]-p.pts[p.i][0],b[1]-p.pts[p.i][1]);let d=want-p.yaw;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;p.yaw+=d*Math.min(1,dt*7)}}
  // ── 자세 그리기 ──
  function draw(){for(const k in IM)cnt[k]=0;let nb=0;
    for(const p of people){let x,z,y;if(p.i>=p.pts.length-1){const c=p.pts[p.pts.length-1];x=c[0];z=c[1];y=c[2]||0}else{const q=pos(p);x=q[0];z=q[1];y=q[2]}
      const moving=p.wait<=0&&!p.ride&&p.i<p.pts.length-1;const s=p.sc;
      const f=p.dist/(K.STRIDE*s);const hip=moving?K.gaitHip(f):.975;const bob=hip-.94,sh=hip+.43,hd=sh+.22;
      const r=p.yaw,cr=Math.cos(r),sr=Math.sin(r);const[wx,wz]=toW(x,z);
      const lp=(u,v,w)=>[wx+(u*cr+w*sr)*s,y+v*s,wz+(-u*sr+w*cr)*s];
      const Lc=c=>litC(c,x,z);const shirt=Lc(p.shirt),pants=Lc(p.pants),skin=Lc(p.skin),hair=Lc(p.hair),shoe=Lc(K.hex('#3b3f3c'));
      const fw=[sr,0,cr];
      for(const side of [-1,1]){const fs=f+(side<0?.5:0);const ft=moving?K.gaitFoot(fs):[side*.04,.075,0];
        const hipJ=lp(side*.095,hip-.05,0),ank=lp(side*.1,ft[1],ft[0]);const knee=K.ik2(hipJ,ank,.47*s,.444*s,fw);
        seg(hipJ,knee,.088*s,pants);seg(knee,ank,.066*s,pants);part('head',knee,.135*s,.13*s,.14*s,r,0,pants);
        part('foot',lp(side*.1,ft[1]-.035,ft[0]+.05),.11*s,.085*s,.27*s,r,-ft[2],shoe);
        const f0=((fs%1)+1)%1,walk=moving?(f0<.6?.348-1.16*f0:K.lerp(-.348,.348,(f0-.6)/.4)):0;
        const shJ=lp(side*.18,sh-.05,0),elb=lp(side*.215,1.11+bob,-walk*.65+.02),hand=lp(side*.2,.88+bob,-walk*.88+.06);
        seg(shJ,elb,.055*s,shirt);seg(elb,hand,.042*s,skin);part('head',hand,.075*s,.09*s,.07*s,r,0,skin)}
      part('torso',lp(0,(hip+sh)/2+.01,0),.37*s,.52*s,.25*s,r,0,shirt);
      part('pelvis',lp(0,hip-.04,0),.37*s,.26*s,.25*s,r,0,pants);
      seg(lp(0,sh-.04,0),lp(0,hd-.1,.01),.05*s,skin);
      part('head',lp(0,hd,.012),.18*s,.22*s,.19*s,r,0,skin);
      part('head',lp(0,hd+.045,-.022),.19*s,.15*s,.2*s,r,0,hair);
      if(p.bag)part('pelvis',lp(-.25,.95+bob,-.02),.08*s,.3*s,.32*s,r,0,Lc(K.hex('#5a4233')));
      // 그림자 얼룩
      O.position.set(wx,y+.012,wz);O.rotation.set(0,0,0);O.scale.set(.85*s,1,.85*s);O.updateMatrix();blob.setMatrixAt(nb++,O.matrix)}
    for(const k in IM){IM[k].count=cnt[k];IM[k].instanceMatrix.needsUpdate=true;if(IM[k].instanceColor)IM[k].instanceColor.needsUpdate=true}
    carBlob(nb)}
  // ── 차 ──
  const cg=L.carGeo(THREE,4.6),cgS=L.carGeo(THREE,3.6);
  const cars=S.parked.map((c,i)=>({x:c.x,z:c.z,yaw:c.yaw,len:c.len,paint:PAINT[(i*7+3)%PAINT.length]}));
  const mov={x:303,z:-43.1,yaw:-Math.PI/2,len:4.6,paint:K.hex('#e9e9e5'),d:0,stop:0,wheel:0};
  const PATH=[[305,-43.4],[283.2,-43.4],[280.6,-41.5],[280.4,-38],[280.4,-8.5]];
  const allCars=()=>cars.concat([mov]);
  const NC=cars.length+1;
  const carMesh={body:new THREE.InstancedMesh(cg.body,mat,NC),glass:new THREE.InstancedMesh(cg.glass,new THREE.MeshLambertMaterial(),NC),bodyS:new THREE.InstancedMesh(cgS.body,mat,2),glassS:new THREE.InstancedMesh(cgS.glass,new THREE.MeshLambertMaterial(),2)};
  for(const k in carMesh){carMesh[k].castShadow=true;carMesh[k].frustumCulled=false;grp.add(carMesh[k])}
  const wheelG=new THREE.CylinderGeometry(.32,.32,.22,14);wheelG.rotateZ(Math.PI/2);
  const wheels=new THREE.InstancedMesh(wheelG,mat,NC*4);wheels.frustumCulled=false;grp.add(wheels);
  const lampG=new THREE.BoxGeometry(1,1,1);const lamps=new THREE.InstancedMesh(lampG,new THREE.MeshBasicMaterial(),NC*4);lamps.frustumCulled=false;grp.add(lamps);
  // 움직이는 차 앞 불빛(바닥에 밝은 얼룩)
  const pool=new THREE.Mesh(blobG,new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:0x6e6a5c}));pool.renderOrder=1;grp.add(pool);
  function drawCars(){let nb=0,ns=0,nw=0,nl=0;const cc=new THREE.Color();
    for(const c of allCars()){const small=c.len<4;const[wx,wz]=toW(c.x,c.z);const l=S.lightAt(c.x,c.z);const k=lightK*.95;
      O.position.set(wx,0,wz);O.rotation.set(0,c.yaw,0);O.scale.set(1,1,1);O.updateMatrix();
      const pc=[c.paint[0]*l[0]*k,c.paint[1]*l[1]*k,c.paint[2]*l[2]*k];const gc=[.16*l[0],.19*l[1],.21*l[2]];
      if(small){carMesh.bodyS.setMatrixAt(ns,O.matrix);carMesh.bodyS.setColorAt(ns,cc.setRGB(...pc));carMesh.glassS.setMatrixAt(ns,O.matrix);carMesh.glassS.setColorAt(ns,cc.setRGB(...gc));ns++}
      else{carMesh.body.setMatrixAt(nb,O.matrix);carMesh.body.setColorAt(nb,cc.setRGB(...pc));carMesh.glass.setMatrixAt(nb,O.matrix);carMesh.glass.setColorAt(nb,cc.setRGB(...gc));nb++}
      const half=c.len/2,ax=half*.62,cyw=Math.cos(c.yaw),syw=Math.sin(c.yaw);
      const at=(u,v,w)=>[wx+u*cyw+w*syw,v,wz-u*syw+w*cyw];
      for(const u of [-.75,.75])for(const w of [-ax,ax]){const p=at(u,.32,w);O.position.set(...p);O.rotation.set(c===mov?mov.wheel:0,c.yaw,0,'YXZ');O.scale.set(1,1,1);O.updateMatrix();wheels.setMatrixAt(nw,O.matrix);wheels.setColorAt(nw,cc.setRGB(.11*l[0],.11*l[1],.12*l[2]));nw++}
      const on=c===mov;
      for(const u of [-.62,.62]){let p=at(u,.72,half-.04);O.position.set(...p);O.rotation.set(0,c.yaw,0);O.scale.set(.32,.09,.04);O.updateMatrix();lamps.setMatrixAt(nl,O.matrix);lamps.setColorAt(nl,on?cc.setRGB(1,1,.95):cc.setRGB(.75*l[0],.76*l[1],.74*l[2]));nl++;
        p=at(u,.82,-half+.03);O.position.set(...p);O.updateMatrix();O.scale.set(.34,.08,.04);O.updateMatrix();lamps.setMatrixAt(nl,O.matrix);lamps.setColorAt(nl,on?cc.setRGB(1,.18,.12):cc.setRGB(.42*l[0],.08,.07));nl++}}
    for(const k in carMesh){const m=carMesh[k];m.count=k.endsWith('S')?ns:nb;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
    wheels.count=nw;lamps.count=nl;for(const m of [wheels,lamps]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
    const[wx,wz]=toW(mov.x,mov.z);pool.position.set(wx+Math.sin(mov.yaw)*4.2,.015,wz+Math.cos(mov.yaw)*4.2);pool.rotation.set(0,mov.yaw,0);pool.scale.set(3.2,1,5.5);pool.visible=mov.vis!==false}
  function carBlob(nb){for(const c of allCars()){if(c===mov&&mov.vis===false)continue;const[wx,wz]=toW(c.x,c.z);O.position.set(wx,.011,wz);O.rotation.set(0,c.yaw,0);O.scale.set(2.6,1,c.len+.9);O.updateMatrix();if(c===mov)blob.setMatrixAt(nb++,O.matrix)}
    blob.count=nb;blob.instanceMatrix.needsUpdate=true}
  // 움직이는 차: 길 따라, 앞에 사람 있으면 멈춤
  const plen=[];let ptot=0;for(let i=0;i<PATH.length-1;i++){const l=Math.hypot(PATH[i+1][0]-PATH[i][0],PATH[i+1][1]-PATH[i][1]);plen.push(l);ptot+=l}
  function carAt(d){let i=0;while(i<plen.length-1&&d>plen[i]){d-=plen[i];i++}const t=Math.min(1,d/plen[i]);const a=PATH[i],b=PATH[i+1];return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.atan2(b[0]-a[0],b[1]-a[1])]}
  let gap=0;
  function stepCar(dt){if(gap>0){gap-=dt;mov.vis=false;return}mov.vis=true;
    let blocked=false;const fx=Math.sin(mov.yaw),fz=Math.cos(mov.yaw);
    for(const p of people){if(p.i>=p.pts.length-1)continue;const q=pos(p);if(q[2]>.1)continue;const dx=q[0]-mov.x,dz=q[1]-mov.z;const ahead=dx*fx+dz*fz,lat=Math.abs(-dx*fz+dz*fx);if(ahead>1.5&&ahead<6.5&&lat<1.6){blocked=true;break}}
    const want=blocked?0:3.0;mov.v=K.lerp(mov.v||0,want,Math.min(1,dt*(blocked?3:1.2)));
    mov.d+=mov.v*dt;mov.wheel+=mov.v*dt/.32;
    if(mov.d>=ptot){mov.d=0;gap=6+rnd()*10}
    const c=carAt(mov.d);mov.x=c[0];mov.z=c[1];let dy=c[2]-mov.yaw;while(dy>Math.PI)dy-=2*Math.PI;while(dy<-Math.PI)dy+=2*Math.PI;mov.yaw+=dy*Math.min(1,dt*4)}
  // 미리 채워 두기
  for(let i=0;i<(opt.count||38);i++)spawn(true);
  for(let i=0;i<40;i++){step(.25)}
  mov.d=ptot*.35;
  const api={group:grp,people,mov,
    tick(dt){dt=Math.min(dt,.1);step(dt);stepCar(dt);draw();drawCars()},
    setDensity(d){density=d},
    count:()=>people.length,
    // 따라 볼 사람: 걷고 있는 사람 하나(사라지면 다른 사람)
    focus(){if(!api._f||people.indexOf(api._f)<0||api._f.i>=api._f.pts.length-2){api._f=people.find(p=>{if(p.ride||p.wait>0||p.i>=p.pts.length-3||p.pts[p.i][2]>0)return false;const q=pos(p);return S.zoneAt(q[0],q[1])===2&&q[1]>-44&&q[1]<-30})||people.find(p=>!p.ride&&p.wait<=0&&p.i<p.pts.length-3)||people[0]}const p=api._f;if(!p)return null;
      const q=p.i>=p.pts.length-1?p.pts[p.pts.length-1]:pos(p);return [q[0],q[1],p.yaw]}};
  api.tick(.016);return api};
window.B5L=L;
})();
