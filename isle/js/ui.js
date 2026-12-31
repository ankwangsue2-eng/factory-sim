// 섬 문명 화면: ISLE.UI(시작·고르기·막대·창·카드·싸움 창·역사책·끝), ISLE.Sound(8비트풍 소리), 게임 고리
(function () {
  'use strict';
  const ISLE = window.ISLE, UI = ISLE.UI = {};
  const J = ISLE.josa, T1 = 5;           // 1배: 5초에 한 계절
  const uiEl = document.getElementById('ui'), mapEl = document.getElementById('map');

  /* ───────── 소리 ───────── */
  const Sound = ISLE.Sound = (function () {
    let ac = null, master, mus, on = false, song = null, want = null, step = 0, at = 0, timer = 0, noise;
    const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    const hz = s => { let i = 1, n = N[s[0]]; if (s[1] === '#') { n++; i++; } else if (s[1] === 'b') { n--; i++; } return 440 * Math.pow(2, (n + 12 * (+s[i] + 1) - 69) / 12); };
    const P = s => s.trim().split(/\s+/);
    // 한 글자 묶음 = 8분음표. '.' 이어짐, '-' 쉼
    const SONGS = {
      hut: { bpm: 82, wave: 'triangle', vol: .20, lead: P('A4 . C5 . D5 . E5 . D5 . C5 A4 . . - - G4 . A4 . C5 . D5 . C5 . A4 G4 . . - - A4 . C5 D5 E5 . G5 . E5 . D5 C5 . . D5 . C5 A4 G4 . A4 . . . - - - - - -'),
        bass: P('A2 . . . E3 . . . A2 . . . E3 . . . G2 . . . D3 . . . G2 . . . D3 . . . A2 . . . E3 . . . F2 . . . C3 . . . G2 . . . E2 . . . A2 . . . E3 . . .'), dr: 'k..t..k.k..t..t.' },
      castle: { bpm: 98, wave: 'square', vol: .085, lead: P('D5 . . E5 F5 . E5 D5 C5 . A4 . C5 . . . D5 . . E5 F5 . G5 F5 E5 . C5 . D5 . . . A5 . . G5 F5 . E5 F5 G5 . E5 . C5 . . . F5 . E5 D5 C5 . A4 C5 D5 . . . . . - -'),
        bass: P('D3 . A3 . D3 . A3 . F3 . C3 . F3 . A2 . Bb2 . F3 . Bb2 . F3 . A2 . E3 . D3 . A2 . D3 . A3 . F3 . C3 . C3 . G3 . E3 . C3 . Bb2 . F3 . A2 . E3 . D3 . A2 . D3 . . .'), dr: 'k...s...k.k.s...' },
      steam: { bpm: 116, wave: 'square', vol: .08, lead: P('G4 G4 C5 . E5 . D5 C5 G5 . E5 . C5 . . . A4 A4 D5 . F5 . E5 D5 A5 . F5 . D5 . . . G5 . F5 E5 D5 . E5 F5 E5 . C5 . A4 . B4 C5 D5 . D5 E5 F5 . D5 B4 C5 . G4 . C5 . - -'),
        bass: P('C3 G3 C3 G3 C3 G3 C3 G3 C3 G3 C3 G3 E3 G3 C3 G3 D3 A3 D3 A3 D3 A3 D3 A3 F3 A3 D3 A3 F3 A3 D3 A3 G2 D3 G2 D3 G2 D3 G2 D3 C3 G3 C3 G3 A2 E3 A2 E3 G2 D3 G2 D3 G2 D3 B2 D3 C3 G3 E3 G3 C3 . . .'), dr: 'k.h.s.h.k.h.s.hh' },
      lights: { bpm: 104, wave: 'sawtooth', vol: .05, lead: P('E5 . B4 . D5 . . B4 A4 . B4 . . . - - G5 . D5 . F#5 . . D5 B4 . . . A4 . B4 . E5 . G5 . B5 . A5 G5 . F#5 . D5 . . - - C5 . E5 . G5 . F#5 E5 . . D5 . B4 . . .'),
        bass: P('E2 . E2 E3 . E2 . E3 E2 . E2 E3 . E2 D3 . G2 . G2 G3 . G2 . G3 G2 . G2 G3 . G2 F#3 . D3 . D3 A3 . D3 . A3 D3 . D3 A3 . D3 B2 . C3 . C3 G3 . C3 . G3 B2 . B2 F#3 . B2 D3 .'), dr: 'k.hhs.h.kkh.s.hh' },
      war: { bpm: 138, wave: 'square', vol: .085, lead: P('E4 E4 G4 E4 B4 . A4 G4 E4 E4 G4 A4 B4 . . . C5 . B4 A4 G4 . A4 B4 A4 . G4 F#4 E4 . . . E5 E5 D5 B4 G4 . B4 D5 C5 C5 B4 A4 F#4 . A4 C5 B4 . A4 G4 F#4 . D#4 F#4 E4 . E4 . E4 . - -'),
        bass: P('E2 E2 E3 E2 E2 E2 E3 E2 E2 E2 E3 E2 G2 G2 G3 G2 C3 C3 C2 C3 G2 G2 G3 G2 D3 D3 D2 D3 E2 E2 E3 E2 G2 G2 G3 G2 G2 G2 G3 G2 A2 A2 A3 A2 D3 D3 D2 D3 B2 B2 B3 B2 B2 B2 B3 B2 E2 E2 E3 E2 E2 . . .'), dr: 'k.hks.h.kkh.s.ss' }
    };
    function init() {
      if (ac) return true;
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return false;
      ac = new C(); master = ac.createGain(); master.gain.value = .8; master.connect(ac.destination);
      mus = ac.createGain(); mus.gain.value = .75; mus.connect(master);
      noise = ac.createBuffer(1, ac.sampleRate * .4, ac.sampleRate); const d = noise.getChannelData(0); let v = 0;
      for (let i = 0; i < d.length; i++) { if (i % 4 === 0) v = Math.random() * 2 - 1; d[i] = v; }
      return true;
    }
    function tone(f, t, len, vol, wave, out, to) {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = wave; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.setValueAtTime(vol * .8, t + len * .6); g.gain.linearRampToValueAtTime(0.0001, t + len);
      o.connect(g); g.connect(out || master); o.start(t); o.stop(t + len + .02);
    }
    function hiss(t, len, vol, cut, out) {
      const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); s.buffer = noise; f.type = cut > 3000 ? 'highpass' : 'lowpass'; f.frequency.value = cut;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f); f.connect(g); g.connect(out || master); s.start(t); s.stop(t + len);
    }
    function voice(arr, i, d, t, vol, wave) {
      const n = arr[i % arr.length]; if (n === '.' || n === '-') return; let l = 1; while (arr[(i + l) % arr.length] === '.' && l < 8) l++;
      tone(hz(n), t, d * l * .94, vol, wave, mus);
    }
    function sched() {
      if (!on || !ac || ac.state !== 'running') return;
      if (at < ac.currentTime) at = ac.currentTime + .06;
      while (at < ac.currentTime + .35) {
        if (step % 32 === 0 && want !== song) { song = want; step = 0; }
        const s = SONGS[song]; if (!s) { at += .2; song = want; continue; }
        const d = 30 / s.bpm; voice(s.lead, step, d, at, s.vol, s.wave); voice(s.bass, step, d, at, .17, 'triangle');
        const k = s.dr[step % 16];
        if (k === 'k') tone(130, at, .13, .3, 'sine', mus, 42); else if (k === 's') hiss(at, .13, .13, 2600, mus); else if (k === 'h') hiss(at, .04, .05, 6000, mus); else if (k === 't') tone(210, at, .15, .15, 'sine', mus, 95);
        at += d; step++;
      }
    }
    const FX = {
      tap: t => tone(620, t, .045, .1, 'square'), page: t => { hiss(t, .12, .16, 3500); },
      card: t => ['D5', 'G5', 'A5'].forEach((n, i) => tone(hz(n), t + i * .09, .16, .13, 'square')),
      good: t => ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => tone(hz(n), t + i * .08, .14, .12, 'square')),
      bad: t => ['E4', 'D#4', 'D4'].forEach((n, i) => tone(hz(n), t + i * .14, .2, .13, 'square')),
      coin: t => { tone(988, t, .07, .11, 'square'); tone(1319, t + .07, .22, .11, 'square'); },
      war: t => { for (let i = 0; i < 4; i++) tone(120, t + i * .16, .15, .35, 'sine', null, 45); tone(hz('E4'), t + .1, .6, .13, 'sawtooth'); tone(hz('B4'), t + .1, .6, .1, 'sawtooth'); },
      bell: t => { [1, 2.76, 5.4].forEach((m, i) => tone(196 * m, t, 1.8 / (i + 1), .16 / (i + 1), 'sine')); },
      win: t => ['G4', 'C5', 'E5', 'G5', 'E5', 'G5'].forEach((n, i) => tone(hz(n), t + i * .12, i === 5 ? .5 : .13, .13, 'square')),
      lose: t => ['A4', 'G4', 'F4', 'E4'].forEach((n, i) => tone(hz(n), t + i * .22, .3, .13, 'triangle')),
      hit: t => { hiss(t, .1, .3, 1800); tone(180, t, .1, .2, 'square', null, 60); }, era: t => ['C5', 'G5', 'E5', 'C6'].forEach((n, i) => tone(hz(n), t + i * .15, .4, .1, 'triangle'))
    };
    FX.deal = t => { hiss(t, .07, .3, 4200); tone(240, t + .03, .04, .12, 'triangle'); }; FX.lift = t => { hiss(t, .05, .2, 5000); tone(740, t, .05, .08, 'square'); }; FX.flip = t => { hiss(t, .16, .3, 3600); tone(330, t, .2, .1, 'triangle', null, 900); };
    FX.stamp = t => { tone(150, t, .2, .5, 'sine', null, 48); hiss(t, .09, .45, 1500); tone(hz('G5'), t + .1, .3, .08, 'square'); };
    FX.level = FX.good; FX.move = FX.tap; FX.heal = FX.coin; FX.die = FX.bad; FX.shot = FX.hit; FX.open = FX.tap; FX.over = FX.bell;
    return {
      get on() { return on; }, songs: Object.keys(SONGS),
      set(v) {
        on = !!v && init(); store('isle_sound', on ? '1' : '0');
        if (on) { ac.resume(); at = 0; step = 0; song = want; if (!timer) timer = setInterval(sched, 110); } else { clearInterval(timer); timer = 0; if (ac) ac.suspend(); }
        return on;
      },
      sleep() { if (ac && on) ac.suspend(); }, wake() { if (ac && on) ac.resume(); },
      music(k) { want = SONGS[k] ? k : null; }, play(k) { if (on && ac && ac.state === 'running' && FX[k]) FX[k](ac.currentTime + .005); }
    };
  })();
  Sound.sfx = Sound.play;

  /* ───────── 작은 도구 ───────── */
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function h(tag, a, ...kids) {
    const e = document.createElement(tag);
    for (const k in a || {}) { const v = a[k]; if (v == null || v === false) continue;
      if (k === 'on') e.addEventListener('click', ev => { Sound.play('tap'); v(ev); }); else if (k === 'c') e.style.setProperty('--c', v); else if (k === 'css') e.style.cssText += v; else if (k === 'cls') e.className = v; else e.setAttribute(k, v === true ? '' : v); }
    add(e, kids); return e;
  }
  function add(e, kids) { for (const k of kids) { if (k == null || k === false) continue; if (Array.isArray(k)) add(e, k); else e.append(k); } return e; }
  function wipe(e) { if (!e) return; const l = [...e.querySelectorAll('canvas')]; e.remove(); (function cut(x) { if (!x.firstChild) return; const k = [...x.childNodes]; x.textContent = ''; k.forEach(cut); })(e); l.forEach(c => { c.width = c.height = 0; }); } // 닫은 창을 조각조각 풀어 메모리에 안 남게
  const S = () => ISLE.S, dpr = () => window.devicePixelRatio || 1;
  const blank = (w, hh, c) => { const v = document.createElement('canvas'); v.width = w; v.height = hh; if (c) { const x = v.getContext('2d', { willReadFrequently: true }); x.fillStyle = c; x.fillRect(0, 0, w, hh); } return v; };
  function art(fn, args, w, hh, c) { let r = null; try { r = ISLE.ART && ISLE.ART[fn] && ISLE.ART[fn](...args); } catch (e) { console.warn('그림', fn, e.message); } if (Array.isArray(r)) r = r[0]; return r && r.width ? r : blank(w, hh, c); }
  function show(cv, max, cls) { // 원본은 두고 베껴서, 정수 배율로 보여 줌
    const o = blank(cv.width, cv.height), x = o.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; x.drawImage(cv, 0, 0);
    const k = Math.floor(max * dpr() / cv.width + .01), w = k >= 1 ? cv.width * k / dpr() : max; o.style.width = w + 'px'; o.style.height = w * cv.height / cv.width + 'px';
    if (k < 1) o.style.imageRendering = 'auto'; if (cls) o.className = cls; o.setAttribute('aria-hidden', 'true'); return o;
  }
  const icon = (n, s = 16) => show(art('icon', [n, 16], 16, 16), s, 'ic');
  const colorOf = n => { const c = n && n.color; return typeof c === 'number' ? ISLE.COLORS[((c % 8) + 8) % 8] : c && c.main ? c : { main: typeof c === 'string' ? c : '#7d6a4c', dark: '#3b2c1c', light: '#e5d3a5' }; };
  const nat = i => i === -2 ? ISLE.Outside?.nation?.(S()) || { id: -2, name: '바깥 나라', color: 3, era: 0, gov: '제국', alive: true } : S().nations.find(n => n.id === i), per = i => S().people && S().people.find(p => p.id === i), hou = i => S().houses && S().houses.find(x => x.id === i);
  const shade = n => { let k = 0; for (const o of S().nations) { if (o === n) break; if (o.color === n.color) k++; } const c = colorOf(n); return [c.main, c.light, c.dark][k % 3]; }; // 같은 색 나라가 여럿이면 밝기로 가름
  const crestOf = n => n.id * 5 + (S().seed || 0) % 16; // 나라 문장은 왕이 바뀌어도 그대로
  const emblem = (n, s = 24) => show(art('emblem', [n.color, crestOf(n), 24], 24, 24, colorOf(n).main), s, 'emb');
  const eraOfYear = y => y < -2500 ? 0 : y < 500 ? 1 : y < 1450 ? 2 : y < 1790 ? 3 : y < 1900 ? 4 : y < 1945 ? 5 : 6;
  const NOKING = /공화국|민주국|독재|귀족정/; // 왕이 없는 나라
  function face(p, s = 48, mood) {
    const n = p && nat(p.nation), era = p && p.died != null ? eraOfYear(p.died) : n ? n.era : 0; if (p && p.ruler && n && era > 0 && era < 5 && NOKING.test(n.gov)) p = Object.assign({}, p, { ruler: false, general: false });
    const cv = p ? art('portrait', [p, { era, mood: mood || (p.died != null ? 'calm' : undefined), color: n ? n.color : 0, S: S() }], 96, 96, colorOf(n).dark) : blank(96, 96, '#8a7552');
    return h('span', { cls: 'face' + (p && p.died != null && mood !== 'last' ? ' gone' : ''), c: colorOf(n).main }, show(cv, s));
  }
  const me = () => S() && S().player >= 0 ? nat(S().player) : null;
  const top = () => { const a = S().nations.filter(n => n.alive); return a.sort((x, y) => (y.land || 0) - (x.land || 0))[0]; };
  const num = v => { v = Math.round(v || 0) || 0; const a = Math.abs(v); return a >= 1e8 ? (v / 1e8).toFixed(1) + '억' : a >= 1e6 ? Math.round(v / 1e4) + '만' : a >= 1e4 ? (v / 1e4).toFixed(1).replace('.0', '') + '만' : v.toLocaleString('ko'); };
  const Y = y => ISLE.yearText(y), pname = p => p ? (p.nick ? p.nick + ' ' : '') + p.name : '알 수 없는 사람';
  const rel = (a, b) => S().rel[a + '_' + b] || S().rel[b + '_' + a] || { like: 0, trust: 50, state: 'peace', why: [] };
  const RS = { war: ['전쟁 중', 'war'], ally: ['동맹', 'ally'], trade: ['장사 사이', 'trade'], peace: ['평화', 'peace'] };
  const RULER = { 부족: '족장', 왕국: '왕', 귀족정: '왕', 제국: '황제', 공화국: '의장', 독재: '총통', 민주국: '대통령' };
  const rtitle = n => { const p = per(n.ruler); let t; try { t = p && ISLE.People?.title?.(S(), p); } catch (e) { } return t || RULER[n.gov] || '왕'; };
  const POL = [['grow', '살림', 'food'], ['trade', '장사', 'trade'], ['learn', '학문', 'know'], ['culture', '문화', 'culture'], ['war', '싸움', 'war'], ['peace', '평화', 'peace']];
  const TRAITS = { 용감: 'war', 침착: 'shield', 다혈질: 'fire', 충성: 'heart', 야망: 'crown', 다정: 'happy' };
  const wide = () => innerWidth >= 860;

  /* ───────── 상태 ───────── */
  let mode = 'title', speed = 1, last1 = 1, acc = 0, lastT = 0, lastSave = 0, sel = -1, down = false, recapDue = false, gapEl = null, gapFast = false, gapFrom = 0, seenLog = null, lookAfter = false;
  const E = {};       // 붙여 둔 요소
  const lastP = { x: innerWidth / 2, y: innerHeight / 3 }; mapEl.addEventListener('pointerdown', e => { lastP.x = e.clientX; lastP.y = e.clientY; }, true);
  let nav = [];       // 아래 판 겹침
  UI.state = () => ({ mode, speed, modal: !!E.modal, sheet: nav.length });

  function toast(t, k) {
    if (!t) return; const e = h('div', { cls: 'px' + (k ? ' ' + k : ''), role: 'status' }, t); while (E.toasts.children.length > 1) E.toasts.firstChild.remove(); E.toasts.append(e); setTimeout(() => e.remove(), 3400);
  }
  UI.toast = toast;
  function screen(id, ...kids) { closeScreen(); E.screen = h('div', { id, cls: 'screen' }, kids); uiEl.append(E.screen); return E.screen; }
  function closeScreen() { wipe(E.screen); E.screen = null; }
  function place() { // 지도 자리: 위 막대와 아래 판 사이
    let t = 0, b = 0, r = 0;
    if (mode === 'pick' && E.screen) { t = E.screen.firstChild.offsetHeight; b = E.screen.lastChild.offsetHeight - 14; }
    if (mode === 'game' && E.hud) { t = E.top.offsetHeight; if (wide()) r = E.low.offsetWidth; else b = E.low.offsetHeight; }
    const w = innerWidth - r, hh = innerHeight - t - b; Object.assign(mapEl.style, { left: 0, top: t + 'px', width: w + 'px', height: hh + 'px' });
    ISLE.MapView?.resize?.();
  }

  /* ───────── 시작 화면 ───────── */
  const newSeed = () => 1 + Math.floor(Math.random() * 999999);
  function hasSave() { return store('isle_ui') != null && store('isle_save') != null; }
  function make(seed) { let l = []; try { l = JSON.parse(store('isle_seen_cards')) || []; } catch (e) { } try { ISLE.Events.setSeen?.(Array.isArray(l) ? l : []); } catch (e) { console.warn('지난 판 기억', e.message); } ISLE.World.create(seed, -1); ISLE.S.month = 3; ISLE.MapView?.setState?.(ISLE.S); ISLE.MapView?.select?.(-1); }
  function quick(n) { // 카드·싸움까지 스스로 처리하며 n번
    for (let i = 0; i < n && !S().over; i++) { auto1(); ISLE.World.step(); } auto1();
  }
  function auto1() {
    const s = S(); let g = 0;
    while (s.pending && s.pending.length && g++ < 20) { const c = s.pending[0]; try { ISLE.Events.choose(Math.abs((c.uid | 0) + s.tick) % c.opts.length, null, true); } catch (e) { console.error('카드', c.id, e); } if (s.pending[0] === c) s.pending.shift(); }
    while (s.battles && s.battles.length && g++ < 40) { const q = s.battles[0]; settle(q, ISLE.People.autoResolve(q)); }
  }
  function title() {
    mode = 'title'; age7(0); store2('isle_playing', null); closeAll(); wipe(E.hud), E.hud = null;
    let seedV = newSeed(); ISLE.World.create(newSeed(), -1); { const w = ISLE.S; w.month = 3; w.cities = []; w.armies = []; w.marks = []; w.owner.fill(-1); w.nations.forEach(n => { n.alive = false; }); w.wild = true; ISLE.MapView?.setState?.(w); ISLE.MapView?.select?.(-1); } // 뒤에는 사람 없는 자연뿐인 섬
    let info = null; try { info = JSON.parse(store('isle_ui')); } catch (e) { }
    const inp = h('input', { id: 'seed', inputmode: 'numeric', maxlength: 6, value: seedV, 'aria-label': '섬 번호' });
    inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, ''); });
    screen('title',
      h('div', { cls: 'logo' }, h('h1', {}, '섬 문명'), h('p', {}, '아무도 없던 섬에 첫 불빛이 켜져요')),
      h('div', { cls: 'stack' },
        info && h('button', { cls: 'btn blue two', id: 'cont', on: resume }, h('span', {}, '이어하기'), h('small', {}, (info.name ? info.name + ', ' : '구경, ') + Y(info.year))),
        h('button', { cls: 'btn green', id: 'new', on: () => { const v = +inp.value || seedV; info ? ask('새 섬을 시작할까요?', '지금 이어 하던 섬은 새 섬이 시작되면 사라져요.', '새로 시작', () => pick(v)) : pick(v); } }, '새 섬 시작'),
        h('div', { cls: 'seed px' }, h('label', { for: 'seed' }, '섬 번호'), inp, h('button', { cls: 'btn pale', on: () => { inp.value = seedV = newSeed(); } }, '바꾸기')),
        h('div', { cls: 'row' }, h('button', { cls: 'btn grow', id: 'helpb', on: () => help() }, icon('book'), '도움말'), soundBtn('btn grow'))));
    Sound.music('hut'); place(); ISLE.MapView?.center?.(ISLE.W / 2, ISLE.H / 2);
  }
  function soundBtn(cls) {
    const b = h('button', { cls, 'aria-pressed': String(Sound.on), on: () => { Sound.set(!Sound.on); draw(); } }); const draw = () => { b.replaceChildren(icon(Sound.on ? 'sound' : 'mute'), Sound.on ? '소리 켜짐' : '소리 꺼짐'); b.setAttribute('aria-pressed', String(Sound.on)); }; draw(); return b;
  }
  function store2(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function resume() {
    let ok = false; try { const t = memSave || store('isle_save'); memSave = null; ok = !!t && ISLE.World.load(t); if (ok && ok.nations) ISLE.S = ok; } catch (e) { console.warn('이어하기', e.message); }
    if (!ok || !ISLE.S) { toast('저장된 섬을 읽지 못했어요. 새 섬을 시작해 주세요.'); store('isle_ui', null); store('isle_save', null); title(); return false; }
    play(true); return true;
  }

  /* ───────── 부족 고르기 ───────── */
  const SAYS = {
    싸움: '싸움을 두려워하지 않아요. 땅을 빨리 넓히지만 원한도 빨리 쌓여요.', 멋쟁이: '노래와 집짓기를 사랑해요. 이웃이 좋아하지만 돈이 잘 새요.', 똑똑이: '궁금한 것을 못 참아요. 새 기술을 먼저 알아내지만 군대가 작아요.', 뱃사람: '파도를 겁내지 않아요. 바깥세상을 먼저 만나지만 배가 돌아오지 않는 날도 있어요.',
    용맹: '싸움을 두려워하지 않아요. 땅을 빨리 넓히지만 원한도 빨리 쌓여요.', 장사: '배와 짐수레를 좋아해요. 돈이 잘 모이지만 탐내는 이웃이 많아요.', 학문: '궁금한 것을 못 참아요. 새 기술을 먼저 알아내지만 군대가 작아요.',
    농사: '밭을 넓게 일궈요. 사람이 빨리 늘고 굶는 일이 적어요.', 문화: '노래와 집짓기를 사랑해요. 이웃이 좋아하고 백성이 행복해요.', 신중: '돌다리도 두드려요. 잘 무너지지 않지만 느리게 커요.', 야망: '섬 전체를 꿈꿔요. 크게 이기거나 크게 져요.' };
  function rankHard() {
    const s = S(), l = s.nations.map(n => {
      const c = s.cities.find(c => c.nation === n.id) || { x: 48, y: 56 }; let good = 0, near = 99;
      for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) { const X = c.x + x, YY = c.y + y; if (X < 0 || YY < 0 || X >= ISLE.W || YY >= ISLE.H) continue; const t = s.terrain[YY * ISLE.W + X]; if (t === ISLE.T.GRASS || t === ISLE.T.FARM) good++; else if (t === ISLE.T.FOREST) good += .4; }
      s.cities.forEach(o => { if (o.nation !== n.id) near = Math.min(near, Math.hypot(o.x - c.x, o.y - c.y)); }); return { id: n.id, good, near, v: good / 180 + near / 30 };
    }).sort((a, b) => b.v - a.v), m = {};
    l.forEach((o, i) => { m[o.id] = { lv: i < 2 ? 1 : i < 4 ? 2 : 3, why: (o.good > 150 ? '들이 넓고 ' : o.good > 80 ? '들이 넉넉하고 ' : '들이 좁고 ') + (o.near > 30 ? '이웃이 멀어요' : o.near > 18 ? '이웃이 적당히 떨어져 있어요' : '이웃이 바로 옆이에요') }; }); return m;
  }
  function pick(seed) {
    mode = 'pick'; closeAll(); make(seed); const hard = rankHard(), HN = ['', '쉬움', '보통', '어려움'];
    const cards = h('div', { cls: 'cards' }, S().nations.map(n => {
      const r = per(n.ruler), d = hard[n.id];
      return h('article', { cls: 'card px', c: colorOf(n).main, 'data-n': n.id },
        h('div', { cls: 'row' }, r && face(r, 96), h('div', { cls: 'grow' }, h('h3', {}, n.name), h('p', {}, r ? rtitle(n) + ' ' + r.name : ''), r && h('p', {}, h('span', { cls: 'tag' }, icon(TRAITS[r.trait] || 'star'), r.trait)))),
        h('p', { cls: 'says' }, h('b', {}, n.trait), ' ', UI.traitText?.(n.trait) || SAYS[n.trait] || Object.entries(SAYS).find(([k]) => String(n.trait).includes(k))?.[1] || ''),
        h('p', {}, h('b', {}, HN[d.lv]), h('span', { cls: 'pips', 'aria-hidden': 'true' }, [1, 2, 3].map(i => h('i', { cls: i <= d.lv ? 'on' : '' }))), h('br'), h('span', { cls: 'muted' }, d.why)),
        h('button', { cls: 'btn green fill take', on: () => begin(n.id) }, '이 부족을 이끌기'));
    }));
    screen('pick',
      h('div', { cls: 'bar wood' }, h('button', { cls: 'btn', 'aria-label': '뒤로', on: title }, icon('close')), h('h2', { cls: 'grow' }, '어느 부족을 이끌까요?')),
      h('div', { cls: 'pickbox' }, h('div', { cls: 'row mid' }, h('button', { cls: 'btn pale', id: 'reroll', on: () => pick(newSeed()) }, '다른 섬'), h('button', { cls: 'btn', id: 'watch', on: () => begin(-1) }, icon('auto'), '구경만 하기')), cards, h('div', { cls: 'pg' }, h('button', { cls: 'btn pale', 'aria-label': '앞 부족', on: () => hop(-1) }, icon('play')), h('div', { cls: 'dots' }, S().nations.map(() => h('i'))), h('span', { cls: 'num', id: 'pno' }), h('button', { cls: 'btn pale', 'aria-label': '다음 부족', on: () => hop(1) }, icon('play')))));
    place(); let cur = -1; const at = () => [...cards.children].findIndex(c => +c.dataset.n === cur), hop = d => { const c = cards.children[Math.max(0, Math.min(cards.children.length - 1, at() + d))]; cards.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - cards.clientWidth / 2, behavior: calm() ? 'auto' : 'smooth' }); };
    const look = () => { const m = cards.scrollLeft + cards.clientWidth / 2; let b = null, bd = 1e9; [...cards.children].forEach(c => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - m); if (d < bd) bd = d, b = c; }); if (!b || cur === +b.dataset.n) return; cur = +b.dataset.n; see(cur); const k = at(); E.screen.querySelectorAll('.dots i').forEach((d, i) => d.classList.toggle('on', i === k)); const no = E.screen.querySelector('#pno'); if (no) no.textContent = `${k + 1} / ${cards.children.length}`; };
    const see = id => { const c = S().cities.find(c => c.nation === id); ISLE.MapView?.select?.(id); if (c) ISLE.MapView?.focus?.(c.x, c.y); };
    cards.addEventListener('scroll', look, { passive: true }); [...cards.children].forEach(c => c.addEventListener('pointerenter', () => { if (wide()) see(+c.dataset.n); })); look();
  }
  function begin(id) { ISLE.World.setPlayer(id); play(false); save(); if (store('isle_seen') !== '1') { store('isle_seen', '1'); help(); } }

  /* ───────── 놀이 화면 ───────── */
  function play(isLoad) {
    closeAll(); closeScreen(); mode = 'game'; lookAfter = false; acc = 0; seenLog = null; recapDue = false; store2('isle_playing', '1'); ISLE.MapView?.setState?.(S());
    wipe(E.hud);
    E.date = h('div', { id: 'date' }); E.speeds = h('div', { id: 'speeds' }, [[0, 'pause', '멈춤'], [1, 'play', '보통 빠르기'], [2, 'fast1', '두 배'], [4, 'fast2', '네 배']].map(([v, i, t]) => h('button', { cls: 'btn', 'data-v': v, 'aria-label': t, on: () => setSpeed(v) }, icon(i))));
    E.top = h('div', { id: 'top', cls: 'wood' }, E.date, E.speeds);
    E.king = h('button', { id: 'king', on: () => { const m = me(); m ? open(vNation, m.id) : open(vNations); } }); E.ranks = h('div', { id: 'ranks' }); E.more = h('button', { id: 'more', 'aria-label': '나라 모두 보기', on: () => { closeSheet(); open(vNations); } }); E.rankw = h('div', { id: 'rankw' }, E.ranks, E.more); E.ranks.addEventListener('scroll', moreN, { passive: true }); E.news = h('button', { id: 'news', 'aria-label': '소식 모두 보기', on: () => open(vNews) });
    E.low = h('div', { id: 'low', cls: 'wood' }, E.king, E.rankw, E.news, h('nav', { id: 'menu' }, [['flag', '나라', () => open(vNations)], ['crown', '인물', () => open(vPeople)], ['grudge', '장부', () => open(vLedger)], ['ship', '바깥', () => open(vOut)], ['book', '역사', () => book()], ['gear', '설정', () => open(vSet)]].map(([i, t, f]) => h('button', { cls: 'btn', 'data-m': t, on: () => { if (nav.length && nav[0].tag === t) return closeSheet(); closeSheet(); f(); if (nav[0]) nav[0].tag = t; } }, icon(i), t))));
    E.hud = h('div', { id: 'hud' }, E.top, E.low); uiEl.append(E.hud); setSpeed(isLoad ? 0 : speed || 1); if (isLoad) toast('멈춰 두었어요. 위의 세모를 누르면 흘러가요.'); hud(); place();
    const m = me(), c = S().cities.find(c => m ? c.nation === m.id && c.capital : c.capital && !c.ruined); news(); ISLE.MapView?.select?.(m ? m.id : -1); sel = m ? m.id : -1;
    if (c) ISLE.MapView?.center?.(c.x, c.y); if (S().clock?.recap?.length && S().clock.mode === 'live' && S().flags?.recapSeen !== S().clock.from) recapDue = false; pump();
  }
  function setSpeed(v) { speed = v; if (v) last1 = v; if (E.speeds) [...E.speeds.children].forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === v))); }
  UI.setSpeed = setSpeed;
  const money = v => v < -.5 ? '빚 ' + num(-v) : num(v);
  const kv = (i, v, t, bad) => h('span', { cls: 'kv' + (bad ? ' neg' : ''), title: t, 'aria-label': t + ' ' + v }, icon(i), h('b', { cls: 'num' }, v));
  function moreN() { const w = E.ranks.getBoundingClientRect(), k = [...E.ranks.children].filter(e => e.getBoundingClientRect().right > w.right + 4).length; E.more.hidden = E.ranks.scrollWidth <= E.rankw.clientWidth + 2; E.more.replaceChildren(icon('play'), k ? '+' + k : '모두'); }
  function age7(era) { const a = String([0, 0, 1, 2, 2, 3, 3][era] || 0); if (document.documentElement.dataset.age !== a) document.documentElement.dataset.age = a; }
  function hud() {
    if (!E.hud) return; const s = S(), m = me(), n = m || top(), gap = s.clock?.mode === 'gap'; if (!n) return; const r = per(n.ruler); age7(n.era);
    const yr = gap && gapEl?.sy != null ? gapEl.sy : s.year, mon = s.month != null ? s.month : Math.floor((((s.year % 1) + 1) % 1) * 12), sea = { winter: '겨울', spring: '봄', summer: '여름', autumn: '가을' }[ISLE.SEASON(mon)];
    E.date.replaceChildren(h('b', { cls: 'num' }, Y(yr)), h('small', {}, ISLE.ERAS[n.era] + ', ' + (gap ? '세월이 흐르는 중' : sea)));
    E.king.replaceChildren(...[r ? face(r, 48) : emblem(n, 48), h('span', { cls: 'grow' }, h('b', { cls: 'nm' }, m ? n.name : '구경 중'), h('small', {}, (m ? '' : '으뜸 나라 ' + n.name + ', ') + rtitle(n) + ' ' + (r ? r.name : '없음'))),
      h('span', { cls: 'kvs' }, kv('food', num(n.food), '식량'), kv('gold', money(n.gold), '돈', n.gold < -.5), kv('army', num(n.army), '군대'), kv('happy', Math.round(n.happy), '행복'))]);
    const al = s.nations.filter(x => x.alive).sort((a, b) => (b === m) - (a === m) || a.id - b.id); // 자리가 안 바뀌게 번호 차례
    const rx = E.ranks.scrollLeft; E.ranks.replaceChildren(...al.map(x => { const st = m && x !== m ? rel(m.id, x.id).state : ''; return h('button', { cls: 'rank' + (x === m ? ' me' : ''), c: colorOf(x).main, 'aria-label': x.name + ' 보기', on: () => { closeSheet(); open(vNation, x.id); see(x); } }, h('span', {}, emblem(x, 24), st === 'war' ? icon('war') : st === 'ally' ? icon('ally') : null), h('em', {}, x.name)); })); E.ranks.scrollLeft = rx; moreN();
    news();
  }
  const see = n => { sel = n.id; ISLE.MapView?.select?.(n.id); const c = S().cities.find(c => c.nation === n.id && c.capital); if (c) ISLE.MapView?.focus?.(c.x, c.y); };
  function logs(min, f) { const l = S().log || []; return l.filter(e => (e.big || 0) >= min && (!f || f(e))); }
  const LI = { war: 'war', peace: 'peace', ally: 'ally', betray: 'betray', vassal: 'vassal', plague: 'plague', famine: 'famine', fire: 'fire', flood: 'flood', quake: 'quake', volcano: 'volcano', battle: 'melee', city: 'flag', tech: 'know', era: 'star', die: 'skull', death: 'skull', born: 'heart', marry: 'heart', wedding: 'heart', ruler: 'crown', crown: 'crown', rumor: 'rumor', ship: 'ship', outside: 'ship', trade: 'trade', festival: 'festival', rebel: 'fire', event: 'star', build: 'factory', spy: 'spy', grudge: 'grudge', promise: 'promise', gift: 'gift' };
  Object.assign(LI, { 시작: 'fire', decide: 'crown', echo: 'wait', duel: 'melee', 물난리: 'flood', 지진: 'quake', dispute: 'rumor', 역병: 'plague', 발명: 'know', 불: 'fire', 날씨: 'food', 도시: 'flag', 도읍: 'crown', 분열: 'betray', defect: 'flag', 길: 'trade', exile: 'flee', 나랏빚: 'gold', 파산: 'gold', 반란: 'fire', 정치: 'crown', 건물: 'factory', omen: 'rumor', march: 'army', captive: 'ring', 멸망: 'skull', fall: 'skull', break: 'betray', ledger: 'grudge', foe: 'grudge', free: 'flag', sea: 'ship', exec: 'skull', 시대: 'star', 부활: 'flag', revive: 'flag', 흉년: 'famine', 패권: 'crown', 황금기: 'festival', house: 'heart', sanction: 'trade', clash: 'melee', 매연: 'smog', 화산: 'volcano', 운석: 'meteor', will: 'crown', 통일: 'crown' });
  const licon = e => icon(e.origin ? 'wait' : LI[e.k] || (e.big > 1 ? 'star' : 'flag'));
  function news() {
    const m = me(), l = S().log || []; let a = []; for (let i = l.length - 1; i >= 0 && a.length < 5; i--) { const e = l[i]; if (e.big || !m || !e.n || !e.n.length || e.n.includes(m.id)) a.push(e); }
    E.news.replaceChildren(...(a.length ? a.map((e, i) => h('span', { cls: 'nl' + (e.big > 1 ? ' big' : '') + (i ? '' : ' first') }, licon(e), h('span', { cls: 't' }, e.t))) : [h('span', { cls: 'nl' }, h('span', { cls: 't' }, '아직 조용해요. 사람들이 움막을 짓고 있어요.'))]));
    const bt = E.news.getBoundingClientRect().bottom - 3; while (bt > 0 && E.news.children.length > 1 && E.news.lastChild.getBoundingClientRect().bottom > bt) E.news.lastChild.remove(); // 반쯤 잘린 줄은 빼기
  }
  /* 띠 싸움: 게임을 멈추지 않고 지도 위에 8초. 카드·창이 떠 있거나 멈춤일 때는 시간을 세지 않음 */
  let sk = null;
  const skOff = () => { if (!sk) return; wipe(sk.el); sk = null; document.body.classList.remove('sk'); };
  function skirmTick(dt) {
    const s = S(), z = s.player >= 0 && s.clock?.mode !== 'gap' && !s.over ? (s.skirm || [])[0] : null; if (!z || sk && sk.id !== z.id) skOff(); if (!z) return; if (!sk) skShow(z); sk.el.style.visibility = E.sheet ? 'hidden' : ''; if (E.sheet || !speed) return;
    sk.t -= dt; sk.bar.style.transform = `scaleX(${Math.max(0, sk.t / 8)})`; if (sk.t <= 0) skLeave(z.id);
  }
  function skShow(z) {
    const q = z.req, mine = q.att === S().player; let ch = .5; try { ch = ISLE.People.preview(q).chance; } catch (e) { } if (!Number.isFinite(ch)) ch = .5; if (ch > 1) ch /= 100; const v = Math.round((mine ? ch : 1 - ch) * 100), foe = foeOf(q, mine ? 'def' : 'att'), bar = h('i'); if (E.ban) E.ban.remove();
    const el = h('div', { id: 'skirm', cls: 'px', role: 'status' }, h('div', { cls: 'row' }, icon('war', 32), h('div', { cls: 'grow' }, h('b', {}, q.title || '작은 싸움'), h('p', {}, typeof q.reason === 'string' && q.reason ? q.reason : `${foe?.name || '낯선 무리'}과의 싸움이에요.`)), h('div', { cls: 'pw', 'aria-label': `우리가 이길 힘 ${v}` }, h('b', { cls: 'num' }, v + '%'), h('small', {}, '이길 확률'))),
      h('div', { cls: 'cmds' }, h('button', { cls: 'btn pale', id: 'skleave', on: () => skLeave(z.id) }, '장수에게 맡긴다'), h('button', { cls: 'btn red', id: 'sktake', on: () => skTake(z.id) }, icon('melee'), '직접 나선다')), h('div', { cls: 'left' }, bar));
    el.style.top = E.top.offsetHeight + 10 + 'px'; E.hud.append(el); document.body.classList.add('sk'); sk = { id: z.id, t: 8, el, bar }; Sound.play('card');
  }
  function skLeave(id) { skOff(); let x; try { x = ISLE.People.leaveSkirm(id); } catch (e) { console.error('맡긴 싸움', e); S().skirm = (S().skirm || []).filter(z => z.id !== id); } if (x?.ok) { Sound.play(x.win ? 'good' : 'bad'); toast(x.msg); } hud(); save(); }
  function skTake(id) { skOff(); let x; try { x = ISLE.People.takeSkirm(id); } catch (e) { console.error('나선 싸움', e); } if (!x?.ok) return toast(x?.msg || '이미 끝난 싸움이에요.'); closeSheet(); const q = S().battles.find(z => z === x.req || z.id === x.req?.id); q ? fight(q, S().player === q.att ? 'att' : 'def', false) : pump(); }
  ISLE.on('ruler-end', d => { const s = S(); for (const i of [d.old, d.heir]) { const p = per(i), n = p && nat(p.nation); if (p && n) try { ISLE.ART?.faceSlot?.(p, n.era, s.year - p.born, s); } catch (e) { } } }); // 왕 얼굴은 바뀔 때마다 적어 둠
  ISLE.on('echo', d => { // 고른 일이 돌아옴: 지도 위 작은 알림
    if (!inTick || mode !== 'game' || !E.hud || sk || S().clock?.mode === 'gap') return; const o = d.origin; if (E.ban) E.ban.remove(); E.ban = h('div', { id: 'ban', cls: 'px echo', role: 'status' }, icon(d.small ? 'heart' : 'wait', 32), h('span', {}, h('small', {}, d.small ? d.head || '섬 어딘가에서' : o ? `${oldPick(o)}, ‘${o.pick}’` : '옛일이 돌아왔어요'), d.t)); E.ban.style.top = E.top.offsetHeight + 12 + 'px'; E.hud.append(E.ban); const x = E.ban; setTimeout(() => x.remove(), 6500); Sound.play('page');
  });
  function banner() { // 새로 생긴 큰일을 지도 위에 잠깐
    const l = S().log || [], t = l[l.length - 1]; if (seenLog === null) { seenLog = t; return; } if (t === seenLog) return; const i = l.lastIndexOf(seenLog), fresh = i < 0 ? l.slice(-6) : l.slice(i + 1); seenLog = t; if (S().clock?.mode === 'gap') return;
    const m = me(), b = fresh.filter(e => e.big > 1 && (!m || !e.n?.length || e.n.includes(m.id))).pop(); if (!b) return;
    if (sk) return; if (E.ban) E.ban.remove(); E.ban = h('div', { id: 'ban', cls: 'px', role: 'status' }, licon(b), h('span', {}, b.t)); E.ban.style.top = E.top.offsetHeight + 12 + 'px'; E.hud.append(E.ban); const x = E.ban; setTimeout(() => x.remove(), 5200);
    Sound.play(b.k === 'war' || b.k === 'betray' ? 'war' : b.k === 'era' || b.k === '시대' ? 'era' : 'bell');
  }
  function tap(o) {
    if (mode !== 'game' || E.modal || !o) return; if (E.chip) E.chip.remove(); const s = S(); let t, sub, go, ic, gt = '보기', olds = null;
    const st = o.sight && (typeof o.sight === 'object' ? o.sight : (s.sights || []).find(z => z.id === o.sight));
    if (st) { let q; try { q = ISLE.Events.tapSight(st.id); } catch (e) { console.error('작은 일', e); } if (q && q.t) { Sound.play(q.gift ? 'coin' : 'lift'); const g = q.gift && String(q.gift), b = h('div', { cls: 'bub px', role: 'status' }, h('p', {}, q.t), g ? h('span', { cls: 'gain' }, icon(HI[g] || 'gift'), g, icon('up')) : null); E.hud.append(b); const W = mapEl.getBoundingClientRect(), bw = b.offsetWidth, x = Math.max(10, Math.min(W.width - bw - 10, lastP.x - bw / 2)); let y = lastP.y - b.offsetHeight - 26; const below = y < W.top + 8; if (below) y = lastP.y + 30; b.classList.toggle('below', below); b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.setProperty('--ax', Math.max(14, Math.min(bw - 26, lastP.x - x - 6)) + 'px'); setTimeout(() => b.remove(), 4200); hud(); } return; }
    const obj = (v, l) => v && typeof v === 'object' ? v : v != null && v !== -1 && v !== false ? l.find(x => x.id === v) : null;
    const city = obj(o.city, s.cities), army = obj(o.army, s.armies || []), mark = obj(o.mark, s.marks || []); let n = obj(o.nation, s.nations);
    if (army) { n = nat(army.nation); const hd = per(army.heroes?.[0]); t = J(n.name, '의', '의') + ' 군대'; sub = (hd ? hd.name + ' 이끎, ' : '') + '병사 ' + num(army.troops); ic = icon('army', 24); go = hd ? () => open(vPerson, hd.id) : () => open(vNation, n.id); gt = '대장 보기'; }
    else if (city) { n = nat(city.nation); t = city.name + (city.capital ? ' (수도)' : ''); sub = city.ruined ? '지금은 아무도 살지 않는 터' : (n ? n.name + ', ' : '') + '사람 ' + num(city.pop); ic = n ? emblem(n, 24) : icon('flag', 24); go = n && !city.ruined && (() => open(vNation, n.id)); gt = '나라 보기'; olds = (s.marks || []).filter(k => Math.hypot(k.x - city.x, k.y - city.y) < 2.5).sort((a, b) => b.y0 - a.y0); }
    else if (mark) return sign(mark);
    else if (n) { t = n.name; sub = n.gov + ', ' + ISLE.ERAS[n.era]; ic = emblem(n, 24); go = () => open(vNation, n.id); } else { E.chip = null; return; }
    E.chip = h('div', { id: 'chip', cls: 'px' }, ic, h('div', { cls: 'grow' }, h('b', {}, t), h('p', {}, sub)), go ? h('button', { cls: 'btn', on: () => { E.chip.remove(); closeSheet(); go(); } }, gt) : null, olds?.length ? h('button', { cls: 'btn pale', id: 'olds', 'aria-label': `이곳의 옛일 ${olds.length}가지`, on: () => { E.chip.remove(); sign(olds[0], olds, 0); } }, icon('tomb'), '옛일') : null);
    E.hud.append(E.chip); E.chip.style.bottom = (wide() ? 14 : E.low.offsetHeight + 12) + 'px'; const c = E.chip; setTimeout(() => c.remove(), 6000); if (n) { sel = n.id; ISLE.MapView?.select?.(n.id); }
  }

  function sign(k, L, at) { // 나무 팻말: 언제, 무슨 일, 누가, 몇 년 전
    const s = S(), ago = Math.max(0, Math.round(s.year - k.y0)), K = { battle: ['melee', '싸움터'], ruin: ['skull', '빈 터'], tomb: ['tomb', '무덤'], monument: ['star', '기림돌'], wreck: ['ship', '부서진 배'], burnt: ['fire', '불탄 자리'] }[k.kind] || ['flag', '흔적']; let hd = K[1], tx = String(k.t || '').replace(/^(기원전 )?\d+년(에|의|,)? ?/, ''), m = /^(.+?) 싸움터\. ?(.*)$/.exec(tx);
    if (k.kind === 'battle' && m) { hd = m[1] + ' 싸움'; tx = m[2]; const f = (s.flags?.uiFell || []).filter(q => q.c === m[1] && Math.abs(q.y - k.y0) <= 1).pop(); tx = (tx ? tx.replace(/\.?$/, '. ') : '') + (f ? `${J(f.t, '이', '가')} 쓰러진 자리.` : ''); }
    E.chip = h('div', { id: 'chip', cls: 'sign' }, icon(K[0], 32), h('div', { cls: 'grow' }, h('b', {}, `${Y(k.y0)}, ${hd}`), h('p', {}, tx), h('p', { cls: 'ago' }, ago ? `${ago.toLocaleString('ko')}년 전` : '바로 올해')), L && L.length > 1 ? h('button', { cls: 'btn pale', id: 'older', on: () => { const j = (at + 1) % L.length; E.chip.remove(); sign(L[j], L, j); } }, `${at + 1}/${L.length}`, icon('play')) : null); E.hud.append(E.chip); E.chip.style.bottom = (wide() ? 14 : E.low.offsetHeight + 12) + 'px'; const c = E.chip; Sound.play('page'); setTimeout(() => c.remove(), 7000);
  }

  /* ───────── 아래 판(창) ───────── */
  function open(view, arg) {
    nav.push({ view, arg, y: 0 }); if (E.chip) E.chip.remove();
    if (!E.sheet) {
      E.shade = h('div', { id: 'shade' }); E.shade.addEventListener('click', closeSheet); E.sh = h('div', { cls: 'head' }); E.sb = h('div', { cls: 'body' }); E.sheet = h('section', { id: 'sheet', cls: 'px', role: 'dialog' }, E.sh, E.sb); uiEl.append(E.shade, E.sheet); const B = E.sb, X = E.sheet; B.addEventListener('scroll', () => more(B, X), { passive: true });
      let y0 = 0, dy = 0, on = false; E.sh.addEventListener('pointerdown', e => { if (e.target.closest('button') || wide()) return; on = true; y0 = e.clientY; dy = 0; E.sh.setPointerCapture(e.pointerId); });
      E.sh.addEventListener('pointermove', e => { if (on) { dy = Math.max(0, e.clientY - y0); E.sheet.style.transform = `translateY(${dy}px)`; } }); const up = () => { if (!on) return; on = false; if (dy > 90) closeSheet(); else E.sheet.style.transform = ''; }; E.sh.addEventListener('pointerup', up); E.sh.addEventListener('pointercancel', up);
    } else if (nav.length > 1) nav[nav.length - 2].y = E.sb.scrollTop;
    drawSheet(0);
  }
  const more = (b, box) => box.classList.toggle('more', b.scrollHeight - b.clientHeight - b.scrollTop > 14); // 아래에 더 있음 표시
  function drawSheet(y) {
    const v = nav[nav.length - 1]; if (!v || !E.sheet) return; const r = v.view(v.arg); if (!r) return back();
    const hk = r.t + nav.length; if (E.sheet.hk !== hk) { E.sheet.hk = hk; E.sheet.setAttribute('aria-label', r.t); E.sh.replaceChildren(...[nav.length > 1 ? h('button', { cls: 'btn pale', on: back }, '뒤로') : null, r.i, h('h2', { cls: 'grow' }, r.t), h('button', { cls: 'btn pale', id: 'shut', 'aria-label': '닫기', on: closeSheet }, icon('close'))].filter(Boolean)); }
    const old = [...E.sb.childNodes]; E.sb.replaceChildren(); old.forEach(x => x.nodeType === 1 && wipe(x)); add(E.sb, [r.b]); E.sb.scrollTop = y; more(E.sb, E.sheet); const c = E.sb.querySelector('.tree'); if (c && !v.cen) { v.cen = 1; c.scrollLeft = (c.scrollWidth - c.clientWidth) / 2; }
  }
  const redraw = () => { if (E.sheet) { const t = E.sb.querySelector('.tree')?.scrollLeft, k = E.sb.querySelector('.tabs')?.scrollLeft; drawSheet(E.sb.scrollTop); if (t && E.sb.querySelector('.tree')) E.sb.querySelector('.tree').scrollLeft = t; if (k && E.sb.querySelector('.tabs')) E.sb.querySelector('.tabs').scrollLeft = k; } };
  function back() { nav.pop(); if (!nav.length) return closeSheet(); drawSheet(nav[nav.length - 1].y); }
  function closeSheet() { nav = []; if (E.sheet) { wipe(E.sheet); E.shade.remove(); } E.sheet = E.shade = E.sh = E.sb = null; }
  function closeAll() { closeSheet(); closeModal(); if (E.era) { E.era.remove(); E.era = null; } eraQ = null; wipe(E.book), E.book = null; if (E.chip) E.chip.remove(); skOff(); gapOff(); }
  const tabs = (l, cur, f, all) => h('div', { cls: 'tabs' + (all ? ' all' : '') }, l.map(([k, t, i]) => h('button', { cls: 'btn pale', 'aria-pressed': String(k === cur), on: () => f(k) }, i, t)));
  const facts = l => h('div', { cls: 'facts' }, l.map(([i, t, v]) => h('div', {}, h('b', { cls: 'num' }, v), h('span', {}, icon(i), t))));
  const link = (img, t, sub, f, end) => h('button', { cls: 'item', on: f }, img, h('span', { cls: 'grow' }, h('b', {}, t), sub ? h('p', {}, sub) : null), end);
  const likeW = v => v > 60 ? '아주 가까움' : v > 20 ? '좋음' : v > -20 ? '그저 그럼' : v > -60 ? '나쁨' : '아주 나쁨';
  const feel = v => h('div', { cls: 'feel', role: 'img', 'aria-label': '사이 ' + Math.round(v) }, h('i', { css: v >= 0 ? `left:50%;width:${v / 2}%;background:var(--green)` : `right:50%;width:${-v / 2}%;background:var(--red)` }));

  function vNations() {
    const m = me(), l = S().nations.slice().sort((a, b) => b.alive - a.alive || (b.land || 0) - (a.land || 0));
    return { t: '섬의 나라들', b: l.map(n => { const st = m && n !== m && n.alive ? rel(m.id, n.id).state : null; return link(emblem(n, 48), n.name, n.alive ? `${n.gov}, ${ISLE.ERAS[n.era]}, 사람 ${num(n.pop)}` + (n.vassalOf >= 0 && nat(n.vassalOf) ? `, ${nat(n.vassalOf).name}의 속국` : '') : '사라진 나라' + (n.died != null ? ` (${Y(n.died)})` : ''), () => { open(vNation, n.id); if (n.alive) see(n); }, st ? h('span', { cls: 'tag ' + st }, RS[st][0]) : n === m ? h('span', { cls: 'tag' }, '우리') : null); }) };
  }
  function doOrder(k, v) { let r; try { r = ISLE.World.order(k, v); } catch (e) { console.error(e); r = { ok: false, msg: '지금은 할 수 없어요.' }; } r = r || { ok: false }; Sound.play(r.ok ? (k === 'war' ? 'war' : 'good') : 'bad'); toast(r.msg || (r.ok ? '그렇게 하기로 했어요.' : '지금은 할 수 없어요.')); hud(); redraw(); pump(); }
  const CMD = { war: ['war', '전쟁 선포', '정말 전쟁을 할까요?', '군대가 움직이고 사람들이 다쳐요. 원한은 오래 남아요.'], peace: ['peace', '화해하기'], trade: ['trade', '장사 트기'], ally: ['ally', '동맹 맺기'], break: ['betray', '동맹 깨기', '정말 동맹을 깰까요?', '다른 나라들도 우리를 덜 믿게 돼요.'], vassal: ['vassal', '속국 되라 하기'], free: ['vassal', '속국 풀어 주기'], gift: ['gift', '선물 보내기'], marry: ['heart', '혼인 맺기'], spy: ['spy', '몰래 살피기'] };
  const SHORT = { ally: '동맹', trade: '장사', gift: '선물', marry: '혼인', spy: '살피기', vassal: '속국', free: '풀어 주기', break: '동맹 깨기', peace: '화해' };
  function whyNot(k, v) { // 못 하는 까닭 한 줄(할 수 있으면 빈 글)
    let c; try { c = ISLE.World.canOrder?.(k, v); } catch (e) { return ''; } if (!c || c.ok) return ''; const m = c.msg || '', y = me()?.cd?.[k]; if (y > S().year) return `${Math.max(1, Math.ceil(y - S().year))}년 뒤에 다시`;
    if (/세월/.test(m)) return '세월이 흐르는 중'; if (/떠돌며/.test(m)) return '움막부터 지어야 해요'; if (/곡식/.test(m)) return '곡식이 모자라요'; if (/돈|금고/.test(m)) return '돈이 모자라요'; if (/이미 있/.test(m)) return '이미 있어요'; if (/바닷가/.test(m)) return '바닷가만 돼요'; const t = /^(.+?)[을를] 먼저 알아야/.exec(m); return t ? t[1] + ' 먼저' : m;
  }
  const act = (k, v, i, t, w) => h('button', { cls: 'btn pale' + (w ? ' off' : ''), 'data-w': k, 'aria-disabled': w ? 'true' : null, on: () => w ? toast(`지금은 할 수 없어요. ${w}`) : doOrder(k, v) }, icon(i), h('span', {}, t, w ? h('small', {}, w) : null));
  function brief(t) { // 단추 안에 들어갈 짧은 까닭(누르면 긴 까닭)
    const y = /(\d+년 뒤에 다시)/.exec(t); if (y) return y[1]; if (t.length <= 11) return t; const m = /돈이 (\d+) 모자/.exec(t); if (m) return `돈 ${m[1]} 모자람`;
    for (const [q, a] of [[/속국/, '우리 속국이에요'], [/약속/, '약속한 때까지'], [/사이가 나빠/, '사이가 나빠요'], [/젊은이/, '짝이 없어요'], [/싸우는 동안|이미 싸우/, '싸우는 중'], [/병사/, '병사 모자람'], [/이끌 사람|장수/, '대장이 없어요'], [/바다|뱃길|칸|길이/, '너무 멀어요'], [/세월/, '세월이 흐르는 중']]) if (q.test(t)) return a; return '누르면 까닭';
  }
  function vNation(id) {
    const n = nat(id), s = S(); if (!n) return null; const m = me(), r = per(n.ruler), mine = m === n, b = [];
    if (r) b.push(link(face(r, 48), rtitle(n) + ' ' + pname(r), `${age(r)}, ${r.trait}`, () => open(vPerson, r.id)));
    if (!n.alive) b.push(h('p', { cls: 'note' }, `${n.died != null ? Y(n.died) + '에 ' : ''}사라졌어요. 하지만 이름을 기억하는 사람이 남아 있어요.`));
    else {
      if (n.want?.t) b.push(h('p', { cls: 'want' }, h('b', { cls: 'tag' }, '바라는 것'), n.want.t));
      if (mine && n.camp) b.push(h('button', { cls: 'btn green fill', 'data-w': 'settle', on: () => doOrder('settle') }, icon('flag'), '여기에 첫 움막 짓기'));
      if (m && !mine) {
        const R = rel(m.id, n.id); let why = []; try { why = ISLE.People?.whyRel?.(m.id, n.id) || []; } catch (e) { } if (!why.length) why = (R.why || []).slice(-3).map(w => w.t); why = why.map(w => typeof w === 'string' ? w : w.t).slice(0, 3);
        b.push(h('div', { cls: 'row relrow' }, h('b', {}, '우리와'), h('span', { cls: 'tag ' + R.state }, RS[R.state]?.[0] || R.state), h('span', {}, likeW(R.like)), h('span', { cls: 'muted' }, '믿음 ' + Math.round(R.trust))), feel(R.like), h('ul', { cls: 'why' }, (why.length ? why : ['아직 서로 잘 몰라요.']).map(t => h('li', {}, t))));
        const c = R.state === 'war' ? ['peace', 'spy'] : [R.state === 'ally' ? 'break' : 'ally', R.state === 'peace' ? 'trade' : null, 'gift', 'marry', 'spy', n.vassalOf === m.id ? 'free' : 'vassal', R.state === 'ally' ? null : 'war'].filter(Boolean);
        if (s.clock?.mode === 'gap') b.push(h('p', { cls: 'note' }, '세월이 흐르는 동안에는 남긴 뜻대로 움직여요.'));
        const cd = s.flags?.ppl?.cd || {}, wy = k => { if (s.clock?.mode === 'gap') return '세월이 흐르는 중'; const t = cd['cd_' + k + n.id]; if (!ISLE.People?.canOrder && t > s.year) return `${Math.max(1, Math.ceil(t - s.year))}년 뒤에 다시`; let co = null; try { co = ISLE.People?.canOrder?.(s, k, n.id); } catch (e) { } if (co) return co.ok ? '' : String(co.why || co.msg || '지금은 안 돼요'); if (k === 'gift' && (m.gold || 0) < 10) return `돈 ${Math.ceil(10 - m.gold)} 모자람`; if (k === 'war' && s.year < R.truce) return `${Y(R.truce)}까지 약속`; if (k === 'marry' && R.like < -5 || k === 'trade' && R.like <= -6) return '사이가 나빠요'; return ''; };
        b.push(h('div', { cls: 'cmds dip' }, c.map(k => { const w = wy(k); return h('button', { cls: 'btn' + (k === 'war' ? ' red' : '') + (w ? ' off' : ''), 'data-o': k, 'aria-disabled': w ? 'true' : null, 'aria-label': CMD[k][1] + (w ? ', ' + w : ''), on: () => { if (w) { toast(`지금은 할 수 없어요. ${w}`); return; } CMD[k][2] ? ask(CMD[k][2], CMD[k][3], CMD[k][1], () => doOrder(k, n.id)) : doOrder(k, n.id); } }, icon(CMD[k][0]), h('span', {}, SHORT[k] || CMD[k][1], w ? h('small', {}, k === 'war' && w.length < 30 ? w : brief(w)) : null)); })));
      }
      if (mine) b.push(h('h3', {}, '무엇에 힘쓸까요?'), h('div', { cls: 'cmds three' }, POL.map(([k, t, i]) => h('button', { cls: 'btn pale', 'data-p': k, 'aria-pressed': String(n.policy === k), on: () => doOrder('policy', k) }, icon(i), t))), nowWork(n));
      b.push(h('h3', {}, '나라 살림'), facts([['pop', '사람', num(n.pop)], ['flag', '땅', num(n.land) + '칸'], ['army', '군대', num(n.army)], ['food', '식량', num(n.food)], ['gold', '돈', money(n.gold)], ['know', '학문', num(n.know)], ['culture', '문화', num(n.culture)], ['happy', '행복', Math.round(n.happy)], ['ring', '뭉침', Math.round(n.unity)]]),
        h('p', { cls: 'muted sm' }, `${n.gov}, ${ISLE.ERAS[n.era]} 시대, ${n.trait}` + (n.faith ? `, 믿음 ${n.faith}` : '')));
      const o = s.nations.filter(x => x.alive && x !== n && x !== m);
      if (o.length) b.push(h('h3', {}, '다른 나라와의 사이'), o.map(x => { const R = rel(n.id, x.id); return link(emblem(x, 24), x.name, (R.why || []).length ? R.why[R.why.length - 1].t : likeW(R.like), () => open(vNation, x.id), h('span', { cls: 'tag ' + R.state }, RS[R.state]?.[0] || '')); }));
      const T = (n.techs || []).slice(-8).reverse().map(t => ISLE.World.techName?.(t)).filter(Boolean); if (T.length) b.push(h('h3', {}, '요즘 알아낸 것'), h('div', { cls: 'wrap' }, T.map(t => h('span', { cls: 'tag' }, t))));
    }
    const pp = (s.people || []).filter(p => p.nation === n.id && p.died == null && (p.general || p.ruler)); if (pp.length) b.push(h('h3', {}, '사람들'), pp.slice(0, 8).map(prow));
    const o = hou(n.house); if (o) b.push(link(emblem(n, 48), o.name + ' 가문', o.motto, () => open(vHouse, o.id)));
    const ev = logs(1, e => e.n?.includes(n.id)).slice(-8).reverse(); if (ev.length) b.push(h('h3', {}, '지난 큰일'), hist(ev)); return { t: n.name, i: emblem(n, 24), b };
  }
  const BUILD = [['temple', '사당 짓기', 'culture'], ['univ', '배움터 짓기', 'know'], ['market', '장터 짓기', 'trade'], ['harbor', '항구 짓기', 'ship'], ['palace', '궁궐 짓기', 'crown']];
  function nowWork(n) {
    let st = null, wy = []; try { st = ISLE.World.studying?.(n); wy = ISLE.World.why?.(S(), n.id) || []; } catch (e) { }
    const pc = st ? +st.pct || 0 : 0;
    return [st && st.name && st.name !== '없음' ? h('div', { cls: 'study' }, h('p', {}, h('b', {}, st.name), ' 궁리하는 중'), h('u', {}, h('i', { css: `width:${Math.min(100, pc)}%` }))) : null,
      h('h3', {}, '백성에게'), h('div', { cls: 'cmds' }, [['festival', '잔치 열기', 'festival'], ['relief', '곡식 풀기', 'food'], ['found', '새 마을 세우기', 'flag']].map(([k, t, i]) => act(k, undefined, i, t, whyNot(k))), h('button', { cls: 'btn pale', 'data-w': 'build', on: () => open(vBuild) }, icon('factory'), '도시 짓기')),
      wy.length ? [h('h3', {}, '백성의 마음'), h('ul', { cls: 'why' }, wy.slice(0, 4).map(w => h('li', {}, typeof w === 'string' ? w : w.t)))] : null];
  }
  let bC = null;
  function vBuild() {
    const m = me(); if (!m) return null; const l = S().cities.filter(c => c.nation === m.id && !c.ruined), c = l.find(x => x.id === bC) || l.find(x => x.capital) || l[0]; if (!c) return null;
    return { t: '도시 짓기', b: [tabs(l.map(x => [x.id, x.name, x.capital ? icon('crown') : null]), c.id, k => { bC = k; redraw(); }), h('p', {}, `사람 ${num(c.pop)}, 크기 ${c.level}, 성벽 ${['없음', '낮음', '높음', '아주 높음'][c.wall] || c.wall}`), h('div', { cls: 'cmds', css: 'margin-top:10px' }, act('wall', c.id, 'shield', '성벽 쌓기', whyNot('wall', c.id)), BUILD.map(([k, t, i]) => act('build', { city: c.id, kind: k }, i, t, whyNot('build', { city: c.id, kind: k }))), c.capital ? null : act('capital', c.id, 'crown', '수도 옮기기', whyNot('capital', c.id)))] };
  }
  const hist = l => h('ol', { cls: 'hist' }, l.map(e => h('li', {}, h('span', { cls: 'num' }, Y(e.y)), h('span', {}, e.t))));
  const age = p => p.died != null ? `${Y(p.born)}에 나서 ${Y(p.died)}에 떠남` : p.captiveOf >= 0 && nat(p.captiveOf) ? `${nat(p.captiveOf).name}에 붙잡혀 있음` : `${Math.max(0, Math.floor(S().year - p.born))}살`;
  const kid = p => p.died == null && S().year - p.born < 15;
  const prow = p => { const n = nat(p.nation); return link(face(p, 48), pname(p), `${p.ruler && n ? rtitle(n) : kid(p) ? '아이' : ISLE.CLS[p.cls] ? ISLE.clsName(p.cls, n ? n.era : 0) : ''} ${p.level || 1}단계, ${age(p)}` + (p.wounded ? ', 다침' : ''), () => open(vPerson, p.id), p.ruler && p.died == null ? icon('crown') : null); };
  let pT = null;
  function vPeople() {
    const s = S(), al = s.nations.filter(n => n.alive); if (pT !== 'dead' && !al.find(n => n.id === pT)) pT = (me()?.alive ? me() : top())?.id; const l = (s.people || []).filter(p => pT === 'dead' ? p.died != null && (p.ruler || p.nick || (p.kills || 0) > 0) : p.nation === pT && p.died == null).sort((a, b) => pT === 'dead' ? b.died - a.died : (b.ruler ? 1 : 0) - (a.ruler ? 1 : 0) || (b.general ? 1 : 0) - (a.general ? 1 : 0) || b.level - a.level).slice(0, 40);
    return { t: '인물', b: [tabs([...al.map(n => [n.id, n.name, emblem(n, 24)]), ['dead', '떠난 사람', icon('tomb')]], pT, k => { pT = k; redraw(); }), l.length ? l.map(prow) : h('p', { cls: 'note' }, '아직 아무도 없어요.')] };
  }
  function vPerson(id) {
    const p = per(id); if (!p) return { t: '잊힌 사람', b: h('p', { cls: 'note' }, '너무 오래되어 기록이 남지 않았어요.') }; const n = nat(p.nation), o = hou(p.house), st = p.st || {}, b = [];
    b.push(h('div', { cls: 'row' }, face(p, 96), h('div', { cls: 'grow' }, h('p', {}, h('b', {}, n ? n.name : '떠돌이'), p.ruler && n ? ' ' + rtitle(n) : ''), h('p', {}, age(p) + (p.cause ? `, ${p.cause}` : '')), h('p', {}, h('span', { cls: 'tag' }, icon(TRAITS[p.trait] || 'star'), p.trait), ' ', !kid(p) && ISLE.CLS[p.cls] && h('span', { cls: 'tag' }, icon(ISLE.CLS[p.cls].icon), ISLE.clsName(p.cls, n ? n.era : 0))))));
    const q = [p.wish && ['소원', p.wish], p.weak && ['약점', p.weak], (p.kills || 0) > 0 && ['공', `싸움에서 ${p.kills}부대를 물리침`]].filter(Boolean); if (q.length) b.push(h('dl', { cls: 'dl' }, q.map(([a, t]) => [h('dt', {}, a), h('dd', {}, t)])));
    if (st.hp) b.push(h('h3', {}, `솜씨 ${p.level}단계`), [['체력', st.hp, 80], ['공격', st.atk, 40], ['막기', st.def, 40], ['빠르기', st.spd, 40]].map(([t, v, mx]) => h('div', { cls: 'stat' }, h('span', {}, t), h('b', { cls: 'num' }, Math.round(v)), h('u', {}, h('i', { css: `width:${Math.min(100, v / mx * 100)}%` })))));
    const ln = (l, t) => { l = [].concat(l ?? []).map(per).filter(Boolean); return l.map(x => link(face(x, 48), pname(x), t + (x.died != null ? ', 세상을 떠남' : ''), () => open(vPerson, x.id))); };
    const kids = (S().people || []).filter(x => [].concat(x.parent ?? []).includes(p.id)).map(x => x.id), all = [ln(p.parent, '부모'), ln(p.spouse, '짝'), ln(kids, '자식'), ln(p.friends, '친구'), ln(p.foes, '원수')].flat(); if (all.length) b.push(h('h3', {}, '이어진 사람들'), all.slice(0, 14));
    if (S().player >= 0 && p.captiveOf === S().player && p.died == null) { const cp = k => { let r; try { r = ISLE.People.captive(S(), p.id, k); } catch (e) { console.error(e); } r = r || { ok: false, msg: '지금은 할 수 없어요.' }; Sound.play(r.ok ? 'good' : 'bad'); toast(r.msg); hud(); redraw(); };
      b.splice(1, 0, h('h3', {}, '붙잡힌 이 사람을 어떻게 할까요?'), h('div', { cls: 'cmds' }, h('button', { cls: 'btn', on: () => cp('release') }, icon('heart'), '풀어 준다'), h('button', { cls: 'btn', on: () => cp('ransom') }, icon('gold'), '몸값을 받는다'), h('button', { cls: 'btn', on: () => cp('hire') }, icon('flag'), '우리 편으로'), h('button', { cls: 'btn red', on: () => ask(`${J(p.name, '을', '를')} 처형할까요?`, '그 집안과 나라가 오래 기억할 거예요.', '처형한다', () => cp('kill')) }, icon('skull'), '처형한다'))); }
    if (o) b.push(link(show(art('emblem', [n ? n.color : 0, o.crest, 24], 24, 24, colorOf(n).main), 48), o.name + ' 가문 나무', o.motto, () => open(vHouse, o.id))); if (p.hist?.length) b.push(h('h3', {}, '살아온 길'), hist(p.hist.slice(-16))); return { t: pname(p), b };
  }
  function vHouse(id) {
    const o = hou(id); if (!o) return null; const n = nat(o.nation), l = (S().people || []).filter(p => p.house === id), ids = new Set(l.map(p => p.id)), pa = p => [].concat(p.parent ?? []).find(i => ids.has(i)); const roots = l.filter(p => pa(p) == null).sort((a, b) => a.born - b.born);
    const cell = p => h('button', { cls: 'who', 'aria-label': p.name, on: () => open(vPerson, p.id) }, face(p, 48), h('b', {}, p.name), h('small', {}, (p.born < 0 ? '전 ' : '') + Math.abs(Math.floor(p.born)) + (p.ruler ? ' 왕' : '')));
    const node = (p, d) => { const k = d < 12 ? l.filter(x => pa(x) === p.id).sort((a, b) => a.born - b.born) : [], w = [].concat(p.spouse ?? []).map(per).filter(x => x && !(ids.has(x.id) && pa(x) != null))[0]; return h('li', {}, h('div', { cls: 'pair' }, cell(p), w && w.house !== id ? cell(w) : null), k.length ? h('ul', {}, k.map(x => node(x, d + 1))) : null); };
    const kings = l.filter(p => p.ruler).length;
    return { t: o.name + ' 가문', b: [h('div', { cls: 'row' }, show(art('emblem', [n ? n.color : 0, o.crest, 24], 24, 24, colorOf(n).main), 72), h('div', { cls: 'grow' }, h('p', {}, h('b', {}, o.motto || '')), h('p', { cls: 'muted' }, `${n ? n.name : '떠도는 집안'}, 기록에 남은 사람 ${l.length}명` + (kings ? `, 다스린 사람 ${kings}명` : '')))), h('h3', {}, '가문 나무'), l.length ? h('div', { cls: 'tree' }, h('ul', {}, roots.slice(-10).map(p => node(p, 0)))) : h('p', { cls: 'note' }, '기록에 남은 사람이 없어요.'), h('p', { cls: 'muted sm' }, '아주 오래된 사람은 기록에서 사라져요. 옆으로 밀어 볼 수 있어요.')] };
  }
  let lT = '전부', lAll = false; const LK = { 은혜: 'heart', 원한: 'grudge', 약속: 'promise', 빚: 'gold' };
  const LT = (e, w) => { const a = J(w(e.to), '이', '가'), b = w(e.by); return e.k === '약속' ? `${J(b, '이', '가')} ${w(e.to)}에 한 약속` : `${a} ${b}에 ${{ 원한: '품은 원한', 은혜: '입은 은혜', 빚: '진 빚' }[e.k] || e.k}`; };
  function vLedger() {
    const s = S(), m = me(), who = i => nat(i)?.name || '누군가'; let b = [tabs([['전부', '전부'], ['원한', '원한', icon('grudge')], ['은혜', '은혜', icon('heart')], ['약속', '약속', icon('promise')], ['빚', '빚', icon('gold')], ['소문', '소문', icon('rumor')]], lT, k => { lT = k; redraw(); }, true)];
    if (lT === '소문') { let l = []; try { l = (ISLE.People.rumors?.(s) || []).slice(-40).reverse(); } catch (e) { } b.push(l.length ? h('ol', { cls: 'hist' }, l.map(e => h('li', {}, h('span', { cls: 'num' }, Y(e.y)), h('span', {}, e.t, h('small', { cls: 'sure' }, e.sure > .75 ? '거의 틀림없음' : e.sure > .4 ? '반쯤 믿을 만함' : '뜬소문일지도'))))) : h('p', { cls: 'note' }, '아직 떠도는 말이 없어요. 몰래 살피기를 하면 더 많이 들려요.')); return { t: '떠도는 소문', b }; }
    if (m) b.push(h('div', { cls: 'seg' }, h('button', { cls: 'btn pale', 'aria-pressed': String(!lAll), on: () => { lAll = false; redraw(); } }, '우리 일'), h('button', { cls: 'btn pale', 'aria-pressed': String(lAll), on: () => { lAll = true; redraw(); } }, '섬 전체')));
    const l = (s.ledger || []).filter(e => (lT === '전부' || e.k === lT) && (!m || (lAll ? !e.known?.length || e.known.includes(m.id) || e.by === m.id || e.to === m.id : e.by === m.id || e.to === m.id))).sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || b.w - a.w || b.y - a.y).slice(0, 60);
    b.push(l.length ? l.map(e => h('div', { cls: 'item led' + (e.done ? ' done' : '') }, icon(LK[e.k] || 'book', 24), h('span', { cls: 'grow' }, h('b', {}, LT(e, who)), h('p', { cls: 'tx' }, ISLE.People?.ledgerText?.(s, e) || e.t), h('p', {}, `${Y(e.y)}, ${e.k}` + (e.done ? ', 갚음' : e.w >= 7 ? ', 아주 깊음' : e.w >= 4 ? ', 깊음' : ''))))) : h('p', { cls: 'note' }, '아직 적힌 것이 없어요. 돕거나 해친 일은 몇 대가 지나도 여기에 남아요.')); return { t: '원한과 약속 장부', b };
  }
  /* 바깥세상 */
  let isle = null, crew = 1;
  function vOut() {
    const s = S(), m = me(), w = Math.min(wide() ? 350 : innerWidth - 34, 420), hh = Math.round(w * .92), k = 3, cv = blank(Math.round(w / k), Math.round(hh / k)), x = cv.getContext('2d', { willReadFrequently: true }), W = cv.width, H = cv.height;
    x.fillStyle = '#2f7780'; x.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 4) for (let i = (y * 7) % 11; i < W; i += 11) { x.fillStyle = (i + y) % 3 ? '#3b868d' : '#27676f'; x.fillRect(i, y, 4, 1); }
    x.fillStyle = 'rgba(191,227,220,.25)'; for (let i = 0; i < W; i += 4) x.fillRect(i, H >> 1, 2, 1); for (let i = 0; i < H; i += 4) x.fillRect(W >> 1, i, 1, 2);
    const PP = {}; (s.isles || []).forEach(i => { let a = Math.atan2(i.y, i.x), d = Math.max(.74, Math.hypot(i.x, i.y)), X, YY, g = 0; do { X = Math.max(-1, Math.min(1, Math.cos(a) * d)); YY = Math.max(-1, Math.min(1, Math.sin(a) * d)); a += .16; d = Math.min(1.25, d + .035); } while (g++ < 40 && Object.values(PP).some(q => Math.abs(q[0] - X) < .36 && Math.abs(q[1] - YY) < .3)); PP[i.id] = [X, YY]; }); const px = i => Math.round(W / 2 + PP[i.id][0] * W * .41), py = i => Math.round(H / 2 + PP[i.id][1] * H * .39);
    const land = (cx, cy, r, c, sd) => { const R = ISLE.rng(sd * 77 + 5), a = Array.from({ length: 12 }, () => .7 + R() * .45); for (const [g, col] of [[2.5, '#6fb3ab'], [1.2, '#e4cf96'], [0, c]]) { x.fillStyle = col; for (let y = -r - 4; y <= r + 4; y++) for (let i = -r - 5; i <= r + 5; i++) { const t = (Math.atan2(y * 1.25, i) / 6.2832 + 1) % 1 * 12, q = a[t | 0] * (1 - t % 1) + a[((t | 0) + 1) % 12] * (t % 1); if (Math.hypot(i, y * 1.25) < r * q + g) x.fillRect(cx + i, cy + y, 1, 1); } } };
    const home = blank(ISLE.W, ISLE.H), hx = home.getContext('2d', { willReadFrequently: true }); for (let i = 0; i < ISLE.W * ISLE.H; i++) { const t = s.terrain[i]; if (t < 2) continue; const o = s.owner[i]; hx.fillStyle = t === 10 ? '#cfe6e4' : o >= 0 && nat(o) ? colorOf(nat(o)).main : t === 2 ? '#e4cf96' : t === 4 ? '#3f7038' : '#6d9a4c'; hx.fillRect(i % ISLE.W, i / ISLE.W | 0, 1, 1); } x.imageSmoothingEnabled = false; x.drawImage(home, (W >> 1) - 14, (H >> 1) - 16, 28, 33);
    (s.isles || []).forEach(i => { if (i.found) land(px(i), py(i), 4 + Math.min(5, Math.round((i.size || 1) * 1.5)), i.owner >= 0 && nat(i.owner) ? colorOf(nat(i.owner)).main : i.kind === '빈섬' ? '#6d9a4c' : i.kind === '제국' ? '#8d5f17' : '#a08a4e', i.id + 1); else { x.fillStyle = '#5f9da1'; [[-5, 0, 11], [-3, -2, 7], [-4, 2, 8]].forEach(([a, b2, c]) => x.fillRect(px(i) + a, py(i) + b2, c, 1)); } });
    const box = h('div', { cls: 'sea', css: `width:${W * k}px;height:${H * k}px` }, show(cv, W * k)); box.firstChild.style.width = W * k + 'px'; box.firstChild.style.height = H * k + 'px';
    (s.voyages || []).forEach(v => { const i = (s.isles || []).find(z => z.id === v.isle), n = nat(v.nation); if (!n || i && !i.found && m && v.nation !== m.id) return; const f = Math.max(0, Math.min(1, (s.year - v.leave) / Math.max(.1, v.back - v.leave))), g = f < .5 ? f * 2 : 2 - f * 2, tx = i ? px(i) : W * .85, ty = i ? py(i) : H * .15; const e = show(art('ship', [n.era, n.color], 16, 16), 32, 'boat'); e.style.left = (W / 2 + (tx - W / 2) * (.22 + g * .6)) * k + 'px'; e.style.top = (H / 2 + (ty - H / 2) * (.22 + g * .6)) * k + 'px'; box.append(e); });
    (s.isles || []).forEach(i => { const L = i.found ? i.name : '?'; box.append(h('button', { cls: 'isleb' + (isle === i.id ? ' on' : ''), css: `left:${Math.max(34, Math.min(W * k - 34, px(i) * k))}px;top:${Math.min(H * k - 26, py(i) * k + 6)}px`, 'aria-label': i.found ? i.name : '안개 낀 바다', on: () => { isle = i.id; redraw(); } }, h('span', {}, L))); });
    const i = (s.isles || []).find(z => z.id === isle), b = [box]; const send = id => { let r; try { r = ISLE.Outside.send(id, crew); } catch (e) { console.error(e); } r = r || { ok: false, msg: '지금은 배를 보낼 수 없어요.' }; Sound.play(r.ok ? 'good' : 'bad'); toast(r.msg); redraw(); hud(); };
    if (i) b.push(h('h3', {}, i.found ? i.name : '안개 낀 바다'), h('p', {}, i.found ? `${i.kind === '빈섬' ? '사람이 살지 않는 섬' : i.kind === '부족' ? '작은 부족이 사는 섬' : i.kind === '제국' ? '바다 건너 큰 제국' : '다른 나라가 사는 섬'}` + (i.owner >= 0 && nat(i.owner) ? `, 지금은 ${nat(i.owner).name} 땅` : '') + (i.pop ? `, 사람 ${num(i.pop)}` : '') + (i.goods ? `, 나는 것 ${[].concat(i.goods).join(', ')}` : '') : '무엇이 있는지 아무도 몰라요. 배를 모르는 바다로 보내면 찾을지도 몰라요. 돌아오지 못할 수도 있어요.')); else b.push(h('p', { cls: 'note' }, '섬을 누르면 자세히 볼 수 있어요. 안개 낀 곳은 아직 아무도 가 보지 못했어요.'));
    if (m) b.push(h('h3', {}, '배 보내기'), h('div', { cls: 'seg' }, [[1, '작은 배'], [2, '배 여러 척'], [3, '큰 배 무리']].map(([v, t]) => h('button', { cls: 'btn pale', 'aria-pressed': String(crew === v), on: () => { crew = v; redraw(); } }, t))), h('div', { cls: 'cmds sail' }, [[i ? i.id : null, 'send', 'btn blue', 'ship', '여기로 보내기'], [null, 'sea', 'btn', 'flag', '모르는 바다로']].map(([id, k, c, ic, t]) => {
      let q = null; try { q = ISLE.Outside.can(s, id, crew); } catch (e) { } const w = k === 'sea' && !(s.isles || []).some(z => !z.found) ? '섬을 다 찾았어요' : k === 'send' && !i ? '섬을 먼저 골라요' : k === 'send' && !i.found ? '아직 모르는 섬이에요' : q && !q.ok ? String(q.msg || '지금은 못 가요').replace(/\.$/, '') : '';
      return h('button', { cls: c + (w ? ' off' : ''), id: k, 'aria-disabled': w ? 'true' : null, on: () => w ? toast(w + '.') : send(id) }, icon(ic), h('span', {}, t, h('small', {}, w || (q && q.cost ? `${q.unit || '돈'} ${num(q.cost)}` + (q.years ? `, ${q.years < 1 ? '한 해 안' : Math.round(q.years) + '년쯤'}` : '') : ''))));
    })));
    const mv = (s.voyages || []).filter(v => !m || v.nation === m.id); if (mv.length) b.push(h('h3', {}, '바다에 나간 배'), mv.map(v => { const z = (s.isles || []).find(q => q.id === v.isle); return h('div', { cls: 'item' }, emblem(nat(v.nation), 24), h('span', { cls: 'grow' }, h('b', {}, z && z.found ? z.name + ' 쪽' : '모르는 바다'), h('p', {}, `${Y(v.leave)}에 떠남, ${Y(v.back)}쯤 돌아올 예정`))); }));
    return { t: '바깥세상', b };
  }
  let nT = 'big';
  function vNews() { const m = me(), f = nT === 'big' ? logs(1) : nT === 'me' ? logs(0, e => e.n?.includes(m.id)) : logs(0), l = f.slice(-80).reverse(); return { t: '소식', b: [tabs([['big', '큰일만'], m && ['me', '우리 나라'], ['all', '전부']].filter(Boolean), nT, k => { nT = k; redraw(); }), l.length ? h('ol', { cls: 'hist' }, l.map(e => h('li', {}, h('span', { cls: 'num' }, Y(e.y)), h('span', {}, e.k === 'echo' ? icon('wait') : null, e.t)))) : h('p', { cls: 'note' }, '아직 소식이 없어요.')] }; }
  function vSet() {
    return { t: '설정', b: [h('div', { cls: 'opt' }, h('div', {}, h('b', {}, '소리'), h('p', {}, '노래와 효과음')), soundBtn('btn pale')), h('div', { cls: 'opt' }, h('div', {}, h('b', {}, '도움말'), h('p', {}, '하는 법 석 장')), h('button', { cls: 'btn pale', on: () => help() }, '보기')), h('div', { cls: 'opt' }, h('div', {}, h('b', {}, '섬 번호 ' + S().seed), h('p', {}, '같은 번호는 같은 섬에서 시작해요')), h('span')), h('div', { cls: 'opt' }, h('div', {}, h('b', {}, '처음 화면'), h('p', {}, '지금까지 한 것은 저장돼요')), h('button', { cls: 'btn pale', id: 'home', on: () => { save(); title(); } }, '나가기'))] };
  }

  /* ───────── 가운데 창 ───────── */
  function modal(cls, ...kids) { closeModal(); E.modal = h('div', { id: 'modal', cls, role: 'dialog', 'aria-modal': 'true' }, h('div', { cls: 'px' }, kids)); uiEl.append(E.modal); return E.modal.firstChild; }
  function closeModal() { wipe(E.modal); E.modal = null; }
  function ask(t, p, yes, f) { modal('mid', h('h2', {}, t), h('p', { cls: 'lead' }, p), h('div', { cls: 'cmds', css: 'margin-top:16px' }, h('button', { cls: 'btn pale', on: () => { closeModal(); pump(); } }, '그만두기'), h('button', { cls: 'btn main', id: 'yes', on: () => { closeModal(); f(); } }, yes))); }
  const HI = { 싸움: 'war', 원한: 'grudge', 은혜: 'heart', 약속: 'promise', 민심: 'happy', 행복: 'happy', 돈: 'gold', 식량: 'food', 군대: 'army', 군사: 'army', 학문: 'know', 지식: 'know', 문화: 'culture', 사람: 'pop', 인구: 'pop', 땅: 'flag', 뭉침: 'ring', 단결: 'ring', 믿음: 'culture', 바깥: 'ship' };
  function hints(l) { return h('span', { cls: 'hints' }, (l || []).filter(o => o.d).map(o => { const n = S().nations.find(z => z.name === o.k); return h('span', { cls: o.d > 0 ? 'hu' : 'hd', 'aria-label': `${o.k} ${o.d > 0 ? '좋아짐' : '나빠짐'}` }, n ? emblem(n, 16) : icon(HI[o.k] || 'star'), o.k, Array.from({ length: Math.min(2, Math.abs(o.d)) }, () => icon(o.d > 0 ? 'up' : 'down'))); })); }
  const names = () => { const o = new Set(); for (const k in ISLE) if (/^IMG_/.test(k) && Array.isArray(ISLE[k])) ISLE[k].forEach(n => o.add(n)); return o; };
  const cardFile = (k, era) => { k = ISLE.ART?.cardName?.(k, era) || k; const l = names(), a = 'card_' + k + '_' + 'abccdde'[Math.max(0, Math.min(6, era | 0))], b = 'card_' + k; return l.has(a) ? a : l.has(b) ? b : null; };
  const getting = {};
  function getImg(n) { // 한 장만 먼저 불러오기. 못 부르면 false
    if (ISLE.IMG?.[n]) return Promise.resolve(true); if (ISLE.imgLate && n !== 'card_camp') return ISLE.imgLate.then(() => !!ISLE.IMG[n]); return getting[n] = getting[n] || new Promise(ok => { const i = new Image(); i.onload = () => { if (!ISLE.IMG[n]) { const c = blank(i.width, i.height); c.getContext('2d', { willReadFrequently: true }).drawImage(i, 0, 0); ISLE.IMG[n] = c; } ok(true); }; i.onerror = () => { delete getting[n]; ok(false); }; i.src = 'assets/cut/' + n + '.png'; });
  }
  function picture(k, era, w, seed) { // 있으면 바로, 아직이면 종이색 빈칸 → 오면 그림. 코드 그림이 먼저 보였다 바뀌지 않음
    const f = cardFile(k, era), draw = () => show(art('card', [k, era, seed], 240, 120, '#3b7f86'), w); if (!f || ISLE.IMG?.[f]) return draw(); const e = show(blank(240, 120, '#dcc595'), w); e.dataset.wait = f;
    let done1 = false; const put = () => { if (!done1) { done1 = true; e.replaceWith(draw()); } }; getImg(f).then(put); setTimeout(put, 6000); return e;
  }
  const cardArt = (k, w, era) => { const s = S(), n = me() || top(); return h('div', { cls: 'pic' }, picture(k, era ?? (n ? n.era : 0), w, s.seed)); };
  const F17 = 18, isWill = c => c.kind === 'will' || c.id === 'will', calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const WI = { grow: 'flag', peace: 'peace', learn: 'know', trade: 'trade', culture: 'culture', war: 'war' };
  function tier(c) { // 사건의 무게: 나무 · 은 · 금 · 붉은색
    if (isWill(c)) return 'gold'; const d = ISLE.Events?.card?.(c.id) || {}, t = c.tag || d.tag || '';
    if (/rebel|spy|war/.test(c.art) || /배신|반역/.test(c.title)) return 'red'; if (d.arc || /king|tomb|wedding|vote/.test(c.art)) return 'gold'; if (/바깥/.test(t) || /ship|explore/.test(c.art)) return 'silver'; return 'wood';
  }
  const cellH = o => { if (o.hid) return h('span', { cls: 'hc luck', 'aria-label': '나중에 드러남' }, h('span', {}, h('b', { cls: 'q' }, '?')), h('small', {}, '나중에')); if (o.k === '운') return h('span', { cls: 'hc luck' }, h('span', {}, icon('star')), h('small', {}, '운에 달림')); const n = S().nations.find(z => z.name === o.k); return h('span', { cls: 'hc ' + (o.d > 0 ? 'p' : 'm'), 'aria-label': `${o.k} ${o.d > 0 ? '좋아짐' : '나빠짐'}` }, h('span', {}, n ? emblem(n, 24) : icon(HI[o.k] || 'star'), Array.from({ length: Math.min(2, Math.abs(o.d)) }, () => icon(o.d > 0 ? 'up' : 'down'))), h('small', {}, o.k)); };
  function mainIcon(o) { if (o.icon) return icon(o.icon, 48); if (o.will) return icon(WI[o.will] || 'crown', 48); const l = (o.hint || []).filter(x => x.d).sort((a, b) => Math.abs(b.d) - Math.abs(a.d) || b.d - a.d), b = l.find(x => x.d > 0) || l[0], n = b && S().nations.find(z => z.name === b.k); return n ? emblem(n, 48) : icon(b ? HI[b.k] || 'star' : 'star', 48); }
  // 카드 판: 위에 사건 한 장, 아래에 고를 카드 2~3장. 누르면 솟고, 한 번 더 누르거나 위로 밀면 결정
  const oldPick = o => `${Y(o.y)}, ${o.king ? J(o.king, '이', '가') + ' ' : ''}고른 일`;
  const oldArt = o => { const m = /^(.+)_([a-e])$/.exec(o.art || ''); return m && !names().has('card_' + o.art + '_a') ? picture(m[1], { a: 0, b: 1, c: 2, d: 4, e: 6 }[m[2]], 120, 1) : picture(o.art || 'camp', eraOfYear(o.y), 120, 1); };
  const oldCard = o => h('div', { cls: 'old' }, h('span', { cls: 'oa' }, oldArt(o)), h('span', { cls: 'grow' }, h('small', {}, icon('wait'), oldPick(o)), h('b', {}, o.pick || o.title)));
  function deal(c, act) {
    const small = innerHeight < 720, fit = Math.floor((Math.min(innerWidth, 470) - 28 - 12 * (c.opts.length - 1)) / c.opts.length - 20), w = small ? 240 : Math.min(innerWidth, 430) - 40, who = (c.who || []).map(per).filter(Boolean).slice(0, 2), n = c.opts.length; let cur = -1, over = false;
    closeModal(); closeSheet(); hud(); if (E.ban) E.ban.remove(); if (E.chip) E.chip.remove(); E.toasts.replaceChildren(); Sound.play(c.will ? 'bell' : 'card'); for (let i = 0; i < n; i++) setTimeout(() => Sound.play('deal'), 120 + i * 60);
    const tip = h('p', { cls: 'tip2', role: 'status' }, '카드를 눌러 골라 보세요'), hand = h('div', { cls: 'hand n' + n });
    const lift = i => { cur = i; Sound.play('lift'); [...hand.children].forEach((e, k) => { e.classList.toggle('up', k === i); e.classList.toggle('dim2', k !== i); e.setAttribute('aria-pressed', String(k === i)); }); tip.textContent = '한 번 더 누르거나 위로 밀면 결정돼요'; };
    c.opts.forEach((o, i) => {
      const e = h('button', { cls: 'pc opt3', 'data-i': i, 'aria-pressed': 'false', 'aria-label': o.t }, h('span', { cls: 'pcin' }, h('span', { cls: 'pci' }, mainIcon(o)), h('b', { cls: o.t.split(' ').some(q => q.length * F17 > Math.min(fit, 150)) ? 'sq' : '' }, o.t), h('span', { cls: 'hcs' }, (o.hint || []).filter(x => x.d || x.k === '운' || x.hid).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 3).map(cellH)))); e.style.setProperty('--r', '0deg'); e.style.setProperty('--y', '0px'); e.style.setProperty('--d', .08 + i * .06 + 's');
      let y0 = null, dy = 0, drag = false; e.addEventListener('pointerdown', v => { if (over) return; y0 = v.clientY; dy = 0; drag = false; });
      e.addEventListener('pointermove', v => { if (y0 == null || over) return; dy = v.clientY - y0; if (!drag && Math.abs(dy) > 12) { drag = true; e.setPointerCapture(v.pointerId); if (cur !== i) lift(i); } if (drag) e.style.transform = `translateY(${Math.min(10, dy) - 14}px)`; });
      const up = () => { if (y0 == null) return; y0 = null; if (!drag) return; e.style.transform = ''; if (dy < -56) take(i); }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', () => { y0 = null; e.style.transform = ''; });
      e.addEventListener('click', () => { if (over) return; if (drag) { drag = false; return; } cur === i ? take(i) : lift(i); }); hand.append(e);
    });
    E.modal = h('div', { id: 'modal', cls: 'deal t-' + c.tier, role: 'dialog', 'aria-modal': 'true', 'aria-label': c.title }, h('div', { cls: 'table' }, c.origin?.y != null ? oldCard(c.origin) : null, h('article', { cls: 'ev' }, h('div', { cls: 'evin' }, cardArt(c.art, w), h('p', { cls: 'yr num' }, c.yr), h('h2', {}, c.title), h('div', { cls: 'ask' }, who.length ? h('div', { cls: 'whos' }, who.map(q => h('span', {}, face(q, 48, c.will ? 'last' : null), h('small', {}, q.name)))) : null, h('p', {}, c.text)))), hand, tip)); uiEl.append(E.modal); const M = E.modal; for (const k of ['t1', 't2', 't3']) if (M.firstChild.offsetHeight > innerHeight + 1) M.classList.add(k);
    function take(i) {
      if (over) return; over = true; let r; try { r = act(i); } catch (x) { console.error('카드', c.id, x); } r = r || {}; if (r.gone) return done(); const o = c.opts[i], e = hand.children[i], bk = (r.back || []).map(b => typeof b === 'string' ? b : b && b.t).filter(Boolean), T = calm() ? 0 : 1;
      Sound.play('flip'); tip.textContent = ''; [...hand.children].forEach((z, k) => { if (k !== i) z.classList.add('fall'); }); M.classList.add('done'); const b = e.getBoundingClientRect(); e.classList.remove('up'); e.style.setProperty('--tx', innerWidth / 2 - b.left - b.width / 2 + 'px'); e.style.setProperty('--ty', innerHeight * .46 - b.top - b.height / 2 + 'px'); e.classList.add('spin');
      setTimeout(() => { if (E.modal !== M) return;
        const stamp = h('span', { cls: 'stamp' }, c.will ? '유언' : '결정'), res = h('div', { cls: 'back' }, h('div', { cls: 'backin' }, h('div', { cls: 'row' }, h('span', { cls: 'pci' }, mainIcon(o)), h('h2', { cls: 'grow' }, o.t), stamp), h('p', { cls: 'res' }, r.t || '그렇게 하기로 했어요.'), bk.length ? h('ul', { cls: 'why' }, bk.map(t => h('li', {}, t))) : null, h('span', { cls: 'hcs wide' }, (o.hint || []).filter(x => x.d || x.k === '운' || x.hid).slice(0, 5).map(cellH)), h('button', { cls: 'btn main fill go', on: done }, '계속'))); M.firstChild.replaceChildren(res); setTimeout(() => Sound.play('stamp'), 480 * T);
      }, 430 * T); hud(); save();
    }
  }
  function veil(c) { // 바깥세상·소문·배신 일은 힌트 하나를 가림(가장 작은 것)
    const t = c.tag || ISLE.Events?.card?.(c.id)?.tag || ''; if (isWill(c) || !(/바깥|소문/.test(t) || tier(c) === 'red')) return c.opts;
    return c.opts.map(o => { const l = (o.hint || []).filter(x => x.d || x.k === '운' || x.hid); if (l.length < 2) return o; const m = l.reduce((a, x) => Math.abs(x.d) <= Math.abs(a.d) ? x : a); return Object.assign({}, o, { hint: l.filter(x => x !== m).concat({ k: '?', d: 0, hid: 1 }) }); });
  }
  function legacy(c) { // 이 왕이 남긴 것 3가지: 고르지 않고 넘기는 카드
    const w = per((c.who || [])[0]), l = (c.items || []).slice(0, 3); closeModal(); closeSheet(); hud(); if (E.ban) E.ban.remove(); if (E.chip) E.chip.remove(); E.toasts.replaceChildren(); Sound.play('bell'); if (!calm()) l.forEach((_, i) => setTimeout(() => { if (E.modal?.dataset.card === 'legacy') Sound.play('deal'); }, 350 + i * 350));
    const go = () => { if (E.modal?.dataset.card !== 'legacy') return; try { ISLE.Events.choose(0); } catch (e) { console.error('남긴 것', e); } if (S().pending[0] === c) S().pending.shift(); save(); done(); };
    E.modal = h('div', { id: 'modal', cls: 'deal t-gold', role: 'dialog', 'aria-modal': 'true', 'aria-label': c.title, 'data-card': 'legacy' }, h('div', { cls: 'table' }, h('article', { cls: 'ev' }, h('div', { cls: 'evin leg' }, h('div', { cls: 'row' }, w ? face(w, 96, 'last') : icon('tomb', 48), h('div', { cls: 'grow' }, h('p', { cls: 'yr num' }, Y(c.y ?? S().year)), h('h2', {}, c.title), h('p', { cls: 'lt' }, c.text))),
      h('ol', {}, l.map((q, i) => h('li', { cls: q.good === false ? 'load1' : q.good ? 'good' : 'unk', css: `--d:${.3 + i * .35}s` }, h('span', { cls: 'pci' }, icon(q.icon || 'star', 32)), h('div', { cls: 'grow' }, h('span', { cls: 'mk' }, q.good == null ? null : icon(q.good ? 'up' : 'down'), q.good == null ? '아직 모름' : q.good ? '좋은 것' : '무거운 짐'), h('b', {}, q.title), h('p', {}, q.t, q.y != null ? h('small', { cls: 'num' }, Y(q.y)) : null))))),
      h('button', { cls: 'btn main fill go', id: 'inherit', on: go }, c.opts?.[0]?.t || '이어받는다'))))); uiEl.append(E.modal); if (E.modal.firstChild.offsetHeight > innerHeight + 1) E.modal.classList.add('t1');
  }
  function card(c) {
    if (c.kind === 'legacy' || c.pass) return legacy(c);
    const will = isWill(c); deal({ id: c.id, tier: tier(c), will, art: c.art,  yr: (will ? c.battle ? '싸움터에서 남긴 말, ' : '마지막 말, ' : '') + Y(S().year), title: c.title, text: c.text, who: c.who, origin: c.origin, opts: veil(c) }, i => { if (will) lastWill = c.opts[i].t; const r = ISLE.Events.choose(i); if (S().pending[0] === c) S().pending.shift(); return r; });
  }
  const offers = () => { try { return (ISLE.People?.offers?.(S()) || []).filter(o => (o.until == null || o.until > S().year) && (o.from === S().player || nat(o.from)?.alive)); } catch (e) { return []; } };
  const newCap = () => { const s = S(); if (s.player < 0 || !me()?.alive) return null; const seen = (s.flags.uiCap = s.flags.uiCap || []); return (s.people || []).find(p => p.captiveOf === s.player && p.died == null && !seen.includes(p.id + ':' + (p.capY ?? 0))); };
  function captive(p) {
    const n = nat(p.nation), s = S(); s.flags.uiCap.push(p.id + ':' + (p.capY ?? 0)); if (s.flags.uiCap.length > 60) s.flags.uiCap.shift(); const A = ['release', 'hire', 'ransom', null], N = n ? n.name : '';
    deal({ id: 'captive', tier: 'red', art: 'exile', yr: `붙잡은 장수, ${Y(s.year)}`, title: `${p.name}의 앞날`, text: `${N} 장수 ${J(pname(p), '이', '가')} 묶인 채 끌려왔다. ${p.wish ? `“${p.wish}”는 사람이라고 한다. ` : ''}어떻게 할까?`, who: [p.id], opts: [{ t: '풀어 준다', icon: 'heart', hint: [{ k: N, d: 2 }] }, { t: '우리 편으로', icon: 'flag', hint: [{ k: '군대', d: 1 }, { k: N, d: -1 }] }, { t: '몸값 받기', icon: 'gold', hint: [{ k: '돈', d: 1 }] }, { t: '가둬 둔다', icon: 'ring', hint: [{ k: '?', d: 0, hid: 1 }] }] }, i => { if (!A[i]) return { t: `${J(p.name, '을', '를')} 가두었어요. 인물 창에서 언제든 다시 정할 수 있어요.` }; const q = ISLE.People.captive(s, p.id, A[i]) || {}; return { t: q.msg, back: q.ok ? [] : ['뜻대로 되지 않아 아직 갇혀 있어요.'] }; });
  }
  function offer(o) {
    const n = nat(o.from), r = n && per(n.ruler), K = { ally: ['ally', '함께 가자는 말', '손을 잡는다', 'peace', '군대', '거절한다'], trade: ['trade', '장사하자는 말', '길을 연다', 'trade', '돈', '돌려보낸다'], marry: ['heart', '혼인하자는 말', '혼인을 맺는다', 'wedding', '민심', '거절한다'], peace: ['peace', '그만 싸우자는 말', '화해한다', 'peace', '민심', '계속 싸운다'], kneel: ['vassal', '무릎 꿇으라는 말', '고개를 숙인다', 'war', '', '맞선다'], call: ['war', '도와 달라는 말', '함께 싸운다', 'war', '군대', '모른 척한다'] }[o.k] || ['gift', '찾아온 사신', '받아들인다', 'trade', '', '거절한다'], good = [{ k: n.name, d: o.k === 'kneel' ? 1 : 2 }], x = o.k === 'call' ? { k: '군대', d: -1 } : o.k === 'kneel' ? { k: '돈', d: -1 } : o.k === 'trade' ? { k: '돈', d: 1 } : null;
    const H = o.hint || [], yn = Array.isArray(o.opts) && o.opts.length > 1 ? o.opts.slice(0, 4).map(q => ({ t: q.t, icon: q.icon, hint: q.hint || [] })) : [{ t: o.yesT || K[2], icon: o.icon || K[0], hint: H[0] || (x ? good.concat(x) : good) }, { t: o.noT || K[5], icon: 'close', hint: H[1] || [{ k: n.name, d: -1 }] }], pick = Array.isArray(o.opts) && o.opts.length > 1, own = /lead|crisis/.test(o.k) || o.from === S().player, w = (o.who || []).filter(q => per(q));
    deal({ id: 'offer', tier: /call|kneel|crisis/.test(o.k) ? 'red' : /marry|lead/.test(o.k) ? 'gold' : 'silver', art: o.art || K[3], yr: own ? Y(S().year) : `${n.name}의 사신, ${Y(S().year)}`, title: o.title || K[1], text: o.t, who: w.length ? w : r ? [r.id] : [], opts: yn }, i => { const q = ISLE.People.answer(S(), o.id, pick || o.title ? i : i === 0) || {}; return { t: q.msg, gone: q.ok === false && /지나간|이제 없/.test(q.msg || '') }; });
  }
  const done = () => { closeModal(); hud(); pump(); };
  function recap() {
    recapDue = false; gapOff(); hud(); const wk = willKept(); const s = S(), n = me() || top(), r = n && per(n.ruler), l = (s.clock.recap || []).map(e => typeof e === 'string' ? { t: e } : e); Sound.play('era'); if (s.flags) s.flags.recapSeen = s.clock.from;
    modal('mid', h('h2', {}, '그동안 있었던 일'), h('p', { cls: 'lead' }, gapFrom && s.year > gapFrom + 1 ? `${Math.round(s.year - gapFrom)}년이 흘러 지금은 ${Y(s.year)}` : Y(s.year)), wk ? h('div', { cls: 'vow big ' + (wk.ok ? 'ok' : 'no') }, h('span', { cls: 'grow' }, h('b', {}, `유언, ${wk.w}`), h('small', {}, wk.t), wk.why ? h('small', { cls: 'whyb' }, '까닭: ' + wk.why) : null), h('span', { cls: 'seal' }, wk.ok ? '지킴' : '깨짐')) : null, h('ol', { cls: 'recap' }, l.slice(0, wk ? 4 : 5).map(e => h('li', {}, e.y != null ? h('span', { cls: 'muted num' }, Y(e.y) + ' ') : null, e.t))), r ? h('div', { cls: 'heir' }, face(r, 96), h('div', { cls: 'grow' }, h('b', {}, `${n.name}의 새 ${rtitle(n)}`), h('h3', {}, pname(r)), h('p', {}, `${age(r)}, ${r.trait}` + (r.wish ? `. ${r.wish}` : '')))) : null, h('button', { cls: 'btn green fill go', on: done }, '새 시대 열기'));
  }
  const foeOf = (q, k) => { const n = nat(q[k]); return q[k] === -2 && q.foe ? Object.assign({}, n, { name: String(q.foe) }) : n; }; // 도적 떼·바깥 군대의 이름
  function battle(q) {
    const s = S(), A = foeOf(q, 'att'), D = foeOf(q, 'def'), side = s.player === q.att ? 'att' : 'def', c = (typeof q.city === 'object' ? q.city : s.cities.find(z => z.id === q.city)); let pv = null; try { pv = ISLE.People.preview(q); } catch (e) { } let ch = pv ? pv.chance : .5; if (!Number.isFinite(ch)) ch = .5; if (!Number.isFinite(ch)) ch = .5; if (ch > 1) ch /= 100; const mine = Math.round((side === 'att' ? ch : 1 - ch) * 100);
    const best = l => (l || []).map(per).filter(Boolean).sort((a, b) => (b.ruler ? 1 : 0) - (a.ruler ? 1 : 0) || b.level - a.level); const col = (n, l, tr, t) => { const b = best(l); return h('div', {}, b[0] ? face(b[0], 96) : h('span', { cls: 'face', c: colorOf(n).main }, emblem(n, 96)), h('b', {}, b[0] ? b[0].name : n.name + ' 대장'), h('p', {}, `${n.name}, ${t}`), h('p', { cls: 'num' }, (b.length ? `장수 ${b.length}, ` : '') + `병사 ${num(tr)}`), h('div', { cls: 'team' }, b.slice(1, 5).map(z => face(z, 32)))); };
    Sound.play('war'); Sound.music('war');
    modal('mid', h('h2', {}, q.title ? q.title : (c ? c.name + (side === 'att' ? ' 공격' : ' 지키기') : q.att === -2 ? (s.cities.find(z => z.id === q.near)?.name || '우리') + ' 바닷가 지키기' : '들판의 싸움')), h('p', { cls: 'lead' }, typeof q.reason === 'string' ? q.reason : q.reason?.t || ''), h('div', { cls: 'duel' }, col(A, q.attHeroes, q.attTroops, '쳐들어감'), h('div', { cls: 'vs' }, icon('war', 32)), col(D, q.defHeroes, q.defTroops, '지킴')), h('div', { cls: 'odds', role: 'img', 'aria-label': `우리가 이길 힘 ${mine}` }, h('i', { css: `flex:${Math.max(4, mine)};background:var(--gold)` }), h('i', { css: `flex:${Math.max(4, 100 - mine)};background:#76808f` })), h('div', { cls: 'oddsT' }, h('span', {}, `우리가 이길 확률 ${mine}%`), h('span', {}, `상대 ${100 - mine}%`)),
      h('div', { cls: 'stack' }, h('button', { cls: 'btn red', id: 'bme', on: () => fight(q, side, false) }, icon('melee'), s.fight && s.fight.id === q.id && s.fight.side === side ? '이어서 싸우기' : '직접 싸우기'), h('div', { cls: 'cmds' }, h('button', { cls: 'btn', id: 'bauto', on: () => fight(q, side, true) }, icon('auto'), '자동으로 구경'), h('button', { cls: 'btn pale', id: 'bskip', on: () => { let r; try { r = ISLE.People.autoResolve(q); } catch (e) { console.error(e); } result(q, r, side, settle(q, r)); } }, icon('fast3'), '결과만 보기'))));
  }
  function fight(q, side, auto) { // 싸움 도중 닫혀도 S.fight(우리 차례 처음 모습)로 이어짐
    closeModal(); closeSheet(); const s = S(), f = s.fight, on = f && f.id === q.id && f.side === side && f.B && f.B.units && !f.B.over; let B; try { B = on ? ISLE.Battle.clone(f.B) : ISLE.Battle.create(q, s, { playerSide: side, seed: (s.seed * 31 + s.tick * 7 + (parseInt(q.id) || 0)) >>> 0 });
      ISLE.BattleView.open(B, { S: s, req: q, playerSide: side, auto, resume: on, undone: on && f.undone, onTurn: t => { if (S() !== s) return; s.fight = Object.assign({ id: q.id }, t); if (mode === 'game') save(); }, onOver: r => settle(q, r), onDone: () => { tune(); done(); } }); }
    catch (e) { console.error('싸움', e); try { ISLE.BattleView.close(); } catch (x) { } toast('싸움터를 열지 못해 결과만 보여 드려요.'); const r = ISLE.People.autoResolve(q); result(q, r, side, settle(q, r)); }
  }
  function settle(q, r) { // 싸움 결과를 섬에 적용하고, 바뀐 것(땅·장부)을 돌려줌
    const s = S(), old = new Set(s.ledger || []), c = s.cities.find(z => z.id === (q.city && q.city.id != null ? q.city.id : q.city)), was = c && c.nation, vs = s.nations.map(n => n.vassalOf), out = [];
    if (r) try { ISLE.People.applyBattle(q, r); } catch (e) { console.error('싸움 뒤', e); } s.battles = s.battles.filter(z => z !== q && z.id !== q.id); delete s.fight;
    if (c) out.push({ i: 'flag', t: c.nation !== was ? c.nation === s.player ? `${J(c.name, '이', '가')} 우리 땅이 됐어요.` : `${J(c.name, '을', '를')} 빼앗겼어요.` : was === s.player ? `${J(c.name, '을', '를')} 지켜 냈어요.` : `${J(c.name, '은', '는')} 그대로 ${nat(was)?.name || ''} 땅이에요.` });
    s.nations.forEach((n, i) => { if (n.vassalOf !== vs[i] && n.vassalOf >= 0 && (n.id === s.player || n.vassalOf === s.player)) out.push({ i: 'vassal', t: `${J(n.name, '이', '가')} ${nat(n.vassalOf)?.name || ''}의 속국이 됐어요.` }); });
    (s.ledger || []).filter(e => !old.has(e) && /원한|은혜/.test(e.k)).sort((a, b) => b.w - a.w).slice(0, 2).forEach(e => out.push({ i: e.k === '원한' ? 'grudge' : 'gift', t: `장부에 남은 ${e.k}: ${e.t}` })); if (mode === 'game') save(); return out;
  }
  function result(q, r, side, chg) {
    r = r || {}; const s = S(), wn = r.winner, win = wn === side || wn === s.player || (wn === 'player'), F = { dead: ['skull', '세상을 떠남'], wound: ['medic', '다침'], captive: ['ring', '붙잡힘'] }, l = Object.entries(r.fate || {}).map(([i, k]) => [per(+i), typeof k === 'string' ? k : k?.k]).filter(([p, k]) => p && F[k]); Sound.play(win ? 'win' : 'lose'); tune();
    modal('mid', h('h2', {}, win ? '이겼어요' : r.fled ? '물러났어요' : '졌어요'), h('p', { cls: 'lead' }, `${foeOf(q, 'att').name} 병사 ${num((q.attTroops || 0) * (r.lossA || 0))}, ${foeOf(q, 'def').name} 병사 ${num((q.defTroops || 0) * (r.lossD || 0))} 잃음`), h('div', { cls: 'fates' }, l.length ? l.map(([p, k]) => h('div', { cls: 'item' }, face(p, 48), h('span', { cls: 'grow' }, h('b', {}, p.name), h('p', {}, `${nat(p.nation)?.name || ''}, ${F[k][1]}`)), icon(F[k][0], 24))) : h('p', { cls: 'note' }, '장수들은 모두 무사해요.')), (chg || []).map(x => h('div', { cls: 'item' }, icon(x.i), h('span', { cls: 'grow' }, x.t))), h('button', { cls: 'btn main fill go', on: done }, '계속')); hud();
  }
  function help() {
    let i = 0; const was = speed, u = (c, e, co, o) => { const r = (() => { try { return ISLE.ART.unit(c, e, co, o || {}); } catch (x) { return null; } })(); return show(r?.idle?.[0] || blank(32, 32), 64); };
    const n = S()?.nations || [], ct = (l, e) => show(art('city', [l, e, 0, { capital: true, seed: 3, specials: [], season: 'summer' }], 48, 48, '#a08a4e'), 80);
    const P = [['섬은 스스로 흘러가요', () => [ct(1, 0), icon('play', 32), ct(4, 2)], '왕이 사는 동안 한 해는 20초예요. 왕이 세상을 떠나면 유언을 남기고, 여러 대가 눈앞에서 훌쩍 지나가요. 위쪽 단추로 멈추거나 빠르게 할 수 있어요.'],
      ['큰일이 나면 물어봐요', () => [icon('grudge', 48), icon('promise', 48), icon('heart', 48)], '정답은 없어요. 누구를 돕고 해쳤는지는 장부에 남아서, 손자 때 동맹이 되기도 하고 전쟁이 되기도 해요. 단추 아래 화살표는 무엇이 좋아지고 나빠질지 알려 줘요.'],
      ['싸움은 세 번 누르기', () => [u('melee', 2, 0), icon('war', 32), u('guard', 2, 1)], '우리 장수를 누르고, 갈 칸이나 상대를 누르고, 확인을 눌러요. 다칠 만큼이 미리 보여요. 싸우기 싫으면 자동으로 구경하거나 결과만 봐도 돼요.']];
    const draw = () => { const [t, a, b] = P[i]; modal('mid help', h('div', { cls: 'art' }, a()), h('h2', {}, t), h('p', {}, b), h('div', { cls: 'row' }, h('span', { cls: 'num muted grow' }, `${i + 1} / 3`), i ? h('button', { cls: 'btn pale', on: () => { i--; draw(); } }, '앞 장') : null, h('button', { cls: 'btn main', id: 'hnext', on: () => { if (i < 2) { i++; draw(); } else { closeModal(); pump(); } } }, i < 2 ? '다음' : '알겠어요'))); }; draw();
  }

  /* ───────── 세월 장면 ───────── */
  let lastWill = '';
  const WN = { grow: '땅을 넓혀라', peace: '이웃과 잘 지내라', learn: '배우고 익혀라', trade: '바다와 길을 열어라', culture: '아름다운 것을 남겨라', war: '얕보이지 마라' };
  const gapStat = n => { const s = S(), al = s.nations.filter(x => x.alive), avg = k => al.reduce((a, x) => a + (typeof k === 'function' ? k(x) : +x[k] || 0), 0) / Math.max(1, al.length); return { land: n.land || 0, cul: n.culture || 0, culA: avg('culture'), tec: (n.techs || []).length, tecA: avg(x => (x.techs || []).length), fr: al.filter(x => x !== n && /ally|trade/.test(rel(n.id, x.id).state)).length, arm: (n.army || 0) / Math.max(1, avg('army')), lost: 0 }; };
  function willKept() { // 유언을 지켰는지: 진짜 숫자와 전쟁 기록으로 따짐
    const s = S(), g = s.flags?.uiGap, n = g && nat(g.n); if (!n) return null; const a = g.a, b = gapStat(n), war = (s.log || []).filter(e => e.k === 'war' && e.y >= g.y && e.n?.[0] === n.id).length;
    const R = { grow: [b.land > a.land, b.land > a.land ? `땅이 ${num(b.land - a.land)}칸 늘었어요` : '땅이 늘지 않았어요'], peace: [!war, war ? `먼저 건 전쟁이 ${war}번 있었어요` : '먼저 싸움을 걸지 않았어요'], learn: [b.tec > a.tec && b.tec - a.tec >= b.tecA - a.tecA - .5, b.tec > a.tec ? `새로 알아낸 것이 ${b.tec - a.tec}가지예요` : '새로 알아낸 것이 없어요'], trade: [b.fr > a.fr || b.fr > 1, b.fr ? `오가는 이웃이 ${b.fr}곳이에요` : '오가는 이웃이 없어요'], culture: [b.cul > a.cul && b.cul - a.cul >= (b.culA - a.culA) * .9, b.cul > a.cul ? `문화가 ${num(b.cul - a.cul)} 자랐어요` : '문화가 시들었어요'], war: [b.arm >= a.arm * .95, b.arm >= a.arm * .95 ? '군대가 이웃에 밀리지 않아요' : '이웃보다 군대가 약해졌어요'] }[g.w]; if (!R) return null; let w = ''; let z = null; if (!R[0]) try { z = ISLE.Events.willWhy?.(s, g.w, g.y, n.id); } catch (e) { } if (z && z.t) w = z.ev ? `${Y(z.y)}, ${z.ev} ${z.t}.` : z.t + '.'; else if (!R[0]) { const e = (s.log || []).filter(e => e.y >= g.y && e.n?.includes(n.id) && (g.w === 'peace' ? e.k === 'war' && e.n[0] === n.id : /역병|plague|흉년|famine|반란|rebel|분열|파산|나랏빚|지진|quake|화산|불$|battle|war|betray|멸망|fall/.test(e.k))).sort((a, b) => b.big - a.big || b.y - a.y)[0]; w = e ? `${Y(e.y)}, ${e.t}` : { culture: '이웃 나라들의 문화가 더 빨리 자랐어요.', learn: '이웃 나라들이 더 많이 알아냈어요.', grow: '빈 땅을 이웃이 먼저 차지했어요.', trade: '손을 잡은 이웃이 없었어요.', war: '이웃 군대가 더 빨리 늘었어요.' }[g.w] || ''; }
    return { ok: R[0], t: R[1], w: g.t, why: w };
  }
  function relayAdd() { // 대를 잇는 얼굴
    const n = nat(S().flags?.uiGap?.n), p = n && per(n.ruler); if (!p || !gapEl || gapEl.who === p.id) return; gapEl.who = p.id; gapEl.gen++; const L = gapEl.rel.querySelector('.line'); L.append(h('span', { cls: 'kin' }, face(p, 48), h('b', {}, p.name), h('small', {}, gapEl.gen === 1 ? '떠난 왕' : gapEl.gen - 1 + '대째'))); L.scrollTo({ left: 9999, behavior: calm() ? 'auto' : 'smooth' });
  }
  function relayNote() { const k = willKept(), e = gapEl?.rel; if (!e) return; const l = S().log || [], m = S().flags?.uiGap?.n; let t = ''; for (let i = l.length - 1; i > l.length - 30 && i >= 0; i--) if (l[i].n?.includes(m)) { t = l[i].t; break; } e.querySelector('.tick').textContent = t; if (k) { const v = e.querySelector('.vow'); v.className = 'vow ' + (k.ok ? 'ok' : 'no'); v.replaceChildren(h('b', {}, k.ok ? '지키는 중' : '깨지는 중'), h('span', {}, k.t)); } }
  function gapOn() {
    const s = S(), n = nat(s.clock.focus) || me() || top(); gapFrom = s.clock.from ?? s.year; gapFast = false; closeSheet(); if (E.chip) E.chip.remove(); if (E.ban) E.ban.remove(); Sound.play('bell'); const w = lastWill || WN[s.clock.will] || '';
    if (!s.flags.uiGap || s.flags.uiGap.y !== gapFrom) s.flags.uiGap = { y: gapFrom, n: n.id, w: s.clock.will, t: w, a: gapStat(n) };
    const W = Math.ceil((wide() ? innerWidth - E.low.offsetWidth : innerWidth) / 2); gapEl = h('div', { id: 'gap' }, h('canvas', { width: W, height: 68 }), h('div', { cls: 'gt' }, h('b', { cls: 'num', id: 'gy' }), h('p', { id: 'gg' }), w ? h('p', { cls: 'will' }, `남긴 뜻: ${w}`) : null), h('button', { cls: 'btn', id: 'gskip', 'aria-label': '빨리 넘기기', on: () => { gapFast = true; } }, icon('fast3'), '넘기기'));
    gapEl.t0 = s.clock.left || 40; E.hud.append(gapEl); gapEl.style.top = E.top.offsetHeight + 3 + 'px'; if (wide()) gapEl.style.right = E.low.offsetWidth + 'px'; gapEl.ph = 0; gapEl.gen = 0;
    gapEl.rel = h('div', { id: 'relay', cls: 'px' }, h('h3', {}, `${n.name}, 대를 잇는 얼굴`), h('div', { cls: 'line' }), h('p', { cls: 'vow' }), h('p', { cls: 'tick' })); E.low.append(gapEl.rel); const old = (s.people || []).filter(p => p.nation === n.id && p.died != null && p.id !== n.ruler && p.died >= gapFrom - 1.5 && (p.ruler || p.was)).sort((a, b) => b.died - a.died)[0]; if (old) { gapEl.who = old.id; gapEl.gen = 1; gapEl.rel.querySelector('.line').append(h('span', { cls: 'kin' }, face(old, 48), h('b', {}, old.name), h('small', {}, '떠난 왕'))); } relayAdd(); relayNote();
  }
  const gapOff = () => { if (!gapEl) return; wipe(gapEl.rel); wipe(gapEl); gapEl = null; };
  const GEN = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한', '열두', '열세', '열네', '열다섯'];
  function gapDraw(dt) {
    const s = S(), y = s.year; gapEl.ph += dt * (gapFast ? 3 : 1); const sy = gapEl.sy = gapEl.sy == null ? gapFrom : Math.min(y, gapEl.sy + (y - gapEl.sy) * Math.min(1, dt * 4)), g = Math.floor((sy - gapFrom) / 25), t = Y(sy);
    const gy = gapEl.querySelector('#gy'); if (gy.textContent !== t) { gy.textContent = t; const d = E.date.querySelector('b'); if (d) d.textContent = t; } const q = g < 1 ? '세월이 흘러가요' : `${GEN[g] || g} 대가 흘렀다`, gg = gapEl.querySelector('#gg'); if (gg.textContent !== q) gg.textContent = q;
    const c = gapEl.firstChild, x = c.x || (c.x = c.getContext('2d', { willReadFrequently: true })), W = c.width, H = c.height, a = gapEl.ph * 2.1, day = Math.sin(a), lit = Math.max(0, Math.min(1, day * .7 + .5)), mix = (p, r) => `rgb(${p.map((v, i) => Math.round(v + (r[i] - v) * lit))})`, R = (X, Y0, w, hh, col) => { x.fillStyle = col; x.fillRect(Math.round(X), Math.round(Y0), w, hh); };
    [[[14, 22, 52], [92, 164, 204]], [[20, 30, 64], [120, 186, 212]], [[30, 40, 78], [154, 206, 214]], [[46, 54, 92], [196, 222, 200]]].forEach(([p, z], i) => { R(0, i * 15, W, 24, mix(p, z)); if (i) { x.fillStyle = mix(p, z); for (let k = 0; k < W; k += 2) x.fillRect(k, i * 15 - 1, 1, 1); } });
    if (lit < .5) for (let i = 0; i < W / 5; i++) { if ((i + (gapEl.ph * 3 | 0)) % 9 === 0) continue; R((i * 53) % W, (i * 29) % 44, 1, 1, i % 3 ? '#c9cbe0' : '#fbf2d8'); }
    const orb = (an, moon) => { if (Math.sin(an) < -.2) return; const X = Math.round(W / 2 - Math.cos(an) * W * .46), YY = Math.round(56 - Math.sin(an) * 42), r = moon ? 6 : 8; for (let j = -r - 2; j <= r + 2; j++) for (let i = -r - 2; i <= r + 2; i++) { const d = Math.hypot(i, j); if (moon) { if (d > r + .3) continue; R(X + i, YY + j, 1, 1, Math.hypot(i - 3, j + 2) < r - .6 ? '#5b6390' : d > r - 1 ? '#b9b18f' : '#fbf2d8'); } else if (d <= r + .3) R(X + i, YY + j, 1, 1, d > r - 1 ? '#d98a2c' : d > r - 3 || i + j > 4 ? '#f3c34e' : '#fff0a8'); else if (d < r + 2.2 && (i + j) % 2) R(X + i, YY + j, 1, 1, '#f3d98a'); } };
    const an = ((a % 6.2832) + 6.2832) % 6.2832; orb(an); orb((an + 3.1416) % 6.2832, true);
    const CL = ['...www......', '.wwwwwwww...', 'wwwwwwwwwwww', '.sssssssssss'], w1 = mix([84, 94, 138], [250, 252, 246]), w2 = mix([60, 68, 110], [178, 206, 214]); for (let i = 0; i < W / 48 + 1; i++) { const X = (gapEl.ph * (9 + i % 3 * 5) + i * 61) % (W + 30) - 24, Y0 = 6 + (i * 13) % 30; CL.forEach((l, j) => { for (let k = 0; k < l.length; k++) if (l[k] !== '.') R(X + k * 2, Y0 + j * 2, 2, 2, l[k] === 'w' ? w1 : w2); }); }
    for (let k = 0; k < W; k++) { const h1 = 10 + Math.round(5 * Math.sin(k * .045 + 1) + 3 * Math.sin(k * .11)), h2 = 5 + Math.round(3 * Math.sin(k * .07 + 4) + 1.5 * Math.sin(k * .19)); R(k, H - h1, 1, h1, mix([26, 40, 62], [106, 146, 140])); R(k, H - h1, 1, 1, mix([18, 28, 46], [70, 104, 104])); R(k, H - h2, 1, h2, mix([18, 34, 40], [92, 142, 72])); R(k, H - h2, 1, 1, mix([10, 20, 26], [52, 88, 50])); }
  }

  const NEWB = { 1: [[3, '돌 신전'], [4, '장터']], 2: [[3, '뾰족 예배당'], [5, '물레방앗간']], 3: [[3, '둥근 지붕 회당'], [7, '별 요새']], 4: [[5, '굴뚝 공장'], [7, '기차역']], 5: [[4, '큰 상점'], [7, '전파 탑']], 6: [[1, '아파트'], [7, '높은 빌딩']] }, ERAP = ['camp', 'temple', 'crown', 'ship', 'factory', 'war', 'festival'];
  const ERAT = ['', '글자와 청동이 세상을 바꿔요', '성과 종소리가 섬을 채워요', '화약 냄새가 바람에 실려 와요', '굴뚝마다 연기가 올라가요', '철과 기름의 때가 왔어요', '밤에도 불빛이 꺼지지 않아요'];
  let eraQ = null, inTick = false;
  ISLE.on('era', d => { const m = S() && (me() || nat(S().clock?.focus)); if (inTick && mode === 'game' && m && d.nation === m.id && NEWB[d.era]) eraQ = d; });
  function eraShow() {
    const d = eraQ; eraQ = null; const n = nat(d.nation); if (!n) return; closeSheet(); if (gapEl) { gapEl.sy = S().year; gapDraw(0); } age7(d.era); Sound.play('era'); setTimeout(() => Sound.play('win'), 500); tune(); const sz = Math.min(innerWidth, 640), U = c => { let u = null; try { u = ISLE.ART.unit(c, d.era, n.color, { face: 3 }).idle[0]; } catch (e) { } if (!u) return blank(32, 32); return u.c || (u.getContext ? u : blank(32, 32)); }, bl = k => ISLE.IMG?.[`bld_${d.era}_${k}`] || art('city', [3, d.era, n.color, { specials: [], season: 'summer', seed: k }], 48, 48);
    const cell = (cv, t, sub) => h('div', {}, h('span', { cls: 'bx' }, show(trim(cv), 72)), h('b', {}, t), h('small', {}, sub)); const e = E.era = h('button', { id: 'era', 'aria-label': `${ISLE.ERAS[d.era]} 시대가 열렸어요. 누르면 넘어가요`, on: () => end2() }, h('div', { cls: 'eb' }, h('div', { cls: 'epic' }, picture(ERAP[d.era], d.era, sz, 1), h('div', { cls: 'et' }, h('small', {}, `${n.name}, ${Y(S().year)}`), h('h2', {}, `${ISLE.ERAS[d.era]} 시대`), h('p', {}, ERAT[d.era]))), h('div', { cls: 'enew' }, ['melee', 'fast'].map(c => cell(U(c), ISLE.clsName(c, d.era), '새 병과')), NEWB[d.era].map(([k, t]) => cell(bl(k), t, '새 건물'))), h('p', { cls: 'eh' }, '누르면 넘어가요'))); uiEl.append(e); let tm = setTimeout(() => end2(), 3000); const end2 = () => { clearTimeout(tm); if (E.era === e) { E.era = null; wipe(e); pump(); } };
  }
  function trim(cv) { // 둘레의 빈 곳을 잘라 크게 보이게
    try { const o = blank(cv.width, cv.height), x = o.getContext('2d', { willReadFrequently: true }); x.drawImage(cv, 0, 0); const d = x.getImageData(0, 0, o.width, o.height).data; let a = o.width, b = o.height, c = 0, e = 0; for (let j = 0; j < o.height; j++) for (let i = 0; i < o.width; i++) if (d[(j * o.width + i) * 4 + 3] > 20) { a = Math.min(a, i); b = Math.min(b, j); c = Math.max(c, i); e = Math.max(e, j); } if (c <= a) return cv; const z = Math.max(c - a, e - b) + 1, q = blank(z, z); q.getContext('2d', { willReadFrequently: true }).drawImage(o, a, b, c - a + 1, e - b + 1, (z - (c - a + 1)) >> 1, z - (e - b + 1), c - a + 1, e - b + 1); return q; } catch (e) { return cv; }
  }

  /* ───────── 판을 지켜보며 적어 두기: 쓰러진 장수, 훌륭한 왕 ───────── */
  const full = p => { let t = p.was || ''; if (!t) try { t = ISLE.People.title?.(S(), p) || ''; } catch (e) { } return (t && !p.name.includes(t) ? t + ' ' : '') + p.name; };
  ISLE.on('battle-done', d => { const s = S(), q = d?.req, f = d?.res?.fate; if (!s?.flags || !q || !f) return; const l = Object.keys(f).filter(i => (f[i]?.k || f[i]) === 'dead').map(i => per(+i)).filter(Boolean).sort((a, b) => (b.was ? 1 : 0) - (a.was ? 1 : 0) || b.level - a.level); if (!l.length) return; const c = s.cities.find(z => z.id === (q.city != null ? q.city : q.near)), F = s.flags.uiFell = s.flags.uiFell || []; F.push({ y: Math.round(s.year), c: c ? c.name : nat(q.def)?.name || '', t: full(l[0]) }); if (F.length > 90) F.shift(); });

  /* ───────── 역사책 ───────── */
  function pages() {
    const s = S(), P = [], sub = me(); let rp = null; try { rp = ISLE.World.report(); } catch (e) { console.warn('역사책', e.message); } P.push(() => h('div', { cls: 'cover' }, h('div', { cls: 'pic' }, show(art('titleArt', [240, 140], 240, 140, '#3b7f86'), Math.min(innerWidth, 620) - 80)), h('div', { cls: 'row mid' }, s.nations.slice(0, 5).map(n => emblem(n, 24))), h('h2', {}, rp?.title || (sub ? `${sub.name}의 이야기` : '이 섬의 이야기')), h('p', { cls: 'years num' }, `${Y(ISLE.START)}부터 ${Y(s.year)}까지`), h('p', {}, s.over ? '한 섬의 처음과 끝' : '아직 쓰이고 있는 책'), h('p', { cls: 'muted sm' }, `섬 번호 ${s.seed}`)));
    const data = () => { if ((s.hist || []).length > 1) P.push(() => [h('h2', {}, '땅의 주인이 바뀐 길'), h('p', { cls: 'years' }, '색이 넓을수록 땅이 넓은 나라'), chart(s.hist), landTable()]); if (rp?.facts?.length) P.push(() => [h('h2', {}, '숫자로 보는 섬'), h('p', { cls: 'years' }, '지금까지'), h('dl', { cls: 'dl big' }, rp.facts.map(f => [h('dt', {}, f.t), h('dd', { cls: 'num' }, typeof f.v === 'number' ? num(f.v) : String(f.v))]))]); };
    const ageAt = y => { let e = 0; for (const a of s.ages || []) if (a.y <= y && a.e > e) e = a.e; return s.ages?.length ? e : eraOfYear(y); }, W = Math.min(innerWidth, 620) - 70, chArt = c => { const q = c.kind === 'picks' && (c.picks || []); return q && q.length ? [q[0].art || c.art, ageAt(q[0].y)] : [c.art, c.era]; }, pk = p => h('div', { cls: 'pk' }, p.art ? h('span', { cls: 'pa' }, picture(p.art, ageAt(p.y), 120, s.seed)) : null, h('div', { cls: 'pt' }, h('small', { cls: 'num' }, Y(p.y)), h('b', {}, p.t), h('p', { cls: 'pl' }, `‘${p.l}’`), h('p', {}, p.r)), (p.back || []).map(b => h('p', { cls: 'bk' }, h('b', {}, b.y > p.y ? `${Math.max(1, Math.round(b.y - p.y))}년 뒤` : '그 뒤'), ' ', b.t)));
    const page = c => P.push(() => [h('h2', {}, c.title || ''), h('p', { cls: 'years num' }, c.years || ''), c.art ? h('figure', {}, (([a, e]) => cardArt(a, W, e))(chArt(c))) : null, (c.big || []).length ? h('div', { cls: 'bigs' }, c.big.map(t => h('p', {}, t))) : null, (c.picks || []).length ? [c.kind === 'picks' ? null : h('h3', {}, '이때 내가 고른 일'), c.picks.map(pk)] : null, (c.lines || c.text || []).length ? h('div', { cls: 'lines' }, (c.lines || c.text).map(t => h('p', { cls: 'ln' }, typeof t === 'string' ? t : t.t))) : null]);
    const ch = rp?.chapters || []; ch.filter(c => c.kind === 'picks' || c.kind === 'age' || !c.kind).forEach(page); data(); ch.filter(c => c.kind && c.kind !== 'picks' && c.kind !== 'age').forEach(page);
    const g = (s.people || []).filter(p => p.died != null && (p.nick || p.ruler) && (p.hist || []).length).sort((a, b) => b.hist.length - a.hist.length).slice(0, 8); if (g.length) P.push(() => [h('h2', {}, '기억할 사람들'), h('p', { cls: 'years' }, '지금 기록에 남은 이름'), g.map(p => h('div', { cls: 'item' }, face(p, 48), h('span', { cls: 'grow' }, h('b', {}, pname(p)), h('p', {}, `${nat(p.nation)?.name || ''}, ${age(p)}`), h('p', {}, p.hist[p.hist.length - 1].t))))]); P.push(() => lastPage(rp?.last || {})); return P;
  }
  function lastPage(L) {
    const s = S(), w = me() || top() || s.nations[0], fell = me() && !me().alive, K = ['힘', '돈', '학문', '문화', '행복'], I = ['army', 'gold', 'know', 'culture', 'happy'], nk = String(L.nick || '이름을 기다리는 섬'), cutAt = nk.lastIndexOf(' ', nk.length - 3), kg = L.king, bt = L.betray, kp = kg && (per(kg.id) || { id: kg.id, name: kg.name, sex: kg.sex, face: kg.face, nation: kg.nation, house: null, trait: '침착', cls: 'melee', born: kg.y0 - 25, died: kg.y1, ruler: true });
    return [h('h2', {}, '이 섬이 남긴 이름'), h('div', { cls: 'award' }, cutAt > 0 ? h('small', {}, nk.slice(0, cutAt)) : null, h('b', {}, cutAt > 0 ? nk.slice(cutAt + 1) : nk)), h('div', { cls: 'scores' }, K.map((k, i) => { const v = Math.min(100, Math.round(fell ? s.flags?.uiBest?.[k] || 0 : grade(w, k))); return h('div', { cls: 'sc seg10' }, icon(I[i]), h('span', {}, k), h('u', {}, Array.from({ length: 10 }, (_, q) => h('i', { cls: v >= q * 10 + 5 ? 'on' : '' }))), h('b', { cls: 'num' }, v)); })), h('p', { cls: 'muted sm' }, `${w.name}의 다섯 점수` + (fell ? ', 가장 좋았을 때' : '')),
      h('h3', {}, '가장 훌륭한 왕'), kg ? h('div', { cls: 'item' }, face(kp, 48), h('span', { cls: 'grow' }, h('b', {}, `${kg.title} ${kg.name}`), h('p', { cls: 'tx' }, kg.t))) : h('p', { cls: 'note' }, '아직 이름을 남긴 왕이 없어요.'),
      h('h3', {}, '가장 큰 배신'), bt ? h('div', { cls: 'item' }, icon('betray', 32), h('span', { cls: 'grow' }, h('b', {}, Y(bt.y)), h('p', { cls: 'tx' }, bt.t))) : h('p', { cls: 'note' }, '이 섬에서는 아무도 동맹을 저버리지 않았어요.'),
      h('button', { cls: 'btn green fill go', id: 'again', on: () => { const go = () => { wipe(E.book); E.book = null; pick(newSeed()); }; s.over ? (store('isle_ui', null), go()) : ask('다른 섬으로 떠날까요?', '지금 섬은 새 섬이 시작되면 사라져요.', '떠난다', go); } }, icon('ship'), '다른 섬에 도전하기')];
  }
  function book() {
    closeSheet(); wipe(E.book); const P = pages(); let i = 0; const pg = h('div', { cls: 'page', tabindex: 0 }), no = h('span', { cls: 'num' }), pv = h('button', { cls: 'btn', id: 'bprev', on: () => go(-1) }, '앞 장'), nx = h('button', { cls: 'btn', id: 'bnext', on: () => go(1) }, '다음 장');
    const go = d => { i = Math.max(0, Math.min(P.length - 1, i + d)); if (d) Sound.play('page'); pg.className = 'page'; void pg.offsetWidth; if (d) pg.classList.add(d > 0 ? 'next' : 'prev'); const old = [...pg.childNodes]; pg.replaceChildren(); old.forEach(x => x.nodeType === 1 && wipe(x)); add(pg, [P[i]()]); pg.scrollTop = 0; requestAnimationFrame(() => E.book && more(pg, E.book)); no.textContent = `${i + 1} / ${P.length}`; pv.disabled = !i; nx.disabled = i === P.length - 1; };
    pg.addEventListener('scroll', () => E.book && more(pg, E.book), { passive: true }); let x0 = 0, y0 = 0; pg.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; }); pg.addEventListener('pointerup', e => { const d = e.clientX - x0; if (!e.target.closest('.chart') && Math.abs(d) > 60 && Math.abs(e.clientY - y0) < 50) go(d < 0 ? 1 : -1); });
    E.book = h('div', { id: 'book', cls: 'screen' }, h('div', { cls: 'bar' }, h('span', {}, '역사책'), h('button', { cls: 'btn', id: 'bclose', on: () => { wipe(E.book); E.book = null; pump(); } }, '덮기')), pg, h('div', { cls: 'foot' }, pv, no, nx)); uiEl.append(E.book); go(0);
  }
  function mend(H) { // 앞뒤보다 갑자기 푹 꺼진 기록은 앞 기록으로 메움
    const sum = e => (Array.isArray(e.land) ? e.land : Object.values(e.land || {})).reduce((a, b) => a + (b || 0), 0), o = [H[0]]; for (let i = 1; i < H.length; i++) { const a = sum(o[i - 1]), b = sum(H[i]), c = i + 1 < H.length ? sum(H[i + 1]) : a; o.push(b < a * .7 && (c > b * 1.25 || i === H.length - 1) || !b && a ? { y: H[i].y, land: o[i - 1].land } : H[i]); } return o;
  }
  function chart(H) {
    H = mend(H); // 섬 땅의 몫: 쌓은 넓이 그래프 + 손가락 따라 읽기
    const s = S(), W = 340, h0 = 210, L = 4, B = 24, N = s.nations, y0 = H[0].y, y1 = H[H.length - 1].y; const val = (e, id) => Math.max(0, (Array.isArray(e.land) ? e.land[N.findIndex(n => n.id === id)] ?? e.land[id] : e.land?.[id]) || 0), tot = e => N.reduce((a, n) => a + val(e, n.id), 0), mx = Math.max(1, ...H.map(tot)); const X = i => L + (W - L * 2) * i / (H.length - 1), YY = v => h0 - B - Math.round((h0 - B - 8) * v / mx / 2) * 2, px2 = v => Math.round(v / 2) * 2, stair = a => a.map((v, i) => (i ? `L${px2(X(i))},${YY(a[i - 1])}L` : '') + `${px2(X(i))},${YY(v)}`).join(''), riats = a => a.map((v, i) => i).reverse().map(i => `L${px2(X(i))},${YY(a[i])}` + (i ? `L${px2(X(i))},${YY(a[i - 1])}` : '')).join('');
    const NS = 'http://www.w3.org/2000/svg', sv = document.createElementNS(NS, 'svg'), el = (t, a, tx) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (tx) e.textContent = tx; sv.append(e); return e; }; sv.setAttribute('viewBox', `0 0 ${W} ${h0}`); sv.setAttribute('role', 'img'); sv.setAttribute('aria-label', '시대에 따라 나라마다 가진 땅의 크기'); const acc2 = H.map(() => 0);
    N.forEach(n => { const lo = acc2.slice(); H.forEach((e, i) => { acc2[i] += val(e, n.id); }); if (acc2.every((v, i) => v === lo[i])) return; el('path', { d: 'M' + stair(acc2) + riats(lo) + 'Z', fill: shade(n), stroke: 'rgba(35,20,11,.45)', 'stroke-width': 1, 'stroke-linejoin': 'miter', 'shape-rendering': 'crispEdges' }); });
    el('line', { x1: L, x2: W - L, y1: h0 - B, y2: h0 - B, stroke: '#664c33', 'stroke-width': 1 }); const M = H.length >> 1, sh = y => (y < 0 ? '기원전 ' : '') + Math.abs(Math.round(y)); el('text', { x: L, y: h0 - 6 }, sh(y0)); if (H.length > 4) el('text', { x: X(M), y: h0 - 6, 'text-anchor': 'middle' }, sh(H[M].y)); el('text', { x: W - L, y: h0 - 6, 'text-anchor': 'end' }, sh(y1));
    const ln = el('line', { y1: 4, y2: h0 - B, stroke: '#23140b', 'stroke-width': 2, visibility: 'hidden' }), tip = h('div', { cls: 'tip', hidden: true }), box = h('div', { cls: 'chart' }, sv, tip);
    const mv = e => { const r = sv.getBoundingClientRect(), f = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), i = Math.round(f * (H.length - 1)), t = tot(H[i]) || 1; ln.setAttribute('x1', X(i)); ln.setAttribute('x2', X(i)); ln.setAttribute('visibility', 'visible'); tip.hidden = false; tip.replaceChildren(h('b', {}, Y(H[i].y)), ...N.filter(n => val(H[i], n.id) > 0).sort((a, b) => val(H[i], b.id) - val(H[i], a.id)).slice(0, 7).map(n => h('div', {}, h('i', { cls: 'sw', c: shade(n) }), `${n.name} ${Math.round(val(H[i], n.id) / t * 100)}%`))); if (f < .5) { tip.style.left = 'auto'; tip.style.right = '4px'; } else { tip.style.right = 'auto'; tip.style.left = '4px'; } }; box.addEventListener('pointermove', mv); box.addEventListener('pointerdown', mv); box.addEventListener('pointerleave', () => { tip.hidden = true; ln.setAttribute('visibility', 'hidden'); }); return box;
  }
  const landTable = () => h('table', { cls: 'tbl' }, h('tr', {}, ['나라', '땅', '사람', '시대'].map(t => h('th', {}, t))), S().nations.map(n => h('tr', {}, h('td', {}, h('span', { cls: 'key' }, h('i', { cls: 'sw', c: shade(n) }), n.name)), h('td', { cls: 'num' }, n.alive ? num(n.land) : '사라짐'), h('td', { cls: 'num' }, n.alive ? num(n.pop) : ''), h('td', {}, n.alive ? ISLE.ERAS[n.era] : ''))));

  /* ───────── 끝 ───────── */
  function backWay() { // 망명한 집안이 되찾을 수 있는 옛 도시
    const s = S(), id = s.player, n = nat(id); if (!n) return null; const lead = (s.people || []).filter(p => p.died == null && !p.ruler && s.year - p.born >= 16 && (p.exile === id || p.house === n.house)).sort((a, b) => (b.house === n.house) - (a.house === n.house) || b.level - a.level)[0];
    const by = {}; s.cities.forEach(c => { if (c.origin === id && !c.ruined && c.nation >= 0 && nat(c.nation)?.alive) (by[c.nation] = by[c.nation] || []).push(c); }); const w = Object.entries(by).map(([k, l]) => ({ from: +k, l: l.sort((a, b) => a.capital - b.capital || b.pop - a.pop), all: s.cities.filter(c => c.nation === +k && !c.ruined).length })).filter(o => o.all > 1).sort((a, b) => b.l.length - a.l.length)[0];
    if (s.nations.filter(x => x.alive).length >= 8) return { no: '섬에 나라가 너무 많아 설 자리가 없어요' }; if (!w) return { no: '되찾을 옛 도시가 남아 있지 않아요' }; if (!lead) return { no: '집안사람이 아무도 남지 않았어요' }; return { from: w.from, ids: w.l.slice(0, Math.min(2, w.all - 1)).map(c => c.id), lead, city: w.l[0] };
  }
  function goOn(id) { const s = S(); s.over = null; ISLE.World.setPlayer(id); if (s.flags) s.flags.uiBest = {}; play(true); save(); }
  function fallen() {
    const s = S(), m = me(), w = backWay(), lord = s.cities.find(c => c.origin === m.id && c.nation >= 0), by = lord && nat(lord.nation); Sound.play('lose'); Sound.music('hut'); const o = s.over;
    const pickN = () => screen('end', h('div', { cls: 'px' }, h('h2', {}, '어느 나라로 이어 할까요?'), h('div', { cls: 'natl' }, s.nations.filter(n => n.alive).sort((a, b) => b.land - a.land).map(n => link(emblem(n, 48), n.name, `${n.gov}, ${ISLE.ERAS[n.era]}, 사람 ${num(n.pop)}`, () => goOn(n.id), per(n.ruler) ? face(per(n.ruler), 48) : null))), h('button', { cls: 'btn pale fill', on: fallen }, '뒤로')));
    screen('end', h('div', { cls: 'px' }, show(art('card', ['exile', m.era, s.seed], 240, 120, '#3b7f86'), 240, 'ctr'), h('h2', {}, `${J(m.name, '이', '가')} 무너졌어요`), h('p', { cls: 'lead' }, `${Y(o?.year ?? s.year)}, ${m.born != null ? `${Math.max(1, Math.round((o?.year ?? s.year) - m.born))}년을 이어 온 나라였어요. ` : ''}${by ? `옛 도시에는 ${by.name}의 깃발이 걸렸어요.` : ''}`),
      h('div', { cls: 'stack', css: 'margin-top:14px' }, h('button', { cls: 'btn main tall', id: 'fback', disabled: !w || !!w.no, on: () => { let id = -1; const e = nat(w.from), lead = w.lead; try { ISLE.World.withR(s, R => { id = ISLE.World.splitNation(s, w.from, w.ids, { how: 'revive', why: `${J(lead.name, '이', '가')} 옛 깃발을 들고 ${J(w.city.name, '으로', '로')} 돌아왔다`, ruler: lead.id, R }); if (id >= 0) { delete lead.exile; ISLE.People.newNation?.(s, id, R, lead.id); } }); } catch (x) { console.error('되찾기', x); } if (id < 0) return toast('아직 때가 아니에요. 다른 길을 골라 주세요.'); goOn(id); toast(`${J(w.city.name, '을', '를')} 되찾았어요. ${J(e.name, '이', '가')} 노려보고 있어요.`); } }, w && w.lead ? face(w.lead, 48) : icon('flag', 32), h('span', { cls: 'grow' }, '망명 가문으로 되찾기', h('small', {}, w && w.no ? w.no : `${w.lead.name}, ${w.city.name}에서 다시 시작`))),
        h('button', { cls: 'btn blue tall', id: 'fother', on: pickN }, icon('flag', 32), h('span', { cls: 'grow' }, '다른 나라로 이어 하기', h('small', {}, '이 섬의 이야기를 다른 왕으로'))), h('button', { cls: 'btn tall', id: 'fbook', on: () => finale() }, icon('book', 32), h('span', { cls: 'grow' }, '역사책 보고 끝내기', h('small', {}, '우리가 남긴 것과 점수'))))));
  }
  function curtain(f) { // 2030년 마무리 장면
    const n = me() || top(), pk = (f.picks || []).slice(0, 3); Sound.play('bell'); Sound.music('lights'); screen('end', h('div', { cls: 'px' }, picture(f.art || 'camp', f.era ?? (n ? n.era : 6), Math.min(innerWidth - 70, 380), 1), h('h2', {}, f.title || '여기까지 왔어요'), [].concat(f.text || []).map(t => h('p', { cls: 'fin' }, t)), pk.map(p => typeof p === 'string' ? h('p', { cls: 'fin' }, p) : h('div', { cls: 'item' }, p.art ? picture(p.art, p.era ?? eraOfYear(p.y), 120, 1) : null, h('span', { cls: 'grow' }, h('p', {}, (p.y != null ? Y(p.y) : '') + (p.t && p.pick ? ', ' + p.t : '')), h('b', {}, p.pick || p.l || p.t || ''), p.r ? h('p', {}, p.r) : null))), h('button', { cls: 'btn main fill go', id: 'fin', on: finale }, '우리가 남긴 것 보기')));
  }
  function end() { closeAll(); let f = null; if (S().over?.kind === 'end') try { f = (ISLE.Events?.finale || ISLE.events?.finale)?.(S()); } catch (e) { console.warn('마무리', e.message); } if (f && f.title) return curtain(f); S().over?.kind === 'fall' && me() ? fallen() : finale(); }
  const NTH = ['', '첫 번째', '두 번째', '세 번째', '네 번째', '다섯 번째', '여섯 번째', '일곱 번째', '여덟 번째'];
  function finale() {
    save();
    closeAll(); const s = S(), m = me(), o = s.over, fell = m && !m.alive, l = s.nations.filter(n => n.alive), sc = n => Object.values(n.score || {}).reduce((a, b) => a + (+b || 0), 0), w = m || l.slice().sort((a, b) => sc(b) - sc(a))[0] || s.nations[0], K = ['힘', '돈', '학문', '문화', '행복'], I = ['army', 'gold', 'know', 'culture', 'happy']; const mx = 100;
    const rk = l.slice().sort((a, b) => sc(b) - sc(a)), pos = m ? rk.indexOf(m) + 1 : 0, r = per(w.ruler); Sound.play('bell'); Sound.music('hut');
    const best = k => s.nations.slice().sort((a, b) => (b.score?.[k] || 0) - (a.score?.[k] || 0))[0];
    screen('end', h('div', { cls: 'px' }, r ? face(r, 96) : emblem(w, 72), h('h2', {}, m && !m.alive ? `${m.name}의 이야기가 끝났어요` : o?.year >= ISLE.END - 1 ? `${Y(o.year)}, 여기까지 왔어요` : '섬이 조용해졌어요'), h('p', { cls: 'lead' }, m ? m.alive ? `${rk.length}나라 가운데 ${NTH[pos] || pos + '번째'}로 빛났어요. 걸어온 길이 모두 책에 남았어요.` : `${Y(o?.year ?? s.year)}, 이름은 사라졌지만 책에는 남았어요.` : `가장 빛난 나라는 ${w.name}예요.`.replace(w.name + '예요', J(w.name, '이에요', '예요'))),
      h('h3', {}, m ? '우리가 남긴 것' : `${w.name}의 발자취`), h('div', { cls: 'scores' }, K.map((k, i) => { const v = fell ? +s.flags?.uiBest?.[k] || 0 : grade(w, k); return h('div', { cls: 'sc' }, icon(I[i]), h('span', {}, k), h('u', {}, h('i', { css: `width:${Math.max(2, v / mx * 100)}%` })), h('b', { cls: 'num' }, num(v)), h('small', {}, fell ? '가장 좋았을 때' : best(k) === w ? '섬에서 으뜸' : `으뜸 ${best(k).name}`)); })), h('div', { cls: 'stack', css: 'margin-top:16px' }, h('button', { cls: 'btn main', id: 'ebook', on: book }, icon('book'), '역사책 읽기'), h('div', { cls: 'cmds' }, h('button', { cls: 'btn pale', id: 'elook', on: () => { closeScreen(); if (s.over?.kind === 'fall' && ISLE.World.watch) { ISLE.World.watch(); play(true); } else { lookAfter = true; toast('섬을 둘러보세요. 설정에서 처음 화면으로 나갈 수 있어요.'); } } }, o?.kind === 'fall' && ISLE.World.watch ? '남은 섬 구경' : '섬 둘러보기'), h('button', { cls: 'btn', id: 'enew', on: () => { store('isle_ui', null); title(); } }, '새 섬')))));
  }

  /* ───────── 고리 ───────── */
  let savedOk = true, memSave = null;
  function save() { if (mode !== 'game' || !S()) return; noteBest(); try { const l = ISLE.Events.getSeen?.(S()); if (Array.isArray(l)) store('isle_seen_cards', JSON.stringify(l)); } catch (e) { console.warn('지난 판 기억', e.message); } try { const x = ISLE.World.save(); const m = me(); if (typeof x === 'string') { savedOk = store('isle_save', x) !== null; } store('isle_ui', JSON.stringify({ name: m ? m.name : '', year: S().year })); } catch (e) { console.warn('저장', e.message); } lastSave = performance.now(); }
  UI.save = save;
  const inGap = () => S().clock?.mode === 'gap' || !!S().clock?.hold; // hold: 세월 도중 큰 싸움에서 잠깐 멈춤
  const busy = () => !!(E.modal || E.era || E.book || ISLE.BattleView?.isOpen?.());
  function pump() {
    if (mode !== 'game' || busy() || E.screen || (E.sheet && !wide())) return; const s = S(); // 폰에서는 창을 읽는 동안 기다렸다가 닫으면 뜸
    if (s.clock?.mode === 'gap' && !s.pending?.[0]?.pass) return; if (s.pending?.[0]?.pass) return card(s.pending[0]); if (recapDue && s.clock?.recap?.length) return recap(); if (s.battles?.length) return battle(s.battles[0]); if (s.pending?.length) return s.pending[0].opts?.length ? card(s.pending[0]) : void s.pending.shift(); if (s.over && !lookAfter) return end(); const o = s.player >= 0 && !E.sheet && offers()[0]; if (o && nat(o.from)) return offer(o); const cp = s.player >= 0 && !E.sheet && newCap(); if (cp) return captive(cp);
  }
  function tune() { if (mode !== 'game') return; const n = me() || top(); if (n) Sound.music(n.era < 2 ? 'hut' : n.era < 3 ? 'castle' : n.era < 5 ? 'steam' : 'lights'); }
  function grade(n, k) { const v = +n?.score?.[k] || 0; if (k === '행복') return Math.round(v); const o = Math.max(0, ...S().nations.filter(x => x.alive && x !== n).map(x => +x.score?.[k] || 0)); return Math.round(v >= 100 ? 70 + 28 * Math.max(0, 1 - o / 100) : v * .7); }
  function noteBest() { const s = S(), m = me(); if (!m || !m.alive || !s.flags) return; const b = s.flags.uiBest = s.flags.uiBest || {}; for (const k in m.score) b[k] = Math.max(b[k] || 0, grade(m, k)); }
  function tick() {
    const s = S(), was = s.clock?.mode; let ok; inTick = true; try { ok = ISLE.World.step(); } catch (e) { console.error('흐름', e); setSpeed(0); toast('흐름이 잠시 멈췄어요. 저장된 곳부터 이어 할 수 있어요.'); return false; }
    inTick = false; if (s.tick % 4 === 0) noteBest(); if (gapEl) { relayAdd(); if (s.tick % 4 === 0) relayNote(); }
    if (was === 'gap' && !inGap()) { recapDue = true; } hud(); banner(); if (!E.sheet && !E.modal && s.player >= 0 && s.clock?.mode !== 'gap' && (offers().length || newCap())) pump(); if (E.sheet && !down) redraw(); if (s.tick % 8 === 0 && !E.modal) tune(); return ok;
  }
  function frame(t) {
    requestAnimationFrame(frame); const dt = Math.min(.1, (t - lastT) / 1000 || 0); lastT = t; if (!S() || document.hidden) return;
    if (!ISLE.BattleView?.isOpen?.() && !E.book) ISLE.MapView?.draw?.(speed || mode !== 'game' ? dt * (mode === 'game' && S().clock?.mode !== 'gap' ? Math.min(2, speed || 1) : 1) : 0);
    if (mode !== 'game') return; const gap = inGap(); if (gap && !gapEl) gapOn(); if (!gap && gapEl) gapOff();
    if (eraQ && !busy() && !E.screen) return eraShow();
    if (busy() || E.screen) return; if (S().battles?.length || S().pending?.[0]?.pass || (!gap && (S().pending?.length || recapDue)) || (S().over && !lookAfter)) return pump();
    skirmTick(dt); if (S().over) return; if (gap && gapEl) gapDraw(speed ? dt : 0); if (speed) { acc += dt * (gap ? (gapFast ? 14 : 2.7) : speed / T1); let g = 0; while (acc >= 1 && g++ < 2) { acc -= 1; tick(); if (S().pending?.length || S().battles?.length || S().over) { acc = 0; break; } } if (acc > 1) acc = 1; }
    if (t - lastSave > 5000) save();
  }
  ISLE.on('era-gap-end', () => { if (mode === 'game') recapDue = true; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); Sound.sleep(); } else { lastT = performance.now(); Sound.wake(); } });
  addEventListener('pagehide', save); addEventListener('pointerdown', () => { down = true; if (store('isle_sound') === '1' && !Sound.on) Sound.set(true); }, true); ['pointerup', 'pointercancel'].forEach(e => addEventListener(e, () => { setTimeout(() => { down = false; }, 60); }, true));
  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(place, 80); });
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.key === 'Escape') { if (E.book) E.book.querySelector('#bclose').click(); else closeSheet(); } if (mode !== 'game' || e.target.tagName === 'BUTTON' && e.key === ' ') return; if (e.key === ' ') { e.preventDefault(); setSpeed(speed ? 0 : last1); } else if ('124'.includes(e.key)) setSpeed(+e.key); if (E.book && e.key === 'ArrowRight') E.book.querySelector('#bnext').click(); if (E.book && e.key === 'ArrowLeft') E.book.querySelector('#bprev').click(); });

  UI.debug = {
    era(e) { eraQ = { nation: (me() || top()).id, era: e }; }, sign, willKept,
    start(seed, player = 0) { closeScreen(); store('isle_seen', '1'); make(seed); begin(player); return S().seed; }, speed(n) { speed = n; setSpeed(n); }, fast(n) { quick(n); if (E.modal && mode === 'game') closeModal(); recapDue = false; hud(); gapOff(); ISLE.MapView?.setState?.(S()); return S().year; },
    clear() { closeAll(); recapDue = false; hud(); pump(); }, raw(n) { for (let i = 0; i < n; i++) { if (S().pending?.length || S().battles?.length || S().over) break; tick(); } return S().year; }, open(k, a) { closeSheet(); open({ nation: vNation, nations: vNations, people: vPeople, person: vPerson, house: vHouse, ledger: vLedger, out: vOut, news: vNews, set: vSet }[k], a); }, book, end, pump, title
  };
  UI.start = function (d0) { memSave = d0?.play && d0.save || null; const pr = n => Math.max(Math.ceil(13 * dpr() / 12), Math.round(n * dpr() / 12)) * 12 / dpr(); [15, 17, 20, 24, 32].forEach(n => document.documentElement.style.setProperty('--f' + n, pr(n) + 'px'));
    uiEl.append(E.toasts = h('div', { id: 'toasts' })); try { ISLE.MapView?.init?.(mapEl); ISLE.MapView?.onTap?.(tap); } catch (e) { console.error('지도', e); }
    if ((store2('isle_playing') === '1' && hasSave()) || memSave) { if (!resume()) title(); } else title(); requestAnimationFrame(frame);
  };
  function webFont() { // 본문 고딕(구글 글꼴)은 첫 화면이 뜬 뒤에 부름
    if (document.getElementById('gfont')) return; const l = document.createElement('link'); l.id = 'gfont'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Do+Hyeon&family=Noto+Sans+KR:wght@400;500;700&display=swap'; l.onload = () => { document.fonts?.load('16px "Do Hyeon"', '섬').then(() => ISLE.MapView?.fonts?.(), () => { }); }; document.head.append(l);
  }
  function boot() { // 그림과 이전 판의 상태를 읽고 시작. 늦으면 그대로 시작
    const hot = window.claude?.hot; let on = false, d0 = {}, im = false, ho = !hot?.ready; const go = f => { if (on || !(f || im && ho)) return; on = true; E.wait?.remove(); setTimeout(webFont, 300);
      if (d0.play) { if (d0.save) store('isle_save', d0.save); if (d0.ui) store('isle_ui', d0.ui); if (hasSave()) store2('isle_playing', '1') } UI.start(d0); };
    if (hot) { try { hot.snapshot?.(() => { if (mode !== 'game') return { play: false }; save(); return { play: true, speed, save: savedOk ? null : ISLE.World.save(), ui: store('isle_ui') }; }); } catch (e) { console.warn('이어짐', e.message); } if (hot.ready) try { hot.ready(d => { d0 = d || {}; ho = true; go(); }); } catch (e) { ho = true; } else d0 = hot.data || {}; }
    let p; try { p = ISLE.loadImages?.(); } catch (e) { console.warn('그림', e.message); } if (p && p.then) { uiEl.append(E.wait = h('div', { cls: 'screen load' }, h('p', {}, '안개가 걷히고 있어요'))); const f = () => getImg('card_camp').then(() => { im = true; go(); }); p.then(f, f); } else im = true; setTimeout(() => go(true), 9000); go();
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', boot); else boot();
})();
