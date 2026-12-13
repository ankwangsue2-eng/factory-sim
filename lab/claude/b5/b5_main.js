// 클로드 B5 — 화면(카메라 6개, 시간, 시험 손잡이). 장면은 b5_scene.js, 사람·차는 b5_life.js.
(function(){
'use strict';
const B5={};
// c13 과 같은 자리에서 비교: [x, z, yaw, pitch, dist, roof, inside]
B5.VIEWS={
  home:[284,-25,.76,.70,32],
  lobby:[273,-37,.95,.68,16],
  esc:[272.5,-20.5,.76,.75,13],
  inside:[279.1,-31.5,.55,0,10,true,true],
  person:[284,-25,.76,.22,3.15],
  whole:[282.1,-30,.02,1.53,48]};
B5.NAMES=Object.keys(B5.VIEWS);
B5.LABEL={home:'처음',lobby:'로비',esc:'에스컬레이터',inside:'안에서',person:'사람',whole:'위에서'};
B5.init=function(renderer,opt){opt=opt||{};const THREE=window.THREE,S=window.B5S,F=window.DEPT_FLOORS.B5;
  const scene=new THREE.Scene();scene.background=new THREE.Color(0xd9d4cb);
  S.build(THREE,F,opt);scene.add(S.root);
  const life=window.B5L.create(THREE,S,{count:opt.people||40});scene.add(life.group);
  // 사람·차만 쓰는 빛(바닥·벽은 이미 구움)
  scene.add(new THREE.AmbientLight(0xffffff,.62));
  const sun=new THREE.DirectionalLight(0xffffff,.46);sun.position.set(6,30,9);sun.target.position.set(0,0,0);scene.add(sun,sun.target);
  // 실시간 그림자(사람·차) → 바닥 위 그림자만 받는 판
  if(opt.shadow!==false){renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;sun.castShadow=true;const sc=sun.shadow.camera;sc.left=-22;sc.right=22;sc.top=22;sc.bottom=-22;sc.near=1;sc.far=60;sun.shadow.mapSize.set(opt.shadowSize||2048,opt.shadowSize||2048);sun.shadow.bias=-.0005;sun.shadow.radius=3;
    const sp=new THREE.Mesh(new THREE.PlaneGeometry(S.W,S.D),new THREE.ShadowMaterial({opacity:.22}));sp.rotation.x=-Math.PI/2;sp.position.y=.006;sp.receiveShadow=true;sp.renderOrder=1;scene.add(sp)}
  const ortho=new THREE.OrthographicCamera(-1,1,1,-1,.1,600),persp=new THREE.PerspectiveCamera(54,1,.05,300);
  let cam=ortho,cur='home';
  let lastA=1;function view(name,aspect){lastA=aspect||lastA;if(typeof name==='number')name=B5.NAMES[name];const v=B5.VIEWS[name];if(!v)return;cur=name;aspect=aspect||lastA;
    if(name==='person'){const f=life.focus();if(f){v[0]=f[0];v[1]=f[1]}}
    const[x,z,yaw,pitch,dist,roof,inside]=v;const tx=x-S.CX,tz=z-S.CZ;
    S.hi.visible=!!roof;
    if(inside){cam=persp;persp.fov=.95*180/Math.PI;persp.aspect=aspect;persp.position.set(tx+Math.sin(yaw)*dist,1.72,tz+Math.cos(yaw)*dist);persp.updateProjectionMatrix();persp.lookAt(tx,1.58,tz);return}
    cam=ortho;const d=dist*2.2;ortho.position.set(tx+Math.sin(yaw)*Math.cos(pitch)*d,1+Math.sin(pitch)*d,tz+Math.cos(yaw)*Math.cos(pitch)*d);
    let span=dist*.48;if(aspect<1)span/=aspect;ortho.left=-span*aspect;ortho.right=span*aspect;ortho.top=span;ortho.bottom=-span;ortho.near=.1;ortho.far=d+300;ortho.updateProjectionMatrix();
    ortho.up.set(0,1,0);if(pitch>1.5)ortho.up.set(Math.sin(yaw+Math.PI),0,Math.cos(yaw+Math.PI));ortho.lookAt(tx,1,tz)}
  function time(h){const d=h>=10&&h<21?1:(h>=7&&h<10)||(h>=21&&h<23)?.55:.18;life.setDensity(d);api.hour=h}
  const api={scene,S,life,view,time,hour:14,get cam(){return cam},get cur(){return cur},
    tick(dt){life.tick(dt);if(cur==='person')view('person',lastA)},render(){renderer.render(scene,cam)}};
  view('home');time(14);return api};
window.B5=B5;
})();
