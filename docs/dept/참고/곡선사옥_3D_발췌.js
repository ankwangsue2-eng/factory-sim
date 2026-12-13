// "곡선 사옥 3D"(부계정 아티팩트, 12/10) 핵심 코드 발췌 — 참고용(실행 파일 아님). three r147 UMD.
// 좌표: three X=x, Y=높이, Z=-y.  설명은 곡선사옥_3D_수준.md

// ── 렌더러 · 카메라 ─────────────────────────────
const mobile = matchMedia('(pointer:coarse)').matches || Math.min(screen.width, screen.height) < 700;
const renderer = new T.WebGLRenderer({antialias: true});
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping;
// build(M, {quality: mobile?'mobile':'high', shadowMap: mobile?2048:4096, shadowRange:150})
const cam = new T.PerspectiveCamera(46, innerWidth / innerHeight, 3, 9000);
const ctl = new T.OrbitControls(cam, renderer.domElement);
ctl.enableDamping = true; ctl.dampingFactor = 0.08;
ctl.minDistance = 25; ctl.maxDistance = 700; ctl.maxPolarAngle = Math.PI / 2 - 0.04;
ctl.touches = {ONE: T.TOUCH.ROTATE, TWO: T.TOUCH.DOLLY_PAN};
function clampTarget() { // 목표점을 건물 둘레 반경 R 안에, 카메라는 땅 위에
  const t = ctl.target, dx = t.x - CEN.x, dz = t.z - CEN.z, r = Math.hypot(dx, dz), R = 90;
  if (r > R) { t.x = CEN.x + dx / r * R; t.z = CEN.z + dz / r * R; }
  t.y = Math.max(2, Math.min(85, t.y)); if (cam.position.y < 2) cam.position.y = 2;
}
// 시점 이동: anim.t += 0.03, k = t*t*(3-2t) 로 위치·목표·fov 함께 보간

// ── 후처리(컴퓨터만) ─────────────────────────────
if (!mobile) {
  comp = new T.EffectComposer(renderer);
  ssao = new T.SSAOPass(scene, cam, innerWidth, innerHeight); ssao.kernelRadius = 2.2; ssao.minDistance = 0.0001; ssao.maxDistance = 0.0012;
  comp.addPass(ssao);
  bloom = new T.UnrealBloomPass(new T.Vector2(innerWidth, innerHeight), 0.22, 0.5, 0.92); comp.addPass(bloom);
  comp.addPass(new T.ShaderPass(T.GammaCorrectionShader));
}
// 밤: bloom.strength 0.7, threshold 0.55 / 그 외 0.22, 0.92

// ── 빛 ──────────────────────────────────────────
const hemi = new T.HemisphereLight(0xffffff, 0x777777, 0.5);
const sun = new T.DirectionalLight(0xffffff, 2.5); sun.castShadow = true;
sun.shadow.mapSize.set(SM, SM); // 4096 / 폰 2048
Object.assign(sun.shadow.camera, {left: -150, right: 150, top: 150, bottom: -150, near: 10, far: 900});
sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.12;

// ── 시간대 바꾸기(낮·해 질 녘·밤) ─────────────────
function setMode(name) {
  const m = MODES[name], sk = getSky(name);          // MODES: hor(지평선 RGB)·fogD·hemiSky/Gnd/I·sunCol/I·sun 방향·glassE·lamps·exp
  scene.background = sk.bg; scene.environment = sk.env;
  scene.fog = new T.FogExp2(new T.Color().setRGB(m.hor[0]/255, m.hor[1]/255, m.hor[2]/255).convertSRGBToLinear(), m.fogD);
  hemi.color.set(m.hemiSky); hemi.groundColor.set(m.hemiGnd); hemi.intensity = m.hemiI;
  sun.color.set(m.sunCol); sun.intensity = m.sunI;
  // 밤에 켜지는 것들 = emissiveIntensity 로 조절
  MAT.glass.emissiveIntensity = m.glassE; MAT.tbwall.emissiveIntensity = m.glassE * 1.2;
  MAT.woodceil.emissiveIntensity = m.lamps * 0.6; MAT.lobby.emissiveIntensity = 1.1 + m.lamps * 0.8;
  for (const h of lampHeads) h.emissiveIntensity = m.lamps * 3; lampGlow.material.opacity = m.lamps * 0.55;
  renderer.toneMappingExposure = m.exp;
  // 겉 유리 반사: 주변을 큐브 카메라로 '한 번' 찍어 PMREM → envMap (유리 자신·안개는 잠깐 끄고)
  const crt = new T.WebGLCubeRenderTarget(hi ? 512 : 256, {type: T.HalfFloatType});
  const cc = new T.CubeCamera(2, 3000, crt); cc.position.set(40, 92, -34); scene.add(cc);
  shellMeshes.forEach(o => o.visible = false); const fg = scene.fog; scene.fog = null;
  cc.update(renderer, scene);
  shellMeshes.forEach(o => o.visible = true); scene.fog = fg; scene.remove(cc);
  MAT.glassOut.envMap = pm.fromCubemap(crt.texture).texture; MAT.glassOut.needsUpdate = true; // pm = PMREMGenerator
  MAT.glass.color.set(name === 'night' ? 0x56657a : 0x8394a8);
}

// ── 건물 밑 접지 그림자(싸고 효과 큼) ────────────────
// 발자국 다각형을 1024 캔버스에: g.filter='blur(14px)'; fillStyle='rgba(0,0,0,0.6)' → 바닥 위 0.135 높이 투명 판(polygonOffset -2, depthWrite false)

// ── 가로등 빛 웅덩이 ──────────────────────────────
// 머리 = emissive 0xffd9a0, 바닥 = 14×14 판에 방사형 그라데이션(rgba(255,210,150,0.9→0)), AdditiveBlending, opacity = lamps*0.55

// ── 나무: 잎 덩어리 = 흔든 정이십면체 여러 개 합치고 높이로 어둡게 ──
const jit = (geo, amt) => { /* 같은 꼭짓점은 같은 배율 1±amt/2 로 흔들기 → computeVertexNormals */ };
const makeCrown = (n, spread, h0, hspan, sx, sy) => {
  const parts = []; for (let i = 0; i < n; i++) { const g = jit(new T.IcosahedronGeometry((0.5 + R() * 0.6) * (hi ? 1 : 1.6), hi ? 1 : 0), 0.45);
    const a = R() * 6.28, rr = i ? 0.4 + R() * spread : 0; g.translate(Math.cos(a) * rr * sx, h0 + R() * hspan, Math.sin(a) * rr * sx); parts.push(g); }
  const m = mergeGeos(parts); m.scale(1, sy, 1); return shadeByHeight(m, h0 * sy - 0.5, (h0 + hspan + 1) * sy, 0.38); // 아래쪽 38% 어둡게(vertex color)
};
// 잎 재질: MeshStandardMaterial({vertexColors:true, roughness:0.85, flatShading:true}) + InstancedMesh, setColorAt 로 HSL 흩뿌림
// 팔레트 [[0.27,0.45,0.15],[0.31,0.40,0.12],[0.23,0.42,0.18]] ± 작은 흔들림
