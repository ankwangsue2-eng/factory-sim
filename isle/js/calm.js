// 차분한 색과 쉬운 말(스위치 ISLE.CALM, false 면 옛 모습). 색은 calm.css, 자리는 menu4.js, 여기는 켜고 끄기와 말 바꾸기. 까닭: meet/메뉴쉽게/색회의.md
// 말은 창에 막 그려진 글만 바꿈: 셈·저장·역사책·카드 이야기는 그대로. 새 창을 더하면 ROOT 에 넣음
(function () {
  'use strict';
  if (typeof document === 'undefined') return; const ISLE = window.ISLE; if (ISLE.CALM == null) ISLE.CALM = true;
  const ROOT = '#dock,#ring,#cv,#m4bar,.uwin,.smw,.ld-f,.ld-top,.ld-s,#modal.sure1,#wtip,.wtip,#mpick,#qpick,#sheet,#toasts,#qchip,#hand,#qtodo';
  const J = { 은: ['은', '는'], 는: ['은', '는'], 이: ['이', '가'], 가: ['이', '가'], 을: ['을', '를'], 를: ['을', '를'], 과: ['과', '와'], 와: ['과', '와'], 으로: ['으로', '로'], 로: ['으로', '로'], 이에요: ['이에요', '예요'], 예요: ['이에요', '예요'] };
  const fix = (w, j) => { if (!j) return w; const c = (w.charCodeAt(w.length - 1) - 0xAC00) % 28; return w + J[j][c && !(c === 8 && /로$/.test(j)) ? 0 : 1]; };
  const N = [['정찰', '살피기'], ['동맹', '친구 나라'], ['교역', '장사'], ['혼인', '결혼'], ['속국', '부하 나라'], ['솜씨', '실력']].map(([a, b]) => [new RegExp(a + '(이에요|예요|으로|[은는이가을를과와로](?![가-힣]))?', 'g'), (m, j) => fix(b, j)]);
  const T = [[/정찰하지/g, '살피지'], [/정찰해/g, '살펴'], [/정찰하/g, '살피'],[/정찰했/g, '살폈'], [/정찰한/g, '살핀'], [/정찰할/g, '살필'], [/사절(?=을|\s*보내|\s*$|\s*\()/g, '선물'], [/속국 삼기/g, '부하 나라 삼기'], [/동맹이 끊/g, '친구 사이가 끊'], [/거절할 수 있어요/g, '거절할 수도 있어요'], [/저절로 뽑기/g, '알아서 뽑기'], [/막는 법/g, '지키는 법'], [/병사 옮기기/g, '병사 이동'], [/국경 성벽/g, '국경 마을 성벽'], [/성벽 올리기/g, '성벽 쌓기'], [/알맞게 모두 갖추기/g, '모두 세게 만들기'], [/([가-힣]+) 없어 비쌈/g, (m, w) => fix(w, '이') + ' 없어 비싸요'], [/([\d,만.]+) 모자람/g, '$1 모자라요'], [/마을 마음/g, '마을 기분'], [/ 마음 (?=\d)/g, ' 기분 '], [/밑천 [\d,]+ · (.+) 시대를 기다려요/g, '$1 시대에 더 커져요'], [/미리 쌓은 밑천에서/g, '미리 쌓은 만큼에서'], [/동맹은 (\+?\d+)부터/g, '$1부터 친구'], ...N];
  const KEY = /사절|정찰|동맹|교역|혼인|속국|솜씨|거절할|저절로|막는 법|옮기기|국경 성벽|올리기|알맞게|비쌈|모자람|마음 |마을 마음|밑천/;
  const say = ISLE.calmSay = t => { if (!KEY.test(t)) return t; for (const [a, b] of T) t = t.replace(a, b); return t; };
  const one = n => { if (KEY.test(n.data)) { const t = say(n.data); if (t !== n.data) n.data = t; } };
  const walk = n => { if (n.nodeType === 1) { const l = n.matches('.lack') ? [n] : n.querySelectorAll('.lack'); for (const e of l) if (e.textContent === '모자라요') e.textContent = '추천'; } if (n.nodeType === 3) return one(n); if (n.nodeType !== 1 || !KEY.test(n.textContent)) return; const w = document.createTreeWalker(n, 4); while (w.nextNode()) one(w.currentNode); };
  const on = () => ISLE.CALM === true && document.body.classList.contains('calm');
  let was = false; setInterval(() => { const v = on(); if (v && !was) document.querySelectorAll(ROOT).forEach(walk); was = v; }, 300); // 켜지기 전에 그려진 글도
  new MutationObserver(l => { if (!on()) return; for (const m of l) { const p = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (m.type === 'characterData') { if (KEY.test(m.target.data) && p && p.closest(ROOT)) one(m.target); continue; } if (!m.addedNodes.length) continue; const inn = p && p.closest(ROOT); for (const n of m.addedNodes) { if (inn) walk(n); else if (n.nodeType === 1) { if (n.matches(ROOT)) walk(n); else if (n.firstElementChild) for (const e of n.querySelectorAll(ROOT)) walk(e); } if (n.nodeType === 1 && n.id === 'modal') { const y = n.querySelector('#yes'); if (y && /깨|친다|치기|공격/.test(y.textContent)) y.classList.add('atk'); } } } }).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
