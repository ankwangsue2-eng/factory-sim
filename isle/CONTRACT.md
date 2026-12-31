# 섬 문명 공용 약속 v2 (2026-12-31 22:10, 이것만 유효. old/는 폐기)

먼저 PLAN.md(광수가 정한 것), research/ 자료(시대·생김새·게임 규칙)를 볼 것. 폰에서 하는 **옛날 도트 게임 느낌의 2D**(광수: "3D처럼 만들 필요 없어, 2D인데 느낌 있게, 옛날 도트 게임"). 안은 아주 자세하게. 마법 없음, 핵무기 없음. 실제 나라·민족·종교·인물 이름과 실제 국기·적십자 표식 금지.

## 공통
- 순수 JS, 파일마다 IIFE, `ISLE.<이름>`에만 붙임. 자기 파일만 고침. 남의 것이 아직 없으면 test/ 안에 가짜를 두고 `ISLE.X?.f?.()`로 안전하게. 파일은 옆에서 계속 바뀌니 가끔 다시 읽기.
- 규칙 파일(world, people, events, outside, battle)은 DOM 없이 node에서 돌아감. 난수는 받은 R만 씀(같은 씨앗·같은 선택 = 같은 결과, 저장 뒤에도).
- 화면: 폰 세로 360~430px 기준. 글씨 13px 이상, 누르는 곳 44px 이상, 자주 누르는 것은 아래 1/3. 이모지 금지. 쉬운 한국어, 조사 정확(ISLE.josa). alert류 금지, localStorage는 try/catch, 콘솔 오류 0. `imageSmoothingEnabled=false`, 정수 배율. 캔버스 메모리 60MB 이하, 폰 60fps 목표.
- 옆에서 PC가 2코어뿐: 긴 시험은 한 번에 하나, 브라우저는 쓰고 바로 닫기. playwright 파이썬 + /opt/pw-browsers.
- assets/에 제미나이 그림이 나중에 들어올 수 있음: `ISLE.IMG[이름]`(캔버스)가 있으면 그것을, 없으면 코드 그림을 씀. 이름 규칙은 그림 직원 항목.

## 시간 (22:08 회의 3명 같은 결론: "인물 중심 + 똑같은 시계". 옛 stepYears는 폐기)
- **왕이 사는 동안**: 언제나 같은 빠르기. 1년=20초(1배속), tick 하나=한 계절=0.25년. 왕 한 명 다스림 평균 25년쯤(1780년 뒤 지도자는 대개 5~15년).
- **왕이 죽으면(플레이어 나라, 구경만이면 가장 큰 나라)**: 유언 카드(뜻 3개 중 고르기: 예 "땅을 넓혀라/이웃과 잘 지내라/배워라") → **세월 장면** 약 15~20초: tick 40번(150년 넘게 건너뛰면 56번, S.clock.total에 있음), tick마다 S.clock.dt = 건너뛸 햇수/S.clock.total(9년 아래). 마을이 눈앞에서 자람. 건너뛸 햇수는 ISLE.gapYears(year)×0.6~1.4, 최대 500년(~-2250: 560, ~250: 355, ~1300: 122, ~1500: 75, ~1780: 40), **1780년 뒤는 0**(바로 다음 지도자). 세월 한 번에 중심 나라의 시대는 한 단계까지만 오름. 살아 보는 햇수 목표: 원시 120, 고대 200, 중세 200, 화약 150, 산업 120, 세계대전기 45, 현대 85(합 900년 안팎).
- S.clock={mode:'live'|'gap', dt, left(남은 tick), will:'grow'|'peace'|'learn'|..., from}. world.js가 관리. 세월 동안에는 플레이어 결정 카드·직접 싸움을 띄우지 않고 유언대로 스스로 처리하며, 플레이어 나라는 멸망하지 않음(잃어도 도시 일부·속국까지). 끝나면 S.clock.recap=[그 사이 있었던 큰일 3~5줄]과 새 왕(같은 가문의 후손이 보통)을 만들고 emit('era-gap-end').
- 플레이어의 왕이 전쟁 중 등으로 갑자기 죽어도 같은 차례. 진행 중 전쟁은 세월 전에 며칠 안에 매듭.
- 한 판 이름난 왕 대략 35~55명, **시간 제한 없음**(몇 시간이든). 전체 tick 약 4천~6천. 모든 sys.tick(S,dt,R)의 dt는 0.25 또는 큰 수(최대 9년)이므로 확률은 전부 "한 해" 기준으로 만들고 1-(1-p)^dt 로 바꿈.
- 시대(nation.era 0~6)는 **연도가 아니라 조건**(식량·지식·자원·제도)이 차면 넘어감, 다만 대체로 역사 연대 근처가 되게(보통 나라가 고대 -2500±800, 중세 500±250, 화약 1450±120, 산업 1790±50, 세계대전기 1900±20, 현대 1945±15). 나라마다 다르고 이웃·장사·포로로 퍼짐.

