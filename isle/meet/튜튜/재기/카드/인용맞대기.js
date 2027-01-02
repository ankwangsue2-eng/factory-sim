// 평화카드.md 의 `파일:줄` + `글` 이 진짜 그 줄에 있는지
const fs = require('fs'), B = '/home/user/isle_23/isle/', t = fs.readFileSync(__dirname + '/평화카드.md', 'utf8'); let n = 0, bad = 0;
for (const m of t.matchAll(/([a-z_0-9]+\.(?:js|html)|tab2_밤\d+\.md):(\d+) `([^`]+)`/g)) { const p = m[1].endsWith('.md') ? B + 'meet/제미나이글/' + m[1] : m[1].endsWith('.html') ? B + m[1] : B + 'js/' + m[1]; n++; if (!(fs.readFileSync(p, 'utf8').split('\n')[m[2] - 1] || '').includes(m[3])) { bad++; console.log('틀림', m[0]); } }
console.log('인용', n, '틀림', bad);
