// 기계 3D 모형 교체 (Blender 제작) — 기존 기계 그룹의 위치·움직임 로직은 그대로, 겉모습만 바꿈
// 1단계: 지게차(fk). 마스트(3단)·캐리지·포크·체인은 기존 carriage 높이를 따라 매 프레임 움직임.
(function(){const S=window.SIM;if(!S||!S.fk)return;const THREE=window.THREE||S.THREE;
// ---------- 공통: JSON → GLB 재조립 → GLTFLoader.parse (vehicles.js와 같은 방식) ----------
function loadMach(name){return fetch('assets/mach_'+name+'.json').then(r=>{if(!r.ok)throw new Error('mach_'+name);return r.text()}).then(txt=>new Promise((ok,bad)=>{
 const j=JSON.parse(txt);const b64=j.buffers[0].uri.split(',')[1];delete j.buffers[0].uri;const bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));const js=new TextEncoder().encode(JSON.stringify(j));const jp=(4-js.length%4)%4,bp=(4-bin.length%4)%4;
 const total=28+js.length+jp+bin.length+bp,buf=new ArrayBuffer(total),dv=new DataView(buf),u8=new Uint8Array(buf);dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,total,true);dv.setUint32(12,js.length+jp,true);dv.setUint32(16,0x4E4F534A,true);u8.set(js,20);u8.fill(32,20+js.length,20+js.length+jp);
 const o=20+js.length+jp;dv.setUint32(o,bin.length+bp,true);dv.setUint32(o+4,0x004E4942,true);u8.set(bin,o+8);new THREE.GLTFLoader().parse(buf,'',g=>ok(g.scene),bad)}))}
// ---------- 반사용 환경맵(기계 금속 재질용) ----------
const env=(()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');const gr=g.createLinearGradient(0,0,0,128);
 gr.addColorStop(0,'#c9d3dc');gr.addColorStop(.45,'#f2f2ee');gr.addColorStop(.52,'#9a978e');gr.addColorStop(1,'#55524a');g.fillStyle=gr;g.fillRect(0,0,256,128);
 g.fillStyle='rgba(255,255,255,.9)';for(let x=10;x<256;x+=48)g.fillRect(x,18,26,8);const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.encoding=THREE.sRGBEncoding;return t})();
// ---------- 지게차 아틀라스(휠·경고 줄무늬·통풍구·글씨) — 캔버스로 그림(CSP 안전) ----------
function fkAtlas(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,512,512);
 // 휠(빨간 강철 림 + 구멍 + 너트)
 const cx=128,cy=128;g.fillStyle='#b3161b';g.beginPath();g.arc(cx,cy,126,0,7);g.fill();g.strokeStyle='#7d0f12';g.lineWidth=10;g.beginPath();g.arc(cx,cy,112,0,7);g.stroke();
 g.fillStyle='#d11f25';g.beginPath();g.arc(cx,cy,92,0,7);g.fill();g.fillStyle='#2a1a1a';for(let k=0;k<6;k++){const a=k*Math.PI/3;g.beginPath();g.ellipse(cx+66*Math.cos(a),cy+66*Math.sin(a),17,12,a,0,7);g.fill()}
 g.fillStyle='#e9e9e9';g.beginPath();g.arc(cx,cy,40,0,7);g.fill();g.fillStyle='#9a9a9a';for(let k=0;k<6;k++){const a=k*Math.PI/3+Math.PI/6;g.beginPath();g.arc(cx+28*Math.cos(a),cy+28*Math.sin(a),6,0,7);g.fill()}
 g.fillStyle='#777';g.beginPath();g.arc(cx,cy,13,0,7);g.fill();
 // 경고 줄무늬(노랑/검정 사선) 256..512 x 0..64
 g.save();g.beginPath();g.rect(256,0,256,64);g.clip();g.fillStyle='#f4c200';g.fillRect(256,0,256,64);g.fillStyle='#151515';for(let x=200;x<560;x+=44){g.beginPath();g.moveTo(x,64);g.lineTo(x+22,64);g.lineTo(x+86,0);g.lineTo(x+64,0);g.fill()}g.restore();
 // 통풍구 256..384 x 64..192
 g.fillStyle='#1b1d20';g.fillRect(256,64,128,128);g.fillStyle='#3b4046';for(let y=74;y<186;y+=12)g.fillRect(262,y,116,5);
 // 정격하중 표지 384..512 x 64..192
 g.fillStyle='#e8e8e2';g.fillRect(384,64,128,128);g.strokeStyle='#222';g.lineWidth=4;g.strokeRect(388,68,120,120);g.fillStyle='#111';g.font='900 34px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('2.5t',448,110);g.font='700 18px sans-serif';g.fillText('500mm',448,150);
 const box=(x0,y0,x1,y1,t,bg,fg,sc)=>{g.fillStyle=bg;g.fillRect(x0,y0,x1-x0,y1-y0);let s=Math.round((y1-y0)*sc);g.font=`900 ${s}px sans-serif`;while(g.measureText(t).width>(x1-x0)*.9&&s>6){s-=2;g.font=`900 ${s}px sans-serif`}
  g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(t,(x0+x1)/2,(y0+y1)/2+s*.04)};
 box(0,256,512,352,'FD25  LPG','#f4b000','#1a1a1a',.62);   // 차체 옆(카운터웨이트)
 box(0,352,512,448,'후진 주의','#f4b000','#c4161c',.66);     // 뒤
 const t=new THREE.CanvasTexture(c);t.flipY=false;t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
