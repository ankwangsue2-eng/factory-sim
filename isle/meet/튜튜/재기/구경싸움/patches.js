// 메모리에서만 바꾸는 고침. [파일, 옛 글, 새 글] 옛 글은 정확히 한 번 있어야 함(lib.js patcher 가 확인)
module.exports={
 // 까닭 찾기용(끄기)
 standAll:[['battle.js','return B.rv === 3 && !!B.ask && n(B.ask) >= n(other(B.ask)); };','return !!B.ask; };']],
 standNone:[['battle.js','return B.rv === 3 && !!B.ask && n(B.ask) >= n(other(B.ask)); };','return false; };']],
 foeStand:[['battle.js',"return { k: 'yield', who: b.id, why: '우리가","return { k: 'hold', who: b.id, why: '우리가"],['battle.js',"return { k: 'run', who: b.id, why: '대장이","return { k: 'hold', who: b.id, why: '대장이"]],
 noGar:[['battle.js',"B.garrison = !sm && rt > .55 && !(so && ps === 'def');","B.garrison = false;"]],
 noReady:[['battle.js',"const ready = s => { const n = ","const ready = s => { return 1; const n = "]],
 noCap:[['battle.js',"ps && s !== ps ? Math.min(c0, clamp(num(ps), 3, c0) + SO.lead) : c0;","c0;"]],
 sameEra:[['battle.js',"m.arm || era < 1 || m.k === 'siege' || m.k === 'medic' ? era : era - 1)","era)"],['battle.js',"if (m.arm) u.atk = Math.round(u.atk * SO.arm); out.push(u);","out.push(u);"]],
 lv0:[['battle.js',"level: clamp(p.level || 1, 1, 30), str, boss: i === bi","level: 5, str, boss: i === bi"],['battle.js',"cnt[q.cls] = (cnt[q.cls] || 0) + 1;\n      const u = mkUnit({ id: side[0] + i, name: m.name, side, nation: nid, ...q, level: clamp(Math.round(avg - 1), 1, 30)","cnt[q.cls] = (cnt[q.cls] || 0) + 1;\n      const u = mkUnit({ id: side[0] + i, name: m.name, side, nation: nid, ...q, level: 5"]],
};
// 고침 후보
Object.assign(module.exports,{
 f1:[['battle.js',"if (B.ask) { if (fightOn(B)) { stand(B); continue; } flee(B, B.ask); break; }","if (B.ask) { stand(B); continue; }"]],
});
module.exports.f2=[['battle.js',"SO.fit = { A: [1.12, 1.075, 1.015, .982, 1, 1.12, 1.118], D: [1.087, .99, .91, .886, .935, .99, .945] };","SO.fit = { A: [1.087, 1.03, 1.003, 1.01, 1, 1.125, 1.152], D: [.985, .875, 1.002, .939, .945, 1, .988] };"]];