## 시작은 자연뿐 (광수 22:14, 중요)
- create 직후의 섬에는 사람이 만든 것이 하나도 없음: 숲·산·강·늪·모래·짐승뿐. FARM·road·도시 0.
- 다섯 무리(사냥꾼·채집꾼)가 섬 여러 곳에 닿아 모닥불과 천막(cities level 0 '야영지', 작게 옮겨 다님)으로 시작 → 정착하면 level 1 움막.
- 길은 사람이 자주 다닌 칸에 저절로 생김(발길 → 흙길), 밭은 숲을 베거나 풀밭을 일궈 칸마다 하나씩 생김, 숲은 줄고 버려지면 다시 자람. 도시·공장·철도는 전부 그 위에 차례로 올라감.
- S.fauna=[{kind:'deer'|'boar'|'wolf'|'bird'|'fish',x,y,n}] 짐승 무리(사람이 늘면 줄어듦). 지도는 이것을 그림.

## 상태 ISLE.S (숫자·문자·배열만, JSON으로 저장 가능. 격자는 Uint8Array/Int8Array)
{ v:2, seed, year, tick, player:나라id|-1, over:null|{kind,year,nation}, rng,
 terrain, river, road(0 없음 1 흙길 2 포장 3 철도 4 고속도로), owner(Int8), ore(0 없음 1 구리 2 철 3 석탄 4 석유 5 금), mark(흔적 id 격자 아님 → marks 배열),
 nations:[{id,name,color,trait,alive,vassalOf:-1|id,era,gov:'부족'|'왕국'|'귀족정'|'제국'|'공화국'|'독재'|'민주국',ruler:인물id,house:가문id,capital,pop,food,gold,know(지식),culture,happy(0~100),army(병력),unity(0~100),techs:[id],policy:'grow'|'trade'|'learn'|'culture'|'war'|'peace',want:{k,t},land,faith:이름|null,score:{힘,돈,학문,문화,행복},born,died}],
 cities:[{id,name,x,y,nation,pop,level 0~6(0=야영지),wall 0~3,port,capital,hp,ruined,era(보이는 시대, 서서히 따라옴),specials:['temple','palace','univ','factory','station'...],origin}],
 people:[{id,name,sex,nation,house,cls,level 1~30,exp,ruler,general(장수인가),born,died:null|연도,cause,face(정수 씨앗),trait:'용감'|'침착'|'다혈질'|'충성'|'야망'|'다정',nick,wish,weak,parent,spouse,friends:[id],foes:[id],kills,captiveOf:-1|나라,wounded:연도|0,st:{hp,atk,def,spd,mov},hist:[{y,t}]}]  (죽고 100년 지난 이름 없는 사람은 지워 200명 이하 유지)
 houses:[{id,name,nation,crest(정수),motto,founder}],
 rel:{'a_b':{like:-100~100,trust:0~100,state:'peace'|'war'|'ally'|'trade',since,truce:연도까지,why:[{t:글,v:숫자,y}] 최근 중요한 까닭}},
 ledger:[{id,y,by,to,k:'은혜'|'원한'|'약속'|'빚',t:글,w:1~10,person,known:[나라],done:bool}]  ← 원한·약속 장부(핵심)
 clock:{...위 시간 항목},
 armies:[{id,nation,heroes:[인물id],troops,x,y,path,target:도시id,sea,state:'march'|'siege'|'return'}],
 disasters:[{id,kind:'plague'|'famine'|'fire'|'flood'|'quake'|'volcano'|'meteor'|'smog',x,y,r,until,nation}],
 marks:[{id,kind:'battle'|'ruin'|'tomb'|'monument'|'wreck'|'burnt',x,y,y0:연도,t:글}],
 isles:[바깥 섬 {id,name,x(-1~1),y(-1~1),size,kind:'빈섬'|'부족'|'나라'|'제국',found:연도|0,owner:-1|나라,pop,era,like,goods,secret}], voyages:[{id,nation,isle,leave,back,crew,ship}],
 log:[{y,t,k,n:[나라],big:0|1|2,who:[인물]}] (작은 것은 최근 300개만), pending:[결정 카드], battles:[대기 싸움 req], threads:[이어지는 이야기 {id,step,data,due}], flags:{}, album:[{y,t,k}] , hist:[{y, land:[...], pop:[...]}] 그래프용 최대 200개 }

