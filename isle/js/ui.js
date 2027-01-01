// 섬 문명 화면: ISLE.UI(시작·고르기·막대·창·카드·싸움 창·역사책·끝), ISLE.Sound(8비트풍 소리), 게임 고리
(function () {
  'use strict';
  const ISLE = window.ISLE, UI = ISLE.UI = {};
  const J = ISLE.josa; // 한 계절이 몇 초인지는 core.js ISLE.PACE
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
      if (k === 'on') e._on = v; else if (k === 'c') e.style.setProperty('--c', v); else if (k === 'css') e.style.cssText += v; else if (k === 'cls') e.className = v; else e.setAttribute(k, v === true ? '' : v); }
    add(e, kids); return e;
  }
  document.addEventListener('click', ev => { let e = ev.target; while (e && e !== document && !e._on) e = e.parentNode; if (!e || !e._on || e.disabled) return; E.toasts?.replaceChildren(); Sound.play('tap'); e._on(ev); }); // 듣는 귀는 하나: 단추를 아무리 만들고 지워도 안 쌓임
  /* 길게 누르면 그 단추가 무엇을 하는지 한 줄(좁아서 못 쓴 단추와 싸움터 단추까지). 말은 tip_lines.js */
  function tipOf(b) {
    if (b.id === 'forgeb') return '무기를 만들어 병사에게 줘요'; if (b.id === 'bme') return b.querySelector('small')?.textContent || ''; if (b.classList.contains('isk')) return ISLE.TipLines?.isback || ''; if (b.id === 'pause' && !speed) return ISLE.TipLines?.unpause || ''; if (b.id === 'train' && b.getAttribute('aria-pressed') === 'true') return ISLE.TipLines?.trainOff || ''; const T = ISLE.TipLines || {}, d = b.dataset, car = (me()?.era || 0) >= 5, ask1 = { '더 싸우기': 'bv-no-flee', 물러나기: 'bv-run', 돌아가기: 'bv-yes-undo', '그냥 두기': 'bv-no-undo', '차례 끝': 'bv-yes-end', '더 하기': 'bv-no-end', '한 차례 되돌리기': 'bv-back', '끝까지 싸우기': 'bv-stand', 그대로: 'bv-keep' }; if (/^bv-(yes|no)$/.test(b.id) || !b.id && b.closest('.bv-pop')) return T[ask1[b.textContent.trim()]] || ''; if (d.g) return T[dk?.give ? 'giveTo' : dk?.k === 'army' ? 'lead' : 'person'] || ''; if (d.n && dk?.k === 'attack') return T.foe || ''; const k = d.p ? 'path_' + d.p : d.k ? d.k === 'ally' ? 'neighbor' : d.k : d.w || d.c || (b.id === 'yes' ? '' : b.id === 'bv-auto' && b.getAttribute('aria-pressed') === 'true' ? 'bv-hand' : car && T[b.id + '_car'] ? b.id + '_car' : T[b.id] ? b.id : b.classList.contains('bv-fb') ? 'bv-fb' : isNaN(d.o) ? d.o : b.closest('.aims') && dk?.k === 'aim' ? 'aim' : ''); return T[k] || '';
  }
  let tipT = 0, tipB = null, tipAt = null; const tipOff = () => { clearTimeout(tipT); tipAt = null; };
  addEventListener('pointerdown', e => { tipB = null; tipOff(); const b = e.target.closest?.('button'); if (!b || b.classList.contains('pc')) return; tipAt = [e.clientX, e.clientY]; tipT = setTimeout(() => { let s = tipOf(b); if (!b.isConnected) return; const r = b._nu ? numOf(...b._nu) : b.dataset.p ? numOf('path_' + b.dataset.p, dk?.id) : b.dataset.c && dk?.k === 'culture' ? numOf(b.dataset.c, null) : b.id === 'gsend' ? null : null; if (r && (r.rows?.length || r.note)) s = h('div', { cls: 'tipn' }, s ? h('p', {}, s) : null, (r.rows || []).slice(0, 5).map(x => h('p', { cls: x.good === false ? 'b' : x.good ? 'g' : '' }, x.text)), r.note ? h('p', { cls: 'nt' }, r.note) : null); if (!s) return; tipB = b; toast(s); }, 480); }, true); // 숫자가 있으면 나쁜 것까지 모두
  addEventListener('pointermove', e => { if (tipAt && Math.hypot(e.clientX - tipAt[0], e.clientY - tipAt[1]) > 10) tipOff(); }, true); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, tipOff, true);
  addEventListener('click', e => { if (tipB && tipB.contains(e.target)) { e.stopImmediatePropagation(); e.preventDefault(); } tipB = null; }, true); addEventListener('contextmenu', e => { if (e.target.closest?.('button')) e.preventDefault(); }, true);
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
  const PIC = new Map(); // 작은 그림은 한 번만 구워 64장까지 나눠 씀
  function bg(key, mk, src, s, cls) { let u = PIC.get(key); if (u) PIC.delete(key); else try { u = mk().toDataURL(); } catch (e) { u = ''; } PIC.set(key, u); if (PIC.size > 64) PIC.delete(PIC.keys().next().value); const k = Math.floor(s * dpr() / src + .01), w = k >= 1 ? src * k / dpr() : s, e = document.createElement('i'); e.className = cls; e.style.cssText = `width:${w}px;height:${w}px;background-image:url(${u})`; e.setAttribute('aria-hidden', 'true'); return e; }
  const icon = (n, s = 16) => bg(n, () => art('icon', [n, 16], 16, 16), 16, s, 'ic');
  const colorOf = n => { const c = n && n.color; return typeof c === 'number' ? ISLE.COLORS[((c % 8) + 8) % 8] : c && c.main ? c : { main: typeof c === 'string' ? c : '#7d6a4c', dark: '#3b2c1c', light: '#e5d3a5' }; };
  const nat = i => i === -2 ? ISLE.Outside?.nation?.(S()) || { id: -2, name: '바깥 나라', color: 3, era: 0, gov: '제국', alive: true } : S().nations.find(n => n.id === i), per = i => S().people && S().people.find(p => p.id === i), hou = i => S().houses && S().houses.find(x => x.id === i);
  const shade = n => { let k = 0; for (const o of S().nations) { if (o === n) break; if (o.color === n.color) k++; } const c = colorOf(n); return [c.main, c.light, c.dark][k % 3]; }; // 같은 색 나라가 여럿이면 밝기로 가름
  const crestOf = n => n.id * 5 + (S().seed || 0) % 16; // 나라 문장은 왕이 바뀌어도 그대로
  const emblem = (n, s = 24) => bg('e' + [typeof n.color === 'object' ? n.color.main : n.color, crestOf(n)], () => art('emblem', [n.color, crestOf(n), 24], 24, 24, colorOf(n).main), 24, s, 'emb');
  const eraOfYear = y => y < -2500 ? 0 : y < 500 ? 1 : y < 1450 ? 2 : y < 1790 ? 3 : y < 1900 ? 4 : y < 1945 ? 5 : 6;
  const NOKING = /공화국|민주국|독재|귀족정/; // 왕이 없는 나라
  // 싸움 창에 나란히 서는 얼굴은 모두 다른 그림(싸움터 faces와 같은 순서: 왕 → 대장 → 나머지)
  const FSLOT = { m: [0, 2, 6, 14, 8, 10, 4, 12], f: [1, 3, 15, 9, 11, 5, 13] };
  function teamFaces(a, b) {
    const AR = ISLE.ART, o = {}, used = new Set(); if (!AR || !AR.faceSlot) return o; const rk = (p, l) => p.ruler ? 0 : p === l[0] ? 1 : 2, L = [...a.map(p => [p, rk(p, a)]), ...b.map(p => [p, rk(p, b)])].sort((x, y) => x[1] - y[1]);
    for (const [p] of L) { const n = nat(p.nation); let era = n ? n.era : 0, slot; try { slot = AR.faceSlot(p, era, S().year - p.born, S()); } catch (e) { continue; } if (slot === 7) continue; if (p.fe != null) era = p.fe; if (used.has(era + '_' + slot)) { const z = FSLOT[p.sex === 'f' ? 'f' : 'm'].find(k => !used.has(era + '_' + k)); if (z != null) { slot = z; o[p.id] = [slot, era]; } } used.add(era + '_' + slot); }
    return o;
  }
  function face(p, s = 48, mood, fix) {
    const n = p && nat(p.nation), era = p && p.died != null ? eraOfYear(p.died) : n ? n.era : 0; if (p && p.ruler && n && era > 0 && era < 5 && NOKING.test(n.gov)) p = Object.assign({}, p, { ruler: false, general: false });
    const cv = p ? art('portrait', [p, { era, mood: mood || (p.died != null ? 'calm' : undefined), color: n ? n.color : 0, S: fix ? Object.assign({}, S(), { people: [], flags: { uiFace: { [p.id]: fix } } }) : S() }], 96, 96, colorOf(n).dark) : blank(96, 96, '#8a7552');
    return h('span', { cls: 'face' + (p && p.died != null && mood !== 'last' ? ' gone' : ''), c: colorOf(n).main }, show(cv, s));
  }
  const me = () => S() && S().player >= 0 ? nat(S().player) : null;
  const top = () => { const a = S().nations.filter(n => n.alive); return a.sort((x, y) => (y.land || 0) - (x.land || 0))[0]; };
  const num = v => { v = Math.round(v || 0) || 0; const a = Math.abs(v); return a >= 1e8 ? (v / 1e8).toFixed(1) + '억' : a >= 1e6 ? Math.round(v / 1e4) + '만' : a >= 1e4 ? (v / 1e4).toFixed(1).replace('.0', '') + '만' : v.toLocaleString('ko'); };
  const Y = y => ISLE.yearText(y), pname = p => p ? (p.nick ? p.nick + ' ' : '') + p.name : '알 수 없는 사람', aj = p => ISLE.ageJob(S(), p).replace(/\(.*\)/, m => m.replace(/ /g, '\u00a0')); // aj: 46살 (장수)
  const rel = (a, b) => S().rel[a + '_' + b] || S().rel[b + '_' + a] || { like: 0, trust: 50, state: 'peace', why: [] };
  const RULER = { 부족: '족장', 왕국: '왕', 귀족정: '왕', 제국: '황제', 공화국: '의장', 독재: '총통', 민주국: '대통령' };
  const rtitle = n => { const p = per(n.ruler); let t; try { t = p && ISLE.People?.title?.(S(), p); } catch (e) { } return t || RULER[n.gov] || '왕'; };
  const TRAITS = { 용감: 'war', 침착: 'shield', 다혈질: 'fire', 충성: 'heart', 야망: 'crown', 다정: 'happy' };
  const wide = () => innerWidth >= 860;

  /* ───────── 상태 ───────── */
  let mode = 'title', speed = 1, last1 = 1, acc = 0, lastT = 0, lastSave = 0, sel = -1, down = false, recapDue = false, gapEl = null, gapFast = false, gapFrom = 0, seenLog = null, lookAfter = false;
  const E = {};       // 붙여 둔 요소
  const lastP = { x: innerWidth / 2, y: innerHeight / 3 }; mapEl.addEventListener('pointerdown', e => { lastP.x = e.clientX; lastP.y = e.clientY; }, true);
  let nav = [];       // 아래 판 겹침
  UI.state = () => ({ mode, speed, modal: !!(E.modal || ISLE.Under?.isOpen()), sheet: nav.length, dock: dk ? dk.k : null, held: held() });

  function toast(t, k) {
    if (!t) return; const e = h('div', { cls: 'px' + (k ? ' ' + k : ''), role: 'status' }, t); while (E.toasts.children.length > 1) E.toasts.firstChild.remove(); E.toasts.append(e); setTimeout(() => e.remove(), 3400);
  }
  UI.toast = toast;
  function screen(id, ...kids) { closeScreen(); E.toasts?.replaceChildren(); E.screen = h('div', { id, cls: 'screen' }, kids); uiEl.append(E.screen); return E.screen; }
  function closeScreen() { wipe(E.screen); E.screen = null; }
  function place() { // 지도 자리: 위 막대와 아래 판 사이
    let t = 0, b = 0, r = 0;
    if (mode === 'pick' && E.screen) { t = E.screen.firstChild.offsetHeight; b = E.screen.lastChild.offsetHeight - 14; }
    if (mode === 'game' && E.hud) { t = E.top.offsetHeight; b = E.low.offsetHeight; }
    const w = innerWidth - r, hh = innerHeight - t - b; const pk = [t, w, hh, dpr()].join(); if (place.k === pk) return; place.k = pk; Object.assign(mapEl.style, { left: 0, top: t + 'px', width: w + 'px', height: hh + 'px' });
    ISLE.MapView?.resize?.();
  }

  /* ───────── 시작 화면 ───────── */
  /* 첫 화면은 먼저 뜨고, 이야기 글과 얼굴 그림은 그 뒤에 옴(pack_loader.js). 그 전에 단추를 누르면 오는 대로 들어감 */
  const ready = () => !ISLE.loadPlay || ISLE.playOk; let waitF = null;
  function whenReady(f) { if (ready()) return f(); const was = waitF; waitF = f; if (!E.wait?.isConnected) uiEl.append(E.wait = h('div', { cls: 'screen load' }, h('p', {}, '이야기를 펼치고 있어요'))); if (was) return; const go = n => ISLE.loadPlay().then(ok => { if (!ok && n < 3) return setTimeout(() => go(n + 1), 1500); E.wait?.remove(); const g = waitF; waitF = null; if (ok) g(); else { toast('이야기를 못 받았어요. 인터넷을 보고 다시 눌러 주세요.', 'badt'); if (mode !== 'title') title(); } }); go(0); }
  let eraGot = -1, eraT = 0; function eraPics() { // 지금 시대 카드 그림은 미리, 다음 시대 것은 반쯤 왔을 때
    if (!ISLE.eraCards || performance.now() - eraT < 4000) return; eraT = performance.now(); const n = me() || top(); if (!n) return; if (eraGot !== n.era) { eraGot = n.era; ISLE.eraCards(n.era); } const q = n.era < 6 ? WD('eraNeed', S(), n.id) : null; if (q && q.length && q.filter(x => x.ok).length * 2 >= q.length) ISLE.eraCards(n.era + 1); }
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
    mode = 'title'; age7(0); store2('isle_playing', null); closeAll(); if (E.hud) E.hud.remove();
    let seedV = newSeed(); const wild = () => { let ok = false; const l = ISLE.WILD; if (l?.length) try { ISLE.World.load(l[Math.random() * l.length | 0]); ok = !!ISLE.S.wild; } catch (e) { console.warn('빈 섬', e.message); } if (!ok) ISLE.World.create(newSeed(), -1); const w = ISLE.S; w.month = 3; w.cities = []; w.armies = []; w.marks = []; w.owner.fill(-1); w.nations.forEach(n => { n.alive = false; }); w.wild = true; ISLE.MapView?.setState?.(w); ISLE.MapView?.select?.(-1); place(); ISLE.MapView?.center?.(ISLE.W / 2, ISLE.H / 2); }; // 뒤에는 사람 없는 자연뿐인 섬. 만드는 데 1초 넘게 걸려 미리 만든 것(wild.js)을 폄
    let info = null; try { info = JSON.parse(store('isle_ui')); } catch (e) { }
    const past = oldIsles().filter(o => !info || o.g !== info.g).slice(0, 3);
    drop = null; if (!ready()) ISLE.loadPlay().then(() => { const b = document.querySelector('#new0'); if (b) b.id = 'new'; }); /* #new 는 다 온 뒤에만(시험이 이것을 기다림) */ const mine = h('button', { cls: 'btn pale grow', id: 'mine', hidden: true, on: () => whenReady(() => isles()) }); ISLE.Saves?.count().then(l => { if (!l.length || !mine.isConnected) return; mine.hidden = false; mine.textContent = `내 섬 ${l.length}/${ISLE.Saves.MAX}`; E.screen.querySelectorAll('.isles li').forEach(e => l.includes(e.dataset.g) && e.remove()); const u = E.screen.querySelector('.isles'); if (u && !u.children.length) u.remove(); }).catch(() => { });
    const inp = h('input', { id: 'seed', inputmode: 'numeric', maxlength: 6, value: seedV, 'aria-label': '섬 번호' });
    inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, ''); });
    screen('title',
      h('div', { cls: 'logo' }, h('h1', {}, '섬 문명'), h('p', {}, '아무도 없던 섬에 첫 불빛이 켜져요')),
      h('div', { cls: 'stack' },
        info && h('button', { cls: 'btn blue two', id: 'cont', on: () => whenReady(resume) }, h('span', {}, '이어하기'), h('small', {}, (info.name ? info.name + ', ' : '구경, ') + Y(info.year))),
        h('button', { cls: 'btn green', id: ready() ? 'new' : 'new0', on: () => whenReady(() => { const v = +inp.value || seedV; fresh(() => pick(v)); }) }, '새 섬 시작'),
        h('div', { cls: 'seed px' }, h('label', { for: 'seed' }, '섬 번호'), inp, h('button', { cls: 'btn pale', on: () => { inp.value = seedV = newSeed(); } }, '바꾸기')),
        h('div', { cls: 'row' }, soundBtn('btn grow'), mine), past.length ? h('ul', { cls: 'isles' }, past.map(o => h('li', { 'data-g': o.g }, `${o.n}, ${Y(o.y)}까지` + (o.k ? `, ${o.k}` : '')))) : null));
    Sound.music('hut'); const scr = E.screen; requestAnimationFrame(() => setTimeout(() => { if (mode === 'title' && E.screen === scr && !E.modal) wild(); }, 30));
  }
  /* ───────── 내 섬: 세 칸과 옛날로 돌아가기(그림 52). 셈은 saves.js ───────── */
  let drop = null, busy1 = false, rescued = false; const SV = () => ISLE.Saves, one = async f => { if (busy1) return; busy1 = true; try { await f(); } catch (e) { console.warn('내 섬', e && e.message); toast('지금은 섬을 옮기지 못했어요. 하던 섬은 그대로 있어요.', 'badt'); } busy1 = false; };
  function fresh(go) { // 새 섬으로 가기 전: 하던 섬을 쉬는 칸에 옮겨 적은 다음에만 감
    if (!hasSave()) return go();
    one(async () => { const ok = SV() && await SV().ready(); if (!ok) return ask('새 섬을 시작할까요?', '이 폰에서는 섬을 하나만 둘 수 있어요. 지금 섬은 새 섬이 시작되면 사라져요.', '새로 시작', () => { leaveSaved(); go(); }); if ((await SV().count()).length >= SV().MAX) return isles(go); await SV().park(); go(); });
  }
  async function isles(full) { // full = 칸이 다 차서 지울 섬을 고르는 중(고르면 이 함수로 감)
    if (mode !== 'title') title(); let l; try { l = await SV().list(); } catch (e) { return toast('섬 목록을 읽지 못했어요.', 'badt'); } if (mode !== 'title') return; let sel = l[0]?.g;
    const im = (u, c) => u ? h('img', { src: u, alt: '', cls: c }) : h('i', { cls: c }), box = h('div', { cls: 'isbox' }), goto1 = s => one(async () => { await SV().wake(s.g); resume(); });
    const wipe1 = s => ask(`${J(s.name || '구경한 섬', '을', '를')} 지울까요?`, '지우면 되돌릴 수 없어요. 새 섬을 시작할 때 지워져요.', '지우고 새 섬', () => one(async () => { if (s.live) leaveSaved(); else await SV().park(); drop = s.g; full(); }));
    const old = (s, o) => ask(`${Y(o.year)}으로 ${o.ahead ? '다시 갈까요?' : '돌아갈까요?'}`, `지금 모습은 ${SV().STEP}년쯤 놀 때까지 남겨 둬요. 그 안에는 다시 돌아올 수 있어요.`, o.ahead ? '다시 가기' : '돌아가기', () => one(async () => { await SV().wake(s.g); await SV().back(o.id); resume(); }));
    const draw = () => box.replaceChildren(...l.map(s => h('div', { cls: 'isl px' + (s.g === sel ? ' on' : ''), 'data-g': s.g, on: () => { if (sel !== s.g) { sel = s.g; draw(); } } }, h('div', { cls: 'ist' }, im(s.pic, 'isp'), h('div', { cls: 'grow' }, h('b', {}, s.name || '구경한 섬'), h('small', {}, (s.live ? '지금 ' : '') + Y(s.year)), full ? h('button', { cls: 'btn red', on: () => wipe1(s) }, '이 섬 지우기') : h('button', { cls: 'btn green', on: () => goto1(s) }, '이어하기'))),
      s.g === sel && !full ? h('div', { cls: 'iso' }, h('p', {}, icon('wait', 24), '옛날로 돌아가기'), s.old.length ? h('div', { cls: 'isr' }, s.old.map(o => h('button', { cls: 'isk', on: () => old(s, o) }, im(o.pic, 'isq'), h('b', {}, Y(o.year)))), h('div', { cls: 'isk now' }, im(s.pic, 'isq'), h('b', {}, s.live ? '지금' : Y(s.year)))) : h('small', {}, `${SV().STEP}년쯤 놀면 여기에 옛날 모습이 남아요`)) : null)),
      l.length < SV().MAX ? h('button', { cls: 'isl px ist new', id: 'isnew', on: () => fresh(() => pick(newSeed())) }, lateImg('void_box', 'isp vbox'), h('span', { cls: 'grow' }, h('b', {}, '빈 칸'), h('small', {}, '새 섬을 시작해도 다른 섬은 그대로 있어요'))) : '');
    screen('isles', h('div', { cls: 'bar wood' }, h('button', { cls: 'btn', 'aria-label': '뒤로', on: title }, icon('close')), h('h2', { cls: 'grow' }, full ? '지울 섬을 골라요' : '내 섬')), box); draw();
  }
  /* 지난 섬: 글 세 줄만 남김 */
  const gid = s => s.flags?.uiId || 's' + s.seed, oldIsles = () => { let l = null; try { l = JSON.parse(store('isle_past')); } catch (e) { } return Array.isArray(l) ? l : []; };
  function remember() { // 지금 펼쳐진 섬을 적음(같은 섬이면 새로 고쳐 씀)
    try { const s = S(), m = s.nations[s.player]; if (s.wild || s.year < ISLE.START + 60) return; const k = String(ISLE.World.report()?.last?.nick || ''), n = m ? m.name : '구경한 섬', g = gid(s), l = oldIsles().filter(o => o.g !== g); l.unshift({ g, n, y: Math.round(s.over?.year ?? s.year), k: k.slice(0, 24) }); store('isle_past', JSON.stringify(l.slice(0, 4))); } catch (e) { console.warn('지난 섬', e.message); }
  }
  function leaveSaved() { const t = store('isle_save'); if (!t) return; try { const o = ISLE.World.load(t); if (o && o.nations) ISLE.S = o; remember(); } catch (e) { console.warn('지난 섬', e.message); } } // 새 섬을 시작하기 바로 전
  function soundBtn(cls) {
    const b = h('button', { cls, 'aria-pressed': String(Sound.on), on: () => { Sound.set(!Sound.on); draw(); } }); const draw = () => { b.replaceChildren(icon(Sound.on ? 'sound' : 'mute'), Sound.on ? '소리 켜짐' : '소리 꺼짐'); b.setAttribute('aria-pressed', String(Sound.on)); }; draw(); return b;
  }
  function store2(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function resume() {
    let at0 = 0; try { at0 = JSON.parse(store('isle_ui'))?.at || 0; } catch (e) { } let ok = false; try { const t = memSave || store('isle_save'); memSave = null; ok = !!t && ISLE.World.load(t); if (ok && ok.nations) ISLE.S = ok; } catch (e) { console.warn('이어하기', e.message); }
    if (!ok || !ISLE.S) { let g0 = null; try { g0 = JSON.parse(store('isle_ui'))?.g; } catch (e) { } toast('저장된 섬을 읽지 못했어요.'); store('isle_ui', null); store('isle_save', null); title(); if (g0 && SV() && !rescued) { rescued = true; SV().rescue(g0).then(r => { if (r && mode === 'title') { title(); toast('대신 조금 옛날 모습을 찾았어요.'); } }).catch(() => { }); } return false; }
    pastDue = at0 > 0 && Date.now() - at0 > 18e5; play(true); return true;
  }
  let pastDue = false; // 30분 넘게 껐다 켰으면 지난 이야기 한 장
  function pastLines() { // 있는 기록만 씀: 전쟁, 조심할 것, 마지막에 고른 일, 모자라면 요즘 큰일
    const s = S(), m = me(), o = []; if (!m) return o; for (const w of (s.flags?.ppl?.wars || []).filter(w => w.a === m.id || w.b === m.id).slice(0, 1)) { const f = nat(w.a === m.id ? w.b : w.a); if (f) o.push(['war', '지금 전쟁', `${J(f.name, '과', '와')} ${Math.max(1, Math.ceil(s.year - w.y0))}년째 싸워요`]); }
    const w = (WD('warnings') || [])[0]; if (w) o.push(['rumor', '조심할 것', w.t]); const p = (s.picks || []).filter(p => p.l && p.l !== '이어받는다').slice(-1)[0]; if (p && p.l) o.push(['crown', '마지막에 고른 일', `${Y(p.y)}, ‘${p.l}’`]);
    if (o.length < 3) { const e = logs(2, e => !e.n?.length || e.n.includes(m.id)).slice(-1)[0]; if (e) o.push([LI[e.k] || 'star', '요즘 큰일', `${Y(e.y)}, ${e.t}`]); } return o.slice(0, 3);
  }
  function pastCard() {
    pastDue = false; const s = S(), m = me(), l = pastLines(), r = m && per(m.ruler); if (!m || !l.length || s.over || s.clock?.mode === 'gap') return false; E.toasts.replaceChildren();
    if (ISLE.Under) { ISLE.Under.open({ pic: () => r ? face(r, 72) : emblem(m, 48), title: '지난 이야기', text: `${m.name}, ${Y(s.year)}`, body: () => h('div', { cls: 'rows' }, l.map(([i, a, b]) => h('div', {}, icon(i, 24), h('span', {}, h('small', {}, a), b)))), go: '이어서 하기', done: pump }); return true; }
    modal('mid pastc', h('h2', {}, '지난 이야기'), h('div', { cls: 'heir' }, r ? face(r, 72) : emblem(m, 72), h('div', { cls: 'grow' }, h('h3', {}, m.name), h('p', {}, Y(s.year) + (r ? `, ${rtitle(m)} ${r.name}` : '')))), h('div', { cls: 'rows' }, l.map(([i, a, b]) => h('div', {}, icon(i, 24), h('span', {}, h('small', {}, a), b)))), h('button', { cls: 'btn green fill go', id: 'goon', on: () => { closeModal(); pump(); } }, '이어서 하기')); return true;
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
        h('div', { cls: 'row' }, r && face(r, 96), h('div', { cls: 'grow' }, h('h3', {}, n.name), h('p', {}, r ? `${r.name}, ${aj(r)}` : ''), r && h('p', {}, h('span', { cls: 'tag' }, icon(TRAITS[r.trait] || 'star'), r.trait)))),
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
  function begin(id) { ISLE.World.setPlayer(id); if (S().flags) S().flags.uiId = Date.now().toString(36); play(false); save(); if (drop) { SV()?.remove(drop).catch(() => { }); drop = null; } }

  /* ───────── 놀이 화면: 한 번만 만들고 계속 다시 씀 ───────── */
  const WD = (f, ...a) => { try { return ISLE.World?.[f]?.(...a); } catch (e) { console.error('나라 ' + f, e); } }, PP = (f, ...a) => { try { return ISLE.People?.[f]?.(...a); } catch (e) { console.error('사람 ' + f, e); } }, MV = (f, ...a) => { try { return ISLE.MapView?.[f]?.(...a); } catch (e) { console.error('지도 ' + f, e); } };
  const money = v => v < -.5 ? '빚 ' + num(-v) : num(v), put = (e, t) => { t = String(t); if (e.textContent !== t) e.textContent = t; };
  const fill = (box, kids) => { const old = [...box.childNodes]; box.replaceChildren(); old.forEach(x => x.nodeType === 1 && wipe(x)); add(box, [kids]); };
  const FOUR = [['army', 'army', '군사'], ['culture', 'culture', '내정'], ['gift', 'gift', '사절'], ['ally', 'ally', '외교']]; // 광수가 고른 이름 1번. 시험은 글자 말고 data-k 로 누를 것
  function build() {
    E.kv = {}; const kv = (i, t) => h('button', { cls: 'kv', 'data-w': KW[i], 'aria-label': t + ' 까닭 보기', 'aria-pressed': 'false', on: () => me() ? choose(KW[i]) : choose('ally', top().id) }, icon(i, 24), E.kv[i] = h('b', { cls: 'num' }));
    E.date = h('div', { id: 'date' }, h('b', { cls: 'num' })); E.pause = h('button', { cls: 'k', id: 'pause', 'aria-label': '멈춤', on: () => setSpeed(speed ? 0 : last1) }, icon('pause', 32)); E.fast = h('button', { cls: 'k', id: 'fast', on: () => setSpeed(!speed ? last1 : speed === 1 ? 2 : speed === 2 ? 4 : 1) });
    E.top = h('div', { id: 'top' }, E.date, E.pause, E.fast, h('button', { cls: 'k', id: 'more', 'aria-label': '메뉴', on: () => { if (nav[0]?.view === vMore) return closeSheet(); closeSheet(); open(vMore); } }, h('span', { cls: 'bars' }, h('i'), h('i'), h('i'))));
    E.kf = h('button', { id: 'kf', on: () => { const m = me(); m ? open(vPeople) : choose('ally', top().id); } }); E.king = h('div', { id: 'king' }, E.kf, kv('food', '식량'), kv('gold', '돈'), kv('army', '군사'), kv('happy', '행복'));
    E.dock = h('div', { id: 'dock', hidden: true }); E.four = h('nav', { id: 'four' }, FOUR.map(([k, i, t]) => h('button', { cls: 'k', 'data-k': k, 'aria-pressed': 'false', on: () => choose(k) }, icon(i, 48), h('b', {}, t))));
    E.home = h('button', { cls: 'k mapb', id: 'homeb', 'aria-label': '섬 전체와 우리 수도를 오가기', on: () => riseN ? nationWay() : hop() }); E.shut = h('button', { cls: 'k mapb', id: 'dshut', 'aria-label': '닫기', hidden: true, on: () => closeDock() }, icon('close', 32)); E.sail = h('button', { cls: 'k mapb', id: 'sail', 'aria-label': '바다 건너', hidden: true, on: () => open(vOut) }, icon('ship', 32));
    E.low = h('div', { id: 'low' }, E.home, E.shut, E.king, E.dock, E.four); { let y0 = null; E.dock.addEventListener('touchstart', e => { const d = E.dock; y0 = e.touches.length === 1 && d.scrollTop + d.clientHeight >= d.scrollHeight - 3 ? e.touches[0].clientY : null; }, { passive: true }); E.dock.addEventListener('touchend', e => { if (y0 == null) return; const dy = e.changedTouches[0].clientY - y0; y0 = null; if (dy > -50 || !dk) return; if (dk.k === 'town' && ISLE.PathsUI?.tree) sub('tree', dk.id); else if (dk.k === 'tree' && ISLE.Story) sub('story', dk.id, dk.from); }, { passive: true }); }
    E.ring = h('div', { id: 'ring', hidden: true }); E.hand = h('div', { id: 'hand', hidden: true }, h('b'), show(handArt(), 42));
    E.hud = h('div', { id: 'hud' }, E.ring, E.top, E.sail, E.low, E.hand);
  }
  function handArt() { // 짚어 주는 손가락
    const M = ['....kk......', '...kwwk.....', '...kwwk.....', '...kwwk.....', '...kwwkkk...', '...kwwkwwkk.', 'kk.kwwkwwkwk', 'kwkkwwwwwwwk', 'kwwkwwwwwwwk', '.kwwwwwwwwwk', '..kwwwwwwwwk', '..kwwwwwwwk.', '...kwwwwwwk.', '...kkkkkkkk.'], c = blank(12, 14), x = c.getContext('2d', { willReadFrequently: true }); M.forEach((l, j) => [...l].forEach((v, i) => { if (v === '.') return; x.fillStyle = v === 'k' ? '#23140b' : i > 7 || j > 11 ? '#f0d9b8' : '#fff6e2'; x.fillRect(i, j, 1, 1); })); return c;
  }
  function play(isLoad) {
    closeAll(); closeScreen(); mode = 'game'; lookAfter = false; acc = 0; seenLog = null; recapDue = false; store2('isle_playing', '1'); ISLE.MapView?.setState?.(S());
    if (!E.hud) build(); E.kf.key = E.home.key = null; E.top.yr = null; uiEl.prepend(E.hud); setSpeed(isLoad ? 0 : speed || 1); if (isLoad) toast('멈춰 두었어요. 위의 세모를 누르면 흘러가요.'); hud(); place();
    const m = me(), c = S().cities.find(c => m ? c.nation === m.id && c.capital : c.capital && !c.ruined); MV('select', m ? m.id : -1); MV('setMode', 'none', {}); if (c) { ISLE.MapView?.setLevel ? MV('setLevel', m && m.camp ? 'town' : 'isle', c.id) : MV('center', c.x, c.y); } if (!(isLoad && pastDue && pastCard())) pump();
  }
  function setSpeed(v) { speed = v; if (v) last1 = v; if (!E.fast) return; E.pause.setAttribute('aria-pressed', String(!v)); E.fast.setAttribute('aria-pressed', String(!!v)); E.fast.setAttribute('aria-label', `빠르기 ${last1}배`); if (E.fast.v !== last1) { E.fast.v = last1; fill(E.fast, [icon({ 1: 'play', 2: 'fast1', 4: 'fast2' }[last1] || 'play', 32), h('small', { cls: 'num' }, last1 + '배')]); } }
  UI.setSpeed = setSpeed;
  let wake = null, wakeAsk = false, touchAt = performance.now(); // 시간이 흐르는 동안만 화면을 켜 둠. 5분 손을 안 대면 멈추고 놓음
  function wakeTick(t) {
    const want = mode === 'game' && speed > 0 && !document.hidden; if (want && t - touchAt > 3e5) { touchAt = t; setSpeed(0); save(); toast('5분 동안 손을 안 대서 멈춰 두었어요.'); return; }
    if (want && !wake && !wakeAsk && navigator.wakeLock) { wakeAsk = true; navigator.wakeLock.request('screen').then(w => { wake = w; w.addEventListener?.('release', () => { if (wake === w) wake = null; }); wakeAsk = false; }, () => { setTimeout(() => { wakeAsk = false; }, 3e4); }); } else if (!want && wake) { const w = wake; wake = null; w.release?.().catch?.(() => { }); }
  }
  for (const k of ['pointerdown', 'keydown']) addEventListener(k, () => { touchAt = performance.now(); }, true);
  function hop() { // 섬 전체 ↔ 우리 수도
    const m = me() || top(), c = m && S().cities.find(c => c.nation === m.id && c.capital); if (!ISLE.MapView?.setLevel) return c && MV('focus', c.x, c.y); MV('level') === 'town' ? MV('setLevel', 'isle') : MV('setLevel', 'town', c ? c.id : undefined);
  }
  function age7(era) { const a = String([0, 0, 1, 2, 2, 3, 3][era] || 0); if (document.documentElement.dataset.age !== a) document.documentElement.dataset.age = a; }
  function hud() { // 바뀐 것만 고쳐 씀
    if (!E.hud || mode !== 'game') return; const s = S(), m = me(), n = m || top(), gap = s.clock?.mode === 'gap'; if (!n) return; const r = per(n.ruler); age7(n.era); put(E.date.firstChild, Y(gap && gapEl?.sy != null ? gapEl.sy : s.year));
    put(E.kv.food, num(n.food)); put(E.kv.gold, money(n.gold)); E.kv.gold.parentNode.classList.toggle('neg', n.gold < -.5); put(E.kv.army, num(n.army)); put(E.kv.happy, Math.round(n.happy)); ISLE.CultureUI?.mark(E.four); ISLE.ScoutUI?.deltas(E.king);
    const k = r ? [r.id, n.era, n.gov, Math.floor((s.year - r.born) / 8)].join() : 'n' + n.id; if (E.kf.key !== k) { E.kf.key = k; fill(E.kf, r ? cutFace(r, 38) : emblem(n, 32)); E.kf.setAttribute('aria-label', m ? `${n.name}의 ${rtitle(n)}과 사람들` : `으뜸 나라 ${n.name}`); } const hk = n.id + ':' + n.color + s.seed; if (E.home.key !== hk) { E.home.key = hk; fill(E.home, emblem(n, 48)); mark1(E.home, riseN); } E.hud.classList.toggle('watch', !m); look();
    if (E.top.yr !== Math.floor(s.year)) { E.top.yr = Math.floor(s.year); let q = null; if (m && !gap && !m.camp) try { q = ISLE.Outside.can(s, null, 1); } catch (e) { } E.can = !!(q && q.ok); } E.sail.hidden = !E.can || !!dk || inGap(); E.home.hidden = !!dk || inGap();
  }
  /* ───────── 조짐(숫자 옆 !, 지도 찡그린 얼굴·칼)과 예고 띠 ───────── */
  let warns = [], lookK = '';
  function look(force) { // 한 해에 한 번만 물어봄
    const s = S(), m = me(), gap = s.clock?.mode === 'gap', k = [s.seed, s.player, Math.floor(s.year), gap, !!m?.camp, dk?.k, dk?.id].join(); if (!force && k === lookK) return; lookK = k;
    warns = m && !gap && !s.over ? WD('warnings') || [] : []; const at = new Set(warns.map(w => w.at)); [...E.king.querySelectorAll('.kv')].forEach(b => { const on = at.has(b.dataset.w), q = b.querySelector('.bang'); if (on && !q) b.append(h('i', { cls: 'bang', 'aria-label': '살펴보세요' }, '!')); else if (!on && q) q.remove(); });
    E.king.classList.remove('tight'); if (E.king.querySelector('.bang') && [...E.king.querySelectorAll('.kv')].some(b => b.scrollWidth > b.clientWidth + 1)) E.king.classList.add('tight');
    const towns = m && !gap ? (WD('sadTowns') || []).filter(i => !(dk?.k === 'town' && dk.id === i)) : []; riseN = m && !gap ? WD('eraCount')?.full || 0 : 0; mark1(E.home, riseN); MV('setWarn', { towns, nations: warns.filter(w => w.at === 'nation' && w.lv > 1).map(w => w.id) });
  }
  let riseN = 0; const mark1 = (b, n) => { let e = b.querySelector('.rmk'); if (!n) return void e?.remove(); if (!e) b.append(e = h('i', { cls: 'bang rmk' }, '!')); e.setAttribute('aria-label', `오를 마을 ${n}곳`); };
  const sadPic = s => bg('sadface', () => MV('face', 'no') || blank(16, 16), 16, s, 'ic'), leakPic = s => bg('leak', () => { const c = blank(32, 32), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; x.drawImage(art('icon', ['gold', 16], 16, 16), 0, 0, 16, 16, 0, 0, 32, 32); x.drawImage(art('icon', ['down', 16], 16, 16), 0, 0, 16, 16, 16, 16, 16, 16); return c; }, 32, s, 'ic lk' + s);
  const WT = { war: w => '사절을 보내거나 군사를 늘려요', town: () => '달래면 남아요', split: () => '백성을 즐겁게 해 주세요' }; // 예고 둘째 줄(글이 한 줄뿐일 때)
  let warnQ = [], wb = null; // wb = 떠 있는 예고 띠 {el, w, t}
  const wbOff = () => { if (wb) wipe(wb.el); wb = null; document.body.classList.remove('wb'); };
  ISLE.on('warn', w => { if (!inTick || mode !== 'game' || !me() || !w) return; if (w.stop) setSpeed(0); warnQ.push(w); const o = ['war', 'split', 'town', 'food', 'gold', 'rise']; warnQ.sort((a, b) => o.indexOf(a.k) - o.indexOf(b.k)); look(true); });
  ISLE.on('warn-off', w => { if (!w) return; warnQ = warnQ.filter(x => !(x.k === w.k && x.id === w.id)); if (wb && wb.w.k === w.k && wb.w.id === w.id) wbOff(); if (inTick && mode === 'game' && w.t && S().clock?.mode !== 'gap') toast(w.t); lookK = ''; });
  ISLE.on('scout', e => { if (mode !== 'game' || !e || S().clock?.mode === 'gap') return; toast(e.t); Sound.play(e.ok ? 'good' : 'bad'); if (dk?.k === 'ally' && dk.id === e.id) setTimeout(() => dk?.k === 'ally' && drawDock(), 0); });
  const cityOf = c => c && typeof c === 'object' ? c : S().cities.find(x => x.id === c);
  ISLE.on('town-full', e => { const c = cityOf(e?.city), s = S(), m = me(); if (!c || !m || c.nation !== m.id) return; lookK = ''; if (!e.tell || mode !== 'game' || s.clock?.mode === 'gap') return; const f = s.flags.uiRise?.e === m.era ? s.flags.uiRise : s.flags.uiRise = { e: m.era, n: 0 }; if (f.n++ >= 5) return; warnQ.push({ k: 'rise', at: 'rise', id: c.id, t: `${J(c.name, '이', '가')} 새 시대로 올라요. 어떤 마을로 키울까요?` }); }); // 한 시대에 많아야 다섯 번
  ISLE.on('town-era', e => { const c = cityOf(e?.city), m = me(); lookK = ''; if (!c || !m || c.nation !== m.id || !e.auto || mode !== 'game' || S().clock?.mode === 'gap' || !(c.capital || c.pick)) return; toast(`${J(c.name, '이', '가')} ${ISLE.ERAS[e.era ?? c.era]} 마을이 됐어요. ${riseW(c)}`.trim()); });
  const riseW = c => c && ISLE.VillageWords?.get(c.era, c.path)?.rise[c.id % 2] || ''; // 오른 날 말(village_words.js)
  function goWarn(w) { wbOff(); if (w.at === 'rise') return riseAt(w.id); if (w.at === 'nation') return choose('ally', w.id); if (w.at === 'town') return town(w.id); closeDock(true); choose(KW[w.at] || w.at); }
  function warnTick(dt) { // 한 번에 하나, 8초. 카드·판·싸움 띠가 있으면 그 뒤에 기다림
    if (wb) { const H = held() || !!sk || !!E.screen; if (wb.hid !== H) { wb.hid = H; wb.el.style.visibility = H ? 'hidden' : ''; } if (!H && (speed || !wb.w.stop) && (wb.t -= dt) <= 0) wbOff(); return; }
    if (!warnQ.length || held() || sk || E.screen || inGap()) return; let w = warnQ.shift(); if (w.k === 'gold' || w.k === 'food') { const now = (WD('warnings') || []).find(x => x.k === w.k); if (!now) return; w = Object.assign({}, w, { t: now.t }); } /* 기다리는 사이 나아졌으면 안 띄움 */ const i = String(w.t || '').indexOf('. '), a = i > 0 ? w.t.slice(0, i) : w.t, r0 = i > 0 ? w.t.slice(i + 2) : '', b = w.k === 'rise' || /\d/.test(r0) ? r0 : ISLE.NoticeLines?.of(w)?.act || r0 || WT[w.k]?.(w); wipe(E.ban);
    const el = h('div', { id: 'ban', cls: 'px warn', role: 'status' }, w.k === 'gold' ? leakPic(32) : w.k === 'town' ? sadPic(32) : icon({ war: 'war', split: 'betray', food: 'famine', rise: 'star' }[w.k] || 'star', 32), h('span', { cls: 'grow' }, h('b', {}, a), b ? h('small', {}, b) : null), h('button', { cls: 'btn green', id: 'wsee', on: () => goWarn(w) }, '보기')); el.style.top = E.top.offsetHeight + 12 + 'px'; E.hud.append(el); document.body.classList.add('wb'); wb = { el, w, t: 8 }; Sound.play(w.k === 'war' ? 'war' : 'bell');
  }
  function logs(min, f) { const l = S().log || []; return l.filter(e => (e.big || 0) >= min && (!f || f(e))); }
  const LI = { war: 'war', peace: 'peace', ally: 'ally', betray: 'betray', vassal: 'vassal', plague: 'plague', famine: 'famine', fire: 'fire', flood: 'flood', quake: 'quake', volcano: 'volcano', battle: 'melee', city: 'flag', tech: 'know', era: 'star', die: 'skull', death: 'skull', born: 'heart', marry: 'heart', wedding: 'heart', ruler: 'crown', crown: 'crown', rumor: 'rumor', ship: 'ship', outside: 'ship', trade: 'trade', festival: 'festival', rebel: 'fire', event: 'star', build: 'factory', spy: 'spy', grudge: 'grudge', promise: 'promise', gift: 'gift' };
  Object.assign(LI, { 시작: 'fire', decide: 'crown', echo: 'wait', duel: 'melee', 물난리: 'flood', 지진: 'quake', dispute: 'rumor', 역병: 'plague', 발명: 'know', 불: 'fire', 날씨: 'food', 도시: 'flag', 도읍: 'crown', 분열: 'betray', defect: 'flag', 길: 'trade', exile: 'flee', 나랏빚: 'gold', 파산: 'gold', 반란: 'fire', 정치: 'crown', 건물: 'factory', omen: 'rumor', march: 'army', captive: 'ring', 멸망: 'skull', fall: 'skull', break: 'betray', ledger: 'grudge', foe: 'grudge', free: 'flag', sea: 'ship', exec: 'skull', 시대: 'star', 부활: 'flag', revive: 'flag', 흉년: 'famine', 패권: 'crown', 황금기: 'festival', house: 'heart', sanction: 'trade', clash: 'melee', 매연: 'smog', 화산: 'volcano', 운석: 'meteor', will: 'crown', 통일: 'crown' });
  const licon = e => icon(e.origin ? 'wait' : LI[e.k] || (e.big > 1 ? 'star' : 'flag'));
  /* 띠 싸움: 게임을 멈추지 않고 지도 위에 8초. 카드·창이 떠 있거나 멈춤일 때는 시간을 세지 않음 */
  let sk = null;
  const skOff = () => { if (!sk) return; wipe(sk.el); sk = null; document.body.classList.remove('sk'); };
  function skirmTick(dt) {
    const s = S(), z = s.player >= 0 && s.clock?.mode !== 'gap' && !s.over ? (s.skirm || [])[0] : null; if (!z || sk && sk.id !== z.id) skOff(); if (!z) return; if (!sk) skShow(z); const H = held(); if (sk.hid !== H) { sk.hid = H; sk.el.style.visibility = H ? 'hidden' : ''; } if (H || !speed) return;
    sk.t -= dt; sk.bar.style.transform = `scaleX(${Math.max(0, sk.t / 8)})`; if (sk.t <= 0) skLeave(z.id);
  }
  function skShow(z) {
    const q = z.req, mine = q.att === S().player; let ch = .5; try { ch = ISLE.People.preview(q).chance; } catch (e) { } if (!Number.isFinite(ch)) ch = .5; if (ch > 1) ch /= 100; const v = Math.round((mine ? ch : 1 - ch) * 100), foe = foeOf(q, mine ? 'def' : 'att'), bar = h('i'); wipe(E.ban);
    const el = h('div', { id: 'skirm', cls: 'px', role: 'status' }, h('div', { cls: 'row' }, icon('war', 32), h('div', { cls: 'grow' }, h('b', {}, q.title || '작은 싸움'), h('p', {}, typeof q.reason === 'string' && q.reason ? q.reason : `${foe?.name || '낯선 무리'}과의 싸움이에요.`)), h('div', { cls: 'pw', 'aria-label': `우리가 이길 힘 ${v}` }, h('b', { cls: 'num' }, v + '%'), h('small', {}, '이길 확률'))),
      h('div', { cls: 'cmds' }, h('button', { cls: 'btn pale', id: 'skleave', on: () => skLeave(z.id) }, h('span', {}, '장수에게 맡긴다', h('small', {}, TL('skleave')))), h('button', { cls: 'btn red', id: 'sktake', on: () => skTake(z.id) }, icon('melee'), h('span', {}, '직접 나선다', h('small', {}, TL('sktake'))))), h('div', { cls: 'left' }, bar));
    el.style.top = E.top.offsetHeight + 10 + 'px'; E.hud.append(el); document.body.classList.add('sk'); sk = { id: z.id, t: 8, el, bar }; Sound.play('card');
  }
  // 맡긴 싸움 앞뒤로 정말 바뀐 것만: 군대·돈·행복·그 나라 마음·땅
  function fightSnap(q) { const m = me(); if (!m || !q) return null; const f = nat(q.att === m.id ? q.def : q.att), o = f && f.id >= 0 && f !== m ? f : null; return { army: m.army || 0, gold: m.gold || 0, happy: m.happy || 0, land: S().cities.filter(c => c.nation === m.id && !c.ruined).length, like: o ? rel(m.id, o.id).like : 0, o }; }
  function fightDiff(a, b) { if (!a || !b) return []; return [['army', '군사', 1], ['land', '땅', 1], ['gold', '돈', 1], ['happy', '행복', 1], ['like', a.o ? a.o.name : '', 1]].map(([k, t, n]) => [k === 'like' && a.o ? emblem(a.o, 24) : icon(k === 'land' ? 'flag' : k), t, Math.abs(b[k] - a[k]) >= n ? b[k] - a[k] : 0]).filter(x => x[2]).slice(0, 4); }
  function skLeave(id) { const q0 = (S().skirm || []).find(z => z.id === id)?.req, lw = q0 ? PP('battleWhy', q0) : '', b0 = fightSnap(q0); skOff(); let x; try { x = ISLE.People.leaveSkirm(id); } catch (e) { console.error('맡긴 싸움', e); S().skirm = (S().skirm || []).filter(z => z.id !== id); } if (x?.ok) { Sound.play(x.win ? 'good' : 'bad'); const ch = fightDiff(b0, fightSnap(q0)); toast(h('span', {}, x.msg + (!x.win && lw ? ` 까닭: ${lw}.` : ''), ch.length ? h('span', { cls: 'chg' }, ch.map(([i, t, d]) => h('span', { 'aria-label': `${t} ${d > 0 ? '늘었어요' : '줄었어요'}` }, i, t, icon(d > 0 ? 'up' : 'down')))) : null)); } hud(); save(); }
  function skTake(id) { skOff(); let x; try { x = ISLE.People.takeSkirm(id); } catch (e) { console.error('나선 싸움', e); } if (!x?.ok) return toast(x?.msg || '이미 끝난 싸움이에요.'); closePanels(); const q = S().battles.find(z => z === x.req || z.id === x.req?.id); q ? fight(q, S().player === q.att ? 'att' : 'def', false) : pump(); }
  ISLE.on('ruler-end', d => { const s = S(); for (const i of [d.old, d.heir]) { const p = per(i), n = p && nat(p.nation); if (p && n) try { ISLE.ART?.faceSlot?.(p, n.era, s.year - p.born, s); } catch (e) { } } }); // 왕 얼굴은 바뀔 때마다 적어 둠
  ISLE.on('echo', d => { // 고른 일이 돌아옴: 지도 위 작은 알림
    if (!inTick || mode !== 'game' || sk || wb || warnQ.length || S().clock?.mode === 'gap') return; const o = d.origin; wipe(E.ban); E.ban = h('div', { id: 'ban', cls: 'px echo', role: 'status' }, icon(d.small ? 'heart' : 'wait', 32), h('span', {}, h('small', {}, d.small ? d.head || '섬 어딘가에서' : o ? `${oldPick(o)}, ‘${o.pick}’` : '옛일이 돌아왔어요'), d.t, chs(d.ch))); E.ban.style.top = E.top.offsetHeight + 12 + 'px'; E.hud.append(E.ban); const x = E.ban; setTimeout(() => wipe(x), 6500); Sound.play('page');
  });
  function banner() { // 새로 생긴 큰일을 지도 위에 잠깐
    const l = S().log || [], t = l[l.length - 1]; if (seenLog === null) { seenLog = t; return; } if (t === seenLog) return; const i = l.lastIndexOf(seenLog), fresh = i < 0 ? l.slice(-6) : l.slice(i + 1); seenLog = t; if (S().clock?.mode === 'gap') return;
    const m = me(), b = fresh.filter(e => e.big > 1 && (!m || !e.n?.length || e.n.includes(m.id))).pop(); if (!b) return;
    if (sk || wb || warnQ.length) return; wipe(E.ban); E.ban = h('div', { id: 'ban', cls: 'px', role: 'status' }, licon(b), h('span', {}, b.t)); E.ban.style.top = E.top.offsetHeight + 12 + 'px'; E.hud.append(E.ban); const x = E.ban; setTimeout(() => wipe(x), 5000);
    Sound.play(b.k === 'war' || b.k === 'betray' ? 'war' : b.k === 'era' || b.k === '시대' ? 'era' : 'bell');
  }
  function tap(o) {
    if (mode !== 'game' || E.modal || E.sheet || E.screen || E.era || E.book || !o) return; E.toasts.replaceChildren(); wipe(E.chip); const s = S(), m = me(); if (s.clock?.mode === 'gap') return;
    const obj = (v, l) => v && typeof v === 'object' ? v : v != null && v !== -1 && v !== false ? l.find(x => x.id === v) : null, city = obj(o.city, s.cities), n = obj(o.nation, s.nations);
    if (dk && dk.k !== 'town') { // 켜진 것을 누름. 빈 곳이면 처음으로
      const k = dk.k; Sound.play('tap'); if (k === 'nation' && city) return town(city.id); if (k === 'gift' && n && n !== m) return giftTap(n.id); if (k === 'ally' && n && n !== m) return choose('ally', n.id); if (k === 'attack' && n && n !== m) return aimAt(n.id); if (k === 'aim' && city) return strike(city.id); if (k === 'culture' && dk.pick && city) return raise(city.id); if (k === 'found') return foundAt(o.spot); if (k === 'path' && city) return pathTo(city.id); if (KP.includes(k) && o.face && city) return town(city.id); if (k === 'army' && m && n && n !== m) return choose('ally', n.id); return closeDock();
    }
    const st = o.sight && (typeof o.sight === 'object' ? o.sight : (s.sights || []).find(z => z.id === o.sight));
    if (st && !dk) { let q; try { q = ISLE.Events.tapSight(st.id); } catch (e) { console.error('작은 일', e); } if (q && q.t) { Sound.play(q.gift ? 'coin' : 'lift'); const g = q.gift && String(q.gift), b = h('div', { cls: 'bub px', role: 'status' }, h('p', {}, q.t), g ? h('span', { cls: 'gain' }, icon(HI[g] || 'gift'), g, icon('up')) : null); E.hud.append(b); const W = mapEl.getBoundingClientRect(), bw = b.offsetWidth, x = Math.max(10, Math.min(W.width - bw - 10, lastP.x - bw / 2)); let y = lastP.y - b.offsetHeight - 26; const below = y < W.top + 8; if (below) y = lastP.y + 30; b.classList.toggle('below', below); b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.setProperty('--ax', Math.max(14, Math.min(bw - 26, lastP.x - x - 6)) + 'px'); setTimeout(() => wipe(b), 4200); hud(); } return; }
    const army = obj(o.army, s.armies || []), mark = obj(o.mark, s.marks || []); if (army && !dk) { Sound.play('tap'); return m && army.nation === m.id ? choose('army') : choose('ally', army.nation); } if (mark && !city && !dk) return sign(mark);
    if (city && !city.ruined && m && city.nation === m.id) { Sound.play('tap'); return town(city.id); }
    if (n && n !== m && n.alive) { Sound.play('tap'); return choose('ally', n.id); }
    if (o.face && city) return town(city.id); if (o.shield && m && !dk) { Sound.play('tap'); return nationWay(); } if (n && n === m && (o.level || MV('level')) === 'isle') { const l = s.cities.filter(c => c.nation === m.id && !c.ruined).sort((a, b) => Math.hypot(a.x - o.x, a.y - o.y) - Math.hypot(b.x - o.x, b.y - o.y)); if (l[0]) { Sound.play('tap'); return town(l[0].id); } } // 멀리서 우리 땅을 누르면 가장 가까운 마을로
    if (dk) closeDock();
  }

  function sign(k, L, at) { // 나무 팻말: 언제, 무슨 일, 누가, 몇 년 전
    const s = S(), ago = Math.max(0, Math.round(s.year - k.y0)), K = { battle: ['melee', '싸움터'], ruin: ['skull', '빈 터'], tomb: ['tomb', '무덤'], monument: ['star', '기림돌'], wreck: ['ship', '부서진 배'], burnt: ['fire', '불탄 자리'] }[k.kind] || (/^statue/.test(k.kind) ? ['star', '동상'] : ['flag', '흔적']); let hd = K[1], tx = String(k.t || '').replace(/^(기원전 )?\d+년(에|의|,)? ?/, ''), m = /^(.+?) 싸움터\. ?(.*)$/.exec(tx);
    if (k.kind === 'battle' && m) { hd = m[1] + ' 싸움'; tx = m[2]; const f = (s.flags?.uiFell || []).filter(q => q.c === m[1] && Math.abs(q.y - k.y0) <= 1).pop(); tx = (tx ? tx.replace(/\.?$/, '. ') : '') + (f ? `${J(f.t, '이', '가')} 쓰러진 자리.` : ''); }
    E.chip = h('div', { id: 'chip', cls: 'sign' }, icon(K[0], 32), h('div', { cls: 'grow' }, h('b', {}, `${Y(k.y0)}, ${hd}`), h('p', {}, tx), h('p', { cls: 'ago' }, ago ? `${ago.toLocaleString('ko')}년 전` : '바로 올해')), L && L.length > 1 ? h('button', { cls: 'btn pale', id: 'older', on: () => { const j = (at + 1) % L.length; wipe(E.chip); sign(L[j], L, j); } }, `${at + 1}/${L.length}`, icon('play')) : null); E.hud.append(E.chip); E.chip.style.bottom = (E.low.offsetHeight + 12) + 'px'; const c = E.chip; Sound.play('page'); setTimeout(() => wipe(c), 7000);
  }

  /* ───────── 아래에서 올라오는 창(하나를 계속 다시 씀) ───────── */
  function open(view, arg) {
    nav.push({ view, arg, y: 0 }); wipe(E.chip); if (view === vMore || view === vPeople) closeDock(true);
    if (!E.SH) {
      E.SD = h('div', { id: 'shade', on: () => closeSheet() }); E.sh = h('div', { cls: 'head' }); E.sb = h('div', { cls: 'body' }); E.SH = h('section', { id: 'sheet', cls: 'px', role: 'dialog' }, E.sh, E.sb); const B = E.sb, X = E.SH; B.addEventListener('scroll', () => more(B, X), { passive: true });
      let y0 = 0, dy = 0, on = false; E.sh.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; on = true; y0 = e.clientY; dy = 0; E.sh.setPointerCapture(e.pointerId); });
      E.sh.addEventListener('pointermove', e => { if (on) { dy = Math.max(0, e.clientY - y0); X.style.transform = `translateY(${dy}px)`; } }); const up = () => { if (!on) return; on = false; X.style.transform = ''; if (dy > 90) closeSheet(); }; E.sh.addEventListener('pointerup', up); E.sh.addEventListener('pointercancel', up);
    }
    if (!E.sheet) { E.sheet = E.SH; E.SH.classList.toggle('over', !!E.modal); E.SD.classList.toggle('over', !!E.modal); uiEl.append(E.SD, E.SH); } else if (nav.length > 1) nav[nav.length - 2].y = E.sb.scrollTop;
    drawSheet(0);
  }
  const more = (b, box) => box.classList.toggle('more', b.scrollHeight - b.clientHeight - b.scrollTop > 14); // 아래에 더 있음 표시
  function drawSheet(y) {
    const v = nav[nav.length - 1]; if (!v || !E.sheet) return; const r = v.view(v.arg); if (!r) return back();
    E.sheet.setAttribute('aria-label', r.t); fill(E.sh, [nav.length > 1 ? h('button', { cls: 'btn pale', on: back }, '뒤로') : null, r.i, h('h2', { cls: 'grow' }, r.t), h('button', { cls: 'btn pale', id: 'shut', 'aria-label': '닫기', on: () => closeSheet() }, icon('close'))]);
    fill(E.sb, r.b); E.sb.scrollTop = y; more(E.sb, E.sheet); const c = E.sb.querySelector('.tree'); if (c && !v.cen) { v.cen = 1; c.scrollLeft = (c.scrollWidth - c.clientWidth) / 2; }
  }
  const redraw = () => { if (E.sheet) { const t = E.sb.querySelector('.tree')?.scrollLeft; drawSheet(E.sb.scrollTop); if (t && E.sb.querySelector('.tree')) E.sb.querySelector('.tree').scrollLeft = t; } };
  function back() { nav.pop(); if (!nav.length) return closeSheet(); drawSheet(nav[nav.length - 1].y); }
  function closeSheet() { nav = []; if (!E.sheet) return; E.sheet = null; fill(E.sh); fill(E.sb); E.SH.style.transform = ''; E.SH.remove(); E.SD.remove(); }
  function closePanels() { closeSheet(); closeDock(true); }
  function closeAll() { ISLE.Under?.wipe(); ISLE.CultureUI?.close(); ISLE.SortieUI?.close(); ISLE.LateUI?.close(); ISLE.CampaignUI?.close(); closePanels(); closeModal(); if (E.era) { wipe(E.era); E.era = null; } eraQ = null; wipe(E.book), E.book = null; wipe(E.chip); skOff(); wbOff(); warnQ = []; lookK = ''; gapOff(); if (E.hand) E.hand.hidden = true; }
  const link = (img, t, sub, f, end) => h('button', { cls: 'item', on: f }, img, h('span', { cls: 'grow' }, h('b', {}, t), sub ? h('p', {}, sub) : null), end);

  /* ───────── 네 단추: 아래 판은 하나, 속만 바뀜 ───────── */
  let dk = null, dkT = 0; // dk = {k:무엇, id, pick, on:Set, lead}
  let lead = null;        // 이번 대장
  const others = () => S().nations.filter(n => n.alive && n.id !== S().player), can = (k, id) => PP('canOrder', S(), k, id) || { ok: false, why: '지금은 할 수 없어요.' };
  const moodOf = n => { const m = me(); if (!m) return 'maybe'; if (n.vassalOf === m.id) return 'vassal'; const st = rel(m.id, n.id).state; return st === 'war' || st === 'ally' ? st : PP('eyeing', n.id) ? 'eye' : st !== 'peace' ? st : (z => { const L = +rel(m.id, n.id).like || 0; return z === 'yes' && L < 10 || z === 'no' && L > -10 ? 'maybe' : z; })(PP('canAlly', n.id)?.mood || 'maybe'); };
  const moods = () => { const o = {}; others().forEach(n => { o[n.id] = moodOf(n); }); return o; };
  function choose(k, id) { // 큰 단추를 누름(같은 것을 또 누르면 닫힘)
    const m = me(), s = S(); if (mode !== 'game' || s.clock?.mode === 'gap') return toast('세월이 흐르는 중이에요.'); if (!m && k !== 'ally') return toast('지금은 구경 중이에요.'); if (dk && id == null && root(dk.k) === k) return closeDock();
    closeSheet(); wipe(E.chip); if (k === 'army') ISLE.UnitsUI?.reset?.(); const L = others(), d = { k, id, on: new Set() };
    if (k === 'ally' && id == null) { if (!L.length) return toast('아직 만난 이웃이 없어요.'); const near = PP('giftable')?.near || [], war = m && L.find(n => rel(m.id, n.id).state === 'war'); d.id = (war || L.find(n => near.includes(n.id)) || L[0]).id; }
    if (k === 'gift') { const g = PP('giftable') || {}; d.all = g.ids || []; d.on = new Set(g.near?.length ? g.near : d.all); }
    if (ISLE.MapView?.setLevel && MV('level') !== 'isle') MV('setLevel', 'isle'); set(d);
  }
  const TOWNY = new Set(['town', 'tree', 'story', 'rise', 'mine']);
  const root = k => ({ horse: 'army', guard: 'army', attack: 'army', aim: 'army', town: '', found: '', tree: '', story: '', rise: '' }[k] ?? k);
  function set(d) { clearTimeout(dkT); dk = d; drawDock(true); }
  function closeDock(quiet) { clearTimeout(dkT); if (!dk) return; dk = null; fill(E.dock); fill(E.ring); E.dock.hidden = E.ring.hidden = E.shut.hidden = true; document.body.classList.remove('town'); [...E.four.children, ...E.king.querySelectorAll('.kv')].forEach(b => b.setAttribute('aria-pressed', 'false')); MV('setMode', 'none', {}); MV('select', me() ? me().id : -1); hud(); place(); if (!quiet) pump(); }
  function drawDock(first) {
    if (!dk || !E.hud) return; const x = E.dock.querySelector('.hs')?.scrollLeft || 0, key = dk.k; const r = DK[key](); if (!r || !dk) return closeDock(); E.dock.className = 'd-' + key; fill(E.dock, r.b); if (key === 'ally' || key === 'attack') { const q = ISLE.LateUI?.row(), t = key === 'ally' && ISLE.QuestUI?.tableRow(); if (q) E.dock.prepend(q); if (t) E.dock.prepend(t); } if (key === 'nation') { const q = ISLE.QuestUI?.row(); if (q) E.dock.prepend(q); } E.dock.hidden = false; E.shut.hidden = false; if (!first) { const q = E.dock.querySelector('.hs'); if (q) q.scrollLeft = x; }
    document.body.classList.toggle('town', TOWNY.has(key)); [...E.four.children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === root(key)))); [...E.king.querySelectorAll('.kv')].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.w === (key === 'path' ? dk.from : key)))); if (key === 'gold') store('isle_hand_gold', 1); if (key !== 'town') { fill(E.ring); E.ring.hidden = true; } hud(); place(); MV('setMode', r.m || 'none', r.d || {});
  }
  const say = (r, ok = 'good') => { r = r || { ok: false }; Sound.play(r.ok ? ok : 'bad'); toast(r.msg || r.why || (r.ok ? '그렇게 하기로 했어요.' : '지금은 할 수 없어요.')); if (r.ok) save(); return r.ok; };
  const no = w => { Sound.play('bad'); toast(w || '지금은 할 수 없어요.'); };
  /* 숫자: nums.js 가 진짜 셈으로 잰 것. 없거나 못 세면 지금 글(f)로 물러남. o.nu = [열쇠, 무엇] */
  const numOf = (k, x) => { try { return ISLE.Nums?.get?.(k, x) || null; } catch (e) { console.error('숫자', k, e); return null; } };
  const nuEl = r => h('span', { cls: r.good === false ? 'ndn' : r.good ? 'nup' : 'nno' }, r.lines ? r.lines.map(l => h('span', { cls: 'nln ' + (l.good === false ? 'ndn' : l.good ? 'nup' : 'nno') }, l.text)) : r.text), nuOr = (k, x, f, as) => { // 잰 적 있으면 바로, 없으면 지금 글을 두고 쉬는 틈에 재어 바꿈(판이 먼저 열림)
    const el = r => { const q = r && as ? as(r) : r; return q && q.text ? nuEl(q) : null; }, N = ISLE.Nums; if (!N?.later) return f || null; const was = N.peek(k, x); if (was !== undefined) return el(was) || f || null;
    const e = h('span', {}, f || ''); N.later(k, x, r => { const n = el(r), p = e.parentNode; if (n) e.replaceWith(n); else if (!f) { e.remove(); if (p?.matches('small') && !p.childNodes.length) p.remove(); } }, () => e.isConnected); return e; };
  const giftNum = ids => { const N = ISLE.Nums; if (N?.later && ids.some(i => N.peek('gift', i) === undefined)) { const e = h('span', {}, TL('gsend')); let n = ids.length; ids.forEach(i => N.later('gift', i, () => { if (!--n) { const z = giftNum(ids); if (z) e.replaceWith(z); } }, () => e.isConnected)); return e; } const l = ids.map(i => numOf('gift', i)).filter(r => r && Number.isFinite(r.now)); if (!l.length) return null; if (ids.length === 1) return nuEl(l[0]); const d = l.map(r => Math.round(r.next) - Math.round(r.now)), a = Math.min(...d), b = Math.max(...d); return h('span', { cls: 'nup' }, `나라마다 사이 +${a === b ? a : a + '~' + b}`); };
  /* 좋고 나쁨은 모두 이 막대 하나(화면기준.md): 가운데 선에서 왼쪽 빨강 −, 오른쪽 초록 +. v 지금 −100~+100, next 하면 될 값(연한 색) */
  const feel = UI.feel = (v, next, label) => { const c = x => Math.max(-100, Math.min(100, x)), t = x => (Math.round(x) > 0 ? '+' : Math.round(x) < 0 ? '−' : '') + Math.abs(Math.round(x)); v = c(v); const seg = (a, b, k) => { const e = h('i', { cls: k }); const l = Math.min(a, b), w = Math.abs(a - b); e.style.left = (l + 100) / 2 + '%'; e.style.width = w / 2 + '%'; return e; }, bar = h('div', { cls: 'fb' }, seg(0, v, v >= 0 ? 'p' : 'm')), box = h('div', { cls: 'feel', role: 'img', 'aria-label': `${label || '사이'} ${t(v)}` }, label ? h('span', {}, label) : null, bar, h('b', { cls: v > 0 ? 'nup' : v < 0 ? 'ndn' : 'nno' }, t(v))); box.ahead = n => { if (!Number.isFinite(n) || Math.round(c(n)) === Math.round(v)) return; n = c(n); bar.append(seg(v, n, 'n ' + (n > v ? 'p' : 'm'))); }; if (next != null) box.ahead(next); return box; };
  const kb = (o, img, t, sub, f) => { if (o.nu) { const as = dk?.k === 'ally' ? r => { const d = /^사이 /.test(r.text || '') && Number.isFinite(r.now) && Number.isFinite(r.next) ? Math.round(r.next) - Math.round(r.now) : 0; return d ? { text: `사이 ${d > 0 ? '+' : '−'}${Math.abs(d)}`, good: d > 0 } : r; } : o.as || null; o.fx = nuOr(o.nu[0], o.nu[1], o.fx, as); } /* 외교 판은 지금 사이가 위에 있으니 바뀌는 만큼만 */ const b = kb0(o, img, t, sub, f); if (o.nu) b._nu = o.nu; return b; };
  const kb0 = (o, img, t, sub, f) => h('button', { cls: 'k a' + (o.c ? ' ' + o.c : '') + (o.off ? ' off' : ''), id: o.id, 'data-o': o.o, 'aria-pressed': o.on == null ? null : String(!!o.on), 'aria-disabled': o.off ? 'true' : null, on: () => o.off ? no(o.off) : f() }, img, h('b', {}, t), o.fx ? h('small', { cls: 'fx' }, o.fx) : null, sub ? h('small', {}, sub) : null); // o.fx = 무엇이 좋아지는지, o.off = 못 하는 까닭
  const capb = (t, f) => h('div', { cls: 'capb' }, h('button', { cls: 'k', id: 'dback', 'aria-label': '뒤로', on: f }, icon('play', 24)), cap(t)), hs = (...k) => h('div', { cls: 'hs' }, k), cap = t => h('p', { cls: 'cap' }, t), won = (c, u) => `${u || '돈'} ${num(c)}`;
  const shields = (l, f, off) => hs(l.map(n => h('button', { cls: 'cell' + (off?.(n) ? ' off' : ''), 'data-n': n.id, on: () => off?.(n) ? no(off(n)) : f(n.id) }, h('span', { cls: 'fr sh' }, emblem(n, 48)), h('b', {}, n.name))));
  const trainAs = r => { const y = /\d+/.exec(r.note || ''), m = r.rows?.find(q => /돈/.test(q.text)); return { text: r.text, lines: [{ text: r.text.replace(/^힘 /, '힘 ').replace(' → ', '→'), good: r.good }, y ? { text: `끝까지 ${y[0]}년` } : null, m ? { text: m.text.replace('해마다 돈 약 ', '해마다 돈'), good: m.good } : null].filter(Boolean) }; }; // 온 군대의 힘, 걸리는 때, 드는 돈
  const rideAs = r => { const f = k => r.rows?.find(q => q.text.startsWith(k)), l = [[f('걸음'), '걸음', '걷는 칸'], [f('막기'), '막기', '막기']].filter(q => q[0]).map(([q, a, b]) => ({ text: q.text.replace(a, b), good: q.good })); return l.length ? { text: r.text, lines: l } : r; }; // 태우기 전 → 후
  const genCell = (g, f) => { const p = per(g.id); return h('button', { cls: 'cell gen' + (g.wounded || g.captive ? ' off' : '') + (dk.sel === g.id || lead === g.id && !dk.give ? ' on' : ''), 'data-g': g.id, 'aria-label': g.name, on: () => f(g) }, h('span', { cls: 'fr' }, p ? cutFace(p, 68, g.wounded ? 'sad' : null) : null, h('i', { cls: 'cl' }, icon(g.wounded ? 'medic' : ISLE.CLS[g.cls]?.icon || 'melee', 16))), h('b', {}, g.name), p ? h('small', { cls: 'aj' }, aj(p)) : null, h('span', { cls: 'st' + (dk.give ? ' gv' : '') }, '★'.repeat(g.level >= 14 ? 3 : g.level >= 7 ? 2 : 1), g.captive ? null : dk.give ? g.cls === 'fast' ? h('span', { cls: 'nln nno' }, me().era >= 5 ? '벌써 차를 타요' : '벌써 말을 타요') : nuOr('give', g.id, null, rideAs) : g.wounded ? null : (r => r && r.good && h('span', { cls: 'nup' }, ' ' + r.text.replace('싸움 ', '')))(numOf('lead', g.id)))); };
  const info = () => { const a = PP('armyInfo') || {}; a.generals = a.generals || []; return a; };
  /* 까닭 판: 큰 한 줄 → 까닭(많아야 셋) → 단추(많아야 둘) */
  const KW = { food: 'food', gold: 'gold', army: 'army2', happy: 'happy' }, KP = Object.values(KW);
  const RI = { rot: 'gold', debt: 'gold', gold: 'gold', money: 'gold', live: 'gold', over: 'flag', land: 'flag', far: 'flag', war: 'war', weary: 'war', eye: 'war', army: 'army', power: 'army', drill: 'up', train: 'up', era: 'star', wall: 'shield', unity: 'heart', split: 'betray', hero: 'melee', guard: 'guard', food: 'food', farm: 'food', field: 'food', store: 'food', cold: 'famine', smog: 'smog', smoke: 'smog', work: 'factory', culture: 'culture', gov: 'crown', trade: 'trade', vassal: 'vassal', trust: 'promise', grudge: 'grudge', ally: 'ally' };
  function rowOf(r) { const q = RI[r.k] || ([[/부패|빚|돈/, 'gold'], [/발명/, 'know'], [/땅|국경|마을|커지면|커져/, 'flag'], [/군인|병사|군대/, 'army'], [/싸움|전쟁|쳐/, 'war'], [/무기/, 'star'], [/성벽/, 'shield'], [/훈련/, 'up'], [/장수/, 'melee'], [/지키/, 'guard'], [/곳간|밭|곡식|식량/, 'food'], [/춥|추운|겨울/, 'famine'], [/연기/, 'smog'], [/공장/, 'factory'], [/문화|축제|멋/, 'culture'], [/마음|뭉/, 'heart'], [/정치|나라를 섬/, 'crown'], [/원한|앙금/, 'grudge'], [/약속|믿/, 'promise'], [/선물/, 'gift'], [/장사/, 'trade'], [/혼인|사돈/, 'heart']].find(x => x[0].test(r.t))?.[1] || 'star'); return h('div', { cls: r.good ? 'g' : 'b' }, r.k === 'rot' ? leakPic(24) : icon(q, 24), h('span', {}, r.t), icon(r.good ? 'up' : 'down', 24)); }
  const rowsOf = l => l && l.length ? h('div', { cls: 'rows' }, l.slice(0, 3).map(rowOf)) : null;
  // 까닭 말(why_lines.js): 저장된 값으로 지금 참인 줄만. 그해에만 맞는 까닭(when이 글)은 확인할 길이 없어 안 씀
  const WSAME = { field: '밭모자람 덜거둠 밭넉넉', dry: '흉년', cold: '추위', full: '밭넉넉 곡식창고 곳간참', thin: '', gold: '빚 월급밀림', war: '전쟁중', town: '전쟁마을', weary: '지침', home: '전쟁끝', rot: '부패' };
  function whyTrue(key, dir) { const W = ISLE.WhyLines?.[key]?.[dir], F = ISLE.WhyFrom, n = me(); if (!W || !F || !n) return []; const t = n.era < 2 ? 0 : n.era < 4 ? 1 : 2, c = { S: S(), n, l: WD('cities', S(), n.id) || [], w: others().some(o => rel(n.id, o.id).state === 'war') }; return (W[t] || []).map((x, i) => ({ k: F.tag[key][dir][t][i], t: x })).filter(x => { const f = F.when[x.k]; if (typeof f !== 'function' || x.t.includes('{foe}')) return false; try { if (f(c) !== true) return false; if (x.t.includes('{n}')) { const v = F.num[x.k]?.(c); if (!Number.isFinite(v)) return false; x.t = x.t.replace('{n}', v); } return true; } catch (e) { return false; } }); }
  function moreWhy(rows, key) { // 까닭이 셋보다 적으면 참인 말로 채움(같은 까닭은 두 번 안 씀)
    const o = (rows || []).slice(0, 3), had = new Set(o.flatMap(r => (WSAME[r.k] || '').split(' '))); for (const [dir, good] of [['down', false], ['up', true]]) for (const x of whyTrue(key, dir)) { if (o.length >= 3) return o; if (had.has(x.k) || o.some(r => r.t === x.t)) continue; had.add(x.k); o.push({ k: '', t: x.t, good }); } return o;
  }
  const goldFull = () => { const n = me(), I = WD('income', S(), n.id); return I > 0 && n.gold > 3 * I; }, foodFull = () => { const n = me(), h = t => WD('hasTech', n, t); return n.pop > 0 && n.food / n.pop >= (.35 + (h('store') ? .9 : 0) + (h('can') ? .6 : 0) + (h('rail') ? .5 : 0)) * .98; }; // world.js 돈 3배·곳간 크기와 같은 셈
  const NM = { audit: '부패 단속', relief: '식량 배급' }; // 규칙 쪽 이름을 화면에서 점잖게
  const TL = k => ISLE.TipLines?.[k] || null, fixTip = f => f.k === 'path' ? TL('path_' + f.path) : f.k === 'audit' ? [h('span', {}, TL('audit')), h('br'), h('span', { cls: 'cost' }, '마음이 조금 갈라져요')] : TL(f.k); // 단추 말은 tip_lines.js 한 곳에서
  const fixes = l => l && l.length ? h('div', { cls: 'acts ' + (l.length > 1 ? 'two' : 'one') + ' fix' }, l.slice(0, 2).map((f, i) => kb({ nu: f.k === 'path' ? ['path_' + f.path, (f.cities || [])[0]] : [f.k], id: 'fix' + i, o: f.k, c: i || !f.ok ? '' : 'green', fx: fixTip(f), off: f.ok ? '' : f.why || '지금은 할 수 없어요.' }, f.k === 'audit' ? leakPic(32) : f.k === 'path' ? icon(PATH.find(p => p[0] === f.path)?.[1] || 'flag', 32) : icon({ festival: 'festival', relief: 'food', train: 'up', trainOff: 'up' }[f.k] || 'star', 32), NM[f.k] || f.name, f.ok ? null : f.left ? `${Math.ceil(f.left)}년 뒤` : brief(f.why), () => doFix(f)))) : null;
  function doFix(f) { if (f.k === 'path') return set({ k: 'path', path: f.path, cities: f.cities || [], from: dk?.k }); const r = f.k === 'train' || f.k === 'trainOff' ? PP('setTrain', f.k === 'train') : WD('order', f.k); if (say(r, f.k === 'audit' ? 'coin' : 'good')) { if (f.k === 'train') MV('play', 'train', {}); else if (f.k === 'festival') MV('play', 'feast', {}); } look(true); drawDock(); }
  function foundAt(q) { if (!q) return no('반짝이는 깃발을 눌러 주세요.'); const was = S().cities.filter(c => c.nation === me().id && !c.ruined).sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0]; if (say(WD('order', 'found', { x: q.x, y: q.y }), 'good')) { closeDock(); MV('play', 'found', { x: q.x, y: q.y, city: was?.id }); } else drawDock(); }
  function pathTo(id) { if (!dk.cities.includes(id)) return no('반짝이는 마을을 눌러 주세요.'); const p = dk.path; if (say(WD('setPath', id, p), 'lift')) { MV('play', 'path', { city: id, path: p }); tutDone(1); closeDock(); } else drawDock(); }
  const whyDock = (i, ...b) => i ? { m: 'none', d: {}, b: [h('p', { cls: 'cap big' }, i.head), b, fixes(i.fix)] } : { m: 'none', d: {}, b: [h('p', { cls: 'cap big' }, '아직 셀 것이 없어요')] };
  const CC = { live: 'live', army: 'arm', drill: 'dri', war: 'war', over: 'ovr', rot: 'rot', calm: 'clm' };
  function coinsOf(l) { // 동전 줄: 한 닢 = 걷은 돈의 열에 하나. 부패는 맨 끝에 빨갛게
    l = l.filter(c => c.n > 0).sort((a, b) => (a.k === 'rot') - (b.k === 'rot')); const T = l.reduce((a, c) => a + c.n, 0), W = Math.min(innerWidth, 560) - 26, one = W / Math.max(1, T), s = one >= 30 ? 24 : 16, far = l.some(c => `${c.name} ${c.n}닢`.length * 11.5 > one * c.n); // 이름이 제 동전 밑에 안 들어가면 색 네모로 짝을 보임
    return [h('div', { cls: 'coins' + (s < 24 ? ' tiny' : ''), role: 'img', 'aria-label': l.map(c => `${c.name} ${c.n}닢`).join(', ') }, l.map(c => Array.from({ length: c.n }, () => h('i', { cls: CC[c.k] || 'live' }, icon('gold', s))))), h('div', { cls: 'clab' + (far ? ' far' : '') }, l.map(c => h('b', { cls: c.k === 'rot' ? 'r' : '', css: `flex:${far ? '0 0 auto' : c.n + ' 1 0'}` }, far ? h('i', { cls: 'sw1 ' + (CC[c.k] || 'live') }) : null, `${c.name} ${c.n}닢`)))];
  }
  const coinWhy = i => { const K = { army: '군인많음', drill: '훈련중', war: '전쟁중', over: '땅넘침' }, l = whyTrue('돈', 'down'); for (const c of i.coins.filter(c => K[c.k]).sort((a, b) => b.n - a.n)) { const x = l.find(x => x.k === K[c.k]); if (x) return [{ k: c.k, t: x.t, good: false }]; } return whyTrue('돈', 'up').slice(0, 1).map(x => ({ k: 'gold', t: x.t, good: true })); }; // 부패가 없을 때: 가장 큰 동전의 까닭 한 줄
  const AX = { ally: '서로 도와요', marry: '친해져요', trade: '돈이 더 와요', vassal: '공물을 바쳐요', spy: '속마음을 봐요', peace: '싸움이 끝나요', break: '약속을 끊어요', free: '고마워해요' };
  const CX = new Proxy({}, { get: (_, k) => ISLE.TipLines?.[k] || '' }); // 건물에 좋은 점 글은 tip_lines.js 하나에만 둠(두 곳에 두면 서로 달라짐)
  const PX = { war: '군사가 늘어요', learn: '빨리 배워요', trade: '돈이 더 와요', grow: '식량이 늘어요' };
  /* 백성이 바라는 것: world.js가 셈한 n.want를 이룰 때까지 붙들어 둠(S.flags.uiWish). 상도 벌도 없음 */
  function wishMet(w) { // 이뤘으면 true, 이룰 수 없게 됐으면 null
    const s = S(), m = me(), l = s.cities.filter(c => c.nation === m.id && !c.ruined); if (w.k === 'old') { const c = s.cities.find(c => c.id === w.c); return !c || c.ruined ? null : c.nation === m.id; } const O = { iron: 2, coal: 3, oil: 4 }[w.k]; if (O) return (m.ores?.[O] || 0) > 0;
    if (w.k === 'port') return w.b ? pals() > w.b - 1 : l.some(c => c.port); if (w.k === 'safety') return m.weary <= 10 && m.unity >= 50 && !others().some(o => rel(m.id, o.id).state === 'war'); return l.length > w.b;
  }
  const pals = () => others().filter(o => /trade|ally/.test(rel(me().id, o.id).state)).length, WISHT = { old: w => `바라던 ${J(w.t, '을', '를')} 되찾았어요.`, port: w => w.b ? '바라던 장삿길이 늘었어요.' : '바라던 항구가 생겼어요.', safety: () => '바라던 조용한 국경이 왔어요.', iron: () => '바라던 철이 나는 산을 얻었어요.', coal: () => '바라던 석탄 나는 땅을 얻었어요.', oil: () => '바라던 석유 나는 땅을 얻었어요.', land: () => '바라던 새 땅에 마을이 생겼어요.' };
  function wishNow(tell) {
    const s = S(), m = me(); if (!m || !m.alive || m.camp || !s.flags || s.clock?.mode === 'gap') return null; let w = s.flags.uiWish; if (w && w.n !== m.id) w = null;
    if (w) { const z = wishMet(w); if (z) { if (tell && WISHT[w.k]) { toast(WISHT[w.k](w)); Sound.play('good'); } s.flags.uiWish = null; s.flags.uiWishY = s.year + 10; return null; } if (z === null) w = s.flags.uiWish = null; }
    if (!w && m.want && !(s.year < s.flags.uiWishY)) { const a = m.want, n = s.cities.filter(c => c.nation === m.id && !c.ruined).length; w = { n: m.id, k: a.k, t: a.k === 'land' ? '새 마을을 세울 기름진 땅' : a.t, c: a.c, b: a.k === 'land' ? n : a.k === 'port' && /장삿길/.test(a.t) ? pals() + 1 : 0 }; if (wishMet(w) !== false) w = { n: m.id, k: 'land', t: '새 마을을 세울 기름진 땅', b: n }; /* 옛날에 셈한 바람이 이미 이뤄졌으면 */ s.flags.uiWish = w; } return w || null;
  }
  const studyLine = () => { const r = numOf('study'), s = r ? null : WD('studying', me()), tx = r ? r.text : s?.id ? `${s.name} ${s.pct}%` : ''; return h('button', { cls: 'stl', id: 'studyb', on: () => open(vStudy) }, icon('know', 24), h('span', {}, tx ? '지금 배우는 것: ' : '배우는 것이 없어요', tx ? h('em', {}, tx) : null), icon('play', 16)); };
  function vStudy() { // 지금 배우는 것, 배우면 좋은 점, 다음 시대 조건. 모두 규칙 쪽 셈
    const s = S(), m = me(), st = WD('studying', m) || {}, r = numOf('study'), g = st.id ? numOf('tech', st.id) : null, need = WD('eraNeed', s, m.id) || [], cn = s.cities.filter(c => c.nation === m.id && !c.ruined).length, nx = ISLE.ERAS[m.era + 1], ok = need.filter(q => q.ok).length;
    return { t: '배움', i: icon('know', 32), b: [st.id ? [h('h3', { css: 'margin-top:0' }, '지금 배우는 것'), h('div', { cls: 'stn' }, h('b', {}, st.name), h('span', { cls: 'num' }, st.pct + '%')), h('div', { cls: 'nbar' }, h('i', { css: `width:${st.pct}%` })), r?.note ? h('p', { cls: 'sm muted' }, r.note) : null, h('h3', {}, '배우면'), g ? h('div', { cls: 'tipn' }, g.rows.map(x => h('p', { cls: x.good === false ? 'b' : 'g' }, x.text))) : h('p', { cls: 'note' }, '바로 늘어나는 숫자는 없어요. 다음 것을 배우는 바탕이 돼요.')] : h('p', { cls: 'note' }, '지금은 배울 것을 모두 익혔어요.'),
      nx && need.length ? [h('h3', {}, `다음은 ${nx} 시대`), h('p', { cls: 'sm muted' }, `${need.length}가지 가운데 ${ok}가지를 갖췄어요`), h('div', { cls: 'rows need' }, need.map(q => { const c = /^도시 (\d+)곳/.exec(q.t); return h('div', { cls: q.ok ? 'g' : 'b' }, icon(q.ok ? 'star' : 'wait', 24), h('span', {}, c ? `도시 ${c[1]}곳 가운데 ${Math.min(cn, +c[1])}곳` : q.t), h('small', {}, q.ok ? '됐어요' : '아직')); }))] : null] };
  }
  /* 정찰한 나라 숫자 여덟: 두 칸 네 줄 → 네 칸 두 줄(내용은 그대로). scout_ui.js 가 준 마디를 이름·숫자·덧말로 나눔 */
  const SHORT = { '우리를 치러 올 때': '쳐들어올 때', '우리가 치러 갈 때': '막을 때' };
  function facts(l) { // → [한 줄 글, 숫자판]
    l = (l || []).filter(Boolean); const line = l.find(e => e.classList?.contains('seen')), box = l.find(e => e.classList?.contains('nb')); if (box && box.children.length > 4) { box.classList.add('nb4'); for (const c of box.children) { const s = c.querySelector('span'), n = s?.firstChild; if (!n || n.nodeType !== 3) continue; const x = n.textContent.replace('손잡은 나라', '동맹'), i = x.lastIndexOf(' '), sm = s.querySelector('small'); n.replaceWith(h('u', {}, x.slice(0, i)), h('b', { cls: 'num' }, x.slice(i + 1))); if (sm) sm.textContent = (SHORT[sm.textContent] || sm.textContent).replace('한 해 ', ''); } } if (low()) { if (box && box.children.length === 4) { box.classList.add('nb1'); for (const c of box.children) { const n = c.querySelector('span')?.firstChild; if (n?.nodeType === 3 && / 몰라요$/.test(n.textContent)) n.replaceWith(h('u', {}, n.textContent.replace(' 몰라요', '')), '몰라요'); } } if (line) line.textContent = line.textContent.replace('아직 정찰하지 않았어요. 이길 확률은 ', '정찰 전 · 이길 확률 ').replace(/ 사이$/, ''); } return [line, box, ...l.filter(e => e !== line && e !== box)];
  }
  const low = () => innerHeight <= 780;
  /* 마을 시대(그림 46~49): 판 속은 paths_ui.js, 여기서는 열고 닫기만 */
  const PU1 = (f, id, o) => { const g = ISLE.PathsUI?.[f]; if (!g) return null; try { const r = g(id, o); return r && (Array.isArray(r) ? r : [r]); } catch (e) { console.error('마을 시대 ' + f, e); return null; } };
  const sub = (k, id, from) => set({ k, id, from }), ownTown = id => { const c = S().cities.find(c => c.id === id); return c && !c.ruined && c.nation === me()?.id ? c : null; };
  function riseAt(id, from) { const c = ownTown(id); if (!c) return; closeSheet(); MV('setLevel', 'town', id); sub('rise', id, from); MV('setLevel', 'town', id); }
  const leaf = (f, o) => { if (!ownTown(dk.id)) return null; const b = PU1(f, dk.id, o); return b ? { m: 'none', d: {}, b } : null; }, toTown = () => dk.from === 'nation' ? nationWay() : town(dk.id);
  const DK = {
    mine() { if (!ownTown(dk.id)) return null; const b = ISLE.MinesUI?.page(dk.id, { back: toTown, say, draw: () => { hud(); drawDock(); } }); return b ? { m: 'none', d: {}, b } : null; }, // 캐는 곳(mines_ui.js). 꺼져 있으면 null
    tree() { return leaf('tree', { back: toTown, story: () => sub('story', dk.id, dk.from), rise: () => sub('rise', dk.id, dk.from) }); },
    story() { // 그림 48: 이 마을이 살아온 길. 글은 story.js 가 정말 있었던 일에서만
      const c = ownTown(dk.id); let V = null; try { V = c && ISLE.Story?.view(c.id); } catch (e) { console.error('마을 이야기', e); } if (!V) return null; const q = WD('eraPlus', c.id), nx = ISLE.ERAS[c.era + 1];
      const pic = g => { let p = null; try { p = ISLE.MapView.cityPicture(c.id, { level: g ? Math.min(c.level, 1 + g.era) : c.level, era: g ? g.era : c.era, path: g ? g.path : c.path, step: 2 }); } catch (e) { } const k = blank(96, 84), x = k.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; x.fillStyle = '#7fae54'; x.fillRect(0, 0, 96, 84); if (p?.width) x.drawImage(p, Math.round(48 - p.width / 2), Math.round(42 - p.height / 2)); k.className = 'sdp' + (g?.old ? ' old' : ''); return k; };
      const row = r => h('p', { cls: r.mine ? 'me' : '' }, icon(r.icon || 'star', 16), h('span', {}, r.text, r.pts ? h('em', {}, ` +${r.pts}`) : null));
      return { m: 'none', d: {}, b: [h('div', { cls: 'capb' }, h('button', { cls: 'k', id: 'dback', 'aria-label': '뒤로', on: () => ISLE.PathsUI?.tree ? sub('tree', c.id, dk.from) : toTown() }, icon('play', 24)), h('p', { cls: 'cap' }, V.title, h('small', {}, V.mine ? `내가 한 일 ${V.mine}가지가 마을에 남았어요` : '내가 고른 일이 마을에 남아요'))),
        h('div', { cls: 'sdl' }, V.groups.map(g => h('div', { cls: 'sdg' }, pic(g), h('div', {}, h('b', {}, `${g.yt} · ${g.name}`), g.rows.map(row)))), h('div', { cls: 'sdg' }, pic(null), h('div', {}, h('b', {}, `지금 ${V.now.yt} · ${V.now.name}`), h('p', {}, icon('book', 16), h('span', {}, q && nx ? q.full ? `${nx} 시대로 오를 준비가 됐어요` : `${nx} 시대까지 ${Math.min(99, Math.round(q.pts))}%` : '다음 이야기를 기다려요')))))] };
    },
    rise() { return leaf('rise', { back: toTown, done: r => { if (r && (r.msg || r.why)) say(r.ok && r.msg ? Object.assign({}, r, { msg: `${r.msg} ${riseW(cityOf(dk.id))}`.trim() }) : r, 'win'); else { Sound.play('win'); save(); } look(true); MV('play', 'build', { city: dk.id }); town(dk.id); } }); },
    gold() { const i = WD('moneyInfo'), rot = i && i.coins.some(c => c.k === 'rot' && c.n > 0); return whyDock(i, i && coinsOf(i.coins), rot ? h('p', { cls: 'wline' }, leakPic(32), h('span', {}, '부패: ' + (ISLE.World.ROT_TEXT || '벼슬아치가 나랏돈을 빼돌려요'), i.note ? h('small', {}, i.note) : null)) : i?.note ? h('p', { cls: 'wline' }, leakPic(32), i.note) : i && !goldFull() ? rowsOf(coinWhy(i)) : null, i && goldFull() ? rowsOf([{ k: 'gold', t: '금고가 넘쳐요. 쓸 때예요', good: false }]) : null, ISLE.MinesUI?.gold({ say, draw: () => { hud(); drawDock(); } })); },
    food() { const i = WD('foodInfo'); return whyDock(i, i && rowsOf(moreWhy(foodFull() ? [...i.rows.filter(r => !r.good).slice(0, 2), { k: 'full', t: '곳간이 꽉 찼어요', good: true }] : i.rows, '식량'))); },
    army2() { const i = WD('armyWhy'); const mn = ISLE.ScoutUI?.mine(); return whyDock(i, mn, i && rowsOf(mn ? i.rows.slice(0, innerHeight > 720 ? 2 : 1) : moreWhy(i.rows, '군대'))); },
    happy() { const i = WD('happyInfo'); return whyDock(i, i && rowsOf(moreWhy(i.rows, '행복'))); },
    found() { const l = WD('foundSpots') || []; return { m: 'found', d: { nations: [me().id], spots: l }, b: [capb(l.length ? '어디에 새 마을을 세울까요?' : '세울 만한 빈 땅이 없어요', () => town(dk.from)), h('p', { cls: 'cap2' }, l.length ? '반짝이는 깃발을 누르세요' : '조금 뒤에 다시 봐요')] }; },
    path() { const P = PATH.find(p => p[0] === dk.path) || PATH[2], l = dk.cities.map(i => S().cities.find(c => c.id === i)).filter(c => c && !c.ruined && c.nation === me()?.id), nm = k => PATH.find(p => p[0] === k)?.[2]; return { m: 'build', d: { nations: [me().id], cities: l.map(c => c.id) }, b: [capb(l.length ? `어느 마을을 ${J(P[2], '으로', '로')} 바꿀까요?` : '바꿀 만한 마을이 없어요', () => set({ k: dk.from || 'gold' })), h('div', { cls: 'acts aims' }, l.map(c => kb({ o: c.id, c: 'pick', nu: ['path_' + P[0], c.id], fx: PX[P[0]] }, icon(P[1], 24), c.name, '지금 ' + (nm(WD('pathInfo', c.id)?.path) || '마을'), () => pathTo(c.id))))] }; },
    army() {
      const a = info(), G = a.generals; if (!G.some(g => g.id === lead && !g.wounded && !g.captive)) lead = null; const car = me().era >= 5, hw = a.horse && !a.horse.ok ? a.horse.why : '', mine = S().cities.filter(c => c.nation === me().id && !c.ruined).map(c => c.id);
      const UU = ISLE.UNITS === true && ISLE.UnitsUI?.panel({ say, draw: () => drawDock() }), us = UU && ISLE.UnitsUI.sub(); /* 부대 뽑기(meet/부대/약속.md). 스위치가 꺼져 있으면 아래 옛 판 그대로 */
      if (UU) return { m: 'army', d: { nations: [me().id], cities: mine }, b: [...UU, us ? null : h('div', { cls: 'acts two' }, kb({ id: 'guard', on: a.guard > 0 || null, nu: ['guard3'], fx: '더 잘 막아요' }, icon('guard', 32), '방어', a.guard > 0 ? `${Math.ceil(a.guard)}년 남음` : null, () => set({ k: 'guard' })), kb({ id: 'hit', c: 'red', fx: `칠 나라 ${(PP('attackable') || []).filter(x => x.ok).length}곳` }, icon('war', 32), '공격', null, () => set({ k: 'attack' }))), us ? null : ISLE.CampaignUI?.row()] };
      return { m: 'army', d: { nations: [me().id], cities: mine }, b: [cap(lead != null ? `${J(G.find(g => g.id === lead).name, '이', '가')} 이번 대장이에요` : '우리 장수'), G.length ? hs(G.map(g => genCell(g, g => { if (g.captive) return ISLE.CaptiveUI?.open(g.id, () => { save(); hud(); }) || no('지금 붙잡혀 있어요.'); if (lead === g.id || g.wounded) return open(vPerson, g.id); lead = g.id; drawDock(); }))) : h('p', { cls: 'empty' }, '아직 장수가 없어요'),
        h('div', { cls: 'acts' }, kb({ id: 'train', on: a.train, nu: ['train'], as: trainAs, fx: '힘이 세져요' }, icon('up', 32), a.train ? '훈련 켜짐' : '군대 훈련', h('u', { cls: 'dbar' }, h('i', { css: `width:${Math.min(100, (a.drill || 0))}%` })), () => { if (say(PP('setTrain', !a.train)) && !a.train) MV('play', 'train', {}); drawDock(); }), kb({ id: 'horse', off: hw, fx: hw ? '더 멀리 가요' : h('span', {}, `${car ? '차' : '말'} ${a.herd || 0}${car ? '대' : '마리'}`) }, icon('fast', 32), car ? '차 태우기' : '말 태우기', null, () => set({ k: 'horse' })), kb({ id: 'guard', on: a.guard > 0 || null, nu: ['guard3'], fx: '더 잘 막아요' }, icon('guard', 32), '방어', a.guard > 0 ? `${Math.ceil(a.guard)}년 남음` : null, () => set({ k: 'guard' })), kb({ id: 'hit', c: 'red', fx: `칠 나라 ${(PP('attackable') || []).filter(x => x.ok).length}곳` }, icon('war', 32), '공격', null, () => set({ k: 'attack' }))), ISLE.SortieUI?.forgeRow?.(() => drawDock()), ISLE.CampaignUI?.row()] };
    },
    horse() {
      const a = info(), c = PP('canBreed') || { ok: false, why: '' }, T = me().era >= 5 ? '차' : '말', hd = a.herd || 0; let u = null; if (T === '차') try { u = ISLE.ART.unit('fast', Math.min(6, me().era), me().color, { face: 3 }).idle[0]; } catch (e) { }
      if (dk.give) return { m: 'horse', d: { nations: [me().id] }, b: [capb(`누구를 ${T}에 태울까요?`, () => set({ k: 'horse' })), hs(a.generals.filter(g => !g.captive).map(g => genCell(g, g => { const ok = say(PP('giveHorse', g.id)); if (ok) { lead = g.id; set({ k: 'army' }); } })))] };
      return { m: 'horse', d: { nations: [me().id] }, b: [capb(`우리 ${T} ${hd}${T === '차' ? '대' : '마리'}`, () => set({ k: 'army' })), h('div', { cls: 'herd' }, [0, 1, 2, 3, 4].map(i => h('span', { cls: i < hd ? '' : 'no' }, u && u.width ? show(u, 64) : icon('fast', 48)))), h('div', { cls: 'acts two' }, kb({ id: 'breed', c: 'green', nu: ['breed'], fx: TL(T === '차' ? 'breed_car' : 'breed'), off: c.ok ? '' : c.why || '지금은 못 길러요.' }, null, T === '차' ? '만들기' : '말 기르기', c.ok ? won(c.cost, c.unit || '식량') : brief(c.why), () => { if (say(PP('breed'))) MV('play', 'horse', {}); drawDock(); }), kb({ id: 'give', fx: TL(T === '차' ? 'give_car' : 'give'), off: hd < 2 ? `${T === '차' ? '차가 두 대' : '말이 두 마리'} 있어야 해요.` : '' }, null, '누구를 태울까', `한 사람에 ${T} 2${T === '차' ? '대' : '마리'}`, () => set({ k: 'horse', give: true })))] };
    },
    guard() {
      const a = info(), c = PP('canGuard') || { ok: false, why: '' }, w = WD('wallPlan') || { ok: false, cities: [] };
      return { m: 'guard', d: { nations: [me().id], cities: w.cities || [] }, b: [capb(a.guard > 0 ? `나라를 지키는 중, ${Math.ceil(a.guard)}년 남음` : '어떻게 지킬까요?', () => set({ k: 'army' })), h('div', { cls: 'acts two' }, kb({ id: 'guard3', c: 'green', nu: ['guard3'], fx: TL('guard3'), off: c.ok ? '' : c.why || '지금은 안 돼요.' }, icon('guard', 32), '3년 방어', c.ok ? '그동안 못 쳐요' : brief(c.why), () => { if (say(PP('startGuard'))) { MV('play', 'guard', { cities: w.cities || [] }); closeDock(); } else drawDock(); }), kb({ id: 'gwall', nu: ['gwall'], fx: TL('gwall'), off: w.ok ? '' : w.why || '지금은 못 쌓아요.' }, icon('shield', 32), '국경 성벽', w.ok ? won(w.cost) : brief(w.why), () => { if (say(WD('order', 'wallBorder'))) { (w.cities || []).forEach(c => MV('play', 'wall', { city: c })); closeDock(); } else drawDock(); }))] };
    },
    attack() {
      const l = PP('attackable') || [], W = {}; l.forEach(x => { if (!x.ok && !x.brk) W[x.id] = x.why || '지금은 못 가요.'; }); const N = l.map(x => nat(x.id)).filter(Boolean).sort((a, b) => !!W[a.id] - !!W[b.id]);
      return { m: 'attack', d: { nations: l.filter(x => x.ok).map(x => x.id) }, b: [capb(l.some(x => x.ok) ? '어느 나라를 칠까요?' : '지금은 칠 나라가 없어요', () => set({ k: 'army' })), N.length ? shields(N, aimAt, n => W[n.id]) : null, ISLE.CampaignUI?.btn()] };
    },
    aim() {
      const n = nat(dk.id), t = PP('targets', dk.id) || [], tag = {}; t.forEach(x => { tag[x.city] = x.show || Math.round(x.chance * 100) + '%'; }); MV('select', dk.id);
      return { m: 'aim', d: { nations: [dk.id], cities: t.map(x => x.city), tag }, b: [capb(t.length ? `${n.name}의 어느 마을을 칠까요?` : '갈 수 있는 마을이 없어요', () => set({ k: 'attack' })), h('div', { cls: 'acts aims' }, t.map(x => kb({ o: x.city, c: 'pick' }, icon('war', 24), S().cities.find(c => c.id === x.city)?.name || '', [h('span', { cls: 'aw' }, '성벽', pips(x.wall)), h('span', { cls: 'ap' }, '이길 확률'), h('em', {}, tag[x.city])], () => strike(x.city))))] };
    },
    culture() {
      const cu = !dk.raise && ISLE.CultureUI?.open({ build: () => set({ k: 'culture', raise: 1 }), draw: () => drawDock(), save }); const bs = cu && cu.flat?.(9).map(e => e?.querySelector?.('#cubuild small')).find(Boolean); if (bs) { const L = WD('cultureList') || [], k = L.filter(x => x.ok).length; bs.textContent = k ? `지금 ${k}가지 할 수 있어요` : '지금은 할 것이 없어요'; }
      if (cu) return { m: 'none', d: {}, b: [studyLine(), cu] }; // 첫 판은 culture_ui.js, 짓기와 잔치는 아래 그대로
      const l = WD('cultureList') || [], p = l.find(x => x.k === dk.pick); if (dk.pick && (!p || !p.can?.length)) dk.pick = null;
      return { m: 'build', d: { nations: [me().id], cities: dk.pick ? p.can : [] }, b: [dk.raise ? capb('건물과 잔치', () => set({ k: 'culture' })) : null, hs(l.map(x => { const now = x.type === 'now', has = x.have?.length || 0; return h('button', { cls: 'cult' + (dk.pick === x.k ? ' on' : '') + (now || has ? '' : ' yet') + (x.ok ? '' : ' no'), 'data-c': x.k, on: () => cult(x) }, h('span', { cls: 'fr' + (x.type === 'now' ? ' full' : '') }, cultArt(x)), h('b', {}, NM[x.k] || x.name), h('small', { cls: 'fx' }, nuOr(x.k, null, CX[x.k] || '')), h('small', {}, x.ok ? won(x.cost, x.unit || (x.k === 'relief' ? '식량' : '돈')) : has ? '지음' : brief(x.why))); })), h('p', { cls: 'cap2' }, dk.pick ? `${J(p.name, '을', '를')} 골랐어요. 반짝이는 마을을 누르세요` : '옆으로 밀어 골라요')] };
    },
    gift() {
      const ids = [...dk.on], p = ids.length ? PP('giftPlan', ids) || { ok: false } : { ok: false, why: dk.all.length ? '보낼 나라를 골라 주세요.' : '지금은 사절을 보낼 나라가 없어요.' }, all = dk.all.length && dk.all.every(i => dk.on.has(i));
      return { m: 'gift', d: { nations: dk.all, on: ids }, b: [cap(ids.length ? `사절 보낼 나라 ${ids.length}곳` : dk.all.length ? '보낼 나라를 누르세요' : '지금은 보낼 나라가 없어요'), dk.all.length ? null : lateImg('void_seats', 'vpi'), h('div', { cls: 'acts send' }, kb({ id: 'gall', fx: '다 골라요', on: all || null, off: dk.all.length ? '' : p.why }, null, '모두', null, () => { dk.on = new Set(all ? [] : dk.all); drawDock(); }), kb({ id: 'gsend', c: 'green', fx: giftNum(ids) || TL('gsend'), off: p.ok ? '' : p.why || '지금은 못 보내요.' }, null, ids.length > 1 ? '한꺼번에 보내기' : '사절 보내기', p.ok ? `${won(p.cost, p.unit)} · 남는 ${p.unit || '돈'} ${num(p.left)}` : brief(p.why), () => sendGift(ids)))] };
    },
    ally() {
      const n = nat(dk.id), m = me(); if (!n || !n.alive) return null; MV('select', n.id); const r = per(n.ruler), mo = m && n !== m ? moodOf(n) : '', R = m ? rel(m.id, n.id) : null, V = { eye: '우리를 노려보고 있어요', war: '지금 싸우는 중이에요', ally: '우리 친구예요', trade: '서로 장사하는 사이예요', vassal: '우리를 따르는 나라예요', yes: '사이가 좋아요. 동맹을 맺을 것 같아요', maybe: '아직 망설이고 있어요', no: R && R.like < -20 ? '우리를 싫어해요' : '아직 동맹은 일러요' }; const I = m && n !== m ? PP('neighborInfo', n.id) : null; let why = ''; if (I) why = I.truceT || ''; else if (m && n !== m) { const q = PP('whyRel', m.id, n.id) || []; why = q.length ? (typeof q[0] === 'string' ? q[0] : q[0].t) : ''; }
      const sp = m && n !== m ? ISLE.ScoutUI?.spy(n.id) : null, spy = () => kb({ o: 'spy', fx: sp ? sp.fx : AX.spy, off: !sp || sp.ok ? '' : sp.why || '지금은 못 가요.' }, icon('spy', 32), '정찰', sp && sp.sub ? innerWidth <= 380 && / · /.test(sp.sub) ? sp.sub.split(' · ').map(t => h('span', { cls: 'twol' }, t)) : sp.sub : null, () => deal1('spy', n.id)), o = (k, i, t, c, f, sub) => { const z = can(k, n.id); return kb({ o: k, c, nu: [k, n.id], fx: AX[k], off: z.ok ? '' : z.why || z.msg || '지금은 안 돼요.' }, icon(i, 32), t, z.ok ? sub || null : brief(z.why || z.msg), f || (() => deal1(k, n.id))); }; let acts = [];
      if (m && n !== m) {
        const st = R.state, a = PP('canAlly', n.id), hit = (PP('attackable') || []).find(x => x.id === n.id) || { ok: false }, gp = PP('giftPlan', [n.id]) || { ok: false }, best = hit.ok ? (PP('targets', n.id) || []).slice().sort((a, b) => b.chance - a.chance)[0] : null, L = [['marry', 'heart', '혼인'], st === 'peace' ? ['trade', 'trade', '교역'] : null, WD('power', S(), m.id) > 2.6 * WD('power', S(), n.id) && n.vassalOf < 0 ? ['vassal', 'vassal', '속국 삼기'] : null].filter(Boolean), x = n.vassalOf === m.id ? ['free', 'vassal', '독립 허락'] : L.find(q => can(q[0], n.id).ok);
        acts = st === 'war' ? [o('peace', 'peace', '화해', 'green', null, PP('peaceMood', n.id)?.t), spy()] : [st === 'ally' ? o('break', 'betray', '동맹 끊기', '', () => ask('정말 동맹을 깰까요?', '다른 나라들도 우리를 덜 믿게 돼요.', '깬다', () => deal1('break', n.id))) : kb({ o: 'ally', c: 'green', nu: ['ally', n.id], fx: AX.ally, off: a && !a.ok ? a.why || '지금은 안 돼요.' : '' }, icon('ally', 32), '동맹', a && !a.ok ? brief(a.why) : null, () => deal1('ally', n.id)), kb({ o: 'gift', nu: ['gift', n.id], fx: '친해져요', off: gp.ok ? '' : gp.why || gp.no?.[n.id] || '지금은 못 보내요.' }, icon('gift', 32), '사절', gp.ok ? won(gp.cost, gp.unit) : brief(gp.why || gp.no?.[n.id]), () => sendGift([n.id], true)), kb({ o: 'war', c: 'red', fx: hit.brk ? h('span', { cls: 'ndn' }, `이웃 −${hit.brk.lose.all} 단결 −${hit.brk.lose.unity}`) : hit.ok && best ? h('span', {}, '확률 ', best.show || Math.round(best.chance * 100) + '%') : '땅을 뺏어요', off: hit.ok || hit.brk ? '' : hit.why || '지금은 못 가요.' }, icon('war', 32), hit.brk ? hit.brk.btn : '공격', hit.ok || hit.brk ? null : brief(hit.why), () => aimAt(n.id)), x ? o(...x) : null, spy()].filter(Boolean);
      }
      const [line, box, ...rest] = I ? facts(ISLE.ScoutUI?.nation(n.id)) : [];
      const fl = R ? feel(R.like, null, '우리와 사이') : null; if (fl && R.state !== 'war') ISLE.Nums?.later?.('gift', n.id, q => { if (q && Number.isFinite(q.next)) fl.ahead(q.next); }, () => fl.isConnected); // 연한 칸 = 사절을 보내면 갈 곳
      return { m: 'ally', d: { nations: others().map(x => x.id), mood: moods() }, b: [h('div', { cls: 'who1' }, emblem(n, 48), h('div', { cls: 'grow' }, h('h2', {}, n.name, ), h('p', { cls: 'mo ' + mo }, m ? n === m ? '우리 나라예요' : I?.head || V[mo] || '' : `${n.gov}, 사람 ${num(n.pop)}`), why ? h('p', { cls: 'wy' }, String(why).replace(/ [−+-]?\d+$/, '')) : null, low() ? line : null), r ? h('button', { cls: 'kf2', 'aria-label': `${rtitle(n)} ${r.name}`, on: () => open(vPerson, r.id) }, cutFace(r, 48)) : null), fl, low() ? null : line, box, rest, I && !low() && !box?.classList.contains('nb4') ? rowsOf((I.rows || []).slice(0, 1)) : null, acts.length ? h('div', { cls: 'acts tall n' + acts.length }, acts) : null] };
    },
    nation() { const wi = wishNow(), q = WD('nationPath'); if (!q) return null; return { m: 'way', d: { nations: [me().id], cities: S().cities.filter(c => c.nation === me().id && !c.ruined).map(c => c.id) }, b: [wi ? h('p', { cls: 'wish' }, icon('heart', 24), h('span', {}, h('small', {}, '백성이 바라요'), wi.t)) : null, ...ISLE.PathsUI.nation({ open: town, rise: id => riseAt(id, 'nation') })] }; },
    town() {
      const c = S().cities.find(x => x.id === dk.id), m = me(); if (!c || !m || c.nation !== m.id || c.ruined) return null;
      if (m.camp) { ring(c, null); return { m: 'none', d: {}, b: [h('div', { cls: 'acts one tall' }, kb({ id: 'settle', c: 'green', nu: ['settle'], fx: TL('settle') }, null, '여기에 첫 움막 짓기', null, () => { if (say(WD('order', 'settle'))) { MV('play', 'build', { city: c.id }); closeDock(); } else drawDock(); }))] }; }
      const w = WD('wallInfo', c.id) || { wall: c.wall || 0, max: 3, why: '' }, T = w.kind === 'trench' ? '참호' : '성벽'; ring(c, WD('pathInfo', c.id) || {});
      const M = WD('townMood', c.id), sad = M && (M.face || M.mood !== 'ok'), calm1 = M?.calm?.on, K = M?.calm || {}, soft = sad || calm1 ? kb({ id: 'calm', c: K.ok ? 'green' : '', off: K.ok ? '' : K.why || '지금은 못 달래요.' }, icon('heart', 32), calm1 ? '달래는 중' : '민심 달래기', calm1 ? `${Math.ceil(K.left)}년 남음` : K.ok ? '10년 세금 쉬기' : K.left ? `${Math.ceil(K.left)}년 뒤` : brief(K.why), () => { if (say(WD('order', 'calm', c.id))) { look(true); drawDock(); } else drawDock(); }) : null;
      const F = WD('foundInfo'), nv = F ? kb({ id: 'found', c: F.ok ? 'green' : '', nu: ['found'], fx: '땅이 넓어져요', off: F.ok ? '' : F.why || '지금은 못 세워요.' }, icon('flag', 32), '새 마을', F.ok ? won(F.cost, F.unit) : F.left ? `${Math.ceil(F.left)}년 뒤` : brief(F.why), () => { MV('setLevel', 'isle'); set({ k: 'found', from: c.id }); setTimeout(() => dk?.k === 'found' && MV('fit', me().id), 140); }) : null, L = [soft, nv].filter(Boolean);
      const duo = x => L.length ? h('div', { cls: 'acts duo c' + (L.length + 1) }, soft, x, nv) : x, Q = WD('pathInfo', c.id) || {}, fq = ISLE.SortieUI?.forge && ISLE.Sortie?.forgeInfo?.(S(), c.id), fg = fq && (fq.has || fq.up || fq.ok || c.capital || fq.lv >= 2) ? fq : null, PU = ISLE.PathsUI.town(c.id, { thin: !!(sad && M.head), tree: () => sub('tree', c.id), story: () => sub('story', c.id), rise: () => sub('rise', c.id) });
      const nx = PU.top?.find(e => e?.classList?.contains('nx')), gn = PU.mid?.[0]?.querySelector?.('em')?.textContent; if (nx && gn) nx.append(h('em', { cls: 'nxp' }, h('small', {}, '지금'), gn));
      return { m: 'none', d: {}, b: [ISLE.ScoutUI?.town(c.id), me().camp ? null : feel((c.loyal - 50) * 2, null, '마을 마음'), sad && M.head ? null : PU.top, sad && M.head ? h('p', { cls: 'wline' }, sadPic(32), h('span', {}, M.head, M.why ? h('small', {}, M.why) : null)) : null, sad && M.head ? PU.top : null, h('div', { cls: 'wl' + (soft ? ' low' : '') }, h('b', {}, T), pips(w.wall), h('b', { cls: 'dan' }, w.wall ? w.wall + '단' : '없음'), h('span', { cls: 'grow tn' }, c.name), fg ? h('button', { cls: 'k', id: 'forgeb', 'aria-label': fg.t, on: () => ISLE.SortieUI.forge(c.id, () => drawDock()) }, icon('melee', 24), h('small', {}, innerWidth <= 400 && fg.t.length > 5 ? '무기' : fg.t)) : null, h('button', { cls: 'k', id: 'myway', 'aria-label': '나라 전체 평균 보기', on: nationWay }, emblem(m, 32), riseN ? h('i', { cls: 'bang rmk' }, '!') : null)), sad && M.head ? null : PU.mid, ISLE.MinesUI?.row(c.id, { open: () => sub('mine', c.id, dk.from) }), duo(kb({ id: 'wallup', c: L.length ? '' : 'green', nu: ['wallup', c.id], fx: TL('wallup'), off: w.ok ? '' : w.why || (w.up ? '지금 쌓는 중이에요.' : '지금은 못 쌓아요.') }, null, w.up ? `${w.up.to}단으로 쌓는 중` : w.wall >= 3 ? `${T} 다 쌓음` : L.length > 1 ? `${T} 올리기` : `${T} 한 단 올리기`, w.up ? `${Math.max(1, Math.ceil(w.up.left))}년 남음` : w.ok ? `${won(w.cost)} · ${w.years}년 걸림` : w.why ? brief(w.why) : null, () => { if (say(WD('order', 'wall', c.id), 'hit')) { MV('play', 'wall', { city: c.id }); soon(); } drawDock(); }))] };
    }
  };
  const pips = w => h('span', { cls: 'wp', 'aria-label': (w || 0) + '단' }, [1, 2, 3].map(i => h('i', { cls: i <= w ? 'on' : '' })));
  const soon = () => { clearTimeout(dkT); dkT = setTimeout(() => { if (dk?.k === 'town' && !E.modal && !E.sheet) closeDock(); }, 2200); }; // 고르면 모습이 바뀌는 것을 보고 저절로 닫힘
  function faceArt(p, mo) { const n = nat(p.nation); if (p.ruler && n && n.era > 0 && n.era < 5 && NOKING.test(n.gov)) p = Object.assign({}, p, { ruler: false, general: false }); return art('portrait', [p, { era: n ? n.era : 0, mood: mo || undefined, color: n ? n.color : 0, S: S() }], 96, 96, '#4a3626'); }
  function cutFace(p, s, mo) { const a = faceArt(p, mo), D = s * dpr(), k = Math.max(1, Math.round(D / 72)), q = Math.min(96, Math.round(D / k)), c = blank(q, q), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(a, -Math.round((96 - q) / 2), -Math.round((96 - q) * .4)); c.style.width = c.style.height = q * k / dpr() + 'px'; c.setAttribute('aria-hidden', 'true'); return c; } // 줄이지 않고 얼굴만 크게
  function brief(t) { // 단추 안에 들어갈 짧은 까닭(누르면 긴 까닭)
    t = String(t || ''); const y = /(\d+년 (?:뒤|남음))/.exec(t); if (y) return y[1]; const m = /(돈|식량|병사)[이가은는]? ?([\d.,만]+) ?모자/.exec(t); if (m) return `${m[1]} ${m[2]} 모자람`; if (t.length && t.length <= 9) return t.replace(/\.$/, '');
    for (const [q, a] of [[/세월/, '세월이 흘러요'], [/움막|떠돌/, '움막부터'], [/먼저 알아|배워|기술/, '아직 몰라요'], [/시대/, '아직 일러요'], [/돈|금고/, '돈 모자람'], [/곡식|식량/, '식량 모자람'], [/바닷가|바다가/, '바닷가만'], [/이미|다 지|모두 지/, '지음'], [/속국/, '우리 속국'], [/약속/, '약속 중'], [/사이가|싫/, '사이가 나빠요'], [/젊은이|짝/, '짝이 없어요'], [/싸우/, '싸우는 중'], [/병사/, '병사 모자람'], [/장수|이끌/, '대장 없음'], [/바다|뱃길|칸|길이|멀/, '너무 멀어요'], [/마을/, '될 마을 없음']]) if (q.test(t)) return a; return t ? '아직 안 돼요' : '';
  }
  const CB = { temple: e => e < 2 ? [e, 3] : [2, 3], univ: e => e < 1 ? [0, 7] : e < 3 ? [e, 2] : [e, 3], market: e => [e, 4], harbor: e => [e, 6], palace: e => e < 1 ? [0, 7] : e < 3 ? [e, 7] : [e, 2], aqueduct: e => [e > 2 ? 3 : 2, 5], factory: e => [Math.max(4, e), 5], station: () => [4, 7], airport: () => [6, 3] };
  const CROP = { festival: [75, 52, 62, 35, 97], harvest: [60, 60, 82, 105, 38] }; // 시대 그림에서 잘라 올 왼쪽 자리(a b 기본 d e)
  function cropArt(k, era) { // 카드 그림 가운데를 1대1 결로 잘라 건물 그림과 도트 굵기를 맞춤
    const c = show(blank(95, 98, '#dcbf86'), 95); c.style.width = '95px'; c.style.height = '98px'; const f = cardFile(k, era); if (f) getImg(f).then(ok => { const im = ok && ISLE.IMG[f]; if (!im || !c.width) return; const x = CROP[k][[0, 1, 2, 2, 3, 3, 4][era] ?? 2], g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; g.drawImage(im, x, k === 'festival' && era > 5 ? 0 : 16, 95, 98, 0, 0, 95, 98); }); return c;
  }
  function cultArt(x) { const pk = { festival: 'festival', relief: 'harvest' }[x.k]; if (pk) return cropArt(pk, me().era); const q = CB[x.k]?.(me().era), im = q && ISLE.IMG?.[`bld_${q[0]}_${q[1]}`]; if (im) { const e = show(trim(im), 82); e.style.width = '82px'; e.style.height = 'auto'; return e; } return im ? null : icon({ festival: 'festival', relief: 'food' }[x.k] || x.icon || 'culture', 64); }
  function cult(x) { if (!x.ok) return no(x.why); if (x.type === 'now') { if (say(WD('order', x.k))) { MV('play', 'feast', {}); closeDock(); } else drawDock(); return; } if (!x.can?.length) return no(x.why || '지을 마을이 없어요.'); dk.pick = dk.pick === x.k ? null : x.k; drawDock(); }
  function raise(id) { const p = (WD('cultureList') || []).find(x => x.k === dk.pick); if (!p?.can?.includes(id)) return no('거기에는 못 지어요.'); if (say(WD('order', 'build', { city: id, kind: dk.pick }), 'hit')) { MV('play', 'build', { city: id }); closeDock(); } else drawDock(); }
  function giftTap(id) { if (!dk.all.includes(id)) return no(PP('giftPlan', [id])?.no?.[id] || '지금은 못 보내요.'); dk.on.has(id) ? dk.on.delete(id) : dk.on.add(id); drawDock(); }
  function sendGift(ids, stay) { const r = PP('giftAll', ids); if (say(r, 'coin')) { MV('play', 'gift', { to: r.sent || ids }); tutDone(2); stay ? drawDock() : closeDock(); } else drawDock(); }
  function deal1(k, id) { const r = WD('order', k, id); if (say(r) && k === 'ally') MV('play', 'ally', { nation: id }); drawDock(); hud(); pump(); }
  const loseT = b => `${nat2(b)}이웃 모두와 사이 −${b.lose.all} · 우리 단결 −${b.lose.unity}`, nat2 = b => b.to ? `${b.to} −${b.lose.them} · ` : '';
  function askBreak(id, b) { ask(`${b.btn.replace(/치기$/, '칠까요?')}`, `${b.t}. 그냥 칠 때보다 더 잃어요: ${loseT(Object.assign({ to: nat(id).name }, b))}. 마을을 고르기만 하면 아직 안 잃어요.`, '깨고 고르기', () => { ISLE.WarPlan.agree(id); aimAt(id); }); }
  function aimAt(id) { const x = (PP('attackable') || []).find(q => q.id === id); if (x?.brk && !ISLE.WarPlan.agreed(S(), id)) return askBreak(id, x.brk); if (x && !x.ok) return no(x.why); MV('fit', id); set({ k: 'aim', id }); }
  function strike(city) {
    const n = nat(dk.id), c = S().cities.find(x => x.id === city); if (!n || !c) return; const al = rel(me().id, n.id).state === 'ally';
    const send = opt => { const r = PP('attack', n.id, c.id, opt ? opt.lead : lead ?? undefined, opt); if (say(r, 'war')) closeDock(); else drawDock(); hud(); }, go = () => { closeModal(); E.toasts.replaceChildren(); ISLE.SortieUI ? ISLE.SortieUI.open({ x: n.id, city: c.id, lead: lead ?? undefined, ok: send, no: () => drawDock() }) : send(); }, stop = () => { closeModal(); pump(); }, warn = al ? `${J(n.name, '은', '는')} 우리 친구예요. 배신은 모두가 오래 기억해요.` : '';
    const act = a => { closeModal(); if (a.k === 'train') { if (say(PP('setTrain', true))) { closeDock(true); choose('army'); MV('play', 'train', {}); } else drawDock(); } else if (a.k === 'path') set({ k: 'path', path: a.path || 'war', cities: a.cities || WD('armyWhy')?.fix?.find(f => f.k === 'path')?.cities || [], from: 'army2' }); else if (a.k === 'nation') choose('ally', a.id); else if (a.k === 'hit') { MV('fit', a.id); set({ k: 'aim', id: a.id }); strike(a.city); } else if (a.k === 'spy') { const id = a.id ?? n.id; deal1('spy', id); choose('ally', id); } else if (a.k === 'send') go(); };
    const k = ISLE.ScoutUI?.hit(n.id, c.id, { lead: lead ?? undefined, head: warn, go, stop, act }); if (k) return void modal('mid sure1 hit2', k); ask(al ? '동맹을 칠까요?' : '전쟁이에요. 갈까요?', warn || `${n.name}의 ${J(c.name, '으로', '로')} 가요.`, '간다', go);
  }
  /* 마을: 가운데로 옮긴 뒤 둘레에 단추 */
  function town(id) { closeSheet(); const c = S().cities.find(x => x.id === id); if (!c) return; MV('setLevel', 'town', id) ; if (!ISLE.MapView?.setLevel) MV('focus', c.x, c.y); set({ k: 'town', id, t: performance.now() }); MV('setLevel', 'town', id); }
  const PATH = [['war', 'war', '전쟁 마을'], ['learn', 'culture', '문화 마을'], ['trade', 'gold', '장사 마을'], ['grow', 'food', '농사 마을']];
  function nationWay() { if (!me() || S().clock?.mode === 'gap') return; closeSheet(); if (ISLE.MapView?.setLevel && MV('level') !== 'isle') MV('setLevel', 'isle'); set({ k: 'nation' }); } // 나라 전체 평균(그림 26)
  ISLE.on('path-cell', d => { if (!inTick || d.cell < 4 || d.gap || mode !== 'game') return; let n = 0; const go = () => { const c = S()?.cities.find(x => x.id === d.city); if (!c || c.ruined || c.nation !== S().player || c.path !== d.path) return; if (held() || sk || wb || warnQ.length || E.ban?.isConnected || S().clock?.mode === 'gap') { if (n++ < 20) setTimeout(go, 1500); return; } const P = PATH.find(p => p[0] === d.path), x = E.ban = h('div', { id: 'ban', cls: 'px', role: 'status' }, icon(P[1], 32), h('span', {}, d.cell > 4 ? `${J(c.name, '이', '가')} 이름난 ${P[2]}이 됐어요` : `${c.name}에 ${P[2]} 땅이 생겼어요`)); x.style.top = E.top.offsetHeight + 12 + 'px'; E.hud.append(x); setTimeout(() => wipe(x), 5000); Sound.play('good'); MV('play', 'path', { city: c.id, path: d.path }); }; go(); }); // 4·5칸이 찰 때만 띠
  function ring(c, p) {
    if (!p) { fill(E.ring); E.ring.hidden = true; return; } const go = k => { const r = WD('setPath', c.id, k); if (say(r, 'lift')) { MV('play', 'path', { city: c.id }); if (k) tutDone(1); soon(); } drawDock(); };
    fill(E.ring, [PATH.map(([k, i, t]) => h('button', { cls: 'k pt p-' + k, 'data-p': k, 'aria-pressed': String(p.path === k), on: () => go(k) }, icon(i, innerHeight > 720 ? (40 * dpr() % 16 ? 32 : 40) : 24), h('b', {}, t), h('small', {}, nuOr('path_' + k, c.id, PX[k])), h('span', { cls: 'c5', 'aria-label': `${p.cells?.[k] || 0}칸` }, [1, 2, 3, 4, 5].map(q => h('i', { cls: q <= (p.cells?.[k] || 0) ? 'on' : '' }))))), h('button', { cls: 'k au', id: 'pauto', 'aria-pressed': String(!!p.auto), on: () => go(null) }, icon('auto', 24), h('span', {}, h('b', {}, '자동'), h('small', {}, '알아서 골라요')))]); ringAt(true);
  }
  function ringAt(force) { // 마을 자리를 따라감. 처음에는 옮기기가 끝날 때까지 기다림
    if (dk?.k !== 'town' || !E.ring.firstChild) return; const R = mapEl.getBoundingClientRect(), W = R.width, H = R.height, q = MV('screenOf', { city: dk.id }), a = performance.now() - dk.t, x = q ? q.x - R.left : W / 2, y = q ? q.y - R.top : H / 2; if (!dk.up) { const far = Math.hypot(x - (dk.lx ?? -999), y - (dk.ly ?? -999)) > 1.5; dk.lx = x; dk.ly = y; if (a < 250 || far && a < 1200) { E.ring.hidden = true; return; } dk.up = true; } else if (!force && Math.hypot(x - dk.lx, y - dk.ly) < 1) return; dk.lx = x; dk.ly = y;
    E.ring.hidden = false; Object.assign(E.ring.style, { top: R.top + 'px', left: R.left + 'px', width: W + 'px', height: H + 'px' }); const bw = Math.min(112, Math.floor((W - 24) / 3)), bh = H > 560 ? 104 : H > 330 ? 78 : 62, f = Math.min(1, H / 590), cl = (v, a, b) => Math.max(a, Math.min(b, v)), L = cl(x - 128 - bw / 2, 6, W - 2 * bw - 130), Rx = cl(x + 128 - bw / 2, L + bw + 118, W - bw - 6), t = cl(y - 176 * f, 6, H - 2 * bh - 138), b = cl(y + 104 * f, t + bh + 60, H - bh - 70);
    E.ring.classList.toggle('low', bh < 100);
    E.ring.classList.toggle('lowr', bh < 100); E.ring.classList.toggle('minr', bh < 70); [...E.ring.children].forEach((e, i) => Object.assign(e.style, i < 4 ? { left: (i % 2 ? Rx : L) + 'px', top: (i > 1 ? b : t) + 'px', width: bw + 'px', height: bh + 'px' } : { left: (L + bw + Rx) / 2 - 55 + 'px', top: H - 56 + 'px', width: '110px', height: '48px' }));
  }

  /* ───────── 손가락 그림: 첫 움막 → 마을 길 → 선물을 한 번씩 짚음 ───────── */
  const tutN = () => +store('isle_hand') || 0, tutDone = i => { if (tutN() <= i) store('isle_hand', i + 1); }; let handT = 0, handAgain = false; mapEl.addEventListener('pointerup', () => { if (E.hand && !E.hand.hidden && !handAgain && me()?.camp) store('isle_hand_sc', 99); });
  /* 새로 생긴 것 넷은 처음 볼 때 한 번씩만: 눌렀거나 7초 보았으면 끝. 한 판에 하나만 */
  const ONCE = [['rise', 'town', '.perab.full', '새 시대로 올릴 수 있어요'], ['wall', 'town', '#wallup:not(.off)', '성벽을 쌓으면 잘 지켜요'], ['era', 'town', '.perab:not(.full)', '누르면 다음 모습이 보여요'], ['spy', 'ally', '[data-o=spy]:not(.off)', '치기 전에 먼저 살펴봐요'], ['sortie', 'so', '.so .so-3', '' /* 바로 위 제목이 말해 줌: 손가락만 */]]; let tipNow = null, onceOn = null;
  const tipEnd = () => { if (!tipNow) return; store('isle_tip_' + tipNow.k, 1); onceOn = tipNow.on; tipNow = null; };
  document.addEventListener('click', e => { if (tipNow && e.target.closest?.(tipNow.q)) tipEnd(); }, true);
  function onceTip(el, t) {
    const so = document.querySelector('.so'), w = so ? 'so' : dk?.k, on = so || dk; if (!w || on === onceOn) return null; if (tipNow && tipNow.on !== on) tipNow = null;
    const f = ONCE.find(o => o[1] === w && store('isle_tip_' + o[0]) !== '1' && document.querySelector(o[2])); if (!f) return null; const at = el(f[2]); if (!at) return null;
    if (!tipNow || tipNow.k !== f[0]) tipNow = { k: f[0], q: f[2], on, t }; if (t - tipNow.t > 7000) { tipEnd(); return null; } return [at, f[3], so];
  }
  function hand(t) {
    if (t - handT < 200) return; const gone = (t - handT) / 1000; handT = t; /* 첫 손가락은 금방 사라짐: 야영지·마을을 누르거나, 12초 보였거나, 서른 해가 지나면. 설정의 [다시 보기]로 부른 때만 오래 둠 */ if (!handAgain && tutN() < 3) { const old = S().year > ISLE.START + 30 || me()?.era > 0; if (old) store('isle_hand', 3); else if (!E.hand.hidden && !dk && tutN() < 2) { const k = 'isle_hand_s' + (me()?.camp ? 'c' : 't'), v = (+store(k) || 0) + Math.min(1, gone); store(k, v); } } const i = tutN(), m = me(), s = S(), off = !handAgain && i < 2 && +store('isle_hand_s' + (m?.camp ? 'c' : 't')) > 12; let at = null, tx = ''; const el = q => { const e = document.querySelector(q); if (!e || !e.offsetWidth) return null; const r = e.getBoundingClientRect(); return [r.left + r.width * (q[0] === '#' && r.width > 150 ? .86 : .5), r.top + 9, 1]; }, ct = c => { const p = c && MV('screenOf', { city: c.id }); return p && p.seen !== false ? [p.x + 4, p.y + 4] : null; }, cap1 = () => s.cities.find(c => c.nation === m.id && c.capital && !c.ruined);
    if (m && i < 3 && !(off && !dk) && !E.modal && !E.sheet && !E.screen && !E.era && !E.book && !inGap() && !sk && !ISLE.BattleView?.isOpen?.()) {
      if (m.camp) { if (!i) { at = dk?.k === 'town' ? el('#settle') : dk ? null : ct(cap1()) || el('#homeb'); tx = dk ? '' : '우리 야영지예요'; } } else if (i < 2) { if (i === 0) tutDone(0); at = dk?.k === 'town' ? E.ring.hidden ? null : el('.p-grow') : dk ? null : ct(cap1()) || el('#homeb'); tx = dk ? '무슨 마을로 키울까요?' : '우리 마을을 눌러요'; }
      else if (dk?.k === 'gift') { at = el('#gsend:not(.off)'); } else if (!dk) { if (hand.y !== Math.floor(s.year)) { hand.y = Math.floor(s.year); const g = PP('giftable'), l = g?.near?.length ? g.near : g?.ids || []; hand.ok = l.length && PP('giftPlan', l)?.ok; } if (hand.ok) { at = el('[data-k=gift]'); tx = '이웃 나라에 사절을 보내요'; } }
    }
    if (!at && m && !dk && !E.modal && !E.sheet && !E.screen && !E.era && !E.book && !inGap() && !sk && !ISLE.BattleView?.isOpen?.() && warns.some(w => w.at === 'gold') && !store('isle_hand_gold')) { at = el('.kv[data-w=gold]'); tx = '돈이 왜 주는지 눌러 봐요'; }
    let up = null; if (!at && m && i > 1 && !E.modal && !E.sheet && !E.screen && !E.era && !E.book && !inGap() && !sk && !ISLE.BattleView?.isOpen?.()) { const o = onceTip(el, t); if (o) [at, tx, up] = o; }
    const H = E.hand, home = up ? document.body : E.hud; if (H.parentNode !== home) { home.append(H); H.classList.toggle('over', !!up); } if (!at) { H.hidden = true; return; } H.hidden = false; put(H.firstChild, tx); H.style.transform = `translate(${Math.round(at[0])}px,${Math.round(at[1])}px)`; H.classList.toggle('down', !!at[2]); const w = H.firstChild.offsetWidth / 2; H.firstChild.style.left = Math.max(8 + w - at[0], Math.min(innerWidth - 8 - w - at[0], 18)) + 'px';
  }

  const hist = l => h('ol', { cls: 'hist' }, l.map(e => h('li', {}, h('span', { cls: 'num' }, Y(e.y)), h('span', {}, e.t))));
  const age = p => p.died != null ? `${Y(p.born)}에 나서 ${Y(p.died)}에 떠남 (${ISLE.job(S(), p)})` : aj(p) + (p.captiveOf >= 0 && nat(p.captiveOf) ? `, ${nat(p.captiveOf).name}에 붙잡혀 있음` : '');
  const kid = p => p.died == null && S().year - p.born < ISLE.KID;
  /* ───────── 더 보기: 네 개만 ───────── */
  const vMore = () => ({ t: '메뉴', b: h('div', { cls: 'four4' }, [['ship', '바다 건너', () => open(vOut)], ['wait', '나라 기록', () => open(vPast)], ['book', '역사책', () => book()], ['gear', '설정', () => open(vSet)], ['star', '나의 선택', () => { pathId = null; open(vPath); }]].map(([i, t, f]) => h('button', { cls: 'k a' + (i === 'star' ? ' wide' : ''), 'data-m': t, on: f }, icon(i, 48), h('span', {}, h('b', {}, t), h('small', { cls: 'fx' }, ISLE.TipLines?.[{ ship: 'out', wait: 'past', book: 'book', gear: 'set', star: 'path' }[i]] || ''))))) });
  let pathId = null;
  function vPath() { // 내가 고른 길: 이야기마다 세로 줄
    let l = []; try { l = ISLE.Events.paths?.() || []; } catch (e) { console.error('고른 길', e); } const p = l.find(x => x.id === pathId) || l[0]; if (!p) return { t: '나의 선택', b: voidPic('book', '아직 이어진 이야기가 없어요. 카드를 고르면 여기에 쌓여요.') };
    return { t: '나의 선택', b: [l.length > 1 ? h('div', { cls: 'hs ptabs' }, l.slice(0, 12).map(x => h('button', { cls: 'k a' + (x === p ? ' red' : ''), 'aria-label': x.name, on: () => { pathId = x.id; E.sb.scrollTop = 0; redraw(); } }, x.name))) : null, h('ol', { cls: 'way' }, p.steps.map(q => { const so = q.pick || !(q.mine || q.auto), say = q.pick || (so ? null : q.text); return h('li', { cls: (say ? 'mine' : '') + (q.art ? '' : ' txt') }, q.art ? wpic(q.art, q.era) : null, h('div', {}, h('small', { cls: 'num' }, Y(q.y)), so ? [h('b', {}, '그래서', h('i', { cls: 'ar' })), h('p', {}, q.text)] : null, say ? [h('b', { cls: 'my' }, q.auto ? '조상이 골랐다' : '내가 골랐다'), h('p', {}, `“${say}”`)] : null)); }), p.open ? h('li', { cls: 'wait' }, h('p', {}, '? 아직 이어지는 중이에요')) : null)] };
  }
  function vPeople() { // 왕과 집안, 장수: 얼굴만
    const s = S(), m = me() || top(), r = per(m.ruler), l = (s.people || []).filter(p => p.nation === m.id && p.died == null && p !== r), fam = l.filter(p => p.house === m.house), gen = l.filter(p => !fam.includes(p) && p.general).sort((a, b) => b.level - a.level), cap = (s.people || []).filter(p => p.captiveOf === m.id && p.died == null);
    const grid = (t, a) => a.length ? [h('h3', {}, t), h('div', { cls: 'facesg' }, a.slice(0, 24).map(p => h('button', { cls: 'cell gen', 'data-g': p.id, on: () => open(vPerson, p.id) }, h('span', { cls: 'fr' }, cutFace(p, 68, p.wounded ? 'sad' : null)), h('b', {}, p.name), h('small', { cls: 'aj' }, aj(p)), p.wounded ? h('small', { cls: 'hurt' }, '다침') : null)))] : null;
    return { t: m.name, i: emblem(m, 32), b: [r ? h('button', { cls: 'item', on: () => open(vPerson, r.id) }, face(r, 96), h('span', { cls: 'grow' }, h('b', {}, pname(r)), h('p', {}, `${age(r)}, ${r.trait}`), r.wish ? h('p', {}, r.wish) : null)) : null, grid('집안', fam), grid('장수', gen), grid('붙잡아 둔 사람', cap)] };
  }
  const starNote = p => { const v = ISLE.People.vetInfo?.(p), N = ISLE.Battle?.V2?.N; if (!v || !N) return null; return h('p', { cls: 'sm muted' }, `단계가 오르면 아래 숫자가 커져요. 싸움 ${v.n}번을 겪어 별 ${v.star}개. ` + (v.next ? `${v.next}번 더 겪으면 별이 하나 늘어요. ` : '') + `우리 편에서 별이 가장 많은 사람은 상대보다 많은 별 하나마다 피해 +${Math.round(N.star * 100)}%.`); };
  function vPerson(id) {
    const p = per(id); if (!p) return { t: '잊힌 사람', b: h('p', { cls: 'note' }, '너무 오래되어 기록이 남지 않았어요.') }; const n = nat(p.nation), o = hou(p.house), st = p.st || {}, b = [];
    b.push(h('div', { cls: 'row' }, face(p, 96), h('div', { cls: 'grow' }, h('p', {}, h('b', {}, n ? n.name : '떠돌이')), h('p', {}, age(p) + (p.cause ? `, ${p.cause}` : '')), h('p', {}, h('span', { cls: 'tag' }, icon(TRAITS[p.trait] || 'star'), p.trait), ' ', !kid(p) && ISLE.CLS[p.cls] && h('span', { cls: 'tag' }, icon(ISLE.CLS[p.cls].icon), ISLE.jobName(p.cls, n ? n.era : 0))))));
    const q = [p.wish && ['소원', p.wish], p.weak && ['약점', p.weak], (p.kills || 0) > 0 && ['공', `싸움에서 ${p.kills}부대를 물리침`]].filter(Boolean); if (q.length) b.push(h('dl', { cls: 'dl' }, q.map(([a, t]) => [h('dt', {}, a), h('dd', {}, t)])));
    if (st.hp) b.push(h('h3', {}, `솜씨 ${p.level}단계`), starNote(p), [['체력', st.hp, 80], ['공격', st.atk, 40], ['막기', st.def, 40], ['빠르기', st.spd, 40]].map(([t, v, mx]) => h('div', { cls: 'stat' }, h('span', {}, t), h('b', { cls: 'num' }, Math.round(v)), h('u', {}, h('i', { css: `width:${Math.min(100, v / mx * 100)}%` })))));
    const ln = (l, t) => { l = [].concat(l ?? []).map(per).filter(Boolean); return l.map(x => link(face(x, 48), pname(x), x.died != null ? `${t} (${ISLE.job(S(), x)}), ${Math.max(0, Math.floor(x.died - x.born))}살에 세상을 떠남` : `${t}, ${aj(x)}`, () => open(vPerson, x.id))); };
    const kids = (S().people || []).filter(x => [].concat(x.parent ?? []).includes(p.id)).map(x => x.id), all = [ln(p.parent, '부모'), ln(p.spouse, '짝'), ln(kids, '자식'), ln(p.friends, '친구'), ln(p.foes, '원수')].flat(); if (all.length) b.push(h('h3', {}, '이어진 사람들'), all.slice(0, 14));
    if (S().player >= 0 && p.captiveOf >= 0 && p.died == null && ISLE.Captive?.options(p.id).length) b.splice(1, 0, h('div', { cls: 'cmds' }, h('button', { cls: 'btn main', id: 'capgo', on: () => { closePanels(); ISLE.CaptiveUI.open(p.id, () => { save(); hud(); }); } }, icon('ring'), h('span', {}, p.nation === S().player ? '구해 올 길 보기' : '이 사람을 어떻게 할까요?'))));
    else if (S().player >= 0 && p.captiveOf === S().player && p.died == null) { const cp = k => { let r; try { r = ISLE.People.captive(S(), p.id, k); } catch (e) { console.error(e); } r = r || { ok: false, msg: '지금은 할 수 없어요.' }; Sound.play(r.ok ? 'good' : 'bad'); toast(r.msg); hud(); redraw(); };
      b.splice(1, 0, h('h3', {}, '붙잡힌 이 사람을 어떻게 할까요?'), h('div', { cls: 'cmds' }, h('button', { cls: 'btn', on: () => cp('release') }, icon('heart'), h('span', {}, '풀어 준다', h('small', {}, nuOr('release', p.id)))), h('button', { cls: 'btn', on: () => cp('ransom') }, icon('gold'), h('span', {}, '몸값을 받는다', h('small', {}, nuOr('ransom', p.id)))), h('button', { cls: 'btn', on: () => cp('hire') }, icon('flag'), h('span', {}, '우리 편으로', h('small', {}, nuOr('hire', p.id)))), h('button', { cls: 'btn red', on: () => ask(`${J(p.name, '을', '를')} 처형할까요?`, '그 집안과 나라가 오래 기억할 거예요.', '처형한다', () => cp('kill')) }, icon('skull'), h('span', {}, '처형한다', h('small', {}, nuOr('kill', p.id)))))); }
    if (o) b.push(link(show(art('emblem', [n ? n.color : 0, o.crest, 24], 24, 24, colorOf(n).main), 48), o.name + ' 가문 나무', o.motto, () => open(vHouse, o.id))); if (p.hist?.length) b.push(h('h3', {}, '살아온 길'), hist(p.hist.slice(-16))); return { t: pname(p), b };
  }
  function vHouse(id) {
    const o = hou(id); if (!o) return null; const n = nat(o.nation), l = (S().people || []).filter(p => p.house === id), ids = new Set(l.map(p => p.id)), pa = p => [].concat(p.parent ?? []).find(i => ids.has(i)); const roots = l.filter(p => pa(p) == null).sort((a, b) => a.born - b.born);
    const cell = p => h('button', { cls: 'who', 'aria-label': p.name, on: () => open(vPerson, p.id) }, face(p, 48), h('b', {}, p.name), h('small', {}, (p.born < 0 ? '전 ' : '') + Math.abs(Math.floor(p.born))), h('small', { cls: 'aj' }, aj(p)));
    const node = (p, d) => { const k = d < 12 ? l.filter(x => pa(x) === p.id).sort((a, b) => a.born - b.born) : [], w = [].concat(p.spouse ?? []).map(per).filter(x => x && !(ids.has(x.id) && pa(x) != null))[0]; return h('li', {}, h('div', { cls: 'pair' }, cell(p), w && w.house !== id ? cell(w) : null), k.length ? h('ul', {}, k.map(x => node(x, d + 1))) : null); };
    const kings = l.filter(p => p.ruler).length;
    return { t: o.name + ' 가문', b: [h('div', { cls: 'row' }, show(art('emblem', [n ? n.color : 0, o.crest, 24], 24, 24, colorOf(n).main), 72), h('div', { cls: 'grow' }, h('p', {}, h('b', {}, o.motto || '')), h('p', { cls: 'muted' }, `${n ? n.name : '떠도는 집안'}, 기록에 남은 사람 ${l.length}명` + (kings ? `, 다스린 사람 ${kings}명` : '')))), h('h3', {}, '가문 나무'), l.length ? h('div', { cls: 'tree' }, h('ul', {}, roots.slice(-10).map(p => node(p, 0)))) : h('p', { cls: 'note' }, '기록에 남은 사람이 없어요.'), h('p', { cls: 'muted sm' }, '아주 오래된 사람은 기록에서 사라져요. 옆으로 밀어 볼 수 있어요.')] };
  }
  const LT = (e, w) => { const a = J(w(e.to), '이', '가'), b = w(e.by); return e.k === '약속' ? `${J(b, '이', '가')} ${w(e.to)}에 한 약속` : `${a} ${b}에 ${{ 원한: '품은 원한', 은혜: '입은 은혜', 빚: '진 빚' }[e.k] || e.k}`; }, LK = { 은혜: 'heart', 원한: 'grudge', 약속: 'promise', 빚: 'gold' };
  function vPast() { // 지난 일: 소식과 장부를 한 줄기로
    const s = S(), m = me(), who = i => nat(i)?.name || '누군가', a = logs(1, e => !m || !e.n?.length || e.n.includes(m.id) || e.big > 1).slice(-70).map(e => ({ y: e.y, i: licon(e), t: e.t })), b = (s.ledger || []).filter(e => m && !e.done && (e.by === m.id || e.to === m.id)).slice(-30).map(e => ({ y: e.y, i: icon(LK[e.k] || 'book'), hd: LT(e, who), t: PP('ledgerText', s, e) || e.t })), l = a.concat(b).sort((x, y) => y.y - x.y).slice(0, 60);
    return { t: '나라 기록', b: l.length ? l.map(e => h('div', { cls: 'past' + (e.hd ? ' led' : '') }, e.i, h('div', { cls: 'grow' }, h('small', { cls: 'num' }, Y(e.y)), e.hd ? h('b', {}, e.hd) : null, h('p', {}, e.t)))) : voidPic('fire', '아직 아무 일도 없었어요.') };
  }
  let isle = null, crew = 1; // 바깥세상에서 고른 섬·배 크기
  const seaNum = (k, id) => { const r = numOf(k, k === 'send' ? { isle: id, size: crew } : { size: crew }); return r && (r.rows || [r]).slice(0, 3).map(x => h('small', { cls: 'risk' + (x.good ? ' ok' : '') }, x.text)); };
  function vOut() {
    const s = S(), m = me(), w = Math.min(innerWidth - 34, 420), hh = Math.round(w * .92), k = 3, cv = blank(Math.round(w / k), Math.round(hh / k)), x = cv.getContext('2d', { willReadFrequently: true }), W = cv.width, H = cv.height;
    x.fillStyle = '#2f7780'; x.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 4) for (let i = (y * 7) % 11; i < W; i += 11) { x.fillStyle = (i + y) % 3 ? '#3b868d' : '#27676f'; x.fillRect(i, y, 4, 1); }
    x.fillStyle = 'rgba(191,227,220,.25)'; for (let i = 0; i < W; i += 4) x.fillRect(i, H >> 1, 2, 1); for (let i = 0; i < H; i += 4) x.fillRect(W >> 1, i, 1, 2);
    // 섬 자리: 진짜 쪽에서 가장 가까우면서 이름표끼리 안 겹치는 곳(누르는 칸 크기로 잼)
    const PP = {}, bx = [[W * k / 2 - 40, H * k / 2 - 46, W * k / 2 + 40, H * k / 2 + 50, .5]]; (s.isles || []).forEach(i => {
      const q = Math.max(.74, Math.hypot(i.x, i.y)), a = Math.atan2(i.y, i.x), cl = v => Math.max(-1, Math.min(1, v)), gx = W * k * (.5 + cl(Math.cos(a) * q) * .41), gy = H * k * (.5 + cl(Math.sin(a) * q) * .39), hw = Math.max(25, (i.name || '').length * 6.6 + 9); let best = null, bs = 1e9;
      for (let Y0 = 20; Y0 <= H * k - 40; Y0 += 6) for (let X0 = hw + 2; X0 <= W * k - hw - 2; X0 += 6) { const r = [X0 - hw, Y0 - 17, X0 + hw, Y0 + 37]; let c = Math.hypot(X0 - gx, Y0 - gy); for (const o of bx) { const w2 = Math.min(r[2], o[2]) - Math.max(r[0], o[0]), h2 = Math.min(r[3], o[3]) - Math.max(r[1], o[1]); if (w2 > 0 && h2 > 0) c += (500 + w2 * h2) * (o[4] || 1); } if (c < bs) { bs = c; best = [X0, Y0, r]; } }
      bx.push(best[2]); PP[i.id] = best; }); const px = i => Math.round(PP[i.id][0] / k), py = i => Math.round(PP[i.id][1] / k);
    const land = (cx, cy, r, c, sd) => { const R = ISLE.rng(sd * 77 + 5), a = Array.from({ length: 12 }, () => .7 + R() * .45); for (const [g, col] of [[2.5, '#6fb3ab'], [1.2, '#e4cf96'], [0, c]]) { x.fillStyle = col; for (let y = -r - 4; y <= r + 4; y++) for (let i = -r - 5; i <= r + 5; i++) { const t = (Math.atan2(y * 1.25, i) / 6.2832 + 1) % 1 * 12, q = a[t | 0] * (1 - t % 1) + a[((t | 0) + 1) % 12] * (t % 1); if (Math.hypot(i, y * 1.25) < r * q + g) x.fillRect(cx + i, cy + y, 1, 1); } } };
    const home = blank(ISLE.W, ISLE.H), hx = home.getContext('2d', { willReadFrequently: true }); for (let i = 0; i < ISLE.W * ISLE.H; i++) { const t = s.terrain[i]; if (t < 2) continue; const o = s.owner[i]; hx.fillStyle = t === 10 ? '#cfe6e4' : o >= 0 && nat(o) ? colorOf(nat(o)).main : t === 2 ? '#e4cf96' : t === 4 ? '#3f7038' : '#6d9a4c'; hx.fillRect(i % ISLE.W, i / ISLE.W | 0, 1, 1); } x.imageSmoothingEnabled = false; x.drawImage(home, (W >> 1) - 14, (H >> 1) - 16, 28, 33);
    (s.isles || []).forEach(i => { if (i.found) land(px(i), py(i), 4 + Math.min(5, Math.round((i.size || 1) * 1.5)), i.owner >= 0 && nat(i.owner) ? colorOf(nat(i.owner)).main : i.kind === '빈섬' ? '#6d9a4c' : i.kind === '제국' ? '#8d5f17' : '#a08a4e', i.id + 1); else { x.fillStyle = '#5f9da1'; [[-5, 0, 11], [-3, -2, 7], [-4, 2, 8]].forEach(([a, b2, c]) => x.fillRect(px(i) + a, py(i) + b2, c, 1)); } });
    const box = h('div', { cls: 'sea', css: `width:${W * k}px;height:${H * k}px` }, show(cv, W * k)); box.firstChild.style.width = W * k + 'px'; box.firstChild.style.height = H * k + 'px';
    (s.voyages || []).forEach(v => { const i = (s.isles || []).find(z => z.id === v.isle), n = nat(v.nation); if (!n || i && !i.found && m && v.nation !== m.id) return; const f = Math.max(0, Math.min(1, (s.year - v.leave) / Math.max(.1, v.back - v.leave))), g = f < .5 ? f * 2 : 2 - f * 2, tx = i ? px(i) : W * .85, ty = i ? py(i) : H * .15; const e = show(art('ship', [n.era, n.color], 16, 16), 32, 'boat'); e.style.left = (W / 2 + (tx - W / 2) * (.22 + g * .6)) * k + 'px'; e.style.top = (H / 2 + (ty - H / 2) * (.22 + g * .6)) * k + 'px'; box.append(e); });
    (s.isles || []).forEach(i => { const L = i.found ? i.name : '?'; box.append(h('button', { cls: 'isleb' + (isle === i.id ? ' on' : ''), css: `left:${px(i) * k}px;top:${py(i) * k + 6}px`, 'aria-label': i.found ? i.name : '안개 낀 바다', on: () => { isle = i.id; redraw(); } }, h('span', {}, L))); });
    const i = (s.isles || []).find(z => z.id === isle), b = [box]; const send = id => { let r; try { r = ISLE.Outside.send(id, crew); } catch (e) { console.error(e); } r = r || { ok: false, msg: '지금은 배를 보낼 수 없어요.' }; Sound.play(r.ok ? 'good' : 'bad'); toast(r.msg); redraw(); hud(); };
    const IL = i && i.found && { 빈섬: ['sand', 'fire', 'secret'], 부족: ['cliff', 'ice'], 나라: ['field', 'lake'], 제국: ['empire'] }[i.kind], IP = IL && 'isle' + IL[i.id % IL.length]; if (i) b.push(h('h3', {}, i.found ? i.name : '안개 낀 바다'), i.found ? null : lateImg('void_mist', 'vpi'), IP && names().has('card_' + IP) ? picture(IP, 0, Math.min(innerWidth - 40, 340), i.id) : null, h('p', {}, i.found ? `${i.kind === '빈섬' ? '사람이 살지 않는 섬' : i.kind === '부족' ? '작은 부족이 사는 섬' : i.kind === '제국' ? '바다 건너 큰 제국' : '다른 나라가 사는 섬'}` + (i.owner >= 0 && nat(i.owner) ? `, 지금은 ${nat(i.owner).name} 땅` : '') + (i.pop ? `, 사람 ${num(i.pop)}` : '') + (i.goods ? `, 나는 것 ${[].concat(i.goods).join(', ')}` : '') : '무엇이 있는지 아무도 몰라요. 배를 모르는 바다로 보내면 찾을지도 몰라요. 돌아오지 못할 수도 있어요.')); else b.push(h('p', { cls: 'note' }, '섬을 누르면 자세히 볼 수 있어요.' + ((s.isles || []).some(z => !z.found) ? ' 안개 낀 곳은 아직 아무도 가 보지 못했어요.' : '')));
    const IS = m && i && i.found && ISLE.Seasky?.on() && ISLE.SeaskyUI ? ISLE.SeaskyUI.isle(i.id, r => { if (r) { Sound.play(r.ok ? 'good' : 'bad'); toast(r.msg); } redraw(); hud(); if (r?.ok) save(); }) : null; /* 섬마다 장사·사람 보내기·공격(seasky_ui.js) */
    if (IS) b.push(IS); else if (m) b.push(h('h3', {}, '배 보내기'), h('div', { cls: 'seg' }, [[1, '작은 배'], [2, '배 여러 척'], [3, '큰 배 무리']].map(([v, t]) => h('button', { cls: 'btn pale', 'aria-pressed': String(crew === v), on: () => { crew = v; redraw(); } }, t))), h('div', { cls: 'cmds sail' }, [[i ? i.id : null, 'send', 'btn blue', 'ship', '여기로 보내기'], [null, 'sea', 'btn', 'flag', '모르는 바다로']].map(([id, k, c, ic, t]) => {
      let q = null; try { q = ISLE.Outside.can(s, id, crew); } catch (e) { } const w = k === 'sea' && !(s.isles || []).some(z => !z.found) ? '섬을 다 찾았어요' : k === 'send' && !i ? '섬을 먼저 골라요' : k === 'send' && !i.found ? '아직 모르는 섬이에요' : q && !q.ok ? String(q.msg || '지금은 못 가요').replace(/\.$/, '') : '';
      return h('button', { cls: c + (w ? ' off' : ''), id: k, 'aria-disabled': w ? 'true' : null, on: () => w ? toast(w + '.') : send(id) }, icon(ic), h('span', {}, t, h('small', {}, w || (q && q.cost ? `${q.unit || '돈'} ${num(q.cost)}` + (q.years ? `, ${q.years < 1 ? '한 해 안' : Math.round(q.years) + '년쯤'}` : '') : '')), w ? null : seaNum(k, id) || (q && q.risk != null ? h('small', { cls: 'risk' }, `안 돌아올 확률 ${Math.round(q.risk * 100)}%`) : null)));
    })));
    const mv = (s.voyages || []).filter(v => !m || v.nation === m.id); if (mv.length) b.push(h('h3', {}, '바다에 나간 배'), mv.map(v => { const z = (s.isles || []).find(q => q.id === v.isle); return h('div', { cls: 'item' }, emblem(nat(v.nation), 24), h('span', { cls: 'grow' }, h('b', {}, z && z.found ? z.name + ' 쪽' : '모르는 바다'), h('p', {}, `${Y(v.leave)}에 떠남, ${Y(v.back)}쯤 돌아올 예정`))); }));
    return { t: '바다 건너', b };
  }
  const bigT = v => { if (v != null) store('isle_big', v ? '1' : '0'); document.documentElement.classList.toggle('bigt', store('isle_big') === '1'); }; bigT();
  function vSet() {
    return { t: '설정', b: [h('div', { cls: 'opt' }, h('div', {}, h('b', {}, '소리'), h('p', {}, '노래와 효과음')), soundBtn('btn pale')), h('div', { cls: 'opt' }, h('div', {}, h('b', {}, '손가락 그림'), h('p', {}, '처음 하는 법을 다시 짚어 줘요')), h('button', { cls: 'btn pale', id: 'again1', on: () => { handAgain = true; store('isle_hand', 1); ONCE.forEach(o => store('isle_tip_' + o[0], 0)); onceOn = null; closeSheet(); pump(); } }, '다시 보기')), h('div', { cls: 'opt' }, h('div', {}, h('b', {}, '글씨'), h('p', {}, '카드와 역사책 글의 크기')), h('div', { cls: 'seg', id: 'bigt' }, [[0, '보통'], [1, '크게']].map(([v, t]) => h('button', { cls: 'btn pale', 'aria-pressed': String((store('isle_big') === '1') === !!v), on: () => { bigT(v); redraw(); } }, t)))), h('div', { cls: 'opt' }, h('div', {}, h('b', {}, '단추가 궁금하면'), h('p', {}, '길게 누르면 무엇을 하는지 알려 줘요'))), savedOk ? null : h('p', { cls: 'wline' }, '지금 저장이 안 되고 있어요. 폰 빈자리를 확인해 주세요.'), h('div', { cls: 'opt' }, h('div', {}, h('b', {}, '섬 번호 ' + S().seed), h('p', {}, '같은 번호는 같은 섬에서 시작해요')), h('span')), h('div', { cls: 'opt' }, h('div', {}, h('b', {}, '처음 화면'), h('p', {}, '지금까지 한 것은 저장돼요')), h('button', { cls: 'btn pale', id: 'home', on: () => { save(); title(); } }, '나가기'))] };
  }

  /* ───────── 가운데 창 ───────── */
  function modal(cls, ...kids) { closeModal(); E.modal = h('div', { id: 'modal', cls, role: 'dialog', 'aria-modal': 'true' }, h('div', { cls: 'px' }, kids)); uiEl.append(E.modal); return E.modal.firstChild; }
  function closeModal() { wipe(E.modal); E.modal = null; }
  function ask(t, p, yes, f) { modal('mid sure1', /* sure1: 첫 화면·역사책 같은 온 화면 창보다 위에 */ h('h2', {}, t), h('p', { cls: 'lead' }, p), h('div', { cls: 'cmds', css: 'margin-top:16px' }, h('button', { cls: 'btn pale', on: () => { closeModal(); pump(); } }, '그만두기'), h('button', { cls: 'btn main', id: 'yes', on: () => { closeModal(); f(); } }, yes))); }
  const HI = { 싸움: 'war', 원한: 'grudge', 은혜: 'heart', 약속: 'promise', 민심: 'happy', 행복: 'happy', 돈: 'gold', 식량: 'food', 군대: 'army', 군사: 'army', 학문: 'know', 지식: 'know', 문화: 'culture', 사람: 'pop', 인구: 'pop', 땅: 'flag', 뭉침: 'ring', 단결: 'ring', 믿음: 'culture', 바깥: 'ship' };
  function hints(l) { return h('span', { cls: 'hints' }, (l || []).filter(o => o.d).map(o => { const n = S().nations.find(z => z.name === o.k); return h('span', { cls: o.d > 0 ? 'hu' : 'hd', 'aria-label': `${o.k} ${o.d > 0 ? '좋아짐' : '나빠짐'}` }, n ? emblem(n, 16) : icon(HI[o.k] || 'star'), o.k, Array.from({ length: Math.min(2, Math.abs(o.d)) }, () => icon(o.d > 0 ? 'up' : 'down'))); })); }
  const names = () => { const o = new Set(); for (const k in ISLE) if (/^IMG_/.test(k) && Array.isArray(ISLE[k])) ISLE[k].forEach(n => o.add(n)); return o; };
  const cardFile = (k, era) => { k = ISLE.ART?.cardName?.(k, era) || k; const l = names(), a = 'card_' + k + '_' + 'abccdde'[Math.max(0, Math.min(6, era | 0))], b = 'card_' + k, g3 = 'card_' + k + '_g'; return (era | 0) === 3 && l.has(g3) ? g3 : l.has(a) ? a : l.has(b) ? b : null; };
  const getting = {};
  function getImg(n) { // 한 장만 먼저 불러오기. 못 부르면 false
    if (ISLE.IMG?.[n]) return Promise.resolve(true); if (ISLE.imgLate && n !== 'card_camp') return ISLE.imgLate.then(() => !!ISLE.IMG[n]); return getting[n] = getting[n] || new Promise(ok => { const i = new Image(); i.onload = () => { if (!ISLE.IMG[n]) { const c = blank(i.width, i.height); c.getContext('2d', { willReadFrequently: true }).drawImage(i, 0, 0); ISLE.IMG[n] = c; } ok(true); }; i.onerror = () => { delete getting[n]; ok(false); }; i.src = 'assets/cut/' + n + '.png'; });
  }
  /* 늦게 오는 그림 한 장: 자리는 먼저 잡고, 오면 채움. 없으면 빈 자리도 치움 */
  function lateImg(n, cls) { const e = h('i', { cls, 'aria-hidden': 'true' }), put = () => { const g = ISLE.IMG?.[n]; if (!g || !g.width) return false; const c = blank(g.width, g.height); c.getContext('2d', { willReadFrequently: true }).drawImage(g, 0, 0); e.append(c); return true; }; if (!put()) getImg(n).then(ok => { if (!ok || !put()) e.remove(); }); return e; }
  const voidPic = UI.voidPic = (n, ...t) => h('div', { cls: 'voidp' }, lateImg('void_' + n, 'vpi'), h('p', {}, t)); // 빈 화면: 그림 한 장 + 한 줄. 다른 화면 파일에서도 ISLE.UI.voidPic(이름, 글)
  const filePic = UI.filePic = (n, w) => { const e = lateImg(n, 'fpic'); e.style.cssText = `width:${w}px;height:${Math.round(w / 2)}px`; return e; }; // 이름을 아는 240x120 그림 한 장
  function hearth(top, w) { // 그림책: 같은 자리의 불가 여섯 장이 세월 따라 바뀌다가 우리 시대에서 멈춤
    const last = [0, 1, 2, 3, 4, 4, 5][Math.max(0, Math.min(6, top | 0))], box = h('div', { cls: 'hearth', css: `width:${w}px;height:${Math.round(w / 2)}px` }, Array.from({ length: last + 1 }, (_, i) => filePic('card_hearth' + i, w))), set1 = i => [...box.children].forEach((e, j) => e.classList.toggle('on', j === i)); let i = calm() ? last : 0; set1(i); const go = () => { if (!box.isConnected || i >= last) return; set1(++i); setTimeout(go, 1300); }; if (i < last) setTimeout(go, 1600); return box;
  }
  function picture(k, era, w, seed) { // 있으면 바로, 아직이면 종이색 빈칸 → 오면 그림. 코드 그림이 먼저 보였다 바뀌지 않음
    const f = cardFile(k, era), draw = () => show(art('card', [k, era, seed], 240, 120, '#3b7f86'), w); if (!f || ISLE.IMG?.[f]) return draw(); const e = show(blank(240, 120, '#dcc595'), w); e.dataset.wait = f;
    let done1 = false; const put = () => { if (!done1) { done1 = true; e.replaceWith(draw()); } }; getImg(f).then(put); setTimeout(put, 6000); return e;
  }
  const cardArt = (k, w, era) => { const s = S(), n = me() || top(); return h('div', { cls: 'pic' }, picture(k, era ?? (n ? n.era : 0), w, s.seed)); };
  const F17 = 15, isWill = c => c.kind === 'will' || c.id === 'will', calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const WI = { grow: 'flag', peace: 'peace', learn: 'know', trade: 'trade', culture: 'culture', war: 'war' };
  function tier(c) { // 사건의 무게: 나무 · 은 · 금 · 붉은색
    if (isWill(c)) return 'gold'; const d = ISLE.Events?.card?.(c.id) || {}, t = c.tag || d.tag || '';
    if (/rebel|spy|war/.test(c.art) || /배신|반역/.test(c.title)) return 'red'; if (d.arc || /king|tomb|wedding|vote/.test(c.art)) return 'gold'; if (/바깥/.test(t) || /ship|explore/.test(c.art)) return 'silver'; return 'wood';
  }
  const cellH = o => { if (o.hid) return h('span', { cls: 'hc luck', 'aria-label': '나중에 드러남' }, h('span', {}, h('b', { cls: 'q' }, '?')), h('small', {}, '나중에')); if (o.k === '운') return h('span', { cls: 'hc luck' }, h('span', {}, icon('star')), h('small', {}, '운에 달림')); const n = S().nations.find(z => z.name === o.k); return h('span', { cls: 'hc ' + (o.d > 0 ? 'p' : 'm'), 'aria-label': `${o.k} ${o.d > 0 ? '좋아짐' : '나빠짐'}` }, h('span', {}, n ? emblem(n, 24) : icon(HI[o.k] || 'star'), Array.from({ length: Math.min(2, Math.abs(o.d)) }, () => icon(o.d > 0 ? 'up' : 'down'))), h('small', {}, o.k === '군대' ? '군사' : o.k)); };
  function mainIcon(o) { if (o.icon) return icon(o.icon, 48); if (o.will) return icon(WI[o.will] || 'crown', 48); const l = (o.hint || []).filter(x => x.d).sort((a, b) => Math.abs(b.d) - Math.abs(a.d) || b.d - a.d), b = l.find(x => x.d > 0) || l[0], n = b && S().nations.find(z => z.name === b.k); return n ? emblem(n, 48) : icon(b ? HI[b.k] || 'star' : 'star', 48); }
  // 카드 판: 위에 사건 한 장, 아래에 고를 카드 2~3장. 누르면 솟고, 한 번 더 누르거나 위로 밀면 결정
  const chT = l => (l || []).slice(0, 5).map(([k, v]) => `${k} ${v > 0 ? '+' : '−'}${num(Math.abs(v))}`).join(', '), chs = (l, t) => l && l.length ? h('small', { cls: 'chn' }, (t || '') + chT(l)) : null; // 진짜 바뀐 수(events.js 가 잰 것)
  const oldPick = o => `${Y(o.y)}, ${o.king ? J(o.king, '이', '가') + ' ' : ''}고른 일`;
  const oldArt = o => { const m = /^(.+)_([a-eg])$/.exec(o.art || ''); return m && !names().has('card_' + o.art + '_a') ? picture(m[1], { a: 0, b: 1, c: 2, g: 3, d: 4, e: 6 }[m[2]], 120, 1) : picture(o.art || 'camp', eraOfYear(o.y), 120, 1); };
  const oldCard = o => h('div', { cls: 'old' }, h('span', { cls: 'oa' }, oldArt(o)), h('span', { cls: 'grow' }, h('small', {}, icon('wait'), oldPick(o)), h('b', {}, o.pick || o.title), chs(o.ch, '그때 ')));
  function deal(c, act) {
    const small = innerHeight < 720, fit = Math.floor((Math.min(innerWidth, 470) - 28 - 12 * (c.opts.length - 1)) / c.opts.length - 20), w = small ? 240 : Math.min(innerWidth, 430) - 40, who = (c.who || []).map(per).filter(Boolean).slice(0, 2), n = c.opts.length; let cur = -1, over = false;
    closeModal(); closePanels(); hud(); wipe(E.ban); wipe(E.chip); E.toasts.replaceChildren(); Sound.play(c.will ? 'bell' : 'card'); for (let i = 0; i < n; i++) setTimeout(() => Sound.play('deal'), 120 + i * 60);
    const tip = h('p', { cls: 'tip2', role: 'status' }, '카드를 눌러 골라 보세요'), hand = h('div', { cls: 'hand n' + n });
    const lift = i => { cur = i; Sound.play('lift'); [...hand.children].forEach((e, k) => { e.classList.toggle('up', k === i); e.classList.toggle('dim2', k !== i); e.setAttribute('aria-pressed', String(k === i)); }); tip.textContent = '한 번 더 누르거나 위로 밀면 결정돼요'; };
    c.opts.forEach((o, i) => {
      const e = h('button', { cls: 'pc opt3', 'data-i': i, 'aria-pressed': 'false', 'aria-label': o.t }, h('span', { cls: 'pcin' }, h('span', { cls: 'pci' }, mainIcon(o)), h('b', { cls: o.t.split(' ').some(q => q.length * F17 > Math.min(fit, 150)) ? 'sq' : '' }, o.t), h('span', { cls: 'hcs' }, (o.hint || []).filter(x => x.d || x.k === '운' || x.hid).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 3).map(cellH)))); e.style.setProperty('--r', '0deg'); e.style.setProperty('--y', '0px'); e.style.setProperty('--d', .08 + i * .06 + 's');
      let y0 = null, dy = 0, drag = false; e.addEventListener('pointerdown', v => { if (over) return; y0 = v.clientY; dy = 0; drag = false; });
      e.addEventListener('pointermove', v => { if (y0 == null || over) return; dy = v.clientY - y0; if (!drag && Math.abs(dy) > 12) { drag = true; e.setPointerCapture(v.pointerId); if (cur !== i) lift(i); } if (drag) e.style.transform = `translateY(${Math.min(10, dy) - 14}px)`; });
      const up = () => { if (y0 == null) return; y0 = null; if (!drag) return; e.style.transform = ''; if (dy < -56) take(i); }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', () => { y0 = null; e.style.transform = ''; });
      e.addEventListener('click', () => { if (over) return; if (drag) { drag = false; return; } cur === i ? take(i) : lift(i); }); hand.append(e);
    });
    E.modal = h('div', { id: 'modal', cls: 'deal t-' + c.tier, role: 'dialog', 'aria-modal': 'true', 'aria-label': c.title }, h('div', { cls: 'table' }, c.origin?.y != null ? oldCard(c.origin) : null, h('article', { cls: 'ev' }, h('div', { cls: 'evin' }, cardArt(c.art, w), h('p', { cls: 'yr num' }, c.yr), h('h2', {}, c.title), h('div', { cls: 'ask' }, who.length ? h('div', { cls: 'whos' }, who.map(q => h('span', {}, face(q, 48, c.will ? 'last' : null), h('small', {}, q.name), h('small', { cls: 'aj' }, aj(q))))) : null, h('p', {}, c.text)))), hand, tip)); uiEl.append(E.modal); const M = E.modal; for (const k of ['t1', 't2', 't3']) if (M.firstChild.offsetHeight > innerHeight + 1) M.classList.add(k);
    function take(i) {
      if (over) return; over = true; let r; try { r = act(i); } catch (x) { console.error('카드', c.id, x); } r = r || {}; if (r.gone) return done(); const o = c.opts[i], e = hand.children[i], bk = (r.back || []).map(b => typeof b === 'string' ? b : b && b.t).filter(Boolean), T = calm() ? 0 : 1;
      Sound.play('flip'); tip.textContent = ''; [...hand.children].forEach((z, k) => { if (k !== i) z.classList.add('fall'); }); M.classList.add('done'); const b = e.getBoundingClientRect(); e.classList.remove('up'); e.style.setProperty('--tx', innerWidth / 2 - b.left - b.width / 2 + 'px'); e.style.setProperty('--ty', innerHeight * .46 - b.top - b.height / 2 + 'px'); e.classList.add('spin');
      setTimeout(() => { if (E.modal !== M) return;
        outcome(M, c, o, r);
      }, 430 * T); hud(); save();
    }
  }
  function veil(c) { // 바깥세상·소문·배신 일은 힌트 하나를 가림(가장 작은 것)
    const t = c.tag || ISLE.Events?.card?.(c.id)?.tag || ''; if (isWill(c) || !(/바깥|소문/.test(t) || tier(c) === 'red')) return c.opts;
    return c.opts.map(o => { const l = (o.hint || []).filter(x => x.d || x.k === '운' || x.hid); if (l.length < 2) return o; const m = l.reduce((a, x) => Math.abs(x.d) <= Math.abs(a.d) ? x : a); return Object.assign({}, o, { hint: l.filter(x => x !== m).concat({ k: '?', d: 0, hid: 1 }) }); });
  }
  function legacy(c) { // 이 왕이 남긴 것 3가지: 고르지 않고 넘기는 카드
    const w = per((c.who || [])[0]), l = (c.items || []).slice(0, 3); closeModal(); closePanels(); hud(); wipe(E.ban); wipe(E.chip); E.toasts.replaceChildren(); Sound.play('bell'); if (!calm()) l.forEach((_, i) => setTimeout(() => { if (E.modal?.dataset.card === 'legacy') Sound.play('deal'); }, 350 + i * 350));
    const go = () => { if (E.modal?.dataset.card !== 'legacy') return; try { ISLE.Events.choose(0); } catch (e) { console.error('남긴 것', e); } if (S().pending[0] === c) S().pending.shift(); save(); done(); };
    E.modal = h('div', { id: 'modal', cls: 'deal t-gold', role: 'dialog', 'aria-modal': 'true', 'aria-label': c.title, 'data-card': 'legacy' }, h('div', { cls: 'table' }, h('article', { cls: 'ev' }, h('div', { cls: 'evin leg' }, h('div', { cls: 'row' }, w ? face(w, 96, 'last') : icon('tomb', 48), h('div', { cls: 'grow' }, h('p', { cls: 'yr num' }, Y(c.y ?? S().year)), h('h2', {}, c.title), h('p', { cls: 'lt' }, c.text))),
      h('ol', {}, l.map((q, i) => h('li', { cls: q.good === false ? 'load1' : q.good ? 'good' : 'unk', css: `--d:${.3 + i * .35}s` }, h('span', { cls: 'pci' }, icon(q.icon || 'star', 32)), h('div', { cls: 'grow' }, h('span', { cls: 'mk' }, q.good == null ? null : icon(q.good ? 'up' : 'down'), q.good == null ? '아직 모름' : q.good ? '좋은 것' : '무거운 짐'), h('b', {}, q.title), h('p', {}, q.t, q.y != null ? h('small', { cls: 'num' }, Y(q.y)) : null))))),
      h('button', { cls: 'btn main fill go', id: 'inherit', on: go }, c.opts?.[0]?.t || '이어받는다'))))); uiEl.append(E.modal); if (E.modal.firstChild.offsetHeight > innerHeight + 1) E.modal.classList.add('t1');
  }
  function outcome(M, c, o, r) { // 고른 뒤 결과 한 장
    const bk = (r.back || []).map(b => typeof b === 'string' ? b : b && b.t).filter(Boolean);
    const stamp = h('span', { cls: 'stamp' }, c.will ? '유언' : '결정'), res = h('div', { cls: 'back' }, h('div', { cls: 'backin' }, h('div', { cls: 'row' }, h('span', { cls: 'pci' }, mainIcon(o)), h('h2', { cls: 'grow' }, o.t), stamp), h('p', { cls: 'res' }, r.t || '그렇게 하기로 했어요.'), bk.length ? h('ul', { cls: 'why' }, bk.map(t => h('li', {}, t))) : null, h('span', { cls: 'hcs wide' }, (o.hint || []).filter(x => x.d || x.k === '운' || x.hid).slice(0, 5).map(cellH)), h('button', { cls: 'btn main fill go', on: done }, '계속'))); M.firstChild.replaceChildren(res); setTimeout(() => Sound.play('stamp'), 480 * (calm() ? 0 : 1));
  }
  /* 예전에 고른 일이 돌아온 카드: 그때 → 지금 */
  const wpic = (k, era, cls) => { const e = h('span', { cls: 'wp1 ' + (cls || '') }, picture(k || 'camp', era, 240, 1)); return e; };
  function returned(c, b, act) {
    const M = E.modal = h('div', { id: 'modal', cls: 'deal ret', role: 'dialog', 'aria-modal': 'true', 'aria-label': c.title }); let over = false; const n = me() || top(), w = (c.who || []).map(per).filter(Boolean)[0];
    const take = i => { if (over || E.sheet) return; over = true; let r; try { r = act(i); } catch (x) { console.error('카드', c.id, x); } r = r || {}; if (r.gone) return done(); Sound.play('flip'); hud(); save(); fill(M, h('div', { cls: 'table' })); outcome(M, Object.assign({ b }, c), c.opts[i], r); };
    add(M, [h('div', { cls: 'rt' }, h('div', { cls: 'rband' }, '예전에 고른 일이 돌아왔어요'), h('div', { cls: 'rb' }, h('div', { cls: 'rold' }, wpic(b.art, b.era), h('div', {}, h('small', { cls: 'num' }, Y(b.y0)), h('b', {}, b.auto ? b.gap < 15 ? '얼마 전에 맡긴 일' : '조상이 고른 일' : b.gap < 3 ? '얼마 전에 고른 일' : '내가 고른 일'), h('b', { cls: 'say' }, `“${b.pick}”`), chs(b.ch))), h('div', { cls: 'rgap' }, h('i'), h('span', {}, `${num(Math.max(1, b.gap))}년이 흘러`)), wpic(c.art, n ? n.era : 0, 'now'), h('h2', {}, c.title), h('div', { cls: 'rtx' }, w ? h('span', { cls: 'rwho' }, cutFace(w, 48), h('small', {}, w.name), h('small', { cls: 'aj' }, aj(w))) : null, h('p', {}, c.text)),
      h('div', { cls: 'ropt' }, c.opts.map((o, i) => h('button', { cls: 'k a', 'data-i': i, on: () => take(i) }, h('b', {}, o.t), h('span', { cls: 'rh' }, (o.hint || []).filter(x => x.d || x.k === '운' || x.hid).slice(0, 3).map(x => x.hid ? h('i', {}, '나중에 드러나요') : x.k === '운' ? h('i', {}, icon('star'), '운') : h('i', {}, S().nations.find(z => z.name === x.k) ? emblem(S().nations.find(z => z.name === x.k), 24) : icon(HI[x.k] || 'star'), x.k === '군대' ? '군사' : x.k, Array.from({ length: Math.min(2, Math.abs(x.d)) }, () => icon(x.d > 0 ? 'up' : 'down'))))))), h('button', { cls: 'k a green', id: 'rpath', on: () => { pathId = b.path; open(vPath); } }, '이 이야기 처음부터 보기'))))]);
    closePanels(); wipe(E.ban); wipe(E.chip); E.toasts.replaceChildren(); Sound.play('bell'); uiEl.append(M); const R = M.firstChild; for (const k of ['r1', 'r2', 'r3']) if (R.lastChild.scrollHeight > R.lastChild.clientHeight + 1) M.classList.add(k);
  }
  function card(c) {
    if (c.kind === 'legacy' || c.pass) return legacy(c);
    const will = isWill(c); let b = null; try { b = ISLE.Events.backOf?.(c); } catch (e) { console.error('돌아온 일', e); } const go = b && !will ? (o, f) => { closeModal(); returned(o, b, f); } : deal; go({ id: c.id, tier: tier(c), will, art: c.art,  yr: (will ? c.battle ? '싸움터에서 남긴 말, ' : '마지막 말, ' : '') + Y(S().year), title: c.title, text: c.text, who: c.who, origin: c.origin, opts: veil(c) }, i => { if (will) lastWill = c.opts[i].t; const r = ISLE.Events.choose(i); if (S().pending[0] === c) S().pending.shift(); return r; });
  }
  const offers = () => { try { return (ISLE.People?.offers?.(S()) || []).filter(o => (o.until == null || o.until > S().year) && (o.from === S().player || nat(o.from)?.alive)); } catch (e) { return []; } };
  const newCap = () => { const s = S(); if (s.player < 0 || !me()?.alive) return null; const seen = (s.flags.uiCap = s.flags.uiCap || []); return (s.people || []).find(p => p.captiveOf === s.player && p.died == null && !seen.includes(p.id + ':' + (p.capY ?? 0))); };
  function captive(p) {
    const n = nat(p.nation), s = S(); s.flags.uiCap.push(p.id + ':' + (p.capY ?? 0)); if (s.flags.uiCap.length > 60) s.flags.uiCap.shift(); if (ISLE.CaptiveUI?.open(p.id, () => { save(); hud(); setTimeout(pump, 0); })) return Sound.play('bell'); const A = ['release', 'hire', 'ransom', null], N = n ? n.name : '';
    deal({ id: 'captive', tier: 'red', art: 'exile', yr: `붙잡은 장수, ${Y(s.year)}`, title: `${p.name}의 앞날`, text: `${N} 장수 ${J(pname(p), '이', '가')} 묶인 채 끌려왔다. ${p.wish ? `“${p.wish}”는 사람이라고 한다. ` : ''}어떻게 할까?`, who: [p.id], opts: [{ t: '풀어 준다', icon: 'heart', hint: [{ k: N, d: 2 }] }, { t: '우리 편으로', icon: 'flag', hint: [{ k: '군대', d: 1 }, { k: N, d: -1 }] }, { t: '몸값 받기', icon: 'gold', hint: [{ k: '돈', d: 1 }] }, { t: '가둬 둔다', icon: 'ring', hint: [{ k: '?', d: 0, hid: 1 }] }] }, i => { if (!A[i]) return { t: `${J(p.name, '을', '를')} 가두었어요. 왕을 누르면 언제든 다시 정할 수 있어요.` }; const q = ISLE.People.captive(s, p.id, A[i]) || {}; return { t: q.msg, back: q.ok ? [] : ['뜻대로 되지 않아 아직 갇혀 있어요.'] }; });
  }
  /* 밑 창(under.js)에 넣을 얻는 것·잃는 것 */
  const hintF = l => (l || []).filter(x => x.d || x.k === '운' || x.hid).slice(0, 4).map(x => x.hid ? { t: '나중에 드러나요' } : x.k === '운' ? { t: '운에 달림' } : { t: `${x.k === '군대' ? '군사' : x.k} ${(x.d > 0 ? '▲' : '▼').repeat(Math.min(2, Math.abs(x.d)))}`, good: x.d > 0 });
  const calmDown = () => { closeModal(); closePanels(); hud(); wipe(E.ban); wipe(E.chip); E.toasts.replaceChildren(); }; UI.calm = calmDown;
  function offer(o) {
    const n = nat(o.from), r = n && per(n.ruler), K = { ally: ['ally', '함께 가자는 말', '손을 잡는다', 'peace', '군대', '거절한다'], trade: ['trade', '장사하자는 말', '길을 연다', 'trade', '돈', '돌려보낸다'], marry: ['heart', '혼인하자는 말', '혼인을 맺는다', 'wedding', '민심', '거절한다'], peace: ['peace', '그만 싸우자는 말', '화해한다', 'peace', '민심', '계속 싸운다'], kneel: ['vassal', '무릎 꿇으라는 말', '고개를 숙인다', 'war', '', '맞선다'], call: ['war', '도와 달라는 말', '함께 싸운다', 'war', '군대', '모른 척한다'] }[o.k] || ['gift', '찾아온 사신', '받아들인다', 'trade', '', '거절한다'], good = [{ k: n.name, d: o.k === 'kneel' ? 1 : 2 }], x = o.k === 'call' ? { k: '군대', d: -1 } : o.k === 'kneel' ? { k: '돈', d: -1 } : o.k === 'trade' ? { k: '돈', d: 1 } : null;
    const H = o.hint || [], yn = Array.isArray(o.opts) && o.opts.length > 1 ? o.opts.slice(0, 4).map(q => ({ t: q.t, icon: q.icon, hint: q.hint || [] })) : [{ t: o.yesT || K[2], icon: o.icon || K[0], hint: H[0] || (x ? good.concat(x) : good) }, { t: o.noT || K[5], icon: 'close', hint: H[1] || [{ k: n.name, d: -1 }] }], pick = Array.isArray(o.opts) && o.opts.length > 1, own = /lead|crisis/.test(o.k) || o.from === S().player, w = (o.who || []).filter(q => per(q));
    if (ISLE.Under) return ISLE.Under.open({ sound: /call|kneel|crisis/.test(o.k) ? 'war' : 'bell', pic: () => w.length ? face(per(w[0]), 72) : r ? face(r, 72) : emblem(n, 48), title: o.title || K[1], text: (own ? '' : `${n.name}의 사신. `) + o.t, at: nat(o.from)?.capital, picks: yn.map((q, i) => ({ id: i, t: q.t, icon: q.icon, facts: hintF(q.hint), danger: /call|kneel/.test(o.k) && i === 0 && !pick })), close: false, on: i => { const q = ISLE.People.answer(S(), o.id, pick || o.title ? i : i === 0) || {}; hud(); save(); return q.ok === false && /지나간|이제 없/.test(q.msg || '') ? null : { title: yn[i].t, t: q.msg || '그렇게 하기로 했어요.' }; }, done: () => { hud(); pump(); } });
    deal({ id: 'offer', tier: /call|kneel|crisis/.test(o.k) ? 'red' : /marry|lead/.test(o.k) ? 'gold' : 'silver', art: o.art || K[3], yr: own ? Y(S().year) : `${n.name}의 사신, ${Y(S().year)}`, title: o.title || K[1], text: o.t, who: w.length ? w : r ? [r.id] : [], opts: yn }, i => { const q = ISLE.People.answer(S(), o.id, pick || o.title ? i : i === 0) || {}; return { t: q.msg, gone: q.ok === false && /지나간|이제 없/.test(q.msg || '') }; });
  }
  const done = () => { closeModal(); hud(); pump(); };
  function then() { // 세월 앞뒤의 마을 모습
    const W = (S().clock.was || []).filter(o => S().cities.some(c => c.id === o.id && !c.ruined)).slice(0, 3), P = W.map(o => [S().cities.find(c => c.id === o.id), MV('cityPicture', o.id, o), MV('cityPicture', o.id)]).filter(p => p[1]?.width && p[2]?.width); S().clock.was = null; if (!P.length) return false; gapOff(); hud(); Sound.play('era');
    const one = (cv, t) => h('figure', {}, h('span', { cls: 'tw' }, show(trim(cv), 120)), h('figcaption', {}, t)); if (ISLE.Under) { ISLE.Under.open({ sound: 'era', icon: 'flag', title: '우리 마을이 이렇게 자랐어요', body: () => P.slice(0, innerHeight < 760 ? 1 : 2).map(([c, a, b]) => h('div', { cls: 'tn3' }, one(a, '그때'), icon('play', 32), one(b, '지금'), h('b', {}, c.name))), go: '계속', done: pump }); return true; } modal('mid then', h('h2', {}, '우리 마을이 이렇게 자랐어요'), P.map(([c, a, b]) => h('div', { cls: 'tn3' }, one(a, '그때'), icon('play', 32), one(b, '지금'), h('b', {}, c.name))), h('button', { cls: 'btn green fill go', on: () => { closeModal(); pump(); } }, '계속')); return true;
  }
  function recap() {
    if (then()) return; recapDue = false; gapOff(); hud(); const wk = willKept(); const s = S(), n = me() || top(), r = n && per(n.ruler), l = (s.clock.recap || []).map(e => typeof e === 'string' ? { t: e } : e); Sound.play('era'); if (s.flags) s.flags.recapSeen = s.clock.from;
    if (ISLE.Under) return ISLE.Under.open({ sound: 'era', pic: () => r ? face(r, 72) : n ? emblem(n, 48) : icon('wait', 48), title: gapFrom && s.year > gapFrom + 1 ? `${Math.round(s.year - gapFrom)}년이 흘러 ${Y(s.year)}` : '그동안 있었던 일', text: r ? `새 ${rtitle(n)} ${pname(r)}, ${Math.floor(s.year - r.born)}살` : '', facts: wk ? [{ t: `유언 ${wk.ok ? '지킴' : '깨짐'}: ${wk.w}`, good: !!wk.ok }] : null, body: () => h('ol', { cls: 'recap' }, l.slice(0, 4).map(e => h('li', {}, e.y != null ? h('span', { cls: 'muted num' }, Y(e.y) + ' ') : null, e.t))), go: '새 시대 열기', done: () => { hud(); pump(); } });
    modal('mid', h('h2', {}, '그동안 있었던 일'), h('p', { cls: 'lead' }, gapFrom && s.year > gapFrom + 1 ? `${Math.round(s.year - gapFrom)}년이 흘러 지금은 ${Y(s.year)}` : Y(s.year)), wk ? h('div', { cls: 'vow big ' + (wk.ok ? 'ok' : 'no') }, h('span', { cls: 'grow' }, h('b', {}, `유언, ${wk.w}`), h('small', {}, wk.t), wk.why ? h('small', { cls: 'whyb' }, '까닭: ' + wk.why) : null), h('span', { cls: 'seal' }, wk.ok ? '지킴' : '깨짐')) : null, h('ol', { cls: 'recap' }, l.slice(0, wk ? 4 : 5).map(e => h('li', {}, e.y != null ? h('span', { cls: 'muted num' }, Y(e.y) + ' ') : null, e.t))), r ? h('div', { cls: 'heir' }, face(r, 96), h('div', { cls: 'grow' }, h('b', {}, `${n.name}의 새 ${rtitle(n)}`), h('h3', {}, pname(r)), h('p', {}, `${age(r)}, ${r.trait}` + (r.wish ? `. ${r.wish}` : '')))) : null, h('button', { cls: 'btn green fill go', on: done }, '새 시대 열기'));
  }
  const foeOf = (q, k) => { const n = nat(q[k]); return q[k] === -2 && q.foe ? Object.assign({}, n, { name: String(q.foe) }) : n; }; // 도적 떼·바깥 군대의 이름
  function battle(q) {
    const s = S(), A = foeOf(q, 'att'), D = foeOf(q, 'def'), side = s.player === q.att ? 'att' : 'def', c = (typeof q.city === 'object' ? q.city : s.cities.find(z => z.id === q.city)); let pv = null; try { pv = ISLE.People.preview(q); } catch (e) { } let ch = pv ? pv.chance : .5; if (!Number.isFinite(ch)) ch = .5; if (!Number.isFinite(ch)) ch = .5; if (ch > 1) ch /= 100; const mine = Math.round((side === 'att' ? ch : 1 - ch) * 100);
    const best = l => [...new Set(l || [])].map(per).filter(Boolean).sort((a, b) => (b.ruler ? 1 : 0) - (a.ruler ? 1 : 0) || b.level - a.level); const FX = teamFaces(best(q.attHeroes), best(q.defHeroes)), col = (n, l, tr, t) => { const b = best(l); return h('div', {}, b[0] ? face(b[0], 96, null, FX[b[0].id]) : h('span', { cls: 'face', c: colorOf(n).main }, emblem(n, 96)), h('b', {}, b[0] ? b[0].name : n.name + ' 대장'), b[0] ? h('p', { cls: 'aj' }, aj(b[0])) : null, h('p', {}, `${n.name}, ${t}`), h('p', { cls: 'num' }, (b.length ? `장수 ${b.length}, ` : '') + `병사 ${num(tr)}`), h('div', { cls: 'team' }, b.slice(1, 5).map(z => face(z, 32, null, FX[z.id])))); };
    Sound.play('war'); Sound.music('war');
    const ttl = q.title ? q.title : (c ? c.name + (side === 'att' ? ' 공격' : ' 지키기') : q.att === -2 ? (s.cities.find(z => z.id === q.near)?.name || '우리') + ' 바닷가 지키기' : '들판의 싸움'), goOn = s.fight && s.fight.id === q.id && s.fight.side === side;
    if (ISLE.Under) { const mini = (n, l, tr) => { const b = best(l)[0]; return h('div', { cls: 'bq' }, b ? face(b, 48, null, FX[b.id]) : emblem(n, 48), h('span', {}, h('b', {}, n.name), h('small', {}, `병사 ${num(tr)}`))); };
      return ISLE.Under.open({ sound: 'war', icon: side === 'att' ? 'war' : 'shield', title: ttl, text: typeof q.reason === 'string' ? q.reason : q.reason?.t || '', at: c?.id ?? q.near, body: () => [h('div', { cls: 'bqs' }, mini(A, q.attHeroes, q.attTroops), h('b', { cls: 'bqp' }, `${mine}%`, h('small', {}, '이길 확률')), mini(D, q.defHeroes, q.defTroops)), h('div', { cls: 'odds' }, h('i', { css: `flex:${Math.max(4, mine)};background:var(--gold)` }), h('i', { css: `flex:${Math.max(4, 100 - mine)};background:#76808f` })), (w => w ? h('p', { cls: 'bqw' }, w) : null)(PP('battleShift', q))],
        picks: [side === 'def' && ISLE.SortieUI && q.sortie && !q.small && !goOn ? { id: 'ready', dom: 'bready', icon: 'shield', t: '지킬 준비', s: '사람과 땅을 골라요' } : null, { id: 'me', dom: 'bme', icon: 'melee', t: goOn ? '이어서 싸우기' : '직접 싸우기', s: goOn ? '하던 데서 이어 해요' : TL(mine < 20 ? 'bme_hard' : mine < 45 ? 'bme' : mine < 66 ? 'bme_even' : 'bme_good') }, { id: 'auto', dom: 'bauto', icon: 'auto', t: '자동으로 구경', s: TL('bauto') }, { id: 'skip', dom: 'bskip', icon: 'fast3', t: '결과만 보기', s: TL('bskip') }].filter(Boolean), close: false,
        on: k => { if (k !== 'skip') ISLE.Under.close(false); /* 먼저 닫아야 pump 가 같은 것을 또 묻지 않음 */ if (k === 'ready') return void ISLE.SortieUI.open({ q, ok: () => battle(q), no: () => battle(q) }); if (k !== 'skip') return void fight(q, side, k === 'auto'); let r; const w = PP('battleWhy', q); try { r = ISLE.People.autoResolve(q); } catch (e) { console.error(e); } result(q, r, side, settle(q, r), w); } }); }
    modal('mid', h('h2', {}, q.title ? q.title : (c ? c.name + (side === 'att' ? ' 공격' : ' 지키기') : q.att === -2 ? (s.cities.find(z => z.id === q.near)?.name || '우리') + ' 바닷가 지키기' : '들판의 싸움')), h('p', { cls: 'lead' }, typeof q.reason === 'string' ? q.reason : q.reason?.t || ''), h('div', { cls: 'duel' }, col(A, q.attHeroes, q.attTroops, '쳐들어감'), h('div', { cls: 'vs' }, icon('war', 32)), col(D, q.defHeroes, q.defTroops, '지킴')), h('div', { cls: 'odds', role: 'img', 'aria-label': `우리가 이길 힘 ${mine}` }, h('i', { css: `flex:${Math.max(4, mine)};background:var(--gold)` }), h('i', { css: `flex:${Math.max(4, 100 - mine)};background:#76808f` })), h('div', { cls: 'oddsT' }, h('span', {}, `우리가 이길 확률 ${mine}%`), h('span', {}, `상대 ${100 - mine}%`)), (w => w ? h('p', { cls: 'lead shift' }, w) : null)(PP('battleShift', q)),
      h('div', { cls: 'stack' }, side === 'def' && ISLE.SortieUI && q.sortie && !q.small && !(s.fight && s.fight.id === q.id) ? h('button', { cls: 'btn green', id: 'bready', on: () => { closeModal(); ISLE.SortieUI.open({ q, ok: () => battle(q), no: () => battle(q) }); } }, icon('shield', 24), h('span', {}, '지킬 준비', h('small', {}, '나설 사람과 싸울 곳을 골라요'))) : null, h('button', { cls: 'btn red', id: 'bme', on: () => fight(q, side, false) }, icon('melee'), s.fight && s.fight.id === q.id && s.fight.side === side ? '이어서 싸우기' : '직접 싸우기', h('small', {}, s.fight && s.fight.id === q.id && s.fight.side === side ? '하던 데서 이어 해요' : TL(mine < 20 ? 'bme_hard' : mine < 45 ? 'bme' : mine < 66 ? 'bme_even' : 'bme_good'))), h('div', { cls: 'cmds' }, h('button', { cls: 'btn', id: 'bauto', on: () => fight(q, side, true) }, icon('auto'), h('span', {}, '자동으로 구경', h('small', {}, TL('bauto')))), h('button', { cls: 'btn pale', id: 'bskip', on: () => { let r; const w = PP('battleWhy', q); try { r = ISLE.People.autoResolve(q); } catch (e) { console.error(e); } result(q, r, side, settle(q, r), w); } }, icon('fast3'), h('span', {}, '결과만 보기', h('small', {}, TL('bskip')))))));
  }
  function fight(q, side, auto) { // 싸움 도중 닫혀도 S.fight(우리 차례 처음 모습)로 이어짐
    closeModal(); closePanels(); E.toasts.replaceChildren(); const s = S(), f = s.fight, on = f && f.id === q.id && f.side === side && f.B && f.B.units && !f.B.over; let B; try { B = on ? ISLE.Battle.clone(f.B) : ISLE.Battle.create(q, s, { playerSide: side, seed: (s.seed * 31 + s.tick * 7 + (parseInt(q.id) || 0)) >>> 0 });
      ISLE.BattleView.open(B, { S: s, req: q, playerSide: side, auto, resume: on, undone: on && f.undone, onTurn: t => { if (S() !== s) return; s.fight = Object.assign({ id: q.id }, t); if (mode === 'game') save(); }, onOver: r => settle(q, r), onDone: () => { tune(); done(); } }); }
    catch (e) { console.error('싸움', e); try { ISLE.BattleView.close(); } catch (x) { } toast('싸움터를 열지 못해 결과만 보여 드려요.'); const w = PP('battleWhy', q), r = ISLE.People.autoResolve(q); result(q, r, side, settle(q, r), w); }
  }
  function settle(q, r) { // 싸움 결과를 섬에 적용하고, 바뀐 것(땅·장부)을 돌려줌
    const s = S(), old = new Set(s.ledger || []), c = s.cities.find(z => z.id === (q.city && q.city.id != null ? q.city.id : q.city)), was = c && c.nation, vs = s.nations.map(n => n.vassalOf), out = [];
    if (r) try { ISLE.People.applyBattle(q, r); } catch (e) { console.error('싸움 뒤', e); } s.battles = s.battles.filter(z => z !== q && z.id !== q.id); delete s.fight;
    if (c) out.push({ i: 'flag', t: c.nation !== was ? c.nation === s.player ? `${J(c.name, '이', '가')} 우리 땅이 됐어요.` : `${J(c.name, '을', '를')} 빼앗겼어요.` : was === s.player ? `${J(c.name, '을', '를')} 지켜 냈어요.` : `${J(c.name, '은', '는')} 그대로 ${nat(was)?.name || ''} 땅이에요.` });
    s.nations.forEach((n, i) => { if (n.vassalOf !== vs[i] && n.vassalOf >= 0 && (n.id === s.player || n.vassalOf === s.player)) out.push({ i: 'vassal', t: `${J(n.name, '이', '가')} ${nat(n.vassalOf)?.name || ''}의 속국이 됐어요.` }); });
    (s.ledger || []).filter(e => !old.has(e) && /원한|은혜/.test(e.k)).sort((a, b) => b.w - a.w).slice(0, 2).forEach(e => out.push({ i: e.k === '원한' ? 'grudge' : 'gift', t: `장부에 남은 ${e.k}: ${e.t}` })); if (mode === 'game') save(); return out;
  }
  function result(q, r, side, chg, why) {
    r = r || {}; const s = S(), wn = r.winner, win = wn === side || wn === s.player || (wn === 'player'), F = { dead: ['skull', '세상을 떠남'], wound: ['medic', '다침'], captive: ['ring', '붙잡힘'] }, l = Object.entries(r.fate || {}).map(([i, k]) => [per(+i), typeof k === 'string' ? k : k?.k]).filter(([p, k]) => p && F[k]); Sound.play(win ? 'win' : 'lose'); tune();
    if (ISLE.Under) { hud(); return ISLE.Under.open({ sound: win ? 'win' : 'lose', icon: win ? 'star' : 'war', title: win ? '이겼어요' : r.fled ? '물러났어요' : '졌어요', text: !win && why ? why : (chg || [])[0]?.t || '', facts: [{ t: `우리 병사 −${num((side === 'att' ? q.attTroops : q.defTroops) * ((side === 'att' ? r.lossA : r.lossD) || 0))}`, good: false }, { t: `상대 병사 −${num((side === 'att' ? q.defTroops : q.attTroops) * ((side === 'att' ? r.lossD : r.lossA) || 0))}`, good: true }], at: q.city && q.city.id != null ? q.city.id : q.city, body: l.length || (chg || []).length > 1 || !win && why && (chg || []).length ? () => [l.length ? h('div', { cls: 'bfs' }, l.slice(0, 5).map(([p, k]) => h('span', {}, face(p, 48), h('b', {}, p.name), h('small', {}, F[k][1])))) : null, (chg || []).slice(!win && why ? 0 : 1, 3).map(x => h('p', { cls: 'bqw' }, x.t))] : null, go: '계속', done: () => { hud(); pump(); } }); }
    modal('mid', h('h2', {}, win ? '이겼어요' : r.fled ? '물러났어요' : '졌어요'), h('p', { cls: 'lead' }, `${foeOf(q, 'att').name} 병사 ${num((q.attTroops || 0) * (r.lossA || 0))}, ${foeOf(q, 'def').name} 병사 ${num((q.defTroops || 0) * (r.lossD || 0))} 잃음`), !win && why ? h('div', { cls: 'rows lost' }, rowOf({ t: why, k: '' })) : null, h('div', { cls: 'fates' }, l.length ? l.map(([p, k]) => h('div', { cls: 'item' }, face(p, 48), h('span', { cls: 'grow' }, h('b', {}, p.name), h('p', {}, `${nat(p.nation)?.name || ''}, ${aj(p)}, ${F[k][1]}`)), icon(F[k][0], 24))) : (q.attHeroes || []).length + (q.defHeroes || []).length ? h('p', { cls: 'note' }, '장수들은 모두 무사해요.') : null), (chg || []).map(x => h('div', { cls: 'item' }, icon(x.i), h('span', { cls: 'grow' }, x.t))), h('button', { cls: 'btn main fill go', on: done }, '계속')); hud();
  }
  let lastWill = '';
  const WN = { grow: '땅을 넓혀라', peace: '이웃과 잘 지내라', learn: '배우고 익혀라', trade: '바다와 길을 열어라', culture: '아름다운 것을 남겨라', war: '얕보이지 마라' };
  const gapStat = n => { const s = S(), al = s.nations.filter(x => x.alive), avg = k => al.reduce((a, x) => a + (typeof k === 'function' ? k(x) : +x[k] || 0), 0) / Math.max(1, al.length); return { land: n.land || 0, cul: n.culture || 0, culA: avg('culture'), tec: (n.techs || []).length, tecA: avg(x => (x.techs || []).length), fr: al.filter(x => x !== n && /ally|trade/.test(rel(n.id, x.id).state)).length, arm: (n.army || 0) / Math.max(1, avg('army')), lost: 0 }; };
  function willKept() { // 유언을 지켰는지: 진짜 숫자와 전쟁 기록으로 따짐
    const s = S(), g = s.flags?.uiGap, n = g && nat(g.n); if (!n) return null; const a = g.a, b = gapStat(n), war = (s.log || []).filter(e => e.k === 'war' && e.y >= g.y && e.n?.[0] === n.id).length;
    const R = { grow: [b.land > a.land, b.land > a.land ? `땅이 ${num(b.land - a.land)}칸 늘었어요` : '땅이 늘지 않았어요'], peace: [!war, war ? `먼저 건 전쟁이 ${war}번 있었어요` : '먼저 싸움을 걸지 않았어요'], learn: [b.tec > a.tec && b.tec - a.tec >= b.tecA - a.tecA - .5, b.tec > a.tec ? `새로 알아낸 것이 ${b.tec - a.tec}가지예요` : '새로 알아낸 것이 없어요'], trade: [b.fr > a.fr || b.fr > 1, b.fr ? `오가는 이웃이 ${b.fr}곳이에요` : '오가는 이웃이 없어요'], culture: [b.cul > a.cul && b.cul - a.cul >= (b.culA - a.culA) * .9, b.cul > a.cul ? `문화가 ${num(b.cul - a.cul)} 자랐어요` : '문화가 시들었어요'], war: [b.arm >= a.arm * .95, b.arm >= a.arm * .95 ? '군대가 이웃에 밀리지 않아요' : '이웃보다 군대가 약해졌어요'] }[g.w]; if (!R) return null; let w = ''; let z = null; if (!R[0]) try { z = ISLE.Events.willWhy?.(s, g.w, g.y, n.id); } catch (e) { } if (z && z.t) w = z.ev ? `${Y(z.y)}, ${z.ev} ${z.t}.` : z.t + '.'; else if (!R[0]) { const e = (s.log || []).filter(e => e.y >= g.y && e.n?.includes(n.id) && (g.w === 'peace' ? e.k === 'war' && e.n[0] === n.id : /역병|plague|흉년|famine|반란|rebel|분열|파산|나랏빚|지진|quake|화산|불$|battle|war|betray|멸망|fall/.test(e.k))).sort((a, b) => b.big - a.big || b.y - a.y)[0]; w = e ? `${Y(e.y)}, ${e.t}` : { culture: '이웃 나라들의 문화가 더 빨리 자랐어요.', learn: '이웃 나라들이 더 많이 알아냈어요.', grow: '빈 땅을 이웃이 먼저 차지했어요.', trade: '손을 잡은 이웃이 없었어요.', war: '이웃 군대가 더 빨리 늘었어요.' }[g.w] || ''; }
    return { ok: R[0], t: R[1], w: g.t, why: w };
  }
  function relayAdd() { // 대를 잇는 얼굴
    const n = nat(S().flags?.uiGap?.n), p = n && per(n.ruler); if (!p || !gapEl || gapEl.who === p.id) return; gapEl.who = p.id; gapEl.gen++; const L = gapEl.rel.querySelector('.line'); L.append(h('span', { cls: 'kin' }, face(p, 48), h('b', {}, p.name), h('small', {}, gapEl.gen === 1 ? '떠난 왕' : gapEl.gen - 1 + '대째'), h('small', { cls: 'aj' }, aj(p)))); L.scrollTo({ left: 9999, behavior: calm() ? 'auto' : 'smooth' });
  }
  function relayNote() { const k = willKept(), e = gapEl?.rel; if (!e) return; const l = S().log || [], m = S().flags?.uiGap?.n; let t = ''; for (let i = l.length - 1; i > l.length - 30 && i >= 0; i--) if (l[i].n?.includes(m)) { t = l[i].t; break; } e.querySelector('.tick').textContent = t; if (k) { const v = e.querySelector('.vow'); v.className = 'vow ' + (k.ok ? 'ok' : 'no'); v.replaceChildren(h('b', {}, k.ok ? '지키는 중' : '깨지는 중'), h('span', {}, k.t)); } }
  function gapOn() {
    const s = S(), n = nat(s.clock.focus) || me() || top(); gapFrom = s.clock.from ?? s.year; gapFast = false; closePanels(); wipe(E.chip); wipe(E.ban); wbOff(); warnQ = []; Sound.play('bell'); const w = lastWill || WN[s.clock.will] || '';
    if (!s.flags.uiGap || s.flags.uiGap.y !== gapFrom) s.flags.uiGap = { y: gapFrom, n: n.id, w: s.clock.will, t: w, a: gapStat(n) };
    const W = Math.ceil(innerWidth / 2); gapEl = h('div', { id: 'gap' }, h('canvas', { width: W, height: innerHeight < 700 ? 100 : 120 }), h('div', { cls: 'gt' }, h('b', { cls: 'num', id: 'gy' }), h('p', { id: 'gg' }), w ? h('p', { cls: 'will' }, `남긴 뜻: ${w}`) : null), h('button', { cls: 'btn', id: 'gskip', 'aria-label': '빨리 넘기기', on: () => { gapFast = true; } }, icon('fast3'), '넘기기'));
    hillKey(n.era); gapEl.t0 = s.clock.left || 40; E.hud.append(gapEl); gapEl.style.top = E.top.offsetHeight + 3 + 'px'; gapEl.ph = 0; gapEl.gen = 0;
    gapEl.rel = h('div', { id: 'relay', cls: 'px' }, h('h3', {}, `${n.name}, 대를 잇는 얼굴`), h('div', { cls: 'line' }), h('p', { cls: 'vow' }), h('p', { cls: 'tick' })); E.low.insertBefore(gapEl.rel, E.four); document.body.classList.add('gap'); const old = (s.people || []).filter(p => p.nation === n.id && p.died != null && p.id !== n.ruler && p.died >= gapFrom - 1.5 && p.reign != null).sort((a, b) => b.died - a.died)[0]; if (old) { gapEl.who = old.id; gapEl.gen = 1; gapEl.rel.querySelector('.line').append(h('span', { cls: 'kin' }, face(old, 48), h('b', {}, old.name), h('small', {}, '떠난 왕'), h('small', { cls: 'aj' }, aj(old)))); } relayAdd(); relayNote(); hud(); place();
  }
  // 세월 풍경: 같은 언덕 다섯 장(card_hill_a~e, 240×120을 꼭 2배로). 시대가 바뀌면 앞 그림 위로 다음 그림이 서서히
  const hillKey = e => { const k = 'card_hill_' + 'abccdde'[Math.max(0, Math.min(6, e | 0))]; getImg(k); return k; };
  function hills(x, W, H, dt) { // 그렸으면 true, 그림이 아직이면 false(옛 하늘을 씀)
    const g = gapEl, c = S().clock, k = hillKey((nat(S().flags?.uiGap?.n) || top()).era), im = n => ISLE.IMG?.[n]; if (!g.hill) { if (!im(k)) return false; g.hill = k; }
    if (k !== g.hill && !g.hill2 && im(k)) { g.hill2 = k; g.fade = 0; g.fadeT = Math.max(.6, Math.min(3, (c.left || 0) / 2.7 * .7)); }
    const put = (n, al) => { const i = im(n); if (!i) return; x.globalAlpha = al; const s0 = W <= 240 ? -Math.round((240 - W) * .6) : Math.round((W - 240) / 2); for (let j = -Math.ceil(Math.max(0, s0) / 240); s0 + j * 240 < W; j++) { x.save(); x.translate(s0 + j * 240 + (j % 2 ? 240 : 0), H - 120); if (j % 2) x.scale(-1, 1); x.drawImage(i, 0, 0); x.restore(); } x.globalAlpha = 1; };
    put(g.hill, 1); if (g.hill2) { g.fade += dt * (gapFast ? 3 : 1) / g.fadeT; put(g.hill2, Math.min(1, g.fade)); if (g.fade >= 1) { g.hill = g.hill2; g.hill2 = null; } } return true;
  }
  const gapOff = () => { if (!gapEl) return; wipe(gapEl.rel); wipe(gapEl); gapEl = null; document.body.classList.remove('gap'); if (mode === 'game') { hud(); place(); } };
  const GEN = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한', '열두', '열세', '열네', '열다섯'];
  function gapDraw(dt) {
    const s = S(), y = s.year; gapEl.ph += dt * (gapFast ? 3 : 1); const sy = gapEl.sy = gapEl.sy == null ? gapFrom : Math.min(y, gapEl.sy + (y - gapEl.sy) * Math.min(1, dt * 4)), g = Math.floor((sy - gapFrom) / 25), t = Y(sy);
    const gy = gapEl.querySelector('#gy'); if (gy.textContent !== t) { gy.textContent = t; const d = E.date.querySelector('b'); if (d) d.textContent = t; } const q = g < 1 ? '세월이 흘러가요' : `${GEN[g] || g} 대가 흘렀다`, gg = gapEl.querySelector('#gg'); if (gg.textContent !== q) gg.textContent = q;
    const c = gapEl.firstChild, x = c.x || (c.x = c.getContext('2d', { willReadFrequently: true })), W = c.width, H = c.height, a = gapEl.ph * 2.1, day = Math.sin(a), lit = Math.max(0, Math.min(1, day * .7 + .5)), mix = (p, r) => `rgb(${p.map((v, i) => Math.round(v + (r[i] - v) * lit))})`, R = (X, Y0, w, hh, col) => { x.fillStyle = col; x.fillRect(Math.round(X), Math.round(Y0), w, hh); };
    if (hills(x, W, H, dt)) { const dk = (1 - lit) * .55; x.fillStyle = `rgba(12,18,52,${dk.toFixed(3)})`; x.fillRect(0, 0, W, H); if (dk > .3) for (let i = 0; i < W / 6; i++) if ((i + (gapEl.ph * 3 | 0)) % 9) R((i * 53) % W, (i * 29) % 30, 1, 1, i % 3 ? '#c9cbe0' : '#fbf2d8'); return; }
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
    const d = eraQ; eraQ = null; const n = nat(d.nation); if (!n) return; closePanels(); if (gapEl) { gapEl.sy = S().year; gapDraw(0); } age7(d.era); Sound.play('era'); setTimeout(() => Sound.play('win'), 500); tune(); const sz = Math.min(innerWidth, 640), U = c => { let u = null; try { u = ISLE.ART.unit(c, d.era, n.color, { face: 3 }).idle[0]; } catch (e) { } if (!u) return blank(32, 32); return u.c || (u.getContext ? u : blank(32, 32)); }, bl = k => ISLE.IMG?.[`bld_${d.era}_${k}`] || art('city', [3, d.era, n.color, { specials: [], season: 'summer', seed: k }], 48, 48);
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
    const ageAt = y => { let e = 0; for (const a of s.ages || []) if (a.y <= y && a.e > e) e = a.e; return s.ages?.length ? e : eraOfYear(y); }, W = Math.min(innerWidth, 620) - 70, chArt = c => { const q = c.kind === 'picks' && (c.picks || []); return q && q.length ? [q[0].art || c.art, ageAt(q[0].y)] : [c.art, c.era]; }, pk = p => h('div', { cls: 'pk' }, p.art ? h('span', { cls: 'pa' }, picture(p.art, ageAt(p.y), 120, s.seed)) : null, h('div', { cls: 'pt' }, h('small', { cls: 'num' }, Y(p.y)), h('b', {}, p.t), h('p', { cls: 'pl' }, `‘${p.l}’`), h('p', {}, p.r), chs(p.ch)), (p.back || []).map(b => h('p', { cls: 'bk' }, h('b', {}, b.y > p.y ? `${Math.max(1, Math.round(b.y - p.y))}년 뒤` : '그 뒤'), ' ', b.t, chs(b.ch))));
    const page = c => P.push(Object.assign(() => [h('h2', {}, c.title || ''), h('p', { cls: 'years num' }, c.years || ''), c.art ? h('figure', {}, (([a, e]) => cardArt(a, W, e))(chArt(c))) : null, (c.big || []).length ? h('div', { cls: 'bigs' }, c.big.map(t => h('p', {}, t))) : null, (c.picks || []).length ? [c.kind === 'picks' ? null : h('h3', {}, '이때 내가 고른 일'), c.picks.map(pk)] : null, (c.lines || c.text || []).length ? h('div', { cls: 'lines' }, (c.lines || c.text).map(t => h('p', { cls: 'ln' }, typeof t === 'string' ? t : t.t))) : null], { era: chArt(c)[1] }));
    const ch = rp?.chapters || []; ch.filter(c => c.kind === 'picks' || c.kind === 'age' || !c.kind).forEach(page); data(); ch.filter(c => c.kind && c.kind !== 'picks' && c.kind !== 'age').forEach(page);
    const g = (s.people || []).filter(p => p.died != null && (p.nick || p.ruler) && (p.hist || []).length).sort((a, b) => b.hist.length - a.hist.length).slice(0, 8); if (g.length) P.push(() => [h('h2', {}, '기억할 사람들'), h('p', { cls: 'years' }, '지금 기록에 남은 이름'), g.map(p => h('div', { cls: 'item' }, face(p, 48), h('span', { cls: 'grow' }, h('b', {}, pname(p)), h('p', {}, `${nat(p.nation)?.name || ''}, ${age(p)}`), h('p', {}, p.hist[p.hist.length - 1].t))))]); if (ISLE.CultureUI?.page()) P.push(() => ISLE.CultureUI.page()); if (ISLE.Story?.best() && me()?.alive) P.push(() => ISLE.Story.page()); P.push(Object.assign(() => lastPage(rp?.last || {}), { era: 7 })); return P;
  }
  function lastPage(L) {
    const s = S(), w = me() || top() || s.nations[0], fell = me() && !me().alive, K = ['힘', '돈', '학문', '문화', '행복'], I = ['army', 'gold', 'know', 'culture', 'happy'], nk = String(L.nick || '이름을 기다리는 섬'), cutAt = nk.lastIndexOf(' ', nk.length - 3), kg = L.king, bt = L.betray, kp = kg && (per(kg.id) || { id: kg.id, name: kg.name, sex: kg.sex, face: kg.face, nation: kg.nation, house: null, trait: '침착', cls: 'melee', born: kg.y0 - 25, died: kg.y1, ruler: true });
    return [h('h2', {}, '이 섬이 남긴 이름'), h('div', { cls: 'award' }, cutAt > 0 ? h('small', {}, nk.slice(0, cutAt)) : null, h('b', {}, cutAt > 0 ? nk.slice(cutAt + 1) : nk)), h('div', { cls: 'scores' }, K.map((k, i) => { const v = endScore(w, k, fell); return h('div', { cls: 'sc seg10' }, icon(I[i]), h('span', {}, k), h('u', {}, Array.from({ length: 10 }, (_, q) => h('i', { cls: v >= q * 10 + 5 ? 'on' : '' }))), h('b', { cls: 'num' }, v)); })), h('p', { cls: 'muted sm' }, `${w.name}의 다섯 점수` + (fell ? ', 가장 좋았을 때' : '')),
      h('h3', {}, '가장 훌륭한 왕'), kg ? h('div', { cls: 'item' }, face(kp, 48), h('span', { cls: 'grow' }, h('b', {}, `${kg.title} ${kg.name}`), h('p', { cls: 'tx' }, kg.t))) : voidPic('crown', '아직 이름을 남긴 왕이 없어요.'),
      h('h3', {}, '가장 큰 배신'), bt ? h('div', { cls: 'item' }, icon('betray', 32), h('span', { cls: 'grow' }, h('b', {}, Y(bt.y)), h('p', { cls: 'tx' }, bt.t))) : h('p', { cls: 'note' }, '이 섬에서는 아무도 동맹을 저버리지 않았어요.'),
      h('button', { cls: 'btn green fill go', id: 'again', on: () => { const go = () => { wipe(E.book); E.book = null; pick(newSeed()); }; if (s.over) { remember(); const g = gid(s); store('isle_ui', null); go(); drop = g; } else { save(); fresh(go); } } }, icon('ship'), '다른 섬에 도전하기')];
  }
  function book() {
    closeSheet(); wipe(E.book); const P = pages(); let i = 0; const pg = h('div', { cls: 'page', tabindex: 0 }), no = h('span', { cls: 'num' }), pv = h('button', { cls: 'btn', id: 'bprev', on: () => go(-1) }, '앞 장'), nx = h('button', { cls: 'btn', id: 'bnext', on: () => go(1) }, '다음 장');
    const go = d => { i = Math.max(0, Math.min(P.length - 1, i + d)); if (d) Sound.play('page'); pg.className = 'page'; void pg.offsetWidth; if (d) pg.classList.add(d > 0 ? 'next' : 'prev'); const old = [...pg.childNodes]; pg.replaceChildren(); old.forEach(x => x.nodeType === 1 && wipe(x)); const ev = Math.max(0, Math.min(7, P[i].era ?? (i ? (me() || top())?.era ?? 0 : 0))); add(pg, [lateImg('page_top_' + ev, 'pgt'), i ? null : ISLE.QuestUI?.row(1), P[i](), i ? lateImg('page_foot_' + ev, 'pgf') : null]); pg.scrollTop = 0; requestAnimationFrame(() => E.book && more(pg, E.book)); no.textContent = `${i + 1} / ${P.length}`; pv.disabled = !i; nx.disabled = i === P.length - 1; };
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
    const s = S(), m = me(), w = backWay(), lord = s.cities.filter(c => c.origin === m.id && !c.ruined && c.nation >= 0 && c.nation !== m.id && nat(c.nation)?.alive).sort((a, b) => b.pop - a.pop)[0], by = lord && nat(lord.nation); /* 우리가 아니라 차지한 나라 */ Sound.play('lose'); Sound.music('hut'); const o = s.over;
    const pickN = () => screen('end', h('div', { cls: 'px' }, h('h2', {}, '어느 나라로 이어 할까요?'), h('div', { cls: 'natl' }, s.nations.filter(n => n.alive).sort((a, b) => b.land - a.land).map(n => link(emblem(n, 48), n.name, `${n.gov}, ${ISLE.ERAS[n.era]}, 사람 ${num(n.pop)}`, () => goOn(n.id), per(n.ruler) ? face(per(n.ruler), 48) : null))), h('button', { cls: 'btn pale fill', on: fallen }, '뒤로')));
    screen('end', h('div', { cls: 'px' }, show(art('card', ['exile', m.era, s.seed], 240, 120, '#3b7f86'), 240, 'ctr'), h('h2', {}, `${J(m.name, '이', '가')} 무너졌어요`), h('p', { cls: 'lead' }, `${Y(o?.year ?? s.year)}, ${m.born != null ? `${Math.max(1, Math.round((o?.year ?? s.year) - m.born))}년을 이어 온 나라였어요. ` : ''}${by ? `옛 도시에는 ${by.name}의 깃발이 걸렸어요.` : '옛 도시는 빈터로 남았어요.'}`),
      h('div', { cls: 'stack', css: 'margin-top:14px' }, h('button', { cls: 'btn main tall', id: 'fback', disabled: !w || !!w.no, on: () => { let id = -1; const e = nat(w.from), lead = w.lead; try { ISLE.World.withR(s, R => { id = ISLE.World.splitNation(s, w.from, w.ids, { how: 'revive', why: `${J(lead.name, '이', '가')} 옛 깃발을 들고 ${J(w.city.name, '으로', '로')} 돌아왔다`, ruler: lead.id, R }); if (id >= 0) { delete lead.exile; ISLE.People.newNation?.(s, id, R, lead.id); } }); } catch (x) { console.error('되찾기', x); } if (id < 0) return toast('아직 때가 아니에요. 다른 길을 골라 주세요.'); goOn(id); toast(`${J(w.city.name, '을', '를')} 되찾았어요. ${J(e.name, '이', '가')} 노려보고 있어요.`); } }, w && w.lead ? face(w.lead, 48) : icon('flag', 32), h('span', { cls: 'grow' }, '망명 가문으로 되찾기', h('small', {}, w && w.no ? w.no : `${w.lead.name}, ${aj(w.lead)}, ${w.city.name}에서 다시 시작`))),
        h('button', { cls: 'btn blue tall', id: 'fother', on: pickN }, icon('flag', 32), h('span', { cls: 'grow' }, '다른 나라로 이어 하기', h('small', {}, '이 섬의 이야기를 다른 왕으로'))), h('button', { cls: 'btn tall', id: 'fbook', on: () => finale() }, icon('book', 32), h('span', { cls: 'grow' }, '역사책 보고 끝내기', h('small', {}, '우리가 남긴 것과 점수'))))));
  }
  function hills(w) { // 같은 언덕이 천막에서 도시까지 자람. 마지막 그림에서 멈춤
    const Lk = ['a', 'b', 'c', 'd', 'e'].map(k => 'card_hill_' + k), box = h('div', { cls: 'hills' }, h('span', { cls: 'hp' }), h('div', { cls: 'hd5' }, Lk.map(() => h('i')))), put = i => { if (!box.isConnected) return; const im = ISLE.IMG[Lk[i]]; if (im) { fill(box.firstChild, show(im, w)); [...box.lastChild.children].forEach((e, j) => e.classList.toggle('on', j <= i)); } if (i < 4) setTimeout(() => put(i + 1), 1100); };
    if (!Lk.every(k => names().has(k))) return null; Promise.all(Lk.map(getImg)).then(() => put(calm() ? 4 : 0)); return box;
  }
  function curtain(f) { // 2030년 마무리 장면
    const n = me() || top(), pk = (f.picks || []).slice(0, 3); Sound.play('bell'); Sound.music('lights'); const qi = S().flags?.quest && S().player >= 0 && (() => { try { return ISLE.Quest?.info(S()); } catch (e) { return null; } })(), qn = qi && 'card_ask' + qi.k + ((qi.work?.n ?? qi.got) >= 10 ? 'full' : 'part'); /* 첫 왕의 물음에 온 답 */ screen('end', h('div', { cls: 'px' }, qn && names().has(qn) ? filePic(qn, Math.min(innerWidth - 70, 380)) : picture(f.art || 'camp', f.era ?? (n ? n.era : 6), Math.min(innerWidth - 70, 380), 1), h('h2', {}, f.title || '여기까지 왔어요'), [].concat(f.text || []).map(t => h('p', { cls: 'fin' }, t)), me()?.alive === false ? null : hills(Math.min(innerWidth - 70, 380)), pk.map(p => typeof p === 'string' ? h('p', { cls: 'fin' }, p) : h('div', { cls: 'item' }, p.art ? picture(p.art, p.era ?? eraOfYear(p.y), 120, 1) : null, h('span', { cls: 'grow' }, h('p', {}, (p.y != null ? Y(p.y) : '') + (p.t && p.pick ? ', ' + p.t : '')), h('b', {}, p.pick || p.l || p.t || ''), p.r ? h('p', {}, p.r) : null))), h('button', { cls: 'btn main fill go', id: 'fin', on: finale }, '우리가 남긴 것 보기')));
  }
  function end() { closeAll(); let f = null; if (S().over?.kind === 'end') try { f = (ISLE.Events?.finale || ISLE.events?.finale)?.(S()); } catch (e) { console.warn('마무리', e.message); } if (f && f.title) return curtain(f); S().over?.kind === 'fall' && me() ? fallen() : finale(); }
  const NTH = ['', '첫 번째', '두 번째', '세 번째', '네 번째', '다섯 번째', '여섯 번째', '일곱 번째', '여덟 번째'];
  function finale() {
    save(); remember();
    closeAll(); const s = S(), m = me(), o = s.over, fell = m && !m.alive, l = s.nations.filter(n => n.alive), sc = n => Object.values(n.score || {}).reduce((a, b) => a + (+b || 0), 0), w = m || l.slice().sort((a, b) => sc(b) - sc(a))[0] || s.nations[0], K = ['힘', '돈', '학문', '문화', '행복'], I = ['army', 'gold', 'know', 'culture', 'happy']; const mx = 100;
    const rk = l.slice().sort((a, b) => sc(b) - sc(a)), pos = m ? rk.indexOf(m) + 1 : 0, r = per(w.ruler); Sound.play('bell'); Sound.music('hut');
    const best = k => s.nations.slice().sort((a, b) => (b.score?.[k] || 0) - (a.score?.[k] || 0))[0];
    screen('end', h('div', { cls: 'px' }, names().has('card_hearth0') ? hearth(w.era, Math.min(innerWidth - 70, 380)) : null, r ? face(r, 72) : emblem(w, 72), h('h2', {}, m && !m.alive ? `${m.name}의 이야기가 끝났어요` : o?.year >= ISLE.END - 1 ? `${Y(o.year)}, 여기까지 왔어요` : '섬이 조용해졌어요'), h('p', { cls: 'lead' }, m ? m.alive ? `${rk.length}나라 가운데 ${NTH[pos] || pos + '번째'}로 빛났어요. 걸어온 길이 모두 책에 남았어요.` : `${Y(o?.year ?? s.year)}, 이름은 사라졌지만 책에는 남았어요.` : `가장 빛난 나라는 ${w.name}예요.`.replace(w.name + '예요', J(w.name, '이에요', '예요'))),
      h('h3', {}, m ? '우리가 남긴 것' : `${w.name}의 발자취`), h('div', { cls: 'scores' }, K.map((k, i) => { const v = endScore(w, k, fell); return h('div', { cls: 'sc' }, icon(I[i]), h('span', {}, k), h('u', {}, h('i', { css: `width:${Math.max(2, v / mx * 100)}%` })), h('b', { cls: 'num' }, num(v)), h('small', {}, fell ? '가장 좋았을 때' : best(k) === w ? '섬에서 으뜸' : `으뜸 ${best(k).name}`)); })), h('div', { cls: 'stack', css: 'margin-top:16px' }, h('button', { cls: 'btn main', id: 'ebook', on: book }, icon('book'), '역사책 읽기'), h('div', { cls: 'cmds' }, h('button', { cls: 'btn pale', id: 'elook', on: () => { closeScreen(); if (s.over?.kind === 'fall' && ISLE.World.watch) { ISLE.World.watch(); play(true); } else { lookAfter = true; toast('섬을 둘러보세요. 설정에서 처음 화면으로 나갈 수 있어요.'); } } }, o?.kind === 'fall' && ISLE.World.watch ? '남은 섬 구경' : '섬 둘러보기'), h('button', { cls: 'btn', id: 'enew', on: () => { const g = gid(s); store('isle_ui', null); SV()?.remove(g).catch(() => { }); title(); } }, '새 섬')))));
  }

  /* ───────── 고리 ───────── */
  let savedOk = true, memSave = null;
  function saveTell(ok) { if (ok === savedOk) return; savedOk = ok; setTimeout(() => toast(ok ? '이제 저장돼요.' : '저장이 안 됐어요. 폰 빈자리를 확인해 주세요.', ok ? '' : 'badt'), 0); } // 바뀔 때 한 번만 알림
  function save() { if (mode !== 'game' || !S()) return; noteBest(); try { const l = ISLE.Events.getSeen?.(S()); if (Array.isArray(l)) store('isle_seen_cards', JSON.stringify(l)); } catch (e) { console.warn('지난 판 기억', e.message); } try { const x = ISLE.World.save(); const m = me(); saveTell(typeof x === 'string' && store('isle_save', x) !== null); store('isle_ui', JSON.stringify({ name: m ? m.name : '', year: S().year, at: Date.now(), g: gid(S()) })); if (typeof x === 'string' && !S().over && !inGap() && S().player >= 0) ISLE.Saves?.note(x, { S: S(), g: gid(S()), year: S().year, era: m ? m.era : 0, name: m ? m.name : '' }); } catch (e) { console.warn('저장', e.message); saveTell(false); } lastSave = performance.now(); }
  UI.save = save; UI.pump = () => pump(); UI.fight = q => fight(q, S().player === q.att ? 'att' : 'def', false); /* campaign_ui.js */
  const inGap = () => S().clock?.mode === 'gap' || !!S().clock?.hold; // hold: 세월 도중 큰 싸움에서 잠깐 멈춤
  const busy = () => !!(E.modal || ISLE.Under?.isOpen() || E.era || E.book || ISLE.CultureUI?.isOpen() || ISLE.SortieUI?.isOpen() || ISLE.LateUI?.isOpen() || ISLE.CampaignUI?.isOpen() || ISLE.BattleView?.isOpen?.());
  const held = () => !!(dk || E.sheet || busy() || ISLE.QolUI?.hold?.()); // 창·카드·판이 떠 있으면 시간도 멈춤
  function pump() {
    if (mode !== 'game' || held() || E.screen) return; const s = S();
    if (s.clock?.mode === 'gap' && !s.pending?.[0]?.pass) return; if (s.pending?.[0]?.pass) return card(s.pending[0]); if (recapDue && s.clock?.recap?.length) return recap(); if (s.battles?.length) return ISLE.CampaignUI?.gather() ? void 0 : battle(s.battles[0]); if (s.pending?.length) return s.pending[0].opts?.length ? card(s.pending[0]) : void s.pending.shift(); if (s.over && !lookAfter) return end(); const o = s.player >= 0 && !E.sheet && offers()[0]; if (o && nat(o.from)) return offer(o); const cp = s.player >= 0 && !E.sheet && newCap(); if (cp) return captive(cp);
  }
  function tune() { if (mode !== 'game') return; const n = me() || top(); if (n) Sound.music(n.era < 2 ? 'hut' : n.era < 3 ? 'castle' : n.era < 5 ? 'steam' : 'lights'); }
  function grade(n, k) { const v = +n?.score?.[k] || 0; if (k === '행복') return Math.round(v); const o = Math.max(0, ...S().nations.filter(x => x.alive && x !== n).map(x => +x.score?.[k] || 0)); return Math.round(v >= 100 ? 70 + 28 * Math.max(0, 1 - o / 100) : v * .7); }
  const endScore = (n, k, fell) => Math.min(100, Math.round(fell ? +S().flags?.uiBest?.[k] || 0 : grade(n, k))); // 마지막 점수판과 역사책이 같이 씀
  function noteBest() { const s = S(), m = me(); if (!m || !m.alive || !s.flags) return; const b = s.flags.uiBest = s.flags.uiBest || {}; for (const k in m.score) b[k] = Math.max(b[k] || 0, grade(m, k)); }
  function tick() {
    const s = S(), was = s.clock?.mode; let ok; inTick = true; try { ok = ISLE.World.step(); } catch (e) { console.error('흐름', e); setSpeed(0); toast('흐름이 잠시 멈췄어요. 저장된 곳부터 이어 할 수 있어요.'); return false; }
    inTick = false; if (s.tick % 4 === 0) { noteBest(); wishNow(true); } if (gapEl) { relayAdd(); if (s.tick % 4 === 0) relayNote(); }
    if (was === 'gap' && !inGap()) { recapDue = true; } hud(); banner(); if (!held() && s.player >= 0 && s.clock?.mode !== 'gap' && (offers().length || newCap())) pump(); if (s.tick % 8 === 0 && !E.modal) tune(); return ok;
  }
  // 손가락으로 지도를 끄는 동안은 시간 셈을 잠깐 미룸(한 번 셈에 화면이 덜컥하지 않게). 오래 끌어도 1.5초 넘게는 안 미룸
  let dragAt = -1e9, dragWait = 0; mapEl.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') dragAt = performance.now(); }, { passive: true }); const dragging = dt => { if (performance.now() - dragAt > 90) { dragWait = 0; return false; } if ((dragWait += dt) > 1.5) { dragWait = 0; return false; } return true; };
  function frame(t) {
    requestAnimationFrame(frame); wakeTick(performance.now()); const dt = Math.min(.1, (t - lastT) / 1000 || 0); lastT = t; if (!S() || document.hidden) return;
    if (!ISLE.BattleView?.isOpen?.() && !E.book) ISLE.MapView?.draw?.(mode !== 'game' || speed && !held() ? dt * (mode === 'game' && S().clock?.mode !== 'gap' ? Math.min(2, speed || 1) : 1) : 0);
    if (mode !== 'game') return; eraPics(); ringAt(); hand(t); const gap = inGap(); if (gap && !gapEl) gapOn(); if (!gap && gapEl && !E.modal) gapOff();
    if (eraQ && !held() && !E.screen) return eraShow();
    if (sk && held()) skirmTick(0); if (wb && (held() || E.screen || sk)) warnTick(0); if (held() || E.screen) return; if (S().battles?.length || S().pending?.[0]?.pass || (!gap && (S().pending?.length || recapDue)) || (S().over && !lookAfter)) return pump();
    skirmTick(dt); if (S().over) return; warnTick(dt); if (gap && gapEl) gapDraw(speed ? dt : 0); if (speed) { acc += dt * (gap ? (gapFast ? 14 : 2.7) : speed / ISLE.seasonSec(S())); let g = 0; if (acc >= 1 && !gap && dragging(dt)) acc = Math.min(acc, 2); else while (acc >= 1 && g++ < 2) { acc -= 1; tick(); if (S().pending?.length || S().battles?.length || S().over) { acc = 0; break; } } if (acc > 1 && !(performance.now() - dragAt < 90)) acc = 1; }
    if (t - lastSave > 5000) save();
  }
  ISLE.on('era-gap-end', () => { if (mode === 'game') recapDue = true; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); Sound.sleep(); } else { lastT = performance.now(); Sound.wake(); } });
  addEventListener('pagehide', save); addEventListener('pointerdown', () => { down = true; if (store('isle_sound') === '1' && !Sound.on) Sound.set(true); }, true); ['pointerup', 'pointercancel'].forEach(e => addEventListener(e, () => { setTimeout(() => { down = false; }, 60); }, true));
  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(place, 80); });
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.key === 'Escape') { if (E.book) E.book.querySelector('#bclose').click(); else if (E.sheet) closeSheet(); else closeDock(); } if (mode !== 'game' || e.target.tagName === 'BUTTON' && e.key === ' ') return; if (e.key === ' ') { e.preventDefault(); setSpeed(speed ? 0 : last1); } else if ('124'.includes(e.key)) setSpeed(+e.key); if (E.book && e.key === 'ArrowRight') E.book.querySelector('#bnext').click(); if (E.book && e.key === 'ArrowLeft') E.book.querySelector('#bprev').click(); });

  UI.go = goWarn;
  UI.debug = {
    load(t) { memSave = t; return resume(); }, wishNow, remember, rise: riseAt, emit: (k, d) => ISLE.emit(k, d), story: id => { town(id); sub('story', id); }, idle() { touchAt = -1e9; }, awake: () => !!wake, look: () => { look(true); return warns; }, warn(w) { const k = inTick; inTick = true; ISLE.emit('warn', w); inTick = k; }, strike(id, c) { set({ k: 'aim', id }); strike(c); },
    era(e) { eraQ = { nation: (me() || top()).id, era: e }; }, sign, willKept,
    start(seed, player = 0) { closeScreen(); make(seed); begin(player); return S().seed; }, speed(n) { speed = n; setSpeed(n); }, fast(n) { quick(n); if (E.modal && mode === 'game') closeModal(); recapDue = false; hud(); gapOff(); ISLE.MapView?.setState?.(S()); return S().year; },
    clear() { closeAll(); recapDue = false; hud(); pump(); }, raw(n) { for (let i = 0; i < n; i++) { if (S().pending?.length || S().battles?.length || S().over) break; tick(); } return S().year; }, open(k, a) { closeSheet(); open({ more: vMore, path: vPath, people: vPeople, person: vPerson, house: vHouse, past: vPast, out: vOut, set: vSet }[k], a); }, mode(k, a) { closePanels(); k && choose(k, a); }, town, dock: () => dk && Object.assign({}, dk, { on: dk.on && [...dk.on] }), held, close: closePanels, book, end, pump, title
  };
  UI.start = function (d0) { memSave = d0?.play && d0.save || null;
    uiEl.append(E.toasts = h('div', { id: 'toasts' })); try { ISLE.MapView?.init?.(mapEl); ISLE.MapView?.onTap?.(tap); } catch (e) { console.error('지도', e); }
    if ((store2('isle_playing') === '1' && hasSave()) || memSave) whenReady(() => { if (!resume()) title(); }); else title(); requestAnimationFrame(frame);
  };
  function boot() { // 그림과 이전 판의 상태를 읽고 시작. 늦으면 그대로 시작
    try { navigator.storage?.persist?.()?.catch?.(() => { }); } catch (e) { } // 폰에 "이 섬은 지우지 말아 줘"라고 한 번 부탁
    const hot = window.claude?.hot; let on = false, d0 = {}, im = false, ho = !hot?.ready; const go = f => { if (on || !(f || im && ho)) return; on = true; E.wait?.remove();
      if (d0.play) { if (d0.save) store('isle_save', d0.save); if (d0.ui) store('isle_ui', d0.ui); if (hasSave()) store2('isle_playing', '1') } UI.start(d0); };
    if (hot) { try { hot.snapshot?.(() => { if (mode !== 'game') return { play: false }; save(); return { play: true, speed, save: savedOk ? null : ISLE.World.save(), ui: store('isle_ui') }; }); } catch (e) { console.warn('이어짐', e.message); } if (hot.ready) try { hot.ready(d => { d0 = d || {}; ho = true; go(); }); } catch (e) { ho = true; } else d0 = hot.data || {}; }
    getImg('card_camp').catch(() => { }); /* 첫 이야기 그림은 맨 먼저 청하고, 첫 화면은 이것을 안 기다림 */ let p; try { p = ISLE.loadImages?.(); } catch (e) { console.warn('그림', e.message); } if (p && p.then) { uiEl.append(E.wait = h('div', { cls: 'screen load' }, h('p', {}, '안개가 걷히고 있어요'))); const f = () => { im = true; go(); }; p.then(f, f); } else im = true; setTimeout(() => go(true), 9000); go();
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', boot); else boot();
})();