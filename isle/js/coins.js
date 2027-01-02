// 재화는 글자 대신 그림으로(광수 01-02 15:28): "돈 2" → 금화 그림 2, "식량 228" → 밀 그림 228, "나무 3" → 나무 그림 3. ui.js 뒤에 읽음
//  판이 그려지면 글을 훑어 [이름 숫자] 꼴만 바꿈. 낱말은 그림 안에 숨겨 두어 읽어 주는 기능과 찾기는 그대로. 역사책과 긴 이야기는 글 그대로. 끄기: ISLE.COINS = false
(function () {
  'use strict'; if (typeof document === 'undefined') return; const ISLE = window.ISLE, on = () => ISLE.COINS !== false;
  const BASE = { '돈': 'gold', '식량': 'food' }, SIGN = { '행복': 'happy', '군사': 'army', '배움': 'know', '문화': 'culture' }; // SIGN 은 +3, −2 처럼 늘고 줄 때만
  const SKIP = '#m5,#sw5,.rz,#book,.kv,#toasts .ev,#title,script,style,textarea,input,.say,.cd-t'; let M = null, RX = null, url = {};
  function names() { if (M) return M; const K = ISLE.Mines && ISLE.Mines.KIND; M = {}; if (K) for (const k in K) M[K[k][0]] = k; const l = Object.keys(M).concat(Object.keys(BASE)).sort((a, b) => b.length - a.length).join('|'), n = '(?=(?:약 )?[+−-]?\\d)'; RX = new RegExp(`(^|[\\s·(,:→/])(?:(${l}) ${n}|(${Object.keys(SIGN).join('|')}) (?=(?:약 )?[+−]\\d))`); return M; }
  function pic(w) { const b = BASE[w] || SIGN[w], e = document.createElement('i'); e.className = 'rz' + (b ? ' rz-' + b : ''); e.textContent = w + ' '; if (b) return e; const k = M[w]; if (!url[k]) { const im = ISLE.IMG && (ISLE.IMG['node_' + k] || ISLE.IMG['mine_i_' + k]); if (!im || !im.width) return null; const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); url[k] = `url(${c.toDataURL()})`; } e.style.backgroundImage = url[k]; return e; }
  const made = new WeakMap(); // 글 마디 → 앞에 붙인 그림
  function one(n) {
    let p = n.parentElement; if (!p || !/\d/.test(n.data) || p.closest(SKIP)) return; const old = made.get(n); let m = RX.exec(n.data); if (!m) return; if (n.data.length > 60 && !p.closest('button')) return; if (old) { for (const e of old) e.remove(); made.delete(n); }
    if (/flex|grid/.test(getComputedStyle(p).display)) { const s = document.createElement('span'); s.className = 'rzw'; n.before(s); s.append(n); p = s; }
    const l = []; for (let g = 0; g < 6 && m; g++) { const w = m[2] || m[3], e = pic(w); if (!e) break; const at = m.index + m[1].length, t = document.createTextNode(n.data.slice(0, at)); n.before(t, e); l.push(t, e); n.data = n.data.slice(at + w.length + 1); m = RX.exec(n.data); } if (l.length) made.set(n, l);
  }
  function scan(r) { if (r.nodeType === 3) return one(r); if (r.nodeType !== 1 || r.matches('canvas,.rz') || r.closest(SKIP)) return; const T = document.createTreeWalker(r, NodeFilter.SHOW_TEXT), l = []; while (T.nextNode()) l.push(T.currentNode); l.forEach(one); }
  function start() { if (!document.body || !ISLE.UI) return setTimeout(start, 200); names(); same(); try { const q = document.createElement('style'); q.textContent = ['know', 'culture'].map(k => `.rz-${k}{background-image:url(${ISLE.ART.icon(k, 16).toDataURL()})}`).join(''); document.head.append(q); } catch (e) { } // 문화 그림은 맨 위 줄과 같은 것(광수 01-02 18:34)
    new MutationObserver(l => { if (!on()) return; for (const m of l) { if (m.type === 'characterData') { if (m.target.isConnected) one(m.target); } else for (const n of m.addedNodes) if (n.isConnected) scan(n); } }).observe(document.body, { childList: true, subtree: true, characterData: true }); if (on()) scan(document.body); }
  // 다른 곳에 그려 쓰는 돈·식량 그림도 같은 금화·밀로: 작은 밑그림을 한 번 만들어 그림 부르는 곳을 감쌈
  function same() { const A = ISLE.ART, old = A && A.icon; if (!old || A.coined) return; A.coined = true; const got = {}; for (const k of ['gold', 'food']) { const t = document.createElement('i'); t.className = 'rz rz-' + k; t.style.cssText = 'position:absolute;left:-99px'; document.body.append(t); const u = /url\("?(data:[^")]+)/.exec(getComputedStyle(t).backgroundImage); t.remove(); if (!u) continue; const im = new Image(); im.onload = () => { got[k] = im; }; im.src = u[1]; }
    const mk = {}; A.icon = (n, z = 16) => { const im = on() && got[n]; if (!im) return old(n, z); const key = n + z; if (!mk[key]) { const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }) /* 그래픽 칩에 두면 폰이 비울 때 그림이 통째로 사라짐 */; c.width = c.height = z; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, z, z); mk[key] = c; } return mk[key]; }; }
  start(); ISLE.Coins = { scan, names };
})();
