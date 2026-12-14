// 백화점 공용 조명·바닥 빛 웅덩이 모듈(dept_light.js) — 2026-12-13 도안팀
// 기준: docs/dept/조명계획.md 2판 · docs/dept/조명/130_조명_B5.png · 광수 14:11 원칙(위에서 보이게 가짜 윗면 빛 금지, 몸통·레일 + 아래 빛 면 + 바닥 빛 웅덩이)
// 제약: 평면(칸·벽·문)·길찾기 격자 무수정(stamp 없음), 기존 주차 칸·유도등·발렛 경계 코드 무수정, 그리기 수 +0(기존 A.fine·A.glow·PO 묶음 공유),
//       허용_빛(#FFE6C7 따뜻 / #FFFFFF 차가움)만 사용(기준.json ⑳ 준수), 램프 조명은 바닥 +3.25 m(R18 0.1~2.3 m 완전 회피).
(function(G){'use strict';

const WARM_GLOW = '#FFE6C7';      // 손님 구역 빛 (기준.json 허용_빛 L1)
const COOL_GLOW = '#FFFFFF';      // 주차·뒤 공간 차가운 흰 빛 (기준.json 허용_빛)
const WARM_RGB  = [1.0, 0.78, 0.46];
const COOL_RGB  = [0.78, 0.88, 1.0];
const BODY_PARK = '#8E8A83';      // 주차 줄조명 몸통(기존과 동일)
const BODY_CAP  = '#3A3D42';      // 등기구 양 끝 마개·방열 홈(사실감 보강)
const BODY_CUST = '#B8A88E';      // 손님 길 매단 선형 등 웜 샴페인 브론즈(고급감)
const BODY_BACK = '#DCD9D2';      // 뒤 공간 평판 등 알루미늄 테

function bbox(pg){
  let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;
  for(const r of pg) for(const p of r){
    if(p[0]<x0)x0=p[0]; if(p[1]<z0)z0=p[1];
    if(p[0]>x1)x1=p[0]; if(p[1]>z1)z1=p[1];
  }
  return [x0,z0,x1,z1];
}

// 표지·로고·층숫자판 앞(카메라 시야)과 겹치는지 간이 체크(dept_park lightGaps와 같은 취지)
function hitsProtect(PR, x, z, y, pad){
  if(!PR || !PR.length) return false;
  const p0 = pad || 1.2;
  for(const pr of PR){
    if(Math.hypot(x - pr.x, z - pr.z) < (pr.hw || 1.0) + p0) return true;
  }
  return false;
}

// 아래를 보는 빛 사각형(cutDown에서 M.glow 제외 → 돌려 보면 실제 빛 면이 보임, 위에서는 뒷면이라 가짜 빛 없음)
function glowQuadDown(H, cx, cz, dx, dz, L, W, y, col){
  const nx=-dz, nz=dx, hl=L/2, hw=W/2;
  const P=(u,v)=>[cx+dx*u+nx*v, y, cz+dz*u+nz*v];
  H.face(H.A.glow, [P(-hl,-hw), P(hl,-hw), P(hl,hw), P(-hl,hw)], [0,-1,0], col);
}

// 경사진 아래 빛 사각형 (나선 램프 등)
function glowQuadTiltDown(H, p0, p1, p2, p3, col){
  H.face(H.A.glow, [p0, p1, p2, p3], [0,-1,0], col);
}

// 짧은 선형 매단 등 1개(천장 없는 층 보기에서 공중 핀·검은 마개 부유 방지 — 깔끔한 본체 + 양 끝 톤맞춤 마개 + 아래 빛 A.glow)
function linearFixture(H, cx, cz, dx, dz, L, W, y, hBody, bodyCol, glowCol, HC, hang){
  H.obox(cx, cz, dx, dz, L, W, y, hBody, bodyCol, {acc:H.A.fine, blk:false});
  if(L >= 0.7){
    const capCol = bodyCol === BODY_CUST ? '#968771' : (bodyCol === BODY_BACK ? '#B8B4AC' : '#6F6C67');
    for(const s of [-1, 1]){
      const ex = cx + dx * (L/2 - 0.025) * s, ez = cz + dz * (L/2 - 0.025) * s;
      H.obox(ex, ez, dx, dz, 0.05, W + 0.01, y - 0.002, hBody + 0.004, capCol, {acc:H.A.fine, blk:false});
    }
  }
  glowQuadDown(H, cx, cz, dx, dz, Math.max(0.1, L-0.08), Math.max(0.06, W-0.04), y - 0.004, glowCol);
}

// 평판 등 1개(0.62×0.62 m, 뒤 공간 — 상단 검은 상자/수직봉 제거, 밝은 얇은 알루미늄 판 1장 + 아래 빛)
function panelFixture(H, cx, cz, y, HC){
  H.obox(cx, cz, 1, 0, 0.62, 0.62, y, 0.036, BODY_BACK, {acc:H.A.fine, blk:false, top:'#E8E5DE'});
  glowQuadDown(H, cx, cz, 1, 0, 0.54, 0.54, y - 0.004, COOL_GLOW);
}

// 경사 맞춤 선형 등 1개(나선 램프 천장 — 수평 막대 떠 보임 방지, 실제 경사 따라 기울어짐)
function tiltedLinearFixture(H, pA, pB, ox, oz, nx, nz, yA, yB, hw, hBody, bodyCol, glowCol){
  const ax = pA.x + ox, az = pA.z + oz, bx = pB.x + ox, bz = pB.z + oz;
  const P = (x, y, z, s) => [x + nx * hw * s, y, z + nz * hw * s];
  const t0 = P(ax, yA + hBody, az, -1), t1 = P(bx, yB + hBody, bz, -1), t2 = P(bx, yB + hBody, bz, 1), t3 = P(ax, yA + hBody, az, 1);
  const b0 = P(ax, yA, az, -1),         b1 = P(bx, yB, bz, -1),         b2 = P(bx, yB, bz, 1),         b3 = P(ax, yA, az, 1);
  H.face(H.A.fine, [t0, t1, t2, t3], [0, 1, 0], bodyCol);
  H.face(H.A.fine, [b0, b1, t1, t0], [-nx, 0, -nz], bodyCol);
  H.face(H.A.fine, [b3, b2, t2, t3], [nx, 0, nz], bodyCol);
  H.face(H.A.fine, [b0, b3, t3, t0], [-pA.ux, 0, -pA.uz], BODY_CAP);
  H.face(H.A.fine, [b1, b2, t2, t1], [pB.ux, 0, pB.uz], BODY_CAP);
  const ghw = Math.max(0.05, hw - 0.025);
  const Gp = (x, y, z, s) => [x + nx * ghw * s, y - 0.005, z + nz * ghw * s];
  glowQuadTiltDown(H, Gp(ax, yA, az, -1), Gp(bx, yB, bz, -1), Gp(bx, yB, bz, 1), Gp(ax, yA, az, 1), glowCol);
}

// 1) 주차장: 기존 차로 줄조명 아래 빛 웅덩이 + 나선 램프 이음 + 출입구 밝은 구간(8m) + 칸 줄 사이 빈 곳 이음
function buildParkingLights(H){
  const {F, P, CEILNET, PROTECT, overRamp, regAt, REG, poolQ, poolTilt, A, obox, face} = H;
  if(!P) return;
  const HC = F.h - 0.12;
  const netL = (CEILNET && CEILNET.L) || [];

  // 1-a) 기존 차로 줄조명은 dept_park 아래 실제 빛 면 + dept_mat 에폭시 반사로 표현(조명계획.md 97줄: 차로 대형 흰 PO 겹침 제거)

  // 1-b) 나선 램프 + 곧은 램프 천장 줄조명 이음 + 연속 경사 빛 띠
  const RL = P.rampList || [];
  const lo_ = -5.5, hi_ = F.h - 0.4;
  for(const r of RL){
    const pts = r.pts && r.pts.length >= 2 ? r.pts : (r.start && r.end ? [[r.start[0], r.start[1], F.y], [r.end[0], r.end[1], F.y]] : null);
    if(!pts || pts.length < 2) continue;
    // 누적 거리 계산
    const S = [0];
    for(let i=1; i<pts.length; i++){
      S.push(S[i-1] + Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]));
    }
    const Ltot = S[S.length-1];
    if(Ltot < 4) continue;
    const sample = s => {
      s = Math.max(0, Math.min(Ltot, s));
      let i = 0; while(i < pts.length-2 && S[i+1] < s) i++;
      const ds = Math.max(S[i+1] - S[i], 1e-6);
      const t = (s - S[i]) / ds;
      const x = pts[i][0] + (pts[i+1][0] - pts[i][0]) * t;
      const z = pts[i][1] + (pts[i+1][1] - pts[i][1]) * t;
      const y = (pts[i][2] != null ? (pts[i][2] + (pts[i+1][2] - pts[i][2]) * t - F.y) : 0);
      const ux = (pts[i+1][0] - pts[i][0]) / ds;
      const uz = (pts[i+1][1] - pts[i][1]) / ds;
      return {x, z, y, ux, uz};
    };

    // 이 층 바닥에 닿는 끝 찾기(출입구 밝은 구간 기준)
    const y0 = pts[0][2] != null ? pts[0][2] - F.y : 0;
    const y1 = pts[pts.length-1][2] != null ? pts[pts.length-1][2] - F.y : 0;
    const flatStart = Math.abs(y0) < 0.25;
    const flatEnd   = Math.abs(y1) < 0.25;

    // 램프 전체 경로 따라 깔끔한 중앙 1줄 연속 경사 천장 선형 등(출구 표지·높이바 3.0m 이격, R18 0.1~2.3 m 완전 회피)
    const step = 3.8;
    for(let s = 3.2; s < Ltot - 2.6; s += step){
      const p = sample(s);
      if(p.y >= lo_ && p.y <= hi_ - 0.5 && !(p.y < -0.35 && H.F.park.floor && H.F.park.floor.some(q => H.pip(q, p.x, p.z)))){
        const nx = -p.uz, nz = p.ux;
        const pA = sample(s - 1.65), pB = sample(s + 1.65);
        // 천장 높이 = 램프 바닥 + 3.25 m (검사 R18 0.1~2.3 m 완전 회피!)
        const hCeil = 3.25;
        const hw = 0.15;
        const yA = pA.y + hCeil, yB = pB.y + hCeil;
        if(yA < F.h + 0.6 && yB < F.h + 0.6){
          const cx = (pA.x + pB.x)/2, cz = (pA.z + pB.z)/2;
          if(hitsProtect(PROTECT, cx, cz, (yA+yB)/2, 3.0)) continue;
          tiltedLinearFixture(H, pA, pB, 0, 0, nx, nz, yA, yB, hw, 0.068, BODY_PARK, COOL_GLOW);
        }
      }
    }

    // 램프 바닥 연속 빛 띠(연속 중앙선 스트립 poolTilt — 조각 이음매 단차 0, R18 0.10m 회피)
    {
      const pw = Math.min(2.8, (r.w || 9.0) * 0.30);
      const seg = 3.0;
      for(let sr = 0.6; sr < Ltot - 0.6; sr += seg){
        const sm = Math.min(Ltot - 0.5, sr + seg * 0.5);
        const pm = sample(sm);
        if(pm.y < lo_ || pm.y > hi_ - 0.5) continue;
        if(pm.y < -0.35 && H.F.park.floor && H.F.park.floor.some(q => H.pip(q, pm.x, pm.z))) continue;
        const nearDoor = (flatStart && sm < 9.0) || (flatEnd && (Ltot - sm) < 9.0);
        const fA = sample(Math.max(0.2, sr)), fB = sample(Math.min(Ltot - 0.2, sr + seg));
        const nxA = -fA.uz, nzA = fA.ux, nxB = -fB.uz, nzB = fB.ux;
        const b0 = [fA.x - nxA*pw, fA.y + 0.022, fA.z - nzA*pw];
        const b1 = [fB.x - nxB*pw, fB.y + 0.022, fB.z - nzB*pw];
        const b2 = [fB.x + nxB*pw, fB.y + 0.022, fB.z + nzB*pw];
        const b3 = [fA.x + nxA*pw, fA.y + 0.022, fA.z + nzA*pw];
        poolTilt(b0, b1, b2, b3, nearDoor ? 0.052 : 0.026, COOL_RGB);
      }
    }
  }

  // 1-c) 주차 칸 블록 깊은 빈 곳(기존 줄조명에서 8.5 m 이상 먼 순수 주차 구역 중앙만, 차로·교차로·횡단보도·자동문 앞 제외)
  const distToNet = (x, z) => {
    let best = 1e9;
    for(const r of netL){
      const u = r.ax ? z : x, v = r.ax ? x : z;
      const du = u < r.lo ? r.lo - u : (u > r.hi ? u - r.hi : 0);
      const d = Math.hypot(du, v - r.c);
      if(d < best) best = d;
    }
    return best;
  };
  for(const o of REG){
    if(o.t !== 'room' || o.c !== 'parking' || !o.r || !o.r.p) continue;
    for(const pg of o.r.p){
      const b = bbox(pg);
      const w = b[2] - b[0], l = b[3] - b[1];
      if(w < 7.0 || l < 7.0) continue;
      const alongZ = l >= w;
      const cx = (b[0] + b[2]) / 2, cz = (b[1] + b[3]) / 2;
      const span = alongZ ? l : w;
      const step = 7.2;
      const n = Math.max(1, Math.floor((span - 4.0) / step));
      const start = (alongZ ? b[1] : b[0]) + (span - (n - 1) * step) / 2;
      for(let i=0; i<n; i++){
        const u = start + i * step;
        const x = alongZ ? cx : u, z = alongZ ? u : cz;
        if(regAt(x, z) !== o.ix) continue;
        if(overRamp && overRamp(x, z)) continue;
        if(distToNet(x, z) < 8.5) continue;
        if(hitsProtect(PROTECT, x, z, HC - 0.42, 2.6)) continue;
        if(H.at && H.blk){
          let hitCol = false;
          for(const [ox, oz] of [[0,0],[1.8,0],[-1.8,0],[0,1.8],[0,-1.8],[1.2,1.2],[-1.2,-1.2],[1.2,-1.2],[-1.2,1.2]]){
            const k = H.at(x + ox, z + oz);
            if(k >= 0 && H.blk[k]){ hitCol = true; break; }
          }
          if(hitCol) continue;
        }
        const dx = alongZ ? 0 : 1, dz = alongZ ? 1 : 0;
        linearFixture(H, x, z, dx, dz, 2.0, 0.22, HC - 0.42, 0.065, BODY_PARK, COOL_GLOW, HC, false);
      }
    }
  }
}