const MACH={tpl:{},ready:{}};S.MACH=MACH;MACH.swapForklift=(tpl,fk)=>swapForklift(tpl,fk);/* 다른 동 지게차(stage2a.js 3호기)도 같은 모형 */
// ---------- 매 프레임 갱신(기존 로직이 움직인 값 → 새 모형 부품) ----------
const ticks=[];{const sc=S.scene,prev=sc.onBeforeRender;sc.onBeforeRender=function(){if(prev)prev.apply(this,arguments);for(const f of ticks)try{f()}catch(e){}}}
// ================= 지게차 =================
function swapForklift(tpl,fk=S.fk){if(fk.userData.machModel)return;const first=fk===S.fk;/* 2호기(S.fk2)도 같은 모형 */
 const mast=fk.children.find(c=>!c.isMesh&&c.children.some(k=>!k.isMesh&&k.type==='Group')&&Math.abs(c.position.z-1.3)<.05);if(!mast)return console.warn('forklift: mast not found');
 const car=mast.children.find(c=>c.type==='Group');const fkB=fk.children.find(c=>c.isMesh&&c.geometry.type==='SphereGeometry');
 const wheels=fk.children.filter(c=>c.isMesh&&c.geometry.type==='CylinderGeometry');
 const FF=first?S.F:S.F2;const load=FF&&FF.load&&FF.load.g;
 // 옛 겉모습 숨김(그룹·운전원·팔레트는 그대로)
 fk.children.forEach(c=>{if(c.isMesh)c.visible=false});mast.children.forEach(c=>{if(c.isMesh)c.visible=false});car.children.forEach(c=>{if(c.isMesh&&c!==load)c.visible=false});
 const tx=fkAtlas();const part=n=>{const o=tpl.getObjectByName(n);return o?o.clone(true):null};
 const prep=o=>{if(!o)return o;o.traverse(m=>{if(!m.isMesh)return;m.castShadow=true;m.receiveShadow=true;const a=m.material,n=a.name||'';
   if(n==='DECO'){a.map=tx;a.color.set('#fff')}
   if(n==='BEACON'&&fkB){m.material=fkB.material;m.castShadow=false}
   else if(n==='BODY'){a.envMap=env;a.envMapIntensity=.7}
   else if(n==='CHROME'||n==='LPG'||n==='CHAIN'){a.envMap=env;a.envMapIntensity=1.2}
   else if(n==='MAST'||n==='FORK'||n==='FRAME'){a.envMap=env;a.envMapIntensity=.5}
   if(n==='HEAD'||n==='TAIL'||n==='AMBER')m.castShadow=false});return o};
 const add=(p,n)=>{const o=prep(part(n));if(o)p.add(o);return o};
 const root=new THREE.Group();root.name='mach_forklift';fk.add(root);
 ['body','body_d','beacon'].forEach(n=>add(root,n));
 add(mast,'mastO');const mM=add(mast,'mastM'),mI=add(mast,'mastI'),ch=add(mast,'chain');
 add(car,'car');add(car,'car_d');
 // 바퀴: 앞(구동, 큰 바퀴)·뒤(조향, 작은 바퀴). 바닥(y=.15)에 닿게 바퀴 중심을 올림.
 // 굴림 = 실제 이동거리(앞/뒤 부호), 뒤바퀴 조향 = 회전 방향·빠르기(뒷바퀴 조향 지게차, 최대 45°, 부드럽게)
 const WP=[['wheelF',.47,.43,.85,.28],['wheelF',-.47,.43,.85,.28],['wheelR',.42,.37,-.72,.22],['wheelR',-.42,.37,-.72,.22]];
 const W=WP.map(([n,x,y,z,r])=>{const g=new THREE.Group();g.position.set(x,y,z);root.add(g);const s=new THREE.Group();g.add(s);add(s,n);add(s,n+'_d');if(x<0)s.rotation.y=Math.PI;return {g,s,r,rear:n==='wheelR'}});
 const L=2.35,WB=.85+.72,MAXS=Math.PI/4;let lp=fk.position.clone(),lr=fk.rotation.y,spin=0,steer=0;
 ticks.push(()=>{const cy=car.position.y,i=Math.max(0,cy-1.0),m=i/2;if(mM)mM.position.y=m;if(mI)mI.position.y=i;
  if(ch){const top=L+.08+i,bot=cy+.66;ch.position.y=top;ch.scale.y=Math.max(.01,top-bot)}
  const p=fk.position,th=fk.rotation.y,dx=p.x-lp.x,dz=p.z-lp.z;let dth=th-lr;dth=Math.atan2(Math.sin(dth),Math.cos(dth));lp.copy(p);lr=th;
  if(Math.hypot(dx,dz)>2||Math.abs(dth)>1)return;          // 순간이동(하루 초기화 등)은 무시
  const ds=dx*Math.sin(th)+dz*Math.cos(th);spin+=ds;
  let tgt=steer;if(Math.abs(ds)>1e-4)tgt=Math.atan(-dth*WB/ds);else if(Math.abs(dth)>1e-5)tgt=-Math.sign(dth)*MAXS;
  tgt=Math.max(-MAXS,Math.min(MAXS,tgt));steer+=(tgt-steer)*.15;
  for(const w of W){w.s.rotation.x=spin/w.r;if(w.rear)w.g.rotation.y=steer}});
 fk.userData.machModel=root;if(!first)return;MACH.fkW=W;MACH.forklift=root;MACH.ready.forklift=true}
