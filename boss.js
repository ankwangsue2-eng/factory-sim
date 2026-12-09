// 사장 순찰(boss.js) — 2026-12-10, docs/masterplan/STAGE2.md 2-1.
// 하루 1~2번(오전·오후 무작위) 사장이 생산팀장·안전관리자(가끔 품질팀장)와 사람 길로만 공장을 돎. 라인마다 서서 팀장이 손으로 가리키며 설명,
// 사장은 고개 끄덕이거나 물음, 그 라인 반장이 와서 인사. 지게차 구역은 안 들어감(사람 길찾기 격자가 막음).
// 직원 반응(사장 약 6m 안): 힐끗 봄(고개만), 잡담·흡연 손짓 멈춤, 쉬던 사람은 일어나 인사, 보호구 빠진 사람은 서둘러 고침. 기계 앞을 떠나지는 않음.
// 기존 두뇌는 고치지 않음: 순찰 동안만 세 사람에게 override를 주고, 반장은 몇 초만. 직원 반응은 몸짓(life.js gst)·말풍선만.
(function(){
'use strict';
const boot=()=>{const S=window.SIM;if(!S||!S.W||S.W.length<13||!S.OFF||S.OFF.length<5||!window.__life||!__life.api){setTimeout(boot,500);return}try{init(S)}catch(e){console.warn('boss',e)}};boot();
function init(S){const {G,V,THREE}=S;const A=__life.api;
const by=r=>S.OFF.find(o=>o.role===r);
const LOG=(t,c)=>S.log(t,c||'life');
const D2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// 말풍선(머리 위, 몇 초)
const TAGS=[];function say(p,txt,col,sec){const t=S.floatTag(txt,col||'#37474f');t.scale.multiplyScalar(.5);S.scene.add(t);TAGS.push({t,p,s:sec||3})}
function tagTick(dt){for(let i=TAGS.length-1;i>=0;i--){const c=TAGS[i];c.s-=dt;const q=c.p.root.position;c.t.position.set(q.x,q.y+2.3,q.z);if(c.s<=0||!c.p.root.visible){S.scene.remove(c.t);TAGS.splice(i,1)}}}
// 들를 곳: 사람 길 위 서는 자리 + 가리킬 곳 + 팀장 설명
const STOPS=[
 {ord:1,n:'1라인',at:V(-6.2,0,-10.4),pt:V(-6.2,1,-14),line:1,say:'1라인입니다 — 자동 리벳기·빠른 클램프 지그로 ① 14초→10.5초'},
 {ord:2,n:'프레스',at:V(-15.8,0,-7.2),pt:V(-18.6,1,-7.2),say:'프레스 → 라인 컨베이어, 시트는 잭으로 보급합니다'},
 {ord:0,n:"2층 자재대",via:V(.2,0,.6),at:V(.2,0,4.6),pt:V(-3.8,1,7.6),/* 서는 자리는 녹색 보행통로 위 — 크레인 인양구역(x -5.4~-0.95, z 3.3~8.1) 밖 */say:'2층 부자재 두 칸, 하루치 여유 있습니다'},
 {ord:3,n:'2라인',at:V(-23.5,0,18.9),pt:V(-22.4,1,14),line:2,say:'2라인 리벳기 새로 들였습니다'}];
const ASK=['음, 좋네요','불량은 몇 개 나와요?','안전은 문제없죠?','수고 많아요','이건 언제 들였죠?'];
const R=()=>Math.random();
const P={on:false,team:[],day:-1,times:[],log:[],why:[],stuck:0,done:0};
function plan(){P.day=G.day;const n=R()<.55?2:1;const am=8*60+30+R()*120,pm=13*60+30+R()*90;P.times=n===2?[am,pm]:[R()<.5?am:pm];P.times.forEach(t=>P.log.push(`${G.day}일 ${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')} 순찰 예정`))}
const free=o=>o&&o.root.visible&&!o.dead&&!(o.absent>0)&&!o.override&&!o._hid&&o.root.parent===S.scene;
// 따라가기: 앞사람 뒤 1.2m(옆으로 조금 비켜), 멀어지면 길찾아 걸음
function* follow(p,lead,side,look){let g=null,last=null;while(true){if(lead.root.position.y>.3&&P.dest){/* 앞사람이 보행교·계단 위: 같은 목적지로 각자 걸어감(바닥 칸으로 따라가면 길을 잃음) */const tg=P.dest.clone().add(V(side*.6,0,-1.2));if(!g||!last||D2(last,tg)>.5){if(g){try{g.return()}catch(e){}}last=tg.clone();g=S.walk(p,S.freeV(tg))}if(g&&g.next().done)g=null;yield;continue}const ry=lead.root.rotation.y;const back=V(-Math.sin(ry),0,-Math.cos(ry)),rt=V(Math.cos(ry),0,-Math.sin(ry));
  const slot=lead.root.position.clone().setY(0).addScaledVector(back,1.25).addScaledVector(rt,side*.35);const d=D2(p.root.position,slot);
  if(d>.5){if(!g||!last||D2(last,slot)>1.0){if(g){try{g.return()}catch(e){}}last=slot.clone();const fs=S.freeV(slot);/* 막힌 칸이면 앞사람 바로 뒤(사장이 지나온 길) */const tg=D2(fs,slot)>.3?lead.root.position.clone().setY(0).addScaledVector(back,1.1):fs;g=S.walk(p,lead.root.position.y>2?slot.clone().setY(lead.root.position.y):S.freeV(tg))}if(g&&g.next().done)g=null}
  else{if(g){try{g.return()}catch(e){}g=null}S.play(p,'Idle');S.lookAtP(p,look()||lead.root.position)}yield}}
function* stand(p,v){S.play(p,'Idle');while(true){if(v)S.lookAtP(p,v());yield}}
function* patrol(ceo,team){P.T0=G.simT;const over=()=>G.simT-P.T0>140;/* 한 번 순찰 최대 약 70분(게임 시각) — 모이기 포함 */const [lead,...rest]=team;let look=null;
 for(const o of [ceo,...team]){o._patrol=true;o.exempt=true}P.doneNow=0;
 // 모이기: 네 사람이 각자 공장 안 남북 보행통로(x -0.4)의 모임 자리로 걸어옴 — 사무동에서 따라 걷게 하면 길이 길고 엇갈림
 const MP=V(-.4,0,-1.5);const spots=[MP,V(-.4,0,-3.0),V(-.4,0,-4.2),V(-.4,0,-5.4)];
 const goers=[ceo,...team].map((o,k)=>walkT(o,spots[k],90));team.forEach((o,k)=>{const g=(function*(){yield* goers[k+1];S.play(o,'Idle');while(true){S.lookAtP(o,ceo.root.position);yield}})();OURS.add(g);o.override=g});
 P.ph='gather';yield* goers[0];S.play(ceo,'Idle');P.ph='wait';{let t=0;while(t<60&&team.some(o=>D2(o.root.position,ceo.root.position)>4.5)){t+=G.dt;yield}}
 const fol=[lead,...rest].map((o,k)=>follow(o,k?lead:ceo,k?(k%2?1:-1):.5,()=>look));fol.forEach(g=>OURS.add(g));team.forEach((o,k)=>{o.override=fol[k]});P.fol=fol;
 LOG(`사장 순찰 시작 — ${team.map(o=>o.role+' '+o.name).join('·')} 동행`);
 const stops=STOPS.slice().sort((a,b)=>a.ord-b.ord);/* 모임 자리에서 가까운 차례(걷는 길 짧게) */
 for(const st of stops){if(G.ev||G.fire)break;if(over()){LOG('사장 순찰 — 시간이 많이 걸려 남은 곳은 다음에');break}/* 한 번 순찰 최대 약 80분(게임 시각) */
  // 사장 걷기(사람 길로)
  P.ph='go '+st.n;P.dest=st.via||st.at;look=null;if(st.via){yield* walkWith(ceo,st.via,90,team);P.dest=st.at}/* 인양구역을 비스듬히 가로지르지 않게 보행통로로 돌아 들어감 */yield* walkWith(ceo,st.at,90,team);P.ph='at '+st.n;S.lookAtP(ceo,st.pt);S.play(ceo,'Idle');look=st.pt;
  let t=0;while(t<10&&team.some(o=>D2(o.root.position,ceo.root.position)>2.4)){t+=G.dt;yield}
  // 팀장 설명(가리킴)
  A.gst(lead,'point',3.2,{at:st.pt});say(lead,st.say,'#1565c0',3.4);LOG(`생산팀장 ${lead.name} — 사장에게 ${st.n} 설명: "${st.say}"`);yield* S.sleep(2.2);
  A.gst(ceo,'talk',2.4,{look:lead,spk:()=>ceo});const q=ASK[R()*ASK.length|0];say(ceo,q,'#14213d',2.6);yield* S.sleep(1.6);
  if(rest.length&&R()<.6){const sm=rest.find(o=>o.role==='안전관리자');if(sm){say(sm,'이번 주 아차사고 0건입니다','#1b8a2e',2.4)}}
  // 그 라인 반장 인사(기계를 대신 맡고 있으면 오지 않음)
  if(st.line){const bj=S.W.find(w=>w.role==='반장');if(free(bj)&&!bj.cover&&!bj.carry&&!bj.holding&&D2(bj.root.position,ceo.root.position)<26){const gp=S.freeV(ceo.root.position.clone().setY(0).add(V(Math.sin(ceo.root.rotation.y)*1.5,0,Math.cos(ceo.root.rotation.y)*1.5)));
    bj.exempt=true;const g=(function*(){yield* walkT(bj,gp,25);S.lookAtP(bj,ceo.root.position);S.play(bj,'Idle');A.gst(bj,'bow',1.6);say(bj,`안녕하십니까! 반장 ${bj.name}입니다`,'#c62828',2.4);yield* S.sleep(2.2);})();
    bj.override=g;let tt=0;while(bj.override===g&&tt<30){tt+=G.dt;yield}if(bj.override===g||!bj.override){bj.override=null;bj.exempt=false;bj.replan=true}LOG(`반장 ${bj.name} — ${st.n}에서 사장에게 인사`)}}
  yield* S.sleep(1.2)}
 look=null;LOG('사장 순찰 끝 — 각자 자리로');P.done++;P.doneNow=1}
function* walkT(p,to,max){const g=S.walk(p,to);let t=0,still=0;const lp=p.root.position.clone();try{while(t<max){const r=g.next();if(r.done)return true;t+=G.dt;if(D2(p.root.position,lp)<.02)still+=G.dt;else{still=0;lp.copy(p.root.position)}if(still>8){P.stuck++;P.stuckAt=(P.stuckAt||[]);P.stuckAt.push([p.role,+p.root.position.x.toFixed(1),+p.root.position.z.toFixed(1),+to.x.toFixed(1),+to.z.toFixed(1),p.cur]);return false}yield}}finally{try{g.return()}catch(e){}}return false}
// 사장 걷기: 동행이 4m 넘게 처지면 기다려 줌
function* walkWith(p,to,max,team){const g=S.walk(p,to);let t=0,still=0,waited=0;const lp=p.root.position.clone();try{while(t<max){if(G.simT-P.T0>140)return false;if(waited<8&&p.root.position.y<.3&&team.some(o=>D2(o.root.position,p.root.position)>4)){/* 처진 동행을 한 구간에 최대 8초만 기다림 — 예전엔 길을 못 찾는 동행을 몇 시간 기다려 순찰이 안 끝났음 */waited+=G.dt;S.play(p,'Idle');yield;continue}const r=g.next();if(r.done)return true;t+=G.dt;if(D2(p.root.position,lp)<.02)still+=G.dt;else{still=0;lp.copy(p.root.position)}if(still>8){P.stuck++;(P.stuckAt=P.stuckAt||[]).push([+p.root.position.x.toFixed(1),+p.root.position.z.toFixed(1),+to.x.toFixed(1),+to.z.toFixed(1)]);return false}yield}}finally{try{g.return()}catch(e){}}return false}
// 끝낼 때: 우리가 준 override만 지움(사고 대응 등 다른 모듈이 이미 맡긴 사람은 건드리지 않음 — 예전엔 사고 때 안전관리자 대응을 지워 버릴 수 있었음)
function release(list,why){P.fol=null;for(const o of list){if(!o)continue;if(OURS.has(o.override)){o.override=null;o.exempt=false;o.replan=true}o._patrol=false}OURS.clear();P.on=false;P.team=[];if(why)note('끝: '+why)}
const OURS=new Set();function note(t){P.why.push(G.day+'일 '+Math.floor(G.t/60)+':'+String(Math.floor(G.t%60)).padStart(2,'0')+' '+t);if(P.why.length>40)P.why.shift()}
// 직원 반응(사장 약 6m 안)
const seen=new Map();let rT=0;
function react(ceo,dt){rT+=dt;if(rT<.4)return;rT=0;const c=ceo.root.position;
 for(const w of [...S.W,...S.OFF]){if(w===ceo||w._patrol||!w.root.visible||w.dead||w._hid)continue;const d=D2(w.root.position,c);if(d>6||Math.abs(w.root.position.y-c.y)>2)continue;
  const k=seen.get(w);if(k===P.id)continue;seen.set(w,P.id);
  const L=w._L&&w._L.g;if(L&&['talk','argue','hug','kiss','smoke','shy','confess','cross','sad'].includes(L.k)){A.gEnd(w)}// 잡담·손짓 멈춤
  const K=w._ppe;if(K&&K.kit){const miss=Object.keys(K.kit).filter(n=>K.kit[n]&&!K.worn[n]&&['hat','strap','glasses','gloves','ear'].includes(n));if(miss.length){setTimeout(()=>{miss.forEach(n=>K.worn[n]=true);try{window.PPE&&PPE.sync(w)}catch(e){}},700);LOG(`${w.name} — 사장 오는 걸 보고 서둘러 보호구 바로 함`)}}
  if(w.cur==='SitDown'||(w.override&&w.cur==='Idle'&&w.state!=='work')){/* 쉬던 사람: 일어나 인사 */if(w.cur==='SitDown')S.replay(w,'StandUp');A.gst(w,'bow',1.4);say(w,'안녕하십니까','#455a64',2);continue}
  if(w.state==='work'){A.gst(w,'look',1.2,{at:c.clone()})}/* 일하는 사람: 고개만 힐끗, 손은 계속(기계 앞을 떠나지 않음) */}}
let last=performance.now();
(function loop(){requestAnimationFrame(loop);const now=performance.now();const rdt=Math.min(.05,(now-last)/1000);last=now;try{
 tagTick(rdt*Math.max(1,Math.min(G.speed||1,12)));
 if(P.day!==G.day)plan();
 if(!P.on&&P.times.length&&G.t>=P.times[0]&&S.working()&&!G.ev&&!G.fire&&!G.stop){const ceo=by('사장'),lead=by('생산팀장'),sm=by('안전관리자'),qc=by('품질팀장');
  const team=[lead,sm].filter(free);if(R()<.3&&free(qc))team.push(qc);
  if(free(ceo)&&free(lead)&&team.length>=2){P.times.shift();P.on=true;P.id=(P.id||0)+1;P.team=[ceo,...team];P.team.forEach(o=>o._patrol=true);P.gen=patrol(ceo,team);OURS.add(P.gen);ceo.exempt=true;ceo.override=P.gen;note('시작')}
  else{const busy=[ceo,lead,sm].filter(o=>o&&!free(o)).map(o=>o.role+(o.override?'(다른 일)':o._hid?'(숨음)':!o.root.visible?'(안 보임)':''));if(!P.skipT||G.simT-P.skipT>60){P.skipT=G.simT;note('대기: '+busy.join(','))}if(G.t>P.times[0]+90||G.t>14*60+45){note('못 함(시간 지남): '+busy.join(','));P.times.shift()}}}
 if(P.on&&P.fol)P.team.slice(1).forEach((o,k)=>{if(o.override!==P.fol[k]&&!G.ev&&!G.fire){o.override=P.fol[k];o.exempt=true;P.relink=(P.relink||0)+1}});
 if(P.on){const ceo=P.team[0];if(ceo.override!==P.gen||G.ev||G.fire||!S.working()){/* 끝났거나 사고·화재·작업시간 끝 */release(P.team,ceo.override!==P.gen?(P.doneNow?'다 돎':'사장이 다른 일로 빠짐'):G.ev?'사고':G.fire?'화재':'작업시간 끝');P.doneNow=0}else react(ceo,rdt*Math.max(1,Math.min(G.speed||1,12)))}
}catch(e){console.warn('boss',e);if(P.on)release(P.team,'오류 '+e)}})();
window.BOSS={P,STOPS,start:()=>{P.times=[G.t]}};
}
})();
