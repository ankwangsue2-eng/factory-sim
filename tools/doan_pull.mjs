// 도안팀 받기 프로그램 — 깃허브 최신 백화점을 바뀐 것만 받는다 (광수 2026-12-17 22:16)
// 쓰는 법:  node doan_pull.mjs "<받을 폴더>" [--all-of 경로/ ...]
//   Git·로그인 필요 없음. 받기만 함(올리기 없음). 폴더는 이 프로그램만 쓰는 새 폴더로 — 여기서 작업하지 말고 복사해서 작업.
//   다 받고 내용까지 맞은 다음에만 한꺼번에 바꿔 넣는다. 끊기면 그냥 다시 실행.
//   누가 고친 파일은 _고친것_보관\<시각>\ 에, 저장소에서 없어진 파일은 _지난것\<시각>\ 에 옮긴다(지우지 않음).
// 끝나면 마지막 줄: "받기 끝 | 판 <번호> | 바뀐 것 n개" , 실패하면 "받기 실패 | 까닭" + 종료 코드 1
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const REPO = 'ankwangsue2-eng/factory-sim';
const args = process.argv.slice(2);
const ROOT = args[0] && !args[0].startsWith('--') ? path.resolve(args[0]) : null;
const extra = args.slice(1).filter(a => a !== '--all-of').map(a => a.replace(/\\/g, '/'));
const fail = m => { console.log('받기 실패 | ' + m); process.exitCode = 1; };
const STATE = '받은판.json', TMP = '_받는중', LOCK = '_받기잠금';
const stamp = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '_');

const blobSha = b => crypto.createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');
const at = (...p) => path.join(ROOT, ...p);
function safe(p) {            // 받을 폴더 밖으로 나가는 이름·윈도우에서 못 쓰는 이름 막기
  const parts = p.split('/');
  return !path.isAbsolute(p) && !parts.some(s => s === '' || s === '.' || s === '..' || s === '.git' || /[<>:"|?*\\\x00-\x1f]/.test(s))
    && path.resolve(ROOT, p).startsWith(ROOT + path.sep);
}
async function get(url, kind, tries = 4) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'doan-pull', Accept: kind === 'sha' ? 'application/vnd.github.sha' : '*/*' }, signal: AbortSignal.timeout(120000) });
      if (r.status === 403 || r.status === 429) { const e = new Error('깃허브가 잠깐 막음(한 시간 뒤 다시)'); e.stop = true; throw e; }
      if (!r.ok) throw new Error('응답 ' + r.status);
      return kind === 'json' ? await r.json() : kind === 'sha' ? (await r.text()).trim() : Buffer.from(await r.arrayBuffer());
    } catch (e) { last = e; if (e.stop) break; await new Promise(s => setTimeout(s, 1500 * (i + 1))); }
  }
  throw last;
}
function move(from, to) { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.renameSync(from, to); }