loadMach('forklift').then(s=>{MACH.tpl.forklift=s;swapForklift(s);if(S.fk2)swapForklift(s,S.fk2)}).catch(e=>console.warn('machine forklift',e));

// ================= 프레스 (3대, 모형 하나를 같이 씀) =================
function pressAtlas(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,512,512);
 // 광센서 LED 줄(세로) 0..16 x 0..256
 g.fillStyle='#151515';g.fillRect(0,0,16,256);g.fillStyle='#ff3030';for(let y=4;y<256;y+=10){g.beginPath();g.arc(8,y,3.2,0,7);g.fill()}
 // 경고 줄무늬 256..512 x 0..64
 g.save();g.beginPath();g.rect(256,0,256,64);g.clip();g.fillStyle='#f4c200';g.fillRect(256,0,256,64);g.fillStyle='#151515';for(let x=200;x<560;x+=44){g.beginPath();g.moveTo(x,64);g.lineTo(x+22,64);g.lineTo(x+86,0);g.lineTo(x+64,0);g.fill()}g.restore();
 // 조작 화면(HMI) 256..384 x 64..160
 g.fillStyle='#222';g.fillRect(256,64,128,96);g.fillStyle='#0d2a3f';g.fillRect(262,70,116,84);g.fillStyle='#38d17a';g.font='700 16px sans-serif';g.textAlign='left';g.textBaseline='top';g.fillText('SPM 24',268,76);g.fillText('CNT 1532',268,98);g.fillStyle='#ffcc33';g.fillText('200t',268,122);g.fillStyle='#38d17a';g.fillRect(340,124,30,20);
 // 제어반 문 표지 384..512 x 64..192
 g.fillStyle='#c9cdd1';g.fillRect(384,64,128,128);g.fillStyle='#f4c200';g.beginPath();g.moveTo(448,76);g.lineTo(490,146);g.lineTo(406,146);g.closePath();g.fill();g.strokeStyle='#111';g.lineWidth=4;g.stroke();g.fillStyle='#111';g.font='900 40px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('⚡',448,122);g.font='800 18px sans-serif';g.fillText('380V 위험',448,170);
 // 명판 0..512 x 256..352
 g.fillStyle='#1d2730';g.fillRect(0,256,512,96);g.strokeStyle='#c9cdd1';g.lineWidth=6;g.strokeRect(6,262,500,84);g.fillStyle='#e8edf2';g.font='900 46px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('POWER PRESS  200 TON',256,306);
 const t=new THREE.CanvasTexture(c);t.flipY=false;t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
