/**
 * 공장 시뮬 — 함께 쓰는 저장소 (Google Apps Script 웹 앱)
 * 설계: docs/shared_world.md '2단계'. 배포 방법(광수용 짧은 단계): 부장이 받은 배포방법.md
 *
 * 하는 일
 *  - GET  : 마지막 저장(전체 글자) + 번호(ver)·날짜(day)·누가 올렸나(by)를 돌려줌. ?meta=1 이면 저장 글자는 빼고 번호만.
 *  - POST : {op:'put', ver, day, t, by, enc, data, key} — 기기가 '내가 받은 번호(ver)'를 같이 보냄.
 *           지금 번호와 같을 때만 씀(아니면 conflict — 다른 기기가 먼저 올림). 쓰면 번호 +1.
 *           잠금 칸 1개(lockDay·lockBy): 하루 마감 저장은 그날 처음 올린 기기만. 다른 기기가 같은 날을 또 올리면 locked.
 *           날짜가 뒤로 가는 저장(day < 지금 day)은 old.
 *           {op:'reset', ver, by, key} — '처음부터': 저장을 비우고 번호 +1(다른 기기도 열 때 처음부터).
 *           {op:'speed', at, abs, sp, k, by, key} — 세계 속도 칸(광수 2026-12-10 '4배·12배는 다 같이'): 누가 1·4·12배를 누르면
 *           '실제 시각 at(서버 시계 기준 ms)에 세계 시각 abs(일×1440+분)였고 그 뒤로 sp배' 한 줄만 둠(마지막 것만). 번호(ver)와 상관없이 씀.
 *           GET 응답의 now(서버 시각)로 기기마다 시계 차이를 맞춤.
 *  - 저장 글자는 광수 드라이브 파일 1개(FILE_NAME)에, 번호·날짜 같은 작은 값은 스크립트 속성에 둠.
 *  - 동시에 두 기기가 올려도 LockService로 한 번에 하나씩만 처리.
 *
 * 배포 설정: 실행 계정 = 나(소유자 — 광수 구글 계정 안광수2), 액세스 권한 = 모든 사용자. 웹 앱 주소(…/exec)를 사이트 shared_config.js 한 줄에 넣음.
 */
var WRITE_KEY = '';                       // 쓰기 문구. 비워 두면 문구 없이 씀. 넣으면 기기마다 처음 한 번 물어봄(주소에는 안 넣음)
var FILE_NAME = 'factory-sim-shared-save.json';
var MAX_LEN = 20 * 1024 * 1024;           // 저장 글자 최대(약 20MB) — 실제 저장은 압축해서 수백 KB

function props_() { return PropertiesService.getScriptProperties(); }
function meta_() {
  var p = props_().getProperties();
  return {
    ver: +(p.ver || 0), day: +(p.day || 0), t: +(p.t || 0), at: +(p.at || 0), by: p.by || '',
    lockDay: +(p.lockDay || 0), lockBy: p.lockBy || '', fileId: p.fileId || '', size: +(p.size || 0), enc: p.enc || '',
    spAt: +(p.spAt || 0), spAbs: +(p.spAbs || 0), spX: +(p.spX || 0), spVer: +(p.spVer || 0), spBy: p.spBy || '', spK: p.spK || ''
  };
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function file_(m) {
  if (m.fileId) { try { return DriveApp.getFileById(m.fileId); } catch (e) {} }
  var it = DriveApp.getFilesByName(FILE_NAME);
  return it.hasNext() ? it.next() : null;
}
function pub_(m) {
  return { ok: true, ver: m.ver, day: m.day, t: m.t, at: m.at, by: m.by, lockDay: m.lockDay, lockBy: m.lockBy, size: m.size, enc: m.enc, needKey: !!WRITE_KEY,
    now: Date.now(), spAt: m.spAt, spAbs: m.spAbs, spX: m.spX, spVer: m.spVer, spBy: m.spBy, spK: m.spK };
}

function doGet(e) {
  var q = (e && e.parameter) || {};
  var m = meta_();
  var r = pub_(m);
  if (q.meta !== '1') {
    if (m.ver > 0 && m.size > 0) { var f = file_(m); r.data = f ? f.getBlob().getDataAsString() : null; }
    else r.data = '';                     // 아직 없음 또는 '처음부터'
  }
  return out_(r);
}

function doPost(e) {
  var b;
  try { b = JSON.parse(e.postData.contents); } catch (x) { return out_({ ok: false, err: 'badjson' }); }
  if (WRITE_KEY && b.key !== WRITE_KEY) return out_({ ok: false, err: 'badkey' });
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return out_({ ok: false, err: 'busy' });
  try {
    var m = meta_();
    var by = String(b.by || '').slice(0, 40);
    if (b.op === 'speed') {                 // 세계 속도 칸 — 저장 번호와 따로
      var sp = +b.sp, at = +b.at, abs = +b.abs;
      if ([1, 4, 12].indexOf(sp) < 0 || !isFinite(at) || !isFinite(abs) || abs <= 0) return out_({ ok: false, err: 'speed' });
      if (Math.abs(at - Date.now()) > 10 * 60 * 1000) at = Date.now();   // 시계가 크게 틀린 기기
      props_().setProperties({ spAt: String(at), spAbs: String(abs), spX: String(sp), spVer: String(m.spVer + 1), spBy: by, spK: b.k === 'skip' ? 'skip' : '' });   // k='skip': 밤 건너뛰기(at = 06:05에 닿는 때, 그때까지 1초=60분)
      var q = pub_(meta_()); return out_(q);
    }
    if (+b.ver !== m.ver) { var c = pub_(m); c.ok = false; c.err = 'conflict'; return out_(c); }
    if (b.op === 'reset') {
      props_().setProperties({ ver: String(m.ver + 1), day: '0', t: '0', at: String(Date.now()), by: by, lockDay: '0', lockBy: '', size: '0', enc: '' });
      return out_({ ok: true, ver: m.ver + 1 });
    }
    if (b.op !== 'put') return out_({ ok: false, err: 'op' });
    if (typeof b.data !== 'string' || !b.data || b.data.length > MAX_LEN) return out_({ ok: false, err: 'size' });
    var day = Math.floor(+b.day || 0);
    if (day < m.day) { var o = pub_(m); o.ok = false; o.err = 'old'; return out_(o); }
    if (b.dayEnd && m.lockDay >= day && m.lockBy && m.lockBy !== by) { var l = pub_(m); l.ok = false; l.err = 'locked'; return out_(l); }
    var f = file_(m);
    if (f) f.setContent(b.data); else f = DriveApp.createFile(FILE_NAME, b.data, 'application/json');
    var np = { ver: String(m.ver + 1), day: String(day), t: String(+b.t || 0), at: String(Date.now()), by: by, fileId: f.getId(), size: String(b.data.length), enc: String(b.enc || 'json') };
    if (b.dayEnd || day > m.lockDay) { np.lockDay = String(day); np.lockBy = by; }   // 잠금 칸: 그날 하루 마감을 맡은 기기
    props_().setProperties(np);
    return out_({ ok: true, ver: m.ver + 1, day: day });
  } finally { lock.releaseLock(); }
}