async function main() {
  fs.mkdirSync(ROOT, { recursive: true });
  const names = fs.readdirSync(ROOT).filter(n => n !== LOCK);
  if (names.length && !names.includes(STATE) && !names.includes(TMP)) return fail('이 폴더에 다른 파일이 있음 — 빈 새 폴더를 주세요');
  let st = { sha: null, files: {} };
  if (fs.existsSync(at(STATE))) st = JSON.parse(fs.readFileSync(at(STATE), 'utf8'));

  const sha = await get(`https://api.github.com/repos/${REPO}/commits/main`, 'sha');
  if (!/^[0-9a-f]{40}$/.test(sha)) return fail('판 번호를 못 읽음');
  const tree = await get(`https://api.github.com/repos/${REPO}/git/trees/${sha}?recursive=1`, 'json');
  if (tree.truncated) return fail('파일 목록이 잘려서 옴');
  const blobs = tree.tree.filter(x => x.type === 'blob' && x.mode !== '120000');
  const ver = Math.max(...blobs.map(x => +(x.path.match(/^lab\/gpt\/a(\d+)\/index\.html$/) || [])[1] || 0));
  if (!ver) return fail('백화점 최신 폴더를 못 찾음');
  const want = ['docs/', 'tools/', `lab/gpt/a${ver}/`, 'lab/gpt/duet3/', ...extra];
  const pick = blobs.filter(x => (!x.path.includes('/') && /\.md$/i.test(x.path)) || want.some(w => x.path.startsWith(w)));
  const bad = pick.find(x => !safe(x.path)); if (bad) return fail('이상한 파일 이름: ' + bad.path);

  // 디스크에 있는 것을 실제 내용으로 견줌(적어 둔 목록만 믿지 않음)
  const need = [], edited = [];
  for (const x of pick) {
    const f = at(x.path); let h = null;
    if (fs.existsSync(f)) h = blobSha(fs.readFileSync(f));
    if (h === x.sha) continue;
    need.push(x); if (h && h !== st.files[x.path]) edited.push(x.path);
  }
  const now = new Set(pick.map(x => x.path));
  const gone = Object.keys(st.files).filter(p => !now.has(p) && safe(p) && fs.existsSync(at(p)));
  console.log(`판 ${sha.slice(0, 7)} · 백화점 a${ver} · 전체 ${pick.length}개 중 받을 것 ${need.length}개 (${(need.reduce((a, x) => a + x.size, 0) / 1e6).toFixed(1)} MB)`);

  // 1) 전부 _받는중 에 받고 내용 확인
  let i = 0, done = 0;
  const work = async () => {
    while (i < need.length) {
      const x = need[i++], t = at(TMP, x.path);
      if (!(fs.existsSync(t) && blobSha(fs.readFileSync(t)) === x.sha)) {
        const b = await get(`https://raw.githubusercontent.com/${REPO}/${sha}/${x.path.split('/').map(encodeURIComponent).join('/')}`, 'buf');
        if (blobSha(b) !== x.sha) throw new Error('내용이 다르게 옴: ' + x.path);
        fs.mkdirSync(path.dirname(t), { recursive: true }); fs.writeFileSync(t, b);
      }
      if (++done % 200 === 0) console.log(`  ${done}/${need.length}`);
    }
  };
  await Promise.all(Array.from({ length: 8 }, work));

  // 2) 다 받은 뒤에만 바꿔 넣기. 중간에 꺼져도 다시 실행하면 이어서 맞춰짐
  for (const p of edited) move(at(p), at('_고친것_보관', stamp, p));
  for (const x of need) { const f = at(x.path); fs.rmSync(f, { force: true }); move(at(TMP, x.path), f); }
  for (const p of gone) move(at(p), at('_지난것', stamp, p));
  fs.writeFileSync(at(STATE + '.새'), JSON.stringify({ sha, ver: 'a' + ver, when: stamp, files: Object.fromEntries(pick.map(x => [x.path, x.sha])) }));
  fs.renameSync(at(STATE + '.새'), at(STATE));
  fs.rmSync(at(TMP), { recursive: true, force: true });
  if (edited.length) console.log(`누가 고친 파일 ${edited.length}개는 _고친것_보관\\${stamp} 에 옮겨 둠`);
  console.log(`받기 끝 | 판 ${sha.slice(0, 7)} (a${ver}) | 바뀐 것 ${need.length}개, 없어진 것 ${gone.length}개`);
}

if (!ROOT) fail('받을 폴더를 적어 주세요');
else {
  let held = false;
  try {
    fs.mkdirSync(ROOT, { recursive: true });
    const L = at(LOCK);
    if (fs.existsSync(L) && Date.now() - fs.statSync(L).mtimeMs > 3600e3) fs.rmSync(L);   // 한 시간 넘은 잠금은 죽은 것
    try { fs.writeFileSync(L, String(process.pid), { flag: 'wx' }); held = true; } catch { fail('이미 받는 중(한 시간 지나면 저절로 풀림)'); }
    if (held) await main();
  } catch (e) { fail(e.message); }
  finally { if (held) fs.rmSync(at(LOCK), { force: true }); }
}
