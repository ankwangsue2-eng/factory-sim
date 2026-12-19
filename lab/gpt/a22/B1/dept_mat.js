// 백화점 건축 3D 실사진 재질·반사·높이 그라데이션 셰이더 패치(dept_mat.js) — 2026-12-13 도안
// 기준: docs/dept/참고/곡선사옥_3D_수준.md + 받은자료/재질 12장(t01,t02,t05~t14, assets/img/tex/, 512px·밉맵·실제 크기 반복)
// 제약: 그리기 수 +0 · 삼각형 +0 · 픽셀당 텍스처 샘플 1회(모바일 50+ FPS 유지) · 후처리 SSAO/Bloom 없음(폰 안전)
//       FLOORVIEW.walls 심즈식 벽 보기 onBeforeCompile 체이닝 완벽 호환(prev 호출 + customProgramCacheKey + defaultAttributeValues)
(function(G){'use strict';

const TEX_BASE = 'assets/img/tex/';

// 텍스처 로딩 완료 알림 콜백(CubeCamera 1회 재촬영용)
const _texWait = [];
let _texPending = 0;
function onTexReady(cb){
  if(_texPending <= 0){ cb(); return; }
  _texWait.push(cb);
}
function _texDoneOne(){
  _texPending = Math.max(0, _texPending - 1);
  if(_texPending === 0){
    const list = _texWait.splice(0, _texWait.length);
    for(const fn of list){ try{ fn(); }catch(e){} }
  }
}

// 1x1 평균 sRGB 플레이스홀더(로딩 직후 검은 깜빡임 방지) + 비동기 실사진 교체(밉맵·반복·이방성 4)
function makeTexUniform(T, filename, fallbackRGB){
  const data = new Uint8Array([fallbackRGB[0], fallbackRGB[1], fallbackRGB[2], 255]);
  const ph = new T.DataTexture(data, 1, 1, T.RGBAFormat);
  ph.wrapS = ph.wrapT = T.RepeatWrapping;
  ph.needsUpdate = true;
  const u = { value: ph };
  if(typeof document !== 'undefined' && T.TextureLoader){
    _texPending++;
    const loader = new T.TextureLoader();
    const url = encodeURI(TEX_BASE + filename);
    loader.load(url, function(tex){
      tex.wrapS = tex.wrapT = T.RepeatWrapping;
      tex.generateMipmaps = true;
      tex.minFilter = T.LinearMipmapLinearFilter;
      tex.magFilter = T.LinearFilter;
      tex.anisotropy = 4;
      tex.needsUpdate = true;
      u.value = tex;
      ph.dispose();
      _texDoneOne();
    }, undefined, function(err){
      if(typeof console !== 'undefined' && console.warn) console.warn('dept_mat tex load fail:', filename, err);
      _texDoneOne();
    });
  }
  return u;
}

// 실제 CubeCamera 반사 공유 유니폼(초기 1x1 중립 CubeTexture 플레이스홀더 → 층 로드 시 실제 3D 씬 큐브맵으로 교체)
function getEnvUniforms(T){
  if(T.__deptEnvU) return T.__deptEnvU;
  let phCube = null;
  if(typeof document !== 'undefined' && T.CubeTexture){
    const cv = document.createElement('canvas');
    cv.width = 2; cv.height = 2;
    const g = cv.getContext('2d');
    g.fillStyle = '#c8c4bc'; g.fillRect(0, 0, 2, 2);
    phCube = new T.CubeTexture([cv, cv, cv, cv, cv, cv]);
    phCube.needsUpdate = true;
  }
  T.__deptEnvU = {
    uCubeEnv: { value: phCube },
    uParkEnv: { value: phCube },
    uHasEnv:  { value: 0.0 },
    uEnvPos:  { value: new T.Vector3(274, -22, -20) },
    uParkPos: { value: new T.Vector3(300, -22, 10) },
    uFloorY:  { value: -23.9 },
    uFloorH:  { value: 4.5 },
    _ph: phCube
  };
  return T.__deptEnvU;
}

function setEnv(T, cubeTex, pos, floorY, floorH, parkCubeTex, parkPos){
  if(!T) return;
  const eu = getEnvUniforms(T);
  eu.uCubeEnv.value = cubeTex || eu._ph;
  eu.uParkEnv.value = parkCubeTex || cubeTex || eu._ph;
  eu.uHasEnv.value = cubeTex ? 1.0 : 0.0;
  if(pos && eu.uEnvPos.value) eu.uEnvPos.value.set(pos[0], pos[1], pos[2]);
  if(parkPos && eu.uParkPos.value) eu.uParkPos.value.set(parkPos[0], parkPos[1], parkPos[2]);
  if(floorY != null) eu.uFloorY.value = floorY;
  if(floorH != null) eu.uFloorH.value = floorH;
}

// 공용 텍스처 유니폼 세트(1회 생성, 전층 공유)
function getTexSet(T){
  if(T.__deptTexSet) return T.__deptTexSet;
  T.__deptTexSet = {
    // M.paint (바닥 4종)
    p1: makeTexUniform(T, 't01_주차바닥.jpg',   [178, 179, 173]),
    p2: makeTexUniform(T, 't02_대리석.jpg',     [235, 228, 216]),
    p3: makeTexUniform(T, 't06_직원바닥.jpg',   [205, 203, 198]),
    p4: makeTexUniform(T, 't12_화장실바닥.jpg', [182, 173, 164]),
    // M.solid (기둥·벽·램프·천장 7종)
    s1: makeTexUniform(T, 't07_기둥.jpg',       [176, 175, 171]),
    s2: makeTexUniform(T, 't08_주차벽.jpg',     [212, 212, 210]),
    s3: makeTexUniform(T, 't10_로비벽.jpg',     [187, 179, 168]),
    s4: makeTexUniform(T, 't11_화장실벽.jpg',   [233, 230, 223]),
    s5: makeTexUniform(T, 't09_램프바닥.jpg',   [150, 149, 144]),
    s6: makeTexUniform(T, 't05_천장나무.jpg',   [173, 140, 104]),
    s7: makeTexUniform(T, 't14_주차천장.jpg',   [224, 223, 219]),
    // M.metal (스테인리스·난간·EV 문)
    mt: makeTexUniform(T, 't13_스테인리스.jpg', [172, 172, 168]),
  };
  return T.__deptTexSet;
}

// 1) M.paint 용 실사진 바닥 재질·반복 완화·에폭시/대리석 반사 패치
//    tid: 1=t01_주차바닥(4.0m), 2=t02_대리석(3.6m · 60cm 6칸), 3=t06_직원바닥(3.0m), 4=t12_화장실바닥(2.4m)
function patchPaint(T, m){
  if(!m || m.userData.dmPaint) return;
  m.userData.dmPaint = 1;
  m.defaultAttributeValues = Object.assign({}, m.defaultAttributeValues, { tid:[0], tuv:[0,0] });
  const tx = getTexSet(T);
  const eu = getEnvUniforms(T);
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = function(sh, r){
    if(prev) prev.call(this, sh, r);
    sh.uniforms.uP1 = tx.p1;
    sh.uniforms.uP2 = tx.p2;
    sh.uniforms.uP3 = tx.p3;
    sh.uniforms.uP4 = tx.p4;
    sh.uniforms.uCubeEnv = eu.uCubeEnv;
    sh.uniforms.uParkEnv = eu.uParkEnv;
    sh.uniforms.uHasEnv  = eu.uHasEnv;
    sh.uniforms.uEnvPos  = eu.uEnvPos;
    sh.uniforms.uParkPos = eu.uParkPos;
    sh.uniforms.uFloorY  = eu.uFloorY;
    sh.uniforms.uFloorH  = eu.uFloorH;
    sh.vertexShader = 'attribute float tid;\nattribute vec2 tuv;\nvarying vec3 vDMpos;\nvarying vec3 vDMn;\nvarying vec3 vDMv;\nvarying float vTid;\nvarying vec2 vTuv;\n' +
      sh.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n\tvDMpos = (modelMatrix * vec4(transformed, 1.0)).xyz;\n\tvDMn = normalize(normal);\n\tvDMv = normalize(vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]));\n\tvTid = tid;\n\tvTuv = tuv;'
      );
    sh.fragmentShader = 'uniform sampler2D uP1, uP2, uP3, uP4;\nuniform samplerCube uCubeEnv, uParkEnv;\nuniform float uHasEnv;\nuniform vec3 uEnvPos, uParkPos;\nuniform float uFloorY;\nuniform float uFloorH;\nvarying vec3 vDMpos;\nvarying vec3 vDMn;\nvarying vec3 vDMv;\nvarying float vTid;\nvarying vec2 vTuv;\n' +
      sh.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec2 dmMicroOff = vec2(0.0);
        float dmGroutMask = 0.0; vec2 dmPx193 = fwidth(vDMpos.xz);
        {
          // 미세 매크로 변화(반복 타일링 완화 · 얼룩 없는 부드러운 장파장)
          float dmMac = 0.97 + 0.03 * sin(vDMpos.x * 0.08 + sin(vDMpos.z * 0.07)) * cos(vDMpos.z * 0.09);
          if(vTid > 0.5 && vTid < 1.5){
            // t01_주차바닥 차로 (4.0 m 반복): 깊은 현대식 슬레이트 에폭시 + 3.6m 컷팅 줄눈, 주차칸·그림자·조명 반사 대비 극대화
            vec3 ts = texture2D(uP1, vDMpos.xz * 0.25).rgb;
            dmMicroOff = (ts.rg - vec2(0.5)) * 0.044;
            vec3 tl = ts * ts;
            vec3 det = clamp((tl - vec3(0.49)) * 2.5 + vec3(0.49), vec3(0.20), vec3(0.86)) / vec3(0.49);
            vec2 cj = abs(fract(vDMpos.xz / 3.6 + 0.5) - 0.5);
            vec2 cut193=mix(smoothstep(vec2(.484),vec2(.499),cj),vec2(.017),smoothstep(vec2(.033),vec2(.152),dmPx193)); float cutLine = 1.-(1.-cut193.x)*(1.-cut193.y);
            dmGroutMask = cutLine * 0.72;
            diffuseColor.rgb *= det * dmMac * vec3(0.47, 0.51, 0.58) * (1.0 - cutLine * 0.22);
          } else if(vTid >= 1.5 && vTid < 2.5){
            // t02_대리석 로비·EV홀 (3.6 m 반복 · 60cm 타일 메지 음영): 고급 백화점 따뜻한 크림·샴페인 폴리싱 대리석
            vec3 ts = texture2D(uP2, vDMpos.xz / 3.6).rgb;
            dmMicroOff = (ts.rg - vec2(0.5)) * 0.024;
            vec3 tl = ts * ts;
            vec2 gTile = abs(fract(vDMpos.xz / 0.60 + 0.5) - 0.5);
            vec2 grout193=mix(smoothstep(vec2(.472),vec2(.498),gTile),vec2(.030),smoothstep(vec2(.009),vec2(.052),dmPx193)); float grout = 1.-(1.-grout193.x)*(1.-grout193.y);
            dmGroutMask = grout * 0.88;
            diffuseColor.rgb = tl * vec3(0.68, 0.61, 0.50) * (0.97 + 0.03 * dmMac) * (1.0 - grout * 0.20);
          } else if(vTid >= 2.5 && vTid < 3.5){
            // t06_직원바닥 (3.0 m 반복): 뒤 공간 차분한 에폭시 결
            vec3 ts = texture2D(uP3, vDMpos.xz / 3.0).rgb;
            vec3 tl = ts * ts;
            vec3 det = clamp((tl - vec3(0.64)) * 2.0 + vec3(0.64), vec3(0.32), vec3(0.95)) / vec3(0.64);
            diffuseColor.rgb *= det * dmMac * vec3(0.74, 0.76, 0.79);
          } else if(vTid >= 3.5 && vTid < 4.5){
            // t12_화장실바닥 (2.4 m 반복): 따뜻한 그리지 세라믹 타일
            vec3 ts = texture2D(uP4, vDMpos.xz / 2.4).rgb;
            dmMicroOff = (ts.rg - vec2(0.5)) * 0.036;
            vec3 tl = ts * ts;
            diffuseColor.rgb = tl * vec3(0.56, 0.52, 0.47);
          } else if(vTid >= 4.5 && vTid < 5.5){
            // t01_주차칸 에폭시 (4.0 m 반복): 차로보다 뚜렷이 밝고 깔끔한 라이트 쿨에폭시로 주행로↔주차면 계층 분리
            vec3 ts = texture2D(uP1, vDMpos.xz * 0.25).rgb;
            dmMicroOff = (ts.rg - vec2(0.5)) * 0.038;
            vec3 tl = ts * ts;
            vec3 det = clamp((tl - vec3(0.49)) * 2.1 + vec3(0.49), vec3(0.26), vec3(0.84)) / vec3(0.49);
            diffuseColor.rgb *= det * dmMac * vec3(0.77, 0.79, 0.83);
          } else {
            // 보행 띠·장애인칸·표시선: 미세 우레탄 논슬립 결(색종이 느낌 제거) + 차분한 채도 정돈
            vec3 ts = texture2D(uP1, vDMpos.xz * 0.35).rgb;
            float micro = 0.92 + 0.16 * ts.g;
            float mxC = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b));
            float mnC = min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b));
            float sat = (mxC - mnC) / max(mxC, 0.001);
            diffuseColor.rgb *= micro * mix(vec3(0.80, 0.82, 0.86), vec3(0.84, 0.86, 0.90), smoothstep(0.15, 0.45, sat));
          }
        }`
      ).replace(
        '#include <output_fragment>',
        `{
          vec3 dmN = normalize(vDMn);
          if(dmN.y > 0.72 && uHasEnv > 0.5){
            // 실제 2존 HDR CubeCamera 반사(단일 밉맵 샘플 — 5회→2회로 폰 FPS 보전 + 부드러운 실제 공간 광택, 붙인 그림 0)
            float dmIsMarble = (vTid >= 1.5 && vTid < 2.5) ? 1.0 : 0.0;
            float dmIsLane   = (vTid > 0.5 && vTid < 1.5) ? 1.0 : 0.0;
            float dmIsStall  = (vTid >= 4.5 && vTid < 5.5) ? 1.0 : 0.0;
            float dmIsWC     = (vTid >= 3.5 && vTid < 4.5) ? 1.0 : 0.0;
            float dmReflW    = dmIsMarble * 0.52 + dmIsLane * 0.24 + dmIsStall * 0.13 + dmIsWC * 0.20;
            if(dmReflW > 0.01){
              vec3 dmV = normalize(vDMv);
              vec3 pN = normalize(vec3(dmMicroOff.x, 1.0, dmMicroOff.y));
              vec3 dmR = reflect(-dmV, pN);
              vec3 envSample;
              if(dmIsMarble > 0.5 || dmIsWC > 0.5){
                // 로비·홀: 서측 로비 Box-Projection으로 로비 벽·기둥·따뜻한 천장등 실제 반사
                vec3 boxMin = vec3(uEnvPos.x - 24.0, uFloorY - 0.1, uEnvPos.z - 28.0);
                vec3 boxMax = vec3(uEnvPos.x + 24.0, uFloorY + uFloorH, uEnvPos.z + 28.0);
                vec3 invR = 1.0 / (dmR + sign(dmR) * 1e-4 + vec3(1e-5));
                vec3 tmax = max((boxMin - vDMpos) * invR, (boxMax - vDMpos) * invR);
                float tHit = min(min(tmax.x, tmax.y), tmax.z);
                vec3 pcc = normalize((vDMpos + dmR * max(tHit, 0.25)) - uEnvPos);
                envSample = textureCube(uCubeEnv, vec3(-pcc.x, pcc.y, pcc.z), 0.80).rgb;
              } else {
                // 주차장 에폭시: 주차장 중앙 CubeCamera(천장 줄조명·기둥·벽) 은은한 새틴 광택 반사
                vec3 boxMin = vec3(uParkPos.x - 62.0, uFloorY - 0.1, uParkPos.z - 75.0);
                vec3 boxMax = vec3(uParkPos.x + 62.0, uFloorY + uFloorH, uParkPos.z + 75.0);
                vec3 invR = 1.0 / (dmR + sign(dmR) * 1e-4 + vec3(1e-5));
                vec3 tmax = max((boxMin - vDMpos) * invR, (boxMax - vDMpos) * invR);
                float tHit = min(min(tmax.x, tmax.y), tmax.z);
                vec3 pcc = normalize((vDMpos + dmR * max(tHit, 0.25)) - uParkPos);
                envSample = textureCube(uParkEnv, vec3(-pcc.x, pcc.y, pcc.z), 1.75).rgb;
              }
              float dmNoV = max(dot(pN, dmV), 0.0);
              float f1 = 1.0 - dmNoV;
              float dmFres = 0.08 + 0.92 * f1 * f1 * f1;
              float reflMix = clamp(dmReflW * (0.68 + dmFres * 1.45), 0.0, dmIsMarble > 0.5 ? 0.58 : 0.26);
              reflMix *= (1.0 - dmGroutMask);
              outgoingLight = mix(outgoingLight, envSample * (dmIsMarble > 0.5 ? 1.04 : 0.86), reflMix);
            }
          }
        }
        #include <output_fragment>`
      );
  };
  const pk = m.customProgramCacheKey;
  m.customProgramCacheKey = function(){ return (pk ? pk.call(this) : '') + '|dmp4env2z'; };
  m.needsUpdate = true;
}

