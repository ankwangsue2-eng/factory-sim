function photoCamera12(id){
 const views={
  "s1":[[26.2, 24, 18.95], [36.4, 5, 23.85], 56],
  "s2":[[33.05, 29.03, 19.23], [38.65, 5, 23.8], 48],
  "s3":[[42.87, 34.5, 19.66], [40, 5, 23.75], 44],
  "g":[[54, 13.58, 18.83], [55, 34, 19.7], 64],
  "13a":[[40, 66.45, 57.28], [40, 75.4, 57.14], 65],
  "13b":[[13.69, 47.2, 57.3], [6.2, 54.5, 56.82], 65],
  "13c":[[13.95, 44.02, 57.18], [7.44, 44.18, 56.89], 72],
  "14a":[[40.5, 66.31, 61.45], [39.35, 74.14, 61.08], 66],
  "14b":[[16.1, 52.5, 61.5], [6.15, 51.35, 61.18], 66],
  "14c":[[7.53, 61.95, 61.46], [6.83, 66.52, 61.05], 66],
  "15a":[[15.15, 54.6, 65.68], [7.6, 55.3, 65.3], 64],
  "15b":[[47.28, 71.1, 65.65], [39.9, 75.9, 65.17], 61],
  "15c":[[7.92, 61.95, 65.78], [6.95, 66.55, 65.26], 68],
  "16a":[[40.25, 67.5, 69.84], [42.4, 76.2, 69.59], 63],
  "16b":[[71.4, 61.75, 69.85], [73.76, 65.25, 69.56], 64],
  "16c":[[13.28, 61.35, 69.83], [6.9, 63.2, 69.68], 64],
  "17a":[[40, 68.65, 73.9], [40, 75.4, 73.76], 61],
  "17b":[[5.43, 63.5, 74.04], [9.84, 68.5, 73.76], 65],
  "17c":[[73.23, 64.27, 74.05], [73.89, 67.21, 73.83], 64],
  a:[[39.8,14.7,22.2],[39,46,25.2],43],
  b:[[39.7,34.5,22.6],[40,5,23.3],52],
  c:[[29.9,47.15,18.52],[35.2,54.3,18.82],64],
  d:[[39,-5.5,53],[39,33,22.7],55],
  4:[[30.55,43.5,18.53],[39.1,45.76,18.43],65],
  5:[[29.28,48.29,23.00],[36.7,50.96,22.92],65],
  6:[[35.08,49.1,27.43],[39.8,53.68,27.20],62],
  7:[[30.24,52.66,31.92],[36.74,54.12,31.78],65]
 }
 const [at,to,fov]=window.sectionFloors12?.[14]?.office26?.views?.[id]?.slice(1)||views[id],camera=new T.PerspectiveCamera(fov,innerWidth/innerHeight,.08,330)
 camera.position.set(...PLAN.world(...at));camera.lookAt(...PLAN.world(...to))
 return camera
}
// Approved R12 base and accent swatches, in sRGB. R, M, environment, grain family.
const finishTable12={"a28357":[.39,.82,1,2],"977f68":[.45,.46,.8,2],"8c6a43":[0.4,0.85,1.0,2],"6e5233":[0.45,0.85,0.8,2],"7e5f3b":[0.35,0.85,1.0,2],"2b2a28":[0.4,0.4,0.6,2],"b89b6a":[0.5,0.0,0.3,0],"e8c58f":[0.2,0.0,0.8,0],"c9984f":[0.2,0.0,0.8,0],"f6ddb0":[0.2,0.0,0.8,0],"3a2f25":[0.4,0.85,1.0,2],"dce6e8":[0.5,0.0,0.5,1],"3c3a38":[0.95,0.0,0.2,0],"55524e":[0.95,0.0,0.2,0],"2a2826":[0.95,0.0,0.2,0],"2e2c2a":[1.0,0.0,0.0,0],"3b3733":[1.0,0.0,0.0,0],"2f2c29":[1.0,0.0,0.0,0],"5a3b26":[0.5,0.0,0.4,1],"3e2817":[0.5,0.0,0.4,1],"1e140c":[0.5,0.0,0.5,1],"d8cbb4":[0.8,0.0,0.3,3],"c8bba3":[0.8,0.0,0.3,3],"d9c7a7":[0.75,0.0,0.3,3],"bfae90":[0.75,0.0,0.3,3],"b9a47f":[0.75,0.0,0.3,3],"cdb892":[0.75,0.0,0.3,3],"f1ebdf":[0.9,0.0,0.2,0],"1b2238":[0.95,0.0,0.1,0],"fff4dc":[0.95,0.0,0.1,0],"cfc2aa":[0.8,0.0,0.3,3],"bbae95":[0.8,0.0,0.3,3],"6b4a31":[0.5,0.0,0.5,1],"4f3522":[0.5,0.0,0.5,1],"3a2717":[0.5,0.0,0.5,1],"7a563a":[0.5,0.0,0.5,1],"5b1f2b":[1.0,0.0,0.0,0],"3f1520":[1.0,0.0,0.0,0],"7a6a58":[0.1,0.9,1.0,0],"e6ded2":[0.75,0.0,0.3,2],"ffd6a5":[0.9,0.0,0.2,0],"2f4a3a":[0.45,0.0,0.5,3],"ede8e0":[0.9,0.0,0.2,3],"d8d0c4":[0.8,0.0,0.2,3],"1f2a44":[0.5,0.0,0.4,1],"18213a":[1.0,0.0,0.0,4],"2b2e3a":[1.0,0.0,0.0,1],"121318":[1.0,0.0,0.0,1],"151b2e":[1.0,0.0,0.0,4],"2a3757":[0.8,0.0,0.2,0],"6e5b4a":[0.55,0.0,0.4,0],"5c4b3c":[0.55,0.0,0.4,0],"2a1e22":[1.0,0.0,0.0,4],"22181b":[1.0,0.0,0.0,4],"2c2724":[1.0,0.0,0.0,4],"0a0a0a":[0.5,0.0,0.4,1],"111111":[1.0,0.0,0.0,4],"1a1a1a":[0.3,0.4,0.8,0],"22252b":[1.0,0.0,0.0,4],"26282c":[1.0,0.0,0.0,4],"1e1e1e":[1.0,0.0,0.0,4],"2b2420":[1.0,0.0,0.0,4],"3a2e26":[1.0,0.0,0.0,4],"7a5236":[1.0,0.0,0.0,4],"4a3020":[0.5,0.0,0.4,1],"0e1222":[1.0,0.0,0.0,0],"5e1f2a":[0.9,0.0,0.2,4],"f4f4f2":[1.0,0.0,0.0,0],"0b0b0d":[0.5,0.5,0.5,0],"8e8a84":[0.85,0.0,0.3,0],"cfc6b8":[0.8,0.0,0.2,0],"7a7670":[0.85,0.0,0.3,0],"bdb3a4":[0.85,0.0,0.3,0],"ede6da":[0.2,0.0,0.8,3],"e9e4da":[0.4,0.85,0.7,0],"4e4a47":[0.4,0.85,0.7,0],"4a4f57":[0.4,0.85,0.7,0],"edeae3":[0.4,0.85,0.7,0],"d6d0c4":[0.4,0.85,0.7,0],"3e3b38":[0.4,0.85,0.7,0],"3b3b3e":[0.95,0.0,0.0,0],"333336":[0.95,0.0,0.0,0],"d5ccbe":[0.2,0.0,0.8,3],"3a3633":[0.2,0.0,0.8,3],"6e6862":[0.2,0.0,0.8,3],"c9cccf":[0.15,0.0,0.8,0],"dceff5":[0.35,0.8,1.0,2],"14161a":[0.45,0.0,0.4,0],"2a1d14":[0.45,0.0,0.4,0],"b8923a":[0.45,0.0,0.4,0],"e9d2b0":[0.8,0.0,0.2,0],"ffd9a8":[0.8,0.0,0.2,0],"d9d0c2":[0.85,0.0,0.2,3],"8a6a4c":[0.8,0.0,0.2,0],"6e5238":[0.4,0.85,1.0,2],"3a2c20":[0.8,0.0,0.2,1],"6f8f4e":[1.0,0.0,0.0,0],"5a7840":[1.0,0.0,0.0,0],"86a35f":[1.0,0.0,0.0,0],"7b5238":[0.6,0.0,0.3,0],"5f3e2a":[0.6,0.0,0.3,0],"bfb39c":[0.95,0.0,0.1,0],"5b4a3c":[1.0,0.0,0.0,0],"4f7a3a":[0.9,0.0,0.1,3],"6e9a4e":[1.0,0.0,0.0,0],"4e6b3a":[1.0,0.0,0.0,0],"f2eee4":[1.0,0.0,0.0,0],"9c8fb8":[1.0,0.0,0.0,0],"a7a266":[0.9,0.0,0.1,3],"f4f1ea":[0.4,0.0,0.4,2],"e4dfd4":[0.5,0.0,0.3,0],"dcd3c4":[0.45,0.0,0.5,3],"c2b6a2":[0.45,0.0,0.5,3],"eee8dd":[0.45,0.0,0.5,3],"6e5a45":[0.4,0.85,1.0,2],"7e8a5a":[1.0,0.0,0.0,0],"9aa36a":[1.0,0.0,0.0,0],"a3594a":[1.0,0.0,0.0,0],"7a2e3b":[1.0,0.0,0.0,0],"151515":[0.15,0.0,1.0,0],"2a2018":[0.8,0.0,0.2,0],"ffc98a":[0.4,0.85,1.0,2],"1f5aa6":[0.8,0.0,0.2,0],"5a4329":[0.5,0.8,0.8,2],"009a44":[0.6,0.0,0.2,0],"ffb46b":[1.0,0.0,0.0,0],"d8cbb6":[0.8,0.0,0.3,1],"4a3a2c":[0.9,0.0,0.1,3],"2e1e12":[0.8,0.0,0.3,1],"5e5e60":[0.4,0.0,0.4,2],"3e3e40":[0.4,0.0,0.4,2],"b8613e":[0.45,0.0,0.5,3],"d99aa0":[0.45,0.0,0.5,3],"4a2a3c":[0.45,0.0,0.5,3],"b3202a":[0.45,0.3,0.5,0],"f2f2f2":[0.5,0.0,0.3,0],"d42a2a":[0.3,0.2,0.6,0],"ff3b30":[0.3,0.2,0.6,0],"c8202a":[0.3,0.4,0.8,0],"ededed":[0.8,0.0,0.2,0],"ffffff":[0.6,0.0,0.2,0],"5a5c60":[0.8,0.0,0.2,0],"2e2f33":[0.8,0.0,0.2,0],"3a3c40":[0.8,0.0,0.2,0],"8a8d92":[0.8,0.0,0.2,0],"1e1f22":[0.5,0.5,0.5,0],"3fa9f5":[0.5,0.5,0.5,0],"6b6e72":[0.6,0.4,0.4,0],"55585c":[0.6,0.4,0.4,0],"2fbf5a":[0.5,0.0,0.0,0],"d93a3a":[0.5,0.0,0.0,0],"f4f2ee":[0.15,0.0,0.8,0],"1a1a1c":[0.95,0.0,0.0,4]}
// A24 바닥색(광수 12/20 "바닥색이 방향에 따라 변함"): 아래 색은 lookup12가 '가까운 색'으로 금속(a28357·977f68·e9e4da·edeae3)을
// 붙여 보는 방향마다 env 반사가 바뀌던 넓은 바닥·벽. 정확한 열쇠로 무광(금속 0)·색 그대로. 가까운 색 후보(list12)에는 넣지 않아
// 다른 색(손잡이·황동 띠 등)이 이 색으로 끌려오지 않게 함. 전 층 조사 = ws/a24_층보기A/survey.py
const exact24={
 // 11·12층 미술관 바닥(gallery20 바닥색) — 무광 나무 결
 "9b7b55":[.66,0,.32,1],"8c7b64":[.66,0,.32,1],"b79e7c":[.66,0,.32,1],"a58a62":[.66,0,.32,1],
 // 11·12층 전시실 벽·11층 밝은 바닥 — 무광 칠
 "e8e2d6":[.88,0,.22,0],"eeebe5":[.88,0,.22,0],"d0d5dd":[.88,0,.22,0],"efebe3":[.88,0,.22,0],"e8e3da":[.85,0,.25,0],
 // 1층 영화관 벽·천장 아이보리 — 가까운 색으로 짙은 회색 금속이 되던 것 → 무광 칠(광수 승인, L2 12/20)
 "ecebe6":[.88,0,.22,0]
}
Object.assign(finishTable12,exact24)
// 넓은 단색 바닥(12/29 광수 "전체적으로 다 질감이"): 영화관 카펫 바닥색 = 5(0.5 m 카펫 타일, 결을 번갈아 돌림), 미술관 나무 바닥색 = 6(0.16 m 널마루). 색·광택은 그대로, 눕힌 면에만.
for(const [t,keys] of [[5,['2a1e22','22252b','2b2420','1f2a44']],[6,['9b7b55','8c7b64','b79e7c','a58a62']]])for(const k of keys)finishTable12[k][3]=t
const swatches12=new Map(),list12=Object.entries(finishTable12).filter(([k])=>!exact24[k]).map(([k,v])=>[linear11('#'+k),v])
function lookup12(c){
 const key=c.clone().convertLinearToSRGB().getHexString()
 let ref=swatches12.get(key)
 if(!ref){
  let select=finishTable12[key]?[c.clone(),finishTable12[key]]:null
  if(!select){
   let dist=Infinity
   for(const p of list12){
    let k=p[0],f=(Math.sqrt(c.r)-Math.sqrt(k.r))**2+1.3*(Math.sqrt(c.g)-Math.sqrt(k.g))**2+(Math.sqrt(c.b)-Math.sqrt(k.b))**2
    if(f<dist){select=p;dist=f}
   }
  }
  ref=select||[c.clone(),[.75,0,.3,0]];swatches12.set(key,ref)
 }
 c.copy(ref[0]);return ref[1]
}
let roomMap12
function reflect12(){
 if(roomMap12)return roomMap12
 const sides=Array.from({length:6},(_,i)=>{
  const c=document.createElement('canvas');c.width=c.height=32
  const g=c.getContext('2d'),sky=g.createLinearGradient(0,0,0,32)
  sky.addColorStop(0,'#F4F1EA');sky.addColorStop(.42,'#C8BBA3');sky.addColorStop(.57,'#8C6A43');sky.addColorStop(1,'#3A2F25')
  g.fillStyle=i===2?'#F4F1EA':i===3?'#3A2F25':sky;g.fillRect(0,0,32,32)
  if(i!==2&&i!==3){g.fillStyle='#FFF8EE';g.fillRect(3,3,4,15);g.fillRect(11,3,1,15)}
  return c
 })
 roomMap12=new T.CubeTexture(sides);roomMap12.encoding=T.sRGBEncoding;roomMap12.needsUpdate=true;return roomMap12
}
const GGX12='reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometry.viewDir, geometry.normal, material.specularColor, material.specularF90, material.roughness );'
function coating12(C,exterior){
 let mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,envMap:reflect12(),envMapIntensity:.5})
 mat.userData.R12=true
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec4 finish;varying vec4 finish12;varying vec3 q12;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfinish12=finish;q12=position;')
  shader.fragmentShader='varying vec4 finish12;varying vec3 q12;\n'+shader.fragmentShader
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=finish12.x;')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=finish12.y;')
   .replace('#include <color_fragment>',[
    '#include <color_fragment>',
    'float mm12=max(length(dFdx(q12)),length(dFdy(q12)));',
    'float detail12=1.-smoothstep(.022,.09,mm12);',
    'float n12=fract(sin(dot(floor(q12*125.),vec3(12.31,45.52,31.74)))*4375.);',
    'n12=mix(n12,.5,smoothstep(.002,.008,mm12)); float t12=finish12.w, p12=q12.y*2.+q12.z+q12.x*.12,tex12=(n12-.5)*.051; float wood193=1.-smoothstep(.009,.034,fwidth(p12)); float metal193=1.-smoothstep(.0003,.001,fwidth(q12.y));',
    'if(t12==1.)tex12+=.044*wood193*sin(p12*86.+sin(q12.x*1.81)*2.+sin(p12*43.)*.3);',
    'if(t12==2.)tex12+=.039*metal193*sin(q12.y*3100.);',
    'if(t12==3.)tex12+=.038*cos(p12*4.3+sin(q12.x+.3)*1.5);',
    'if(t12==4.)tex12+=(n12-.5)*.094;',
    // 줄눈은 화면 점이 덮는 몫만큼만 칠함 → 멀어지면 저절로 옅어져 떨리지 않음(지하 1층 floor29 와 같은 셈)
    'if(t12>4.5){vec3 up29=cross(dFdx(q12),dFdy(q12));if(abs(up29.y)>.9*length(up29)){',
    ' vec2 p29=q12.xz,w29=max(fwidth(p29),vec2(.0001));float f29=max(w29.x,w29.y),k29=1.;',
    ' if(t12<5.5){vec2 s=vec2(.5),b=floor(p29/s),d=(.5-abs(fract(p29/s)-.5))*s;float turn=mod(b.x+b.y,2.),h=fract(52.982*fract(dot(b,vec2(.06711,.00583))))-.5;',
    '  k29+=((turn-.5)*.30+h*.12)*(1.-smoothstep(.06,.21,f29))+.16*cos((turn>.5?p29.x:p29.y)*157.)*(1.-smoothstep(.006,.016,f29))+(n12-.5)*.09*detail12;',
    '  vec2 a=max(vec2(.0004),.75*w29),e=(1.-smoothstep(.002-a,.002+a,d))*min(vec2(1.),.002/a);k29*=1.-.35*max(e.x,e.y);',
    ' }else{vec2 s=vec2(1.8,.16);float row=floor(p29.y/s.y);p29.x+=mod(row*.7,1.8);vec2 b=floor(p29/s),d=(.5-abs(fract(p29/s)-.5))*s;float h=fract(52.982*fract(dot(b,vec2(.06711,.00583))))-.5;',
    '  k29+=.26*h*(1.-smoothstep(.02,.075,f29))+.07*sin(p29.y*118.+3.*sin(p29.x*1.7+b.y*2.3)+h*20.)*(1.-smoothstep(.007,.02,f29));',
    '  vec2 a=max(vec2(.0004),.75*w29),e=(1.-smoothstep(.0012-a,.0012+a,d))*min(vec2(1.),.0012/a);k29*=1.-.6*max(e.x,e.y);}',
    ' diffuseColor.rgb*=k29;}}',
    'diffuseColor.rgb*=1.+tex12*detail12;'].join('\n'))
   // a24 금속 반사(광수 12/20 "돌려도 균일하게 하는 3D 프로그램 자체를 만져"): 원인 = 해(평행광)의 넓은 반사 무늬.
   // 금속(거칠기 .35~.45)은 해 빛이 넓게 퍼져 비쳐, 카메라를 돌리면 해 쪽 반대에서 본 방향에서만 면 전체가 밝아짐
   // (11층 같은 자리 윗면 밝기 4방향 5.3배 차, 해를 끄면 1.02배). 재질값은 그대로 두고 렌더 계산만 바꿈:
   // 금속의 해 빛 = 보는 방향과 상관없는 고른 몫(금속 색 × 빛) + 아주 좁은 반짝임만(거칠기 .08 = 둥근 손잡이에 가는 빛줄).
   .replace('#include <lights_physical_pars_fragment>',T.ShaderChunk.lights_physical_pars_fragment.replace(GGX12,
    'float mt12=step(.5,finish12.y);\n'+GGX12.replace('material.roughness )','mix( material.roughness, .08, mt12 ) )*mix( 1., .35, mt12 )')+
    '\nreflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.specularColor )*( .9*mt12 );'))
   .replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectSpecular*=finish12.z*1.55;reflectedLight.indirectDiffuse*=.47;')
 }
 return mat
}
