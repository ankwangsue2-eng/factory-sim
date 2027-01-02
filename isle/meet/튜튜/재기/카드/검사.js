// node 검사.js  → 모양·열쇠·글 길이·겹침·낱말 검사 + 카드마다 양쪽을 진짜 게임에서 골라 봄(Events.force → Events.choose)
const { s, load } = require('./공통'), I = load(), V = I.Events, all = I.EV_RAW, bad = [], warn = [];
const raw = all.filter(Array.isArray), mine = raw.filter(c => /^pw_\d_/.test(c[0])), old = raw.filter(c => !/^pw_\d_/.test(c[0]));
const q28 = raw.filter(c => /^(pq|sm)_\d_/.test(c[0]) && I.EV_QUIET.has(c[0])), err = (id, t) => bad.push(id + ': ' + t);
// 1 등록·이름
if (mine.length !== 140) err('모두', '장수 ' + mine.length); for (let e = 0; e < 7; e++) if (mine.filter(c => c[1] === e && c[2] === e).length !== 20) err('시대' + e, '스무 장이 아님');
if (I.EV_QUIET.size !== q28.length + 140) err('EV_QUIET', I.EV_QUIET.size + ' ' + q28.length);
const ids = {}; all.forEach(c => { const id = Array.isArray(c) ? c[0] : c.id; ids[id] = (ids[id] || 0) + 1; }); mine.forEach(c => ids[c[0]] > 1 && err(c[0], 'id 겹침')); 
mine.forEach(c => { if (raw.filter(o => o[8] === c[8]).length > 1) err(c[0], '제목 겹침 ' + c[8]); if (!V.card(c[0])) err(c[0], '등록 안 됨'); });
// 2 아는 열쇠만
const NEED = ['', '이웃', '항구'], RES = ['민심', '돈', '식량', '군대', '학문', '문화', '단결', '인구', '이웃', '모두'], tags = new Set(old.map(c => c[3])), W = ['이름', '이름2', '님', '왕', '도읍', '이웃', '이웃왕'], JO = ['이', '은', '을', '과', '만', '도', '에게', '의'];
const ART = {}, at = (a, e) => { const l = a.split('|'); let r = l[0]; l.slice(1).forEach(z => { const [k, v] = z.split(':'); if (e >= +k) r = v; }); return r; };
old.forEach(c => { for (let e = c[1]; e <= c[2]; e++) ART[at(c[4], e) + '@' + e] = 1; }); Object.keys(I.EV_ART || {}).forEach(id => { const c = old.find(o => o[0] === id); if (c) for (let e = c[1]; e <= c[2]; e++) ART[at(I.EV_ART[id], e) + '@' + e] = 1; }); Object.values(I.EV_ART_MORE || {}).forEach(l => l.forEach(([k, a, b]) => { for (let e = a; e <= b; e++) ART[k.replace('#', e) + '@' + e] = 1; }));
for (const c of mine) {
  const [id, e, , tag, art, w, need, cond, title, text, opts] = c; if (c.length !== q28[0].length || w !== 8 || typeof cond !== 'function') err(id, '모양');
  if (!tags.has(tag)) err(id, '모르는 갈래 ' + tag); if (!NEED.includes(need)) err(id, '모르는 필요 ' + need); if (!ART[at(art, e) + '@' + e]) err(id, `그 시대에 쓰인 적 없는 그림 ${at(art, e)}@${e}`);
  if (opts.length !== 2) err(id, '고르기 둘이 아님'); const str = JSON.stringify([title, text, opts]);
  for (const m of str.matchAll(/\{([^}.]+)(?:\.([^}]+))?\}/g)) { if (!W.includes(m[1])) err(id, '모르는 낱말 ' + m[0]); if (m[2] && !JO.includes(m[2])) err(id, '모르는 조사 ' + m[0]); }
  if (/\{이웃/.test(str) !== (need === '이웃') || /이웃[+-]/.test(str) && need !== '이웃') err(id, '이웃이 필요 칸과 안 맞음');
  let laters = 0;
  opts.forEach(o => {
    const fx = V.parse(o[1]); if (fx.length !== 2 || fx.some(z => !RES.includes(z.k) || Math.abs(z.v) !== 1)) err(id, '효과 ' + o[1]); if (fx[0].v !== 1 || fx[1].v !== -1) err(id, '얻고 잃음 ' + o[1]); if (fx.some(z => z.v < 0 && /이웃|군대|모두|인구/.test(z.k))) err(id, '안 쓰기로 한 잃음 ' + o[1]);
    o.slice(3).forEach(a => { laters++; if (a[0] !== 'n' || a[1] !== 2 || a[2] !== 9) err(id, '뒷일 모양'); const [sh, lo] = a[3].split('|'); if (!lo || !/요$/.test(sh) || /\{/.test(sh)) err(id, '짧은 글 ' + sh); if (!/[다]\.$/.test(lo)) err(id, '긴 글 끝 ' + lo); const z = V.parse(a[4]); if (z.length !== 1 || z[0].v !== 1 || !RES.includes(z[0].k)) err(id, '뒷일 효과 ' + a[4]); });
    if (/[.]$/.test(o[0]) || !/[.?]$/.test(o[2])) err(id, '끝 글자');
  });
  if (!laters) err(id, '뒷일이 하나도 없음'); if (!/[.]$/.test(text)) err(id, '글 끝');
}
// 3 길이: 자료 28 과 온 카드의 범위
const R = { 제목: c => [c[8]], 글: c => [c[9]], 단추: c => c[10].map(o => o[0]), 결과: c => c[10].map(o => o[2]), 짧은뒷일: c => c[10].flatMap(o => o.slice(3).filter(a => a[0] === 'n' && a[3].includes('|')).map(a => a[3].split('|')[0])), 긴뒷일: c => c[10].flatMap(o => o.slice(3).filter(a => a[0] === 'n').map(a => a[3].split('|').pop())) };
const safe = (f, c) => { try { return f(c).filter(t => typeof t === 'string'); } catch (e) { return []; } }, view = t => t.replace(/\{([^}.]+)(\.[^}]+)?\}/g, (m, k, j) => (k === '님' ? '임금' : '가온이') + (j ? '가' : ''));
for (const k in R) { const L = l => l.flatMap(c => safe(R[k], c).map(t => [view(t).length, c[0], t])).sort((a, b) => a[0] - b[0]), a = L(q28), b = L(old), m = L(mine); console.log(k.padEnd(5), '자료30', m[0][0] + '~' + m[m.length - 1][0], ' 자료28', a[0][0] + '~' + a[a.length - 1][0], ' 온 카드', b[0][0] + '~' + b[b.length - 1][0]); m.forEach(z => { if (z[0] > b[b.length - 1][0] || z[0] < b[0][0]) err(z[1], `${k} 길이 ${z[0]} ${z[2]}`); else if (z[0] > a[a.length - 1][0] || z[0] < a[0][0]) warn.push(`${z[1]} ${k} ${z[0]}글자(자료28 밖): ${z[2]}`); }); }
// 4 그 시대에 없던 것·진짜 이름
const NO = { 0: /종이|쇠|(?<!개)구리|동전|수레|빵|글씨|책|돛|창고|병에|단추|항아리|자루/, 1: /종이(?! 울| 걸)|유리|감자|고구마|옥수수|고추|토마토|시계|화약|대포|책(?!임)|나침반|신문|기차|전기|커피|담배|국수/, 2: /감자|고구마|옥수수|고추|토마토|커피|담배|시계|화약|대포|총|신문|기차|전기|전화|망원경|공장/, 3: /기차|전기|전구|전화|사진|비행기|라디오|공장|자동차|자전거|영화/, 4: /라디오|비행기|텔레비전|로봇|우주|컴퓨터|화면/, 5: /로봇|우주|컴퓨터|인터넷|위성/, 6: /(?!)/ }, REAL = /한국|조선|고려|신라|중국|일본|미국|영국|프랑스|독일|로마|그리스|이집트|몽골|러시아|(?<!혼)인도|불교|기독|천주|이슬람|예수|부처|성경|교회|성당|절간|스님|목사|신부|올림픽|월드컵/;
mine.forEach(c => { const t = JSON.stringify([c[8], c[9], c[10]]).replace(/\\n/g, ''); const m = t.match(NO[c[1]]), r = t.match(REAL); if (m) err(c[0], '그 시대에 없던 것: ' + m[0]); if (r) err(c[0], '진짜 이름: ' + r[0]); });
// 우리뿐인 땅(x.alone)에서 먼 데 사람이 나오지 않는지: 조건을 진짜로 불러 봄
const AL = { alone: true, war: 0, hungry: false, dis: () => false, cities: 2, poor: false, rich: true }; mine.forEach(c => { const t = JSON.stringify([c[8], c[9], c[10]]), out = I.EV_OUT.test(t) || /(이웃2?|모두|벗|앙숙)[+-]\d/.test(t) || c[6] === '이웃' || !c[7](AL); if (!out && /먼 (섬|데|배|나라|무리|고장)|(무리|사람|학자|장인)가? ?이? 왔다/.test(t)) warn.push(c[0] + ' 우리뿐인 땅에서도 나옴: ' + t.match(/먼 (섬|데|배|나라|무리|고장)|(무리|사람|학자|장인)가? ?이? 왔다/)[0]); });
// 5 똑같은 문장이 있나
const sen = {}; mine.forEach(c => { const t = [c[9], ...c[10].flatMap(o => [o[2], ...o.slice(3).map(a => a[3].replace('|', '. '))])].join(' ').split(/(?<=[.?])\s/); t.forEach(z => { z = z.trim(); if (z.length > 7) (sen[z] = sen[z] || []).push(c[0]); }); }); for (const z in sen) if (sen[z].length > 1) err(sen[z].join(','), '같은 문장 ' + z); const oldT = old.map(c => JSON.stringify(c)).join('\n'); for (const z in sen) if (z.length > 9 && oldT.includes(z.replace(/\.$/, ''))) err(sen[z][0], '있는 카드에 같은 문장 ' + z);
// 6 양쪽을 진짜로 골라 봄
let done = 0, laterOK = 0; const S = s.start(I, { seed: 643865, size: 'small', player: 0 });
s.run(I, { until: -1500, max: 30000 }); const n = S.nations[S.player]; if (!n.alive) throw new Error('시험 나라가 망함'); const snapS = JSON.stringify(S);
for (const c of mine) for (const i of [0, 1]) {
  I.S = JSON.parse(snapS); const T = I.S, N = T.nations[T.player]; for (const k of Object.keys(S)) if (ArrayBuffer.isView(S[k])) T[k] = S[k]; N.era = c[1]; N.alive = true; T.pending = []; T.battles = []; T.threads = [];
  if (/항구/.test(c[6])) { const q = T.cities.find(q => q.nation === N.id && !q.ruined); q.port = true; }
  N.gold = Math.max(N.gold, 500); N.food *= .5; N.happy = N.unity = 50; N.know = Math.max(N.know, 100); N.culture = Math.max(N.culture, 100); // 가득 차거나 바닥이면 안 바뀌므로 가운데에 놓고 봄
  const b = JSON.stringify([N.food, N.gold, N.army, N.happy, N.unity, N.know, N.culture, T.cities.map(q => q.pop), T.rel]);
  try { const k = V.force(T, c[0], N.id); if (!k) { err(c[0], '카드를 못 만듦(필요한 것이 없음)'); continue; } if (!k.small) err(c[0], '작은 카드 표시 없음'); if (/[{}]|undefined|NaN/.test([k.title, k.text, ...k.opts.map(o => o.t)].join(' '))) err(c[0], '안 채워진 글 ' + k.text); if (k.opts[i].hint.length !== 2) err(c[0], '표시 ' + JSON.stringify(k.opts[i].hint)); const r = V.choose(i, T); if (!r.t || /[{}]|undefined|NaN/.test(r.t)) err(c[0], '결과 글 ' + r.t); const a = JSON.stringify([N.food, N.gold, N.army, N.happy, N.unity, N.know, N.culture, T.cities.map(q => q.pop), T.rel]); if (a === b) err(c[0], i + ' 골라도 바뀐 것이 없음'); if (T.threads.length !== c[10][i].length - 3) err(c[0], i + ' 뒷일 수'); for (const h of T.threads) { const t = V.fmt(h.data.t, h.data.w); if (/[{}]|undefined/.test(t)) err(c[0], '뒷일 글 ' + t); V.apply(T, N.id, h.data.e, h.data.ids, '시험'); laterOK++; } done++; } catch (e) { err(c[0], i + ' 오류 ' + e.stack.split('\n').slice(0, 2).join(' ')); }
}
I.S = S;
console.log('고르기 적용', done, '/ 280, 뒷일 적용', laterOK); const cnt = k => { const o = {}; mine.forEach(c => { const z = k(c); o[z] = (o[z] || 0) + 1; }); return o; }; console.log('갈래', JSON.stringify(cnt(c => c[3]))); const g = {}; mine.forEach(c => c[10].forEach(o => V.parse(o[1]).forEach(z => { const k = z.k + (z.v > 0 ? '+' : '-'); g[k] = (g[k] || 0) + 1; }))); console.log('주고받음', JSON.stringify(g)); console.log('뒷일이 양쪽인 카드', mine.filter(c => c[10].every(o => o[3])).length);
console.log('알림', warn.length); warn.forEach(w => console.log('  ' + w)); console.log(bad.length ? '틀린 것 ' + bad.length : '틀린 것 없음'); bad.forEach(b => console.log('  ' + b)); process.exit(bad.length ? 1 : 0);