// 2) 손님 길(로비 · EV 홀 · 화장실 앞 홀 · 에스컬레이터 난간 간접광) + 화장실 간접 띠
function buildGuestLights(H){
  const {F, REG, WSEG, regAt, PROTECT, A, obox, face, poolQ, pool} = H;
  const HC = F.h - 0.12;

  const isLobby = o => o.t === 'room' && o.c === 'lobby';
  const isHall  = o => o.t === 'core' && o.k === 'hall';
  const isWC    = o => (o.t === 'core' && o.k === 'wc') || (o.t === 'room' && o.c === 'wc');

  const warmIx = new Set();
  const wcIx   = new Set();
  for(const o of REG){
    if(isLobby(o) || isHall(o)) warmIx.add(o.ix);
    if(isWC(o)) wcIx.add(o.ix);
  }

  // 2-a) 로비·EV 홀: 흰 점(물얼룩) 대신 방 전체에 부드럽게 깔리는 따뜻한 호텔 간접광 워시(poolQ)
  for(const o of REG){
    if(!warmIx.has(o.ix)) continue;
    const pgs = o.t === 'room' ? o.r.p : o.q.p;
    for(const pg of pgs){
      const b = bbox(pg);
      const w = b[2] - b[0], l = b[3] - b[1];
      if(w < 1.8 || l < 1.8) continue;
      const cx = (b[0] + b[2]) / 2, cz = (b[1] + b[3]) / 2;
      if(regAt(cx, cz) === o.ix){
        poolQ(cx, cz, 1, 0, Math.max(1.2, w - 0.5), Math.max(1.2, l - 0.5), 0.068, WARM_RGB, 0.026);
      } else {
        // ㄱ자·불규칙 방은 넓은 겹침 없는 따뜻한 패드 2~3개로 부드럽게
        const step = 4.2;
        for(let x = b[0] + step * 0.5; x < b[2] - 0.6; x += step){
          for(let z = b[1] + step * 0.5; z < b[3] - 0.6; z += step){
            if(regAt(x, z) !== o.ix) continue;
            pool(x, z, 2.3, 0.055, WARM_RGB);
          }
        }
      }
    }
  }

  // 2-b) 1단계 회귀 원복: 로비·EV홀 벽 상단 돌출 원목 루버/코브 막대(tid=6, y=2.34) 제거 — 심즈식 절단 시 공중 나무 막대로 보이던 회귀 해소

  // 2-c) 화장실 중앙 통로 은은한 따뜻한 워시(흰 점 얼룩 없음)
  for(const o of REG){
    if(!wcIx.has(o.ix)) continue;
    const pgs = o.t === 'room' ? o.r.p : o.q.p;
    for(const pg of pgs){
      const b = bbox(pg);
      const cx = (b[0] + b[2]) / 2, cz = (b[1] + b[3]) / 2;
      const w = b[2] - b[0], l = b[3] - b[1];
      if(w >= 1.5 && l >= 1.5 && regAt(cx, cz) === o.ix){
        poolQ(cx, cz, 1, 0, Math.max(1.0, w - 0.6), Math.max(1.0, l - 0.6), 0.048, WARM_RGB, 0.026);
      }
    }
  }

  // 2-d) 에스컬레이터 난간 간접광(교차형 X자 레인별 경사·좌표 변환을 dept_park.js escalators와 동일하게 적용 — 한결 지적 반영)
  const FLOORK = ['B5','B4','B3','B2','B1','1F','2F','3F','4F','5F','6F','7F','8F','9F','10F','11F','12F','13F','14F','15F','16F','17F','RF'];
  const kf = Math.max(0, FLOORK.indexOf(F.n)), par = kf % 2;
  for(const o of REG){
    if(o.t !== 'core' || o.k !== 'esc' || !o.q || !o.q.p) continue;
    const b = bbox(o.q.p[0]);
    const ax = (b[2] - b[0]) < (b[3] - b[1]);
    let U = ax ? b[3] - b[1] : b[2] - b[0];
    let Vw = ax ? b[2] - b[0] : b[3] - b[1];
    let W0 = (u, v, y) => ax ? [b[0] + v, y, b[1] + u] : [b[0] + u, y, b[1] + v];
    let UX0 = ax ? [0, 1] : [1, 0], VX = ax ? [1, 0] : [0, 1], ORG = [b[0], b[1]];
    const E0 = o.q && o.q.esc, ROT = !!(E0 && E0.ax && Math.abs(E0.ax[0]) > 0.01 && Math.abs(E0.ax[1]) > 0.01);
    if(ROT){
      const a = E0.ax, L = Math.hypot(a[0], a[1]);
      UX0 = [a[0]/L, a[1]/L]; VX = [-UX0[1], UX0[0]];
      U = E0.len; Vw = E0.w;
      const e0 = E0.ends[0];
      ORG = [e0[0] - VX[0]*Vw/2, e0[1] - VX[1]*Vw/2];
      W0 = (u, v, y) => [ORG[0] + UX0[0]*u + VX[0]*v, y, ORG[1] + UX0[1]*u + VX[1]*v];
    }
    const Hh = F.h;
    const LB = 2.2, u0 = 0.5, Lr = Hh / Math.tan(Math.PI / 6), uI0 = u0 + LB, uI1 = uI0 + Lr, uE = Math.min(U - 0.3, uI1 + 2.2);
    const yL = u => u <= uI0 ? 0 : u >= uI1 ? Hh : (u - uI0) * Math.tan(Math.PI / 6);
    const prof = [u0, uI0, uI1, uE];
    const WL = E0 && E0.well;
    let sides;
    if(WL && WL.up && WL.down && E0.lanes && E0.ends){
      const vOf = ln => { const of = E0.lanes[ln].off; return (of[0]*VX[0] + of[1]*VX[1]) > 0 ? Vw/2 + 0.85 : Vw/2 - 0.85; };
      const mirOf = lo => { const e = E0.ends[lo]; const u = (e[0] - ORG[0])*UX0[0] + (e[1] - ORG[1])*UX0[1]; return u > U/2; };
      sides = [[vOf(WL.up.lane), mirOf(WL.up.lo)], [vOf(WL.down.lane), mirOf(WL.down.lo)]];
    } else {
      sides = [[Vw/2 - 0.85, 0 === par ? par === 1 : par === 0], [Vw/2 + 0.85, 1 === par ? par === 1 : par === 0]];
    }
    // 레인별 실제 경사(mir 반영)에 밀착한 따뜻한 LED 라인(유리 하단 데크 안쪽)
    for(const [vc, mir] of sides){
      const W3 = (u, v, y) => W0(mir ? U - u : u, v, y);
      for(const sd of [-1, 1]){
        const vs = vc + sd * 0.51;
        for(let i=0; i<3; i++){
          const ua = prof[i], ub = prof[i+1];
          const ya = yL(ua) + 0.14, yb = yL(ub) + 0.14;
          const p0 = W3(ua, vs, ya), p1 = W3(ub, vs, yb), p2 = W3(ub, vs, yb + 0.042), p3 = W3(ua, vs, ya + 0.042);
          face(A.glow, [p0, p1, p2, p3], [-VX[0]*sd, 0, -VX[1]*sd], WARM_GLOW);
          face(A.glow, [p0, p1, p2, p3], [VX[0]*sd, 0, VX[1]*sd], WARM_GLOW);
        }
      }
    }
    // 양끝 승강장 바닥 넓은 은은한 따뜻한 워시(흰 점 없음)
    for(const ue of [u0 + 0.9, U - 0.9]){
      const c = W0(ue, Vw / 2, 0);
      pool(c[0], c[2], 1.75, 0.048, WARM_RGB);
    }
  }
}

