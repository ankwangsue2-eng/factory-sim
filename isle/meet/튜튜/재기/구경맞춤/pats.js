// 붙일 줄(글에 적은 그대로)
module.exports=[
['ui.js',"seed: (s.seed * 31 + s.tick * 7 + (parseInt(q.id) || 0)) >>> 0 });","seed: (v => ISLE.AutoPick ? ISLE.AutoPick.seed(q, s, side, auto, v) : v)((s.seed * 31 + s.tick * 7 + (parseInt(q.id) || 0)) >>> 0) });"],
['battleview.js',"if (v.fast) { BT().autoRun(v.B); sync(); ground(); break; }","if (v.fast) { BT().autoRun(v.B, null, v.me && v.auto && ISLE.AutoPick && ISLE.AutoPick.on() ? { brains: ISLE.AutoPick.brains(v.B, v.me) } : null); sync(); ground(); break; }"]];