function numTex(n){const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.fillStyle='#f2c230';g.fillRect(0,0,256,128);g.strokeStyle='#111';g.lineWidth=8;g.strokeRect(4,4,248,120);
 g.fillStyle='#111';g.font='900 78px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n+'호기',128,68);const t=new THREE.CanvasTexture(c);t.flipY=false;t.encoding=THREE.sRGBEncoding;return t}
function swapPresses(tpl){const tx=pressAtlas();const OFF_=new THREE.Color('#000');
 (S.presses||[]).forEach((p,idx)=>{const g=p.g;if(!g||g.userData.machModel)return;
  // 옛 겉모습 숨김: 상자·원통만(글씨판 PlaneGeometry, 바닥 빗금(높이 .04)은 그대로)
  g.children.forEach(c=>{if(!c.isMesh)return;const gp=c.geometry.parameters||{};if(c.geometry.type==='PlaneGeometry'){if(Math.abs(c.position.z-.62)<.01)c.visible=false;return}if(c.geometry.type==='BoxGeometry'&&Math.abs(gp.height-.04)<1e-3)return;c.visible=false});
  const nt=numTex(idx+1);const mats={};
  const prep=o=>{if(!o)return o;o.traverse(m=>{if(!m.isMesh)return;m.castShadow=true;m.receiveShadow=true;const n=m.material.name||'';
    if(/^LAMP_|^LEDS$|^NUM$/.test(n)){m.material=m.material.clone();(mats[n]=mats[n]||[]).push(m.material)}
    const a=m.material;
    if(n==='DECO'){a.map=tx;a.color.set('#fff')}else if(n==='NUM'){a.map=nt;a.color.set('#fff')}
    else if(n==='BEAM'){a.transparent=true;a.opacity=.35;a.depthWrite=false;m.castShadow=false}
    else if(n==='CHROME'||n==='STEEL'){a.envMap=env;a.envMapIntensity=1.1}else if(n==='BODY'||n==='BODYD'||n==='DIE'){a.envMap=env;a.envMapIntensity=.5}
    if(/^LAMP_|^LEDS$|^BTN_/.test(n))m.castShadow=false});return o};
  const part=n=>{const o=tpl.getObjectByName(n);return o?prep(o.clone(true)):null};
  const root=new THREE.Group();root.name='mach_press';g.add(root);
  ['body','body_d','lamp','leds'].forEach(n=>{const o=part(n);if(o)root.add(o)});
  const beams=part('beams');if(beams)root.add(beams);
  const slide=new THREE.Group();root.add(slide);['slide','slide_d'].forEach(n=>{const o=part(n);if(o)slide.add(o)});
  const fly=new THREE.Group();fly.position.set(1.97,5.4,-.4);root.add(fly);{const o=part('fly');if(o)fly.add(o)}
  const lamp=k=>(mats['LAMP_'+k]||[])[0],LG=lamp('G'),LA=lamp('A'),LR=lamp('R'),led=(mats.LEDS||[])[0];
  const on={G:'#20ff40',A:'#ff9a1f',R:'#ff1a1a'};
  ticks.push(()=>{slide.position.y=p.ram.position.y;fly.rotation.x=p.fly.rotation.x;
   const guard=p.guard!==false&&!p.jam;if(beams)beams.visible=guard;
   if(led){led.color.set(guard?'#20e040':'#e02020');led.emissive.set(guard?'#20ff40':'#ff1010')}
   const t=performance.now()/1000,blink=Math.sin(t*9)>0;const run=p.state==='loaded'&&S.working&&S.working();
   if(LR)LR.emissive.set(p.jam&&blink?on.R:OFF_);if(LG)LG.emissive.set(!p.jam&&run?on.G:OFF_);if(LA)LA.emissive.set(!p.jam&&!run?on.A:OFF_)});
  // 경고 표지: 기둥 앞판(폭 .5)에 맞게 다시 붙임(옛 표지는 새 기둥·슬라이드에 가려짐)
  if(S.label){S.label('손 조심',.46,.2,'#f2c230','#1b1f24',-1.4,2.75,.645,0,root);S.label('방호장치',.46,.17,'#c62828','#fff',1.4,2.85,.645,0,root);S.label('끄지 마시오',.46,.17,'#c62828','#fff',1.4,2.66,.645,0,root)}
  g.userData.machModel=root});
 MACH.presses=true;MACH.ready.press=true}
// ================= 교차로 볼록거울(옛 모형은 뒤에서 보면 회색 호만 보였음) =================
(function(){let mir=null;S.scene.traverse(o=>{if(!mir&&o.isMesh&&o.geometry.type==='SphereGeometry'&&Math.abs(o.position.x-13.5)<.01&&Math.abs(o.position.z-13.5)<.01&&Math.abs(o.position.y-2.6)<.01)mir=o});if(!mir)return;
 mir.visible=false;const g=new THREE.Group();g.position.copy(mir.position);g.rotation.copy(mir.rotation);mir.parent.add(g);
 const OR=new THREE.MeshStandardMaterial({color:'#e8641a',roughness:.5}),BK=new THREE.MeshStandardMaterial({color:'#1c1c1c',roughness:.7}),
  GL=new THREE.MeshStandardMaterial({color:'#e9eef2',metalness:1,roughness:.06,envMap:env,envMapIntensity:1.3});
 const add=(geo,m,y)=>{const o=new THREE.Mesh(geo,m);o.position.y=y;o.castShadow=true;g.add(o);return o};
 add(new THREE.CylinderGeometry(.43,.43,.07,28),OR,.16);                 // 앞 테두리 몸통
 add(new THREE.CylinderGeometry(.43,.16,.12,28),OR,.065);                // 뒤쪽 덮개(주황)
 const R=.95,a=Math.asin(.4/R);add(new THREE.SphereGeometry(R,28,6,0,Math.PI*2,0,a),GL,.195-R*Math.cos(a));   // 볼록 거울면
 const rim=add(new THREE.TorusGeometry(.415,.028,6,28),BK,.195);rim.rotation.x=Math.PI/2;
 add(new THREE.CylinderGeometry(.05,.05,.16,10),BK,-.04)})();
loadMach('press').then(s=>{MACH.tpl.press=s;swapPresses(s)}).catch(e=>console.warn('machine press',e));

// ================= 팔레타이징 로봇 (index.html의 robot→rTurn→rA→rB→grip 계층·움직임 그대로) =================
function robotAtlas(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#f08a12';g.fillRect(0,0,512,512);
 // 팔 옆 세로 로고 0..96 x 0..352
 g.fillStyle='#f08a12';g.fillRect(0,0,96,352);g.save();g.translate(48,176);g.rotate(-Math.PI/2);g.fillStyle='#1d1d1d';g.font='900 54px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('PAL-180',0,4);g.restore();
 // 경고 줄무늬 256..512 x 0..64
 g.save();g.beginPath();g.rect(256,0,256,64);g.clip();g.fillStyle='#f4c200';g.fillRect(256,0,256,64);g.fillStyle='#151515';for(let x=200;x<560;x+=44){g.beginPath();g.moveTo(x,64);g.lineTo(x+22,64);g.lineTo(x+86,0);g.lineTo(x+64,0);g.fill()}g.restore();
 // 경고 스티커 384..512 x 64..192
 g.fillStyle='#f4c200';g.fillRect(384,64,128,128);g.fillStyle='#111';g.beginPath();g.moveTo(448,74);g.lineTo(500,160);g.lineTo(396,160);g.closePath();g.fill();g.fillStyle='#f4c200';g.beginPath();g.moveTo(448,92);g.lineTo(486,152);g.lineTo(410,152);g.closePath();g.fill();
 g.fillStyle='#111';g.font='900 46px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('!',448,130);g.font='800 18px sans-serif';g.fillText('접근 금지',448,178);
 const t=new THREE.CanvasTexture(c);t.flipY=false;t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
function swapRobot(tpl){let rb=null;S.scene.children.forEach(o=>{if(!rb&&o.type==='Group'&&Math.abs(o.position.x-16.6)<.01&&Math.abs(o.position.z+14.6)<.01)rb=o});if(!rb||rb.userData.machModel)return console.warn('robot not found');
 const sub=o=>o.children.find(c=>c.type==='Group');const rT=sub(rb),rA=rT&&sub(rT),rB=rA&&sub(rA),gr=rB&&sub(rB);if(!gr)return console.warn('robot chain');
 [rb,rT,rA,rB,gr].forEach(o=>{const m=o.children.find(c=>c.isMesh);if(m)m.visible=false});
 const tx=robotAtlas();const part=n=>{const o=tpl.getObjectByName(n);if(!o)return null;const c=o.clone(true);c.traverse(m=>{if(!m.isMesh)return;m.castShadow=true;m.receiveShadow=true;const a=m.material,nm=a.name||'';
   if(nm==='DECO'){a.map=tx;a.color.set('#fff')}else if(nm==='ROB'||nm==='ROBD'){a.envMap=env;a.envMapIntensity=.6}else if(nm==='ALU'||nm==='GREY'){a.envMap=env;a.envMapIntensity=1.1}});return c};
 [[rb,'body'],[rb,'body_d'],[rT,'turret'],[rA,'armA'],[rA,'armA_d'],[rB,'armB'],[rB,'armB_d'],[gr,'grip']].forEach(([p,n])=>{const o=part(n);if(o)p.add(o)});
 rb.userData.machModel=true;MACH.ready.robot=true}
loadMach('robot').then(s=>{MACH.tpl.robot=s;swapRobot(s)}).catch(e=>console.warn('machine robot',e));

// ================= 파렛트 랙 3대 (위치·선반 높이 그대로, 위 상자(낙하 사고용)는 그대로 둠) =================
function rackAtlas(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#e2580f';g.fillRect(0,0,512,512);
 // 기둥 구멍(세로) 0..32 x 0..512
 g.fillStyle='#e2580f';g.fillRect(0,0,32,512);g.fillStyle='#2a1406';for(let y=3;y<512;y+=8){g.fillRect(8,y,5,4);g.fillRect(19,y,5,4)}
 // 기둥 보호대 줄무늬 32..96 x 0..128
 g.save();g.beginPath();g.rect(32,0,64,128);g.clip();g.fillStyle='#f2c230';g.fillRect(32,0,64,128);g.fillStyle='#151515';for(let y=-64;y<192;y+=32){g.beginPath();g.moveTo(32,y);g.lineTo(96,y+40);g.lineTo(96,y+56);g.lineTo(32,y+16);g.fill()}g.restore();
 // 허용하중 표지 96..512 x 0..64
 g.fillStyle='#fdfdf8';g.fillRect(96,0,416,64);g.strokeStyle='#c62828';g.lineWidth=5;g.strokeRect(99,3,410,58);g.fillStyle='#c62828';g.font='900 30px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('허용하중 1,000kg / 단',304,34);
 const t=new THREE.CanvasTexture(c);t.flipY=false;t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
function rackNum(n){const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');g.fillStyle='#111';g.fillRect(0,0,128,64);g.fillStyle='#ffd23f';g.font='900 40px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('R-'+n,64,34);const t=new THREE.CanvasTexture(c);t.flipY=false;t.encoding=THREE.sRGBEncoding;return t}
function swapRacks(tpl){const tx=rackAtlas();
 (S.racks||[]).forEach((r,idx)=>{const g=r.g;if(!g||g.userData.machModel)return;
  g.children.forEach(c=>{if(c.isMesh&&c!==r.top&&c.geometry.type==='BoxGeometry')c.visible=false});
  const nt=rackNum(idx+1);const o=tpl.getObjectByName('body'),od=tpl.getObjectByName('body_d');
  [o,od].forEach(src=>{if(!src)return;const c=src.clone(true);c.traverse(m=>{if(!m.isMesh)return;m.castShadow=true;m.receiveShadow=true;const n=m.material.name||'';
    if(n==='NUM'){m.material=m.material.clone();m.material.map=nt;m.material.color.set('#fff')}else if(n==='DECO'){m.material.map=tx;m.material.color.set('#fff')}
    else if(n==='GALV'||n==='DECK'){m.material.envMap=env;m.material.envMapIntensity=1}else if(n==='UPR'||n==='BEAMB'){m.material.envMap=env;m.material.envMapIntensity=.4}});g.add(c)});
  g.userData.machModel=true});MACH.ready.rack=true}
loadMach('rack').then(s=>{MACH.tpl.rack=s;swapRacks(s)}).catch(e=>console.warn('machine rack',e));

// ================= 천장 크레인 5t (crane 그룹·hookT 움직임 그대로; 주행 레일·기둥 추가) =================
function craneAtlas(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#f2c230';g.fillRect(0,0,512,512);
 g.save();g.beginPath();g.rect(256,0,256,64);g.clip();g.fillStyle='#f4c200';g.fillRect(256,0,256,64);g.fillStyle='#151515';for(let x=200;x<560;x+=44){g.beginPath();g.moveTo(x,64);g.lineTo(x+22,64);g.lineTo(x+86,0);g.lineTo(x+64,0);g.fill()}g.restore();
 g.fillStyle='#f2c230';g.fillRect(0,256,512,96);g.fillStyle='#151515';g.font='900 64px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('5 TON  ⚠ 하부 접근금지',256,306);
 const t=new THREE.CanvasTexture(c);t.flipY=false;t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
function swapCrane(tpl){const cr=S.crane;if(!cr||cr.userData.machModel)return;const kids=cr.children.filter(c=>c.isMesh);if(kids.length<4)return console.warn('crane parts');
 const [gird,hoist,rope,hook]=kids;gird.visible=false;hoist.visible=false;rope.visible=false;hook.material=hook.material.clone();hook.material.visible=false;hook.castShadow=false;
 const tx=craneAtlas();const part=n=>{const o=tpl.getObjectByName(n);if(!o)return null;const c=o.clone(true);c.traverse(m=>{if(!m.isMesh)return;m.castShadow=true;m.receiveShadow=true;const a=m.material,nm=a.name||'';
   if(nm==='DECO'){a.map=tx;a.color.set('#fff')}else if(nm==='CHROME'||nm==='STEEL'){a.envMap=env;a.envMapIntensity=1.1}else if(nm==='CYEL'||nm==='CYELD'||nm==='RUNW'){a.envMap=env;a.envMapIntensity=.4}
   if(nm==='LAMP')m.castShadow=false});return c};
 ['bridge','bridge_d'].forEach(n=>{const o=part(n);if(o)cr.add(o)});
 {const o=part('runway');if(o){o.traverse(m=>{if(m.isMesh)m.castShadow=false});S.scene.add(o)}}
 const tro=new THREE.Group();cr.add(tro);['trolley','trolley_d'].forEach(n=>{const o=part(n);if(o)tro.add(o)});
 ['hook','hook_d'].forEach(n=>{const o=part(n);if(o){o.userData.isModel=true;hook.add(o)}});
 // 와이어로프 2줄 + 짐 걸었을 때 슬링 4줄
 const RM=new THREE.MeshStandardMaterial({color:'#2a2d30',metalness:.6,roughness:.4}),SM=new THREE.MeshStandardMaterial({color:'#e8b400',roughness:.7});
 const ropes=[-.07,.07].map(x=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,1,6),RM);m.position.x=x;cr.add(m);return m});
 const slings=[0,1,2,3].map(()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,1,5),SM);m.visible=false;S.scene.add(m);return m});
 const a=new THREE.Vector3(),b=new THREE.Vector3(),bb=new THREE.Box3(),UP=new THREE.Vector3(0,1,0);
 const between=(m,p,q)=>{m.position.copy(p).add(q).multiplyScalar(.5);const d=q.clone().sub(p);const l=d.length();m.scale.set(1,Math.max(.01,l),1);m.quaternion.setFromUnitVectors(UP,d.normalize())};
 ticks.push(()=>{tro.position.z=hoist.position.z;const top=-1.1,bot=hook.position.y+.4,l=Math.max(.05,top-bot);ropes.forEach(r=>{r.position.y=(top+bot)/2;r.position.z=hook.position.z;r.scale.y=l});
  const load=hook.children.find(c=>!c.userData.isModel);slings.forEach(s=>s.visible=!!load);if(!load)return;
  bb.setFromObject(load);hook.localToWorld(a.set(0,-.36,0));const y=bb.max.y,xs=[bb.min.x+.04,bb.max.x-.04],zs=[bb.min.z+.04,bb.max.z-.04];
  let k=0;for(const x of xs)for(const z of zs){between(slings[k++],a,b.set(x,y,z))}});
 cr.userData.machModel=true;MACH.ready.crane=true}