## 모듈
1. **world.js → ISLE.World** (직원 world): create(seed, player=-1), step()(한 tick: 모든 sys를 순서대로; pending·battles·over가 있으면 아무 일도 안 하고 false), setPlayer, save()/load(), report(), order(kind, 값)→{ok,msg} (사람 관련 명령은 People.order로 넘김), log(S,항목). 땅 만들기, 경제·인구·도시·길·철도·발명(research/era.md 기반 60개 이상)·시대·정치 제도·행복·반란·분열·재난·점수. sys order 10~29.
   한 섬의 모양은 씨앗마다 확 다름. 빈 땅에서 다섯 부족의 움막으로 시작.
2. **people.js → ISLE.People** (직원 people): 인물·가문·후계·결혼·친구·원수·결투·망명·포로·유언, 외교(동맹·배신·속국·독립·조공·장사·견제 연합), 장부, 소문·첩보, 전쟁 결정·군대 행진·공성, 큰 싸움 req 만들기, applyBattle(req,result), autoResolve(req), preview(req)→{att,def,chance}, whyRel(a,b)→[글 3줄], order('war'|'peace'|'ally'|'break'|'vassal'|'free'|'gift'|'marry'|'spy', 대상). sys order 30~49.
   **싸움 횟수에 목표·상한·하한을 두지 않는다**(광수 21:59). 평화 판도 전쟁 판도 저절로 나오게. 망한 나라 사람은 남아 다시 일어날 수 있음. 전쟁에는 언제나 까닭 한 줄.
   player 나라가 낀 싸움만 S.battles에 넣고 emit('battle',req). 나머지는 스스로 계산.
3. **events.js + outside.js → ISLE.Events, ISLE.Outside** (직원 events): 결정 카드 엔진·카드 자료, 바깥세상. 카드 = {id, uid, y, title(12자쯤), text(2~3문장, 누가·왜 지금), who:[인물id], n:[나라], art:그림 이름(plague, ship, famine, ...), opts:[{t:글(14자쯤), hint:[{k:'민심'|'돈'|'식량'|'군대'|'학문'|'문화'|나라이름, d:-2~2}]}] 2~3개}. 카드 정의 = {id, era:[최소,최대], tag, w, once, cond(S,n), make(S,n,R)→내용, act(S,n,i,R,data)}. ISLE.Events.choose(i) → {t:결과 글, back:[...]} 맨 앞 pending을 처리. 플레이어 없는 나라는 성격대로 스스로 고름(같은 카드로). 옛 장부·죽은 사람·흔적을 불러와 "그때 그 일 때문"이라고 말함. 첫 목표 결정 150개(고민이 서로 다른 것만 셈) + 이어지는 이야기 12줄, 이후 320개. 판마다 숨은 큰 줄기 12개 중 2~3개. 간격은 상황 따라(조용할 땐 드묾), 플레이어에게 왕마다 4~8번쯤이되 숫자를 맞추지 말고 상황대로.
   바깥세상: 낯선 배·장사꾼·피난민·병·새 물건·쳐들어오는 큰 나라가 오고, 우리(와 이웃 나라)도 배 기술에 따라 탐험·정착·교역·정복, 돌아오지 않는 배, 개척지 독립. 바깥 섬 목록은 판마다 다름. ISLE.Outside.send(isleId|null, 규모)→{ok,msg}. sys order 50~69.
