/* ISLE.Battle — 턴제 칸 싸움 규칙과 상대 머리 (DOM 없음, B는 전부 JSON으로 저장·복사 가능)
 쓰는 법
  B=create(req,S,{playerSide:'att'|'def'|null,seed})  플레이어 쪽이 늘 아래. tiles[y*8+x]='grass'...
  moves(B,u)→[{x,y,cost}] / path(B,u,x,y)→[{x,y}..] / targets(B,u,x,y,skill)→[장수 또는 물건(성문·창고, prop:true)]
     skill: 없음=보통 공격, 'heal'=치료, 그 밖 특기 id. 자기에게 쓰는 특기는 [자기]
  forecast(B,a,d,{x,y,skill})→{dmg,times,crit,back,kill,adv(1/0/-1),note,notes,splash}  act는 이 값 그대로 실행
  act(B,uid,{move:{x,y},kind,skill,target:uid})→사건들. aiNext(B,side)→{uid,move,kind,skill,target}|null → act(B,n.uid,n)
  endSide(B)→사건들. threat(B,side)=side 편이 칠 수 있는 칸 [{x,y,n}]. intent(B)=지금 그대로 차례를 넘기면 적이 할 일
  B.props 성문·창고, B.fires 불, B.smoke 연막, B.over=결과(끝났을 때), skillInfo(id), autoRun(req|B,S,opt)→결과
  작은 싸움: req.small=true, req.kind='bandit'(도적)|'border'(국경 다툼)|'duel'(결투)|'shore'(바닷가 습격) → 3~4명씩, 길어야 6차례. B.small=종류. field에 이 이름을 바로 넣어도 됨
  땅 다루기(k:'tile'): 'torch' 숲에 불, 'cut' 다리 끊기. targets가 {id:'t칸번호',prop:true,kind:'forest'|'bridge',side:내 편,x,y,name}을 줌
  새 규칙(B.rv=2, 2027-01-01): 없는 판은 옛 셈 그대로. 상성 고리 하나(칼>창>말>활>칼), 목표 boss(대장 잡기)·seize·protect·duel, 싸움 경험 별(u.star 0~2, People.stars 한 곳에서 셈)
     look(B,u,skill,cell)→[{id,cell,mark:'kill'|'bad'|'strong'|null,dmg,back,die,opp}] 누르면 생길 일(cell을 주면 그 자리에서만). 치료는 {heal}, 땅·자기 기술은 {tile}·{self}
     bossFate(B,side)→{k:'heir'|'hold'|'yield'|'run'|'last',who,why}|null side 편 대장이 쓰러지면 생길 일. 실제도 이 함수로 정함. B.ask=side: 우리 대장이 쓰러져 고르기를 기다림 → flee() 또는 stand(B)
     사건 {t:'boss',side,k,who,heir,cap} / over.how='yield'|'run'|'flee'|'broke'|'flag'..., over.cap=[붙잡힌 사람], over.did=[치거나 맞거나 치료한 사람]
  출전 준비(B.rv=3, sortie.js가 req.sortie를 적음. 없으면 rv 2 그대로): sortie={n:{att,def} 나가는 사람 수, cap 한꺼번에 서는 수, place, men:{att:[…],def:[…]}}
     men 한 사람={id,name,k 병과,arm 새 무기,star,home,sex}. 판에는 한 편 여덟까지(B.units), 나머지는 B.wait[편]에서 빈자리가 나면 제 차례 처음에 들어옴. 사건 {t:'join',u}
     over.men={사람id:'dead'|'wound'|'ok'}, over.mk={사람id:쓰러뜨린 수}. 작은 싸움은 sortie.men으로 이름만 받고 rv 2
  사건 더함: {t:'meet',a,d,k:'foe'|'friend'} 첫 만남(바로 뒤 say에는 meet:true) / {t:'hold',side,score,contested} / {t:'bridge',x,y,text} (칸 다시 그리라고 fire on:false도 같이) */
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {};
  const W = 8, H = 10, N = 80, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  const J = (w, a, b) => ISLE.josa(w, a, b), other = s => s === 'att' ? 'def' : 'att', clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const dist = (a, b, c, d) => Math.abs(a - c) + Math.abs(b - d), inb = (x, y) => x >= 0 && y >= 0 && x < W && y < H;

  /* ---------- 땅 ---------- cost: 걷기, 말, 바퀴, 장갑차 (99=못 감) */
  const X = 99, TILE = {
    plain: { n: '맨땅', c: [1, 1, 1, 1], v: 0 }, grass: { n: '풀밭', c: [1, 1, 1, 1], v: 0 }, forest: { n: '숲', c: [2, 3, 3, 3], v: .25 },
    hill: { n: '언덕', c: [2, 2, 3, 2], v: .15 }, water: { n: '물', c: [X, X, X, X], v: 0 }, bridge: { n: '다리', c: [1, 1, 1, 1], v: 0 }, deck: { n: '배', c: [1, 1, 1, 1], v: 0 },
    road: { n: '길', c: [1, 1, 1, 1], v: 0 }, wall: { n: '성벽', c: [1, X, X, X], v: .35 }, gate: { n: '성문', c: [1, 1, 1, 1], v: 0 },
    stairs: { n: '계단', c: [1, X, X, X], v: .1 }, house: { n: '집', c: [1, X, X, X], v: .3 }, sand: { n: '모래', c: [1, 1, 2, 1], v: 0 },
    snow: { n: '눈밭', c: [1, 2, 2, 1], v: 0 }, rock: { n: '바위', c: [X, X, X, X], v: 0 }, camp: { n: '진지', c: [1, 1, 1, 1], v: .1 },
    throne: { n: '본진', c: [1, 1, 1, 1], v: .15 }, trench: { n: '참호', c: [1, 2, 3, 2], v: .35 }, wire: { n: '철조망', c: [3, X, X, 1], v: 0 },
    rubble: { n: '잔해', c: [1, 2, 2, 2], v: .2 }, street: { n: '거리', c: [1, 1, 1, 1], v: 0 }
  };
  const HID = { forest: .2, rubble: .2, camp: .2, throne: .2, house: .35, wall: .35, trench: .35 }; // 새 판: 숨을 곳은 두 단뿐
  const KEY = { '.': 'plain', ',': 'grass', f: 'forest', h: 'hill', w: 'water', '=': 'bridge', r: 'road', '#': 'wall', G: 'gate', s: 'stairs', H: 'house', _: 'sand', '*': 'snow', o: 'rock', c: 'camp', T: 'throne', t: 'trench', x: 'wire', u: 'rubble', S: 'street', D: 'deck' };

  /* ---------- 밑그림 29장: 치는 쪽이 아래, 지키는 쪽이 위 ---------- g: 목표:칸 */
  const MAPS = [
    { f: 'plain', n: '갈림길 들판', g: 'rout hold:3,4', m: [',,.r.,,,', ',f.r..,f', '...r....', '.h.r..h.', '.hrrrrh.', '..r..r..', ',.r..r.,', 'f,r..r,f', ',.r..r.,', ',.rrrr.,'] },
    { f: 'plain', n: '두 다리 냇가', g: 'rout hold:2,4', m: [',...r.,,', ',f..r..,', '....r.f.', '.hrrrrh.', 'ww=ww=ww', '..r..r..', '.fr..rf.', ',.rrrr.,', ',...r..,', ',,..r.,,'] },
    { f: 'plain', n: '보리밭 창고', g: 'protect:3,1 rout', m: [',,H..H,,', ',..c...,', '..rrrr..', '.fr..rf.', ',,r,,r,,', ',,r,,r,,', '.or..ro.', '..rrrr..', ',..r...,', ',,.r..,,'] },
    { f: 'plain', n: '돌무더기 벌판', g: 'rout escape:0,5', m: ['..,..,..', '.,....,.', '..o..f..', 'f..,,..o', '..h..,..', '.,..h..,', 'o..,,..f', '..f..o..', '.,....,.', '..,..,..'] },
    { f: 'forest', n: '깊은 숲길', g: 'rout hold:4,5', m: [',f..r.f,', 'f...r..f', '.f.fr.f.', 'f..rr..f', '.ffr.ff.', '..frrf..', 'f.f.r.f.', '.f..r..f', 'f..rr..,', ',f.r..f,'] },
    { f: 'forest', n: '벌목장', g: 'protect:4,1 rout', m: ['f,.H.,,f', ',...c..,', '.,f..f,.', 'f..,,..f', 'ff.oo.ff', 'f..,,..f', '.f....f.', ',..ff..,', 'f......f', 'f,.,,.,f'] },
    { f: 'forest', n: '숲속 개울', g: 'rout escape:7,6', m: ['f,...,ff', ',.....,f', '.f..f...', 'f..f..f.', 'w=www=ww', '.,.f.,..', 'f..ff...', '.f....f.', ',..,,..,', 'ff,..,ff'] },
    { f: 'forest', n: '사냥꾼 오두막', g: 'seize:3,1 rout', m: ['ff....ff', 'f..T..Hf', '..f..f..', '.f.,,.f.', 'f..ff..f', '.,.ff.,.', 'f......f', '.ff..ff.', '...,,...', 'f,....,f'] },
    { f: 'hill', n: '쌍둥이 언덕', g: 'rout hold:4,4', m: [',,....,,', ',..hh..,', '........', '.hh..hh.', 'hh....hh', '.h....h.', '...oo...', '.,....,.', ',..hh..,', ',,....,,'] },
    { f: 'hill', n: '언덕 위 진지', g: 'seize:4,2 rout', m: ['..hhhh..', '.hh..hh.', '.h..T.h.', '.hh..hh.', '..h..h..', 'o......o', '..f..f..', '.,....,.', ',......,', ',,....,,'] },
    { f: 'hill', n: '좁은 고개', g: 'hold:3,4 rout escape:7,5', m: [',......,', '..h..h..', 'oo....oo', 'oohh.hoo', 'oh.....o', 'h..hh...', 'oo.h..oo', 'o......o', '..h..h..', ',......,'] },
    { f: 'coast', n: '갯벌 상륙', g: 'seize:4,1 rout', m: [',,.HH.,,', ',..rT..,', 'f..rr..f', '.hh..hh.', '........', '__o__o__', '________', 'w______w', '________', 'w__ww__w'] },
    // 배로 쳐들어오는 싸움(land:1)에만: 아래 두 줄이 바다, 치는 쪽은 배에서 내림
    { f: 'coast', land: 1, n: '배 닿는 모래밭', g: 'seize:4,1 rout', m: [',H.rr.H,', '..,rr,..', 'f..rr..f', '.h....h.', '..f..f..', '.o....o.', '________', '________', 'wDDwwDDw', 'wDDwwDDw'] },
    { f: 'coast', land: 1, n: '바람 부는 만', g: 'rout', m: ['f,.rr.,f', ',H.rr.H,', '...rr...', 'h......h', 'o..hh..o', '__f__f__', '________', '_o____o_', 'DDwDDwDD', 'DDwDDwDD'] },
    { f: 'coast', n: '부두 창고', g: 'protect:3,1 rout', m: ['.H....H.', '...c....', '.rrrrrr.', '.r.H.Hr.', '_r____r_', '_=_ww_=_', 'w=wwww=w', '__o__o__', '________', '________'] },
    { f: 'coast', n: '배 닿는 곶', g: 'escape:0,5 rout', m: [',,f..f,,', ',......,', '..h..h..', '.,.oo.,.', '_..,,..w', '___..__w', '_o____ww', '___oo___', '________', 'w______w'] },
    { f: 'castle', n: '정문', g: 'seize:3,0', m: ['.H.T..H.', '..rrr...', 's..r...s', '###G####', '...r....', '.f.r..f.', '...r..o.', ',..rr..,', ',...r..,', ',,..r.,,'] },
    { f: 'castle', n: '무너진 성벽', g: 'seize:4,0 rout', m: ['H...T..H', '...rr...', '.s.r..s.', 'u##G###u', '..,r,...', 'f..r...f', '.o.r.o..', '...r....', ',..rr..,', ',,.r..,,'] },
    { f: 'castle', n: '다리 앞 성', g: 'seize:3,0', m: ['..HT.H..', '...r....', 's..r...s', '###G##G#', 'www=ww=w', '...r..r.', '.f.rrrr.', '...r....', ',..r...,', ',,.r..,,'] },
    { f: 'castle', n: '바깥 창고 성', g: 'protect:4,1 seize:2,0', m: ['..T...H.', '..r.c...', '.s.rr.s.', '##G##G##', '..r..r..', '.or..ro.', '..r..r..', 'f.rrrr.f', ',..r...,', ',,.r..,,'] },
    { f: 'castle', n: '비탈 성', g: 'seize:4,0 escape:0,4', m: ['.H..T.H.', '...rr...', '.s..r.s.', 'G###G##u', '.h..r.h.', '..h.r...', '.o..r.f.', '....r...', ',..rr..,', ',,.r..,,'] },
    { f: 'snow', n: '얼음 골짜기', g: 'rout hold:3,4', m: ['**f..f**', '*......*', '..*oo*..', 'f.*..*.f', '**.**.**', '*.h..h.*', 'f......f', '..*oo*..', '*......*', '**f..f**'] },
    { f: 'snow', n: '눈 덮인 마을', g: 'protect:3,1 rout', m: ['*H*..*H*', '*..c...*', '..rrrr..', '*.r.*r.*', 'H.r**r.H', '*.r.*r.*', 'f.r..r.f', '*..**..*', '*......*', '**....**'] },
    { f: 'snow', n: '언 강 나루', g: 'rout escape:7,5 hold:5,4', m: ['*f....f*', '*..**..*', '.h....h.', '***..***', 'w=www=ww', '**.**...', '.f....f.', '*.o**o.*', '*......*', '**f..f**'] },
    { f: 'town', n: '장터 네거리', g: 'hold:3,4 rout', m: ['HS.SS.SH', 'SS.SS.SS', 'HH.SS.HH', 'HS.SS.SH', 'SSSSSSSS', 'SSSSSSSS', 'HS.SS.SH', 'HH.SS.HH', 'SS.SS.SS', 'HS.SS.SH'] },
    { f: 'town', n: '관청 앞길', g: 'seize:4,0 rout', m: ['HH.ST.HH', '.SSSSSS.', '.SHHHHS.', '.S.SS.S.', 'HS.SS.SH', 'HSSSSSSH', '.S.oo.S.', '.SH..HS.', '.SSSSSS.', 'H..SS..H'] },
    { f: 'town', n: '뒷골목', g: 'escape:0,5 protect:5,1', m: ['H..SS..H', '.SSSScS.', 'HS.HH.SH', 'HS.HH.SH', '.SSSSSS.', 'SSH.uHSS', '.SH..HS.', '.SSSSSS.', 'H.S..S.H', 'H.SSSS.H'] },
    { f: 'trench', n: '마주 선 참호', g: 'rout hold:3,4', m: ['...,,...', '..rcr...', 'ttt.tttt', '..x..x..', '.u....u.', 'u..uu..u', '..x..x..', 'tttt.ttt', '...r....', '...,,...'] },
    { f: 'trench', n: '굽은 참호', g: 'seize:4,1 protect:3,1', m: ['..,..,..', '.u..T.u.', 'tt.tttt.', '.ttt..tt', 'xx..xx..', '.u.u..u.', '..u..u..', 'x..xx..x', '.ttt.tt.', '...,,...'] },
    { f: 'ruin', n: '옛 신전 터', g: 'hold:4,4 rout', m: [',,u..u,,', ',..uu..,', '.o....o.', 'u..uu..u', '..u..u..', '..u..u..', 'u..uu..u', '.o....o.', ',..uu..,', ',,u..u,,'] },
    { f: 'ruin', n: '버려진 도시', g: 'escape:7,5 seize:3,1 rout', m: ['H.u..u.H', 'u..T...u', '.SSSSS..', 'uS.uu.S.', 'HS.oo.SS', '.SSuSSS.', 'u.S..S.u', '.o.SS.o.', 'u..SS..u', ',.u..u.,'] }
  ];
  // 작은 싸움 밑그림 11장 (sm: 종류). 양쪽이 가까이서 시작
  MAPS.push(
    { sm: 'bandit', f: 'forest', n: '숲길 매복', g: 'rout', m: ['ff,..,ff', 'f..ff..f', '...rr...', '.f.r..f.', 'ff.r.oof', 'f..rr..f', '.f..r.f.', '...rr...', 'f..r...f', 'ff,r.,ff'] },
    { sm: 'bandit', f: 'plain', n: '외딴 곳간', g: 'protect:4,2 rout', m: [',,H,,H,,', ',..rr..,', '.f..c.f.', '...rr...', '.o....f.', '.f.rr.o.', '...rr...', '..f..f..', ',..rr..,', ',,,rr,,,'] },
    { sm: 'bandit', f: 'hill', n: '도적 고개', g: 'rout', m: ['oo.hh.oo', 'o......o', '..h..h..', '.h....f.', 'oo.hh.oo', 'o......o', '.f....h.', '..h..h..', 'o......o', 'oo.,,.oo'] },
    { sm: 'bandit', f: 'town', n: '술렁이는 장터', g: 'protect:3,2 rout', m: ['HS.SS.SH', 'SS.SS.SS', '.S..SS..', 'H.SSSS.H', 'HS....SH', 'SS.HH.SS', 'SS.SS.SS', 'H.SSSS.H', '.S....S.', 'HS.SS.SH'] },
    { sm: 'border', f: 'plain', n: '경계 돌 앞', g: 'seize:3,2 rout', m: [',,....,,', ',..rr..,', '..f..f..', '.h....h.', '...rr...', 'f..oo..f', '.h....h.', '..f..f..', ',..rr..,', ',,....,,'] },
    { sm: 'border', f: 'plain', n: '물길 다툼', g: 'rout', m: [',,....,,', ',..rr..,', '..f..f..', '........', 'w=ww=ww=', '........', '..f..f..', '...rr...', ',..rr..,', ',,....,,'] },
    { sm: 'border', f: 'hill', n: '산등성이 초소', g: 'seize:4,2 rout', m: ['.,....,.', '..h..h..', '.h....h.', '...hh...', 'f......f', '..o..o..', '.h....h.', '...ff...', '..h..h..', '.,....,.'] },
    { sm: 'duel', f: 'plain', n: '약속한 들판', g: 'duel', m: [',,,,,,,,', ',f....f,', '........', '..,..,..', '...rr...', '...rr...', '..,..,..', '........', ',f....f,', ',,,,,,,,'] },
    { sm: 'duel', f: 'ruin', n: '무너진 뜰', g: 'duel', m: ['u,....,u', ',.o..o.,', '........', '.u....u.', '...uu...', '...uu...', '.u....u.', '........', ',.o..o.,', 'u,....,u'] },
    { sm: 'shore', f: 'coast', n: '고깃배 마을', g: 'protect:3,2 rout', m: [',H....H,', ',..rr..,', '.f..r.f.', '...rr...', '.H....H.', '__f__f__', '________', '__o__o__', '________', 'w_ww_w_w'] },
    { sm: 'shore', f: 'coast', n: '모래 언덕', g: 'rout', m: [',,f..f,,', ',......,', '..h..h..', '.f....f.', '..o..o..', '__h__h__', '________', '_o____o_', '________', 'ww____ww'] });
  const SMALL = ['bandit', 'border', 'duel', 'shore'];
  const smallKind = q => { const k = String(q.kind || ''), f = q.field; if (SMALL.includes(k)) return k; if (SMALL.includes(f)) return f; return /duel|결투/.test(k) ? 'duel' : /bandit|robber|revolt|도적/.test(k) || (/raid|약탈/.test(k) && f !== 'coast') ? 'bandit' : /shore|coast|raid|pirate|바닷|습격/.test(k) ? 'shore' : /border|skirmish|국경|다툼/.test(k) ? 'border' : f === 'coast' ? 'shore' : f === 'forest' ? 'bandit' : 'border'; };
  const FIELDS = ['plain', 'forest', 'hill', 'coast', 'castle', 'snow', 'town', 'trench', 'ruin'];

  /* ---------- 병과 × 시대 ---------- [움직임, 최소거리, 최대거리] */
  const CLS = ['melee', 'guard', 'range', 'fast', 'siege', 'medic'];
  const DM = .74, HS = 1.4, HB = [.2, .12, .12, .11, .05, .07, .2]; // 피해(옛 판)·체력 눈금, 지키는 쪽 땅 이점(시대별)
  const MR = {
    melee: [[4, 1, 1], [4, 1, 1], [4, 1, 1], [4, 1, 1], [4, 1, 2], [4, 1, 2], [4, 1, 2]],
    guard: [[4, 1, 1], [3, 1, 1], [3, 1, 2], [3, 1, 1], [3, 1, 2], [3, 1, 3], [5, 1, 2]],
    range: [[4, 1, 2], [4, 2, 3], [3, 2, 3], [3, 1, 3], [4, 2, 4], [4, 2, 4], [4, 2, 5]],
    fast: [[5, 1, 1], [6, 1, 1], [5, 1, 1], [6, 1, 2], [6, 1, 1], [5, 1, 2], [6, 1, 3]],
    siege: [[4, 1, 1], [3, 2, 3], [2, 3, 5], [2, 2, 5], [3, 3, 6], [2, 3, 7], [4, 3, 7]],
    medic: [[4, 1, 1], [4, 1, 1], [4, 1, 1], [4, 1, 1], [4, 1, 1], [4, 1, 1], [5, 1, 1]]
  };
  const BASE = { melee: [22, 11, 5, 6], guard: [25, 9, 7, 4], range: [17, 10, 3, 6], fast: [21, 11, 4, 9], siege: [17, 12, 3, 2], medic: [18, 6, 3, 5] }; // 체력 힘 막기 빠르기
  const mt = (c, e) => c === 'fast' ? (e < 1 ? 0 : e < 5 ? 1 : 3) : c === 'siege' ? (e < 2 ? 0 : e < 6 ? 2 : 3) : 0; // 0 걷기 1 말 2 바퀴 3 장갑
  const isGun = (c, e) => e >= 3 && c !== 'siege' && c !== 'medic' && MR[c][e][2] > 1;
  // 시대별 상성: a>b = a가 b에게 강함
  const ADV = ['guard>melee melee>range range>guard fast>range guard>fast', 'guard>fast fast>range range>melee melee>guard fast>siege', 'guard>fast fast>range range>melee melee>guard fast>siege',
    'guard>fast melee>fast fast>range range>guard siege>guard fast>siege range>melee', 'guard>fast fast>siege siege>guard range>melee melee>siege range>guard', 'guard>melee melee>fast fast>guard siege>guard range>melee fast>range',
    'fast>melee guard>fast melee>guard fast>range siege>guard range>melee'].map(s => new Set(s.split(' ')));

  /* ---------- 새 판(rv 2) 값 ---------- */
  const V2 = B => B.rv >= 2, WIN = { melee: 'guard', guard: 'fast', fast: 'range', range: 'melee' }; // 이기는 고리 하나
  const N2 = { dm: 1.05, good: 1.5, poor: .7, cap: 1.8, star: .05, ace: 1, pin: 1.5, cost: 35, back: .8, lv: .35, lh: .35, hb: [.09, .2, .04, .08, .08, .04, .24] };
  // 플레이어가 누를 때 상대 [체력, 힘]: 작은/큰 × 우리가 칠 때/지킬 때, 결투, 바깥 침략, 장수 없는 도적
