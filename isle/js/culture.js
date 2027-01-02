/* culture.js — 내가 걸어온 길이 문화가 된다. 줄기 18 × 시대 7 + 기념일 14 (정한 것 meet/문화/결론.md, 이음말 meet/문화/약속.md). DOM 없음.
 * ISLE.Culture  offer() mine() info() road(줄기) all() pick(열쇠)   규칙이 쓰는 것: pow(n,줄기)→0~3  br(n,갈래)→0~6  same(a,b)→같은 줄기 수  days(n)  adopt(S)  steps(S)  lean(n)
 * 저장 n.cul = { have:{줄기:{e,p,y0,yg,mine,from}}, old:{줄기:{e,era,y}}, seen:{줄기:번}, next, days:[{k,y,mine}], dd:{기념일:보인 해}, ev:{일:해}, rg:[앞 왕 첫해, 이번 왕 첫해],
 *   king, w1:마지막 전쟁 해, st:{갈래:이야기 점수}, offer:{y,till,why,cards:[{l,e}|{d}]}, road:{줄기:[걸음]}, spread:{줄기:[{id,y}]}, got:{l,from,city}, era, ne:새 시대 석 장 기다림, last, dead }
 * 그림이 없는 문화는 안 뽑힘: ISLE.IMG_LIST 나 ISLE.IMG 에 card_<art> 가 생기면 저절로 켜짐. 난수는 받은 R만. */
