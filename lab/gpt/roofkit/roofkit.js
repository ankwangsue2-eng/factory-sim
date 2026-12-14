/* ROOFKIT — 지붕 위(4층 중정 마당 +17.0) 3D 부품 모음. three.js r147 (전역 THREE).
 *
 * 배치는 하지 않음. 놓는 자리·개수는 명세_4가 정함. 여기는 "부품 하나 = 함수 하나"만.
 *
 * 공통 약속
 *  - 단위 m. 부품마다 THREE.Group 하나를 돌려줌. 원점 = 바닥 가운데, y = 위.
 *  - 앞(보는 쪽) = +z. 놓을 때 group.position / rotation.y 만 바꾸면 됨.
 *  - 높이는 마당 바닥(+17.0) 기준 상대값. 예: 스크린 받침 0~1.0 = 실제 +17~+18.
 *  - group.userData = { kind, size:{w,h,d}, lights:[밤에 켤 메시] }.
 *  - 재질·텍스처는 같은 것 끼리 나눠 씀(가볍게). 반복은 ROOFKIT.instance()로 InstancedMesh.
 *  - 밤 빛: ROOFKIT.setNight(group, 0~1) → 발광 세기만 바꿈(실제 광원은 넣지 않음, 성능).
 *
 * 부품
 *  grassHill  잔디 언덕 객석(계단식)   tree  나무 3종(zelkova·pine·birch)   bench  벤치(wood·stone)
 *  screen     야외 스크린(넓은 V, +18~+30.5)   cafeTable · cafeChair · cafeCounter
 *  glassCorridor  유리 회랑 한 칸(4 m)   stage  무대   planter  화분·화단   floorLight  바닥 빛(bollard·step·uplight)
 */