// 3) 뒤 공간(뒷통로·집수정·청소 도구실·화물 EV 홀·계단 부속실·B2 설비실/창고): 평판 등 5 m 격자 / 좁은 복도 선형 (조명계획.md 97줄: 뒤 공간 바닥 PO 제거, 벽·문 경계 1.3m 이격)
function buildBackLights(H){
  const {F, REG, regAt} = H;
  const HC = F.h - 0.12;
  const clearWall = (x, z, ix, d) =>
    regAt(x+d,z)===ix && regAt(x-d,z)===ix && regAt(x,z+d)===ix && regAt(x,z-d)===ix &&
    regAt(x+d*0.7,z+d*0.7)===ix && regAt(x-d*0.7,z-d*0.7)===ix && regAt(x+d*0.7,z-d*0.7)===ix && regAt(x-d*0.7,z+d*0.7)===ix;
  for(const o of REG){
    const isBackRoom = o.t === 'room' && o.staff && !/램프 띠|막음|샤프트|코어 설비 공간/.test(o.n || '');
    const isVest     = o.t === 'core' && o.k === 'vest';
    if(!isBackRoom && !isVest) continue;
    const pgs = o.t === 'room' ? o.r.p : o.q.p;
    for(const pg of pgs){
      const b = bbox(pg);
      const w = b[2] - b[0], l = b[3] - b[1];
      if(w < 2.2 || l < 2.2) continue;
      const narrow = Math.min(w, l) <= 3.6 && Math.max(w, l) >= 5.5;
      if(narrow){
        // 좁고 긴 뒷통로·복도: 통로 중앙 5.0 m 간격 선형 등(공중 핀·PO 없음)
        const alongZ = l >= w;
        const cx = (b[0] + b[2]) / 2, cz = (b[1] + b[3]) / 2;
        const span = alongZ ? l : w;
        const step = 5.0;
        const n = Math.max(1, Math.floor((span - 2.4) / step) + 1);
        const s0 = (alongZ ? b[1] : b[0]) + (span - (n - 1) * Math.min(step, (span - 2.6) / Math.max(1, n - 1))) / 2;
        const ds = n > 1 ? Math.min(step, (span - 2.6) / (n - 1)) : 0;
        for(let i=0; i<n; i++){
          const u = s0 + i * ds;
          const x = alongZ ? cx : u, z = alongZ ? u : cz;
          if(regAt(x, z) !== o.ix || !clearWall(x, z, o.ix, 0.85)) continue;
          const dx = alongZ ? 0 : 1, dz = alongZ ? 1 : 0;
          const yBack = Math.max(2.95, HC - 0.48);
          linearFixture(H, x, z, dx, dz, 1.35, 0.14, yBack, 0.045, BODY_BACK, COOL_GLOW, HC, false);
        }
      } else {
        // 일반 뒤 공간·부속실·설비실: 5.4 m 격자 얇은 밝은 알루미늄 평판 등(문·벽 경계 1.3 m 이격, 바닥 도트 PO 제거)
        const step = 5.4;
        const nx = Math.max(1, Math.floor((w - 2.4) / step) + 1);
        const nz = Math.max(1, Math.floor((l - 2.4) / step) + 1);
        const dxS = nx > 1 ? Math.min(step, (w - 2.8) / (nx - 1)) : 0;
        const dzS = nz > 1 ? Math.min(step, (l - 2.8) / (nz - 1)) : 0;
        const x0 = (b[0] + b[2]) / 2 - (nx - 1) * dxS / 2;
        const z0 = (b[1] + b[3]) / 2 - (nz - 1) * dzS / 2;
        const yBack = Math.max(2.95, HC - 0.48);
        for(let ix=0; ix<nx; ix++) for(let iz=0; iz<nz; iz++){
          const x = x0 + ix * dxS, z = z0 + iz * dzS;
          if(regAt(x, z) !== o.ix || !clearWall(x, z, o.ix, 1.3)) continue;
          panelFixture(H, x, z, yBack, HC);
        }
      }
    }
  }
}