(function (root) {
  const ISLE = root.ISLE = root.ISLE || {}, T = ISLE.T, J = ISLE.josa; let W = ISLE.W, H = ISLE.H; ISLE.on('size', e => { W = e.w; H = e.h; LM.clear(); });
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, P1 = (p, y) => 1 - Math.pow(1 - clamp(p, 0, .999), y);
  // ───────── 자료 ─────────  갈래 [열쇠, 이름, 그림, 좋아지는 것]
  const BR = [
    ['eat', '먹기', 'food', '식량이 늘어요'],
    ['craft', '솜씨', 'gold', '돈이 더 들어와요'],
    ['learn', '배움', 'book', '발명이 빨라져요'],
    ['brave', '겨루기', 'army', '군대가 늘어요'],
    ['play', '놀이', 'happy', '백성이 즐거워해요'],
    ['heart', '정', 'ally', '이웃이 좋아해요']];
  // 줄기 [열쇠, 이름, 갈래, 덤, 마을 길 값, 땅 값, 겪은 일 값, [시대마다 '이름|한 줄|그림|먼저 알아야|그림 가운데 자리']]
  const RAW = [
    ['soup', '한솥밥', 'eat', '흉년에 굶는 사람이 줄어요', {grow:4}, {sea:2,snow:2}, {famine:4}, [
      '모닥불 나눠 먹기|잡은 고기는 다 같이 먹어요|family_a|fire',
      '한솥밥|큰 솥 하나에 온 마을이 둘러앉아요|c_soup1|pot',
      '국집|길손도 한 그릇 먹고 가요|soup_c|',
      '장날 국수|장날이면 국수 솥부터 끓여요|c_soup3|',
      '일터 밥집|일꾼들이 줄 서서 먹어요|soup_d|',
      '나눔 밥솥|배고픈 사람은 그냥 먹어요|c_soup5|',
      '밤참 골목|늦은 밤에도 골목에 불이 켜져요|c_soup6|']],
    ['bread', '빵 굽기', 'eat', '잔치와 곡식 나누기 값이 싸져요', {grow:6}, {}, {}, [
      '돌판 빵|달군 돌에 반죽을 구워요|c_bread0|fire',
      '화덕 빵|첫 빵은 이웃에게 줘요|c_bread1|farm',
      '마을 빵 가마|온 마을이 가마 하나를 써요|bread_c|mill',
      '잔치 과자|좋은 날엔 꽃 과자를 구워요|c_bread3|',
      '골목 빵집|새벽마다 골목에 빵 냄새가 나요|bread_d|',
      '도시락|일터에도 집밥을 싸 가요|c_bread5|can',
      '갓 구운 빵집|동네마다 빵 맛이 달라요|bread_e|']],
    ['keep', '갈무리', 'eat', '곳간에 더 오래 쌓아 둬요', {grow:4}, {snow:4}, {famine:4}, [
      '씨앗 주머니|배고파도 씨앗은 안 먹어요|seed_a|',
      '곡식 곳간|겨울 먹을 것을 미리 쌓아요|store_b|farm',
      '소금 굽기|밤새 소금을 구워요|saltfield_c|',
      '얼음 창고|여름에도 얼음을 꺼내요|icehouse_c|',
      '얼음 장수|언 강에서 얼음을 잘라 팔아요|icehouse_d|',
      '깡통 찬장|찬장에 깡통을 줄 세워요|c_keep5|can',
      '씨앗 은행|온 세상 씨앗을 얼려 지켜요|store_e|']],
    ['pot', '그릇', 'craft', '장사하는 나라마다 돈이 더 와요', {trade:6}, {}, {}, [
      '손자국 그릇|그릇에 손자국을 남겨요|pot_a|pot',
      '무늬 항아리|집마다 항아리 무늬가 달라요|c_pot1|pot',
      '유리 불기|불로 유리를 불어요|glass_c|iron',
      '꽃 접시|꽃을 그린 접시를 배에 실어요|c_pot3|',
      '찻잔 공장|집집마다 같은 찻잔을 써요|c_pot4|mfg',
      '그릇 고치기|금 간 그릇도 고쳐 써요|c_pot5|',
      '동네 공방|쉬는 날엔 그릇을 빚어요|c_pot6|']],
    ['cloth', '옷감', 'craft', '우리 옷을 이웃이 따라 입어요', {trade:5}, {}, {}, [
      '조개 목걸이|예쁜 조개를 목에 걸어요|c_cloth0|',
      '물들인 옷감|빨강 노랑 천을 널어요|c_cloth1|cloth',
      '마을 무늬|무늬만 보면 어느 마을인지 알아요|c_cloth2|cloth',
      '큰 모자 멋|모자가 클수록 멋쟁이예요|c_cloth3|',
      '양복점|몸에 꼭 맞는 옷을 지어요|c_cloth4|mfg',
      '청바지 멋|튼튼한 바지가 멋이 돼요|c_cloth5|',
      '거리 멋쟁이|골목이 옷 자랑 무대예요|c_cloth6|']],
    ['house', '집 짓기', 'craft', '건물과 성벽 값이 싸져요', {war:2}, {snow:2,rock:4}, {flood:2,big:3}, [
      '다 함께 집 짓기|새 집은 온 마을이 지어요|build_a|',
      '돌기둥 멋|기둥을 높이 세워요|build_b|city',
      '무지개 돌다리|둥근 다리로 마을을 이어요|stonebridge_c|',
      '광장 시계탑|시계 하나로 마을이 움직여요|clocktower_c|',
      '쇠다리|쇠로 강을 건너요|build_d|steam',
      '역 앞 시계|시계 아래에서 만나요|clocktower_d|rail',
      '하늘 높은 집|구름 가까이 집을 올려요|build_e|']],
    ['book', '글과 책', 'learn', '이웃 기술을 빨리 배워요', {learn:6}, {}, {}, [
      '동굴 그림|벽에 오늘 본 소를 그려요|school_a|',
      '돌에 새긴 글|잊지 않게 돌에 새겨요|stele_b|write',
      '베껴 쓴 책|책 한 권을 일 년 동안 써요|c_book2|paper',
      '장터 이야기책|싼 책이 장터에 깔려요|c_book3|press',
      '모두의 학교|아이라면 다 배워요|c_book4|school',
      '아침 신문|아침마다 세상 소식을 읽어요|c_book5|',
      '손바닥 만화|손안에서 만화를 넘겨요|c_book6|comp']],
    ['star', '별 보기', 'learn', '바깥 섬을 더 잘 찾아요', {trade:2,learn:5}, {sea:4}, {}, [
      '별 이야기|별마다 이름을 지어 줘요|star|',
      '돌 달력|돌 그림자로 봄을 알아요|c_star1|',
      '별 탑|탑에 올라 별을 세어요|c_star2|',
      '망원경 밤|달의 산을 돌아가며 봐요|c_star3|scope',
      '박물관 구경|먼 데 돌과 뼈를 모아 보여 줘요|meteor_d|',
      '둥근 천문대|산 위에서 별을 사진 찍어요|c_star5|',
      '우주 구경|하늘로 가는 불기둥을 봐요|c_star6|sat']],
    ['cure', '몸 돌보기', 'learn', '돌림병에 덜 걸려요', {learn:4}, {river:3}, {plague:5}, [
      '약풀 어른|약풀 아는 어른을 모셔요|plague_a|',
      '모두의 목욕탕|다 같이 씻고 이야기해요|c_cure1|drain',
      '우물 청소 날|봄마다 우물을 닦아요|c_cure2|',
      '약초 밭|담장 안에 약초를 길러요|c_cure3|',
      '흰옷 간호|아픈 이 곁을 밤새 지켜요|c_cure4|',
      '아침 체조|아침마다 다 같이 팔을 뻗어요|c_cure5|',
      '가까운 병원|아프면 바로 병원에 가요|plague_e|']],
    ['hunt', '활과 사냥', 'brave', '지킬 때 더 세요', {war:5}, {wood:4}, {war:2}, [
      '첫 사냥 날|첫 사냥을 온 마을이 축하해요|c_hunt0|bow',
      '몰이사냥|그물과 개로 함께 몰아요|hunt_b|dog',
      '숲 활꾼|숲길은 활꾼이 지켜요|c_hunt2|',
      '과녁 대회|가을마다 과녁을 맞혀요|c_hunt3|',
      '매 길들이기|매가 팔에 내려앉아요|c_hunt4|',
      '산길 구조대|눈 산에서 사람을 찾아와요|c_hunt5|',
      '활 경기장|온 나라가 화살 하나를 봐요|c_hunt6|']],
    ['game', '힘겨루기', 'brave', '훈련이 더 높이 올라가요', {war:4}, {rock:2}, {peace:3}, [
      '줄다리기|다툼은 줄로 끝내요|tug_a|',
      '달리기 대회|제일 빠른 사람에게 잎 관을 줘요|c_game1|',
      '마을 줄다리기|윗마을 아랫마을이 당겨요|tug_c|',
      '말 달리기|해마다 제일 빠른 말을 뽑아요|c_game3|horse',
      '공차기|공 하나에 온 동네가 뛰어요|c_game4|',
      '자전거 경주|산 넘고 들 지나 달려요|c_game5|',
      '운동회|이겨도 져도 같이 웃어요|tug_e|']],
    ['hero', '용사 이야기', 'brave', '싸움에 덜 지쳐요', {war:6}, {}, {war:4}, [
      '힘센 사람 돌|제일 힘센 사람 돌을 세워요|work_a|',
      '용사 무덤|떠난 용사를 해마다 찾아요|tomb_b|',
      '물려준 칼|옛 칼을 대대로 물려줘요|bluesword|iron',
      '깃발 행진|이긴 날마다 깃발을 들어요|c_hero3|',
      '광장 동상|용사가 광장에 서 있어요|c_hero4|',
      '이름 새긴 돌|이름을 하나하나 새겼어요|stele_d|',
      '기억하는 날|그날엔 다 함께 멈춰 서요|stele_e|']],
    ['song', '노래', 'play', '나라 마음이 하나로 모여요', {}, {}, {war:2,peace:3,split:4}, [
      '북춤|북소리에 발을 맞춰요|drum_a|',
      '둥근 춤|손잡고 둥글게 돌아요|festival_b|',
      '큰 종소리|종이 울리면 모두 멈춰요|bell_c|',
      '떠돌이 노래꾼|노래꾼이 소식을 노래로 전해요|c_song3|',
      '큰 합창|백 명이 한목소리로 불러요|c_song4|',
      '라디오 노래|밤마다 소리 상자 앞에 모여요|radio_d|radio',
      '불꽃 노래 밤|불꽃 아래서 다 같이 불러요|festival_e|']],
    ['toy', '아이 놀이', 'play', '마을 사람이 더 빨리 늘어요', {grow:2}, {}, {peace:4}, [
      '숨바꼭질|움막 사이로 숨어요|c_toy0|',
      '공놀이|마당마다 공이 굴러다녀요|child_b|',
      '골목 놀이|골목이 놀이터예요|child_c|',
      '연날리기|바람 부는 날 연을 올려요|c_toy3|paper',
      '회전목마|장날이면 목마가 돌아요|festival_d|',
      '골목대장|해 질 때까지 골목에서 놀아요|child_d|',
      '동네 놀이터|집 앞마다 미끄럼틀이 있어요|child_e|']],
    ['mask', '탈과 무대', 'play', '벼슬아치가 나쁜 짓을 덜 해요', {learn:2}, {}, {rot:5}, [
      '짐승 흉내 춤|사슴처럼 뛰고 곰처럼 걸어요|c_mask0|',
      '탈 무대|탈을 쓰고 왕을 놀려요|mask_b|',
      '장터 광대|광대가 바른말을 해요|mask_c|',
      '인형극|인형이 못된 벼슬아치를 혼내요|c_mask3|',
      '사진관|온 식구가 숨을 참고 찍어요|c_mask4|science',
      '극장 가는 밤|깜깜한 방에서 그림이 움직여요|c_mask5|wire',
      '영화 잔치|온 나라가 같은 영화를 봐요|c_mask6|']],
    ['guest', '손님맞이', 'heart', '낯선 배와 나라가 처음부터 좋아해요', {trade:5}, {sea:3}, {}, [
      '고기 한 점|모르는 사람도 먼저 먹여요|c_guest0|',
      '문 앞 손님|손님을 그냥 안 보내요|stranger_b|',
      '길손 등불|문 앞에 등불을 걸어 둬요|stranger_c|',
      '먼 데 편지|편지꾼이 오는 날을 기다려요|letter_c|',
      '동네 우체부|기쁜 소식을 같이 읽어요|letter_d|',
      '빈방 내주기|집 잃은 이에게 방을 내줘요|stranger_d|',
      '여행 손님|온 세상 사람이 놀러 와요|road_e|']],
    ['elder', '어른 말씀', 'heart', '마을이 잘 안 떠나요', {learn:2}, {}, {plague:2,split:4,big:3}, [
      '할머니 말씀|모르면 할머니께 물어요|elder_a|',
      '나무 그늘 이야기|그늘에 앉아 옛일을 들어요|c_elder1|',
      '난롯가 이야기|겨울밤엔 난롯가에 모여요|c_elder2|',
      '마을 회의|큰일은 모여서 정해요|vote|',
      '종이 투표|누구나 종이를 한 장 넣어요|vote_d|',
      '할아버지 책|할아버지가 책을 읽어 줘요|elder_d|',
      '손주와 사진첩|옛 사진을 같이 넘겨 봐요|c_elder6|']],
    ['tree', '나무', 'heart', '물난리와 검은 연기가 덜해요', {grow:2}, {wood:4,river:3}, {flood:4}, [
      '약속 나무|약속은 큰 나무 앞에서 해요|tree_a|',
      '우물가 나무|나무 그늘에서 모두 쉬어요|c_tree1|',
      '재판 나무|나무 아래서 다툼을 풀어요|tree_c|',
      '나무 심는 집|아이가 나면 나무를 심어요|c_tree3|',
      '나무 지키기|손잡고 나무를 지켜요|tree_d|',
      '나무 심는 날|민둥산에 다 같이 심어요|c_tree5|',
      '도시 숲|길 한가운데 나무를 남겨요|tree_e|']]];
  const DAYS = [ // 기념일 [열쇠, 이름, 한 줄, 그림, 가운데 자리]
    ['day_snow', '첫눈 날', '첫눈이 오면 다 같이 쉬어요', 'c_day_snow', 0.5],
    ['day_fish', '첫 고기 날', '첫 그물은 나눠 먹어요', 'sea_c', 0.5],
    ['day_hill', '산길 여는 날', '봄이면 산길을 함께 닦아요', 'c_day_hill', 0.5],
    ['day_volc', '화산 잠든 날', '화산이 조용해진 날을 기려요', 'c_day_volc', 0.5],
    ['day_dike', '둑 지킨 날', '물 막은 사람을 기억해요', 'dike_d', 0.45],
    ['day_fire', '불조심 날', '그날 밤엔 불을 다 꺼요', 'c_day_fire', 0.5],
    ['day_quake', '다시 세운 날', '무너진 벽을 다시 쌓은 날이에요', 'work_c', 0.5],
    ['day_bowl', '빈 그릇 날', '굶던 때를 잊지 않아요', 'c_day_bowl', 0.5],
    ['day_heal', '다 나은 날', '돌림병이 떠난 날이에요', 'c_day_heal', 0.5],
    ['day_win', '이긴 날', '깃발 아래 모여 이름을 불러요', 'c_day_win', 0.5],
    ['day_back', '돌아온 날', '나라를 되찾은 날이에요', 'c_day_back', 0.5],
    ['day_hand', '손잡은 날', '싸움을 끝낸 날 두 나라가 만나요', 'peace', 0.5],
    ['day_ship', '첫 배 온 날', '바다 건너 손님이 처음 온 날이에요', 'ship_b', 0.6],
    ['day_wed', '한집 된 날', '두 나라가 한 식구가 된 날이에요', 'wedding', 0.5]];
  const KIN = {}; 'book-mask book-star bread-keep bread-toy cloth-guest cloth-mask cure-tree elder-tree game-hunt game-toy guest-soup hero-song house-pot mask-song song-toy'.split(' ').forEach(p => { const [a, b] = p.split('-'); (KIN[a] = KIN[a] || []).push(b); (KIN[b] = KIN[b] || []).push(a); });
  const B = {}, L = {}, D = {}; BR.forEach(([k, name, icon, good]) => { B[k] = { k, name, icon, good }; });
  const LINES = RAW.map(([k, name, branch, extra, road, land, ev, st], i) => L[k] = { k, name, branch, extra, road, land, ev, i, kin: KIN[k] || [], stages: st.map((s, e) => { const [name, text, art, tech, cx] = s.split('|'); return { k: k + e, line: k, era: e, name, text, art, tech, cx: +(cx || .5) }; }) });
  DAYS.forEach(([k, name, text, art, cx]) => { D[k] = { k, name, text, art, cx }; });
  const CAP = [4, 6, 7, 8, 9, 9, 9], EVERY = 24, WAIT = 5, FIRST = 8, DAYMAX = 3, WEAK = 1.5;
  let SET = null, LIST = null; const on = art => { const l = ISLE.IMG_LIST, k = 'card_' + art; if (l && l.length) { if (LIST !== l || SET.n !== l.length) { LIST = l; SET = new Set(l); SET.n = l.length; } if (SET.has(k)) return true; } else return true; return !!(ISLE.IMG && ISLE.IMG[k]); };
  const say = (k, how, s, foe) => { const l = (ISLE.CultureLines || {})[k]; return (l && typeof l[how] === 'string' && l[how] || s).replace(/\{foe\}/g, foe || '이웃'); }; // 튜튜 말이 있으면 그것, 없으면 표의 한 줄
  const has = (n, t) => !t || n.techs.includes(t), pow = (n, k) => { const h = n && n.cul && n.cul.have[k]; return h ? h.p : 0; };
  const br = (n, b) => { const h = n && n.cul && n.cul.have; if (!h) return 0; let v = 0; for (const k in h) if (L[k].branch === b) v += h[k].p; return Math.min(6, v); };
  const same = (a, b) => { if (!a || !b || !a.cul || !b.cul) return 0; let v = 0; for (const k in a.cul.have) if (b.cul.have[k]) v++; return v; }, days = n => n && n.cul ? n.cul.days.length : 0;
  const keys = o => LINES.filter(l => o[l.k]).map(l => l.k), alive = S => S.nations.filter(n => n.alive), towns = (S, n) => S.cities.filter(c => !c.ruined && c.nation === n.id);
  const relOf = (S, a, b) => S.rel[a < b ? a + '_' + b : b + '_' + a] || { state: 'peace', like: 0 };
  const atWar = (S, n) => { const P = ISLE.People; if (P && P.wars) return P.wars(S).some(w => w.a === n.id || w.b === n.id); return n.nb.some(o => relOf(S, n.id, o).state === 'war'); };

  // ───────── 걸어온 길 ─────────  ▼ 마을 길 몫은 이 함수 하나로만 읽음(길이 누적 값으로 바뀌면 여기만 고침): 길마다 0~1
  const shareOf = (S, n) => n.sh || { war: 0, learn: 0, trade: 0, grow: 0 };
  const PT = { war: '전쟁', learn: '문화', trade: '장사', grow: '농사' }, PI = { war: 'war', learn: 'know', trade: 'gold', grow: 'food' };
  const LT = { sea: ['바닷가', 'ship'], wood: ['숲', 'food'], snow: ['눈 땅', 'food'], rock: ['돌산', 'flag'], river: ['강가', 'flood'] };
  const ET = { war: ['싸움을 겪어서', 'war'], peace: ['오래 싸우지 않아서', 'peace'], famine: ['굶던 때를 겪어서', 'food'], plague: ['돌림병을 겪어서', 'plague'], flood: ['물난리를 겪어서', 'flood'], rot: ['나쁜 벼슬아치를 겪어서', 'gold'], split: ['마음이 갈라져 봐서', 'heart'], big: ['나라가 넓어져서', 'flag'] };
  const LM = new Map(); function landOf(S, c) { const key = S.seed + '_' + c.x + '_' + c.y + '_' + (c.port ? 1 : 0); let r = LM.get(key); if (r) return r; let n = 0, wood = 0, snow = 0, rock = 0, riv = 0; for (let y = c.y - 3; y <= c.y + 3; y++) for (let x = c.x - 3; x <= c.x + 3; x++) { if (x < 0 || y < 0 || x >= W || y >= H) continue; const i = y * W + x, t = S.base[i]; if (t === T.DEEP || t === T.SEA || t === T.ICE) continue; n++; if (t === T.FOREST) wood++; else if (t === T.SNOW) snow++; else if (t === T.HILL || t === T.MOUNT) rock++; if (S.river[i]) riv++; } n = Math.max(1, n); r = { sea: !!c.port, wood: wood / n >= .3, snow: snow / n >= .15, rock: rock / n >= .3, river: riv >= 3 }; if (LM.size > 400) LM.clear(); LM.set(key, r); return r; }
  const since = c => c.rg[0]; // 이번 왕과 앞 왕 때
  function lived(S, n, l) { // 겪은 일: 지금 사실인 것만
    const c = n.cul, o = {}, y0 = since(c); for (const k of ['war', 'plague', 'flood', 'rot', 'split']) if (c.ev[k] != null && c.ev[k] >= y0) o[k] = 1; if (c.ev.famine != null && c.ev.famine >= y0) o.famine = 1;
    if (S.year - c.w1 >= 30 && !atWar(S, n)) o.peace = 1; if (n.over > .1 || l.length > 3 && n.land > S.geo.land * .3) o.big = 1; return o; }
  const best = c => { let b = null, v = 0; for (const k of keys(c.have)) if (c.have[k].p > v) { v = c.have[k].p; b = k; } return b; };
  function facts(S, n) { const l = towns(S, n), N = Math.max(1, l.length), land = {}, road = {}; for (const c of l) { const q = landOf(S, c); for (const k in q) if (q[k]) land[k] = (land[k] || 0) + 1; if (c.path) road[c.path] = (road[c.path] || 0) + 1; }
    const near = {}; n.nb.map(o => S.nations[o]).filter(m => m && m.alive && m.cul && relOf(S, n.id, m.id).state !== 'war').sort((a, b) => relOf(S, n.id, b.id).like - relOf(S, n.id, a.id).like || a.id - b.id).slice(0, 2).forEach(m => { const k = best(m.cul), v = relOf(S, n.id, m.id).state === 'ally' ? 3 : 2; if (k && !(near[k] && near[k].v >= v)) near[k] = { v, from: m.id, t: `${m.name}에서 배워서` }; });
    const g = n.cul.got, q = g && S.cities[g.city]; if (q && !q.ruined && q.nation === n.id) near[g.l] = { v: 3, from: g.from, got: 1, t: `${J(q.name, '을', '를')} 얻어서` }; return { sh: shareOf(S, n), N, l, land, road, ev: lived(S, n, l), near }; }
  const many = (k, N) => k >= 2 && k * 3 >= N ? '마을이 많아서' : '마을이 있어서';
  // 줄기 하나의 점수와 까닭들. base=잊힐 차례를 셀 때(앞서 고름·안 고름은 뺌)
  function score(S, n, l, F, base) { const c = n.cul, r = []; let p = null; for (const k in l.road) { const v = l.road[k] * (F.sh[k] || 0) * 2; if (F.road[k] && v > 0) { r.push(p = { kind: 'path', id: k, v, t: `${PT[k]} ${many(F.road[k], F.N)}`, icon: PI[k] }); } }
    let a = null; for (const k in l.land) if (F.land[k]) { const v = l.land[k] * F.land[k] / F.N; if (!a || v > a.v) a = { kind: 'land', id: k, v, t: `${LT[k][0]} ${many(F.land[k], F.N)}`, icon: LT[k][1] }; } if (a) r.push(a);
    a = null; for (const k in l.ev) if (F.ev[k] && (!a || l.ev[k] > a.v)) a = { kind: 'event', id: k, v: l.ev[k], t: ET[k][0], icon: ET[k][1] }; if (a) r.push(a);
    const h = c.have[l.k]; if (h && !base) { const nm = l.stages[h.e].name; r.push({ kind: 'grow', id: l.k, v: 4, t: h.mine ? `${J(nm, '을', '를')} 골랐어서` : `${J(nm, '을', '를')} 좋아해서`, icon: 'wait' }); }
    const kin = l.kin.find(k => c.have[k]); if (kin) r.push({ kind: 'kin', id: kin, v: 1.5, t: `${J(L[kin].stages[c.have[kin].e].name, '을', '를')} 좋아해서`, icon: 'happy' });
    const q = F.near[l.k]; if (q) r.push({ kind: 'near', id: q.from, v: q.v, t: q.t, icon: 'ally', from: q.from, got: q.got }); const st = c.st[l.branch]; if (st > 0) r.push({ kind: 'story', id: l.branch, v: Math.min(2, st * .5), t: '이야기에서 고른 일 때문에', icon: 'book' }); if (c.old[l.k]) r.push({ kind: 'old', id: l.k, v: 1, t: '옛것이 그리워서', icon: 'wait' });
    let v = 0; for (const x of r) v += x.v; if (!base) v -= 2 * (c.seen[l.k] || 0); r.sort((x, y) => y.v - x.v); return { v, r }; }
  const NONE = { kind: 'none', id: '', v: 0, t: '젊은이들이 시작해서', icon: 'heart' };
  const reason = (s, want) => { const l = s.r.filter(x => x.v >= WEAK || x.kind === 'old'); return want && l.find(x => x.kind === want) || l[0] || NONE; };
  // 그 나라가 지금 가질 수 있는 모습: 이번 시대 것, 그림·기술이 없으면 바로 앞 시대 것. 가진 줄기는 더 자란 것만
  function stage(n, l, loose) { const h = n.cul.have[l.k], lo = Math.max(h ? h.e + 1 : 0, loose ? 0 : n.era - 1); for (let e = n.era; e >= lo; e--) { const s = l.stages[e]; if (on(s.art) && has(n, s.tech)) return e; } return -1; }

  // ───────── 기념일 ─────────
  const CROSS = (S, a, b) => { const k = Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)); for (let i = 1; i < k; i++) if (S.base[Math.round(a.y + (b.y - a.y) * i / k) * W + Math.round(a.x + (b.x - a.x) * i / k)] === T.MOUNT) return true; return false; };
  const DW = { // 지금 사실이면 까닭 글, 아니면 ''
    day_snow: (S, n, l) => S.flags.cold ? '추운 때를 함께 나서' : l.some(c => landOf(S, c).snow) ? '눈 땅에 마을이 있어서' : '', day_fish: (S, n, l) => l.filter(c => c.port).length > 3 ? '바닷가 마을이 많아서' : '',
    day_hill: (S, n, l) => { const q = S.cities[n.capital]; return q && l.some(c => c !== q && c.isle === q.isle && CROSS(S, q, c)) ? '산 너머에 마을이 생겨서' : ''; },
    day_volc: (S, n) => ev(n, 'volcano', '화산이 터져서'), day_dike: (S, n) => ev(n, 'flood', '물난리를 겪어서'), day_fire: (S, n) => ev(n, 'fire', '큰불을 겪어서'), day_quake: (S, n) => ev(n, 'quake', '지진을 겪어서'), day_bowl: (S, n) => ev(n, 'famine', '굶던 때를 겪어서'),
    day_heal: (S, n) => S.disasters.some(d => d.kind === 'plague' && d.nation === n.id && d.until > S.year) ? '' : ev(n, 'plague', '돌림병이 끝나서'), day_win: (S, n) => ev(n, 'win', '전쟁에서 이겨서'), day_back: (S, n) => ev(n, 'back', '나라를 되찾아서'),
    day_hand: (S, n) => ev(n, 'truce', '싸움을 끝내서'), day_ship: (S, n) => ev(n, 'ship', '새 섬을 만나서'), day_wed: (S, n) => ev(n, 'merge', '두 나라가 하나가 되어서') || (S.nations.some(m => m !== n && m.alive && relOf(S, n.id, m.id).kin >= since(n.cul)) ? '두 집안이 혼인해서' : '') };
  const ev = (n, k, t) => n.cul.ev[k] != null && n.cul.ev[k] >= since(n.cul) ? t : '';
  function dayDue(S, n, F) { const c = n.cul; const l = DAYS.filter(([k, , , art]) => !c.dd[k] && on(art) && DW[k](S, n, F.l)), DE = { day_volc: 'volcano', day_dike: 'flood', day_fire: 'fire', day_quake: 'quake', day_bowl: 'famine', day_heal: 'plague', day_win: 'win', day_back: 'back', day_hand: 'truce', day_ship: 'ship', day_wed: 'merge' }, when = k => c.ev[DE[k]] == null ? -1e9 : c.ev[DE[k]]; l.sort((a, b) => when(b[0]) - when(a[0])); return l.length ? l[0][0] : null; }

  // ───────── 석 장 ─────────
  function draw(l, top, R) { if (!l.length) return null; l = l.slice().sort((a, b) => b.v - a.v || a.l.i - b.l.i); if (l[0].v < 3) return l[0]; l = l.slice(0, top); let s = 0; for (const q of l) s += q.w = Math.pow(Math.max(.1, q.v), 2); let r = R() * s; for (const q of l) { r -= q.w; if (r <= 0) return q; } return l[l.length - 1]; }
  function make(S, n, R, why) { const c = n.cul, F = facts(S, n), item = (l, loose) => { const e = stage(n, l, loose); if (e < 0) return null; const s = score(S, n, l, F); return { l, e, v: s.v, kind: reason(s).kind, own: !!c.have[l.k] }; };
    const all = LINES.map(l => item(l)).filter(Boolean), fine = q => !c.old[q.l.k] || c.old[q.l.k].era < n.era || c.back, grow = all.filter(q => q.own), fresh = all.filter(q => !q.own && fine(q)), out = [], br = () => out.map(q => q.l && q.l.branch), free = l => l.filter(q => !out.includes(q) && !br().includes(q.l.branch)), rest = l => l.filter(q => !out.some(o => o.l === q.l)), put = q => q && out.push(q);
    const old = c.back ? fresh.filter(q => c.old[q.l.k]) : []; put(draw(old, 3, R) || draw(grow, 3, R) || draw(fresh, 4, R)); put(draw(free(old), 4, R) || draw(free(fresh), 4, R) || draw(free(grow), 3, R) || draw(rest(fresh), 4, R));
    const d = c.back ? null : dayDue(S, n, F); if (d && out.length > 1) out.push({ d }); else { const ks = out.map(q => q.kind), side = c.back ? old.concat(fresh) : all.filter(q => q.own || fine(q)); put(draw(free(side).filter(q => !ks.includes(q.kind)), 6, R) || draw(free(side), 6, R) || draw(rest(side), 6, R)); }
    if (out.length < 3) for (const loose of [0, 1]) for (const q of LINES.map(l => item(l, loose)).filter(Boolean).sort((a, b) => b.v - a.v || a.l.i - b.l.i)) if (out.length < 3 && rest([q]).length) out.push(q);
    const id = () => out.map(q => q.d || q.l.k + q.e).sort().join(); if (out.length === 3 && id() === c.last) { const q = rest(all.filter(q => q.own || fine(q))).sort((a, b) => b.v - a.v || a.l.i - b.l.i)[0]; if (q) out[2] = q; }
    if (out.length < 3) return null; c.last = id(); if (out[2].d) c.dd[out[2].d] = Math.round(S.year) || 1; c.offer = { y: S.year, till: S.year + (ISLE.MENU5 === true && n.id === S.player ? 20 : WAIT), /* 새 메뉴: 사람이 고를 틈을 넉넉히 */ why, cards: out.map(q => q.d ? { d: q.d, t: DW[q.d](S, n, F.l) } : { l: q.l.k, e: q.e, w: q.kind }) }; return c.offer; }
  const room = n => CAP[clamp(n.era, 0, 6)], count = n => Object.keys(n.cul.have).length;
  function lowest(S, n, F, not) { let b = null, v = 1e9; for (const k of keys(n.cul.have)) { if (k === not) continue; const h = n.cul.have[k], s = score(S, n, L[k], F, true).v + h.p * 2 + (h.p >= 3 ? 100 : 0); if (s < v) { v = s; b = k; } } return b; } // 뿌리 깊은 것은 맨 나중
  function view(S, n, q, F) { if (q.d) { const d = D[q.d]; return { k: d.k, line: d.k, day: true, name: d.name, text: d.text, art: d.art, cx: d.cx, branch: 'day', bname: '기념일', icon: 'festival', good: '백성이 즐거워해요', extra: '', why: q.t, whyIcon: 'wait', whyKind: 'day', from: -1, grow: false, was: '', bye: n.cul.days.length >= DAYMAX ? D[n.cul.days[0].k].name : '' }; }
    const l = L[q.l], s = l.stages[q.e], b = B[l.branch], h = n.cul.have[l.k], w = reason(score(S, n, l, F), q.w), z = !h && count(n) >= room(n) ? lowest(S, n, F, l.k) : null; return { k: s.k, line: l.k, day: false, name: s.name, text: s.text, art: s.art, cx: s.cx, branch: b.k, bname: b.name, icon: b.icon, good: b.good, extra: l.extra, why: w.t, whyIcon: w.icon, whyKind: w.kind, from: w.from == null ? -1 : w.from, grow: !!h, was: h ? l.stages[h.e].name : '', bye: z ? L[z].stages[n.cul.have[z].e].name : '' }; }

  // ───────── 바뀜 ─────────
  const tell = (S, n, type, o) => ISLE.emit('culture', Object.assign({ type, nation: n.id, me: n.id === S.player }, o)), note = (S, n, t, big) => { if (n.id === S.player && ISLE.World) ISLE.World.log(S, { t, k: 'culture', n: [n.id], big: big | 0 }); };
  const walk = (S, n, k, e, how, why) => { const r = n.cul.road, l = r[k] = r[k] || []; l.push({ e, y: Math.round(S.year), how, why: why || '', by: n.id === S.player ? n.ruler : -1, era: n.era }); if (l.length > 14) l.splice(1, 1); };
  function forget(S, n, k) { const c = n.cul, h = c.have[k]; if (!h) return; delete c.have[k]; c.old[k] = { e: h.e, era: n.era, y: Math.round(S.year) }; const s = L[k].stages[h.e]; walk(S, n, k, h.e, 'lost'); note(S, n, `${J(s.name, '이', '가')} 잊혔다.`); tell(S, n, 'lost', { k: s.k, line: k, name: s.name, art: s.art, text: say(s.k, 'lost', `${J(s.name, '이', '가')} 잊혀요`) }); }
  function gain(S, n, k, e, mine, from, how, why) { const c = n.cul, back = !!c.old[k], s = L[k].stages[e]; delete c.old[k]; c.have[k] = { e, p: 1, y0: S.year, yg: S.year, mine: !!mine, from: from == null ? -1 : from }; walk(S, n, k, e, back ? 'back' : how, why); if (back) tell(S, n, 'back', { k: s.k, line: k, name: s.name, art: s.art, text: '옛것이 돌아왔어요' }); }
  function grow(S, n, k, e, mine, how, why) { const h = n.cul.have[k], was = L[k].stages[h.e], s = L[k].stages[e], next = e === h.e + 1; h.e = e; h.p = Math.min(3, h.p + 1); h.yg = S.year; if (mine) h.mine = true; walk(S, n, k, e, how, why); const o = { k: s.k, line: k, name: s.name, art: s.art }; tell(S, n, 'grow', { ...o, was: was.name, power: h.p, text: say(s.k, next ? 'grow' : 'born', s.text) }); if (h.p === 3 && !h.root) { h.root = 1; tell(S, n, 'root', { ...o, full: n.name + ' ' + s.name }); } return was; }
  const because = (S, a, b, t, v) => { const P = ISLE.People; if (P && P.because && a !== b) P.because(S, a, b, t, v); };
  const pace = (S, n) => { const l = alive(S); let s = 0; for (const m of l) s += m.culture; return EVERY / clamp(n.culture / Math.max(1e-6, s / l.length), .8, 1.25); };
  function take(S, n, i, mine) { const c = n.cul, q = c.offer && c.offer.cards[i]; if (!q) return null; const F = facts(S, n), v = view(S, n, q, F), jump = v.grow && q.e > c.have[q.l].e + 1, back = !v.day && !!c.old[q.l], how = mine ? 'pick' : 'folk'; let msg;
    c.offer.cards.forEach((o, j) => { if (j !== i && o.l) c.seen[o.l] = (c.seen[o.l] || 0) + 1; }); c.offer = null; c.back = 0; c.next = S.year + pace(S, n);
    if (v.day) { if (c.days.length >= DAYMAX) c.days.shift(); c.days.push({ k: q.d, y: S.year, mine: !!mine }); msg = `${J(v.name, '이', '가')} 우리 기념일이 됐어요.`; }
    else { const w = score(S, n, L[q.l], F).r.find(x => x.kind === 'near');
      if (c.have[q.l]) { grow(S, n, q.l, q.e, mine, how, v.why); msg = `${J(v.was, '이', '가')} ${ro(v.name)} 자랐어요.`; } else { if (v.bye) forget(S, n, lowest(S, n, F, q.l)); gain(S, n, q.l, q.e, mine, w ? w.from : -1, how, v.why); msg = `${J(v.name, '이', '가')} 우리 문화가 됐어요.`; }
      if (w && v.whyKind === 'near') { const m = S.nations[w.from]; if (m && m.alive) because(S, m.id, n.id, `${J(n.name, '이', '가')} ${m.name}의 ${J(v.name, '을', '를')} 배워 감`, 8); if (w.got) for (const t of F.l) if (t.origin === w.from) t.loyal = Math.min(100, t.loyal + 6); } }
    c.got = null; note(S, n, mine ? `${n.name}의 왕이 ${J(v.name, '을', '를')} 골랐다. ${v.text}.` : `${n.name} 사람들 사이에 ${J(v.name, '이', '가')} 퍼졌다.`, mine ? 1 : 0); tell(S, n, 'pick', { k: v.k, line: v.line, name: v.name, art: v.art, text: back ? '옛것이 돌아왔어요' : !v.grow && v.whyKind === 'near' && v.from >= 0 && !/얻어서$/.test(v.why) ? `${S.nations[v.from].name}에서 배웠어요` : say(v.k, v.grow && !jump ? 'grow' : 'born', v.text), grow: v.grow, bye: v.bye, folk: !mine, town: seat(S, n, v, F) }); return { ok: true, msg, card: v, bye: v.bye }; }
  // 시작된 마을: 까닭이 된 길·땅을 가진 가장 큰 마을, 아니면 도읍
  function seat(S, n, v, F) { const l = L[v.line], ok = !l ? null : v.whyKind === 'path' ? c => l.road[c.path] : v.whyKind === 'land' ? c => { const q = landOf(S, c); return Object.keys(l.land).some(k => q[k]); } : null, t = ok && F.l.filter(ok).sort((a, b) => b.pop - a.pop || a.id - b.id)[0]; return t ? t.id : n.capital; }
  const ro = w => { const c = w.charCodeAt(w.length - 1), j = c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 : 0; return w + (j && j !== 8 ? '으로' : '로'); };

  // ───────── 나라마다 ─────────
  const blank = (S, n) => ({ have: {}, old: {}, seen: {}, next: S.year + FIRST, days: [], dd: {}, ev: {}, rg: [S.year, S.year], king: n.ruler, w1: S.year, st: {}, offer: null, road: {}, spread: {}, got: null, era: n.era, ne: 0, last: '', dead: 0 });
  function ensure(S, n) { if (n.cul) return n.cul; const c = n.cul = blank(S, n), m = S.nations[n.motherOf]; if (m && m.cul && n.born >= S.year - 2) { const l = keys(m.cul.have).sort((a, b) => m.cul.have[b].p - m.cul.have[a].p || L[a].i - L[b].i); for (const k of l.slice(0, Math.ceil(l.length / 2))) gain(S, n, k, m.cul.have[k].e, false, m.id, 'copy'); c.next = S.year + EVERY / 2; } else if (S.year > ISLE.START + 2) fill(S, n); return c; }
  function fill(S, n) { const c = n.cul, F = facts(S, n), l = LINES.map(l => ({ l, e: stage(n, l), v: score(S, n, l, F).v })).filter(q => q.e >= 0).sort((a, b) => b.v - a.v || a.l.i - b.l.i); for (const q of l.slice(0, room(n) >> 1)) { gain(S, n, q.l.k, q.e, false, -1, 'folk', reason(score(S, n, q.l, F)).t); if (n.era > 1) c.have[q.l.k].p = 2; } c.next = S.year + 3; } // 옛 저장: 지금까지의 문화를 점수대로 절반만
  const adopt = S => { for (const n of S.nations) if (n.alive && !n.cul) ensure(S, n); };
  function mind(S, n, dt) { // 겪은 일 적기
    const c = n.cul; if (n.ruler !== c.king) { c.king = n.ruler; c.rg = [c.rg[1], S.year]; c.st = {}; } if (atWar(S, n)) { c.ev.war = S.year; c.w1 = S.year; } if (n.rot >= 45 && n.era > 0) c.ev.rot = S.year; if (n.unity < 40) c.ev.split = S.year; if (n.famine != null && n.famine > S.year - 1.5) c.ev.famine = Math.max(c.ev.famine == null ? -1e9 : c.ev.famine, n.famine);
    if (c.dead) { c.dead = 0; c.ev.back = S.year; c.back = Object.keys(c.old).length ? 1 : 0; c.next = S.year + 1; c.era = n.era; c.w1 = S.year; }
    if (c.era !== n.era) { c.era = n.era; c.ne = 1; c.seen = {}; const z = keys(c.have).filter(k => c.have[k].p < 3 && c.have[k].e <= n.era - 3 && S.year - c.have[k].yg > 150 && stage(n, L[k]) >= 0).sort((a, b) => c.have[a].yg - c.have[b].yg)[0]; if (z) forget(S, n, z); } }
  function tick(S, dt, R) { const gap = S.clock.mode === 'gap', yrs = gap ? 30 / Math.max(1, S.clock.total) : dt, al = alive(S); for (const n of al) { ensure(S, n); mind(S, n, dt); }
    for (const n of al) { const c = n.cul, me = n.id === S.player; if (n.camp) { c.next = Math.max(c.next, S.year + 2); continue; }
      if (gap) { if (c.offer) take(S, n, 0, false); c.next += dt; if (S.clock.left === 1 && R.chance(.5)) { const l = keys(c.have).map(k => [k, stage(n, L[k])]).filter(q => q[1] >= 0); if (l.length) { const [k, e] = R.pick(l), was = grow(S, n, k, e, false, 'grow', '세월이 흘러서'), s = L[k].stages[e]; if (me) c.gapT = `그사이 ${J(was.name, '이', '가')} ${ro(s.name)} 자랐다.`; note(S, n, `${n.name}의 ${J(was.name, '이', '가')} ${ro(s.name)} 자랐다.`); } } }
      else if (c.offer) { if (S.year >= c.offer.till || !me) take(S, n, 0, false); }
      else if (c.ne || S.year >= c.next) { const w = c.ne ? 'era' : 'time'; c.ne = 0; if (!make(S, n, R, w)) c.next = S.year + 6; else if (me) tell(S, n, 'offer', {}); else { const F = facts(S, n), v = c.offer.cards.map(q => q.l ? score(S, n, L[q.l], F).v : 3); take(S, n, v.indexOf(Math.max(...v)), false); } }
      spread(S, n, yrs, gap, R); } }
  const follow = n => 1 + .25 * pow(n, 'cloth'); // 옷감: 이웃이 따라 할 확률
  const RATE = { trade: .02, ally: .03, war: 0 };
  function spread(S, n, yrs, gap, R) { const c = n.cul, l = keys(c.have).filter(k => c.have[k].p >= 2); if (l.length) for (const o of n.nb) { const m = S.nations[o]; if (!m || !m.alive || !m.cul || m.camp || o === S.player) continue; const st = relOf(S, n.id, o).state, p = RATE[st] == null ? .007 : RATE[st]; if (!p || !R.chance(P1(p * follow(n), yrs))) continue;
      const can = l.filter(k => !m.cul.have[k] && !(m.cul.old[k] && m.cul.old[k].era >= m.era) && stage(m, L[k]) >= 0); if (!can.length) continue; const k = R.pick(can), e = stage(m, L[k]); if (count(m) >= room(m)) { const z = lowest(S, m, facts(S, m)); if (!z || m.cul.have[z].p >= 3) continue; forget(S, m, z); }
      gain(S, m, k, e, false, n.id, 'copy', `${n.name}에서 배워서`); (c.spread[k] = c.spread[k] || []).push({ id: o, y: Math.round(S.year) }); if (c.spread[k].length > 12) c.spread[k].shift(); const h = L[k].stages[e], me = n.id === S.player, show = me && !gap && !(S.year - c.shown < 10); because(S, o, n.id, `${J(m.name, '이', '가')} ${n.name}의 ${J(h.name, '을', '를')} 따라 함`, 6); if (show) { c.shown = S.year; note(S, n, `${m.name} 사람들이 우리 ${J(h.name, '을', '를')} 따라 하기 시작했다.`); } tell(S, n, 'spread', { k: h.k, line: k, name: h.name, art: h.art, from: n.id, to: o, show, text: say(h.k, 'copy', `${m.name} 사람들도 ${J(h.name, '을', '를')} 해요`, m.name) }); }
    days_(S, n, yrs, gap, R); }
  function days_(S, n, yrs, gap, R) { const c = n.cul; if (!c.days.length) return; for (const o of n.nb) { const m = S.nations[o]; if (!m || !m.alive || !m.cul || o === S.player || m.cul.days.length >= DAYMAX || relOf(S, n.id, o).state !== 'ally' || !R.chance(P1(.01, yrs))) continue; const q = c.days.find(q => !m.cul.days.some(z => z.k === q.k)); if (!q) continue; const d = D[q.k], me = n.id === S.player, show = me && !gap && !(S.year - c.shown < 10); m.cul.days.push({ k: q.k, y: S.year, mine: false }); m.cul.dd[q.k] = Math.round(S.year) || 1; if (show) c.shown = S.year; tell(S, n, 'spread', { k: d.k, line: d.k, name: d.name, art: d.art, from: n.id, to: o, show, text: say(d.k, 'copy', `${m.name} 사람들도 ${J(d.name, '을', '를')} 기려요`, m.name) }); } } // 기념일은 손잡은 나라에만 퍼짐

  // ───────── 겪은 일 듣기 ─────────
  const nat = id => { const S = ISLE.S, n = S && S.nations[id]; return n && n.cul ? n : null; }, hit = (id, k) => { const n = nat(id); if (n) n.cul.ev[k] = ISLE.S.year; };
  ISLE.on('disaster', e => { if (e.kind === 'volcano') for (const n of ISLE.S.nations) { if (n.alive) hit(n.id, 'volcano'); } else if (['plague', 'flood', 'fire', 'quake', 'famine'].includes(e.kind)) hit(e.nation, e.kind); });
  ISLE.on('war-end', e => { if (e.win >= 0) hit(e.win, 'win'); hit(e.a, 'truce'); hit(e.b, 'truce'); });
  ISLE.on('isle-met', e => hit(e.nation, 'ship')); ISLE.on('dip', e => { if (e.k === 'free') hit(e.a, 'back'); });
  ISLE.on('nation-born', e => hit(e.from, 'split'));
  ISLE.on('nation-dead', e => { const S = ISLE.S, n = nat(e.id); if (!n) return; const c = n.cul; for (const k of keys(c.have)) { const h = c.have[k]; c.old[k] = { e: h.e, era: -1, y: Math.round(S.year) }; walk(S, n, k, h.e, 'lost'); } c.was = best(c); c.have = {}; c.offer = null; c.got = null; c.dead = 1; if (n.fate && n.fate.merged && e.by >= 0) hit(e.by, 'merge'); });
  ISLE.on('city', e => { if (e.how !== 'war') return; const S = ISLE.S, c = S.cities[e.id], n = c && nat(c.nation), m = c && nat(c.origin); if (!n || !m || m === n) return; const k = m.cul.was && m.cul.dead ? m.cul.was : best(m.cul); if (k && !n.cul.have[k]) n.cul.got = { l: k, from: m.id, city: c.id }; });
  const SB = { 식량: 'eat', 돈: 'craft', 학문: 'learn', 군대: 'brave', 민심: 'play', 이웃: 'heart' };
  ISLE.on('chosen', e => { const S = ISLE.S, n = nat(S.player), o = e.card && e.card.opts && e.card.opts[e.i]; if (!n || !o || !o.hint) return; for (const h of o.hint) if (SB[h.k] && !h.hid && +h.d) n.cul.st[SB[h.k]] = (n.cul.st[SB[h.k]] || 0) + +h.d; });
  ISLE.addSys({ name: 'culture', order: 13, init(S) { for (const n of S.nations) ensure(S, n); }, tick });

  // ───────── 화면이 묻는 것 ─────────  아무것도 안 바꿈
  const mineN = () => { const S = ISLE.S, n = S && S.nations[S.player]; return n && n.alive && n.cul ? n : null; };
  function offer() { const S = ISLE.S, n = mineN(); if (!n || !n.cul.offer || S.clock.mode === 'gap' || S.clock.hold) return null; const o = n.cul.offer, F = facts(S, n); return { cards: o.cards.map(q => view(S, n, q, F)), left: Math.max(1, Math.ceil(o.till - S.year)), why: o.why }; }
  function pick(k) { const S = ISLE.S, n = mineN(), no = { ok: false, msg: '지금은 고를 문화가 없어요.' }; if (!offer()) return no; const i = n.cul.offer.cards.findIndex(q => (q.d || q.l + q.e) === k); return i < 0 ? no : take(S, n, i, true); }
  const TAG = ['', '새것', '자람', '뿌리'];
  function mine() { const S = ISLE.S, n = mineN(); if (!n) return []; const c = n.cul, yrs = y => Math.max(0, Math.floor(S.year - y)); return keys(c.have).sort((a, b) => c.have[a].y0 - c.have[b].y0 || L[a].i - L[b].i).map(k => { const l = L[k], h = c.have[k], s = l.stages[h.e], b = B[l.branch]; return { k: s.k, line: k, day: false, name: s.name, full: h.p > 2 ? n.name + ' ' + s.name : s.name, text: s.text, art: s.art, cx: s.cx, branch: b.k, bname: b.name, icon: b.icon, good: b.good, extra: l.extra, power: h.p, tag: TAG[h.p], years: yrs(h.y0), mine: h.mine, from: h.from }; }).concat(c.days.map(q => { const d = D[q.k]; return { k: d.k, line: d.k, day: true, name: d.name, full: d.name, text: d.text, art: d.art, cx: d.cx, branch: 'day', bname: '기념일', icon: 'festival', good: '백성이 즐거워해요', extra: '', power: 1, tag: '기념일', years: yrs(q.y), mine: q.mine, from: -1 }; })); }
  function info() { const S = ISLE.S, n = mineN(); if (!n) return null; return { have: count(n), max: room(n), next: n.cul.offer || n.camp ? null : n.cul.ne ? 1 : Math.max(1, Math.ceil(n.cul.next - S.year)), best: BR.map(([k]) => ({ ...B[k], power: br(n, k) })).filter(b => b.power).sort((a, b) => b.power - a.power) }; }
  const stepsOf = (S, n, k) => (n.cul.road[k] || []).map(q => { const s = L[k].stages[q.e], p = S.people.find(p => p.id === q.by); return { k: s.k, name: s.name, art: s.art, cx: s.cx, y: q.y, yt: ISLE.yearText(q.y), text: q.how === 'lost' ? `${J(s.name, '이', '가')} 잊혔어요` : s.text, why: q.why, how: q.how, by: p ? p.name : '', era: q.era }; });
  function road(k) { const S = ISLE.S, n = mineN(), d = D[k]; if (!n) return null; if (d) { const q = n.cul.days.find(q => q.k === k); return q ? { line: k, name: d.name, branch: 'day', icon: 'festival', now: k, lost: false, extra: '', steps: [{ k, name: d.name, art: d.art, cx: d.cx, y: Math.round(q.y), yt: ISLE.yearText(q.y), text: d.text, why: '', how: q.mine ? 'pick' : 'folk', by: '', era: n.era }], spread: [] } : null; }
    k = L[k] ? k : String(k).replace(/\d$/, ''); const l = L[k]; if (!l || !n.cul.road[k]) return null; const h = n.cul.have[k]; return { line: k, name: l.name, branch: l.branch, icon: B[l.branch].icon, now: h ? k + h.e : null, lost: !h, extra: l.extra, steps: stepsOf(S, n, k), spread: (n.cul.spread[k] || []).map(q => ({ id: q.id, name: S.nations[q.id].name, y: q.y })) }; }
  // 지난 길(Events.paths)에 넣을 걸음: 두 번 넘게 이어진 줄기만, 새로운 것부터 다섯
  function steps(S) { const n = S.nations[S.player]; if (!n || !n.cul) return []; return keys(n.cul.road).filter(k => n.cul.road[k].length > 1 && n.cul.road[k].some(q => q.how === 'pick')).map(k => { const l = stepsOf(S, n, k), m = q => q.how === 'pick'; return { id: 'cul_' + k, name: L[k].name, open: false, last: l[l.length - 1].y, steps: l.map(q => ({ y: q.y, art: q.art, era: q.era, mine: m(q), auto: q.how === 'folk', text: m(q) || q.how === 'folk' ? q.text : q.how === 'lost' ? q.text : `${q.name}. ${q.text}`, pick: m(q) || q.how === 'folk' ? q.name : undefined, title: L[k].name })) }; }).sort((a, b) => b.last - a.last).slice(0, 5); }
  const all = () => ({ branches: BR.map(([k]) => B[k]), lines: LINES, days: DAYS.map(([k]) => D[k]), on: [].concat(...LINES.map(l => l.stages.filter(s => on(s.art)).map(s => s.k)), DAYS.filter(d => on(d[3])).map(d => d[0])) });
  // ───────── 진짜 힘을 숫자로 ─────────  적어 둔 숫자 없음: 섬을 베껴 그 문화가 있을 때와 없을 때를 진짜 규칙으로 재어 견줌. 진짜 섬·난수는 안 바뀜
  const MID = () => { const f = () => .5; f.int = n => Math.floor(n / 2); f.pick = l => l[Math.floor(l.length / 2)]; f.range = (a, b) => (a + b) / 2; f.chance = p => p > .5; f.state = () => 1; f.setState = () => {}; return f; };
  const trial = (fn, wide) => ISLE.Nums ? ISLE.Nums.trial(fn, wide ? 2 : 1.5) : null; // 섬을 가볍게 베껴 해 보는 일은 nums.js 하나에만 있음
  const sys = (S, k, dt) => ISLE.sys.find(m => m.name === k).tick(S, dt, MID()), own = S => ISLE.World.cities(S, S.player), lossOf = (S, kind) => { const c = own(S)[0], p = c.pop; c.imm = -1e9; ISLE.World.startDisaster(S, kind, c.id, 1, MID()); return 1 - c.pop / p; };
  const aim = (S, o, k, by) => { const at = v => { o[k] = v; sys(S, by || 'eco', .01); return o[k] - v; }, a = at(30), b = at(60); return 30 + a * 30 / (a - b); }; // 두 자리에서 움직이는 빠르기를 재어 어디로 가려는지 앎
  const PROBE = { // 갈래와 줄기마다 재는 자
    eat: S => { sys(S, 'eco', 0); return own(S).reduce((a, c) => a + c.k, 0); }, craft: S => ISLE.World.income(S, S.player), learn: (S, n) => { const was = S.nations.map(m => [m.know, m.study, m.ready, m.era, m.techs.slice()]); n.know = 0; sys(S, 'study', .01); const v = n.know; S.nations.forEach((m, i) => { [m.know, m.study, m.ready, m.era, m.techs] = was[i]; }); return v; }, brave: () => ISLE.World.armyWhy().aim,
    play: S => ISLE.World.why(S, S.player).reduce((a, p) => a + p.v, 0), heart: S => { const P = ISLE.People, m = S.nations.find(m => m.alive && m.id !== S.player); return !m ? null : P.likeAim ? P.likeAim(S, S.player, m.id) : aim(S, P.rel(S, S.player, m.id), 'like', 'people'); },
    soup: S => lossOf(S, 'famine'), bread: () => ISLE.World.cultureList().find(x => x.k === 'relief').cost, house: S => ISLE.World.wallInfo(own(S)[0].id).cost, cure: S => lossOf(S, 'plague'), tree: S => lossOf(S, 'flood'),
    keep: (S, n) => { S.year = Math.floor(S.year) + 1.005; n.food = n.pop * 100; sys(S, 'eco', .01); return n.food / n.pop * 12; }, cloth: (S, n) => follow(n), star: S => { const O = ISLE.Outside, z = O && O.can(S, null, 1); return z && z.ok ? z.risk * 100 : null; },
    hunt: S => { const e = S.nations[S.player].era, m = S.nations.find(m => m.id !== S.player); return m && ISLE.People.preview({ att: m.id, def: S.player, city: null, attHeroes: [], defHeroes: [], attTroops: 1e6, defTroops: 1e6, eraA: e, eraD: e, field: 'plain', small: 1 }, S).def; }, game: () => ISLE.People.armyInfo().cap,
    hero: (S, n) => { const m = S.nations.find(m => m.alive && m !== n); if (!m) return null; ISLE.People.wars(S).push({ id: -1, a: n.id, b: m.id }); ISLE.World.rel(S, n.id, m.id).state = 'war'; n.weary = 50; sys(S, 'eco', .01); return n.weary - 50; },
    song: (S, n) => aim(S, n, 'unity'), toy: S => { const l = own(S); sys(S, 'eco', 0); for (const c of l) c.pop = c.k * .5; const a = l.reduce((s, c) => s + c.pop, 0); sys(S, 'eco', .1); return l.reduce((s, c) => s + c.pop, 0) / a - 1; }, mask: (S, n) => { if (n.era < 1) return null; n.rot = 50; sys(S, 'eco', .1); return (n.rot - 50) * 100; },
    guest: (S, n) => { const O = ISLE.Outside, i = S.isles.find(i => i.kind !== '빈섬'); if (!O || !i) return null; i.found = 0; i.like = 0; O.meet(S, n, i, MID()); return i.like; }, elder: S => { const c = own(S).find(c => !c.capital); return c ? aim(S, c, 'loyal') : null; }, day: S => PROBE.play(S) };
  // 재는 것마다 [이름, 꼴(%=몇 퍼센트, +=더하기, 그 밖=지금 → 뒤와 단위), 줄면 좋은가]
  const SAYS = { eat: ['밭', '%'], craft: ['벌이', '%'], learn: ['배움', '%'], brave: ['군사', '%'], play: ['행복', '+'], day: ['행복', '+'], heart: ['이웃 사이', '+'], soup: ['굶는 사람', '%', 1], bread: ['나눔 값', '%', 1], house: ['건물 값', '%', 1], cure: ['돌림병 피해', '%', 1], tree: ['물난리 피해', '%', 1], keep: ['곳간', '달'], cloth: ['퍼질 확률', '%'], star: ['배 잃음', '%p', 1], hunt: ['지키는 힘', '%'], game: ['훈련 끝', ''], hero: ['싸움 지침', '%', 1], song: ['나라 마음', '+'], toy: ['사람 늘기', '%'], mask: ['10년 부패', '+', 1], guest: ['새 섬과 사이', '+'], elder: ['마을 마음', '+'] };
  const digit = v => { v = Math.abs(v); return v < 9.95 ? String(Math.round(v * 10) / 10) : String(Math.round(v)); }, sg = v => v < 0 ? '−' : '+';
  function word(k, a, b) { if (a == null || b == null || !Number.isFinite(a) || !Number.isFinite(b)) return null; const [t, f, low] = SAYS[k], d = b - a, v = f === '%' ? a ? d / Math.abs(a) * 100 : 0 : d; if (+digit(v) === 0) return null; return { k, text: f === '%' ? `${t} ${sg(v)}${digit(v)}%` : f === '+' ? `${t} ${sg(v)}${digit(v)}` : `${t} ${digit(a)} → ${digit(b)}${f === '%p' ? '%' : f}`, good: low ? d < 0 : d > 0 }; }
  let MEM = new Map(), MS = null, MY = ''; function memo(k, f) { const S = ISLE.S, n = S.nations[S.player], y = S.tick + '|' + S.player + '|' + Object.keys(n.cul.have).map(k => k + n.cul.have[k].e + n.cul.have[k].p) + n.cul.days.length + '|' + n.gold + '|' + S.cities.map(c => c.nation === n.id ? c.path + c.wall : '').join(''); if (MS !== S || MY !== y) { MEM.clear(); MS = S; MY = y; } if (!MEM.has(k)) { let r = null; try { r = f(); } catch (e) { console.error('문화 숫자', k, e); } MEM.set(k, r); } return MEM.get(k); }
  // 섬을 안 어지럽히는 자들은 한 번 베껴 한꺼번에, 어지럽히는 자(돌림병·전쟁·곳간처럼 정말 일으켜 보는 것)는 하나씩 따로
  const CLEAN = ['craft', 'brave', 'play', 'day', 'heart', 'bread', 'house', 'cloth', 'star', 'hunt', 'game', 'learn', 'eat'];
  const probes = (ks, id, act) => { const run = l => trial((S, n) => act && act(S, n) === false ? {} : Object.fromEntries(l.map(k => [k, PROBE[k](S, n)])), l[0] === 'hero' || l[0] === 'guest') || {}, cl = CLEAN.filter(k => ks.includes(k)), o = {}; if (cl.length) Object.assign(o, memo('+' + cl + '|' + id, () => run(cl))); for (const k of ks) if (!CLEAN.includes(k)) Object.assign(o, memo(k + '|' + id, () => run([k]))); return o; };
  const probe = (k, id, act) => probes([k], id, act)[k], canSee = () => { const S = ISLE.S; return mineN() && S.clock.mode === 'live' && !S.clock.hold; };
  const full6 = b => ({ k: b, text: `${SAYS[b][0]} 꽉 참`, good: null, full: true }); // 갈래 힘은 여섯까지만 세므로 더해도 그대로
  // 가진 문화 모두의 갈래 힘을 섬 한 번만 베껴서 잼(문화 판을 열 때). 이 자들은 섬을 거의 안 건드림
  const list = () => memo('list', () => trial((S, n) => { const o = {}, base = {}, h = n.cul.have; for (const k in h) { const b = L[k].branch, q = h[k]; if (!(b in base)) base[b] = PROBE[b](S, n); const all = br(n, b); delete h[k]; const a = PROBE[b](S, n); o[k] = word(b, a, base[b]) || (all >= 6 && br(n, b) >= 6 ? full6(b) : null); h[k] = q; } return o; })) || {};
  // 가진 문화 하나가 지금 주는 힘 [갈래 힘, 줄기 덤]. short=갈래 힘만(목록에 쓰는 가벼운 것)
  function force(k, short) { const n = mineN(); if (!n || !canSee()) return []; if (D[k]) { const q = n.cul.days.find(q => q.k === k); return q ? [word('day', probe('day', '-' + k, (S, m) => { m.cul.days = m.cul.days.filter(q => q.k !== k); }), probe('day', ''))].filter(Boolean) : []; } const l = L[k]; if (!l || !n.cul.have[k]) return []; const cut = (S, m) => { delete m.cul.have[k]; }; return [list()[k], short || k === 'pot' || k === 'book' ? null : word(k, probe(k, '-' + k, cut), probe(k, ''))].filter(Boolean); } // 그릇·책의 덤은 벌이·배움 안에 이미 들어 있음
  // 카드 하나를 고르면 {gain:[얻는 것], lose:[잊어서 잃는 것]}
  function cardForce(k) { const n = mineN(), o = canSee() && offer(), c = o && o.cards.find(c => c.k === k); if (!c) return { gain: [], lose: [] }; const act = () => pick(k).ok, F = facts(ISLE.S, n), z = c.bye && !c.day ? lowest(ISLE.S, n, F, c.line) : null, g = c.day ? ['day'] : [c.branch].concat(c.line === 'pot' || c.line === 'book' ? [] : c.line), lost = z ? [...new Set([L[z].branch, z])].filter(p => !g.includes(p) && !(p === 'pot' || p === 'book')) : [], all = o.cards.flatMap(c => c.day ? ['day'] : [c.branch, c.line]).concat(lost).filter(p => p !== 'pot' && p !== 'book'), b0 = Object.assign({}, probes([...new Set(all.filter(p => CLEAN.includes(p)))], ''), probes(g.concat(lost).filter(p => !CLEAN.includes(p)), '')), b1 = probes(g.concat(lost), '+' + k, act), see = p => word(p, b0[p], b1[p]); return { gain: g.map(p => see(p) || (p === c.branch && br(n, p) >= 6 ? full6(p) : null)).filter(Boolean), lose: lost.map(see).filter(Boolean) }; }

  const TR = { eat: '충성', craft: '야망', learn: '침착', brave: '용감', play: '다정', heart: '다정' }; // 뿌리 깊은 갈래를 닮은 사람
  const lean = n => { let b = null, v = 0; if (n && n.cul) for (const k in n.cul.have) if (n.cul.have[k].p > 2) { const q = br(n, L[k].branch); if (q > v) { v = q; b = L[k].branch; } } return b ? TR[b] : null; };
  ISLE.Culture = { offer, pick, mine, info, road, all, pow, br, same, days, adopt, steps, lean, force, cardForce, shareOf, _facts: facts, _score: score, _make: make, CAP };
})(typeof window !== 'undefined' ? window : globalThis);