// 2) M.solid 용 실사진 기둥·벽·램프·천장 + 높이 그라데이션(shadeByHeight) + 방향성 입체감 패치
//    tid: 1=t07_기둥, 2=t08_주차벽, 3=t10_로비벽, 4=t11_화장실벽, 5=t09_램프바닥(tuv), 6=t05_천장나무, 7=t14_주차천장
function patchSolid(T, m){
  if(!m || m.userData.dmSolid) return;
  m.userData.dmSolid = 1;
  m.defaultAttributeValues = Object.assign({}, m.defaultAttributeValues, { tid:[0], tuv:[0,0] });
  const tx = getTexSet(T);
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = function(sh, r){
    if(prev) prev.call(this, sh, r);
    sh.uniforms.uS1 = tx.s1;
    sh.uniforms.uS2 = tx.s2;
    sh.uniforms.uS3 = tx.s3;
    sh.uniforms.uS4 = tx.s4;
    sh.uniforms.uS5 = tx.s5;
    sh.uniforms.uS6 = tx.s6;
    sh.uniforms.uS7 = tx.s7;
    sh.vertexShader = 'attribute float tid;\nattribute vec2 tuv;\nvarying vec3 vDMpos;\nvarying vec3 vDMn;\nvarying float vDMy;\nvarying float vTid;\nvarying vec2 vTuv;\n' +
      sh.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n\tvDMpos = (modelMatrix * vec4(transformed, 1.0)).xyz;\n\tvDMn = normalize(normal);\n\tvDMy = transformed.y;\n\tvTid = tid;\n\tvTuv = tuv;'
      );
    sh.fragmentShader = 'uniform sampler2D uS1, uS2, uS3, uS4, uS5, uS6, uS7;\nvarying vec3 vDMpos;\nvarying vec3 vDMn;\nvarying float vDMy;\nvarying float vTid;\nvarying vec2 vTuv;\n' +
      sh.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        {
          vec3 dmN = normalize(vDMn);
          // 곡선·사선 벽도 늘어나지 않는 접선 수평 좌표 wU
          vec2 wTan = normalize(vec2(-dmN.z, dmN.x) + vec2(1e-5, 0.0));
          float wU = dot(vDMpos.xz, wTan);
          float yCl = max(0.0, vDMy);

          if(vTid > 0.5 && vTid < 1.5){
            // t07_기둥 (콘크리트 거푸집 줄, 2.4 m 반복): 차분한 톤으로 방향성 명암 극대화
            vec2 uv = abs(dmN.y) > 0.6 ? vDMpos.xz / 2.4 : vec2(wU / 2.4, yCl / 2.4);
            vec3 ts = texture2D(uS1, uv).rgb;
            vec3 tl = ts * ts;
            vec3 det = clamp((tl - vec3(0.47)) * 2.3 + vec3(0.47), vec3(0.22), vec3(0.82)) / vec3(0.47);
            diffuseColor.rgb *= det * vec3(0.86, 0.87, 0.89);
          } else if(vTid >= 1.5 && vTid < 2.5){
            // t08_주차벽 (흰 블록 벽 + 아래 긁힘): 기본 밝기 낮춰 서늘한 주차장 톤·그림자 대비
            vec2 uv = vec2(wU / 3.6, clamp(yCl / 3.8, 0.01, 0.99));
            vec3 ts = texture2D(uS2, uv).rgb;
            vec3 tl = ts * ts;
            diffuseColor.rgb = tl * vec3(0.74, 0.76, 0.80);
          } else if(vTid >= 2.5 && vTid < 3.5){
            // t10_로비벽 (주차 로비·EV 홀 대형 석재 판넬): 따뜻한 크림·베이지 석재로 주차벽과 대비
            vec2 uv = vec2(wU / 3.2, yCl / 2.4);
            vec3 ts = texture2D(uS3, uv).rgb;
            vec3 tl = ts * ts;
            diffuseColor.rgb = tl * vec3(0.98, 0.90, 0.79);
          } else if(vTid >= 3.5 && vTid < 4.5){
            // t11_화장실벽 (직사각 세라믹 타일)
            vec2 uv = vec2(wU / 1.8, yCl / 1.5);
            vec3 ts = texture2D(uS4, uv).rgb;
            vec3 tl = ts * ts;
            diffuseColor.rgb = tl * vec3(0.72, 0.69, 0.65);
          } else if(vTid >= 4.5 && vTid < 5.5){
            // t09_램프바닥 (미끄럼 방지 홈)
            vec3 ts = texture2D(uS5, vTuv).rgb;
            vec3 tl = ts * ts;
            diffuseColor.rgb = tl * vec3(0.84, 0.86, 0.89);
          } else if(vTid >= 5.5 && vTid < 6.5){
            // t05_천장나무 (명시 지정 시에만 사용)
            vec2 uv = abs(dmN.y) > 0.5 ? vDMpos.xz / 2.0 : vec2(wU / 2.0, yCl / 2.0);
            vec3 ts = texture2D(uS6, uv).rgb;
            vec3 tl = ts * ts;
            diffuseColor.rgb = tl * 0.84;
          } else if(vTid >= 6.5 && vTid < 7.5){
            // t14_주차천장 (명시 지정된 콘크리트 천장 슬래브 전용 — 줄조명/배관 #8E8A83과 완전 분리)
            vec2 uv = abs(dmN.y) > 0.5 ? vDMpos.xz / 4.0 : vec2(wU / 4.0, yCl / 4.0);
            vec3 ts = texture2D(uS7, uv).rgb;
            vec3 tl = ts * ts;
            vec3 det = clamp((tl - vec3(0.76)) * 2.0 + vec3(0.76), vec3(0.50), vec3(1.02)) / vec3(0.76);
            diffuseColor.rgb *= det;
          }

            // 벽·기둥: 일관 교차 주광(ENE +0.894, -0.447 — dept_build SUN=[-0.66, 0.33] 일치)으로 +X 양지면(따뜻함) vs +Z 음지면(쿨 슬레이트) 뚜렷한 3D 볼륨 대비 + 바닥 접지 그라데이션
          if(abs(dmN.y) < 0.55){
            float hGrad = mix(0.56, 1.06, smoothstep(0.0, 0.80, yCl));
            hGrad *= mix(1.0, 0.92, smoothstep(2.9, 4.3, yCl));
            float sunDot = clamp(dot(dmN, normalize(vec3(0.894, 0.0, -0.447))) * 0.5 + 0.5, 0.0, 1.0);
            float dirTone = mix(0.50, 1.18, sunDot);
            // 음지면은 곡선 사옥 낮 사진처럼 서늘한 블루-슬레이트, 양지면은 따뜻한 자연광 톤으로 3D 볼륨 대비 극대화
            vec3 faceTint = mix(vec3(0.81, 0.87, 1.06), vec3(1.06, 1.02, 0.94), sunDot);
            diffuseColor.rgb *= (hGrad * dirTone) * faceTint;
          } else if(dmN.y > 0.7 && vTid < 0.5) {
            // 잘린 벽 윗면·수평 상판 단면 윤곽 선명화
            diffuseColor.rgb *= 0.84;
          }
        }`
      );
  };
  const pk = m.customProgramCacheKey;
  m.customProgramCacheKey = function(){ return (pk ? pk.call(this) : '') + '|dms2tex'; };
  m.needsUpdate = true;
}

// 3) M.metal 용 t13_스테인리스 브러시드 금속 패치(엘리베이터 문·난간·손잡이·샴페인 트림)
function patchMetal(T, m){
  if(!m || m.userData.dmMetal) return;
  m.userData.dmMetal = 1;
  const tx = getTexSet(T);
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = function(sh, r){
    if(prev) prev.call(this, sh, r);
    sh.uniforms.uTexMetal = tx.mt;
    sh.vertexShader = 'varying vec3 vDMpos;\nvarying vec3 vDMn;\nvarying float vDMy;\n' +
      sh.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n\tvDMpos = (modelMatrix * vec4(transformed, 1.0)).xyz;\n\tvDMn = normalize(normal);\n\tvDMy = transformed.y;'
      );
    sh.fragmentShader = 'uniform sampler2D uTexMetal;\nvarying vec3 vDMpos;\nvarying vec3 vDMn;\nvarying float vDMy;\n' +
      sh.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        {
          vec3 dmN = normalize(vDMn);
          vec2 wTan = normalize(vec2(-dmN.z, dmN.x) + vec2(1e-5, 0.0));
          vec2 mUV = abs(dmN.y) > 0.6 ? vDMpos.xz / 1.5 : vec2(dot(vDMpos.xz, wTan) / 1.5, max(0.0, vDMy) / 1.5);
          vec3 ts = texture2D(uTexMetal, mUV).rgb;
          vec3 tl = ts * ts;
          vec3 det = clamp(tl / vec3(0.45), vec3(0.65), vec3(1.38));
          diffuseColor.rgb *= mix(vec3(1.0), det, 0.72);
        }`
      );
  };
  const pk = m.customProgramCacheKey;
  m.customProgramCacheKey = function(){ return (pk ? pk.call(this) : '') + '|dmm2tex'; };
  m.needsUpdate = true;
}