// 4) 2단계 실구현: 접지 그림자(Contact AO) + 일관 광원 방향 그림자(shQ)
//    대상: 로비 가구(벤치·의자·화분·정산기·등록기·안내판), 주차장 멈춤턱·EV 충전기·보호기둥·방지턱, 에스컬레이터, 자동문, 후방 설비
//    제약: 기존 단일 AO 메시(M.ao)에 합쳐 그리기 +0, A.fine 미사용(폰 기본 거리에서도 100% 표시)
function buildContactAO(H){
  if(!H || !H.nav3d || !H.AO) return;
  const {AO, STALLS, BUMPS, FURN, PROPS, REG, DOORS, overRamp} = H;
  const yAO = 0.022;
  // 광수 12/13 20:19 '그림자 너무 진함' — 이 파일의 접지 AO·방향 그림자 세기를 모두 0.45배(곡선사옥 목표그림 21처럼 연하게), 색은 dept_build 주차층 색(덜 파랑)
  const K = 0.45, C = [0.07, 0.09, 0.13];
  const aoQ = (x, z, dx, dz, L, wd, a0) => H.aoQ(x, z, dx, dz, L, wd, (a0 != null ? a0 : 0.34) * K);
  const shQ = (pts, h, k, cull) => H.shQ(pts, h, k * K, cull);

  // 부드러운 원형 접지 그림자(화분·보호기둥·기계)
  const aoDisc = (x, z, rIn, rOut, alpha, seg) => {
    const n = seg || 10;
    for(let i = 0; i < n; i++){
      const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      // 중심 원판(alpha, 쿨 슬레이트 톤)
      if(rIn > 0.01){
        AO.p.push(x, yAO, z, x + c1 * rIn, yAO, z + s1 * rIn, x + c0 * rIn, yAO, z + s0 * rIn);
        AO.c.push(...C, alpha * K, ...C, alpha * K, ...C, alpha * K);
      }
      // 바깥 감쇠 링(alpha -> 0)
      const x0i = x + c0 * rIn, z0i = z + s0 * rIn;
      const x1i = x + c1 * rIn, z1i = z + s1 * rIn;
      const x0o = x + c0 * rOut, z0o = z + s0 * rOut;
      const x1o = x + c1 * rOut, z1o = z + s1 * rOut;
      AO.p.push(x0i, yAO, z0i, x1i, yAO, z1i, x1o, yAO, z1o, x0i, yAO, z0i, x1o, yAO, z1o, x0o, yAO, z0o);
      AO.c.push(...C, alpha * K, ...C, alpha * K, ...C, 0, ...C, alpha * K, ...C, 0, ...C, 0);
    }
  };

  // 직사각 밑면 둘레 4면 접지 AO + 밑면 그림자 + 방향 그림자(shQ)
  const aoBox = (x, z, dx, dz, L, W, h, pad, aBase, shAlpha, fillCenter) => {
    const nx = -dz, nz = dx, hl = L / 2, hw = W / 2;
    const p0 = [x - dx * hl - nx * hw, z - dz * hl - nz * hw];
    const p1 = [x + dx * hl - nx * hw, z + dz * hl - nz * hw];
    const p2 = [x + dx * hl + nx * hw, z + dz * hl + nz * hw];
    const p3 = [x - dx * hl + nx * hw, z - dz * hl + nz * hw];
    if(fillCenter){
      const ca = aBase * 0.85;
      const up = ((p1[1]-p0[1])*(p2[0]-p0[0])-(p1[0]-p0[0])*(p2[1]-p0[1])) > 0;
      const pts = [p0, p1, p2, p3];
      for(const idx of (up ? [0,1,2,0,2,3] : [0,2,1,0,3,2])){
        AO.p.push(pts[idx][0], yAO, pts[idx][1]);
        AO.c.push(...C, ca * K);
      }
    }
    aoQ(x - nx * hw, z - nz * hw, -dx, -dz, L, pad, aBase);
    aoQ(x + nx * hw, z + nz * hw, dx, dz, L, pad, aBase);
    aoQ(x - dx * hl, z - dz * hl, nx, nz, W, pad, aBase);
    aoQ(x + dx * hl, z + dz * hl, -nx, -nz, W, pad, aBase);
    if(h > 0.05 && shAlpha > 0) shQ([p0, p1, p2, p3], h, shAlpha, 1);
  };

  // 4-a) 로비·홀 가구(벤치·의자섬·1인 의자)
  for(const f of (FURN || [])){
    const L = (f.hl || 0.4) * 2, W = (f.hw || 0.25) * 2;
    const isBench = f.k === 'bench';
    aoBox(f.x, f.z, f.dx, f.dz, L, W, isBench ? 1.15 : 1.05, isBench ? 0.38 : 0.28, isBench ? 0.58 : 0.54, isBench ? 0.56 : 0.52, true);
  }

  // 4-b) 로비 화분·정산기·주차등록기·안내판·후방 설비(집수정·청소카트·바닥세척기)
  for(const p of (PROPS || [])){
    if(p.k === 'pot'){
      const r = p.r || 0.28;
      aoDisc(p.x, p.z, r * 0.95, r * 2.25, 0.62, 10);
      const s = r * 0.90;
      shQ([[p.x-s,p.z-s],[p.x+s,p.z-s],[p.x+s,p.z+s],[p.x-s,p.z+s]], p.h || 1.65, 0.56, 1);
    } else if(p.k === 'box'){
      aoBox(p.x, p.z, p.dx, p.dz, p.L, p.W, p.h || 1.45, 0.34, 0.56, 0.54, true);
    }
  }

  // 4-c) 주차장 멈춤턱(전 칸) + EV 충전기 & 강철 보호기둥
  for(const q of (STALLS || [])){
    if(overRamp && overRamp(q.c[0], q.c[1])) continue;
    const f = q.f, sd = [-f[1], f[0]];
    const bx = q.c[0] - f[0] * q.depth / 2, bz = q.c[1] - f[1] * q.depth / 2;
    // 멈춤턱 접지 그림자 + 짧은 교차 방향 그림자(전 주차칸 3D 입체감 강화)
    const wx = bx + f[0] * 0.55, wz = bz + f[1] * 0.55;
    aoQ(wx + f[0] * 0.08, wz + f[1] * 0.08, -sd[0], -sd[1], 1.52, 0.24, 0.52);
    aoQ(wx - f[0] * 0.08, wz - f[1] * 0.08, sd[0], sd[1], 1.52, 0.20, 0.46);
    shQ([
      [wx - sd[0] * 0.76 - f[0] * 0.08, wz - sd[1] * 0.76 - f[1] * 0.08],
      [wx + sd[0] * 0.76 - f[0] * 0.08, wz + sd[1] * 0.76 - f[1] * 0.08],
      [wx + sd[0] * 0.76 + f[0] * 0.08, wz + sd[1] * 0.76 + f[1] * 0.08],
      [wx - sd[0] * 0.76 + f[0] * 0.08, wz - sd[1] * 0.76 + f[1] * 0.08]
    ], 0.28, 0.52, 1);
    // EV 충전기 + 보호기둥 2
    if(q.t === '전기차' || q.t0 === '전기차'){
      const cx = bx + f[0] * 0.20, cz = bz + f[1] * 0.20;
      aoBox(cx, cz, sd[0], sd[1], 0.42, 0.30, 1.65, 0.32, 0.60, 0.58, true);
      for(const g of [-1, 1]){
        const px = bx + f[0] * 0.42 + sd[0] * 0.50 * g;
        const pz = bz + f[1] * 0.42 + sd[1] * 0.50 * g;
        aoDisc(px, pz, 0.06, 0.26, 0.56, 8);
        shQ([[px-0.06,pz-0.06],[px+0.06,pz-0.06],[px+0.06,pz+0.06],[px-0.06,pz+0.06]], 1.15, 0.54, 1);
      }
    }
  }

  // 4-d) 과속방지턱 양옆 접지 그림자
  for(const bm of (BUMPS || [])){
    const nx = -bm.dz, nz = bm.dx;
    aoQ(bm.x + nx * 0.22, bm.z + nz * 0.22, bm.dx, bm.dz, bm.W || 2.8, 0.22, 0.44);
    aoQ(bm.x - nx * 0.22, bm.z - nz * 0.22, -bm.dx, -bm.dz, bm.W || 2.8, 0.22, 0.44);
  }

  // 4-e) 에스컬레이터 트러스 양옆 접지 AO + 방향 그림자
  for(const o of (REG || [])){
    if(o.t !== 'core' || o.k !== 'esc' || !o.q || !o.q.p) continue;
    const b = bbox(o.q.p[0]);
    const w = b[2] - b[0], l = b[3] - b[1];
    const cx = (b[0] + b[2]) / 2, cz = (b[1] + b[3]) / 2;
    aoBox(cx, cz, 1, 0, w, l, 2.0, 0.58, 0.52, 0.44, false);
  }

  // 4-f) 로비·주차 경계 자동문 프레임 하단 접지선 + 유리 문틀 기둥 방향 그림자
  for(const d of (DOORS || [])){
    if(d.skip || !d.dir || !d._lobby) continue;
    const w = d.w || 1.8;
    const dx = d.dir[0], dz = d.dir[1];
    const nx = -dz, nz = dx;
    for(const sg of [-1, 1]){
      const mx = d.p[0] + dx * (w / 2) * sg, mz = d.p[1] + dz * (w / 2) * sg;
      aoDisc(mx, mz, 0.08, 0.30, 0.48, 6);
      shQ([[mx-0.07,mz-0.07],[mx+0.07,mz-0.07],[mx+0.07,mz+0.07],[mx-0.07,mz+0.07]], 2.4, 0.46, 1);
    }
    aoQ(d.p[0] + nx * 0.06, d.p[1] + nz * 0.06, dx, dz, w, 0.26, 0.30);
    aoQ(d.p[0] - nx * 0.06, d.p[1] - nz * 0.06, -dx, -dz, w, 0.26, 0.30);
  }
}