(function (root) {
  'use strict';
  const T = root.THREE;
  if (!T) throw new Error('ROOFKIT: THREE 먼저 불러야 함');

  // ---------- 색 (명세_2 4층 마당) ----------
  const C = {
    grass: 0x6F8F4E, grassDark: 0x5A7740, soil: 0x5E4A36,
    trunk: 0x5B4A3C, leaf: 0x4F7A3A, leaf2: 0x5F8A44, pine: 0x34553A, birchBark: 0xE8E2D6, birchLeaf: 0x7E9A4C,
    limestone: 0xD9D0C2, deck: 0x8A6A4C, stageDeck: 0x7B5238,
    bronze: 0x6E5A45, glassRoof: 0xF4F1EA, stoneBase: 0xBFB3A0,
    walnut: 0x5A3E2B, stoneTop: 0xEDEAE3, warm: 0xFFC98A, screen: 0x101522, black: 0x0B0B0D,
    planterStone: 0xC9BFAE, concrete: 0xB7B1A6, flower: [0xE8C15A, 0xD9785F, 0xF2EEE4, 0xB88AC8]
  };

  // ---------- 작은 도우미 ----------
  let seed = 1;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function srand(s) { seed = (Math.floor(s) % 2147483646) + 1; }

  const matCache = {};
  function mat(key, make) { return matCache[key] || (matCache[key] = make()); }
  // 색은 명세의 #hex(sRGB) 그대로 보이게 선형으로 바꿔 넣음 — 본판 dept_build.js LC()와 같은 방식
  function lin(h) { const c = new T.Color(h); return c.convertSRGBToLinear ? c.convertSRGBToLinear() : c; }
  function std(color, o) {
    o = o || {};
    const k = 's' + color + JSON.stringify(o, (key, v) => (v && v.isTexture) ? v.uuid : v);
    return mat(k, () => new T.MeshStandardMaterial(Object.assign({ roughness: 0.85, metalness: 0 }, o, { color: o.map ? new T.Color(0xffffff) : lin(color) }))); // 텍스처가 색을 가짐(곱해서 어두워지지 않게)
  }
  function glow(color) { // 밤에 세기 바뀌는 발광 재질(공유하지 않음: 부품마다 setNight)
    return new T.MeshStandardMaterial({ color: lin(0x2a2622), emissive: lin(color), emissiveIntensity: 0.0, roughness: 0.6 });
  }

  const texCache = {};
  function canvasTex(key, w, h, draw, repeat) {
    if (!texCache[key]) {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      draw(c.getContext('2d'), w, h);
      const t = new T.CanvasTexture(c);
      t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4;
      t.encoding = T.sRGBEncoding;
      texCache[key] = t;
    }
    const t = texCache[key];
    if (!repeat) return t;
    const t2 = t.clone(); t2.needsUpdate = true; t2.repeat.set(repeat[0], repeat[1]); return t2;
  }
  function hex(c) { return '#' + c.toString(16).padStart(6, '0'); }

  const TEX = {
    grass: () => canvasTex('grass', 128, 128, (g, w, h) => {
      g.fillStyle = hex(C.grass); g.fillRect(0, 0, w, h); srand(7);
      for (let i = 0; i < 900; i++) { const v = rnd(); g.fillStyle = v < .5 ? 'rgba(70,96,50,.55)' : 'rgba(140,170,100,.35)'; g.fillRect(rnd() * w, rnd() * h, 1, 2 + rnd() * 2); }
    }),
    plank: (base) => canvasTex('plank' + base, 256, 256, (g, w, h) => {
      g.fillStyle = hex(base); g.fillRect(0, 0, w, h); srand(3);
      const n = 8, ph = h / n;
      for (let i = 0; i < n; i++) {
        const s = (rnd() - .5) * 26; g.fillStyle = `rgba(${s > 0 ? 255 : 0},${s > 0 ? 230 : 0},${s > 0 ? 200 : 0},${Math.abs(s) / 255})`; g.fillRect(0, i * ph, w, ph);
        g.fillStyle = 'rgba(30,18,10,.55)'; g.fillRect(0, i * ph, w, 1.5);
        const cut = rnd() * w; g.fillRect(cut, i * ph, 1.5, ph);
        g.strokeStyle = 'rgba(40,25,15,.12)'; for (let k = 0; k < 4; k++) { g.beginPath(); const y = i * ph + rnd() * ph; g.moveTo(0, y); g.bezierCurveTo(w * .3, y + 2, w * .6, y - 2, w, y + 1); g.stroke(); }
      }
    }),
    stone: (base) => canvasTex('stone' + base, 256, 256, (g, w, h) => {
      g.fillStyle = hex(base); g.fillRect(0, 0, w, h); srand(11);
      for (let i = 0; i < 1600; i++) { g.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.08)' : 'rgba(60,50,40,.07)'; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); }
      g.fillStyle = 'rgba(90,80,70,.35)'; g.fillRect(0, 0, w, 1.5); g.fillRect(0, 0, 1.5, h); g.fillRect(0, h / 2, w, 1); g.fillRect(w / 2, 0, 1, h / 2); g.fillRect(w / 4, h / 2, 1, h / 2);
    }),
    dots: () => canvasTex('dots', 128, 128, (g, w, h) => { // 점무늬 유리(세라믹 프릿)
      g.fillStyle = hex(C.glassRoof); g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,110,95,.55)';
      for (let y = 8; y < h; y += 16) for (let x = (y / 16) % 2 >= 1 ? 8 : 0; x <= w; x += 16) { g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); }
    }),
    glowDisc: () => canvasTex('glowDisc', 128, 128, (g, w, h) => { // 바닥 빛 고임(가운데 밝고 가장자리 0)
      const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r; g.fillRect(0, 0, w, h);
    }),
    soil: () => canvasTex('soil', 64, 64, (g, w, h) => {
      g.fillStyle = hex(C.soil); g.fillRect(0, 0, w, h); srand(5);
      for (let i = 0; i < 300; i++) { g.fillStyle = rnd() < .5 ? 'rgba(30,20,10,.4)' : 'rgba(140,110,80,.3)'; g.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); }
    })
  };

  function M(geo, material, x, y, z, parent, shadow) {
    const m = new T.Mesh(geo, material); m.position.set(x || 0, y || 0, z || 0);
    if (shadow !== false) { m.castShadow = true; m.receiveShadow = true; }
    if (parent) parent.add(m); return m;
  }
  function box(w, h, d) { return new T.BoxGeometry(w, h, d); }
  function boxUV(w, h, d, scale) { // 텍스처가 크기에 맞게 반복되도록 UV 늘림
    const g = new T.BoxGeometry(w, h, d); const uv = g.attributes.uv; const n = g.attributes.normal; const s = scale || 1;
    for (let i = 0; i < uv.count; i++) {
      const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
      const sx = ax > .5 ? d : w, sy = ay > .5 ? d : h;
      uv.setXY(i, uv.getX(i) * sx / s, uv.getY(i) * sy / s);
    }
    return g;
  }
  function group(kind, w, h, d) { const g = new T.Group(); g.name = 'roofkit:' + kind; g.userData = { kind: kind, size: { w: w, h: h, d: d }, lights: [] }; return g; }

  // =====================================================================
  // 1) 잔디 언덕 객석: 단 n개가 뒤(-z)로 갈수록 rise씩 오름. 앞(+z, 스크린 쪽)을 봄.
  //    단 옆면 = 석회석 띠(앉는 턱), 맨 뒤·양옆 = 흙 경사 대신 낮은 돌 테.
  // =====================================================================
  function grassHill(o) {
    o = Object.assign({ w: 21, d: 20, steps: 4, rise: 0.3, edge: 0.12, curve: 0 }, o);
    const g = group('grassHill', o.w, o.steps * o.rise, o.d);
    const sd = o.d / o.steps;
    const grassM = std(C.grass, { map: TEX.grass(), roughness: 1 });
    const lipM = std(C.limestone, { map: TEX.stone(C.limestone), roughness: .8 });
    for (let i = 0; i < o.steps; i++) {
      const h = (i + 1) * o.rise, z0 = o.d / 2 - i * sd; // 앞 끝
      const geo = boxUV(o.w, h, sd, 2);
      // 앞 단일수록 낮음 → 각 단은 바닥부터 h 높이의 상자
      const m = M(geo, grassM, 0, h / 2, z0 - sd / 2, g);
      m.name = 'step' + i;
      // 단 앞 턱(석회석, 앉는 자리) — 잔디보다 살짝 높게
      M(boxUV(o.w, h + 0.04, o.edge * 3, 1), lipM, 0, (h + 0.04) / 2, z0 - o.edge * 1.5 + 0.001, g);
    }
    // 양옆 돌 테(단을 따라 계단형)
    for (const sx of [-1, 1]) {
      for (let i = 0; i < o.steps; i++) {
        const h = (i + 1) * o.rise + 0.06, z0 = o.d / 2 - i * sd;
        M(boxUV(0.25, h, sd, 1), lipM, sx * (o.w / 2 + 0.125), h / 2, z0 - sd / 2, g);
      }
    }
    // 앉은 사람용 표시 없이, 잔디 결(앞에서 보이는 단 옆면만 짙게)
    g.userData.seatRows = Array.from({ length: o.steps }, (_, i) => ({ y: (i + 1) * o.rise, z: o.d / 2 - i * sd - o.edge * 1.5 }));
    return g;
  }

  // =====================================================================
  // 2) 나무 3종. h = 전체 높이. 줄기·가지 원기둥 + 잎 덩어리(각진 구) 몇 개.
  //    zelkova 느티나무형(우산 모양, 6~7 m), pine 소나무형(층층 판), birch 자작나무형(좁고 흰 줄기)
  // =====================================================================
  function leafBlob(r, detail) { return new T.IcosahedronGeometry(r, detail == null ? 1 : detail); }
  function limb(parent, matl, x0, y0, z0, x1, y1, z1, r0, r1) {
    const a = new T.Vector3(x0, y0, z0), b = new T.Vector3(x1, y1, z1), len = a.distanceTo(b);
    const m = M(new T.CylinderGeometry(r1, r0, len, 7), matl, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, parent);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    return m;
  }
  function tree(o) {
    o = Object.assign({ kind: 'zelkova', h: 6.5, seed: 1 }, o);
    srand(o.seed * 97 + 13);
    const g = group('tree', 0, o.h, 0);
    if (o.kind === 'pine') {
      const bark = std(C.trunk, { roughness: .95 }), nd = std(C.pine, { roughness: 1, flatShading: true });
      const th = o.h * 0.55;
      limb(g, bark, 0, 0, 0, 0.25, th, 0.1, o.h * 0.035, o.h * 0.018);
      const tiers = 4;
      for (let i = 0; i < tiers; i++) {
        const t = i / (tiers - 1), y = o.h * (0.42 + t * 0.5), r = o.h * (0.30 - t * 0.17);
        const ang = rnd() * 6.28, dx = Math.cos(ang) * r * 0.35, dz = Math.sin(ang) * r * 0.35;
        limb(g, bark, 0.15, y - 0.4, 0.05, dx, y - 0.1, dz, o.h * 0.012, o.h * 0.006);
        const pad = M(leafBlob(1, 1), nd, dx, y, dz, g); pad.scale.set(r, r * 0.32, r * 0.9); pad.rotation.y = ang;
      }
      g.userData.size = { w: o.h * 0.6, h: o.h, d: o.h * 0.55 };
    } else if (o.kind === 'birch') {
      const bark = std(C.birchBark, { roughness: .7 }), lf = std(C.birchLeaf, { roughness: 1, flatShading: true });
      // 줄기 2~3개(무리), 검은 마디 띠
      const n = 2 + (rnd() < .5 ? 1 : 0), dark = std(0x3a342c);
      for (let k = 0; k < n; k++) {
        const a = k / n * 6.28 + rnd(), bx = Math.cos(a) * 0.18, bz = Math.sin(a) * 0.18, tx = bx * 2.2, tz = bz * 2.2;
        const stem = limb(g, bark, bx, 0, bz, tx, o.h * 0.8, tz, o.h * 0.018, o.h * 0.009);
        for (let m = 0; m < 5; m++) { // 검은 마디 띠(줄기 따라 가늘어짐)
          const t = 0.12 + m * 0.15, r = o.h * (0.018 - 0.009 * t) * 1.06;
          const ring = M(new T.CylinderGeometry(r, r, 0.05 + rnd() * 0.05, 7), dark, bx + (tx - bx) * t, o.h * 0.8 * t, bz + (tz - bz) * t, g, false);
          ring.quaternion.copy(stem.quaternion);
        }
      }
      for (let i = 0; i < 6; i++) {
        const y = o.h * (0.5 + rnd() * 0.42), r = o.h * (0.1 + rnd() * 0.06), a = rnd() * 6.28, d = o.h * 0.08;
        const b = M(leafBlob(1, 1), lf, Math.cos(a) * d, y, Math.sin(a) * d, g); b.scale.set(r, r * 1.5, r);
      }
      g.userData.size = { w: o.h * 0.35, h: o.h, d: o.h * 0.35 };
    } else { // zelkova
      const bark = std(C.trunk, { roughness: .95 }), lf = std(C.leaf, { roughness: 1, flatShading: true }), lf2 = std(C.leaf2, { roughness: 1, flatShading: true });
      const fork = o.h * 0.32;
      limb(g, bark, 0, 0, 0, 0, fork, 0, o.h * 0.038, o.h * 0.028);
      // 뿌리 쪽 살짝 벌어짐
      M(new T.CylinderGeometry(o.h * 0.035, o.h * 0.055, 0.35, 8), bark, 0, 0.175, 0, g);
      const arms = 5, crownY = o.h * 0.68, spread = o.h * 0.36;
      for (let k = 0; k < arms; k++) {
        const a = k / arms * 6.28 + rnd() * 0.5, d = spread * (0.55 + rnd() * 0.25);
        const ex = Math.cos(a) * d, ez = Math.sin(a) * d, ey = crownY + (rnd() - .5) * o.h * 0.08;
        limb(g, bark, 0, fork - 0.1, 0, ex * 0.6, ey - o.h * 0.05, ez * 0.6, o.h * 0.02, o.h * 0.011);
        const r = o.h * (0.17 + rnd() * 0.05);
        const b = M(leafBlob(1, 1), k % 2 ? lf : lf2, ex, ey, ez, g); b.scale.set(r * 1.25, r * 0.85, r * 1.25); b.rotation.y = rnd() * 3;
      }
      const top = M(leafBlob(1, 1), lf2, 0, o.h * 0.83, 0, g); const rt = o.h * 0.24; top.scale.set(rt * 1.3, rt * 0.75, rt * 1.3);
      g.userData.size = { w: o.h * 1.05, h: o.h, d: o.h * 1.05 };
    }
    return g;
  }

  // =====================================================================
  // 3) 벤치. wood = 돌 다리 2 + 나무 살 5(등받이 선택), stone = 통돌 + 나무 앉음판.
  // =====================================================================
  function bench(o) {
    o = Object.assign({ kind: 'wood', len: 1.8, back: true }, o);
    const g = group('bench', o.len, o.back && o.kind === 'wood' ? 0.85 : 0.45, 0.6);
    const stone = std(C.planterStone, { map: TEX.stone(C.planterStone), roughness: .8 });
    const wood = std(C.deck, { map: TEX.plank(C.deck), roughness: .7 });
    const bronze = std(C.bronze, { metalness: .6, roughness: .45 });
    if (o.kind === 'stone') {
      M(boxUV(o.len, 0.4, 0.55, 0.6), stone, 0, 0.2, 0, g);
      M(boxUV(o.len - 0.1, 0.04, 0.45, 0.6), wood, 0, 0.42, 0, g);
      // 밑 그림자 홈(떠 보이게)
      M(box(o.len - 0.12, 0.05, 0.5), std(0x6b6358), 0, 0.025, 0, g);
    } else {
      for (const sx of [-1, 1]) {
        M(boxUV(0.1, 0.42, 0.5, 0.5), stone, sx * (o.len / 2 - 0.25), 0.21, 0, g);
      }
      for (let i = 0; i < 5; i++) M(box(o.len, 0.035, 0.085), wood, 0, 0.44, -0.2 + i * 0.1, g);
      if (o.back) {
        for (const sx of [-1, 1]) { const p = M(box(0.04, 0.5, 0.04), bronze, sx * (o.len / 2 - 0.25), 0.62, -0.24, g); p.rotation.x = -0.12; }
        for (let i = 0; i < 3; i++) { const s = M(box(o.len - 0.1, 0.07, 0.025), wood, 0, 0.58 + i * 0.1, -0.25 - i * 0.012, g); s.rotation.x = -0.12; }
      }
    }
    return g;
  }

  // =====================================================================
  // 4) 야외 스크린. 평판 n장을 넓은 V로 꺾음(가운데가 뒤, 양끝이 앞 +z로 나옴).
  //    받침 돌 0~base(1.0) = +17~+18, 화면 base~top(13.5) = +18~+30.5.
  //    opts.texture 로 정지 그림(hall*_end.jpg) 넣음. 없으면 #101522.
  // =====================================================================
  function screen(o) {
    o = Object.assign({ width: 28, panels: 5, bendDeg: 9, base: 1.0, top: 13.5, frame: 0.35, texture: null }, o);
    const g = group('screen', o.width, o.top + o.frame, 3);
    const stone = std(C.stoneBase, { map: TEX.stone(C.stoneBase), roughness: .85 });
    const frameM = std(0x2b2b2e, { roughness: .5, metalness: .4 });
    const pw = o.width / o.panels, ph = o.top - o.base, bend = o.bendDeg * Math.PI / 180;
    const faceM = new T.MeshStandardMaterial({ color: 0x111111, emissive: 0xffffff, emissiveIntensity: 0.0, roughness: 0.4 });
    if (o.texture) { faceM.map = o.texture; faceM.emissiveMap = o.texture; faceM.color.set(0xffffff); faceM.emissiveIntensity = 0.15; }
    else faceM.color.copy(lin(C.screen));
    g.userData.face = faceM; g.userData.lights.push({ material: faceM, day: o.texture ? 0.15 : 0, night: 0.5 });
    // 패널 위치: 가운데 패널이 원점, 양쪽으로 갈수록 bend씩 더 꺾임
    const mid = (o.panels - 1) / 2; const pos = []; let x = -pw / 2, z = 0, a = 0;
    pos[mid] = { x: 0, z: 0, a: 0 };
    for (const dir of [1, -1]) {
      x = dir * pw / 2; z = 0; a = 0;
      for (let i = 1; i <= mid; i++) {
        a += dir * bend; // 오른쪽(+x)은 시계 반대로 돌며 +z로 나옴
        const cx = x + dir * Math.cos(a) * pw / 2, cz = z + Math.sin(Math.abs(a)) * pw / 2;
        pos[mid + dir * i] = { x: cx, z: cz, a: -a };
        x += dir * Math.cos(a) * pw; z += Math.sin(Math.abs(a)) * pw;
      }
    }
    const face = new T.PlaneGeometry(pw, ph);
    for (let i = 0; i < o.panels; i++) {
      const p = pos[i]; const pan = new T.Group(); pan.position.set(p.x, 0, p.z); pan.rotation.y = p.a; g.add(pan);
      // 화면(UV를 전체 폭 기준으로 나눠 그림 하나가 5장에 이어지게)
      const fg = face.clone(); const uv = fg.attributes.uv;
      for (let k = 0; k < uv.count; k++) uv.setX(k, (i + uv.getX(k)) / o.panels);
      M(fg, faceM, 0, o.base + ph / 2, 0.02, pan, false);
      // 뒤판 + 위 테
      M(box(pw, ph + o.frame, 0.4), frameM, 0, o.base + (ph + o.frame) / 2, -0.2, pan);
      M(box(pw + 0.02, o.frame, 0.5), frameM, 0, o.top + o.frame / 2, -0.15, pan);
      // 받침 돌
      M(boxUV(pw + 0.02, o.base, 1.2, 1), stone, 0, o.base / 2, -0.4, pan);
      // 패널 사이 세로 테(오른쪽 끝)
      M(box(0.12, ph, 0.12), frameM, pw / 2, o.base + ph / 2, 0.02, pan);
      if (i === 0) M(box(0.12, ph, 0.12), frameM, -pw / 2, o.base + ph / 2, 0.02, pan);
      // 뒤 철골 버팀(2개)
      for (const sx of [-0.3, 0.3]) { const s = M(box(0.15, ph * 0.9, 0.15), frameM, sx * pw, o.base + ph * 0.45, -1.4, pan); s.rotation.x = 0.12; }
    }
    // 받침 앞 발밑 빛 띠
    const lm = glow(C.warm); g.userData.lights.push({ material: lm, day: 0, night: 1.2 });
    for (let i = 0; i < o.panels; i++) { const p = pos[i]; const s = M(box(pw, 0.04, 0.04), lm, p.x, o.base - 0.06, p.z + 0.21, g, false); s.rotation.y = p.a; }
    g.userData.panels = pos;
    return g;
  }

  // =====================================================================
  // 5) 카페: 탁자 · 의자 · 카운터 (청동 틀 #6E5A45, 호두 상판)
  // =====================================================================
  function cafeTable(o) {
    o = Object.assign({ round: true, size: 0.7, h: 0.74 }, o);
    const g = group('cafeTable', o.size, o.h, o.size);
    const bronze = std(C.bronze, { metalness: .65, roughness: .4 }), top = std(C.walnut, { map: TEX.plank(C.walnut), roughness: .55 });
    if (o.round) M(new T.CylinderGeometry(o.size / 2, o.size / 2, 0.03, 28), top, 0, o.h - 0.015, 0, g);
    else M(boxUV(o.size, 0.03, o.size, 0.6), top, 0, o.h - 0.015, 0, g);
    M(new T.CylinderGeometry(0.03, 0.03, o.h - 0.05, 10), bronze, 0, (o.h - 0.05) / 2 + 0.02, 0, g);
    M(new T.CylinderGeometry(0.2, 0.22, 0.02, 20), bronze, 0, 0.01, 0, g);
    M(new T.CylinderGeometry(0.08, 0.08, 0.02, 12), bronze, 0, o.h - 0.04, 0, g);
    return g;
  }
  function cafeChair(o) {
    o = Object.assign({ arms: false }, o);
    const g = group('cafeChair', 0.46, 0.82, 0.5);
    const bronze = std(C.bronze, { metalness: .65, roughness: .4 }), wood = std(C.walnut, { map: TEX.plank(C.walnut), roughness: .55 });
    const sh = 0.45;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const leg = M(new T.CylinderGeometry(0.012, 0.012, sh, 6), bronze, sx * 0.2, sh / 2, sz * 0.2, g); leg.rotation.z = -sx * 0.04; leg.rotation.x = sz * 0.04;
    }
    M(box(0.44, 0.03, 0.44), wood, 0, sh + 0.015, 0, g);
    M(box(0.4, 0.012, 0.012), bronze, 0, 0.15, 0.2, g); M(box(0.4, 0.012, 0.012), bronze, 0, 0.15, -0.2, g);
    for (const sx of [-1, 1]) M(new T.CylinderGeometry(0.011, 0.011, 0.38, 6), bronze, sx * 0.2, sh + 0.19, -0.21, g);
    const back = M(box(0.42, 0.12, 0.02), wood, 0, sh + 0.3, -0.215, g); back.rotation.x = -0.1;
    if (o.arms) for (const sx of [-1, 1]) M(box(0.03, 0.02, 0.36), bronze, sx * 0.22, sh + 0.2, -0.02, g);
    return g;
  }
  function cafeCounter(o) {
    o = Object.assign({ len: 3.6, d: 0.7, h: 1.05 }, o);
    const g = group('cafeCounter', o.len, o.h + 0.5, o.d);
    const bronze = std(C.bronze, { metalness: .65, roughness: .4 }), wood = std(C.walnut, { map: TEX.plank(C.walnut), roughness: .55 });
    const stoneTop = std(C.stoneTop, { map: TEX.stone(C.stoneTop), roughness: .35 });
    // 앞판: 세로 호두 슬랫
    M(box(o.len, o.h - 0.1, o.d - 0.06), std(0x3b2a1e), 0, (o.h - 0.1) / 2 + 0.1, 0, g);
    const n = Math.round(o.len / 0.08);
    const slats = new T.InstancedMesh(box(0.05, o.h - 0.12, 0.03), wood, n), sm = new T.Matrix4();
    for (let i = 0; i < n; i++) { sm.makeTranslation(-o.len / 2 + 0.04 + i * (o.len - 0.08) / (n - 1), (o.h - 0.12) / 2 + 0.1, o.d / 2 - 0.02); slats.setMatrixAt(i, sm); }
    slats.receiveShadow = true; g.add(slats);
    M(box(o.len, 0.1, o.d - 0.1), bronze, 0, 0.05, 0, g); // 발밑 청동 띠
    M(boxUV(o.len + 0.06, 0.04, o.d + 0.06, 0.8), stoneTop, 0, o.h + 0.02, 0, g);
    // 위 물건: 커피 머신, 진열장, 컵
    const steel = std(0xb9b6b0, { metalness: .8, roughness: .3 });
    const mac = M(box(0.7, 0.42, 0.5), steel, -o.len * 0.25, o.h + 0.25, -0.05, g);
    M(box(0.66, 0.06, 0.08), std(C.black), -o.len * 0.25, o.h + 0.3, 0.21, g);
    const caseG = M(box(0.9, 0.38, 0.5), std(0xdfe8e6, { transparent: true, opacity: 0.35, roughness: .05 }), o.len * 0.25, o.h + 0.23, 0, g, false);
    caseG.renderOrder = 2;
    for (let i = 0; i < 6; i++) M(new T.CylinderGeometry(0.06, 0.06, 0.06, 12), std([0xC98E5A, 0xE6D3B3, 0x6B4A33][i % 3]), o.len * 0.25 - 0.3 + (i % 3) * 0.3, o.h + 0.08 + Math.floor(i / 3) * 0.16, 0, g);
    for (let i = 0; i < 4; i++) M(new T.CylinderGeometry(0.04, 0.035, 0.1, 10), std(0xF2EEE4), -o.len * 0.05 + i * 0.1, o.h + 0.09, 0.15, g);
    // 위 펜던트 등 3(카운터 위 1.2 m)
    const lm = glow(C.warm); g.userData.lights.push({ material: lm, day: 0.2, night: 1.5 });
    for (let i = 0; i < 3; i++) {
      const x = -o.len / 3 + i * o.len / 3;
      M(new T.CylinderGeometry(0.004, 0.004, 0.5, 4), std(C.black), x, o.h + 1.45, 0, g, false);
      M(new T.ConeGeometry(0.14, 0.16, 16, 1, true), bronze, x, o.h + 1.15, 0, g, false);
      M(new T.SphereGeometry(0.05, 10, 8), lm, x, o.h + 1.08, 0, g, false);
    }
    return g;
  }

  // =====================================================================
  // 6) 유리 회랑 한 칸(길이 len, 폭 w, 높이 h=3.6 → +17.0~+20.6).
  //    청동 기둥은 칸 시작(-z 끝)에 양쪽 2개. 이어 붙일 때 마지막에 endCap:true로 끝 기둥 추가.
  //    지붕 = 점무늬 유리(불투명 밝은 판, #F4F1EA) + 보, 지붕 밑 선형등.
  // =====================================================================
  function glassCorridor(o) {
    o = Object.assign({ len: 4, w: 9, h: 3.6, endCap: false, bench: false, planters: false }, o);
    const g = group('glassCorridor', o.w, o.h, o.len);
    const bronze = std(C.bronze, { metalness: .6, roughness: .45 });
    const roofM = std(C.glassRoof, { map: TEX.dots(), roughness: .3, side: T.DoubleSide });
    const deck = std(C.deck, { map: TEX.plank(C.deck), roughness: .75 });
    const colR = 0.09;
    const cols = o.endCap ? [-o.len / 2, o.len / 2] : [-o.len / 2];
    for (const z of cols) for (const sx of [-1, 1]) {
      M(new T.CylinderGeometry(colR, colR, o.h, 12), bronze, sx * (o.w / 2 - 0.2), o.h / 2, z, g);
      M(new T.CylinderGeometry(colR * 1.8, colR * 1.8, 0.06, 12), bronze, sx * (o.w / 2 - 0.2), 0.03, z, g);
    }
    for (const z of cols) M(box(o.w, 0.22, 0.12), bronze, 0, o.h - 0.11, z, g); // 가로 보
    for (const sx of [-1, 1]) M(box(0.12, 0.18, o.len), bronze, sx * (o.w / 2 - 0.2), o.h - 0.09, 0, g); // 세로 보
    // 지붕: 가운데로 살짝 높은 두 장(물 흐름)
    const tilt = 0.05;
    for (const sx of [-1, 1]) {
      const r = M(new T.PlaneGeometry(o.w / 2 + 0.15, o.len), roofM, sx * o.w / 4, o.h + 0.06 + 0.1, 0, g);
      r.rotation.x = -Math.PI / 2; r.rotation.y = sx * tilt;
      const uv = r.geometry.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * (o.w / 2) / 0.8, uv.getY(k) * o.len / 0.8);
    }
    // 유리 틀 살(지붕 밑 가는 청동선)
    for (let i = 0; i <= 4; i++) { // 유리 틀 살(지붕 위로 보이게), 칸 경계는 굵게
      const z = -o.len / 2 + i * o.len / 4, th = (i === 0 || i === 4) ? 0.08 : 0.04;
      for (const sx of [-1, 1]) { const b = M(box(o.w / 2 + 0.1, th, th), bronze, sx * o.w / 4, o.h + 0.2 - (o.w / 4) * Math.sin(tilt) + th / 2, z, g, false); b.rotation.z = -sx * tilt; }
    }
    M(box(0.06, 0.08, o.len), bronze, 0, o.h + 0.22, 0, g, false); // 용마루
    // 바닥 데크 길
    M(boxUV(o.w - 0.6, 0.05, o.len, 2), deck, 0, 0.025, 0, g);
    // 지붕 밑 선형등(가운데 줄)
    const lm = glow(C.warm); g.userData.lights.push({ material: lm, day: 0.0, night: 1.6 });
    M(box(0.06, 0.03, o.len * 0.9), lm, 0, o.h + 0.1, 0, g, false);
    if (o.bench) { const b = bench({ kind: 'wood', len: 1.8 }); b.position.set(-o.w / 2 + 0.7, 0, 0); b.rotation.y = Math.PI / 2; g.add(b); }
    if (o.planters) { const p = planter({ w: 0.6, d: 0.6, h: 0.5, kind: 'grass' }); p.position.set(o.w / 2 - 0.7, 0, 0); g.add(p); }
    return g;
  }

  // =====================================================================
  // 7) 무대: 데크(#7B5238) 높이 0.6, 앞(+z) 계단 3단, 옆·앞면 짙은 판, 무대 끝 발밑 빛.
  // =====================================================================
  function stage(o) {
    o = Object.assign({ w: 20, d: 4.5, h: 0.6, steps: 3, stepW: 6, back: true }, o);
    const g = group('stage', o.w, o.h, o.d + o.steps * 0.35);
    const deckM = std(C.stageDeck, { map: TEX.plank(C.stageDeck), roughness: .7 });
    const skirt = std(0x3a2a20, { roughness: .9 });
    const stone = std(C.limestone, { map: TEX.stone(C.limestone) });
    M(box(o.w, o.h - 0.05, o.d), skirt, 0, (o.h - 0.05) / 2, 0, g);
    const top = M(boxUV(o.w, 0.05, o.d, 1.5), deckM, 0, o.h - 0.025, 0, g);
    // 앞 가장자리 돌 코
    M(box(o.w, 0.06, 0.12), stone, 0, o.h - 0.03, o.d / 2 - 0.06, g);
    // 앞 계단(가운데)
    const sh = o.h / o.steps;
    for (let i = 0; i < o.steps; i++) {
      const hh = sh * (o.steps - i), z = o.d / 2 + 0.35 * (i + 0.5);
      M(boxUV(o.stepW, hh, 0.35, 1), stone, 0, hh / 2, z, g);
    }
    // 무대 뒤 낮은 벽 + 덩굴 느낌 판
    if (o.back) {
      M(boxUV(o.w, 1.2, 0.25, 1), stone, 0, o.h + 0.6, -o.d / 2 + 0.125, g);
    }
    const lm = glow(C.warm); g.userData.lights.push({ material: lm, day: 0, night: 1.4 });
    M(box(o.w - 0.2, 0.03, 0.03), lm, 0, o.h - 0.09, o.d / 2 + 0.005, g, false);
    for (let i = 0; i < o.steps; i++) M(box(o.stepW - 0.1, 0.02, 0.02), lm, 0, sh * (o.steps - i) - 0.04, o.d / 2 + 0.35 * (i + 1) + 0.002, g, false);
    return g;
  }

  // =====================================================================
  // 8) 화분·화단. kind: tree(흙 1.2 깊이, 위 테두리 앉는 턱) · grass(그라스 다발) · flower(관목+꽃)
  //    h = 바닥 위 높이(명세: 나무 화분 0.6, 화단 0.45).
  // =====================================================================
  function planter(o) {
    o = Object.assign({ w: 1.6, d: 1.6, h: 0.6, kind: 'flower', seed: 2, round: false }, o);
    srand(o.seed * 31 + 7);
    const g = group('planter', o.w, o.h, o.d);
    const stone = std(C.planterStone, { map: TEX.stone(C.planterStone), roughness: .8 });
    const soilM = std(C.soil, { map: TEX.soil(), roughness: 1 });
    const t = 0.08;
    if (o.round) {
      M(new T.CylinderGeometry(o.w / 2, o.w / 2 * 0.95, o.h, 24, 1, true), stone, 0, o.h / 2, 0, g);
      M(new T.TorusGeometry(o.w / 2 - 0.02, 0.04, 6, 28), stone, 0, o.h, 0, g).rotation.x = Math.PI / 2;
      M(new T.CircleGeometry(o.w / 2 - 0.03, 24), soilM, 0, o.h - 0.06, 0, g).rotation.x = -Math.PI / 2;
    } else {
      for (const sx of [-1, 1]) M(boxUV(t, o.h, o.d, .6), stone, sx * (o.w / 2 - t / 2), o.h / 2, 0, g);
      for (const sz of [-1, 1]) M(boxUV(o.w - 2 * t, o.h, t, .6), stone, 0, o.h / 2, sz * (o.d / 2 - t / 2), g);
      // 위 넓은 턱(앉는 자리)
      for (const sx of [-1, 1]) M(boxUV(0.2, 0.05, o.d + 0.04, .6), stone, sx * (o.w / 2 - 0.08), o.h + 0.025, 0, g);
      for (const sz of [-1, 1]) M(boxUV(o.w + 0.04, 0.05, 0.2, .6), stone, 0, o.h + 0.025, sz * (o.d / 2 - 0.08), g);
      M(boxUV(o.w - 2 * t, 0.02, o.d - 2 * t, .5), soilM, 0, o.h - 0.06, 0, g);
    }
    const iw = o.w - 0.3, id = o.d - 0.3, top = o.h - 0.05;
    if (o.kind === 'grass') {
      const gm = std(0x8FA35E, { roughness: 1, flatShading: true }), gm2 = std(0xB5B377, { roughness: 1, flatShading: true });
      const n = Math.max(3, Math.round(iw * id * 6));
      for (let i = 0; i < n; i++) {
        const h = 0.35 + rnd() * 0.3, c = M(new T.ConeGeometry(0.12 + rnd() * 0.05, h, 5), rnd() < .5 ? gm : gm2, (rnd() - .5) * iw, top + h / 2, (rnd() - .5) * id, g);
        c.rotation.z = (rnd() - .5) * 0.3; c.rotation.y = rnd() * 3;
      }
    } else if (o.kind === 'flower') {
      const sm = std(0x4E6B3A, { roughness: 1, flatShading: true }), sm2 = std(0x6A8748, { roughness: 1, flatShading: true });
      const n = Math.max(2, Math.round(iw * id * 2.5));
      for (let i = 0; i < n; i++) { const r = 0.2 + rnd() * 0.15; const b = M(leafBlob(r, 0), rnd() < .5 ? sm : sm2, (rnd() - .5) * (iw - r), top + r * 0.7, (rnd() - .5) * (id - r), g); b.scale.y = 0.8; }
      const fl = Math.round(iw * id * 14);
      for (let i = 0; i < fl; i++) M(new T.IcosahedronGeometry(0.035, 0), std(C.flower[i % 4], { roughness: .9 }), (rnd() - .5) * iw, top + 0.25 + rnd() * 0.2, (rnd() - .5) * id, g, false);
    } else if (o.kind === 'tree') {
      const tr = tree({ kind: 'zelkova', h: o.treeH || 6.5, seed: o.seed });
      tr.position.y = top; g.add(tr);
      g.userData.size.h = o.h + (o.treeH || 6.5);
      // 나무 밑 올려 비춤(땅 묻힌 등 2)
      const lm = glow(C.warm); g.userData.lights.push({ material: lm, day: 0, night: 2 });
      for (const sx of [-1, 1]) M(new T.CylinderGeometry(0.06, 0.06, 0.02, 12), lm, sx * 0.35, top + 0.02, 0.3, g, false);
    }
    return g;
  }

  // =====================================================================
  // 9) 바닥 빛 (2700K). bollard: 높이 0.6 기둥 등, step: 바닥 묻힌 사각 등, uplight: 나무 밑 둥근 등 + 빛 원뿔(밤만 보임)
  // =====================================================================
  function floorLight(o) {
    o = Object.assign({ kind: 'bollard', h: 0.6 }, o);
    const g = group('floorLight', 0.2, o.kind === 'bollard' ? o.h : 0.05, 0.2);
    const bronze = std(C.bronze, { metalness: .6, roughness: .45 });
    const lm = glow(C.warm); g.userData.lights.push({ material: lm, day: 0.05, night: 2.2 });
    if (o.kind === 'bollard') {
      M(new T.CylinderGeometry(0.07, 0.08, o.h, 16), bronze, 0, o.h / 2, 0, g);
      M(new T.CylinderGeometry(0.072, 0.072, 0.08, 16), lm, 0, o.h - 0.12, 0, g, false);
      M(new T.CylinderGeometry(0.09, 0.09, 0.03, 16), bronze, 0, o.h + 0.015, 0, g);
      M(new T.CylinderGeometry(0.11, 0.11, 0.02, 16), bronze, 0, 0.01, 0, g);
    } else if (o.kind === 'step') {
      M(box(0.3, 0.02, 0.1), bronze, 0, 0.01, 0, g);
      M(box(0.24, 0.021, 0.05), lm, 0, 0.011, 0, g, false);
    } else { // uplight
      M(new T.CylinderGeometry(0.1, 0.1, 0.02, 20), bronze, 0, 0.01, 0, g);
      M(new T.CylinderGeometry(0.07, 0.07, 0.022, 20), lm, 0, 0.012, 0, g, false);
      const cone = new T.Mesh(new T.ConeGeometry(0.9, 3.2, 20, 1, true), new T.MeshBasicMaterial({ color: lin(C.warm), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
      cone.position.y = 1.62; cone.rotation.x = Math.PI; g.add(cone);
      g.userData.lights.push({ material: cone.material, opacityDay: 0, opacityNight: 0.05 });
    }
    // 바닥에 빛 고임(밤)
    const pr = o.kind === 'bollard' ? 1.4 : o.kind === 'uplight' ? 0.8 : 0.6;
    const pool = new T.Mesh(new T.PlaneGeometry(pr * 2, pr * 2), new T.MeshBasicMaterial({ color: lin(C.warm), map: TEX.glowDisc(), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
    pool.rotation.x = -Math.PI / 2; pool.position.y = 0.005; g.add(pool);
    g.userData.lights.push({ material: pool.material, opacityDay: 0, opacityNight: 0.35 });
    return g;
  }

  // ---------- 밤/낮 ----------
  function setNight(obj, k) {
    obj.traverse(n => {
      const L = n.userData && n.userData.lights; if (!L) return;
      for (const l of L) {
        if (l.opacityNight != null) l.material.opacity = l.opacityDay + (l.opacityNight - l.opacityDay) * k;
        else l.material.emissiveIntensity = l.day + (l.night - l.day) * k;
      }
    });
  }

  // ---------- 반복 = InstancedMesh ----------
  // proto: 부품 group, list: [{x,y,z,ry,s}] → 메시마다 InstancedMesh 하나(그림자 포함)
  function instance(proto, list) {
    const out = new T.Group(); out.name = proto.name + ':x' + list.length; out.userData = Object.assign({}, proto.userData, { instanced: list.length });
    proto.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(proto.matrixWorld).invert();
    const tmp = new T.Matrix4(), base = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3();
    proto.traverse(m => {
      if (!m.isMesh) return;
      const local = new T.Matrix4().multiplyMatrices(inv, m.matrixWorld);
      const im = new T.InstancedMesh(m.geometry, m.material, list.length);
      im.castShadow = m.castShadow; im.receiveShadow = m.receiveShadow; im.renderOrder = m.renderOrder;
      list.forEach((p, i) => {
        e.set(0, p.ry || 0, 0); q.setFromEuler(e); v.set(p.x || 0, p.y || 0, p.z || 0); const s = p.s || 1; sc.set(s, s, s);
        base.compose(v, q, sc); tmp.multiplyMatrices(base, local); im.setMatrixAt(i, tmp);
      });
      im.instanceMatrix.needsUpdate = true; out.add(im);
    });
    return out;
  }

  // 부품 개수 세기(삼각형·그리기 수) — 가벼운지 확인용
  function stats(obj) {
    let meshes = 0, tris = 0;
    obj.traverse(m => { if (!m.isMesh) return; meshes++; const gm = m.geometry; const n = gm.index ? gm.index.count / 3 : gm.attributes.position.count / 3; tris += n * (m.isInstancedMesh ? m.count : 1); });
    return { meshes: meshes, tris: Math.round(tris) };
  }

  root.ROOFKIT = {
    version: '1', colors: C,
    grassHill, tree, bench, screen, cafeTable, cafeChair, cafeCounter, glassCorridor, stage, planter, floorLight,
    setNight, instance, stats, textures: TEX, lin
  };
})(typeof window !== 'undefined' ? window : globalThis);