// 4) M.glass 용 실제 CubeCamera+PMREM 강화유리 반사 + Box-Projected 시차 보정 + 물리 Schlick Fresnel (사인파 가짜 반사 완전 제거)
function patchGlass(T, m){
  if(!m || m.userData.dmGlass) return;
  m.userData.dmGlass = 1;
  const eu = getEnvUniforms(T);
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = function(sh, r){
    if(prev) prev.call(this, sh, r);
    sh.uniforms.uCubeEnv = eu.uCubeEnv;
    sh.uniforms.uHasEnv  = eu.uHasEnv;
    sh.uniforms.uEnvPos  = eu.uEnvPos;
    sh.uniforms.uFloorY  = eu.uFloorY;
    sh.uniforms.uFloorH  = eu.uFloorH;
    sh.vertexShader = 'varying vec3 vDMpos;\nvarying vec3 vDMn;\nvarying vec3 vDMv;\n' +
      sh.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n\tvDMpos = (modelMatrix * vec4(transformed, 1.0)).xyz;\n\tvDMn = normalize(normal);\n\tvDMv = normalize(vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]));'
      );
    sh.fragmentShader = 'uniform samplerCube uCubeEnv;\nuniform float uHasEnv;\nuniform vec3 uEnvPos;\nuniform float uFloorY;\nuniform float uFloorH;\nvarying vec3 vDMpos;\nvarying vec3 vDMn;\nvarying vec3 vDMv;\n' +
      sh.fragmentShader.replace(
        '#include <output_fragment>',
        `{
          vec3 dmN = normalize(vDMn);
          vec3 dmV = normalize(vDMv);
          if(dot(dmN, dmV) < 0.0) dmN = -dmN;
          float dmNoV = max(dot(dmN, dmV), 0.0);
          // 물리 Schlick Fresnel (유리 IOR 1.52 → F0 = 0.043, 스침각에서 실제 환경 반사 강해짐)
          float gf1 = 1.0 - dmNoV;
          float dmFres = 0.05 + 0.95 * gf1 * gf1 * gf1;
          if(uHasEnv > 0.5){
            vec3 dmR = reflect(-dmV, dmN);
            vec3 boxMin = vec3(uEnvPos.x - 28.0, uFloorY - 0.1, uEnvPos.z - 28.0);
            vec3 boxMax = vec3(uEnvPos.x + 28.0, uFloorY + uFloorH, uEnvPos.z + 28.0);
            vec3 invR = 1.0 / (dmR + sign(dmR) * 1e-4 + vec3(1e-5));
            vec3 t0 = (boxMin - vDMpos) * invR;
            vec3 t1 = (boxMax - vDMpos) * invR;
            vec3 tmax = max(t0, t1);
            float tHit = min(min(tmax.x, tmax.y), tmax.z);
            vec3 hitPos = vDMpos + dmR * max(tHit, 0.25);
            vec3 pcc = normalize(hitPos - uEnvPos);
            vec3 realRefl = textureCube(uCubeEnv, vec3(-pcc.x, pcc.y, pcc.z), 0.20).rgb;
            // 저철분 건축 강화유리 틴트 + 실제 주변 반사(곡선 사옥 유리 반사감, 붙인 그림 0)
            vec3 glassTint = vec3(0.66, 0.82, 0.90);
            outgoingLight = mix(outgoingLight * glassTint, realRefl * 1.40, clamp(0.42 + dmFres * 0.54, 0.0, 0.94));
            // 유리 사선 스침각 반사 가시성
            diffuseColor.a = clamp(0.42 + dmFres * 0.48, 0.42, 0.90);
          } else {
            outgoingLight *= vec3(0.80, 0.89, 0.92);
            diffuseColor.a = clamp(0.36 + dmFres * 0.38, 0.36, 0.78);
          }
        }
        #include <output_fragment>`
      );
  };
  const pk = m.customProgramCacheKey;
  m.customProgramCacheKey = function(){ return (pk ? pk.call(this) : '') + '|dmg2real'; };
  m.needsUpdate = true;
}