loadMach('crane').then(s=>{MACH.tpl.crane=s;swapCrane(s)}).catch(e=>console.warn('machine crane',e));

// ================= 조립 라인 컨베이어 (벨트 면·부품 흐름은 그대로, 프레임·다리·드럼·구동부·비상정지 줄 교체) =================
function convAtlas(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#3c4650';g.fillRect(0,0,512,512);
 g.fillStyle='#f4c200';g.fillRect(384,64,128,128);g.fillStyle='#111';g.beginPath();g.moveTo(448,72);g.lineTo(504,160);g.lineTo(392,160);g.closePath();g.fill();g.fillStyle='#f4c200';g.beginPath();g.moveTo(448,90);g.lineTo(490,152);g.lineTo(406,152);g.closePath();g.fill();
 g.fillStyle='#111';g.font='900 44px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('!',448,128);g.font='800 17px sans-serif';g.fillText('말림 주의',448,178);
 g.fillStyle='#2b333b';g.fillRect(0,256,512,64);g.fillStyle='#f2c230';g.font='900 36px sans-serif';g.fillText('조립 1라인  ·  비상시 줄을 당기시오',256,290);
 const t=new THREE.CanvasTexture(c);t.flipY=false;t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
function swapConveyor(tpl){let cv=null;S.scene.children.forEach(o=>{if(!cv&&o.type==='Group'&&Math.abs(o.position.x)<.01&&Math.abs(o.position.z+14)<.01&&o.children.some(c=>c.isMesh&&c.geometry.parameters&&c.geometry.parameters.width===28))cv=o});
 if(!cv||cv.userData.machModel)return console.warn('conveyor not found');
 cv.children.forEach(c=>{if(!c.isMesh||c.geometry.type!=='BoxGeometry')return;const q=c.geometry.parameters;if(q.width===28&&Math.abs(q.height-.08)<1e-3)return;   // 벨트 면(움직이는 무늬)은 남김
  if(q.width===28||(Math.abs(q.width-.15)<1e-3&&Math.abs(q.height-1)<1e-3))c.visible=false});
 const tx=convAtlas();['body','body_d'].forEach(n=>{const o=tpl.getObjectByName(n);if(!o)return;const c=o.clone(true);c.traverse(m=>{if(!m.isMesh)return;m.castShadow=true;m.receiveShadow=true;const a=m.material,nm=a.name||'';
   if(nm==='DECO'){a.map=tx;a.color.set('#fff')}else if(nm==='STEEL'){a.envMap=env;a.envMapIntensity=1}else if(nm==='FRAME'||nm==='LEG'||nm==='MOTOR'){a.envMap=env;a.envMapIntensity=.4}
   if(nm==='CORD'||nm==='LAMP'||nm==='BTN')m.castShadow=false});cv.add(c)});
 cv.userData.machModel=true;MACH.ready.conveyor=true}
loadMach('conveyor').then(s=>{MACH.tpl.conveyor=s;swapConveyor(s)}).catch(e=>console.warn('machine conveyor',e));

// ================= 랩 포장: 스트레치 필름 재질 + 작업자 손에 필름 롤 =================
(function(){const c=document.createElement('canvas');c.width=64;c.height=256;const g=c.getContext('2d');g.clearRect(0,0,64,256);
 for(let y=0;y<256;y+=4){const a=.25+.35*Math.abs(Math.sin(y*.11))+(y%32<4?.25:0);g.fillStyle=`rgba(235,248,250,${a.toFixed(2)})`;g.fillRect(0,y,64,4)}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,2);
 const FILM=new THREE.MeshStandardMaterial({color:'#eef8fa',map:t,transparent:true,opacity:.85,roughness:.12,metalness:.1,envMap:env,envMapIntensity:1.4,depthWrite:false,side:THREE.DoubleSide});
 const filmOf=p=>{if(p&&p.wrap&&p.wrap.material!==FILM){p.wrap.material=FILM;p.wrap.renderOrder=2;p.wrap.castShadow=false}};
 // 손에 드는 필름 롤(종이심+필름) — 랩 감는 동안만 보임
 const roll=new THREE.Group();{const f=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.28,14),new THREE.MeshStandardMaterial({color:'#dfeef2',transparent:true,opacity:.8,roughness:.15,envMap:env}));roll.add(f);
  const core=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.34,8),new THREE.MeshStandardMaterial({color:'#b98a52',roughness:.8}));roll.add(core)}
 roll.visible=false;S.scene.add(roll);
 const band=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({color:'#eef8fa',transparent:true,opacity:.45,roughness:.1,side:THREE.DoubleSide,depthWrite:false}));band.visible=false;S.scene.add(band);
 const v1=new THREE.Vector3(),v2=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);let bone=null,bw=null;
 ticks.push(()=>{(S.slots||[]).forEach(sl=>filmOf(sl.pal));const wp=S.wrapZ&&S.wrapZ.pal;filmOf(wp);
  const w=(S.W||[]).find(w=>w.role==='포장');const on=!!(w&&w.pin&&wp&&!wp.wrapped&&w.root.visible&&w.root.position.distanceTo(new THREE.Vector3(S.WRAP.x,w.root.position.y,S.WRAP.z))<1.6);
  roll.visible=band.visible=on;if(!on)return;
  if(bw!==w){bw=w;bone=null;w.g.traverse(o=>{if(!bone&&o.name==='FistR')bone=o});if(!bone)w.g.traverse(o=>{if(!bone&&o.name==='FistL')bone=o})}
  (bone||w.root).getWorldPosition(v1);roll.position.copy(v1);roll.rotation.set(0,0,0);
  // 필름 띠: 롤 → 팔레트 모서리(감기는 높이)
  const p=wp.g.position,f=wp.wrap?wp.wrap.scale.y:0,hy=p.y+.25+.6*f;const dx=v1.x-p.x,dz=v1.z-p.z,l=Math.hypot(dx,dz)||1;
  v2.set(p.x+dx/l*.64,hy,p.z+dz/l*.64);const mid=v1.clone().add(v2).multiplyScalar(.5);const d=v1.distanceTo(v2);band.position.copy(mid);
  band.scale.set(d,.24,1);band.lookAt(mid.x+(-(v2.z-v1.z)),mid.y,mid.z+(v2.x-v1.x))});
})();
})();