4. **battle.js → ISLE.Battle** (직원 battle): 턴제 칸 싸움 규칙·상대 머리. 8칸×10칸(세로), 우리 3~5명 대 상대 4~6명(병사 대장 포함), 6~10턴.
   create(req,S,{playerSide,seed}) → B{w:8,h:10,tiles[],units[],turn,side,over,field,season,era:{att,def},goal:{kind:'rout'|'seize'|'hold'|'escape'|'protect',att:글,def:글,cell},maxTurn}
   U{id,hid|null,name,side,cls,era,level,x,y,hp,mhp,atk,def,spd,mov,rng:[a,b],guts(기세 0~100),skills:[id],boss,moved,acted,alive,exp,face,sex,color,buffs}
   moves(B,u) path(B,u,x,y) targets(B,u,x,y,skill) forecast(B,a,d,{x,y,skill})→{dmg,times,crit,back:{dmg,times}|null,kill,adv,note} (빗나감 없음, 피해 확정; 치명은 조건이 보이는 확정식: 옆·뒤 협공 등), act(B,uid,{move,kind:'attack'|'skill'|'heal'|'wait',skill,target})→사건, endSide, aiNext(B,side), threat(B,side)→위험칸, intent(B)→적의 다음 뜻, undoTurn 지원용 clone(B), flee, autoRun.
   사건 {t:'move'|'hit'|'heal'|'skill'|'die'|'exp'|'level'|'buff'|'say'|'turn'|'over'|'gate'|'fire',...} : hit{a,d,dmg,crit,hp,ranged,back} skill{a,skill,name,cells,hits:[{d,dmg,hp}]} level{u,level,gain} over{result}
   특기는 현실적(돌격, 일제 사격, 방패벽, 화살비, 포격, 연막, 응급 처치, 매복, 엄호). 시대가 바뀌면 움직임이 달라짐(말→엄폐→전차). 시대가 다른 군대끼리도 싸울 수 있음(앞선 쪽 유리하지만 지형으로 뒤집을 수 있음).
   req={id,att,def,city|null,attHeroes,defHeroes,attTroops,defTroops,field:'plain'|'forest'|'hill'|'coast'|'castle'|'snow'|'town'|'trench'|'ruin',season,eraA,eraD,reason,last}
   result={winner,fate:{인물id:'dead'|'wound'|'captive'},exp:{},kills:{},turns,fled,lossA,lossD(0~1)}
   tiles: plain grass forest hill water bridge road wall gate stairs house sand snow rock camp throne trench wire rubble street
5. **battleview.js → ISLE.BattleView**: open(B,{S,req,playerSide,auto,onDone}), close(), isOpen(). 3번 누르기(장수→칸/상대→확인), 컷인, 자동·속도·차례 끝·되돌리기·물러나기.
6. **art_char.js → ISLE.ART** (직원 artchar): unit(cls,era,color,{sex,boss,face})→{w:32,h:32,idle:[4],walk:[4],attack:[4],hurt:[1],dead:[1]} (전차·포는 탈것 그림), big(cls,era,color,{...})→{w:128,h:96,idle:[4],run:[6],attack:[6],hurt:[2],dead:[3]}, portrait(person,{era,mood,color,S})→96x96(가문 닮음: 같은 house면 코·턱·머리색 닮게, 나이·시대 옷), walker(era,color,i)→지도용 8x10 2장, army(era,color,n)→지도용 16x16 2장. 오른쪽 봄, 발 y=30/90.
7. **art_world.js → ISLE.ART** (직원 artworld): paintMap(ctx,S,x0,y0,x1,y1,season) 칸 16도트, city(level,era,color,{capital,port,wall,ruined,season,specials,seed})→캔버스(24~80도트), ship(era,color) 2장, vehicle(kind) 기차·차·비행기, mark(kind), tileAt(tiles,w,h,x,y,{season,era})→32x32, backdrop(field,season,era)→320x180, icon(name,size=16), emblem(color,crest,size), frame(ctx,x,y,w,h,style), card(art,era,seed)→결정 카드 그림 240x120, titleArt(w,h).
   icon 이름: melee guard range fast siege medic crown pop food gold know culture happy army war peace ally trade betray vassal plague famine fire flood quake volcano meteor smog festival book play pause fast1 fast2 fast3 gear sound mute flag skull heart star shield up down close wait flee auto gift spy ship isle ring rumor grudge promise tomb factory rail power
8. **map.js → ISLE.MapView** (직원 map): init(canvas), setState(S), draw(dt), resize(), center(x,y,배율), focus(x,y) 부드럽게, onTap(fn({x,y,city,army,mark,nation})), select(나라|-1). 시대에 따라 걷는 사람·소·수레 → 마차 → 기차 → 자동차·비행기·밤 불빛. 계절은 live 때 tick마다 한 계절(1배속 5초), 세월 장면에서는 빠르게 휙휙 바뀜.
9. **ui.js, index.html, style.css → ISLE.UI, ISLE.Sound**: 시작·나라 고르기·위 막대·소식·나라 창·인물 창·가문·장부·소문·바깥세상 지도·역사책·결정 카드·싸움 시작 창(직접/자동/결과만)·끝 점수·도움말·저장·소리. 고리: 1배 = 5초에 1 tick, 2배, 4배(지도의 사람·배·구름은 끊김 없이 움직임), 세월 장면은 초당 약 2.7 tick에 전용 연출(해와 달이 돌고 '세 대가 흘렀다' 글, 끝에 지난 일 3~5줄).
스크립트 순서: core world people events outside battle art_char art_world map battleview ui
