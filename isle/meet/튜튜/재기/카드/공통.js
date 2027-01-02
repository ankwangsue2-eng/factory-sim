// 자료 30 을 게임에 실제로 싣는 길: index.html 차례에서 events_data28.js 바로 뒤에(메모리에서만) 붙임
const fs = require('fs'), s = require('/home/user/work/sim'), SRC = '/home/user/isle_23/isle', F = __dirname + '/events_data30.js';
exports.s = s;
exports.load = (on = true) => {
  const d30 = fs.readFileSync(F, 'utf8'); let hit = 0;
  const I = s.load(SRC, { also: ['card_art'], patch: (f, code) => { if (f !== 'events_data28.js') return code; hit++; return on ? code + '\n;' + d30 : code; } });
  if (hit !== 1) throw new Error('events_data28.js 를 한 번 찾아야 하는데 ' + hit);
  if (I.loadErrs.length) throw new Error('싣다가 오류: ' + I.loadErrs.join(' / '));
  return I;
};