// R12 B1. Both geometry and the baked field originate in the game world.
// All fixtures share the existing opaque, luminous and detail draw calls.
function buildFoodLights12(H){
 const {A,face,REG,regAt,LABELS}=H,F=G.DEPT_FOOD
 const warm='#FFE6C7',fresh='#FFF1DC',gold='#FFD9A8',white='#FFFFFF',dark='#303237'
 const fixtures=[], counts={tables:0}
 const add=(kind,x,z,dx,dz,L,W,power,tint,band=false)=>{
   counts[kind]=(counts[kind]||0)+1
   fixtures.push([x,z,dx,dz,L,W,power,parseInt(tint.slice(1),16),+band].map(n=>+n.toFixed(5)))
 }
 const up=[0,1,0],down=[0,-1,0]
 // Top is a non-emissive lid. Only the lens and its thin side return emit.
 function bar(x,z,dx,dz,l,w,y,col,type='linear'){
   const a=l/2,b=w/2,h=type==='aisle'?.06:.025
   const pt=(u,v,j)=>[x+dx*u-dz*v,y+j,z+dz*u+dx*v]
   const lid=(u,v,j)=>[pt(-u,-v,j),pt(u,-v,j),pt(u,v,j),pt(-u,v,j)]
   face(A.solid,lid(a,b,h),up,type==='panel'?'#BEBFC0':dark)
   face(A.glow,lid(a-.008,b-.006,0),down,col)
   for(const t of [-1,1]){
    const n=[-dz*t,0,dx*t]
    const edge=(j,k)=>[pt(-a,t*b,j),pt(a,t*b,j),pt(a,t*b,k),pt(-a,t*b,k)]
    if(type==='aisle'){
      face(A.solid,edge(.022,h),n,dark)
      const m=t*.70
      for(const sign of [1,-1])face(A.fine,[pt(m-.006,0,h),pt(m+.006,0,h),pt(m+.006,0,.65),pt(m-.006,0,.65)],[-dz*sign,0,dx*sign],'#494542')
    }
    face(A.glow,edge(0,type==='aisle'?.022:h),n,col)
   }
 }
 function pendant(x,z){
   add('pendant',x,z,1,0,1.8,1.8,.16,gold)
   const pt=(i,r,y)=>[x+r*Math.cos(i*Math.PI/4),y,z+r*Math.sin(i*Math.PI/4)]
   for(let i=0;i<8;i++){
     const a=(i+.5)*Math.PI/4,c=Math.cos(a),s=Math.sin(a)
     face(A.solid,[pt(i,.2,2.226),pt(i+1,.2,2.226),[x,2.39,z]],[c*.665,.747,s*.665],'#373336')
     face(A.solid,[pt(i,.2,2.2),pt(i+1,.2,2.2),pt(i+1,.2,2.226),pt(i,.2,2.226)],[c,0,s],'#C0985B')
     face(A.glow,[pt(i,.2,2.2),pt(i+1,.2,2.2),[x,2.15,z]],[c*.26,-.966,s*.26],gold)
   }
   const flex=[[x-.007,2.38,z],[x+.007,2.38,z],[x+.007,3.32,z],[x-.007,3.32,z]]
   for(const s of [1,-1])face(A.fine,flex,[0,0,s],dark)
 }
 function dining(x,z,dx,dz,hl){
   counts.tables++
   if(hl<.89)pendant(x,z)
   else for(const k of [-hl/2,hl/2])pendant(x+dx*k,z+dz*k)
 }
 // R13. 승강로 2곳의 천장 개구부와 겹치는 띠등만 제외한다.
 // 등기구의 실제 외곽(1.8 × 0.12 m)을 사용하고, 아래에 비치는 빛도 함께 뺀다.
 const inShaft=([x,z,dx,dz])=>{
    const u=.9*Math.abs(dx)+.06*Math.abs(dz),v=.9*Math.abs(dz)+.06*Math.abs(dx)
    return z-v<16.4&&z+v>14.2&&[[294.7,296.9],[303.1,305.3]].some(([a,b])=>x-u<b&&x+u>a)
 }
 F.aisle12=F.aisle12.filter(v=>!inShaft(v))
 for(const [x,z,dx,dz] of F.aisle12){
   bar(x,z,dx,dz,1.8,.12,2.75,warm,'aisle')
   add('aisle',x,z,dx,dz,3,1.6,.15,warm)
 }
 function display(x,z,dx,dz,L,cold){
   const color=cold?fresh:warm
   bar(x,z,dx,dz,L,.2,2.6,color)
   add(cold?'fresh':'display',x,z,dx,dz,L,2.4,cold?.24:.20,color,true)
 }
 function spot(x,z,y,k){
   bar(x,z,1,0,.16,.16,y,warm)
   add(k,x,z,1,0,1.6,1.6,k==='checkout'?.26:.12,warm)
 }
 for(const {n,c:[x,z],u:[dx,dz],hl,room} of F._foot().F){
   if(n==='식탁'||n==='긴식탁')dining(x,z,dx,dz,hl)
   if(n==='checkout')for(const t of [-.4,.4])spot(x+t*dx,z+t*dz,2.6,'checkout')
   if(/^(chest|produce|bin|hang|gift|gondola|impulse|cooler|wine|wine_island|case|island_low|shelf)$/.test(n))
     display(x,z,dx,dz,2*hl,room==='B1-16'||room==='B1-03')
 }
 for(const {x,z} of G.DEPT_B1STAFF.r10.tables)dining(x,z,1,0,1.24)
 const deli=F.NORTH_DELI,theta=deli.angle*Math.PI/180
 for(const d of [-.5,.5]){
   const dx=Math.cos(theta),dz=Math.sin(theta)
   display(deli.x+d*deli.pitch*dx,deli.z+d*deli.pitch*dz,dx,dz,deli.width,false)
 }
 for(const {t,x,z,nx,nz} of LABELS)if(t==='@run')
   add('exit',x+nx*.32,z+nz*.32,1,0,1.2,1.2,.08,'#1E9E55')
 // Keep the existing food photographs, menu and brass surround unobscured.
 for(const {logo} of F.brandLights12||[]){
   const [x,y,z,nx,nz,w,h]=logo
   const normal=[nx,0,nz]
   const frame=r=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[
     x+u*nz*(w/2+r)-nx*.052, y+v*(h/2+r),z-u*nx*(w/2+r)-nz*.052])
   const inset=frame(.018),outer=frame(.047)
   for(let i=0;i<4;i++){
     const j=(i+1)%4
     face(A.glow,[inset[i],inset[j],outer[j],outer[i]],normal,gold)
   }
   add('brand',x+.6*nx,z+.6*nz,1,0,1.4,1.4,.12,gold)
 }
 for(const [x,z,dx,dz,l=1.44,n=2] of F.mirrors12){
   for(let i=0;i<n;i++){
     const t=((i+.5)/n-.5)*l
     bar(x+dx*t,z+dz*t,dx,dz,l/n-.025,.065,2.6,warm)
     add('mirror',x+dx*t,z+dz*t,dx,dz,l/n,1.2,.12,warm,true)
   }
 }
 function perimeter(r,y,cutaway=false){
   const edge=(a,b)=>{
     const L=Math.hypot(a[0]-b[0],a[1]-b[1])||1
     return [(b[0]-a[0])/L,(b[1]-a[1])/L]
   }
   const sign=Math.sign(r.reduce((s,[x,z],i)=>s+x*r[(i+1)%r.length][1]-z*r[(i+1)%r.length][0],0))
   const inset=r.map(([x,z],i)=>{
     const [a,b]=edge(r[(i+r.length-1)%r.length],r[i]),[c,d]=edge(r[i],r[(i+1)%r.length])
     const h=.3*sign/Math.max(.4,1+a*c+b*d)
     return [x-(b+d)*h,z+(a+c)*h]
   })
   inset.forEach((p,i)=>{
     const q=inset[(i+1)%r.length], [dx,dz]=edge(p,q)
     const x=(p[0]+q[0])/2,z=(p[1]+q[1])/2,L=Math.hypot(p[0]-q[0],p[1]-q[1])
     if(L<.05)return
     if(!cutaway)bar(x,z,dx,dz,L,.07,y,warm)
     add('cove',x,z,dx,dz,L,1.2,.12,warm,true)
   })
 }
 for(const o of REG){
   if(o.k==='esc'){
     const e=o.q.esc,[[a,b],[c,d]]=e.ends,[dx,dz]=e.ax,L=Math.hypot(c-a,d-b)
     for(const t of [-(e.w/2-.04),e.w/2-.04]){
       const x=(a+c)/2-dz*t,z=(b+d)/2+dx*t
       bar(x,z,dx,dz,L,.045,.9,warm)
       add('rail',x,z,dx,dz,L,.9,.10,warm,true)
     }
     continue
   }
   const wash=/화장실|수유실|세면/.test(o.n)&&!o.n.includes('앞')&&!o.n.includes('막음')
   const hall=o.k==='hall',storage=o.r?.c==='store',back=storage||/^(staff|dock)$/.test(o.r?.c)
   if(!(wash||hall||back)||/막음|주차장/.test(o.n))continue
   for(const [r] of (o.q||o.r).p){
     // R13 단면에서는 화장실 천장 기구 몸체를 걷고 간접광만 남긴다.
     if(wash||hall)perimeter(r,hall?3:2.6,wash&&/화장실/.test(o.n))
     if(wash)continue
     const xs=r.map(p=>p[0]),zs=r.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
     const step=hall?3.6:5
     const offset=L=>(L-step*Math.floor(Math.max(0,L-3)/step))*.5
     for(let x=x0+offset(x1-x0);x<x1;x+=step)for(let z=z0+offset(z1-z0);z<z1;z+=step){
       if(regAt(x,z)!==o.ix)continue
       if(hall){spot(x,z,3,'lobby');continue}
       const dx=+(x1-x0>=z1-z0),dz=1-dx
       if(storage&&[-1,1].some(s=>regAt(x+dx*s,z+dz*s)!==o.ix))continue
       bar(x,z,dx,dz,storage?2.4:.6,storage?.15:.6,2.7,white,'panel')
       add(storage?'store':'back',x,z,dx,dz,storage?2.4:2,2,.08,white,storage)
     }
   }
 }
 MOD.foodLights12={counts,fixtures}
}

const MOD = {
  name: 'dept_light',
  is(F){ return !!(F && (F.kind==='식품관' || (F.park && F.kind==='주차'))); },
  build(H){
    if(!H || !H.nav3d) return;
    if(H.F.kind==='식품관')return buildFoodLights12(H);
    buildParkingLights(H);
    buildGuestLights(H);
    buildBackLights(H);
    buildContactAO(H);
  }
};

G.DEPT_LIGHT = MOD;
G.DEPT_EXTRA = G.DEPT_EXTRA || [];
if(!G.DEPT_EXTRA.includes(MOD)) G.DEPT_EXTRA.push(MOD);
if(typeof module !== 'undefined' && module.exports) module.exports = MOD;
})(typeof window !== 'undefined' ? window : globalThis);
