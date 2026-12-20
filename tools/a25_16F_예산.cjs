// 16층 3D 예산 검사 — 카메라 6자리에서 삼각형·그리기 횟수 재기(진행자_결과.md 3-7: 삼각형 30만 · 그리기 140 넘으면 X) — Duet D10 (2026-12-20)
// ※ 브라우저(크롬)가 있는 컴퓨터에서만 돎. Duet 작업 컴퓨터엔 브라우저가 없어 아직 한 번도 못 돌려 봄(만든 방식은 lab/gpt/a24/tools/qa18/full.cjs와 같음).
// 쓰는 법(저장소 맨 위):  node tools/a25_16F_예산.cjs [--판 a24|a25] [--사진 <폴더>] [--json 결과.json]
//   크롬 경로: CHROME_PATH=/usr/bin/google-chrome (없으면 playwright 기본) · GPU 없는 컴퓨터: SOFT=1(swiftshader — 숫자는 같음, 느림)
// 카메라 6자리(평면 m): 층 전체 = 그 층 처음 카메라(CINEMA.home) · 카페(13, 60.5) · 바(66, 60.5, 가장 무거운 곳) · 레스토랑(36, 71) · 주방 1(47.5, 71) · EV 홀(서, 27.8, 70)
// 잼: 한 틀을 그릴 때(그림자 포함) R.info.render — autoReset을 잠깐 끄고 B5.render 한 번의 합을 셈.
'use strict';
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
let chromium; try { ({ chromium } = require('playwright')) } catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')) }
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1] };
const PAN = opt('--판', 'a24'), SHOT = opt('--사진', null), JOUT = opt('--json', null), KEY = opt('--층', '16F');
const TRI = 300000, CALLS = 140;
const ROOT = path.resolve(__dirname, '..'), file = path.join(ROOT, 'lab/gpt', PAN, 'index.html');
const SPOTS = [['층 전체', null], ['카페', [13, 60.5]], ['바', [66, 60.5]], ['레스토랑', [36, 71]], ['주방 1', [47.5, 71]], ['EV 홀', [27.8, 70]]];
(async () => {
  if (!fs.existsSync(file)) { console.log('판이 없음:', file); process.exit(2) }
  const o = { headless: true, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : fs.existsSync('/usr/bin/google-chrome') ? { executablePath: '/usr/bin/google-chrome' } : {}), args: ['--enable-webgl', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] };
  if (process.env.SOFT) o.args.push('--use-angle=swiftshader', '--enable-unsafe-swiftshader');
  let b; try { b = await chromium.launch(o) } catch (e) { console.log('브라우저를 못 켬(이 컴퓨터에 크롬 없음?) — CHROME_PATH 로 경로를 주세요:', e.message.split('\n')[0].slice(0, 160)); process.exit(2) }
  let fail = 0; const rows = [];
  try {
    const p = await b.newPage({ viewport: { width: 1000, height: 690 } });
    p.on('pageerror', e => console.log('페이지 오류:', e.message.slice(0, 200)));
    await p.goto(pathToFileURL(file).href + '?debug', { timeout: 240000 });
    const ok = await p.evaluate(async () => !!(await window.ready)); if (!ok) throw Error('사이트가 안 열림');
    const home = await p.evaluate(async key => { armed = false; view = -2; paused = true; follow = null; dirty = false; b5Time = 9.91;
      const f = await enterFloor(key); if (!f) return null; return readPose() }, KEY);
    if (!home) throw Error(KEY + ' 층이 안 열림');
    if (SHOT) fs.mkdirSync(SHOT, { recursive: true });
    for (const [nm, at] of SPOTS) {
      const pose = at ? [260 + at[0], home[1], 18 - at[1], home[3], Math.max(.75, home[4]), 14] : home;
      const r = await p.evaluate(async pose => { setPose(pose); B5.pose(readPose()); B5.render(b5Time, true); await boot.frame(); B5.render(b5Time, true);
        const I = R.info, a = I.autoReset; I.autoReset = false; I.reset(); B5.render(b5Time, true); const v = [I.render.calls, I.render.triangles]; I.autoReset = a; return v }, pose);
      const bad = r[1] > TRI || r[0] > CALLS; if (bad) fail++;
      rows.push({ 자리: nm, 삼각형: r[1], 그리기: r[0], 판정: bad ? 'X' : 'O', pose });
      console.log(`${bad ? 'X' : 'O'} ${nm.padEnd(6)} 삼각형 ${r[1].toLocaleString()} / ${TRI.toLocaleString()} · 그리기 ${r[0]} / ${CALLS}`);
      if (SHOT) await p.screenshot({ path: path.join(SHOT, `D10_${KEY}_${nm.replace(/\s/g, '')}.png`) });
    }
  } catch (e) { console.log('못 잼:', e.message); fail = -1 } finally { await b.close() }
  if (JOUT) fs.writeFileSync(JOUT, JSON.stringify({ 판: PAN, 층: KEY, 기준: { 삼각형: TRI, 그리기: CALLS }, rows }, null, 1));
  console.log(fail < 0 ? '결과: 재지 못함' : `결과: X ${fail}곳`); process.exit(fail ? 1 : 0);
})();