// 5) M.mep 용 소방 강관·주철 이음쇠 원통 명암·에나멜 금속 스페큘러 패치(그리기 +0 · 텍스처 샘플 0)
function patchMep(T, m){
  if(!m || m.userData.dmMep) return;
  m.userData.dmMep = 1;
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = function(sh, r){
    if(prev) prev.call(this, sh, r);
    sh.vertexShader = 'varying vec3 vDMn;\nvarying vec3 vDMv;\n' +
      sh.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n\tvDMn = normalize(normal);\n\tvDMv = normalize(vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]));'
      );
    sh.fragmentShader = 'varying vec3 vDMn;\nvarying vec3 vDMv;\n' +
      sh.fragmentShader.replace(
        '#include <output_fragment>',
        `{
          vec3 mn = normalize(vDMn);
          vec3 mv = normalize(vDMv);
          vec3 lKey = normalize(vec3(0.68, 0.70, -0.22));
          vec3 lTop = normalize(vec3(-0.30, 0.92, 0.25));
          // 원통 곡면 상하·좌우 명암 대비 강화(윗면 양지 vs 아랫면 깊은 음영)
          float wrap1 = clamp(dot(mn, lKey) * 0.55 + 0.45, 0.0, 1.0);
          float topFade = mix(0.46, 1.18, clamp(mn.y * 0.5 + 0.5, 0.0, 1.0));
          outgoingLight *= mix(0.62, 1.16, wrap1) * topFade;
          // 에나멜 강관·주철 이음쇠 Blinn-Phong 금속 하이라이트(pow 없이 고속 제곱)
          vec3 h1 = normalize(lKey + mv);
          vec3 h2 = normalize(lTop + mv);
          float s1 = max(dot(mn, h1), 0.0); s1 *= s1; s1 *= s1; s1 *= s1; s1 *= s1;
          float s2 = max(dot(mn, h2), 0.0); s2 *= s2; s2 *= s2; s2 *= s2;
          float rim = 1.0 - max(dot(mn, mv), 0.0); rim *= rim;
          outgoingLight += vec3(1.0, 0.97, 0.92) * (s1 * 0.58 + s2 * 0.24) + vec3(0.75, 0.82, 0.92) * (rim * 0.14);
        }
        #include <output_fragment>`
      );
  };
  const pk = m.customProgramCacheKey;
  m.customProgramCacheKey = function(){ return (pk ? pk.call(this) : '') + '|dmmep1'; };
  m.needsUpdate = true;
}

function patch(T, M){
  // 하위 호환: patch(M) 1인자 호출도 수용
  if(!M && T && T.solid){ M = T; T = (typeof window !== 'undefined' && window.THREE) || null; }
  if(!M || !T) return;
  if(typeof document === 'undefined') return; // Node 검사기에서는 셰이더/텍스처 로딩 생략
  patchSolid(T, M.solid);
  patchPaint(T, M.paint);
  patchMetal(T, M.metal);
  patchGlass(T, M.glass);
  patchMep(T, M.mep);
}

G.DEPT_MAT = { patch, setEnv, onTexReady };
if(typeof module !== 'undefined' && module.exports) module.exports = G.DEPT_MAT;
})(typeof window !== 'undefined' ? window : globalThis);