const SOFT = { smA: [.88, .92], smD: [.81, .89], bigA: [.625, .845], bigD: [.64, .87], duelA: [.84, .9], duelD: [.72, .85], raid: [.74, .92], noneA: [.97, .95], noneD: [.93, .94] };
  // 출전 판(rv 3): 사람 수가 달라도 병사 수가 이기고 짐을 정하도록 한 사람 힘을 맞춤. soft=상대 [체력, 힘], crowd=수 차이를 갚는 몫, troop=병사 차이가 한 사람 힘에 먹는 몫, arm=새 무기 힘
  const SO = { soft: { A: [.9, .95], D: [1.07, 1.07] }, crowd: .55, troop: .19, lo: .4, hi: 2.5, arm: 1.1, hp: .66, eA: [.95, .98, 1.02, 1, 1.03, 1.05, 1], eD: [.9, 1.05, 1, 1.05, .975, 1.01, .94], most: 8, lead: 2, post: 16, lone: 3, care: .12, hero: 1, chief: 1, /* 곳마다 다른 값: 앞으로 당겨 서는 칸, 체력, 수 차이를 갚는 몫(없으면 위의 값) */ at: { coast: { near: 1, hp: .58, crowd: .65 }, forest: { near: 1, hp: .62, crowd: .655 }, pass: { crowd: .7 }, field: { crowd: .65 } }, near: [2, 2, 2, 2, 2, 1, 1], gate: [6, 2], hpF: [.48, .49, .5, .5, .53, .6, .66], place: { front: 1.12, field: 1.125, pass: 1.11, forest: 1.175, coast: 1.36 }, /* 곳마다 시대 일곱: 말한 확률에 맞춘 몫(2027-01-02) */ /* 판 밑그림과 수도(끝까지 버팀)마다: 우리가 칠 때 [시대 일곱] */ mapK: { '바깥 창고 성': [1, 1.035, 1.04, 1.02, 1.035, 1, 1], '다리 앞 성': [1, 1.035, 1, 1, 1.02, 1, 1], '굽은 참호': [1, 1, 1, 1, 1, 1.055, 1.015], '마주 선 참호': [1, 1, 1, 1, 1, .97, 1.015] }, capK: [1, 1.01, 1.01, 1.015, 1.03, 1.04, 1.055], townK: [1, 1, 1, 1, 1, .99, .98], placeE: { field: [.96, 1.12, .965, 1, .95, 1.08, 1.04], pass: [.97, 1.09, .96, .985, .93, 1.06, 1.04], forest: [.97, 1.12, .95, .985, .935, 1.03, 1], coast: [.9, 1.125, 1.015, 1.035, .95, 1.06, .97] } };
  SO.crowdE = [.55, .55, .55, .55, .55, .42, .42]; // 마을 앞을 칠 때 사람 수 차이를 갚는 몫(시대 일곱). 대전·현대는 몇 차례에 끝나 덜 갚음
  SO.troopE = [.19, .15, .15, .14, .19, .23, .25]; // 마을 앞을 칠 때 병사 차이가 한 사람 힘에 먹는 몫(시대 일곱): 배수마다 말한 확률과 기울기를 맞춤
  SO.fit = { A: [1.04, 1.01, 1.02, .938, 1, 1.13, 1.13], D: [1.15, .98, 1.03, .948, .978, 1.03, .988] }; // 상대 [체력, 힘]에 한 번 더 곱함. 특기·부대·정찰이 들어온 뒤의 진짜 저장으로 다시 맞춘 값(2027-01-02, test/auto_fit.js)
  // 마을 앞 싸움에서 치는 쪽 힘에 곱하는 몫 [성벽 0,1,2,3단] × 시대. 성벽 그림·활잡이가 이미 막는 만큼과 합쳐, 맡긴 싸움(people.js facts의 wall)과 단마다 비슷하게 깎이도록 잰 값
  const WALL = [[1.05, 1.14, 1.14, 1.08], [0.907, 1.075, 1.045, 1.11], [1.044, 1.017, 1.015, 1.009], [0.936, 1.07, 1.003, 1.004], [0.895, 0.92, 0.93, 0.922], [0.876, 0.905, 0.909, 0.912], [0.851, 0.812, 0.831, 0.88]], WALLD = [[1.03, 0.99, 0.91, 0.78], [1.108, 1.021, 1.066, 1.066], [1.022, 0.976, 0.948, 0.927], [0.955, 1.064, 1.017, 0.973], [0.874, 0.868, 0.956, 0.947], [0.861, 0.853, 0.832, 0.795], [0.988, 0.98, 1.039, 0.993]]; // WALLD는 우리가 지킬 때
  const EVEN = { hp: .05, atk: .03, wall: .1, wallAtk: .06 }; // 병사가 비슷한데(0.8~1.25배) 우리가 큰 싸움을 걸 때 더 낮추는 몫, wall은 성벽 위 활잡이가 있을 때 더. 1.75배 넘게 차이 나면 0
  const stars = p => ISLE.People && ISLE.People.stars ? ISLE.People.stars(p) : 0; // 살아남은 싸움 수 → 별은 people.js에서만 셈

  /* ---------- 특기 ---------- k: atk 한 명, area 주변까지, self 자기·옆 사람, ally 동료에게 */
  const SK = {
    ambush: { name: '매복', k: 'atk', cost: 30, mul: 1.15, amb: 1, d: '숲이나 집에 숨어 있다 치면 치명타' }, javelin: { name: '무거운 창 던지기', k: 'atk', cost: 30, mul: 1.1, rng: [1, 2], nb: 1, d: '두 칸까지 던지고 반격을 안 받음' },
    smash: { name: '내려치기', k: 'atk', cost: 35, mul: 1.4, d: '온 힘으로 크게 침' }, bayonet: { name: '총검 돌격', k: 'atk', cost: 35, mul: 1.3, rng: [1, 1], push: 1, d: '찌르고 한 칸 밀어냄' },
    grenade: { name: '수류탄', k: 'area', cost: 35, mul: 1, rng: [1, 2], nc: 1, nb: 1, d: '엄폐를 무시하고 옆 칸까지' }, brace: { name: '창 세우기', k: 'self', cost: 25, buff: 'brace', v: .5, d: '덤비는 적에게 되갚는 힘이 커짐' },
    shield: { name: '방패벽', k: 'self', cost: 30, buff: 'shield', v: .3, near: 1, d: '나와 옆 동료가 덜 다침' }, phalanx: { name: '장창 방진', k: 'self', cost: 30, buff: 'brace', v: .6, near: 1, d: '나와 옆 동료의 반격이 커짐' },
    square: { name: '사각 대형', k: 'self', cost: 30, buff: 'shield', v: .3, near: 1, d: '등을 맞대고 막음' }, suppress: { name: '제압 사격', k: 'area', cost: 35, mul: .65, nb: 1, pin: 1, d: '맞은 적은 다음 차례에 잘 못 움직임' },
    missile: { name: '대전차 미사일', k: 'atk', cost: 40, mul: 1.1, rng: [2, 4], nb: 1, veh: 1.5, d: '장갑차에 아주 강함' }, arrows: { name: '화살비', k: 'area', cost: 35, mul: .8, nb: 1, d: '옆 칸 적까지 화살을 퍼부음' },
    pierce: { name: '꿰뚫는 화살', k: 'atk', cost: 35, mul: 1.2, nc: 1, d: '방패와 엄폐를 뚫음' }, volley: { name: '일제 사격', k: 'atk', cost: 40, mul: 1.4, d: '한꺼번에 쏨' },
    aim: { name: '조준 사격', k: 'atk', cost: 35, mul: 1.25, far: 1, d: '한 칸 더 멀리 정확히' }, snipe: { name: '숨은 저격', k: 'atk', cost: 40, mul: 1.35, nb: 1, amb: 1, d: '숨어서 쏘면 치명타, 반격 없음' },
    drone: { name: '정찰 드론', k: 'atk', cost: 30, mul: .6, rng: [1, 6], nb: 1, ind: 1, mark: .25, d: '적 자리를 알려 모두가 더 세게 침' }, drive: { name: '몰아붙이기', k: 'atk', cost: 30, mul: 1.15, push: 1, d: '치고 한 칸 밀어냄' },
    charge: { name: '돌격', k: 'atk', cost: 40, mul: 1.4, run: 1, rng: [1, 1], d: '세 칸 넘게 달려와 치면 더 셈' }, breakth: { name: '돌파', k: 'atk', cost: 40, mul: 1.3, push: 1, d: '밀고 들어가 줄을 무너뜨림' },
    fire: { name: '불 지르기', k: 'atk', cost: 25, mul: 1, burn: 1, d: '선 자리에 불이 붙음. 비와 눈에는 안 됨' }, stones: { name: '돌 세례', k: 'area', cost: 35, mul: .8, nb: 1, d: '옆 칸 적까지' },
    boulder: { name: '큰 돌', k: 'area', cost: 40, mul: 1.15, nb: 1, nc: 1, d: '엄폐도 부숨' }, shell: { name: '포격', k: 'area', cost: 40, mul: 1.1, nb: 1, d: '둘레까지 터짐' },
    smoke: { name: '연막', k: 'ally', cost: 25, rng: [0, 4], d: '동료 둘레를 가려 총알을 피함' }, aid: { name: '응급 처치', k: 'ally', cost: 25, rng: [0, 1], heal: 16, d: '크게 치료하고 묶임을 풀어 줌' },
    rally: { name: '함성', k: 'self', cost: 30, buff: 'rally', v: .15, near: 1, d: '나와 옆 동료의 힘이 오름' }, cover: { name: '엄호', k: 'self', cost: 25, buff: 'shield', v: .2, near: 1, d: '나와 옆 동료를 지켜 줌' },
    torch: { name: '숲에 불 놓기', k: 'tile', on: 'forest', cost: 25, rng: [1, 2], d: '숲이 타서 안에 있으면 다치고, 바람 부는 쪽 숲으로 번짐' }, cut: { name: '다리 끊기', k: 'tile', on: 'bridge', cost: 30, rng: [1, 1], d: '다리가 물에 떨어져 못 건넘. 마지막 길은 못 끊음' }
  };
  const SKC = {
    melee: ['ambush', 'javelin', 'smash', 'bayonet', 'bayonet', 'grenade', 'grenade'], guard: ['brace', 'shield', 'phalanx', 'grenade', 'square', 'suppress', 'missile'],
    range: ['ambush', 'arrows', 'pierce', 'volley', 'aim', 'snipe', 'drone'], fast: ['drive', 'charge', 'charge', 'charge', 'charge', 'breakth', 'breakth'],
    siege: ['fire', 'stones', 'boulder', 'shell', 'shell', 'shell', 'shell'], medic: ['aid', 'aid', 'aid', 'aid', 'aid', 'aid', 'aid']
  };
  const GOOD = { shield: '덜 다침', brace: '반격 준비', rally: '힘이 오름', pin: '발이 묶임', mark: '자리가 드러남' };

  /* ---------- 말 ---------- */
  const SAY = {
    foe: ['{f}, 여기서 만나는군.', '{f}! 그날을 잊은 적이 없다.', '오늘은 끝을 보자, {f}.', '{f}, 네 얼굴만은 못 잊는다.'], foeBack: ['나도 기다렸다.', '아직 살아 있었나.', '말은 됐다. 덤벼라.', '그 빚, 여기서 갚지.'],
    friendDie: ['{f}! 정신 차려!', '{f}... 내가 갚아 주마.', '안 돼, {f}!'], friendFoe: ['{f}, 너와는 싸우기 싫었다.', '비켜 줘, {f}. 부탁이다.'], friendBack: ['나도 그래. 하지만 물러설 수 없어.', '살아서 다시 보자, {f}.', '오늘만은 벗이 아니다.'],
    kill: { '용감': ['다음은 누구냐!', '길이 열렸다!'], '침착': ['하나 줄었다. 줄을 지켜라.', '서두르지 마라.'], '다혈질': ['봤느냐! 다 덤벼!', '아직 안 끝났다!'], '충성': ['나라를 위해서다.', '약속은 지켰다.'], '야망': ['내 이름을 기억해라.', '이 공은 내 것이다.'], '다정': ['미안하다. 편히 쉬어라.', '이런 싸움은 싫은데.'] },
    die: { '용감': ['물러서지... 마라...'], '침착': ['뒤를... 부탁한다.'], '다혈질': ['젠장, 여기까진가...'], '충성': ['끝까지 못 모셔... 죄송합니다.'], '야망': ['아직... 할 일이 많은데...'], '다정': ['모두... 살아서 돌아가.'] },
    boss: ['대장이 쓰러졌다! 어떡하지!', '대장님이! 줄이 무너진다!']
  };

  /* ---------- 만들기 ---------- */
  const _r = () => ISLE.rng(0);
  function R(B) { const f = _r(); f.setState(B.rs); const g = () => { const v = f(); B.rs = f.state(); return v; }; g.int = n => Math.floor(g() * n); g.pick = l => l[g.int(l.length)]; g.chance = p => g() < p; return g; }
  const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ h >>> 15) >>> 0; };
  const at = (B, x, y) => B.tiles[y * W + x], tileObj = (B, i, side) => ({ id: 't' + i, prop: true, kind: B.tiles[i], side, name: TILE[B.tiles[i]].n, x: i % W, y: i / W | 0, hp: 1, mhp: 1, def: 0, alive: true }),
    U = (B, id) => B.units.find(u => u.id === id) || B.props.find(p => p.id === id) || (/^t\d+$/.test(id) ? tileObj(B, +id.slice(1), null) : undefined);

  function mkUnit(o) {
    const { cls, era, level } = o, m = MR[cls][era], b = BASE[cls], armor = mt(cls, era) === 3, h = hash(o.id + ':' + (o.hid == null ? o.name : o.hid));
    const hp = Math.round((b[0] + level * .4 * N2.lh + (armor ? 2 : 0) + h % 3 - 1) * o.str * HS);
    return {
      id: o.id, hid: o.hid == null ? null : o.hid, name: o.name, side: o.side, nation: o.nation, cls, era, level, x: 0, y: 0, hp, mhp: hp,
      star: o.star || 0, atk: Math.round(b[1] + level * .16 * N2.lv + (h >> 3) % 3 - 1), def: Math.round(b[2] + level * .1 * N2.lv + (armor ? 1 : 0)), spd: b[3] + ((h >> 6) % 3) - 1,
      mov: m[0], rng: [m[1], m[2]], guts: 40 + (o.trait === '충성' ? 15 : 0) + (o.hid == null ? 0 : 10), skills: [SKC[cls][era]],
      boss: !!o.boss, moved: false, acted: false, alive: true, exp: o.exp || 0, face: o.face, sex: o.sex || 'm', color: o.color, trait: o.trait || null, friends: o.friends || [], foes: o.foes || [], house: o.house,
      man: o.man == null ? undefined : o.man, home: o.home, arm: o.arm ? 1 : undefined, mt: mt(cls, era), setup: cls === 'siege' && era >= 2 && era <= 5, buffs: [], got: 0, kills: 0, met: []
    };
  }
  // 병과는 기술이 나온 뒤에만: 아직이면 활잡이는 곤봉꾼으로, 그 밖은 앞 시대 무기로
  const NEED = { fast1: ['horse', 'cav'], siege3: ['cannon'], range3: ['powder'], siege5: ['tank'], fast5: ['car'], fast6: ['tank', 'plane'] };
  function kit(S, nat, c, era) { if (era < 1) { const b = ISLE.People && ISLE.People.bow; return { cls: c === 'range' && S && b && !b(S, 0) ? 'melee' : c, era }; } const q = NEED[c + era]; return { cls: c, era: q && nat && nat.techs && !q.some(t => nat.techs.includes(t)) ? era - 1 : era }; }
  const WX = .45; // 성벽 활잡이는 반쪽 힘(온전한 한 명이면 3단 성을 칠 때 이길 확률이 65%에서 17%로 뚝 떨어짐)
  function team(B, req, S, side, n, str, avg, rnd, bows) {
    const men = (req.sortie && req.sortie.men && req.sortie.men[side] || []).slice(), big = B.rv === 3;
    const ids = (side === 'att' ? req.attHeroes : req.defHeroes) || [], ppl = (S && S.people) || [], nid = req[side], nat = S && S.nations && S.nations.find(q => q.id === nid);
    const era = B.era[side], color = nat ? nat.color : side === 'att' ? 0 : 1, out = [], hs = ids.map(i => typeof i === 'object' ? i : ppl.find(p => p.id === i)).filter(p => p && p.died == null).slice(0, n);
    let bi = hs.findIndex(p => p.ruler || (nat && nat.ruler === p.id)); if (bi < 0) bi = 0;
    hs.forEach((p, i) => out.push(mkUnit({ id: side[0] + i, hid: p.id, name: p.name, side, nation: nid, ...kit(S, nat, CLS.includes(p.cls) ? p.cls : 'melee', era), level: clamp(p.level || 1, 1, 30), str, boss: i === bi, exp: (p.exp || 0) % 100, face: p.face, sex: p.sex, color, trait: p.trait, friends: p.friends, foes: p.foes, house: p.house, star: stars(p) }))); if (ISLE.Feats) hs.forEach((p, i) => ISLE.Feats.give(out[i], p, S, B));
    const want = B.field === 'castle' && side === 'att' ? ['melee', 'siege', 'guard', 'range', 'fast', 'medic'] : rnd.chance(.5) ? ['guard', 'range', 'melee', 'fast', 'medic', 'siege'] : ['guard', 'range', 'fast', 'melee', 'siege', 'medic'], cnt = {}; for (let i = want.length; i--;) if (kit(S, nat, want[i], era).cls !== want[i]) want.splice(i, 1);
    out.forEach(u => cnt[u.cls] = (cnt[u.cls] || 0) + 1);
    if (big) while (out.length < n && men.length) { // 이름 있는 병사: 무기가 병과를, 새 무기가 시대를 정함
      const m = men.shift(), q = kit(S, nat, CLS.includes(m.k) ? m.k : 'melee', m.arm || era < 1 || m.k === 'siege' || m.k === 'medic' ? era : era - 1), i = out.length; cnt[q.cls] = (cnt[q.cls] || 0) + 1;
      const u = mkUnit({ id: side[0] + i, name: m.name, side, nation: nid, ...q, level: clamp(Math.round(avg - 1), 1, 30), str, boss: !i, face: hash(m.name + m.id) % 99999, sex: m.sex || 'm', color, star: m.star || 0, man: m.id, home: m.home, arm: m.arm }); if (m.arm) u.atk = Math.round(u.atk * SO.arm); out.push(u);
    }
    while (out.length < Math.min(big ? 14 : 7, n + bows)) {
      const c = out.length >= n && kit(S, nat, 'range', era).cls === 'range' ? 'range' : want.slice().sort((a, b) => (cnt[a] || 0) - (cnt[b] || 0) || want.indexOf(a) - want.indexOf(b))[0]; cnt[c] = (cnt[c] || 0) + 1;
      const i = out.length, x = i >= n ? WX : 1; out.push(mkUnit({ id: side[0] + i, name: !i ? (side === 'att' && B.small === 'bandit' ? '도적 두목' : side === 'att' && (B.small === 'shore' || req[side] < 0) ? '적 대장' : ISLE.clsName(c, kit(S, nat, c, era).era) + ' 대장') : ISLE.clsName(c, kit(S, nat, c, era).era) + (cnt[c] > 1 ? ' ' + cnt[c] : ''), side, nation: nid, ...kit(S, nat, c, era), level: clamp(Math.round(avg - 1), 1, 30), str: str * x, boss: !i, face: hash(B.id + side + i) % 99999, sex: 'm', color })); if (x < 1) { const u = out[i]; u.atk = Math.round(u.atk * .55); u.name = '성벽 ' + ISLE.clsName(u.cls, u.era); if (big) u.bow = 1; } else if (men.length && i) { const u = out[i], m = men.shift(); u.name = m.name; u.man = m.id; u.home = m.home; u.sex = m.sex || 'm'; } // 작은 싸움도 병사 이름은 나옴
    }
    return out;
  }
  function create(req, S, opt) {
    opt = opt || {}; const seed = opt.seed != null ? opt.seed : hash(req.id + '|' + req.att + '|' + req.def + '|' + (S && S.year || 0));
    const eA = clamp(req.eraA | 0, 0, 6), eD = clamp(req.eraD | 0, 0, 6), top = Math.max(eA, eD), field = FIELDS.includes(req.field) ? req.field : 'plain', ps = opt.playerSide || null;
    const B = { id: req.id, w: W, h: H, seed, rs: seed >>> 0, req, tiles: [], units: [], props: [], fires: [], smoke: [], turn: 1, side: 'att', over: null, field, season: req.season || 'summer', era: { att: eA, def: eD }, playerSide: ps, foeBrain: opt.brain || 'easy', weather: 'clear', ver: 0, start: [], rv: 2 };
    const so = req.sortie && req.sortie.n && !req.small && !SMALL.includes(req.field) && req.att >= 0 ? req.sortie : null; if (so) { B.rv = 3; B.spot = so.place; if (so.air && top >= 5) B.air = { att: eA >= 5 ? so.air.att | 0 : 0, def: eD >= 5 ? so.air.def | 0 : 0 }; }
    const rnd = R(B); for (let i = 0; i < 4; i++) rnd();
    const sk0 = req.small || SMALL.includes(req.field) ? smallKind(req) : null; let pool = MAPS.filter(m => sk0 ? m.sm === sk0 : !m.sm && m.f === field && !m.land); if (field === 'coast' && !sk0 && ISLE.Seasky && ISLE.Seasky.on() && (req.sea || req.isle != null || req.att === -2)) pool = MAPS.filter(m => m.land); if (sk0 && pool.some(m => m.f === field)) pool = pool.filter(m => m.f === field); else if (sk0) pool = pool.filter(m => m.f !== 'town'); if (so && so.place === 'pass') pool = MAPS.filter(m => m.n === '좁은 고개'); // 좁은 곳은 좁은 밑그림으로
    const mp = opt.map != null ? MAPS[opt.map] : rnd.pick(pool), fx = rnd.chance(.5), fy = ps === 'def';
    B.map = MAPS.indexOf(mp); B.place = mp.n; const sm = B.small = mp.sm || null; if (sm) B.field = mp.f;
    const T = c => [fx ? W - 1 - c[0] : c[0], fy ? H - 1 - c[1] : c[1]];
    const w = rnd(); B.weather = B.season === 'winter' ? (w < .4 ? 'snow' : 'clear') : w < (B.season === 'summer' ? .25 : .15) ? 'rain' : 'clear';
    B.tiles = Array(N).fill('plain');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let t = KEY[mp.m[y][x]] || 'plain';
      if (top < 3 && t === 'street') t = 'road'; if (top < 4 && t === 'wire') t = 'forest'; if (top === 0 && t === 'road') t = 'plain';
      if (top >= 5 && t === 'house' && rnd.chance(.25)) t = 'rubble'; if (B.season === 'winter' && (t === 'grass' || (t === 'plain' && rnd.chance(.35)))) t = 'snow';
      if (t === 'plain' && B.season !== 'winter' && field !== 'trench' && y > 1 && y < 8 && rnd.chance(.05)) t = top >= 5 ? 'rubble' : 'forest'; else if (t === 'forest' && rnd.chance(.12)) t = 'grass';
      const p = T([x, y]); B.tiles[p[1] * W + p[0]] = t;
    }
    // 목표
    const gs = mp.g.split(' ').map(s => { const q = s.split(':'); return { kind: q[0], cell: q[1] ? q[1].split(',').map(Number) : null }; });
    if (gs.some(q => q.kind === 'rout')) gs.push({ kind: 'boss', cell: null }); let g2 = gs.filter(q => sm === 'duel' ? q.kind === 'duel' : sm ? q.kind === 'boss' : q.kind === 'boss' || q.kind === 'seize' || q.kind === 'protect'); if (so && so.place === 'front' && top > 5) g2 = []; /* 현대는 두세 차례에 깃발에 닿아 성벽·참호가 소용없었음: 대장 잡기로만 */ if (!g2.length) g2 = [{ kind: 'boss', cell: null }]; // 옛 목표(rout·hold·escape)는 opt.goal로만
    const g = (opt.goal && (gs.find(q => q.kind === opt.goal) || (opt.goal === 'boss' && { kind: 'boss', cell: null }))) || rnd.pick(g2), c = g.cell ? T(g.cell) : null, seat = top >= 5 ? '지휘소' : field === 'castle' ? '성 안 깃발' : sm ? '경계 깃발' : '본진';
    const txt = { boss: ['적 대장 잡기', '적 대장 잡기'], rout: ['적을 무너뜨리기', '적을 막아 내기'], seize: [seat + ' 차지하기', seat + ' 지키기'], hold: ['표시된 자리를 세 차례 차지하기', '표시된 자리를 세 차례 차지하기'], escape: ['적 대장이 달아나기 전에 잡기', '대장을 표시된 자리로 빼내기'], protect: ['창고 부수기', '창고 지키기'], duel: ['상대 대장을 쓰러뜨리기', '상대 대장을 쓰러뜨리기'] }[g.kind];
    B.maxTurn = { boss: 12, rout: 12, seize: 11, hold: 11, escape: 11, protect: 10 }[g.kind]; if (sm) B.maxTurn = 6;
    B.goal = { kind: g.kind, att: txt[0], def: txt[1], cell: c ? { x: c[0], y: c[1] } : null, score: { att: 0, def: 0 }, need: 3 };
    if (c && g.kind === 'seize') B.tiles[c[1] * W + c[0]] = 'throne'; else if (c && g.kind === 'protect') B.tiles[c[1] * W + c[0]] = 'camp'; else if (c && g.kind === 'escape') B.tiles[c[1] * W + c[0]] = 'road';
    const city = S && S.cities && req.city != null && (typeof req.city === 'object' ? req.city : S.cities.find(q => q.id === req.city)), wl = clamp(req.sea ? 0 : city && city.wall || 0, 0, 3);
    B.tiles.forEach((t, i) => { if (t === 'gate') B.props.push({ id: 'g' + i, prop: true, kind: 'gate', side: 'def', name: top >= 5 ? '바리케이드' : top ? '성문' : '울타리 문', x: i % W, y: i / W | 0, hp: so ? SO.gate[0] + wl * SO.gate[1] : 18 + wl * 6, mhp: so ? SO.gate[0] + wl * SO.gate[1] : 18 + wl * 6, def: 2, alive: true }); });
    if (g.kind === 'protect') B.props.push({ id: 'store', prop: true, kind: 'store', side: 'def', name: top >= 5 ? '보급 창고' : '곡식 창고', x: c[0], y: c[1], hp: sm ? (req.att === -2 ? 56 : 40) : 60, mhp: sm ? (req.att === -2 ? 56 : 40) : 60, def: 2, alive: true });
    // 사람 수와 힘: 병력 비로 한 명 더·덜, 남는 차이는 체력으로
    const tA = Math.max(1, req.attTroops || 1), tD = Math.max(1, req.defTroops || 1), rt = Math.log2(tA / tD), big = Math.max((req.attHeroes || []).length, (req.defHeroes || []).length) >= 5 ? 5 : 4;
    const raid = !sm && req.att < 0, none = sm && !((ps === 'att' ? req.defHeroes : req.attHeroes) || []).length; if (raid && !opt.brain) B.foeBrain = 'normal'; B.garrison = !sm && rt > .55 && !(so && ps === 'def'); /* 출전 판에서 우리가 적은 수로 지킬 때는 밀집 버티기가 오히려 져서 끔 */ // 지키는 쪽이 많이 적으면 버티기
    const num = s => so ? clamp(so.n[s] | 0, 1, 12) : sm ? clamp(Math.max(3, big === 5 ? 4 : Math.max((req.attHeroes || []).length, (req.defHeroes || []).length)) + (sm !== 'duel' && (s === 'att' ? rt : -rt) > 1.2 ? 1 : 0), 3, 4) : clamp(big + (s === 'att' ? 1 : -1) * (rt > 1.2 ? 1 : rt < -1.2 ? -1 : 0) + (ps && s !== ps ? 1 : 0), 3, ps && s !== ps ? 6 : 5);
    const lv = ids => { const l = (ids || []).map(i => typeof i === 'object' ? i : S && S.people && S.people.find(p => p.id === i)).filter(Boolean).map(p => p.level || 1); return l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0; };
    const ready = s => { const n = S && S.nations && S.nations.find(q => q.id === req[s]); return n ? Math.sqrt((1 + (n.drill || 0) / 400) * (ISLE.CRAFT === true && ISLE.Craft ? ISLE.Craft.pow(S, n, s) : 1) * (s === 'def' && n.guard > S.year ? 1.15 : 1) * (s === 'def' && ISLE.Culture ? 1 + .02 * ISLE.Culture.pow(n, 'hunt') : 1)) : 1; }; // 훈련·지키기: 체력은 이기고 지는 데 더 크게 먹혀서 제곱근(맡긴 싸움과 비슷하게)
    const soft = raid ? SOFT.raid : none ? SOFT[ps === 'att' ? 'noneA' : 'noneD'] : SOFT[(sm === 'duel' ? 'duel' : sm ? 'sm' : 'big') + (ps === 'att' ? 'A' : 'D')];
    const even = ps === 'att' && !sm && !raid ? clamp((.8 - Math.abs(rt)) / .45, 0, 1) : 0, wa = wl > 1 ? 1 : 0, ease = [1 - even * (EVEN.hp + EVEN.wall * wa), 1 - even * (EVEN.atk + EVEN.wallAtk * wa)];
    const capt = !!(city && (city.capital || (S.nations || []).some(n => n.id === req.def && n.capital === city.id))), mk = so && ps === 'att' ? ((SO.mapK[mp.n] || [])[eD] || 1) * (capt ? SO.capK : SO.townK)[eD] : 1;
    const wx = so && so.place === 'front' ? (ps === 'def' ? WALLD : WALL)[eD][wl] : 1;
    const sf = ps ? SO.soft[ps === 'att' ? 'A' : 'D'].map(v => ISLE.FEATS === true && ps === 'att' ? v * .99 : v).map(v => v * (so && SO.fit ? SO.fit[ps === 'att' ? 'A' : 'D'][B.era[ps]] : 1)) : [1, 1], /* 특기를 켜면 지키는 쪽이 조금 이로워서(칠 때 960판 잼: 곱 없이 57/47, 넣고 57/58) */ sstr = s => { const o = other(s), d = s === 'att' ? 1 : -1, pl = s === 'def' ? 1 : (SO.place[so.place] || 1) * ((SO.placeE[so.place] || [])[eD] || 1) * mk; return clamp(Math.pow(2, d * rt * (ps === 'att' && so.place === 'front' ? SO.troopE[top] : SO.troop)) * Math.pow(num(o) / num(s), (SO.at[so.place] || {}).crowd || (ps === 'att' ? SO.crowdE[top] : SO.crowd)), SO.lo, SO.hi) * pl * (s === 'att' ? Math.sqrt(wx) : 1) * (so.place === 'front' ? SO.hpF[eD] : (SO.at[so.place] || {}).hp || SO.hp) * (ps && s !== ps ? sf[0] * SO[ps === 'att' ? 'eA' : 'eD'][B.era[ps]] : 1) * ready(s); };
    const la = lv(req.attHeroes), ld = lv(req.defHeroes), str = s => so ? sstr(s) : clamp(Math.pow(2, (s === 'att' ? 1 : -1) * (sm === 'duel' ? 0 : rt) * .13), .8, 1.25) * (ps && s !== ps ? soft[0] * ease[0] : 1) * ready(s);
    for (const s of ['att', 'def']) B.units.push(...team(B, req, S, s, num(s), str(s), (s === 'att' ? la || ld : ld || la) || 5, rnd, s === 'def' && wl > 1 && !sm ? wl - 1 : 0)); // 성벽 2단 활잡이 하나, 3단 둘
    if (ps) for (const u of B.units) if (u.side !== ps) u.atk = Math.max(1, Math.round(u.atk * (so ? sf[1] : soft[1] * ease[1])));
    if (wx !== 1) for (const u of B.units) if (u.side === 'att') u.atk = Math.max(1, Math.round(u.atk * Math.sqrt(wx)));
    if (so) for (const u of B.units) if (u.hid != null) u.hp = u.mhp = Math.round(u.mhp * (u.boss ? SO.chief : SO.hero)); /* 장수는 보통 병사보다 튼튼하게, 두 편 똑같이 */ B.vice = {}; for (const s of ['att', 'def']) { const l = B.units.filter(u => u.side === s && !u.boss && u.hid != null).sort((a, b) => b.star - a.star || b.level - a.level); B.vice[s] = l.length ? l[0].id : null; } // 부장: 별 많은 장수, 같으면 단 높은 장수
    B.ace = {}; for (const s of ['att', 'def']) { const l = B.units.filter(u => u.side === s && u.star).sort((a, b) => b.star - a.star || b.level - a.level); B.ace[s] = l.length ? l[0].id : null; } // 피해 덤은 한 편에 별이 가장 많은 한 사람만
    if (so) { // 한꺼번에 서는 수를 넘으면 뒤따름. 대장, 장수, 성벽 활잡이, 나머지 차례로 섬
      B.wait = { att: [], def: [] }; B.most = {}; const c0 = clamp(so.cap || SO.most, 3, SO.most); for (const s of ['att', 'def']) B.most[s] = ps && s !== ps ? Math.min(c0, clamp(num(ps), 3, c0) + SO.lead) : c0;
      for (const s of ['att', 'def']) { const l = B.units.filter(u => u.side === s), w = u => u.boss ? 0 : u.hid != null ? 1 : u.bow ? 2 : 3, on = new Set(l.slice().sort((a, b) => w(a) - w(b)).slice(0, B.most[s])); B.wait[s] = l.filter(u => !on.has(u)); }
      const off = new Set(B.wait.att.concat(B.wait.def)); B.units = B.units.filter(u => !off.has(u));
    }
    B.cap = !!(city && (city.capital || (S.nations || []).some(n => n.id === req.def && n.capital === city.id))); B.stood = {};
    // 자리: 앞줄(창·칼·말), 뒷줄(활·포·치료)
    const taken = new Set(B.props.map(p => p.y * W + p.x)); if (c) taken.add(c[1] * W + c[0]);
    for (const s of ['att', 'def']) {
      const gar = B.garrison && B.field === 'castle' && s === 'def', near = !so || mp.land ? 0 : so.place === 'front' ? SO.near[eD] : (SO.at[so.place] || {}).near || 0, front = sm ? (s === 'att' ? [7, 8, 9] : [2, 1, 0]) : near && s === 'att' ? [8 - near, 9 - near, 10 - near] : s === 'att' ? [8, 9, 7] : gar ? [2, 1, 0] : [1, 2, 0], back = sm ? (s === 'att' ? [8, 9, 7] : [1, 0, 2]) : near && s === 'att' ? [9 - near, 10 - near, 8 - near] : s === 'att' ? [9, 8, 7] : gar ? [3, 2, 1, 0] : [0, 1, 2], xs = [3, 4, 2, 5, 1, 6, 0, 7];
      const ord = B.units.filter(u => u.side === s).sort((a, b) => CLS.indexOf(a.cls) - CLS.indexOf(b.cls));
      for (const u of ord) {
        const rows = (g.kind === 'escape' && u.boss) || so && u.boss && s === ps || u.cls === 'range' || u.cls === 'siege' || u.cls === 'medic' ? back : front; let ok = false;
        for (const pass of [0, 1]) for (const y of pass ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].sort((a, b) => Math.abs(a - rows[0]) - Math.abs(b - rows[0])) : rows) { if (ok) break; for (const x of xs) { const p = T([x, y]), i = p[1] * W + p[0], tl = B.tiles[i]; if (taken.has(i) || TILE[tl].c[u.mt] > 3 || tl === 'gate' || (tl === 'wall' && !(gar && u.cls === 'range'))) continue; u.x = p[0]; u.y = p[1]; taken.add(i); ok = true; break; } }
      }
    }
    B.wind = [[1, 0], [-1, 0], [0, 1], [0, -1]][rnd.int(4)]; B.wallY = B.field === 'castle' ? (fy ? 6 : 3) : null;
    const woods = B.weather === 'clear' && B.tiles.filter(t => t === 'forest').length >= 3, brg = B.tiles.includes('bridge');
    for (const u of B.units.concat(B.wait ? B.wait.att.concat(B.wait.def) : [])) { if (woods && u.cls === 'range' && u.era <= 3) u.skills.push('torch'); if (brg && (u.cls === 'melee' || u.cls === 'guard')) u.skills.push('cut'); }
    if ((req.sea || req.isle != null) && ISLE.Seasky) ISLE.Seasky.wade(B, S); /* 배에서 내리며 다침(seasky.js) */ B.units.forEach(u => B.start.push({ id: u.id, x: u.x, y: u.y })); B.n0 = { att: num('att'), def: num('def') };
    return B;
  }

  /* ---------- 움직임 ---------- */
  function grid(B) { const o = new Array(N).fill(null); for (const u of B.units) if (u.alive) o[u.y * W + u.x] = u; for (const p of B.props) if (p.alive) o[p.y * W + p.x] = p; return o; }
  function stepCost(B, u, i, j) { // i→j 칸으로 들어가는 값
    const a = B.tiles[i], b = B.tiles[j], c = TILE[b].c[u.mt]; if (c >= X) return X;
    if (b === 'wall' && a !== 'wall' && a !== 'stairs') return X; if (a === 'wall' && b !== 'wall' && b !== 'stairs') return X; return c;
  }
  const movOf = u => { for (const b of u.buffs) if (b.k === 'pin') return Math.max(1, u.mov - 2); return u.mov; };
  function reach(B, u, occ) {
    occ = occ || grid(B); const d = new Uint8Array(N).fill(X), prev = new Int8Array(N).fill(-1), s = u.y * W + u.x, m = u.moved ? 0 : movOf(u), zoc = new Uint8Array(N);
    for (const e of B.units) if (e.alive && e.side !== u.side && e.cls === 'guard') for (let k = 0; k < 4; k++) { const x = e.x + DX[k], y = e.y + DY[k]; if (inb(x, y)) zoc[y * W + x] = 1; }
    d[s] = 0; const q = [s];
    for (let h = 0; h < q.length; h++) {
      const i = q[h], x = i % W, y = i / W | 0; if (zoc[i] && i !== s) continue;
      for (let k = 0; k < 4; k++) {
        const nx = x + DX[k], ny = y + DY[k]; if (!inb(nx, ny)) continue; const j = ny * W + nx, o = occ[j];
        if (o && o !== u && (o.side !== u.side || o.kind === 'store')) continue;
        const c = d[i] + stepCost(B, u, i, j); if (c <= m && c < d[j]) { d[j] = c; prev[j] = i; q.push(j); }
      }
    }
    return { d, prev, occ };
  }
  function cells(B, u, r) { r = r || reach(B, u); const o = []; for (let i = 0; i < N; i++) if (r.d[i] < X && (!r.occ[i] || r.occ[i] === u)) o.push({ x: i % W, y: i / W | 0, cost: r.d[i] }); return o; }
  const moves = (B, u) => cells(B, u);
  function path(B, u, x, y) { const r = reach(B, u); let i = y * W + x; if (r.d[i] >= X) return []; const p = []; while (i >= 0) { p.unshift({ x: i % W, y: i / W | 0 }); i = r.prev[i]; } return p; }

  function rngAt(B, u, x, y, sk) {
    const s = sk && SK[sk]; if (sk === 'heal') return [1, u.era >= 5 ? 2 : 1]; let r = s && s.rng ? s.rng.slice() : u.rng.slice(); if (s && s.k === 'self') return [0, 0];
    if (s && s.far) r[1]++; const t = at(B, x, y); if (r[1] > 1 && !(s && s.rng) && (u.cls === 'range' || u.cls === 'siege') && (t === 'hill' || t === 'wall')) r[1]++; return r;
  }
  function los(B, u, x, y, d, sk) { // 곧게 나가는 총알은 성벽·바위·닫힌 문에 막힘 (언덕·성벽 위는 예외)
    if (!isGun(u.cls, u.era) || (sk && SK[sk] && (SK[sk].ind || sk === 'grenade'))) return true;
    const n = Math.max(Math.abs(d.x - x), Math.abs(d.y - y)); if (n < 2) return true; const a = at(B, x, y), b = at(B, d.x, d.y); if (a === 'hill' || a === 'wall' || b === 'hill' || b === 'wall') return true;
    for (let i = 1; i < n; i++) { const t = at(B, Math.round(x + (d.x - x) * i / n), Math.round(y + (d.y - y) * i / n)); if (t === 'wall' || t === 'rock' || t === 'gate') return false; } return true;
  }
  const can = (B, u, x, y, d, sk) => { const r = rngAt(B, u, x, y, sk), n = dist(x, y, d.x, d.y); return n >= r[0] && n <= r[1] && los(B, u, x, y, d, sk); };
  const joined = (B, from, to, m) => { const see = new Uint8Array(N), q = [from]; see[from] = 1; for (let h = 0; h < q.length; h++) { const i = q[h], x = i % W, y = i / W | 0; if (i === to) return true; for (let k = 0; k < 4; k++) { const nx = x + DX[k], ny = y + DY[k], j = ny * W + nx; if (inb(nx, ny) && !see[j] && B.tiles[j] !== 'wall' && TILE[B.tiles[j]].c[m] < X) { see[j] = 1; q.push(j); } } } return false; };
  function safeCut(B, i) { // 마지막 길은 못 끊음: 걷기·말 모두 양쪽 처음 자리와 목표가 이어져야 함
    const s = B.start.filter(q => q.id[0] === 'a')[0], e = B.start.filter(q => q.id[0] === 'd')[0], a = s.y * W + s.x, l = [e.y * W + e.x]; if (B.goal.cell) l.push(B.goal.cell.y * W + B.goal.cell.x); const t = B.tiles[i];
    for (const m of [0, 1]) for (const g of l) { if (!joined(B, a, g, m)) continue; B.tiles[i] = 'water'; const ok = joined(B, a, g, m); B.tiles[i] = t; if (!ok) return false; }
    return true;
  }
  function tiles(B, u, x, y, s) { // 숲·다리 같은 땅 고르기. 적이 있거나 가까운 칸부터
    const o = [], occ = grid(B), foes = B.units.filter(f => f.alive && f.side !== u.side);
    for (let i = 0; i < N; i++) { if (B.tiles[i] !== s.on) continue; const cx = i % W, cy = i / W | 0, n = dist(x, y, cx, cy); if (n < s.rng[0] || n > s.rng[1]) continue; if (occ[i] && occ[i] !== u && (occ[i].side === u.side || s.on === 'bridge')) continue; if (s.on === 'bridge' ? !safeCut(B, i) : B.weather !== 'clear' || B.fires.some(f => f.x === cx && f.y === cy)) continue; const t = tileObj(B, i, u.side), dir = (cx < x ? '왼쪽 ' : cx > x ? '오른쪽 ' : '') + (cy < y ? '위 ' : cy > y ? '아래 ' : ''); t.name = (n > 1 && (cx === x || cy === y) ? '먼 ' : '') + dir + t.name; t.near = Math.min(...foes.map(f => dist(f.x, f.y, cx, cy))); o.push(t); }
    return o.sort((a, b) => a.near - b.near);
  }
  const costOf = (B, sk) => V2(B) ? N2.cost : SK[sk].cost;
  function targets(B, u, x, y, sk) {
    if (x == null) { x = u.x; y = u.y; } if (!u.alive || u.acted) return []; const s = sk && SK[sk];
    if (sk && sk !== 'heal' && (!s || !u.skills.includes(sk) || u.guts < costOf(B, sk))) return [];
    if (s && s.k === 'self') return [u];
    if (s && s.k === 'tile') return tiles(B, u, x, y, s);
    if (sk === 'heal' || (s && s.k === 'ally')) { if (sk === 'heal' && u.cls !== 'medic') return []; const r = rngAt(B, u, x, y, sk); return B.units.filter(a => { if (!a.alive || a.side !== u.side || (sk !== 'smoke' && a.hp >= a.mhp)) return false; const n = a === u ? 0 : dist(x, y, a.x, a.y); return n >= r[0] && n <= r[1]; }); }
    if (u.setup && (x !== u.x || y !== u.y)) return [];
    const o = B.units.filter(d => d.alive && d.side !== u.side && can(B, u, x, y, d, sk)); if (u.side === 'att' && sk !== 'drone') for (const p of B.props) if (p.alive && can(B, u, x, y, p, sk)) o.push(p); return o;
  }

  /* ---------- 피해 셈 (빗나감 없음) ---------- */
  const KN = { melee: '칼', guard: '창', fast: '말', get range() { return ISLE.Units ? ISLE.Units.NAME.range : '활'; }, siege: '포', medic: '치료' };
  const buff = (u, k) => { let v = 0; if (u.buffs) for (const b of u.buffs) if (b.k === k && b.v > v) v = b.v; return v; };
  // 새 판: 상성 고리·별·숨을 곳·언덕·앞뒤 에워싸기·기술만. 숨은 덤 없음
  function calc2(B, a, d, ax, ay, sk, back, run, dx, dy, notes) {
    const s = sk && SK[sk], add = (t, w) => notes && notes.push([w, t]), far = dist(ax, ay, dx, dy) > 1; let m = N2.dm, up = s && s.mul || 1, adv = 0, opp = false;
    if (d.prop) { if (a.ft && ISLE.Feats) up *= ISLE.Feats.mul(B, a, d, {}).up; m *= up; m *= a.cls === 'siege' ? 1.5 : a.mt === 3 ? 1.2 : a.cls === 'range' ? .6 : a.cls === 'medic' ? .6 : .85; if (s && s.burn) m *= 1.4; add(a.cls === 'siege' ? '부수기에 강해요' : '단단해서 천천히 부서져요', 1); return { dmg: Math.max(1, Math.round((a.atk - d.def) * m)), crit: false, adv: 0, opp: false }; }
    if (!far && !back) { const ox = 2 * dx - ax, oy = 2 * dy - ay; opp = B.units.some(u => u.alive && u !== a && u.side === a.side && u.x === ox && u.y === oy); if (opp) { up *= N2.pin; add('앞뒤로 에워쌌어요', 6); } }
    const df = clamp((a.star || 0) - (opp ? 0 : d.star || 0), -2, 2); // 에워싸면 상대 별은 없는 셈
    if (WIN[a.cls] === d.cls) { up *= N2.good + Math.min(0, df) * .15; adv = 1; add(KN[a.cls] + ' 쪽이 ' + J(KN[d.cls], '을', '를') + ' 이겨요', 3); } else if (WIN[d.cls] === a.cls) { up *= N2.poor + Math.max(0, df) * .15; if (df < 2) adv = -1; add(df > 0 ? '싸움을 많이 겪어서 덜 밀려요' : J(KN[a.cls], '은', '는') + ' ' + KN[d.cls] + '에게 밀려요', 4); }
    { const ace = u => N2.ace ? B.ace && B.ace[u.side] === u.id : 1, bn = clamp((ace(a) ? a.star || 0 : 0) - (!opp && ace(d) ? d.star || 0 : 0), -2, 2); up *= 1 + bn * N2.star; } if (a.era !== d.era) { m *= clamp(1 + (a.era - d.era) * .05, .75, 1.3); add(a.era > d.era ? '무기가 더 앞서요' : '무기가 뒤처져요', 2); }
    const ta = at(B, ax, ay), td = at(B, dx, dy); let cv = HID[td] || 0; if (far && B.smoke.length && B.smoke.some(q => q.x === dx && q.y === dy)) cv = .35; if (s && s.nc) cv = 0; if (cv) { m *= 1 - cv; add(J(TILE[td].n, '이', '가') + ' 막아 줘요', 4); }
    if (ta === 'hill' && td !== 'hill') { up *= 1.15; add('높은 곳에서 쳐요', 2); }
    let amb = false; if (s && s.amb && HID[ta]) { amb = true; up *= 1.35; add('숨어 있다 쳐요', 5); } if (s && s.run && run >= 3) { up *= 1.15; add('멀리서 달려와 쳐요', 3); } if (s && s.veh && d.mt === 3) { up *= s.veh; add('장갑을 뚫어요', 5); } let fl = null; if (ISLE.FEATS === true && ISLE.Feats) { const q = ISLE.Feats.mul(B, a, d, { ax, ay, dx, dy, far, back, run, ta, td, opp }); up *= q.up; m *= q.m; fl = q.l; if (notes) notes.push(...q.n); } /* feats.js: 장수 특기와 시대 규칙 */ m *= Math.min(N2.cap, up); // 겹친 배수는 많아야 1.8
    if (d.side === 'def') m *= 1 - N2.hb[a.era] - (B.small ? .04 : 0); let v = buff(d, 'shield'); if (v && !(s && s.nc)) { m *= 1 - v; add('막는 자세예요', 4); } v = buff(d, 'mark'); if (v) m *= 1 + v; if (back) m *= N2.back * (1 + buff(a, 'brace'));
    return { dmg: Math.max(1, Math.round((a.atk - d.def * .6) * m)), crit: opp || amb, adv, opp, fl };
  }
  function calc(B, a, d, ax, ay, sk, back, run, dx, dy, notes) {
    if (V2(B)) return calc2(B, a, d, ax, ay, sk, back, run, dx, dy, notes);
    const s = sk && SK[sk], add = (t, w) => notes && notes.push([w, t]); let m = (s && s.mul || 1) * DM, crit = false, adv = 0;
    const far = dist(ax, ay, dx, dy) > 1;
    if (d.prop) { m *= a.cls === 'siege' ? 1.5 : a.mt === 3 ? 1.2 : a.cls === 'range' ? .45 : a.cls === 'medic' ? .6 : .85; if (s && s.burn && d.kind) { m *= 1.4; add('나무에 불이 잘 붙음', 3); } add(a.cls === 'siege' ? J(ISLE.clsName(a.cls, a.era), '은', '는') + ' 부수기에 강함' : '단단해서 천천히 부서짐', 1); return { dmg: Math.max(1, Math.round((a.atk - d.def) * m)), crit: false, adv: 0 }; }
    const A = ADV[a.era]; if (A.has(a.cls + '>' + d.cls)) { m *= 1.25; adv = 1; add(ISLE.clsName(a.cls, a.era) + ' 쪽이 유리', 3); } else if (ADV[d.era].has(d.cls + '>' + a.cls)) { m *= .82; adv = -1; add('상대 병과가 까다로움', 3); }
    if (a.era !== d.era) { const v = a.era - d.era; m *= clamp(1 + v * .05, .75, 1.3); add(v > 0 ? '무기가 더 앞섬' : '무기가 뒤처짐', 2); }
    const ta = at(B, ax, ay), td = at(B, dx, dy); let cv = d.mt && td !== 'hill' && td !== 'forest' && td !== 'throne' && td !== 'camp' ? 0 : TILE[td].v;
    if (td === 'trench' && !far) cv = .1; if (td === 'wall' && ta === 'wall') cv = 0; if (far && B.smoke.length && B.smoke.some(q => q.x === dx && q.y === dy)) { cv = Math.max(cv, .4); add('연막에 가려짐', 4); }
    if (s && s.nc) cv = 0; if (a.cls === 'siege' && a.era >= 2) cv *= .6; if (cv) { m *= 1 - cv; add(J(TILE[td].n, '이', '가') + ' 막아 줌', cv >= .2 ? 4 : 1); }
    if (ta === 'hill' && td !== 'hill') { m *= 1.15; add('높은 곳에서 침', 3); }
    if (a.mt === 1 && (td === 'forest' || td === 'rubble')) m *= .85;
    let opp = false, sideB = false, dn = 0, pal = false, palD = false;
    for (const u of B.units) {
      if (!u.alive || u === a || u === d) continue; const nd = Math.abs(u.x - dx) + Math.abs(u.y - dy);
      if (u.side === a.side) { if (nd === 1 && !back) { if (!far && u.x === 2 * dx - ax && u.y === 2 * dy - ay) opp = true; else sideB = true; } if (a.friends.includes(u.hid) && u.hid != null && dist(ax, ay, u.x, u.y) === 1) pal = true; } else if (nd === 1) { dn++; if (u.trait === '다정') palD = true; }
    }
    if (opp) { m *= 1.5; crit = true; add('앞뒤로 에워싸 치명타', 6); } else if (sideB) { m *= far ? 1.1 : 1.2; add(far ? '동료가 붙들고 있음' : '옆에서 함께 침', 4); }
    if (s && s.amb && (ta === 'forest' || ta === 'house' || ta === 'trench' || ta === 'rubble')) { if (!crit) m *= 1.35; crit = true; add('숨어 있다 쳐서 치명타', 6); }
    if (!back && a.mt === 1 && run >= 3 && !(d.cls === 'guard' && !opp)) { m *= s && s.run ? 1.3 : 1.15; add('달려온 힘', 3); }
    if (d.cls === 'guard' && d.era < 5 && dn && !opp && !(s && s.nc)) { m *= .88; add('어깨를 맞대고 막음', 3); }
    if (s && s.veh && d.mt === 3) { m *= s.veh; add('장갑을 뚫음', 5); } if (d.mt === 3 && a.cls === 'range' && !(s && s.mark)) { m *= .7; add('총알이 장갑에 튕김', 4); }
    if (d.side === 'def') { m *= 1 - HB[a.era]; add('지키는 쪽이 땅을 잘 앎', 0); }
    if (B.weather === 'rain' && a.era === 3 && (a.cls === 'range')) { m *= .85; add('비에 화약이 젖음', 3); }
    let v = buff(d, 'shield'); if (v && !(s && s.nc)) { m *= 1 - v; add('방어 자세', 4); } v = buff(d, 'mark'); if (v) { m *= 1 + v; add('자리가 드러난 적', 4); } v = buff(a, 'rally'); if (v) m *= 1 + v;
    if (back) { m *= .8; v = buff(a, 'brace'); if (v) m *= 1 + v; }
    if (a.hid != null) { if (d.hid != null && a.foes.includes(d.hid)) { m *= 1.1; add('원수를 만남', 5); } if (pal) { m *= 1.07; add('벗과 나란히', 2); } if (a.trait === '다혈질') m *= 1.07; else if (a.trait === '야망' && d.boss) m *= 1.08; else if (a.trait === '용감' && !back) m *= 1.04; }
    if (d.trait === '다혈질') m *= 1.04; else if (d.trait === '침착') m *= .95; if (palD) m *= .96;
    return { dmg: Math.max(1, Math.round((a.atk - d.def * .6) * m)), crit, adv };
  }
  function forecast(B, a, d, o) {
    o = o || {}; if (o.skill && SK[o.skill] && SK[o.skill].k === 'tile') return { dmg: 0, times: 1, crit: false, back: null, kill: false, die: false, adv: 0, note: SK[o.skill].d, notes: [SK[o.skill].d], splash: [] }; const x = o.x == null ? a.x : o.x, y = o.y == null ? a.y : o.y, sk = o.skill || null, s = sk && SK[sk], run = o.run != null ? o.run : dist(a.x, a.y, x, y), notes = o.quick ? null : [];
    const c = calc(B, a, d, x, y, sk, false, run, d.x, d.y, notes); let times = 1;
    if (!V2(B) && !d.prop && !s && a.spd >= d.spd + 4 && !a.setup) { times = 2; c.dmg = Math.max(1, Math.round(c.dmg * .6)); notes && notes.push([4, '빨라서 두 번 침']); }
    let back = null; const pinned = d.buffs && buff(d, 'pin');
    if (!d.prop && !(s && s.nb) && d.hp > c.dmg && !d.setup && !pinned && d.cls !== 'medic' && can(B, d, d.x, d.y, { x, y }, null)) { const q = calc(B, d, a, d.x, d.y, null, true, 0, x, y, null); back = { dmg: q.dmg, times: 1, fl: q.fl || null }; }
    const die = !!back && back.dmg >= a.hp; if (die) times = 1; const out = { dmg: c.dmg, times, crit: c.crit, opp: !!c.opp, fl: c.fl || null, back, kill: c.dmg * times >= d.hp, die, adv: c.adv, note: '', notes: [], splash: [] };
    if (s && s.k === 'area') for (const e of B.units) if (e.alive && e !== d && e.side !== a.side && dist(e.x, e.y, d.x, d.y) === 1) { const q = calc(B, a, e, x, y, sk, false, run, e.x, e.y, null).dmg; out.splash.push({ d: e.id, dmg: Math.max(1, Math.round(q * .55)) }); }
    if (notes) { if (!back && !d.prop && !out.kill) notes.push([1, V2(B) ? '되받아치지 못해요' : '반격 못 함']); notes.sort((p, q) => q[0] - p[0]); out.notes = notes.map(n => n[1]); out.note = out.notes.slice(0, 2).join(', ') || '힘이 비슷함'; }
    return out;
  }
  /* ---------- 이음말: 누르면 생길 일 ---------- 화면은 이것만 그림(셈은 여기 하나) */
  const MK = { kill: 3, bad: 2, strong: 1 };
  function look(B, u, sk, cell) {
    sk = sk || null; const out = [], s = sk && SK[sk]; if (B.over || !u || !u.alive || u.acted) return out; const cs = cell ? [{ x: cell.x, y: cell.y, cost: 0 }] : cells(B, u), best = new Map(), g = B.goal, mine = s && (s.k === 'self' || s.k === 'ally') || sk === 'heal';
    if (s && s.k === 'self') return targets(B, u, u.x, u.y, sk).length ? [{ id: u.id, cell: cell || { x: u.x, y: u.y }, mark: null, dmg: 0, back: 0, self: true }] : out;
    for (const c of cs) for (const d of targets(B, u, c.x, c.y, sk)) {
      let o, z; const cv = V2(B) ? HID[at(B, c.x, c.y)] || 0 : TILE[at(B, c.x, c.y)].v;
      if (mine) { const n = sk === 'smoke' ? 0 : Math.min(d.mhp - d.hp, healAmt(u, sk)); o = { id: d.id, mark: null, dmg: 0, back: 0, heal: n }; z = cv * 6 - c.cost * .3; }
      else if (s && s.k === 'tile') { o = { id: d.id, mark: null, dmg: 0, back: 0, tile: s.on, x: d.x, y: d.y }; z = cv * 6 - c.cost * .3; }
      else { const f = forecast(B, u, d, { x: c.x, y: c.y, skill: sk, quick: true }), dm = f.dmg * f.times, bk = f.back ? f.back.dmg : 0; o = { id: d.id, mark: f.kill ? 'kill' : d.prop ? null : f.die || bk / u.mhp > dm / d.mhp ? 'bad' : dm >= d.mhp * .25 ? 'strong' : null, dmg: dm, back: bk, die: f.die, opp: f.opp, adv: f.adv };
        z = Math.min(d.hp, dm) + (f.kill ? 20 : 0) + (f.kill && f.opp && d.boss ? 15 : 0) - bk * .9 - (f.die ? 40 : 0) + cv * 6 - c.cost * .1 + f.splash.reduce((t, q) => t + q.dmg * .6, 0); if (g.kind === 'seize' && u.side === 'att' && c.x === g.cell.x && c.y === g.cell.y) z += 200; }
      o.cell = { x: c.x, y: c.y }; const b = best.get(d.id); if (!b || z > b.z) best.set(d.id, { z, o });
    }
    for (const b of best.values()) out.push(b.o); return out.sort((a, b) => (MK[b.mark] || 0) - (MK[a.mark] || 0));
  }

  const healAmt = (u, sk) => (sk === 'aid' ? SK.aid.heal : 10) + Math.floor(u.level / 6);

  /* ---------- 움직여서 하기 ---------- */
  const guts = (u, v) => { u.guts = clamp(u.guts + v, 0, 100); };
  const say = (ev, u, l, f, B) => { if (V2(B)) return; // 새 판의 말은 화면이 BattleLines에서 많아야 셋
    const t = R(B).pick(l).replace('{f}', f || ''); ev.push({ t: 'say', u: u.id, text: t }); };
  function gain(B, u, n, ev) {
    if (!u.alive || n <= 0) return; u.got += n; if (V2(B)) return; // 새 판: 레벨은 싸움 중에 안 오름
    u.exp += n; ev.push({ t: 'exp', u: u.id, n, exp: u.exp % 100 });
    while (u.exp >= 100) { u.exp -= 100; if (u.level >= 30) continue; u.level++; const r = R(B), g = { hp: 2, atk: 0, def: 0, spd: 0 }; g[r.pick(['atk', 'atk', 'def', 'spd'])] = 1; u.mhp += g.hp; u.hp += g.hp; u.atk += g.atk; u.def += g.def; u.spd += g.spd; ev.push({ t: 'level', u: u.id, level: u.level, gain: g }); }
  }
  /* ---------- 대장이 쓰러지면 ---------- 미리 보기와 실제가 이 함수 하나. 수는 대장을 뺀 남은 사람 */
  const canCap = B => !(B.req && (B.req.att < 0 || B.req.def < 0 || B.req.kind === 'duel')) && B.small !== 'duel' && B.small !== 'bandit';
  function bossFate(B, side) {
    if (!V2(B)) return null; const b = B.units.find(u => u.alive && u.side === side && u.boss); if (!b || B.goal.kind === 'escape') return null;
    const wt = s => B.wait ? B.wait[s].length : 0, rest = B.units.filter(u => u.alive && u.side === side && u !== b).length + wt(side), we = living(B, other(side)).length + wt(other(side)), v = B.vice && B.vice[side] && U(B, B.vice[side]);
    if (!rest || B.goal.kind === 'duel') return { k: 'last', who: b.id, why: B.goal.kind === 'duel' ? '대장끼리의 싸움이라 바로 끝나요.' : '남은 사람이 없어서 바로 이겨요.' };
    if (v && v.alive && v !== b) return { k: 'heir', who: v.id, why: '부장 ' + J(v.name, '이', '가') + ' 이어받아요. 부장부터 잡으면 달라져요.' };
    if (b.trait === '충성' || (side === 'def' && B.cap)) return { k: 'hold', who: b.id, why: b.trait === '충성' ? '충성스러운 대장이라 병사들이 끝까지 싸워요.' : '도읍을 지키는 중이라 끝까지 싸워요.' };
    const old = B.units.find(u => u.alive && u.side === side && u !== b && u.star > 1); if (old) return { k: 'hold', who: b.id, why: '노장 ' + J(old.name, '이', '가') + ' 남아 줄을 지켜요. 노장부터 잡으면 달라져요.' };
    if (we >= rest * 2) return { k: 'yield', who: b.id, why: '우리가 두 배로 많아서 무기를 내려놓아요.' };
    return { k: 'run', who: b.id, why: '대장이 없으면 모두 달아나요. 두 배로 많으면 항복해요.' };
  }
  function bossDown(B, d, ev, opp) { // kill 안에서 불림: d는 이미 alive=false
    d.alive = true; const f = bossFate(B, d.side); d.alive = false; if (!f) return; const cap = !!opp && canCap(B) && d.hid != null; if (cap) d.cap = true; let k = f.k;
    if (k === 'heir') { const v = U(B, f.who); B.vice[d.side] = null; if (B.rv === 3 && d.side === B.playerSide) { const l = B.units.filter(u => u.alive && u.side === d.side && u !== v && u !== d && u.hid != null).sort((a, b) => b.star - a.star || b.level - a.level); if (l.length) B.vice[d.side] = l[0].id; } /* 우리 편은 장수가 남아 있는 동안 계속 이어받음 */ d.boss = false; d.was = true; v.boss = true; guts(v, 20); ev.push({ t: 'boss', side: d.side, k, who: d.id, heir: v.id, cap }); return; }
    if (k !== 'last' && d.side === B.playerSide) k = 'ask'; B.pend = { side: d.side, k, who: d.id }; ev.push({ t: 'boss', side: d.side, k, who: d.id, heir: null, cap });
  }
  function kill(B, d, by, ev, opp) {
    d.alive = false; d.hp = 0;
    if (d.prop) { const i = d.y * W + d.x; if (d.kind === 'gate') { B.tiles[i] = 'rubble'; ev.push({ t: 'gate', id: d.id, x: d.x, y: d.y, text: J(d.name, '이', '가') + ' 부서졌다' }); } else ev.push({ t: 'gate', id: d.id, x: d.x, y: d.y, text: J(d.name, '이', '가') + ' 무너졌다' }); return; }
    if (V2(B)) { const nr = (s, n) => B.units.filter(u => u.alive && u !== d && u.side === s && dist(u.x, u.y, d.x, d.y) === 1).length; tally(B, d.side).dead.push({ c: d.cls, b: d.boss ? 1 : 0, n: nr(other(d.side)), a: nr(d.side), fire: by ? 0 : 1, old: by && (by.star || 0) - (d.star || 0) > 1 ? 1 : 0, o: HID[at(B, d.x, d.y)] ? 0 : 1 }); }
    if (d.hid != null && d.trait) say(ev, d, SAY.die[d.trait] || SAY.die['침착'], '', B);
    ev.push({ t: 'die', u: d.id, by: by ? by.id : null });
    if (by) { by.kills++; guts(by, 20); if (by.hid != null && by.trait && SAY.kill[by.trait] && R(B).chance(.5)) say(ev, by, SAY.kill[by.trait], '', B); }
    const pal = B.units.find(u => u.alive && u.side === d.side && u.hid != null && d.hid != null && u.friends.includes(d.hid)); if (pal) { guts(pal, 30); say(ev, pal, SAY.friendDie, d.name, B); }
    if (V2(B) && B.goal.kind !== 'escape') { if (d.boss) bossDown(B, d, ev, opp); return; }
    if (d.boss) { const m = B.units.filter(u => u.alive && u.side === d.side); m.forEach(u => guts(u, -20)); if (m.length && !pal) say(ev, m[0], SAY.boss, '', B); }
  }
  // 진 까닭: 정말 있었던 일만 센 것(B.tal)으로 고름 → BattleLines.lose 차례 번호, 없으면 -1
  const tally = (B, s) => { const o = B.tal || (B.tal = {}); return o[s] || (o[s] = { pin: 0, poor: 0, hit: 0, sk: 0, dead: [] }); };
  function loseWhy(B, side) {
    const r = B.over, t = B.tal && B.tal[side], e = other(side); if (!r || !t) return -1; const d = t.dead, f = d[0], gate = B.props.some(p => p.kind === 'gate' && p.alive);
    for (const [i, c] of [[8, r.how === 'flag'], [15, r.how === 'store'], [9, side === 'att' && gate && r.how === 'last'], [0, d.some(x => x.b && x.n > 2)], [5, d.some(x => x.fire)], [18, f && f.c === 'medic'], [1, t.pin > 2], [14, d.some(x => x.old && !x.a)], [7, f && f.c === 'range'], [6, t.poor > 3], [17, B.units.some(u => u.side === e && u.was)], [10, B.era[e] > B.era[side]], [4, d.some(x => !x.a && !x.fire)], [12, !t.sk && B.turn > 2], [16, d.length > 2 && d.filter(x => x.o).length >= d.length - 1]]) if (c) return i; return -1;
  }
  function strike(B, a, d, dmg, ev, x) { d.hp = Math.max(0, d.hp - dmg); if (!d.prop) guts(d, 6); if (ev && x) ev.push(Object.assign({ t: 'hit', a: a.id, d: d.id, dmg, hp: d.hp }, x)); }
  function burn(B, x, y, ev, left) { if (B.weather !== 'clear' || at(B, x, y) === 'water' || at(B, x, y) === 'snow') return; if (B.fires.some(f => f.x === x && f.y === y)) return; B.fires.push({ x, y, left: left || 2 }); ev.push({ t: 'fire', x, y, on: true }); }
  function push(B, a, d, ev) { const dx = Math.sign(d.x - a.x), dy = Math.sign(d.y - a.y); if ((dx && dy) || !d.alive || d.prop) return; const x = d.x + dx, y = d.y + dy; if (!inb(x, y) || grid(B)[y * W + x] || stepCost(B, d, d.y * W + d.x, y * W + x) >= X) return; ev.push({ t: 'move', u: d.id, path: [{ x: d.x, y: d.y }, { x, y }], push: true }); d.x = x; d.y = y; }
  function meet(B, a, d, ev) {
    if (a.hid == null || d.hid == null || a.met.includes(d.hid)) return; const foe = a.foes.includes(d.hid) || d.foes.includes(a.hid), fr = !foe && (a.friends.includes(d.hid) || d.friends.includes(a.hid)); if (!foe && !fr) return;
    a.met.push(d.hid); d.met.push(a.hid); ev.push({ t: 'meet', a: a.id, d: d.id, k: foe ? 'foe' : 'friend' }); const n = ev.length; say(ev, a, foe ? SAY.foe : SAY.friendFoe, d.name, B); say(ev, d, foe ? SAY.foeBack : SAY.friendBack, a.name, B); for (let i = n; i < ev.length; i++) ev[i].meet = true; if (foe) { guts(a, 10); guts(d, 10); }
  }
  function act(B, uid, o) {
    o = o || {}; if (o.kind === 'air') return air(B, B.side, o.target); const u = typeof uid === 'object' ? uid : B.units.find(q => q.id === uid), ev = []; if (B.over || !u || !u.alive || u.acted || u.side !== B.side) return ev;
    if (B.ask) return ev; let mv = o.move ? (Array.isArray(o.move) ? { x: o.move[0], y: o.move[1] } : o.move) : { x: u.x, y: u.y };
    if (mv.x !== u.x || mv.y !== u.y) { const r = reach(B, u), i = mv.y * W + mv.x; if (!inb(mv.x, mv.y) || r.d[i] >= X || (r.occ[i] && r.occ[i] !== u)) return ev; }
    let kind = o.kind || 'wait', sk = kind === 'skill' ? o.skill : kind === 'heal' ? 'heal' : null, d = null, f = null; const s = sk && SK[sk];
    if (kind !== 'wait') { const l = targets(B, u, mv.x, mv.y, sk), tg = o.target; d = l.find(q => q === tg || q.id === tg || (tg && typeof tg === 'object' && (q.id === tg.id || (tg.id == null && q.x === tg.x && q.y === tg.y)))) || (s && s.k === 'self' ? u : null); if (!d) return ev; if (d.side !== u.side) f = forecast(B, u, d, { x: mv.x, y: mv.y, skill: sk }); }
    B.ver++; if (V2(B)) { const t = tally(B, u.side); if (s) t.sk++; if (f && !d.prop) { t.hit++; if (f.adv < 0 && !f.opp) t.poor++; if (f.opp) tally(B, d.side).pin++; } }
    if (mv.x !== u.x || mv.y !== u.y) { ev.push({ t: 'move', u: u.id, path: path(B, u, mv.x, mv.y) }); u.x = mv.x; u.y = mv.y; }
    u.moved = u.acted = true; if (kind !== 'wait') u.did = 1; if (f && !d.prop) d.did = 1;
    if (f) {
      if (!d.prop) meet(B, u, d, ev); if (f.fl) for (const [id, k] of f.fl) ev.push({ t: 'feat', u: id, k }); const far = dist(u.x, u.y, d.x, d.y) > 1; let dealt = Math.min(d.hp, f.dmg * f.times);
      if (s) {
        guts(u, -costOf(B, sk)); strike(B, u, d, f.dmg); const hits = [{ d: d.id, dmg: f.dmg, hp: d.hp, crit: f.crit }], sp = f.splash.map(q => { const e = U(B, q.d); dealt += Math.min(e.hp, q.dmg) * .5; strike(B, u, e, q.dmg); hits.push({ d: e.id, dmg: q.dmg, hp: e.hp }); return e; }), cs = [{ x: d.x, y: d.y }];
        if (s.k === 'area') for (let k = 0; k < 4; k++) if (inb(d.x + DX[k], d.y + DY[k])) cs.push({ x: d.x + DX[k], y: d.y + DY[k] });
        ev.push({ t: 'skill', a: u.id, skill: sk, name: s.name, cells: cs, hits, ranged: far });
        for (const q of sp) q.did = 1; for (const e of V2(B) ? [d, ...sp].sort((p, q) => !!q.boss - !!p.boss) : [d, ...sp]) { if (e.hp <= 0) { kill(B, e, u, ev, e === d && f.opp); continue; } if (e.prop) continue; if (s.pin) { e.buffs.push({ k: 'pin', v: 1, end: 1 }); ev.push({ t: 'buff', u: e.id, k: 'pin', text: GOOD.pin }); } if (s.mark) { e.buffs.push({ k: 'mark', v: s.mark }); ev.push({ t: 'buff', u: e.id, k: 'mark', text: GOOD.mark }); } }
        if (s.burn) burn(B, d.x, d.y, ev);
      } else { guts(u, 10); strike(B, u, d, f.dmg, ev, { crit: f.crit, ranged: far, back: false }); if (d.hp <= 0) kill(B, d, u, ev, f.opp); }
      if (f.back && d.alive) { guts(d, 5); strike(B, d, u, f.back.dmg, ev, { crit: false, ranged: far, back: true }); if (u.hp <= 0) kill(B, u, d, ev); else gain(B, d, 6, ev); }
      if (f.times > 1 && d.alive && u.alive) { strike(B, u, d, f.dmg, ev, { crit: f.crit, ranged: far, back: false }); if (d.hp <= 0) kill(B, d, u, ev); }
      if (s && s.push && u.alive && !far) push(B, u, d, ev); if (ISLE.Feats) ISLE.Feats.after(B, u, d, far, ev);
      gain(B, u, d.prop ? 8 : Math.round(clamp(8 + dealt * .6 + (d.alive ? 0 : 22) + (d.level - u.level) * 1.5, 4, 55)), ev);
    } else if (s && s.k === 'tile') {
      guts(u, -costOf(B, sk)); ev.push({ t: 'skill', a: u.id, skill: sk, name: s.name, cells: [{ x: d.x, y: d.y }], hits: [] });
      if (sk === 'torch') burn(B, d.x, d.y, ev); else { B.tiles[d.y * W + d.x] = 'water'; ev.push({ t: 'fire', x: d.x, y: d.y, on: false }, { t: 'bridge', x: d.x, y: d.y, text: '다리가 끊어졌다' }); }
      gain(B, u, 10, ev);
    } else if (sk === 'heal' || sk === 'aid') {
      const h = Math.min(d.mhp - d.hp, healAmt(u, sk)); if (s) { guts(u, -costOf(B, sk)); d.buffs = d.buffs.filter(b => b.k !== 'pin'); } else guts(u, 8); d.hp += h; ev.push({ t: 'heal', a: u.id, d: d.id, n: h, hp: d.hp, skill: s ? sk : null }); gain(B, u, 14, ev);
    } else if (s) {
      guts(u, -costOf(B, sk)); const cs = [];
      if (sk === 'smoke') { for (let k = -1; k < 4; k++) { const x = d.x + (k < 0 ? 0 : DX[k]), y = d.y + (k < 0 ? 0 : DY[k]); if (inb(x, y)) { cs.push({ x, y }); B.smoke.push({ x, y, side: u.side }); } } ev.push({ t: 'skill', a: u.id, skill: sk, name: s.name, cells: cs, hits: [] }); }
      else { const l = B.units.filter(q => q.alive && q.side === u.side && (q === u || (s.near && dist(q.x, q.y, u.x, u.y) === 1))); ev.push({ t: 'skill', a: u.id, skill: sk, name: s.name, cells: l.map(q => ({ x: q.x, y: q.y })), hits: [] }); for (const q of l) { q.buffs.push({ k: s.buff, v: s.v }); ev.push({ t: 'buff', u: q.id, k: s.buff, text: GOOD[s.buff] }); } }
      gain(B, u, 8, ev);
    } else guts(u, 5);
    check(B, ev); return ev;
  }
  const living = (B, s) => B.units.filter(u => u.alive && u.side === s);
  // 끝 글: [이긴 쪽 눈, 진 쪽 눈, 구경할 때]
  const END = {
    flag: ['깃발을 차지했어요', '깃발을 빼앗겼어요', '치는 쪽이 깃발을 차지했어요'], store: ['창고를 무너뜨렸어요', '창고를 잃었어요', '창고가 무너졌어요'], caught: ['달아나던 대장을 막았어요', '우리 대장이 빠져나가지 못하고 쓰러졌어요', '달아나던 대장이 쓰러졌어요'],
    out: ['대장이 무사히 빠져나왔어요', '적 대장을 놓쳤어요', '대장이 무사히 빠져나갔어요'], broke: ['적이 무너졌어요', '우리 쪽이 무너졌어요', '한쪽이 무너졌어요'], duel: ['상대 대장을 쓰러뜨렸어요', '우리 대장이 쓰러졌어요', '결투가 끝났어요'],
    hold: ['자리를 끝까지 지켰어요', '자리를 빼앗겼어요', '한쪽이 자리를 차지했어요'], holdT: ['자리를 더 오래 차지했어요', '상대가 자리를 더 오래 차지했어요', '한쪽이 자리를 더 오래 차지했어요'], last: ['끝까지 버텨 냈어요', '끝내 뚫지 못했어요', '지키는 쪽이 버텨 냈어요'],
    shut: ['달아날 길을 막아 냈어요', '빠져나갈 때를 놓쳤어요', '달아날 길이 막혔어요'], press: ['끝까지 밀어붙여 이겼어요', '끝내 밀리고 말았어요', '치는 쪽이 밀어붙여 이겼어요'], better: ['끝까지 더 잘 버텼어요', '끝내 밀리고 말았어요', '한쪽이 더 잘 버텼어요'],
    yield: ['적이 무기를 내려놓았어요', '우리 쪽이 무기를 내려놓았어요', '한쪽이 무기를 내려놓았어요'], run: ['적이 달아났어요', '우리 쪽이 달아났어요', '한쪽이 달아났어요'], all: ['적을 모두 쓰러뜨렸어요', '우리 쪽이 모두 쓰러졌어요', '한쪽이 모두 쓰러졌어요'], bossT: ['우리 대장이 끝까지 버텼어요', '상대 대장이 끝까지 버텼어요', '한쪽 대장이 끝까지 버텼어요'],
    flee: ['적이 물러났어요', '우리가 물러났어요', '한쪽이 물러났어요'], dusk: ['해가 저물도록 버텼어요', '해가 저물어 싸움이 멎었어요', '해가 저물어 싸움이 멎었어요']
  };
  function check2(B, ev) {
    const g = B.goal, a = living(B, 'att'), d = living(B, 'def'), p = B.pend, at1 = l => g.cell && l.some(u => u.x === g.cell.x && u.y === g.cell.y); delete B.pend;
    if (p && p.k === 'last') return finish(B, other(p.side), g.kind === 'duel' ? 'duel' : 'all', ev); const more = s => B.wait && B.wait[s].length; if (!d.length && !more('def')) return finish(B, 'att', 'all', ev); if (!a.length && !more('att')) return finish(B, 'def', 'all', ev);
    if (p && (p.k === 'yield' || p.k === 'run')) return finish(B, other(p.side), p.k, ev, p.k === 'run');
    if (g.kind === 'seize' && at1(a)) return finish(B, 'att', 'flag', ev); if (g.kind === 'protect' && !B.props.find(q => q.id === 'store').alive) return finish(B, 'att', 'store', ev); if (!p) return;
    if (p.k === 'hold') { B.stood[p.side] = true; living(B, p.side).forEach(u => guts(u, 20)); } else B.ask = p.side;
  }
  // 우리 대장이 쓰러진 뒤 끝까지 싸우기
  function stand(B) { if (B.ask) { B.stood[B.ask] = true; delete B.ask; B.ver++; } }
  function check(B, ev) {
    if (B.over) return; if (V2(B) && B.goal.kind !== 'escape') return check2(B, ev); const g = B.goal, a = living(B, 'att'), d = living(B, 'def'), broke = (l, s) => { const n = B.n0[s]; return !l.length || (!l.some(u => u.boss) && l.length <= n / 2) || (n > 3 && l.length === 1 && (s === 'def' ? a : d).length >= 3); };
    const at1 = l => g.cell && l.some(u => u.x === g.cell.x && u.y === g.cell.y);
    if (g.kind === 'seize' && at1(a)) return finish(B, 'att', 'flag', ev);
    if (g.kind === 'protect' && !B.props.find(p => p.id === 'store').alive) return finish(B, 'att', 'store', ev);
    if (g.kind === 'escape') { const b = d.find(u => u.boss); if (!b) return finish(B, 'att', 'caught', ev); if (at1([b])) return finish(B, 'def', 'out', ev); }
    if (g.kind === 'duel') { if (!d.some(u => u.boss)) return finish(B, 'att', 'duel', ev); if (!a.some(u => u.boss)) return finish(B, 'def', 'duel', ev); }
    if (broke(d, 'def')) return finish(B, 'att', 'broke', ev); if (broke(a, 'att')) return finish(B, 'def', 'broke', ev);
  }
  // 뒤따르던 사람이 맨 뒷줄 빈칸으로 들어옴(제 차례 처음)
  function join(B, s, ev) {
    const w = B.wait && B.wait[s]; if (!w || !w.length) return; const low = B.playerSide ? s === B.playerSide : s === 'att', rows = low ? [9, 8, 7] : [0, 1, 2], occ = grid(B);
    while (w.length && living(B, s).length < B.most[s]) {
      const u = w[0]; let ok = false; for (const y of rows) { for (const x of [3, 4, 2, 5, 1, 6, 0, 7]) { const i = y * W + x, t = B.tiles[i]; if (occ[i] || TILE[t].c[u.mt] > 3 || t === 'wall' || t === 'gate' || B.fires.some(f => f.x === x && f.y === y)) continue; u.x = x; u.y = y; occ[i] = u; ok = true; break; } if (ok) break; }
      if (!ok) return; w.shift(); B.units.push(u); ev.push({ t: 'join', u: u.id });
    }
  }
  function endSide(B) {
    const ev = []; if (B.over || B.ask) return ev; B.ver++; const s = B.side, n = other(s), g = B.goal;
    for (const u of B.units) if (u.side === s) { u.buffs = u.buffs.filter(b => !b.end); u.moved = u.acted = false; }
    if (s === 'def') {
      if (g.kind === 'hold') { const w = B.units.find(u => u.alive && u.x === g.cell.x && u.y === g.cell.y); if (w) { const contested = B.units.some(u => u.alive && u.side !== w.side && dist(u.x, u.y, w.x, w.y) === 1); if (!contested) g.score[w.side]++; ev.push({ t: 'hold', side: w.side, contested, score: { att: g.score.att, def: g.score.def } }); if (g.score[w.side] >= g.need) { finish(B, w.side, 'hold', ev); return ev; } } } // 바로 옆에 적이 있으면 다투는 중: 점수 없음
      if (B.turn >= B.maxTurn) {
        const hp = q => living(B, q).concat(B.wait ? B.wait[q] : []).reduce((t, u) => t + u.hp / u.mhp, 0) / B.n0[q], bh = q => { const u = living(B, q).find(u => u.boss); return u ? u.hp / u.mhp : 0; }, sc = g.score, more = hp('att') > hp('def');
        let w = 'def', k = 'last'; if (g.kind === 'hold') { w = sc.att > sc.def || (sc.att === sc.def && more) ? 'att' : 'def'; k = sc.att === sc.def ? 'better' : 'holdT'; } else if (g.kind === 'escape') { w = 'att'; k = 'shut'; } else if (g.kind === 'boss') { const x = bh('att'), y = bh('def'); w = x === y ? (more ? 'att' : 'def') : x > y ? 'att' : 'def'; if (!x && y) w = 'def'; k = x === y ? 'better' : 'bossT'; } else if (g.kind === 'duel') { w = bh('att') > bh('def') ? 'att' : 'def'; k = 'better'; } else if (g.kind === 'rout' && more && !B.garrison) { w = 'att'; k = 'press'; }
        finish(B, w, k, ev); return ev;
      }
      B.turn++;
      for (const f of B.fires.slice()) if (f.left === 2) { const x = f.x + B.wind[0], y = f.y + B.wind[1]; if (inb(x, y) && at(B, x, y) === 'forest') burn(B, x, y, ev, 3); } // 바람 따라 옆 숲으로 번짐
      B.fires = B.fires.filter(f => { if (--f.left > 0) return true; const i = f.y * W + f.x; if (B.tiles[i] === 'forest') B.tiles[i] = 'plain'; else if (B.tiles[i] === 'house') B.tiles[i] = 'rubble'; ev.push({ t: 'fire', x: f.x, y: f.y, on: false }); return false; });
    }
    B.side = n; B.smoke = B.smoke.filter(q => q.side !== n); join(B, n, ev);
    for (const u of B.units) if (u.side === n) { u.moved = u.acted = false; if (!u.alive) continue; u.buffs = u.buffs.filter(b => b.end || (b.left && --b.left > 0)); guts(u, 4); }
    ev.push({ t: 'turn', turn: B.turn, side: n, left: B.maxTurn - B.turn });
    if (ISLE.Feats) ISLE.Feats.turn(B, n, ev);
    for (const u of living(B, n)) {
      if (B.fires.some(f => f.x === u.x && f.y === u.y)) { u.hp = Math.max(0, u.hp - 4); ev.push({ t: 'hit', a: null, d: u.id, dmg: 4, hp: u.hp, fire: true, crit: false, ranged: true, back: false }); if (!u.hp) kill(B, u, null, ev); }
      else if (at(B, u.x, u.y) === 'camp' && u.hp < u.mhp) { const h = Math.min(4, u.mhp - u.hp); u.hp += h; ev.push({ t: 'heal', a: null, d: u.id, n: h, hp: u.hp }); }
    }
    check(B, ev); return ev;
  }
  function finish(B, winner, key, ev, fled) {
    const text = END[key][!B.playerSide ? 2 : winner === B.playerSide ? 0 : 1];
    const v2 = V2(B), did = [], r = R(B), fate = {}, exp = {}, kills = {}, lost = s => { const l = B.units.filter(u => u.side === s).concat(B.wait ? B.wait[s] : []), v = l.reduce((t, u) => t + (u.alive ? (1 - u.hp / u.mhp) * .5 : 1), 0) / l.length; return +clamp(s === winner ? v * .6 : (fled ? .1 : .25) + (key === 'yield' ? .15 : 0) + v * .6, 0, 1).toFixed(2); };
    for (const u of B.units) if (u.hid != null) { if (!u.alive) { const q = r(), lose = u.side !== winner; fate[u.hid] = v2 && u.cap ? (lose ? 'captive' : 'wound') : q < .25 ? 'dead' : !lose || q < .6 || (v2 && !canCap(B)) ? 'wound' : 'captive'; } exp[u.hid] = u.got + (u.side === winner ? 20 : 8); if (u.kills) kills[u.hid] = u.kills; }
    if (v2) { if (key === 'yield' && canCap(B)) B.units.filter(u => u.alive && u.side !== winner && u.hid != null).sort((a, b) => b.level - a.level).slice(0, 2).forEach(u => { fate[u.hid] = 'captive'; }); for (const u of B.units) if (u.hid != null && u.did) did.push(u.hid); delete B.ask; }
    B.over = { winner, fate, exp, kills, turns: B.turn, fled: !!fled, lossA: lost('att'), lossD: lost('def'), text }; { const men = {}, mk = {}; for (const u of B.units) if (u.man != null) { men[u.man] = u.alive ? 'ok' : r() < .45 ? 'dead' : 'wound'; if (u.kills) mk[u.man] = u.kills; } if (Object.keys(men).length) Object.assign(B.over, { men, mk }); } if (v2) Object.assign(B.over, { how: key, did, cap: B.units.filter(u => u.hid != null && fate[u.hid] === 'captive').map(u => u.hid) }); ev.push({ t: 'over', result: B.over }); return ev;
  }
  const flee = (B, side) => B.over ? [] : finish(B, other(side || B.playerSide || B.side), 'flee', [], true);

  /* ---------- 상대 머리 ---------- */
  const BRAIN = { easy: { danger: .12, back: .4, pin: 0, pos: 1, noise: 5, kill: 7, skill: .11 }, normal: { danger: .22, back: .6, pin: 1.2, pos: 1.1, noise: 1.5, kill: 11, skill: .05 }, hard: { danger: .3, back: .7, pin: 2, pos: 1.2, noise: 0, kill: 13, skill: .04 } };
  function far(B, u, goals) { // 목표까지 가는 길이(사람은 무시, 닫힌 문은 치는 쪽에게 조금 멂)
    const d = new Int16Array(N).fill(999), q = []; for (const g of goals) { const i = g.y * W + g.x; d[i] = 0; q.push(i); }
    const shut = new Set(u.side === 'att' ? B.props.filter(p => p.alive && p.kind === 'gate').map(p => p.y * W + p.x) : []);
    for (let h = 0; h < q.length; h++) { const i = q[h], x = i % W, y = i / W | 0; for (let k = 0; k < 4; k++) { const nx = x + DX[k], ny = y + DY[k]; if (!inb(nx, ny)) continue; const j = ny * W + nx; let c = stepCost(B, u, j, i); if (c >= X) { if (d[i] === 0 && TILE[B.tiles[j]].c[u.mt] < X) c = 1; else continue; } if (shut.has(i)) c += 3; if (d[i] + c < d[j]) { d[j] = d[i] + c; q.push(j); } } } return d;
  }
  function hitMap(B, side, only) { // side 편이 다음에 칠 수 있는 칸: 세기 합과 사람 수
    const v = new Float32Array(N), n = new Uint8Array(N), occ = grid(B);
    for (const u of B.units) {
      if (!u.alive || u.side !== side || (only && u.id !== only)) continue; const m = u.moved; u.moved = false; const cs = u.setup ? [{ x: u.x, y: u.y }] : cells(B, u, reach(B, u, occ)); u.moved = m; const seen = new Uint8Array(N), p = u.atk * .6;
      for (const c of cs) { const r = rngAt(B, u, c.x, c.y); for (let dy = -r[1]; dy <= r[1]; dy++) { const w = r[1] - Math.abs(dy); for (let dx = -w; dx <= w; dx++) { const x = c.x + dx, y = c.y + dy; if (Math.abs(dx) + Math.abs(dy) < r[0] || !inb(x, y)) continue; const i = y * W + x; if (!seen[i]) { seen[i] = 1; v[i] += p; n[i]++; } } } }
    }
    return { v, n };
  }
  const threat = (B, side, uid) => { const h = hitMap(B, side, uid), o = []; for (let i = 0; i < N; i++) if (h.n[i]) o.push({ x: i % W, y: i / W | 0, n: h.n[i] }); return o; };
  function aiNext(B, side, brain) {
    side = side || B.side; if (B.over || B.ask || side !== B.side) return null; const me = living(B, side).filter(u => !u.acted); if (!me.length) return null;
    if (airOk(B, side)) { const b = airBest(B, side); if (b && (b.hits.length > 1 || B.turn > 2)) return { uid: me[0].id, kind: 'air', move: { x: me[0].x, y: me[0].y }, skill: null, target: { x: b.x, y: b.y } }; }
    const br = BRAIN[brain || (B.playerSide && side !== B.playerSide ? B.foeBrain : 'normal')] || BRAIN.normal, foes = living(B, other(side)), hm = hitMap(B, other(side)).v, occ = grid(B), g = B.goal, gc = g.cell, boss = B.units.find(u => u.side === 'def' && u.boss);
    const gar = side === 'def' && B.garrison, keep = side === 'def' && B.wallY != null && (gar || (B.goal.kind === 'seize' && B.turn < 4)); // 성 안에서 버티기
    const near = Math.min(...foes.map(f => Math.min(...living(B, side).map(m => dist(f.x, f.y, m.x, m.y))))); let best = null, bs = -1e9; const fc = {};
    const so3 = B.rv === 3, store = so3 && g.kind === 'protect' && side === 'def' ? gc : null, post = store ? living(B, side).filter(m => dist(m.x, m.y, store.x, store.y) < 2) : null; // 창고 곁에는 늘 한 사람
    for (const u of me) {
      const pals = so3 && u.boss ? living(B, side).filter(m => m !== u) : null, r = reach(B, u, occ), cs = cells(B, u, r), run = g.kind === 'escape' && u === boss && side === 'def'; let gl = foes, slack = 0, pw = br.pos, stay = false;
      if (run) { gl = [gc]; pw = 4; } else if (g.kind === 'escape') gl = side === 'att' ? [boss] : foes; else if (g.kind === 'hold') { gl = [gc]; slack = 1; } else if (g.kind === 'seize' || g.kind === 'protect') { gl = [gc]; slack = side === 'def' ? 3 : g.kind === 'protect' ? 1 : 0; }
      if ((g.kind === 'rout' || g.kind === 'boss') && side === 'def' && (gar ? near > 3 : B.turn < 3 && near > 5 && !B.small)) stay = true; const want = u.cls === 'range' || u.cls === 'siege' ? u.rng[1] : u.cls === 'medic' ? 3 : 1;
      if (gl === foes || gl[0] === boss) slack = want; else if (want > 1 && g.kind !== 'hold') slack = Math.max(slack, side === 'att' ? want - 1 : 3); else if (want > 1) slack = 2;
      const fk = u.mt + (gl === foes ? 'f' : gl[0] === boss ? 'b' : 'c'), fd = fc[fk] || (fc[fk] = far(B, u, gl)), opts = [null].concat(u.skills.filter(k => u.guts >= costOf(B, k))); if (u.cls === 'medic') opts.push('heal');
      for (const c of cs) {
        const i = c.y * W + c.x, t = TILE[B.tiles[i]], cov = V2(B) ? HID[B.tiles[i]] || 0 : u.mt ? 0 : t.v, dng = Math.min(u.hp * 1.3, hm[i] * (1 - cov)); let p = -Math.min(40, Math.max(0, fd[i] - slack)) * pw - dng * br.danger * (u.boss ? 1.4 : 1) * (run ? .3 : 1) * (u.cls === 'range' || u.cls === 'siege' || u.cls === 'medic' ? 1.3 : 1) + cov * 5 - c.cost * .02;
        if (stay) p = -dist(c.x, c.y, u.x, u.y) * .8 + cov * 6 - dng * .15; if (B.tiles[i] === 'hill' && want > 1) p += 1.5; if (B.fires.length && B.fires.some(f => f.x === c.x && f.y === c.y)) p -= 5;
        if (gc && c.x === gc.x && c.y === gc.y) { if (g.kind === 'seize') p += side === 'att' ? 200 : 4; else if (g.kind === 'hold') p += 9; else if (run) p += 200; else if (g.kind === 'escape' && side === 'att') p += 5; else if (g.kind === 'escape') p -= 20; }
        if (keep) { if (c.y > B.wallY === B.wallY < 5 && c.y !== B.wallY) p -= gar ? 30 : 8; else if (gar && B.tiles[i] === 'wall') p += want > 1 ? 5 : 1; }
        if (store) { const by = dist(c.x, c.y, store.x, store.y) < 2; if (!by && post.length < 2 && post[0] === u) p -= SO.post; else if (by && !post.length) p += SO.post * .6; }
        if (pals && pals.length) { let n = 99; for (const m of pals) n = Math.min(n, dist(c.x, c.y, m.x, m.y)); if (n > 2) p -= (n - 2) * SO.lone; p -= dng * SO.care; } // 대장은 혼자 앞서지 않음
        if (br.noise) p += (hash(B.turn + u.id + i + B.seed) % 100) / 100 * br.noise;
        if (br.pin && want === 1) for (const f of foes) if (dist(c.x, c.y, f.x, f.y) === 1) { const ox = 2 * f.x - c.x, oy = 2 * f.y - c.y; if (inb(ox, oy)) { const o = occ[oy * W + ox]; if (o && o !== u && o.side === side && !o.prop) p += br.pin; } }
        if (p > bs) { bs = p; best = { uid: u.id, move: { x: c.x, y: c.y }, kind: 'wait' }; }
        for (const k of opts) {
          const s = k && SK[k]; if (s && s.k === 'self') {
            let v = 0; for (const q of B.units) if (q.alive && q.side === side && (q === u || (s.near && dist(q.x, q.y, c.x, c.y) === 1))) { if (s.buff === 'rally') { if (q !== u && !q.acted) v += 2.2; } else if (!q.buffs.some(b => b.k === s.buff)) v += Math.min(4, hm[q === u ? i : q.y * W + q.x] * .16); } v -= costOf(B, k) * .06; if (p + v > bs && v > 0) { bs = p + v; best = { uid: u.id, move: { x: c.x, y: c.y }, kind: 'skill', skill: k, target: u.id }; } continue;
          }
          for (const d of targets(B, u, c.x, c.y, k)) {
            let v = 0; if (s && s.k === 'tile') { if (k === 'cut') v = gar && near < 7 ? 8 : 0; else for (const q of B.units) if (q.alive) { const on = q.x === d.x && q.y === d.y, nx = q.x === d.x + B.wind[0] && q.y === d.y + B.wind[1] && B.tiles[q.y * W + q.x] === 'forest'; if (on || nx) v += (q.side === side ? -1.5 : 1) * (on ? 9 : 5); } if (v <= 0) continue; }
            else if (d.side === side) { const mis = d.mhp - d.hp; v = mis < 4 ? -1 : Math.min(mis, healAmt(u, k)) * 1.05 + (d.hp < d.mhp * .4 ? 3 : 0) + (d.boss ? 2 : 0); if (k === 'smoke') continue; }
            else {
              const f = forecast(B, u, d, { x: c.x, y: c.y, skill: k, quick: true }), tot = Math.min(d.hp, f.dmg * f.times);
              if (d.prop) v = d.kind === 'store' ? tot * 1.5 + 6 : tot * .7 + (f.kill ? 5 : 0) - (B.props.some(q => q.kind === 'gate' && !q.alive) || g.kind === 'rout' || g.kind === 'boss' ? 6 : 0);
              else { v = tot + (f.kill ? br.kill + (d.boss ? 7 : 0) : 0) + (1 - d.hp / d.mhp) * 2 + (d.cls === 'medic' || d.cls === 'siege' ? 1.5 : 0) + (g.kind === 'escape' && d === boss ? 5 : (g.kind === 'duel' || g.kind === 'boss') && d.boss ? 5 : 0); if (gc && g.kind !== 'escape' && d.x === gc.x && d.y === gc.y) v += 4; for (const q of f.splash) v += q.dmg * .8; if (u.foes.length && d.hid != null && u.foes.includes(d.hid)) v += 2; if (u.trait === '다혈질') v += 1; if (run) v *= .4; }
              if (f.back) v -= Math.min(u.hp, f.back.dmg) * br.back + (f.die ? 12 : 0); if (s) { if (s.pin) v += 2; if (s.mark) v += me.length > 1 ? 3 : 0; }
            }
            if (s) v -= costOf(B, k) * br.skill; if (p + v > bs) { bs = p + v; best = { uid: u.id, move: { x: c.x, y: c.y }, kind: k === 'heal' ? 'heal' : k ? 'skill' : 'attack', skill: k && k !== 'heal' ? k : null, target: d.id }; }
          }
        }
      }
    }
    return best;
  }
  const clone = B => JSON.parse(JSON.stringify(B));
  /* ---------- 하늘 도움 (대전·현대, 출전 판만) ---------- B.air={att,def}=가까운 비행장 수. 한 싸움에 한 번, 쓰면 0. 비·눈이면 못 뜸 */
  const AIR = { base: 4, most: 8 }, airN = (B, s) => B.air && B.air[s] || 0, airOk = (B, s) => airN(B, s) > 0 && B.weather === 'clear' && !B.over && !B.ask && B.side === s;
  function airLook(B, s, x, y) { const n = Math.min(AIR.most, AIR.base + airN(B, s)), cells = [x - 1, x, x + 1].filter(q => inb(q, y)).map(q => ({ x: q, y })), hits = []; for (const c of cells) { const u = B.units.find(q => q.alive && q.side !== s && q.x === c.x && q.y === c.y); if (u) { const d = Math.max(1, Math.round(n * (1 - (HID[at(B, c.x, c.y)] || 0)))); hits.push({ d: u.id, dmg: d, kill: d >= u.hp }); } } return { n, cells, hits }; }
  function airBest(B, s) { let b = null, bs = 0; for (let y = 0; y < H; y++) for (let x = 1; x < W - 1; x++) { const l = airLook(B, s, x, y), v = l.hits.reduce((t, h) => { const u = U(B, h.d); return t + Math.min(u.hp, h.dmg) + (h.kill ? 5 : 0) + (u.boss ? 2 : 0); }, 0); if (v > bs) { bs = v; b = Object.assign(l, { x, y }); } } return b; }
  function air(B, s, c) {
    const ev = [], l = c && airOk(B, s) ? airLook(B, s, c.x, c.y) : null; if (!l || !l.hits.length) return ev; B.ver++; const by = B.units.find(u => u.alive && u.side === s && u.boss) || living(B, s)[0]; for (const h of l.hits) { const u = U(B, h.d); u.hp = Math.max(0, u.hp - h.dmg); u.did = 1; h.hp = u.hp; guts(u, 6); }
    B.air[s] = 0; (B.flew = B.flew || {})[s] = 1; ev.push({ t: 'air', side: s, era: B.era[s], cells: l.cells, hits: l.hits }); for (const h of l.hits.slice().sort((p, q) => !!U(B, q.d).boss - !!U(B, p.d).boss)) { const u = U(B, h.d); if (u.hp <= 0 && u.alive) kill(B, u, by, ev); } check(B, ev); return ev;
  }
  function intent(B, side) {
    if (B.over) return []; side = side || (B.playerSide ? other(B.playerSide) : other(B.side)); const C = clone(B), out = []; if (C.side !== side) endSide(C);
    for (let n, i = 0; i < 8 && !C.over && (n = aiNext(C, side)); i++) {
      if (n.kind === 'air') { act(C, n.uid, n); if (C.ask) stand(C); continue; }
      const u = U(C, n.uid), d = n.target && U(C, n.target), far = n.move.x !== u.x || n.move.y !== u.y, tile = J(TILE[at(C, n.move.x, n.move.y)].n, '으로', '로').replace('길으로', '길로').replace('물으로', '물로'); let text;
      if (n.kind === 'attack') text = J(d.name, '을', '를') + ' 노린다'; else if (n.kind === 'heal') text = J(d.name, '을', '를') + ' 치료하려 한다'; else if (n.kind === 'skill' && SK[n.skill].k === 'tile') text = n.skill === 'torch' ? '숲에 불을 놓으려 한다' : '다리를 끊으려 한다'; else if (n.kind === 'skill') { const nm = SK[n.skill].name; text = d && d !== u ? (d.side === side ? d.name + '에게 ' : J(d.name, '을', '를') + ' 노리고 ') + J(nm, '을', '를') + ' 준비한다' : J(nm, '을', '를') + ' 준비한다'; } else { const nr = (x, y) => Math.min(...living(C, other(side)).map(e => dist(e.x, e.y, x, y))), a0 = nr(u.x, u.y), a1 = nr(n.move.x, n.move.y), hid = TILE[at(C, n.move.x, n.move.y)].v >= .2; text = !far ? '자리를 지킨다' : hid ? tile + ' 몸을 숨기려 한다' : a1 < a0 ? '앞으로 다가온다' : a1 > a0 ? '뒤로 물러나려 한다' : '옆으로 자리를 옮기려 한다'; }
      const f = d && d.side && d.side !== side ? forecast(C, u, d, { x: n.move.x, y: n.move.y, skill: n.skill, quick: true }) : null; out.push({ uid: n.uid, kind: n.kind, skill: n.skill || null, move: n.move, target: n.target || null, cell: d ? { x: d.x, y: d.y } : n.move, dmg: f ? f.dmg * f.times : 0, kill: !!(f && f.kill), text, falls: null });
      const was = C.units.map(u => u.alive), ok = act(C, n.uid, n).length; C.units.forEach((u, j) => { if (was[j] && !u.alive && u.side !== side) out[out.length - 1].falls = u.id; }); if (!ok && !U(C, n.uid).acted) break; if (C.ask) stand(C);
    }
    return out;
  }
  // 맡긴 사람의 판단: 대장이 쓰러져도 남은 사람이 저쪽보다 적지 않으면 계속(출전 판만)
  const fightOn = B => { const n = s => living(B, s).length + (B.wait ? B.wait[s].length : 0); return B.rv === 3 && !!B.ask && n(B.ask) >= n(other(B.ask)); };
  function autoRun(q, S, opt) {
    opt = opt || {}; const B = q && q.tiles ? q : create(q, S, opt); let guard = 0;
    while (!B.over && guard++ < 400) { if (B.ask) { if (fightOn(B)) { stand(B); continue; } flee(B, B.ask); break; } const n = aiNext(B, B.side, opt.brains && opt.brains[B.side]); if (n) { act(B, n.uid, n); const u = U(B, n.uid); if (n.kind !== 'air' && u.alive && !u.acted) u.acted = true; } else endSide(B); }
    if (!B.over) finish(B, 'def', 'dusk', []); return B.over;
  }
  ISLE.Battle = { create, moves, path, targets, forecast, act, endSide, aiNext, threat, intent, clone, flee, autoRun, result: B => B.over, unit: U, tileInfo: t => ({ name: TILE[t].n, cover: TILE[t].v, cost: TILE[t].c }), look, loseWhy, bossFate, stand, fightOn, canCap, skillCost: costOf, WIN, V2: { N: N2, SOFT, EVEN, SO, WALL, WALLD }, air, airOk, airLook, airBest, AIR, coverAt: (B, t) => V2(B) ? HID[t] || 0 : TILE[t].v, skillInfo: id => SK[id] ? Object.assign({ id }, SK[id]) : null, healAmount: healAmt, rangeAt: rngAt, MAPS, FIELDS, SMALL, W, H };
})(typeof window !== 'undefined' ? window : globalThis);
