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
  const S = () => ISLE.S, dpr = () => window.devicePixelRatio || 1;
  const blank = (w, hh, c) => { const v = document.createElement('canvas'); v.width = w; v.height = hh; if (c) { const x = v.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, w, hh); } return v; };
  function art(fn, args, w, hh, c) { let r = null; try { r = ISLE.ART && ISLE.ART[fn] && ISLE.ART[fn](...args); } catch (e) { console.warn('그림', fn, e.message); } if (Array.isArray(r)) r = r[0]; return r && r.width ? r : blank(w, hh, c); }
  function show(cv, max, cls) { // 원본은 두고 베껴서, 정수 배율로 보여 줌
    const o = blank(cv.width, cv.height), x = o.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(cv, 0, 0);
    const k = Math.floor(max * dpr() / cv.width + .01), w = k >= 1 ? cv.width * k / dpr() : max; o.style.width = w + 'px'; o.style.height = w * cv.height / cv.width + 'px';
    if (k < 1) o.style.imageRendering = 'auto'; if (cls) o.className = cls; o.setAttribute('aria-hidden', 'true'); return o;
  }
  const icon = (n, s = 16) => show(art('icon', [n, 16], 16, 16), s, 'ic');
  const colorOf = n => { const c = n && n.color; return typeof c === 'number' ? ISLE.COLORS[((c % 8) + 8) % 8] : c && c.main ? c : { main: typeof c === 'string' ? c : '#7d6a4c', dark: '#3b2c1c', light: '#e5d3a5' }; };
  const nat = i => S().nations.find(n => n.id === i), per = i => S().people && S().people.find(p => p.id === i), hou = i => S().houses && S().houses.find(x => x.id === i);
  const shade = n => { let k = 0; for (const o of S().nations) { if (o === n) break; if (o.color === n.color) k++; } const c = colorOf(n); return [c.main, c.light, c.dark][k % 3]; }; // 같은 색 나라가 여럿이면 밝기로 가름
  const crestOf = n => { const o = hou(n.house); return o ? o.crest : n.id; };
  const emblem = (n, s = 24) => show(art('emblem', [n.color, crestOf(n), 24], 24, 24, colorOf(n).main), s, 'emb');
  const eraOfYear = y => y < -2500 ? 0 : y < 500 ? 1 : y < 1450 ? 2 : y < 1790 ? 3 : y < 1900 ? 4 : y < 1945 ? 5 : 6;
  function face(p, s = 48, mood) {
    const n = p && nat(p.nation), era = p && p.died != null ? eraOfYear(p.died) : n ? n.era : 0;
    const cv = p ? art('portrait', [p, { era, mood: mood || (p.died != null ? 'calm' : undefined), color: n ? n.color : 0, S: S() }], 96, 96, colorOf(n).dark) : blank(96, 96, '#8a7552');
    return h('span', { cls: 'face' + (p && p.died != null && mood !== 'last' ? ' gone' : ''), c: colorOf(n).main }, show(cv, s));
  }
  const me = () => S() && S().player >= 0 ? nat(S().player) : null;
  const top = () => { const a = S().nations.filter(n => n.alive); return a.sort((x, y) => (y.land || 0) - (x.land || 0))[0]; };
  const num = v => { v = Math.round(v || 0); const a = Math.abs(v); return a >= 1e8 ? (v / 1e8).toFixed(1) + '억' : a >= 1e6 ? Math.round(v / 1e4) + '만' : a >= 1e4 ? (v / 1e4).toFixed(1).replace('.0', '') + '만' : v.toLocaleString('ko'); };
  const Y = y => ISLE.yearText(y), pname = p => p ? (p.nick ? p.nick + ' ' : '') + p.name : '알 수 없는 사람';
  const rel = (a, b) => S().rel[a + '_' + b] || S().rel[b + '_' + a] || { like: 0, trust: 50, state: 'peace', why: [] };
  const RS = { war: ['전쟁 중', 'war'], ally: ['동맹', 'ally'], trade: ['장사 사이', 'trade'], peace: ['평화', 'peace'] };
  const RULER = { 부족: '족장', 왕국: '왕', 귀족정: '왕', 제국: '황제', 공화국: '의장', 독재: '총통', 민주국: '대통령' };
  const rtitle = n => { const p = per(n.ruler); let t; try { t = p && ISLE.People?.title?.(S(), p); } catch (e) { } return t || RULER[n.gov] || '왕'; };
  const POL = [['grow', '살림', 'food'], ['trade', '장사', 'trade'], ['learn', '학문', 'know'], ['culture', '문화', 'culture'], ['war', '싸움 준비', 'war'], ['peace', '평화', 'peace']];
  const TRAITS = { 용감: 'war', 침착: 'shield', 다혈질: 'fire', 충성: 'heart', 야망: 'crown', 다정: 'happy' };
  const wide = () => innerWidth >= 860;

  /* ───────── 상태 ───────── */
  let mode = 'title', speed = 1, last1 = 1, acc = 0, lastT = 0, lastSave = 0, sel = -1, down = false, recapDue = false, gapEl = null, gapFast = false, gapFrom = 0, seenLog = null, lookAfter = false;
  const E = {};       // 붙여 둔 요소
  let nav = [];       // 아래 판 겹침
  UI.state = () => ({ mode, speed, modal: !!E.modal, sheet: nav.length });

  function toast(t, k) {
    if (!t) return; const e = h('div', { cls: 'px' + (k ? ' ' + k : ''), role: 'status' }, t); while (E.toasts.children.length > 1) E.toasts.firstChild.remove(); E.toasts.append(e); setTimeout(() => e.remove(), 3400);
  }
  UI.toast = toast;
  function screen(id, ...kids) { closeScreen(); E.screen = h('div', { id, cls: 'screen' }, kids); uiEl.append(E.screen); return E.screen; }
  function closeScreen() { if (E.screen) E.screen.remove(); E.screen = null; }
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
  function make(seed) { ISLE.World.create(seed, -1); ISLE.MapView?.setState?.(ISLE.S); ISLE.MapView?.select?.(-1); }
  function quick(n) { // 카드·싸움까지 스스로 처리하며 n번
    for (let i = 0; i < n && !S().over; i++) { auto1(); ISLE.World.step(); } auto1();
  }
  function auto1() {
    const s = S(); let g = 0;
    while (s.pending && s.pending.length && g++ < 20) { const c = s.pending[0]; try { ISLE.Events.choose(Math.abs((c.uid | 0) + s.tick) % c.opts.length); } catch (e) { console.error('카드', c.id, e); } if (s.pending[0] === c) s.pending.shift(); }
    while (s.battles && s.battles.length && g++ < 40) { const q = s.battles[0]; settle(q, ISLE.People.autoResolve(q)); }
  }
  function title() {
    mode = 'title'; store2('isle_playing', null); closeAll(); if (E.hud) E.hud.remove(), E.hud = null;
    let seedV = newSeed(); make(newSeed()); let warm = 0; // 뒤에서 살아 있는 섬
    const warmUp = () => { if (mode !== 'title') return; const t = performance.now(); while (warm < 220 && performance.now() - t < 12) { quick(1); warm++; } if (warm < 220) setTimeout(warmUp, 30); else ISLE.MapView?.setState?.(S()); }; setTimeout(warmUp, 60);
    let info = null; try { info = JSON.parse(store('isle_ui')); } catch (e) { }
    const inp = h('input', { id: 'seed', inputmode: 'numeric', maxlength: 6, value: seedV, 'aria-label': '섬 번호' });
    inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, ''); });
    screen('title',
      h('div', { cls: 'logo' }, h('h1', {}, '섬 문명'), h('p', {}, '아무도 없던 섬에 첫 불빛이 켜져요')),
      h('div', { cls: 'stack' },
        info && h('button', { cls: 'btn main two', id: 'cont', on: resume }, h('span', {}, '이어하기'), h('small', {}, (info.name ? info.name + ', ' : '구경, ') + Y(info.year))),
        h('button', { cls: 'btn' + (info ? '' : ' main'), id: 'new', on: () => { const v = +inp.value || seedV; info ? ask('새 섬을 시작할까요?', '지금 이어 하던 섬은 새 섬이 시작되면 사라져요.', '새로 시작', () => pick(v)) : pick(v); } }, '새 섬 시작'),
        h('div', { cls: 'seed px' }, h('label', { for: 'seed' }, '섬 번호'), inp, h('button', { cls: 'btn pale', on: () => { inp.value = seedV = newSeed(); } }, '바꾸기')),
        h('div', { cls: 'row' }, h('button', { cls: 'btn grow', id: 'helpb', on: () => help() }, icon('book'), '도움말'), soundBtn('btn grow'))));
    Sound.music('hut'); place(); ISLE.MapView?.center?.(ISLE.W / 2, ISLE.H / 2);
  }
  function soundBtn(cls) {
    const b = h('button', { cls, 'aria-pressed': String(Sound.on), on: () => { Sound.set(!Sound.on); draw(); } }); const draw = () => { b.replaceChildren(icon(Sound.on ? 'sound' : 'mute'), Sound.on ? '소리 켜짐' : '소리 꺼짐'); b.setAttribute('aria-pressed', String(Sound.on)); }; draw(); return b;
  }
  function store2(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function resume() {
    let ok = false; try { const t = store('isle_save'); ok = !!t && ISLE.World.load(t); if (ok && ok.nations) ISLE.S = ok; } catch (e) { console.warn('이어하기', e.message); }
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
        h('button', { cls: 'btn main fill take', on: () => begin(n.id) }, '이 부족을 이끌기'));
    }));
    screen('pick',
      h('div', { cls: 'bar wood' }, h('button', { cls: 'btn', 'aria-label': '뒤로', on: title }, icon('close')), h('h2', { cls: 'grow' }, '어느 부족을 이끌까요?')),
      h('div', { cls: 'pickbox' }, h('div', { cls: 'row mid' }, h('button', { cls: 'btn pale', id: 'reroll', on: () => pick(newSeed()) }, '다른 섬'), h('button', { cls: 'btn', id: 'watch', on: () => begin(-1) }, icon('auto'), '구경만 하기')), cards));
    place(); let cur = -1;
    const look = () => { const m = cards.scrollLeft + cards.clientWidth / 2; let b = null, bd = 1e9; [...cards.children].forEach(c => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - m); if (d < bd) bd = d, b = c; }); if (!b || cur === +b.dataset.n) return; cur = +b.dataset.n; see(cur); };
    const see = id => { const c = S().cities.find(c => c.nation === id); ISLE.MapView?.select?.(id); if (c) ISLE.MapView?.focus?.(c.x, c.y); };
    cards.addEventListener('scroll', look, { passive: true }); [...cards.children].forEach(c => c.addEventListener('pointerenter', () => { if (wide()) see(+c.dataset.n); })); look();
  }
  function begin(id) { ISLE.World.setPlayer(id); play(false); save(); if (store('isle_seen') !== '1') { store('isle_seen', '1'); help(); } }

  /* ───────── 놀이 화면 ───────── */
  function play(isLoad) {
    closeAll(); closeScreen(); mode = 'game'; lookAfter = false; acc = 0; seenLog = null; recapDue = false; store2('isle_playing', '1'); ISLE.MapView?.setState?.(S());
    if (E.hud) E.hud.remove();
    E.date = h('div', { id: 'date' }); E.speeds = h('div', { id: 'speeds' }, [[0, 'pause', '멈춤'], [1, 'play', '보통 빠르기'], [2, 'fast1', '두 배'], [4, 'fast2', '네 배']].map(([v, i, t]) => h('button', { cls: 'btn', 'data-v': v, 'aria-label': t, on: () => setSpeed(v) }, icon(i))));
    E.top = h('div', { id: 'top', cls: 'wood' }, E.date, E.speeds);
    E.king = h('button', { id: 'king', on: () => { const m = me(); m ? open(vNation, m.id) : open(vNations); } }); E.ranks = h('div', { id: 'ranks' }); E.news = h('button', { id: 'news', 'aria-label': '소식 모두 보기', on: () => open(vNews) });
    E.low = h('div', { id: 'low', cls: 'wood' }, E.king, E.ranks, E.news, h('nav', { id: 'menu' }, [['flag', '나라', () => open(vNations)], ['crown', '인물', () => open(vPeople)], ['grudge', '장부', () => open(vLedger)], ['ship', '바깥', () => open(vOut)], ['book', '역사', () => book()], ['gear', '설정', () => open(vSet)]].map(([i, t, f]) => h('button', { cls: 'btn', 'data-m': t, on: () => { if (nav.length && nav[0].tag === t) return closeSheet(); closeSheet(); f(); if (nav[0]) nav[0].tag = t; } }, icon(i), t))));
    E.hud = h('div', { id: 'hud' }, E.top, E.low); uiEl.append(E.hud); setSpeed(isLoad ? 1 : speed || 1); hud(); place();
    const m = me(), c = S().cities.find(c => m ? c.nation === m.id && c.capital : c.capital && !c.ruined); news(); ISLE.MapView?.select?.(m ? m.id : -1); sel = m ? m.id : -1;
    if (c) ISLE.MapView?.center?.(c.x, c.y); if (S().clock?.recap?.length && S().clock.mode === 'live' && S().flags?.recapSeen !== S().clock.from) recapDue = false; pump();
  }
  function setSpeed(v) { speed = v; if (v) last1 = v; if (E.speeds) [...E.speeds.children].forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === v))); }
  UI.setSpeed = setSpeed;
  const kv = (i, v, t) => h('span', { cls: 'kv', title: t, 'aria-label': t + ' ' + v }, icon(i), h('b', { cls: 'num' }, v));
  function hud() {
    if (!E.hud) return; const s = S(), m = me(), n = m || top(), gap = s.clock?.mode === 'gap'; if (!n) return; const r = per(n.ruler);
    const mon = Math.floor((((s.year % 1) + 1) % 1) * 12), sea = { winter: '겨울', spring: '봄', summer: '여름', autumn: '가을' }[ISLE.SEASON(mon)];
    E.date.replaceChildren(h('b', { cls: 'num' }, Y(s.year)), h('small', {}, ISLE.ERAS[n.era] + ', ' + (gap ? '세월이 흐르는 중' : sea)));
    E.king.replaceChildren(...[r ? face(r, 48) : emblem(n, 48), h('span', { cls: 'grow' }, h('b', { cls: 'nm' }, m ? n.name : '구경 중'), h('small', {}, (m ? '' : '으뜸 나라 ' + n.name + ', ') + rtitle(n) + ' ' + (r ? r.name : '없음'))),
      h('span', { cls: 'kvs' }, kv('food', num(n.food), '식량'), kv('gold', num(n.gold), '돈'), kv('army', num(n.army), '군대'), kv('happy', Math.round(n.happy), '행복'))]);
    const al = s.nations.filter(x => x.alive).sort((a, b) => (b === m) - (a === m) || (b.land || 0) - (a.land || 0));
    E.ranks.replaceChildren(...al.map(x => { const st = m && x !== m ? rel(m.id, x.id).state : ''; return h('button', { cls: 'rank' + (x === m ? ' me' : ''), c: colorOf(x).main, 'aria-label': x.name + ' 보기', on: () => { closeSheet(); open(vNation, x.id); see(x); } }, h('span', {}, emblem(x, 24), st === 'war' ? icon('war') : st === 'ally' ? icon('ally') : null), x.name); }));
    news();
  }
  const see = n => { sel = n.id; ISLE.MapView?.select?.(n.id); const c = S().cities.find(c => c.nation === n.id && c.capital); if (c) ISLE.MapView?.focus?.(c.x, c.y); };
  function logs(min, f) { const l = S().log || []; return l.filter(e => (e.big || 0) >= min && (!f || f(e))); }
  const LI = { war: 'war', peace: 'peace', ally: 'ally', betray: 'betray', vassal: 'vassal', plague: 'plague', famine: 'famine', fire: 'fire', flood: 'flood', quake: 'quake', volcano: 'volcano', battle: 'melee', city: 'flag', tech: 'know', era: 'star', die: 'skull', death: 'skull', born: 'heart', marry: 'heart', wedding: 'heart', ruler: 'crown', crown: 'crown', rumor: 'rumor', ship: 'ship', outside: 'ship', trade: 'trade', festival: 'festival', rebel: 'fire', event: 'star', build: 'factory', spy: 'spy', grudge: 'grudge', promise: 'promise', gift: 'gift' };
  Object.assign(LI, { 시작: 'fire', decide: 'crown', echo: 'grudge', duel: 'melee', 물난리: 'flood', 지진: 'quake', dispute: 'rumor', 역병: 'plague', 발명: 'know', 불: 'fire', 날씨: 'food', 도시: 'flag', 도읍: 'crown', 분열: 'betray', defect: 'flag', 길: 'trade', exile: 'flee', 반란: 'fire', 정치: 'crown', 건물: 'factory', omen: 'rumor', march: 'army', captive: 'ring', 멸망: 'skull', fall: 'skull', break: 'betray', ledger: 'grudge', foe: 'grudge', free: 'flag', sea: 'ship', exec: 'skull', 시대: 'star', 부활: 'flag', revive: 'flag', 흉년: 'famine', 패권: 'crown', 황금기: 'festival', house: 'heart', sanction: 'trade', clash: 'melee', 매연: 'smog', 화산: 'volcano', 운석: 'meteor', will: 'crown', 통일: 'crown' });
  const licon = e => icon(LI[e.k] || (e.big > 1 ? 'star' : 'flag'));
  function news() {
    const m = me(), l = S().log || []; let a = []; for (let i = l.length - 1; i >= 0 && a.length < 5; i--) { const e = l[i]; if (e.big || !m || !e.n || !e.n.length || e.n.includes(m.id)) a.push(e); }
    E.news.replaceChildren(...(a.length ? a.map((e, i) => h('span', { cls: 'nl' + (e.big > 1 ? ' big' : '') + (i ? '' : ' first') }, licon(e), h('span', { cls: 't' }, e.t))) : [h('span', { cls: 'nl' }, h('span', { cls: 't' }, '아직 조용해요. 사람들이 움막을 짓고 있어요.'))]));
    const bt = E.news.getBoundingClientRect().bottom - 3; while (bt > 0 && E.news.children.length > 1 && E.news.lastChild.getBoundingClientRect().bottom > bt) E.news.lastChild.remove(); // 반쯤 잘린 줄은 빼기
  }
  function banner() { // 새로 생긴 큰일을 지도 위에 잠깐
    const l = S().log || [], t = l[l.length - 1]; if (seenLog === null) { seenLog = t; return; } if (t === seenLog) return; const i = l.lastIndexOf(seenLog), fresh = i < 0 ? l.slice(-6) : l.slice(i + 1); seenLog = t; if (S().clock?.mode === 'gap') return;
    const m = me(), b = fresh.filter(e => e.big > 1 && (!m || !e.n?.length || e.n.includes(m.id))).pop(); if (!b) return;
    if (E.ban) E.ban.remove(); E.ban = h('div', { id: 'ban', cls: 'px', role: 'status' }, licon(b), h('span', {}, b.t)); E.ban.style.top = E.top.offsetHeight + 12 + 'px'; E.hud.append(E.ban); const x = E.ban; setTimeout(() => x.remove(), 5200);
    Sound.play(b.k === 'war' || b.k === 'betray' ? 'war' : b.k === 'era' || b.k === '시대' ? 'era' : 'bell');
  }
  function tap(o) {
    if (mode !== 'game' || E.modal || !o) return; if (E.chip) E.chip.remove(); const s = S(); let t, sub, go, ic, gt = '보기';
    const st = o.sight && (typeof o.sight === 'object' ? o.sight : (s.sights || []).find(z => z.id === o.sight));
    if (st) { let q; try { q = ISLE.Events.tapSight(st.id); } catch (e) { console.error('작은 일', e); } if (q && q.t) { Sound.play(q.gift ? 'coin' : 'lift'); E.chip = h('div', { id: 'chip', cls: 'px' }, icon(q.gift ? 'gift' : 'heart', 32), h('p', { cls: 'grow st' }, q.t)); E.hud.append(E.chip); E.chip.style.bottom = (wide() ? 14 : E.low.offsetHeight + 12) + 'px'; const c = E.chip; setTimeout(() => c.remove(), 6000); hud(); } return; }
    const obj = (v, l) => v && typeof v === 'object' ? v : v != null && v !== -1 && v !== false ? l.find(x => x.id === v) : null;
    const city = obj(o.city, s.cities), army = obj(o.army, s.armies || []), mark = obj(o.mark, s.marks || []); let n = obj(o.nation, s.nations);
    if (army) { n = nat(army.nation); const hd = per(army.heroes?.[0]); t = J(n.name, '의', '의') + ' 군대'; sub = (hd ? hd.name + ' 이끎, ' : '') + '병사 ' + num(army.troops); ic = icon('army', 24); go = hd ? () => open(vPerson, hd.id) : () => open(vNation, n.id); gt = '대장 보기'; }
    else if (city) { n = nat(city.nation); t = city.name + (city.capital ? ' (수도)' : ''); sub = city.ruined ? '지금은 아무도 살지 않는 터' : (n ? n.name + ', ' : '') + '사람 ' + num(city.pop); ic = n ? emblem(n, 24) : icon('flag', 24); go = n && !city.ruined && (() => open(vNation, n.id)); gt = '나라 보기'; }
    else if (mark) { t = Y(mark.y0) + '의 흔적'; sub = mark.t; ic = icon(mark.kind === 'tomb' || mark.kind === 'battle' ? 'tomb' : 'flag', 24); }
    else if (n) { t = n.name; sub = n.gov + ', ' + ISLE.ERAS[n.era]; ic = emblem(n, 24); go = () => open(vNation, n.id); } else { E.chip = null; return; }
    E.chip = h('div', { id: 'chip', cls: 'px' }, ic, h('div', { cls: 'grow' }, h('b', {}, t), h('p', {}, sub)), go ? h('button', { cls: 'btn', on: () => { E.chip.remove(); closeSheet(); go(); } }, gt) : null);
    E.hud.append(E.chip); E.chip.style.bottom = (wide() ? 14 : E.low.offsetHeight + 12) + 'px'; const c = E.chip; setTimeout(() => c.remove(), 6000); if (n) { sel = n.id; ISLE.MapView?.select?.(n.id); }
  }

  /* ───────── 아래 판(창) ───────── */
  function open(view, arg) {
    nav.push({ view, arg, y: 0 }); if (E.chip) E.chip.remove();
    if (!E.sheet) {
      E.shade = h('div', { id: 'shade' }); E.shade.addEventListener('click', closeSheet); E.sh = h('div', { cls: 'head' }); E.sb = h('div', { cls: 'body' }); E.sheet = h('section', { id: 'sheet', cls: 'px', role: 'dialog' }, E.sh, E.sb); uiEl.append(E.shade, E.sheet);
      let y0 = 0, dy = 0, on = false; E.sh.addEventListener('pointerdown', e => { if (e.target.closest('button') || wide()) return; on = true; y0 = e.clientY; dy = 0; E.sh.setPointerCapture(e.pointerId); });
      E.sh.addEventListener('pointermove', e => { if (on) { dy = Math.max(0, e.clientY - y0); E.sheet.style.transform = `translateY(${dy}px)`; } }); const up = () => { if (!on) return; on = false; if (dy > 90) closeSheet(); else E.sheet.style.transform = ''; }; E.sh.addEventListener('pointerup', up); E.sh.addEventListener('pointercancel', up);
    } else if (nav.length > 1) nav[nav.length - 2].y = E.sb.scrollTop;
    drawSheet(0);
  }
  function drawSheet(y) {
    const v = nav[nav.length - 1]; if (!v || !E.sheet) return; const r = v.view(v.arg); if (!r) return back();
    const hk = r.t + nav.length; if (E.sheet.hk !== hk) { E.sheet.hk = hk; E.sheet.setAttribute('aria-label', r.t); E.sh.replaceChildren(...[nav.length > 1 ? h('button', { cls: 'btn pale', on: back }, '뒤로') : null, r.i, h('h2', { cls: 'grow' }, r.t), h('button', { cls: 'btn pale', id: 'shut', 'aria-label': '닫기', on: closeSheet }, icon('close'))].filter(Boolean)); }
    E.sb.replaceChildren(); add(E.sb, [r.b]); E.sb.scrollTop = y; const c = E.sb.querySelector('.tree'); if (c && !v.cen) { v.cen = 1; c.scrollLeft = (c.scrollWidth - c.clientWidth) / 2; }
  }
  const redraw = () => { if (E.sheet) { const t = E.sb.querySelector('.tree')?.scrollLeft, k = E.sb.querySelector('.tabs')?.scrollLeft; drawSheet(E.sb.scrollTop); if (t && E.sb.querySelector('.tree')) E.sb.querySelector('.tree').scrollLeft = t; if (k && E.sb.querySelector('.tabs')) E.sb.querySelector('.tabs').scrollLeft = k; } };
  function back() { nav.pop(); if (!nav.length) return closeSheet(); drawSheet(nav[nav.length - 1].y); }
  function closeSheet() { nav = []; if (E.sheet) { E.sheet.remove(); E.shade.remove(); } E.sheet = null; }
  function closeAll() { closeSheet(); closeModal(); if (E.book) E.book.remove(), E.book = null; if (E.chip) E.chip.remove(); if (gapEl) gapEl.remove(), gapEl = null; }
  const tabs = (l, cur, f) => h('div', { cls: 'tabs' }, l.map(([k, t, i]) => h('button', { cls: 'btn pale', 'aria-pressed': String(k === cur), on: () => f(k) }, i, t)));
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
  function vNation(id) {
    const n = nat(id), s = S(); if (!n) return null; const m = me(), r = per(n.ruler), mine = m === n, b = [];
    if (r) b.push(link(face(r, 48), rtitle(n) + ' ' + pname(r), `${age(r)}, ${r.trait}`, () => open(vPerson, r.id)));
    if (!n.alive) b.push(h('p', { cls: 'note' }, `${n.died != null ? Y(n.died) + '에 ' : ''}사라졌어요. 하지만 이름을 기억하는 사람이 남아 있어요.`));
    else {
      if (n.want?.t) b.push(h('p', { cls: 'note' }, h('b', {}, '지금 바라는 것 '), n.want.t));
      if (m && !mine) {
        const R = rel(m.id, n.id); let why = []; try { why = ISLE.People?.whyRel?.(m.id, n.id) || []; } catch (e) { } if (!why.length) why = (R.why || []).slice(-3).map(w => w.t); why = why.map(w => typeof w === 'string' ? w : w.t).slice(0, 3);
        b.push(h('h3', {}, '우리와의 사이'), h('div', { cls: 'row' }, h('span', { cls: 'tag ' + R.state }, RS[R.state]?.[0] || R.state), h('span', {}, likeW(R.like)), h('span', { cls: 'muted' }, '믿음 ' + Math.round(R.trust))), feel(R.like), h('ul', { cls: 'why' }, (why.length ? why : ['아직 서로 잘 몰라요.']).map(t => h('li', {}, t))));
        const c = R.state === 'war' ? ['peace', 'spy'] : [R.state === 'ally' ? 'break' : 'ally', R.state === 'peace' ? 'trade' : null, 'gift', 'marry', 'spy', n.vassalOf === m.id ? 'free' : 'vassal', R.state === 'ally' ? null : 'war'].filter(Boolean);
        if (s.clock?.mode === 'gap') b.push(h('p', { cls: 'note' }, '세월이 흐르는 동안에는 남긴 뜻대로 움직여요.'));
        b.push(h('div', { cls: 'cmds' }, c.map(k => h('button', { cls: 'btn' + (k === 'war' ? ' main' : ''), 'data-o': k, disabled: s.clock?.mode === 'gap', on: () => CMD[k][2] ? ask(CMD[k][2], CMD[k][3], CMD[k][1], () => doOrder(k, n.id)) : doOrder(k, n.id) }, icon(CMD[k][0]), CMD[k][1]))));
      }
      if (mine) b.push(h('h3', {}, '무엇에 힘쓸까요?'), h('div', { cls: 'cmds three' }, POL.map(([k, t, i]) => h('button', { cls: 'btn pale', 'data-p': k, 'aria-pressed': String(n.policy === k), on: () => doOrder('policy', k) }, icon(i), t))), nowWork(n));
      b.push(h('h3', {}, '나라 살림'), facts([['pop', '사람', num(n.pop)], ['flag', '땅', num(n.land) + '칸'], ['army', '군대', num(n.army)], ['food', '식량', num(n.food)], ['gold', '돈', num(n.gold)], ['know', '학문', num(n.know)], ['culture', '문화', num(n.culture)], ['happy', '행복', Math.round(n.happy)], ['ring', '뭉침', Math.round(n.unity)]]),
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
    let pc = st ? +st.pct || 0 : 0; if (pc <= 1) pc *= 100; const can = (k, v) => { try { const c = ISLE.World.canOrder?.(k, v); return !c || c.ok; } catch (e) { return true; } };
    return [st && st.name ? h('div', { cls: 'study' }, h('p', {}, h('b', {}, st.name), ' 궁리하는 중'), h('u', {}, h('i', { css: `width:${Math.min(100, pc)}%` }))) : null,
      h('h3', {}, '백성에게'), h('div', { cls: 'cmds' }, [['festival', '잔치 열기', 'festival'], ['relief', '곡식 풀기', 'food'], ['found', '새 마을 세우기', 'flag']].map(([k, t, i]) => h('button', { cls: 'btn pale' + (can(k) ? '' : ' dim'), 'data-w': k, on: () => doOrder(k) }, icon(i), t)), h('button', { cls: 'btn pale', 'data-w': 'build', on: () => open(vBuild) }, icon('factory'), '도시 짓기')),
      wy.length ? [h('h3', {}, '백성의 마음'), h('ul', { cls: 'why' }, wy.slice(0, 4).map(w => h('li', {}, typeof w === 'string' ? w : w.t)))] : null];
  }
  let bC = null;
  function vBuild() {
    const m = me(); if (!m) return null; const l = S().cities.filter(c => c.nation === m.id && !c.ruined), c = l.find(x => x.id === bC) || l.find(x => x.capital) || l[0]; if (!c) return null; const can = (k, v) => { try { const z = ISLE.World.canOrder?.(k, v); return !z || z.ok; } catch (e) { return true; } };
    return { t: '도시 짓기', b: [tabs(l.map(x => [x.id, x.name, x.capital ? icon('crown') : null]), c.id, k => { bC = k; redraw(); }), h('p', {}, `사람 ${num(c.pop)}, 크기 ${c.level}, 성벽 ${['없음', '낮음', '높음', '아주 높음'][c.wall] || c.wall}`), h('div', { cls: 'cmds', css: 'margin-top:10px' }, h('button', { cls: 'btn' + (can('wall', c.id) ? '' : ' dim'), on: () => doOrder('wall', c.id) }, icon('shield'), '성벽 쌓기'), BUILD.map(([k, t, i]) => h('button', { cls: 'btn pale' + (can('build', { city: c.id, kind: k }) ? '' : ' dim'), on: () => doOrder('build', { city: c.id, kind: k }) }, icon(i), t)), c.capital ? null : h('button', { cls: 'btn pale' + (can('capital', c.id) ? '' : ' dim'), on: () => doOrder('capital', c.id) }, icon('crown'), '수도 옮기기'))] };
  }
  const hist = l => h('ol', { cls: 'hist' }, l.map(e => h('li', {}, h('span', { cls: 'num' }, Y(e.y)), h('span', {}, e.t))));
  const age = p => p.died != null ? `${Y(p.born)}에 나서 ${Y(p.died)}에 떠남` : p.captiveOf >= 0 && nat(p.captiveOf) ? `${nat(p.captiveOf).name}에 붙잡혀 있음` : `${Math.max(0, Math.floor(S().year - p.born))}살`;
  const prow = p => { const n = nat(p.nation); return link(face(p, 48), pname(p), `${p.ruler && n ? rtitle(n) : ISLE.CLS[p.cls] ? ISLE.clsName(p.cls, n ? n.era : 0) : ''} ${p.level || 1}단계, ${age(p)}` + (p.wounded ? ', 다침' : ''), () => open(vPerson, p.id), p.ruler && p.died == null ? icon('crown') : null); };
  let pT = null;
  function vPeople() {
    const s = S(), al = s.nations.filter(n => n.alive); if (pT !== 'dead' && !al.find(n => n.id === pT)) pT = (me()?.alive ? me() : top())?.id; const l = (s.people || []).filter(p => pT === 'dead' ? p.died != null && (p.ruler || p.nick || (p.kills || 0) > 0) : p.nation === pT && p.died == null).sort((a, b) => pT === 'dead' ? b.died - a.died : (b.ruler ? 1 : 0) - (a.ruler ? 1 : 0) || (b.general ? 1 : 0) - (a.general ? 1 : 0) || b.level - a.level).slice(0, 40);
    return { t: '인물', b: [tabs([...al.map(n => [n.id, n.name, emblem(n, 24)]), ['dead', '떠난 사람', icon('tomb')]], pT, k => { pT = k; redraw(); }), l.length ? l.map(prow) : h('p', { cls: 'note' }, '아직 아무도 없어요.')] };
  }
  function vPerson(id) {
    const p = per(id); if (!p) return { t: '잊힌 사람', b: h('p', { cls: 'note' }, '너무 오래되어 기록이 남지 않았어요.') }; const n = nat(p.nation), o = hou(p.house), st = p.st || {}, b = [];
    b.push(h('div', { cls: 'row' }, face(p, 96), h('div', { cls: 'grow' }, h('p', {}, h('b', {}, n ? n.name : '떠돌이'), p.ruler && n ? ' ' + rtitle(n) : ''), h('p', {}, age(p) + (p.cause ? `, ${p.cause}` : '')), h('p', {}, h('span', { cls: 'tag' }, icon(TRAITS[p.trait] || 'star'), p.trait), ' ', ISLE.CLS[p.cls] && h('span', { cls: 'tag' }, icon(ISLE.CLS[p.cls].icon), ISLE.clsName(p.cls, n ? n.era : 0))))));
    const q = [p.wish && ['소원', p.wish], p.weak && ['약점', p.weak], (p.kills || 0) > 0 && ['공', `싸움에서 ${p.kills}부대를 물리침`]].filter(Boolean); if (q.length) b.push(h('dl', { cls: 'dl' }, q.map(([a, t]) => [h('dt', {}, a), h('dd', {}, t)])));
    if (st.hp) b.push(h('h3', {}, `솜씨 ${p.level}단계`), [['체력', st.hp, 80], ['공격', st.atk, 40], ['막기', st.def, 40], ['빠르기', st.spd, 40]].map(([t, v, mx]) => h('div', { cls: 'stat' }, h('span', {}, t), h('b', { cls: 'num' }, Math.round(v)), h('u', {}, h('i', { css: `width:${Math.min(100, v / mx * 100)}%` })))));
    const ln = (l, t) => { l = [].concat(l ?? []).map(per).filter(Boolean); return l.map(x => link(face(x, 48), pname(x), t + (x.died != null ? ', 세상을 떠남' : ''), () => open(vPerson, x.id))); };
    const kids = (S().people || []).filter(x => [].concat(x.parent ?? []).includes(p.id)).map(x => x.id), all = [ln(p.parent, '부모'), ln(p.spouse, '짝'), ln(kids, '자식'), ln(p.friends, '친구'), ln(p.foes, '원수')].flat(); if (all.length) b.push(h('h3', {}, '이어진 사람들'), all.slice(0, 14));
    if (S().player >= 0 && p.captiveOf === S().player && p.died == null) { const cp = k => { let r; try { r = ISLE.People.captive(S(), p.id, k); } catch (e) { console.error(e); } r = r || { ok: false, msg: '지금은 할 수 없어요.' }; Sound.play(r.ok ? 'good' : 'bad'); toast(r.msg); hud(); redraw(); };
      b.splice(1, 0, h('h3', {}, '붙잡힌 이 사람을 어떻게 할까요?'), h('div', { cls: 'cmds' }, h('button', { cls: 'btn', on: () => cp('release') }, icon('heart'), '풀어 준다'), h('button', { cls: 'btn', on: () => cp('ransom') }, icon('gold'), '몸값을 받는다'), h('button', { cls: 'btn', on: () => cp('hire') }, icon('flag'), '우리 편으로'), h('button', { cls: 'btn main', on: () => ask(`${J(p.name, '을', '를')} 처형할까요?`, '그 집안과 나라가 오래 기억할 거예요.', '처형한다', () => cp('kill')) }, icon('skull'), '처형한다'))); }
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
    const s = S(), m = me(), who = i => nat(i)?.name || '누군가'; let b = [tabs([['전부', '전부'], ['원한', '원한', icon('grudge')], ['은혜', '은혜', icon('heart')], ['약속', '약속', icon('promise')], ['빚', '빚', icon('gold')], ['소문', '소문', icon('rumor')]], lT, k => { lT = k; redraw(); })];
    if (lT === '소문') { let l = []; try { l = (ISLE.People.rumors?.(s) || []).slice(-40).reverse(); } catch (e) { } b.push(l.length ? h('ol', { cls: 'hist' }, l.map(e => h('li', {}, h('span', { cls: 'num' }, Y(e.y)), h('span', {}, e.t, h('small', { cls: 'sure' }, e.sure > .75 ? '거의 틀림없음' : e.sure > .4 ? '반쯤 믿을 만함' : '뜬소문일지도'))))) : h('p', { cls: 'note' }, '아직 떠도는 말이 없어요. 몰래 살피기를 하면 더 많이 들려요.')); return { t: '떠도는 소문', b }; }
    if (m) b.push(h('div', { cls: 'seg' }, h('button', { cls: 'btn pale', 'aria-pressed': String(!lAll), on: () => { lAll = false; redraw(); } }, '우리 일'), h('button', { cls: 'btn pale', 'aria-pressed': String(lAll), on: () => { lAll = true; redraw(); } }, '섬 전체')));
    const l = (s.ledger || []).filter(e => (lT === '전부' || e.k === lT) && (!m || (lAll ? !e.known?.length || e.known.includes(m.id) || e.by === m.id || e.to === m.id : e.by === m.id || e.to === m.id))).sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || b.w - a.w || b.y - a.y).slice(0, 60);
    b.push(l.length ? l.map(e => h('div', { cls: 'item led' + (e.done ? ' done' : '') }, icon(LK[e.k] || 'book', 24), h('span', { cls: 'grow' }, h('b', {}, LT(e, who)), h('p', { cls: 'tx' }, ISLE.People?.ledgerText?.(s, e) || e.t), h('p', {}, `${Y(e.y)}, ${e.k}` + (e.done ? ', 갚음' : e.w >= 7 ? ', 아주 깊음' : e.w >= 4 ? ', 깊음' : ''))))) : h('p', { cls: 'note' }, '아직 적힌 것이 없어요. 돕거나 해친 일은 몇 대가 지나도 여기에 남아요.')); return { t: '원한과 약속 장부', b };
  }
  /* 바깥세상 */
  let isle = null, crew = 1;
  function vOut() {
    const s = S(), m = me(), w = Math.min(wide() ? 350 : innerWidth - 34, 420), hh = Math.round(w * .92), k = 3, cv = blank(Math.round(w / k), Math.round(hh / k)), x = cv.getContext('2d'), W = cv.width, H = cv.height;
    x.fillStyle = '#2f7780'; x.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 4) for (let i = (y * 7) % 11; i < W; i += 11) { x.fillStyle = (i + y) % 3 ? '#3b868d' : '#27676f'; x.fillRect(i, y, 4, 1); }
    x.fillStyle = 'rgba(191,227,220,.25)'; for (let i = 0; i < W; i += 4) x.fillRect(i, H >> 1, 2, 1); for (let i = 0; i < H; i += 4) x.fillRect(W >> 1, i, 1, 2);
    const PP = {}; (s.isles || []).forEach(i => { let a = Math.atan2(i.y, i.x), d = Math.max(.74, Math.hypot(i.x, i.y)), X, YY, g = 0; do { X = Math.max(-1, Math.min(1, Math.cos(a) * d)); YY = Math.max(-1, Math.min(1, Math.sin(a) * d)); a += .16; d = Math.min(1.25, d + .035); } while (g++ < 40 && Object.values(PP).some(q => Math.abs(q[0] - X) < .36 && Math.abs(q[1] - YY) < .3)); PP[i.id] = [X, YY]; }); const px = i => Math.round(W / 2 + PP[i.id][0] * W * .41), py = i => Math.round(H / 2 + PP[i.id][1] * H * .39);
    const land = (cx, cy, r, c, sd) => { const R = ISLE.rng(sd * 77 + 5), a = Array.from({ length: 12 }, () => .7 + R() * .45); for (const [g, col] of [[2.5, '#6fb3ab'], [1.2, '#e4cf96'], [0, c]]) { x.fillStyle = col; for (let y = -r - 4; y <= r + 4; y++) for (let i = -r - 5; i <= r + 5; i++) { const t = (Math.atan2(y * 1.25, i) / 6.2832 + 1) % 1 * 12, q = a[t | 0] * (1 - t % 1) + a[((t | 0) + 1) % 12] * (t % 1); if (Math.hypot(i, y * 1.25) < r * q + g) x.fillRect(cx + i, cy + y, 1, 1); } } };
    const home = blank(ISLE.W, ISLE.H), hx = home.getContext('2d'); for (let i = 0; i < ISLE.W * ISLE.H; i++) { const t = s.terrain[i]; if (t < 2) continue; const o = s.owner[i]; hx.fillStyle = t === 10 ? '#cfe6e4' : o >= 0 && nat(o) ? colorOf(nat(o)).main : t === 2 ? '#e4cf96' : t === 4 ? '#3f7038' : '#6d9a4c'; hx.fillRect(i % ISLE.W, i / ISLE.W | 0, 1, 1); } x.imageSmoothingEnabled = false; x.drawImage(home, (W >> 1) - 14, (H >> 1) - 16, 28, 33);
    (s.isles || []).forEach(i => { if (i.found) land(px(i), py(i), 4 + Math.min(5, Math.round((i.size || 1) * 1.5)), i.owner >= 0 && nat(i.owner) ? colorOf(nat(i.owner)).main : i.kind === '빈섬' ? '#6d9a4c' : i.kind === '제국' ? '#8d5f17' : '#a08a4e', i.id + 1); else { x.fillStyle = '#5f9da1'; [[-5, 0, 11], [-3, -2, 7], [-4, 2, 8]].forEach(([a, b2, c]) => x.fillRect(px(i) + a, py(i) + b2, c, 1)); } });
    const box = h('div', { cls: 'sea', css: `width:${W * k}px;height:${H * k}px` }, show(cv, W * k)); box.firstChild.style.width = W * k + 'px'; box.firstChild.style.height = H * k + 'px';
    (s.voyages || []).forEach(v => { const i = (s.isles || []).find(z => z.id === v.isle), n = nat(v.nation); if (!n || i && !i.found && m && v.nation !== m.id) return; const f = Math.max(0, Math.min(1, (s.year - v.leave) / Math.max(.1, v.back - v.leave))), g = f < .5 ? f * 2 : 2 - f * 2, tx = i ? px(i) : W * .85, ty = i ? py(i) : H * .15; const e = show(art('ship', [n.era, n.color], 16, 16), 32, 'boat'); e.style.left = (W / 2 + (tx - W / 2) * (.22 + g * .6)) * k + 'px'; e.style.top = (H / 2 + (ty - H / 2) * (.22 + g * .6)) * k + 'px'; box.append(e); });
    (s.isles || []).forEach(i => { const L = i.found ? i.name : '?'; box.append(h('button', { cls: 'isleb' + (isle === i.id ? ' on' : ''), css: `left:${Math.max(34, Math.min(W * k - 34, px(i) * k))}px;top:${Math.min(H * k - 26, py(i) * k + 6)}px`, 'aria-label': i.found ? i.name : '안개 낀 바다', on: () => { isle = i.id; redraw(); } }, h('span', {}, L))); });
    const i = (s.isles || []).find(z => z.id === isle), b = [box]; const send = id => { let r; try { r = ISLE.Outside.send(id, crew); } catch (e) { console.error(e); } r = r || { ok: false, msg: '지금은 배를 보낼 수 없어요.' }; Sound.play(r.ok ? 'good' : 'bad'); toast(r.msg); redraw(); hud(); };
    if (i) b.push(h('h3', {}, i.found ? i.name : '안개 낀 바다'), h('p', {}, i.found ? `${i.kind === '빈섬' ? '사람이 살지 않는 섬' : i.kind === '부족' ? '작은 부족이 사는 섬' : i.kind === '제국' ? '바다 건너 큰 제국' : '다른 나라가 사는 섬'}` + (i.owner >= 0 && nat(i.owner) ? `, 지금은 ${nat(i.owner).name} 땅` : '') + (i.pop ? `, 사람 ${num(i.pop)}` : '') + (i.goods ? `, 나는 것 ${[].concat(i.goods).join(', ')}` : '') : '무엇이 있는지 아무도 몰라요. 배를 모르는 바다로 보내면 찾을지도 몰라요. 돌아오지 못할 수도 있어요.')); else b.push(h('p', { cls: 'note' }, '섬을 누르면 자세히 볼 수 있어요. 안개 낀 곳은 아직 아무도 가 보지 못했어요.'));
    if (m) b.push(h('h3', {}, '배 보내기'), h('div', { cls: 'seg' }, [[1, '작은 배'], [2, '배 여러 척'], [3, '큰 배 무리']].map(([v, t]) => h('button', { cls: 'btn pale', 'aria-pressed': String(crew === v), on: () => { crew = v; redraw(); } }, t))), h('div', { cls: 'cmds', css: 'margin-top:8px' }, h('button', { cls: 'btn main', id: 'send', disabled: !i || !i.found, on: () => send(i.id) }, icon('ship'), '여기로 보내기'), h('button', { cls: 'btn', on: () => send(null) }, icon('flag'), '모르는 바다로')));
    const mv = (s.voyages || []).filter(v => !m || v.nation === m.id); if (mv.length) b.push(h('h3', {}, '바다에 나간 배'), mv.map(v => { const z = (s.isles || []).find(q => q.id === v.isle); return h('div', { cls: 'item' }, emblem(nat(v.nation), 24), h('span', { cls: 'grow' }, h('b', {}, z && z.found ? z.name + ' 쪽' : '모르는 바다'), h('p', {}, `${Y(v.leave)}에 떠남, ${Y(v.back)}쯤 돌아올 예정`))); }));
    return { t: '바깥세상', b };
  }
  let nT = 'big';
  function vNews() { const m = me(), f = nT === 'big' ? logs(1) : nT === 'me' ? logs(0, e => e.n?.includes(m.id)) : logs(0), l = f.slice(-80).reverse(); return { t: '소식', b: [tabs([['big', '큰일만'], m && ['me', '우리 나라'], ['all', '전부']].filter(Boolean), nT, k => { nT = k; redraw(); }), l.length ? h('ol', { cls: 'hist' }, l.map(e => h('li', {}, h('span', { cls: 'num' }, Y(e.y)), h('span', {}, e.t)))) : h('p', { cls: 'note' }, '아직 소식이 없어요.')] }; }
  function vSet() {
    return { t: '설정', b: [h('div', { cls: 'opt' }, h('div', {}, h('b', {}, '소리'), h('p', {}, '노래와 효과음')), soundBtn('btn pale')), h('div', { cls: 'opt' }, h('div', {}, h('b', {}, '도움말'), h('p', {}, '하는 법 석 장')), h('button', { cls: 'btn pale', on: () => help() }, '보기')), h('div', { cls: 'opt' }, h('div', {}, h('b', {}, '섬 번호 ' + S().seed), h('p', {}, '같은 번호는 같은 섬에서 시작해요')), h('span')), h('div', { cls: 'opt' }, h('div', {}, h('b', {}, '처음 화면'), h('p', {}, '지금까지 한 것은 저장돼요')), h('button', { cls: 'btn pale', id: 'home', on: () => { save(); title(); } }, '나가기'))] };
  }

  /* ───────── 가운데 창 ───────── */
  function modal(cls, ...kids) { closeModal(); E.modal = h('div', { id: 'modal', cls, role: 'dialog', 'aria-modal': 'true' }, h('div', { cls: 'px' }, kids)); uiEl.append(E.modal); return E.modal.firstChild; }
  function closeModal() { if (E.modal) E.modal.remove(); E.modal = null; }
  function ask(t, p, yes, f) { modal('mid', h('h2', {}, t), h('p', { cls: 'lead' }, p), h('div', { cls: 'cmds', css: 'margin-top:16px' }, h('button', { cls: 'btn pale', on: () => { closeModal(); pump(); } }, '그만두기'), h('button', { cls: 'btn main', id: 'yes', on: () => { closeModal(); f(); } }, yes))); }
  const HI = { 민심: 'happy', 행복: 'happy', 돈: 'gold', 식량: 'food', 군대: 'army', 군사: 'army', 학문: 'know', 지식: 'know', 문화: 'culture', 사람: 'pop', 인구: 'pop', 땅: 'flag', 뭉침: 'ring', 단결: 'ring', 믿음: 'culture', 바깥: 'ship' };
  function hints(l) { return h('span', { cls: 'hints' }, (l || []).filter(o => o.d).map(o => { const n = S().nations.find(z => z.name === o.k); return h('span', { cls: o.d > 0 ? 'hu' : 'hd', 'aria-label': `${o.k} ${o.d > 0 ? '좋아짐' : '나빠짐'}` }, n ? emblem(n, 16) : icon(HI[o.k] || 'star'), o.k, Array.from({ length: Math.min(2, Math.abs(o.d)) }, () => icon(o.d > 0 ? 'up' : 'down'))); })); }
  const cardArt = (k, w) => { const s = S(), n = me() || top(); return h('div', { cls: 'pic' }, show(art('card', [k, n ? n.era : 0, s.seed], 240, 120, '#3b7f86'), w)); };
  const isWill = c => c.kind === 'will' || c.id === 'will', calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const WI = { grow: 'flag', peace: 'peace', learn: 'know', trade: 'trade', culture: 'culture', war: 'war' };
  function tier(c) { // 사건의 무게: 나무 · 은 · 금 · 붉은색
    if (isWill(c)) return 'gold'; const d = ISLE.Events?.card?.(c.id) || {}, t = c.tag || d.tag || '';
    if (/rebel|spy|war/.test(c.art) || /배신|반역/.test(c.title)) return 'red'; if (d.arc || /king|tomb|wedding|vote/.test(c.art)) return 'gold'; if (/바깥/.test(t) || /ship|explore/.test(c.art)) return 'silver'; return 'wood';
  }
  const cellH = o => { if (o.k === '운') return h('span', { cls: 'hc luck' }, h('span', {}, icon('star')), h('small', {}, '운에 달림')); const n = S().nations.find(z => z.name === o.k); return h('span', { cls: 'hc ' + (o.d > 0 ? 'p' : 'm'), 'aria-label': `${o.k} ${o.d > 0 ? '좋아짐' : '나빠짐'}` }, h('span', {}, n ? emblem(n, 24) : icon(HI[o.k] || 'star'), Array.from({ length: Math.min(2, Math.abs(o.d)) }, () => icon(o.d > 0 ? 'up' : 'down'))), h('small', {}, o.k)); };
  function mainIcon(o) { if (o.icon) return icon(o.icon, 48); if (o.will) return icon(WI[o.will] || 'crown', 48); const l = (o.hint || []).filter(x => x.d).sort((a, b) => Math.abs(b.d) - Math.abs(a.d) || b.d - a.d), b = l.find(x => x.d > 0) || l[0], n = b && S().nations.find(z => z.name === b.k); return n ? emblem(n, 48) : icon(b ? HI[b.k] || 'star' : 'star', 48); }
  // 카드 판: 위에 사건 한 장, 아래에 고를 카드 2~3장. 누르면 솟고, 한 번 더 누르거나 위로 밀면 결정
  function deal(c, act) {
    const small = innerHeight < 720, w = small ? 240 : Math.min(innerWidth, 430) - 40, who = (c.who || []).map(per).filter(Boolean).slice(0, 2), n = c.opts.length; let cur = -1, over = false;
    closeModal(); closeSheet(); if (E.ban) E.ban.remove(); if (E.chip) E.chip.remove(); E.toasts.replaceChildren(); Sound.play(c.will ? 'bell' : 'card'); for (let i = 0; i < n; i++) setTimeout(() => Sound.play('deal'), 260 + i * 110);
    const tip = h('p', { cls: 'tip2', role: 'status' }, '카드를 눌러 골라 보세요'), hand = h('div', { cls: 'hand n' + n });
    const lift = i => { cur = i; Sound.play('lift'); [...hand.children].forEach((e, k) => { e.classList.toggle('up', k === i); e.classList.toggle('dim2', k !== i); e.setAttribute('aria-pressed', String(k === i)); }); tip.textContent = '한 번 더 누르거나 위로 밀면 결정돼요'; };
    c.opts.forEach((o, i) => {
      const e = h('button', { cls: 'pc opt3', 'data-i': i, 'aria-pressed': 'false', 'aria-label': o.t }, h('span', { cls: 'pcin' }, h('span', { cls: 'pci' }, mainIcon(o)), h('b', { cls: o.t.split(' ').some(q => q.length > 5) ? 'sq' : '' }, o.t), h('span', { cls: 'hcs' }, (o.hint || []).filter(x => x.d || x.k === '운').sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, small ? 3 : 4).map(cellH)))); e.style.setProperty('--r', (i - (n - 1) / 2) * 3.2 + 'deg'); e.style.setProperty('--y', Math.abs(i - (n - 1) / 2) * 7 + 'px'); e.style.setProperty('--d', .22 + i * .11 + 's');
      let y0 = null, dy = 0, drag = false; e.addEventListener('pointerdown', v => { if (over) return; y0 = v.clientY; dy = 0; drag = false; });
      e.addEventListener('pointermove', v => { if (y0 == null || over) return; dy = v.clientY - y0; if (!drag && Math.abs(dy) > 12) { drag = true; e.setPointerCapture(v.pointerId); if (cur !== i) lift(i); } if (drag) e.style.transform = `translateY(${Math.min(10, dy) - 22}px) scale(1.05)`; });
      const up = () => { if (y0 == null) return; y0 = null; if (!drag) return; e.style.transform = ''; if (dy < -56) take(i); }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', () => { y0 = null; e.style.transform = ''; });
      e.addEventListener('click', () => { if (over) return; if (drag) { drag = false; return; } cur === i ? take(i) : lift(i); }); hand.append(e);
    });
    E.modal = h('div', { id: 'modal', cls: 'deal t-' + c.tier, role: 'dialog', 'aria-modal': 'true', 'aria-label': c.title }, h('div', { cls: 'table' }, h('article', { cls: 'ev' }, h('div', { cls: 'evin' }, cardArt(c.art, w), h('p', { cls: 'yr num' }, c.yr), h('h2', {}, c.title), h('div', { cls: 'ask' }, who.length ? h('div', { cls: 'whos' }, who.map(q => h('span', {}, face(q, 48, c.will ? 'last' : null), h('small', {}, q.name)))) : null, h('p', {}, c.text)))), hand, tip)); uiEl.append(E.modal); const M = E.modal;
    function take(i) {
      if (over) return; over = true; let r; try { r = act(i); } catch (x) { console.error('카드', c.id, x); } r = r || {}; const o = c.opts[i], e = hand.children[i], bk = (r.back || []).map(b => typeof b === 'string' ? b : b && b.t).filter(Boolean), T = calm() ? 0 : 1;
      Sound.play('flip'); tip.textContent = ''; [...hand.children].forEach((z, k) => { if (k !== i) z.classList.add('fall'); }); M.classList.add('done'); const b = e.getBoundingClientRect(); e.classList.remove('up'); e.style.setProperty('--tx', innerWidth / 2 - b.left - b.width / 2 + 'px'); e.style.setProperty('--ty', innerHeight * .46 - b.top - b.height / 2 + 'px'); e.classList.add('spin');
      setTimeout(() => { if (E.modal !== M) return;
        const stamp = h('span', { cls: 'stamp' }, c.will ? '유언' : '결정'), res = h('div', { cls: 'back' }, h('div', { cls: 'backin' }, h('div', { cls: 'row' }, h('span', { cls: 'pci' }, mainIcon(o)), h('h2', { cls: 'grow' }, o.t), stamp), h('p', { cls: 'res' }, r.t || '그렇게 하기로 했어요.'), bk.length ? h('ul', { cls: 'why' }, bk.map(t => h('li', {}, t))) : null, h('span', { cls: 'hcs wide' }, (o.hint || []).filter(x => x.d || x.k === '운').slice(0, 5).map(cellH)), h('button', { cls: 'btn main fill go', on: done }, '계속'))); M.firstChild.replaceChildren(res); setTimeout(() => Sound.play('stamp'), 480 * T);
      }, 430 * T); hud(); save();
    }
  }
  function card(c) {
    const will = isWill(c); deal({ id: c.id, tier: tier(c), will, art: c.art, yr: (will ? '마지막 말, ' : '') + Y(c.y ?? S().year), title: c.title, text: c.text, who: c.who, opts: c.opts }, i => { if (will) lastWill = c.opts[i].t; const r = ISLE.Events.choose(i); if (S().pending[0] === c) S().pending.shift(); return r; });
  }
  const offers = () => { try { return ISLE.People?.offers?.(S()) || []; } catch (e) { return []; } };
  function offer(o) {
    const n = nat(o.from), r = n && per(n.ruler), K = { ally: ['ally', '함께 가자는 말', '손을 잡는다', 'peace', '군대', '거절한다'], trade: ['trade', '장사하자는 말', '길을 연다', 'trade', '돈', '돌려보낸다'], marry: ['heart', '혼인하자는 말', '혼인을 맺는다', 'wedding', '민심', '거절한다'], peace: ['peace', '그만 싸우자는 말', '화해한다', 'peace', '민심', '계속 싸운다'], kneel: ['vassal', '무릎 꿇으라는 말', '고개를 숙인다', 'war', '', '맞선다'], call: ['war', '도와 달라는 말', '함께 싸운다', 'war', '군대', '모른 척한다'] }[o.k] || ['gift', '찾아온 사신', '받아들인다', 'trade', '', '거절한다'], good = [{ k: n.name, d: o.k === 'kneel' ? 1 : 2 }], x = o.k === 'call' ? { k: '군대', d: -1 } : o.k === 'kneel' ? { k: '돈', d: -1 } : o.k === 'trade' ? { k: '돈', d: 1 } : null;
    deal({ id: 'offer', tier: /call|kneel/.test(o.k) ? 'red' : o.k === 'marry' ? 'gold' : 'silver', art: K[3], yr: `${n.name}의 사신, ${Y(S().year)}`, title: K[1], text: o.t, who: r ? [r.id] : [], opts: [{ t: K[2], icon: K[0], hint: x ? good.concat(x) : good }, { t: K[5], icon: 'close', hint: [{ k: n.name, d: -1 }] }] }, i => { const q = ISLE.People.answer(S(), o.id, i === 0) || {}; return { t: q.msg }; });
  }
  const done = () => { closeModal(); hud(); pump(); };
  function recap() {
    recapDue = false; const s = S(), n = me() || top(), r = n && per(n.ruler), l = (s.clock.recap || []).map(e => typeof e === 'string' ? { t: e } : e); Sound.play('era'); if (s.flags) s.flags.recapSeen = s.clock.from;
    modal('mid', h('h2', {}, '그동안 있었던 일'), h('p', { cls: 'lead' }, gapFrom && s.year > gapFrom + 1 ? `${Math.round(s.year - gapFrom)}년이 흘러 지금은 ${Y(s.year)}` : Y(s.year)), h('ol', { cls: 'recap' }, l.slice(0, 5).map(e => h('li', {}, e.y != null ? h('span', { cls: 'muted num' }, Y(e.y) + ' ') : null, e.t))), r ? h('div', { cls: 'heir' }, face(r, 96), h('div', { cls: 'grow' }, h('b', {}, `${n.name}의 새 ${rtitle(n)}`), h('h3', {}, pname(r)), h('p', {}, `${age(r)}, ${r.trait}` + (r.wish ? `. ${r.wish}` : '')))) : null, h('button', { cls: 'btn main fill go', on: done }, '새 시대 열기'));
  }
  function battle(q) {
    const s = S(), A = nat(q.att), D = nat(q.def), side = s.player === q.att ? 'att' : 'def', c = (typeof q.city === 'object' ? q.city : s.cities.find(z => z.id === q.city)); let pv = null; try { pv = ISLE.People.preview(q); } catch (e) { } let ch = pv ? pv.chance : .5; if (ch > 1) ch /= 100; const mine = Math.round((side === 'att' ? ch : 1 - ch) * 100);
    const best = l => (l || []).map(per).filter(Boolean).sort((a, b) => (b.ruler ? 1 : 0) - (a.ruler ? 1 : 0) || b.level - a.level); const col = (n, l, tr, t) => { const b = best(l); return h('div', {}, face(b[0], 96), h('b', {}, b[0] ? b[0].name : n.name + ' 대장'), h('p', {}, `${n.name}, ${t}`), h('p', { cls: 'num' }, `장수 ${b.length}, 병사 ${num(tr)}`), h('div', { cls: 'team' }, b.slice(1, 5).map(z => face(z, 32)))); };
    Sound.play('war'); Sound.music('war');
    modal('mid', h('h2', {}, (c ? c.name + (side === 'att' ? ' 공격' : ' 지키기') : '들판의 싸움')), h('p', { cls: 'lead' }, typeof q.reason === 'string' ? q.reason : q.reason?.t || ''), h('div', { cls: 'duel' }, col(A, q.attHeroes, q.attTroops, '쳐들어감'), h('div', { cls: 'vs' }, icon('war', 32)), col(D, q.defHeroes, q.defTroops, '지킴')), h('div', { cls: 'odds', role: 'img', 'aria-label': `우리가 이길 힘 ${mine}` }, h('i', { css: `flex:${Math.max(4, mine)};background:var(--gold)` }), h('i', { css: `flex:${Math.max(4, 100 - mine)};background:#76808f` })), h('div', { cls: 'oddsT' }, h('span', {}, `우리가 이길 힘 ${mine}`), h('span', {}, `상대 ${100 - mine}`)),
      h('div', { cls: 'stack' }, h('button', { cls: 'btn main', id: 'bme', on: () => fight(q, side, false) }, icon('melee'), '직접 싸우기'), h('div', { cls: 'cmds' }, h('button', { cls: 'btn', id: 'bauto', on: () => fight(q, side, true) }, icon('auto'), '자동으로 구경'), h('button', { cls: 'btn pale', id: 'bskip', on: () => { let r; try { r = ISLE.People.autoResolve(q); } catch (e) { console.error(e); } settle(q, r); result(q, r, side); } }, icon('fast3'), '결과만 보기'))));
  }
  function fight(q, side, auto) {
    closeModal(); closeSheet(); let B; try { B = ISLE.Battle.create(q, S(), { playerSide: side, seed: (S().seed * 31 + S().tick * 7 + (parseInt(q.id) || 0)) >>> 0 }); ISLE.BattleView.open(B, { S: S(), req: q, playerSide: side, auto, onDone: r => { try { ISLE.BattleView.close(); } catch (e) { } settle(q, r); tune(); done(); } }); }
    catch (e) { console.error('싸움', e); toast('싸움터를 열지 못해 결과만 보여 드려요.'); const r = ISLE.People.autoResolve(q); settle(q, r); result(q, r, side); }
  }
  function settle(q, r) { const s = S(); if (r) try { ISLE.People.applyBattle(q, r); } catch (e) { console.error('싸움 뒤', e); } s.battles = s.battles.filter(z => z !== q && z.id !== q.id); if (mode === 'game') save(); }
  function result(q, r, side) {
    r = r || {}; const s = S(), wn = r.winner, win = wn === side || wn === s.player || (wn === 'player'), F = { dead: ['skull', '세상을 떠남'], wound: ['medic', '다침'], captive: ['ring', '붙잡힘'] }, l = Object.entries(r.fate || {}).map(([i, k]) => [per(+i), typeof k === 'string' ? k : k?.k]).filter(([p, k]) => p && F[k]); Sound.play(win ? 'win' : 'lose'); tune();
    modal('mid', h('h2', {}, win ? '이겼어요' : r.fled ? '물러났어요' : '졌어요'), h('p', { cls: 'lead' }, `${nat(q.att).name} 병사 ${num((q.attTroops || 0) * (r.lossA || 0))}, ${nat(q.def).name} 병사 ${num((q.defTroops || 0) * (r.lossD || 0))} 잃음`), h('div', { cls: 'fates' }, l.length ? l.map(([p, k]) => h('div', { cls: 'item' }, face(p, 48), h('span', { cls: 'grow' }, h('b', {}, p.name), h('p', {}, `${nat(p.nation)?.name || ''}, ${F[k][1]}`)), icon(F[k][0], 24))) : h('p', { cls: 'note' }, '장수들은 모두 무사해요.')), h('button', { cls: 'btn main fill go', on: done }, '계속')); hud();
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
  function gapOn() {
    const s = S(); gapFrom = s.year; gapFast = false; closeSheet(); if (E.chip) E.chip.remove(); if (E.ban) E.ban.remove(); Sound.play('bell'); const chosen = lastWill, W = { grow: '땅을 넓혀라', peace: '이웃과 잘 지내라', learn: '배우고 익혀라', trade: '바다와 길을 열어라', culture: '아름다운 것을 남겨라', war: '얕보이지 마라' }, w = chosen || W[s.clock.will] || s.clock.willText || '';
    gapEl = h('div', { id: 'gap' }, h('canvas', { width: 160, height: 60 }), h('div', { cls: 'gt' }, h('b', { cls: 'num', id: 'gy' }), h('p', { id: 'gg' }), w ? h('p', { cls: 'will' }, `남긴 뜻: ${w}`) : null), h('button', { cls: 'btn', id: 'gskip', on: () => { gapFast = true; } }, icon('fast3'), '빨리 넘기기')); gapEl.t0 = s.clock.left || 40; E.hud.append(gapEl); gapEl.style.top = E.top.offsetHeight + 3 + 'px'; if (wide()) gapEl.style.right = E.low.offsetWidth + 'px'; gapEl.ph = 0;
  }
  const GEN = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한', '열두', '열세', '열네', '열다섯'];
  function gapDraw(dt) {
    const s = S(), y = s.year, yrs = y - gapFrom; gapEl.ph += dt * (gapFast ? 3 : 1); const sy = gapEl.sy = gapEl.sy == null ? y : gapEl.sy + (y - gapEl.sy) * Math.min(1, dt * 4), g = Math.floor(yrs / 25);
    const gy = gapEl.querySelector('#gy'), t = Y(sy); if (gy.textContent !== t) gy.textContent = t; const q = g < 1 ? '세월이 흘러가요' : `${GEN[g] || g} 대가 흘렀다`, gg = gapEl.querySelector('#gg'); if (gg.textContent !== q) gg.textContent = q;
    const c = gapEl.firstChild, x = c.getContext('2d'), a = gapEl.ph * 2.1, day = Math.sin(a); const m = (p, r) => p.map((v, i) => Math.round(v + (r[i] - v) * Math.max(0, Math.min(1, day * 1.4 * .5 + .5)))); x.fillStyle = `rgb(${m([18, 26, 58], [120, 186, 206])})`; x.fillRect(0, 0, 160, 60); x.fillStyle = `rgb(${m([32, 42, 78], [196, 218, 190])})`; x.fillRect(0, 42, 160, 18);
    if (day < .1) { x.fillStyle = '#fbf2d8'; for (let i = 0; i < 26; i++) x.fillRect((i * 53) % 160, (i * 29) % 40, 1, 1); }
    const orb = (an, col, hi, moon) => { const X = Math.round(80 - Math.cos(an) * 72), YY = Math.round(56 - Math.sin(an) * 46); if (Math.sin(an) < -.15) return; for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { const d = i * i + j * j; if (d > 50) continue; if (moon && (i - 4) * (i - 4) + (j + 2) * (j + 2) < 34) continue; x.fillStyle = d < 24 ? hi : col; x.fillRect(X + i, YY + j, 1, 1); } }; const an = ((a % 6.2832) + 6.2832) % 6.2832; orb(an, '#e3ae45', '#fbe7a0'); orb((an + 3.1416) % 6.2832, '#dcc595', '#fbf2d8', true);
    for (let i = 0; i < 3; i++) { const X = Math.round((gapEl.ph * (26 + i * 9) + i * 70) % 210) - 36; x.fillStyle = day > 0 ? '#f7fbf2' : '#4c5a86'; x.fillRect(X, 14 + i * 9, 26, 3); x.fillRect(X + 6, 11 + i * 9, 13, 3); }
  }

  /* ───────── 역사책 ───────── */
  const CH = [[-4000, '첫 불빛'], [-2500, '흙벽돌과 첫 글자'], [-1000, '쇠와 길'], [0, '큰 나라들의 때'], [500, '성과 종소리'], [1000, '깃발의 시대'], [1450, '화약과 돛'], [1790, '굴뚝과 철길'], [1900, '큰 전쟁의 그늘'], [1945, '불빛의 도시'], [2031, '']];
  function pages() {
    const s = S(), P = [], sub = me(); let rp = null; try { rp = ISLE.World.report(); } catch (e) { console.warn('역사책', e.message); } P.push(() => h('div', { cls: 'cover' }, h('div', { cls: 'pic' }, show(art('titleArt', [240, 140], 240, 140, '#3b7f86'), Math.min(innerWidth, 620) - 80)), h('div', { cls: 'row mid' }, s.nations.slice(0, 5).map(n => emblem(n, 24))), h('h2', {}, rp?.title || (sub ? `${sub.name}의 이야기` : '이 섬의 이야기')), h('p', { cls: 'years num' }, `${Y(ISLE.START)}부터 ${Y(s.year)}까지`), h('p', {}, rp?.sub || (s.over ? '한 섬의 처음과 끝' : '아직 쓰이고 있는 책')), h('p', { cls: 'muted sm' }, `섬 번호 ${s.seed}`)));
    if ((s.hist || []).length > 1) P.push(() => [h('h2', {}, '땅의 주인이 바뀐 길'), h('p', { cls: 'years' }, '색이 넓을수록 땅이 넓은 나라'), chart(s.hist), landTable()]); if (rp?.facts?.length) P.push(() => [h('h2', {}, '숫자로 보는 섬'), h('p', { cls: 'years' }, '지금까지'), h('dl', { cls: 'dl big' }, rp.facts.map(f => [h('dt', {}, f.t), h('dd', { cls: 'num' }, typeof f.v === 'number' ? num(f.v) : String(f.v))]))]);
    const ch = rp && (Array.isArray(rp) ? rp : rp.chapters), al = s.album || [];
    const page = (t, y, ls, pic) => P.push(() => [h('h2', {}, t), h('p', { cls: 'years num' }, y), pic ? h('figure', {}, cardArt(pic.k, Math.min(innerWidth, 620) - 70), h('figcaption', {}, pic.t)) : null, ls.map(l => h('p', { cls: 'ln' }, l.y != null ? h('span', { cls: 'num y' }, Y(l.y) + ' ') : null, l.t))]);
    if (Array.isArray(ch) && ch.length && typeof ch[0] === 'object') ch.forEach(c => { const raw = c.lines || c.items || c.text || c.t || c.body || [], ls = (Array.isArray(raw) ? raw : String(raw).split(/\n+/)).map(l => typeof l === 'string' ? { t: l } : l), a = c.from ?? c.y0 ?? c.y, b = c.to ?? c.y1; page(c.title || c.name || '', c.years || (a != null ? Y(a) + (b != null ? `부터 ${Y(b)}까지` : '') : ''), ls, a != null && al.find(e => e.y >= a && (b == null || e.y <= b))); });
    else for (let i = 0; i < CH.length - 1; i++) { const a = CH[i][0], b = CH[i + 1][0]; let l = logs(1).filter(e => e.y >= a && e.y < b); if (l.length > 26) { const g = l.filter(e => e.big > 1); l = g.length >= 8 ? g : l; const st = Math.max(1, l.length / 26); l = Array.from({ length: Math.min(26, l.length) }, (_, j) => l[Math.floor(j * st)]); } if (l.length) page(CH[i][1], `${Y(Math.max(a, ISLE.START))}부터 ${Y(Math.min(b - 1, s.year))}까지`, l, al.find(e => e.y >= a && e.y < b)); }
    const g = (s.people || []).filter(p => p.died != null && (p.nick || p.ruler) && (p.hist || []).length).sort((a, b) => b.hist.length - a.hist.length).slice(0, 8); if (g.length) P.push(() => [h('h2', {}, '기억할 사람들'), h('p', { cls: 'years' }, '지금 기록에 남은 이름'), g.map(p => h('div', { cls: 'item' }, face(p, 48), h('span', { cls: 'grow' }, h('b', {}, pname(p)), h('p', {}, `${nat(p.nation)?.name || ''}, ${age(p)}`), h('p', {}, p.hist[p.hist.length - 1].t))))]); return P;
  }
  function book() {
    closeSheet(); if (E.book) E.book.remove(); const P = pages(); let i = 0; const pg = h('div', { cls: 'page', tabindex: 0 }), no = h('span', { cls: 'num' }), pv = h('button', { cls: 'btn', id: 'bprev', on: () => go(-1) }, '앞 장'), nx = h('button', { cls: 'btn', id: 'bnext', on: () => go(1) }, '다음 장');
    const go = d => { i = Math.max(0, Math.min(P.length - 1, i + d)); if (d) Sound.play('page'); pg.className = 'page'; void pg.offsetWidth; if (d) pg.classList.add(d > 0 ? 'next' : 'prev'); pg.replaceChildren(); add(pg, [P[i]()]); pg.scrollTop = 0; no.textContent = `${i + 1} / ${P.length}`; pv.disabled = !i; nx.disabled = i === P.length - 1; };
    let x0 = 0, y0 = 0; pg.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; }); pg.addEventListener('pointerup', e => { const d = e.clientX - x0; if (!e.target.closest('.chart') && Math.abs(d) > 60 && Math.abs(e.clientY - y0) < 50) go(d < 0 ? 1 : -1); });
    E.book = h('div', { id: 'book', cls: 'screen' }, h('div', { cls: 'bar' }, h('span', {}, '역사책'), h('button', { cls: 'btn', id: 'bclose', on: () => { E.book.remove(); E.book = null; pump(); } }, '덮기')), pg, h('div', { cls: 'foot' }, pv, no, nx)); uiEl.append(E.book); go(0);
  }
  function chart(H) { // 섬 땅의 몫: 쌓은 넓이 그래프 + 손가락 따라 읽기
    const s = S(), W = 340, h0 = 210, L = 4, B = 24, N = s.nations, y0 = H[0].y, y1 = H[H.length - 1].y; const val = (e, id) => Math.max(0, (Array.isArray(e.land) ? e.land[N.findIndex(n => n.id === id)] ?? e.land[id] : e.land?.[id]) || 0), tot = e => N.reduce((a, n) => a + val(e, n.id), 0), mx = Math.max(1, ...H.map(tot)); const X = i => L + (W - L * 2) * i / (H.length - 1), YY = v => h0 - B - (h0 - B - 8) * v / mx;
    const NS = 'http://www.w3.org/2000/svg', sv = document.createElementNS(NS, 'svg'), el = (t, a, tx) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (tx) e.textContent = tx; sv.append(e); return e; }; sv.setAttribute('viewBox', `0 0 ${W} ${h0}`); sv.setAttribute('role', 'img'); sv.setAttribute('aria-label', '시대에 따라 나라마다 가진 땅의 크기'); const acc2 = H.map(() => 0);
    N.forEach(n => { const lo = acc2.slice(); H.forEach((e, i) => { acc2[i] += val(e, n.id); }); if (acc2.every((v, i) => v === lo[i])) return; el('path', { d: 'M' + H.map((e, i) => `${X(i).toFixed(1)},${YY(acc2[i]).toFixed(1)}`).join('L') + 'L' + H.map((e, i) => i).reverse().map(i => `${X(i).toFixed(1)},${YY(lo[i]).toFixed(1)}`).join('L') + 'Z', fill: shade(n), stroke: '#f1e2bd', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }); });
    el('line', { x1: L, x2: W - L, y1: h0 - B, y2: h0 - B, stroke: '#664c33', 'stroke-width': 1 }); const M = H.length >> 1, sh = y => (y < 0 ? '기원전 ' : '') + Math.abs(Math.round(y)); el('text', { x: L, y: h0 - 6 }, sh(y0)); if (H.length > 4) el('text', { x: X(M), y: h0 - 6, 'text-anchor': 'middle' }, sh(H[M].y)); el('text', { x: W - L, y: h0 - 6, 'text-anchor': 'end' }, sh(y1));
    const ln = el('line', { y1: 4, y2: h0 - B, stroke: '#23140b', 'stroke-width': 2, visibility: 'hidden' }), tip = h('div', { cls: 'tip', hidden: true }), box = h('div', { cls: 'chart' }, sv, tip);
    const mv = e => { const r = sv.getBoundingClientRect(), f = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), i = Math.round(f * (H.length - 1)), t = tot(H[i]) || 1; ln.setAttribute('x1', X(i)); ln.setAttribute('x2', X(i)); ln.setAttribute('visibility', 'visible'); tip.hidden = false; tip.replaceChildren(h('b', {}, Y(H[i].y)), ...N.filter(n => val(H[i], n.id) > 0).sort((a, b) => val(H[i], b.id) - val(H[i], a.id)).slice(0, 7).map(n => h('div', {}, h('i', { cls: 'sw', c: shade(n) }), `${n.name} ${Math.round(val(H[i], n.id) / t * 100)}%`))); if (f < .5) { tip.style.left = 'auto'; tip.style.right = '4px'; } else { tip.style.right = 'auto'; tip.style.left = '4px'; } }; box.addEventListener('pointermove', mv); box.addEventListener('pointerdown', mv); box.addEventListener('pointerleave', () => { tip.hidden = true; ln.setAttribute('visibility', 'hidden'); }); return box;
  }
  const landTable = () => h('table', { cls: 'tbl' }, h('tr', {}, ['나라', '땅', '사람', '시대'].map(t => h('th', {}, t))), S().nations.map(n => h('tr', {}, h('td', {}, h('span', { cls: 'key' }, h('i', { cls: 'sw', c: shade(n) }), n.name)), h('td', { cls: 'num' }, n.alive ? num(n.land) : '사라짐'), h('td', { cls: 'num' }, n.alive ? num(n.pop) : ''), h('td', {}, n.alive ? ISLE.ERAS[n.era] : ''))));

  /* ───────── 끝 ───────── */
  function end() {
    closeAll(); const s = S(), m = me(), o = s.over, fell = m && !m.alive, l = s.nations.filter(n => n.alive), sc = n => Object.values(n.score || {}).reduce((a, b) => a + (+b || 0), 0), w = m || l.slice().sort((a, b) => sc(b) - sc(a))[0] || s.nations[0], K = ['힘', '돈', '학문', '문화', '행복'], I = ['army', 'gold', 'know', 'culture', 'happy']; const mx = Math.max(100, ...s.nations.flatMap(n => K.map(k => +n.score?.[k] || 0)));
    const rk = l.slice().sort((a, b) => sc(b) - sc(a)), pos = m ? rk.indexOf(m) + 1 : 0, r = per(w.ruler); Sound.play('bell'); Sound.music('hut');
    const best = k => s.nations.slice().sort((a, b) => (b.score?.[k] || 0) - (a.score?.[k] || 0))[0];
    screen('end', h('div', { cls: 'px' }, r ? face(r, 96) : emblem(w, 72), h('h2', {}, m && !m.alive ? `${m.name}의 이야기가 끝났어요` : o?.year >= ISLE.END - 1 ? `${Y(o.year)}, 여기까지 왔어요` : '섬이 조용해졌어요'), h('p', { cls: 'lead' }, m ? m.alive ? `${rk.length}나라 가운데 ${pos}번째로 빛났어요. 걸어온 길이 모두 책에 남았어요.` : `${Y(o?.year ?? s.year)}, 이름은 사라졌지만 책에는 남았어요.` : `가장 빛난 나라는 ${w.name}예요.`.replace(w.name + '예요', J(w.name, '이에요', '예요'))),
      h('h3', {}, m ? '우리가 남긴 것' : `${w.name}의 발자취`), h('div', { cls: 'scores' }, K.map((k, i) => { const v = fell ? +s.flags?.uiBest?.[k] || 0 : +w.score?.[k] || 0; return h('div', { cls: 'sc' }, icon(I[i]), h('span', {}, k), h('u', {}, h('i', { css: `width:${Math.max(2, v / mx * 100)}%` })), h('b', { cls: 'num' }, num(v)), h('small', {}, fell ? '가장 좋았을 때' : best(k) === w ? '섬에서 으뜸' : `으뜸 ${best(k).name}`)); })), h('div', { cls: 'stack', css: 'margin-top:16px' }, h('button', { cls: 'btn main', id: 'ebook', on: book }, icon('book'), '역사책 읽기'), h('div', { cls: 'cmds' }, h('button', { cls: 'btn pale', id: 'elook', on: () => { closeScreen(); if (s.over?.kind === 'fall' && ISLE.World.watch) { ISLE.World.watch(); play(true); } else { lookAfter = true; toast('섬을 둘러보세요. 설정에서 처음 화면으로 나갈 수 있어요.'); } } }, o?.kind === 'fall' && ISLE.World.watch ? '남은 섬 구경' : '섬 둘러보기'), h('button', { cls: 'btn', id: 'enew', on: () => { store('isle_ui', null); title(); } }, '새 섬')))));
  }

  /* ───────── 고리 ───────── */
  function save() { if (mode !== 'game' || !S()) return; try { const x = ISLE.World.save(); const m = me(); if (typeof x === 'string') store('isle_save', x); store('isle_ui', JSON.stringify({ name: m ? m.name : '', year: S().year })); } catch (e) { console.warn('저장', e.message); } lastSave = performance.now(); }
  UI.save = save;
  const busy = () => !!(E.modal || E.book || ISLE.BattleView?.isOpen?.());
  function pump() {
    if (mode !== 'game' || busy() || E.screen || (E.sheet && !wide())) return; const s = S(); // 폰에서는 창을 읽는 동안 기다렸다가 닫으면 뜸
    if (s.clock?.mode === 'gap') return; if (recapDue && s.clock?.recap?.length) return recap(); if (s.battles?.length) return battle(s.battles[0]); if (s.pending?.length) return s.pending[0].opts?.length ? card(s.pending[0]) : void s.pending.shift(); if (s.over && !lookAfter) return end(); const o = s.player >= 0 && !E.sheet && offers()[0]; if (o && nat(o.from)) return offer(o);
  }
  function tune() { if (mode !== 'game') return; const n = me() || top(); if (n) Sound.music(n.era < 2 ? 'hut' : n.era < 3 ? 'castle' : n.era < 5 ? 'steam' : 'lights'); }
  function tick() {
    const s = S(), was = s.clock?.mode; let ok; try { ok = ISLE.World.step(); } catch (e) { console.error('흐름', e); setSpeed(0); toast('흐름이 잠시 멈췄어요. 저장된 곳부터 이어 할 수 있어요.'); return false; }
    const mm = me(); if (mm && mm.alive && s.flags && s.tick % 4 === 0) { const b = s.flags.uiBest = s.flags.uiBest || {}; for (const k in mm.score) if ((+mm.score[k] || 0) > (b[k] || 0)) b[k] = Math.round(mm.score[k]); }
    if (was === 'gap' && s.clock?.mode !== 'gap') { recapDue = true; } hud(); banner(); if (!E.sheet && !E.modal && s.player >= 0 && s.clock?.mode !== 'gap' && offers().length) pump(); if (E.sheet && !down) redraw(); if (s.tick % 8 === 0 && !E.modal) tune(); return ok;
  }
  function frame(t) {
    requestAnimationFrame(frame); const dt = Math.min(.1, (t - lastT) / 1000 || 0); lastT = t; if (!S() || document.hidden) return;
    if (!ISLE.BattleView?.isOpen?.() && !E.book) ISLE.MapView?.draw?.(speed || mode !== 'game' ? dt * (mode === 'game' && S().clock?.mode !== 'gap' ? Math.min(2, speed || 1) : 1) : 0);
    if (mode !== 'game') return; const gap = S().clock?.mode === 'gap'; if (gap && !gapEl) gapOn(); if (!gap && gapEl) { gapEl.remove(); gapEl = null; }
    if (busy() || E.screen) return; if (S().battles?.length || (!gap && (S().pending?.length || recapDue)) || (S().over && !lookAfter)) return pump();
    if (S().over) return; if (gap && gapEl) gapDraw(speed ? dt : 0); if (speed) { acc += dt * (gap ? (gapFast ? 14 : 2.7) : speed / T1); let g = 0; while (acc >= 1 && g++ < 2) { acc -= 1; tick(); if (S().pending?.length || S().battles?.length || S().over) { acc = 0; break; } } if (acc > 1) acc = 1; }
    if (t - lastSave > 5000) save();
  }
  ISLE.on('era-gap-end', () => { if (mode === 'game') recapDue = true; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); Sound.sleep(); } else { lastT = performance.now(); Sound.wake(); } });
  addEventListener('pagehide', save); addEventListener('pointerdown', () => { down = true; if (store('isle_sound') === '1' && !Sound.on) Sound.set(true); }, true); ['pointerup', 'pointercancel'].forEach(e => addEventListener(e, () => { setTimeout(() => { down = false; }, 60); }, true));
  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(place, 80); });
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.key === 'Escape') { if (E.book) E.book.querySelector('#bclose').click(); else closeSheet(); } if (mode !== 'game' || e.target.tagName === 'BUTTON' && e.key === ' ') return; if (e.key === ' ') { e.preventDefault(); setSpeed(speed ? 0 : last1); } else if ('124'.includes(e.key)) setSpeed(+e.key); if (E.book && e.key === 'ArrowRight') E.book.querySelector('#bnext').click(); if (E.book && e.key === 'ArrowLeft') E.book.querySelector('#bprev').click(); });

  UI.debug = {
    start(seed, player = 0) { closeScreen(); store('isle_seen', '1'); make(seed); begin(player); return S().seed; }, speed(n) { speed = n; setSpeed(n); }, fast(n) { quick(n); if (E.modal && mode === 'game') closeModal(); recapDue = false; hud(); if (gapEl) { gapEl.remove(); gapEl = null; } ISLE.MapView?.setState?.(S()); return S().year; },
    raw(n) { for (let i = 0; i < n; i++) { if (S().pending?.length || S().battles?.length || S().over) break; tick(); } return S().year; }, open(k, a) { closeSheet(); open({ nation: vNation, nations: vNations, people: vPeople, person: vPerson, house: vHouse, ledger: vLedger, out: vOut, news: vNews, set: vSet }[k], a); }, book, end, pump, title
  };
  UI.start = function () {
    uiEl.append(E.toasts = h('div', { id: 'toasts' })); try { ISLE.MapView?.init?.(mapEl); ISLE.MapView?.onTap?.(tap); } catch (e) { console.error('지도', e); }
    if (store2('isle_playing') === '1' && hasSave()) { if (!resume()) title(); } else title(); requestAnimationFrame(frame);
  };
  function boot() { // 그림을 읽고 시작. 늦으면 코드 그림으로 먼저 시작
    let on = false; const go = () => { if (on) return; on = true; E.wait?.remove(); UI.start(); }; let p; try { p = ISLE.loadImages?.(); } catch (e) { console.warn('그림', e.message); }
    if (p && p.then) { uiEl.append(E.wait = h('div', { cls: 'screen load' }, h('p', {}, '안개가 걷히고 있어요'))); p.then(go, go); setTimeout(go, 9000); } else go();
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', boot); else boot();
})();
