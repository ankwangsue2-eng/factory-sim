/* memory_lines.js — 역사책에 붙는 기억 한 줄들(글감 meet/제미나이글/tab2_밤25). World.report 를 감싸기만 하고 저장·셈은 안 바꿈.
   시대마다 한 줄(그 시대에 진짜 있던 전쟁·갈라짐·재난 수) · 가장 이름난 왕의 별명(왕 기록의 숫자에서) · 우리 나라를 기억하는 말. */
(function (root) {
  const I = root.ISLE, W = I && I.World; if (!W || !W.report) return;
  const old = W.report, BAD = /^(plague|fire|quake|flood|famine|volcano|역병|불|지진|물난리|흉년|화산)$/, SPLIT = /^(분열|반란)$/;
  // 시대 한 줄: 센 것이 가장 두드러진 쪽. 숫자가 까닭을 말함
  function age(S, y0, y1, i = 0) { const V = l => l[i % l.length]; // 낡은 소식은 지워지므로 '적힌 것만'이라고 말함
    const L = S.log.filter(e => e.big && e.y >= y0 && e.y < y1), c = f => L.filter(f).length, len = Math.max(1, y1 - y0), war = c(e => e.k === 'war'), bad = c(e => BAD.test(e.k)), sp = c(e => SPLIT.test(e.k));
    if (len < 20) return '';
    if (war >= 3 && war >= bad && war >= sp) return `책에 적힌 전쟁만 ${war}번, ` + V(['칼이 쉴 날 없던 때였다.', '깃발이 자주 바뀐 때였다.', '모두가 평화를 기다린 때였다.']);
    if (sp >= 3 && sp >= bad) return `갈라지고 들고일어난 일만 ${sp}번, ` + V(['마음이 흔들린 때였다.', '마을마다 말이 많던 때였다.']);
    if (bad >= 3) return `책에 적힌 큰 재난만 ${bad}번, ` + V(['버티느라 애쓴 때였다.', '다시 짓고 또 지은 때였다.']);
    return war ? '' : '큰 전쟁 없이 조용히 지나간 때였다.';
  }
  const king = (S, k) => { const t = king0(S, k); return k.sex === 'f' ? t.replace(/왕$/, '여왕') : t; };
  const king0 = (S, k) => { const p = (S.people || []).find(q => q.id === k.id); if (p && p.nick) return ''; return k.de > 0 ? '새벽 왕' : k.dl > S.geo.land * .03 ? '깃발 왕' : k.pr > 1.25 ? '밥상 왕' : k.hap >= 65 ? '웃음 왕' : k.y1 - k.y0 >= 40 ? '오래 왕' : ''; };
  // 우리 나라를 기억하는 말: 진 나라면 진 까닭대로, 아니면 가장 오래 걸은 길대로
  function nation(S, n) {
    const w = S.log.filter(e => e.k === 'war' && e.big && (e.n || []).includes(n.id)).length, t = S.cities.filter(c => c.nation === n.id && !c.ruined && c.level).length;
    if (!n.alive) return w ? `전쟁 ${w}번을 견디다 깃발을 내린 나라` : '조용히 깃발을 내린 나라';
    if (w === 0) return '이웃과 큰 전쟁을 안 한 나라';
    let b = null; for (const k in n.path || {}) if (b == null || n.path[k] > n.path[b]) b = k;
    return { trade: '장사로 큰 나라', learn: '배움을 아낀 나라', culture: '노래와 잔치가 많은 나라', war: `전쟁 ${w}번을 치르며 큰 나라`, peace: w > 10 ? `전쟁 ${w}번을 견뎌 낸 나라` : '싸움을 피하며 버틴 나라', grow: `마을 ${t}곳을 일군 나라` }[b] || `마을 ${t}곳을 일군 나라`;
  }
  W.report = function () {
    const r = old.apply(this, arguments), S = I.S; try {
      const end = S.over ? S.over.year : Math.round(S.year) + 1, me = S.nations[S.player], ages = (S.ages || []); let at = 0;
      for (const c of r.chapters) if (c.kind === 'age') { while (at < ages.length && ages[at].e !== c.era) at++; const a = ages[at], z = ages[at + 1]; if (!a) break; const t = age(S, a.y, z ? z.y : end, at); if (t) c.lines.push(t); at++; }
      if (me) { const c = r.chapters.find(q => q.kind === 'picks'); if (c) c.lines.push(`사람들은 이 나라를 ‘${nation(S, me)}’로 기억한다.`); }
      const k = r.last && r.last.king; if (k) { const m = king(S, k); if (m) k.t += ` 사람들은 ‘${m}’이라고 불렀다.`; }
    } catch (e) { console.warn('기억 한 줄', e.message); } return r;
  };
  I.Memory = { age, king, nation };
})(typeof window !== 'undefined' ? window : globalThis);
