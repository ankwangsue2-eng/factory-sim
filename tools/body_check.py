"""기어감·주저앉음·미끄러짐·옆걸음·떠 있음 검사(전 층, 느린 화면). 광수 12/27 "9층 바닥을 기어가는 사람".
한 명령: python3 tools/body_check.py <나올 폴더> [층,층… 또는 전층] [한 장 초=.3 | 처음~끝 뒤섞임] [초=45] [--from=<a26 주소>] [--빨리] [--seed=<시작값>]
--빨리 = 그래픽 그리기만 빼고(관절 셈은 똑같이) 재서 게임 시간 몇 분을 한 번에. 걸린 순간만 사진. 시작값을 바꿔 여러 번 돌릴 때(12/30)
게임을 진짜로 열어 층 전체를 보며 한 장 한 장 그리고, 그린 관절(화면에 나가는 바로 그 값)로 그 층의 모두를 셈. 걸리면 그 순간의 속값(앞뒤 여섯 장: 관절을 새로 풀었나·앉음값·의자 대본)을 적고 가까이서 찍음(걸린 까닭_층_사람.jpg).
세는 것: 기어감(걷는데 골반·머리가 낮음) · 주저앉음(까닭 없이 골반이 낮음) · 발 남음(발이 다리보다 멂·두 발이 다 몸 밖) · 미끄러짐(두 장 이어서 몸은 가는데 다리 모양이 그대로) · 옆걸음(두 장 이어서) · 떠 있음/묻힘 · 무릎이 식탁 위 · 짐이 손에서 떨어짐 · 까닭 없이 숙임 · 서로 겹침 · 앉은 발이 뜸 · 앉은 허벅지 기욺 · 의자와 몸 방향 다름 · 앉은판 가운데서 벗어남 · 한 자리에 둘 · 앉은 다리에 몸이 닿음 · 빈손으로 두 팔 뻗음 · 팔 들고 멈춤
깃허브: tools/look.txt 에 적고 sh tools/look.sh <이름-번호>. 끝값 0 = 모두 0명"""
import sys,os,json,time
from playwright.sync_api import sync_playwright
arg=[a for a in sys.argv[1:] if not a.startswith('--')];out=arg[0];ALL='B2,B1,1F,2F,3F,4F,5F,6F,7F,8F,9F,10F,11F,12F,13F,14F,15F,16F,17F'
fl=arg[1] if len(arg)>1 else '전층';fl=(ALL if fl=='전층' else fl).split(',');dt=(arg[2] if len(arg)>2 else '.3').split('~');dt=[float(dt[0]),float(dt[-1])];sec=float(arg[3]) if len(arg)>3 else 45
FAST='--빨리' in sys.argv;SEED=next((a[7:] for a in sys.argv if a.startswith('--seed=')),'')
os.makedirs(out,exist_ok=True);exe=os.environ.get('CHROME_EXE');port=os.environ.get('PORT','8977')
SET=r'''([d0,d1,fast,trace])=>{let S9_T;const L=Life20,D=window.Day33,go=L.advance.bind(L),day=D?.advance?.bind(D);L.advance=()=>{};if(D)D.advance=()=>{}
 const e=People6.live,B=e.batch,u=B.update;globalThis.Calc46=(a,m,out,at,t)=>{SOLVED.add(a)};const SOLVED=new Set()
 // 자세를 푼 뒤에 비 오는 마당의 우산·잔 든 팔을 덧고침(CourtRain38.hands): 화면에 나가는 마지막 관절로 잼(12/30)
 for(const [CR,f] of [[globalThis.CourtRain38,'hands'],[globalThis.ANSArm41,'finish']])if(CR?.[f]){const h=CR[f];CR[f]=function(b,...r){const v=h.call(this,b,...r);if(b===B&&window.CAP9)CAP9.m=b.matrices.slice(0,CAP9.n*288);return v}}
 // 걸린 순간의 속값: 사람마다 그린 장 여섯 개를 남김. 푼=새로 풂/옮=지난 관절을 옮겨 씀/큼=늘 새로 풂 · 앉음값은 그리는 순간 → (걸리면) 재는 순간
 window.LOG9={n:0,late:{},of:new Map(),text:a=>(LOG9.of.get(a)||[]).join(' ⟶ ')+` ⟶ 재는 순간 앉음값 ${(+a.sit4||0).toFixed(3)} 시각 ${(e.sim.clock%1000).toFixed(3)}`}
 const s46=a=>{const q=a.seat9;return `${a.state} 자세${a.pose} 앉음${(+a.sit4||0).toFixed(3)} 의자${a.chair}/${a.sat9??-1}/${a.exitChair??-1}${q?` 대본(${q.way} ${(+q.sit0||0).toFixed(2)}→${(+q.sit1||0).toFixed(2)})`:''}${a.goal?' 갈곳':''}${a.cold29?' 쉼':''}`}
 B.update=function(o,...r){SOLVED.clear();const pre=o.map(a=>a.id==null?null:[s46(a),a.mat6&&a.mat6.t,a.sit4||0]);const v=u.call(this,o,...r);LOG9.n++;const M=B.matrices,T=e.sim.clock
  for(let i=0;i<o.length;i++){const a=o[i],q=pre[i];if(!q)continue;const k=i*288,how=B.freeze?'얼림':SOLVED.has(a)?'푼':a.screenHeight>=60?'큼':'옮',L=LOG9.of.get(a)||[],w=a.log9||(a.log9={}),hip=M[k+7]
   if(how==='옮'){const d=Math.abs((a.sit4||0)-(w.sit??a.sit4??0));LOG9.moved=(LOG9.moved||0)+1;if(d>.05){LOG9.late[a.id]=Math.max(LOG9.late[a.id]||0,d)}if(w.used!=null&&w.used!==T)LOG9.twice=(LOG9.twice||0)+1;w.used=T}else{w.sit=a.sit4||0;w.used=null}
   L.push(`#${LOG9.n} ${(T%1000).toFixed(3)} ${how}${q[1]==null?'':'('+(T-q[1]).toFixed(3)+'초 전)'} 키${(+a.screenHeight||0).toFixed(1)} ${q[0]} 골반${hip.toFixed(2)} 발목${M[k+67].toFixed(2)}/${M[k+103].toFixed(2)} 자리${a.rx.toFixed(2)},${a.ry.toFixed(2)}`);if(L.length>6)L.shift();LOG9.of.set(a,L)}
  window.CAP9={t:T,raw:o.slice(),m:B.matrices.slice(0,o.length*288),n:o.length};return v}
 let s=7;const step=()=>d1>d0?d0+(d1-d0)*((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296):d0
 if(trace){const [id,t0,t1]=trace.split(',').map(Number),f=v=>v==null?'-':(+v).toFixed(3);S9_T=()=>{const a=e.sim.active.find(a=>a.id===id),t=e.sim.clock;if(!a||t%1000<t0||t%1000>t1)return;const b=a.tile38||{},v=globalThis.Audit39?.track?.(a)||{};console.log(`따라가기 ${f(t%1000)} ${a.state} 그림 ${f(a.rx)},${f(a.ry)} 몸 ${f(a.ra*57.3)}도 · 셈 ${f(a.x)},${f(a.y)} ${f(a.a*57.3)}도 · 걸은 쪽 ${f(b.angle*57.3)}도 맞춘 쪽 ${f(v.h*57.3)}도/${f(v.r*57.3)}도 · 갈 곳 ${a.goal?a.goal.slice(0,2).map(f):'-'}`)}}
 // 그리는 순간의 명단과 관절을 같이 베낌(나중에 읽으면 다른 그리기가 줄을 바꿔 놓음)
 if(fast){const p0=L.paint;L.paint=function(k,R,c){if(!S9.gl||S9.gl!==R){S9.gl=Object.create(R);S9.cam=c}return p0.call(this,k,R,c)}}
 window.S9={go(){const d=step(),n=Math.ceil(d/.17-1e-9);for(let i=0;i<n;i++){day?.(d/n);go(d/n);S9.trace?.()}return d}/* 게임은 한 장에 0.17초보다 많이 안 감(index.html tick): 0.3초를 한 번에 밀면 게임에 없는 걸음이 됨(16층 110번 미끄러짐. 0.05초로 재면 걷는 창 17,760번 가운데 0) */,/* 화면은 새 셰이더·그림을 올리는 동안 그리기를 거름(GPU46): 두 번만 기다리면 2초 전에 그린 몸을 지금 상태와 견줘 '앉았는데 선 몸'으로 셌음(16층 77·80·85, 17층 32, 12/29). 지금 시각으로 그려질 때까지 기다리고, 끝내 안 그려지면 그 장은 안 잼 */
  trace:()=>S9_T?.(),miss:0,async paint(real){if(fast&&!real&&S9.cam){const R=S9.gl;R.render=()=>{};R.renderLists?.dispose?.();L.paint(e.key,R,S9.cam);L.paint(e.key,R,S9.cam)/* 진짜 화면처럼 한 걸음에 두 번(한 장 걸러 셈: 두 박자) */;if((S9.n9=(S9.n9||0)+1)%20===0)await new Promise(r=>setTimeout(r,0));if(window.CAP9?.t===e.sim.clock)return true}const t0=performance.now();for(;;){dirty=true;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));if(window.CAP9?.t===e.sim.clock)return true;if(performance.now()-t0>45000){S9.miss++;return false}}},last:new Map(),bad:{},who:{},why:{},n:0,walk:0,sit:0,bag:0,frames:0,fake:__FAKE}
}'''.replace('__FAKE',str(int(os.environ.get('FAKE','0'))))
RUN=r'''async([sec,cap])=>{const S=S9,e=People6.live,s=e.sim,f=s.frames[e.key],G=PEOPLE_FLOOR[e.key].ground,{hypot,sin,cos,abs,min,max,atan2,PI}=Math,shots=[]
 let live;const KEYS=['play6','cue29','act7','hands7','hand7','hand8','bag7','tuck6','wave6','target','duty36','errand36','tap7','sale7','wc33','o35','v36','moment17','crate','pose']
 const w0=a=>why(a);const why=a=>(a.state==='clean'?'식탁 닦기+':'')+KEYS.filter(k=>k==='pose'?a.pose===14:a[k]).map(k=>k+(a[k]?.name?':'+a[k].name:a[k]?.c?.name?':'+a[k].c.name:a[k]?.task?':'+a[k].task+(a.reach6?.k>.05?'/손'+a.reach6.k.toFixed(1):''):'')).join('+')+(a.reach6?.drop>.03?'+숙여집기':'')+(live?.get(a)?`+장면${live.get(a).c.rank}(${(live.get(a).c.title||'').slice(0,24)}|${live.get(a).c.clips}${live.get(a).follow?'|상대':''})`:'')
 const keys=a=>Object.keys(a).filter(k=>a[k]!=null&&a[k]!==false&&a[k]!==0&&/\d\d$|^(floor|kind|ride|step|slide|via|jam|yield|evade)/.test(k)).slice(0,26).join()
 const desk=a=>f.src.items.some(o=>o[6]>.6&&o[6]<1.35&&abs(o[1]-a.rx)<4&&abs(o[2]-a.ry)<4&&[.35,.45,.55,.65,.75].some(u=>{const k=cos(o[5]||0),t=sin(o[5]||0),p=a.rx+sin(a.ra)*u-o[1],q=a.ry+cos(a.ra)*u-o[2];return abs(k*p-t*q)<o[3]/2&&abs(t*p+k*q)<o[4]/2}))
 const top=a=>{let h=0;for(const o of f.src.items){if(!(o[6]>.55&&o[6]<1.2)||abs(o[1]-a.rx)>3||abs(o[2]-a.ry)>3)continue;const k=cos(o[5]||0),t=sin(o[5]||0);for(const u of [.35,.5,.65]){const p=a.rx+sin(a.ra)*u-o[1],q=a.ry+cos(a.ra)*u-o[2];if(abs(k*p-t*q)<o[3]/2&&abs(t*p+k*q)<o[4]/2)h=max(h,o[6])}}return h}
 const topAt=a=>{let h=0;for(const o of f.src.items){if(!(o[6]>.6&&o[6]<1.45)||abs(o[1]-a.rx)>4||abs(o[2]-a.ry)>4)continue;const k=cos(o[5]||0),t=sin(o[5]||0);for(const u of [.35,.45,.55,.65,.75]){const p=a.rx+sin(a.ra)*u-o[1],q=a.ry+cos(a.ra)*u-o[2];if(abs(k*p-t*q)<o[3]/2&&abs(t*p+k*q)<o[4]/2)h=max(h,o[6])}}if(h)for(const c of f.p.counters||[])if(c.top<1.45&&hypot(c.staff[0]-a.rx,c.staff[1]-a.ry)<.45)h=max(h,c.top)/* 물건 자료는 대 판 0.95 m 만 앎. 직원 손은 그 위 컵·과자 진열 윗면(1.12~1.13 m)에 얹힘: 지하 1층 26·31번, 사진 확인 */;return h}
 // 장면이 소품 묶음(Props30: 무전기·의자…)으로 그리는 물건을 정말 들고 있나. 물건 목록(items)만 보면 의자를 끄는 직원(17층 24번)·무전기 든 직원(14층 22번)을 빈손으로 셈(사진으로 확인 12/28)
 const tool17=(a,m)=>!m.follow&&!!m.c.stage?.tools&&!!m.out?.tools?.some(e=>e.kind===m.c.stage.prop)/* a.cue29 는 그린 뒤 원래대로 돌려놓아 늘 비어 있음(14층 34번이 그래서 또 걸림) */
 // 옆걸음 = 간 쪽이 앞 장의 몸 방향과 이번 장의 몸 방향 사이(짧게 도는 쪽)에서도 벗어난 만큼. 0.3초 한 장 안에 몸을 돌리며 걸으면 간 쪽이 두 방향 사이에 놓이는데 끝 방향하고만 재서 60~74도로 셌음.
 // 근거(12/29 8층): 0.05초 장으로 재면 걷는 몸 8,884번 가운데 60도 넘는 것 0. 몸 방향이 그대로인 채 옆으로 가면 전과 똑같이 셈
 const side17=(w,p,q)=>{const A=v=>atan2(sin(v),cos(v)),d=A(q-p),e=A(w-p);return e*d>0&&abs(e)<=abs(d)?0:min(abs(e),abs(A(w-q)))}
 let t=0;while(t<sec){t+=S.go();if(!await S.paint()){S.last.clear();continue}S.frames++
  const O=CAP9.raw,B=CAP9.m,now=new Set(),seated=[],stand=[];live=window.Moments17?.current?.stage?.live
  for(let i=0;i<O.length;i++){const a=O[i];if(a.id==null)continue;const k=i*288,H=a.stature||1,at=(j,c)=>B[k+j*12+c*4+3],lift=a.lift6||0,base=G+lift,x=at(0,0),z=at(0,2),ank=[5,8].map(j=>[at(j,0)-x,at(j,1)-base,at(j,2)-z]),hip=(at(0,1)-base)/H,head=(at(2,1)-base)/H
   if(!isFinite(hip)){say('값이 깨짐',a,'');continue}
   S.n++;const c=cos(a.ra),n=sin(a.ra),p=S.last.get(a.id),fake=S.fake&&a.id%20===0,loc=fake&&p?p.loc:ank.map(v=>[(v[0]*c-v[2]*n)/H,(v[0]*n+v[2]*c)/H])/* FAKE=1: 스무 명에 한 명은 다리를 얼려 재는 도구가 잡는지 봄 */,reuse=/ 옮\(/.test((LOG9.of.get(a)||[]).at(-1)||'')&&!fake,cur={x,z,gx:a.rx,gz:a.ry,loc,ra:a.ra,side:0,arm:0,slip:0,up:0};S.last.set(a.id,cur);now.add(a.id)
   const mark=(kind,extra)=>say(kind,a,`${a.role} ${a.state} 골반 ${hip.toFixed(2)} 머리 ${head.toFixed(2)} 발 ${ank.map(v=>(hypot(v[0],v[2])/H).toFixed(2))} 발높이 ${ank.map(v=>v[1].toFixed(2))} 까닭[${why(a)}] 자리 ${a.rx.toFixed(1)},${a.ry.toFixed(1)} ${extra||''}`)
   for(const q of a.carry6||[]){const h=q.how==='hand'&&!q.off&&globalThis.Audit38B?.handles?.get(q.id37);if(!h||h.t!==s.clock||a.sit4>.05||a.seat9||a.target||q.f8||a.pose===14||a.draw?.prop===1||a.play6||q.rest38)continue;const hung=a.lift48?.t===s.clock&&a.lift48.s.includes(q.side)/* 우산 든 팔의 봉투는 팔꿈치 안쪽에 걸림: 팔꿈치에서 잼 */;if(hung&&q.m?.two<.98)continue;const o=k+(q.side>0?14:11)*12-(hung?12:0),L=hypot(B[o+1],B[o+5],B[o+9])||1,g=hung?.35:.088*H/L,d=hypot(h.p[0]-B[o+3]-B[o+1]*g,h.p[1]-B[o+7]-B[o+5]*g,h.p[2]-B[o+11]-B[o+9]*g);S.bag++;if(d>.15){cur.bag=(p?.bag||0)+1;if(cur.bag===2)mark('짐이 손에서 떨어짐',d.toFixed(2)+` m ${q.kind} 쪽${q.side}${hung?' 팔꿈치':''} 두팔${(+q.m?.two||0).toFixed(2)} 비마당${a.lift48?(s.clock-a.lift48.t).toFixed(2)+'/'+a.lift48.s:'-'} 짐${h.p.map(v=>v.toFixed(2))} 손${[3,7,11].map(j=>B[o+j].toFixed(2))} 짐들 ${a.carry6.map(v=>v.how+v.side).join()}`);else S.bag1=(S.bag1||0)+1}}
   if(a.wheel36||a.bed36||a.stool||a.ride6||a.ride26)continue
   // 팔 들고 멈춤: 한 팔이라도 높이 들거나 멀리 뻗은 채 1.2초 넘게 그대로. 든 것·까닭이 있으면 이름만 적고, 없으면 셈(광수 12/27: 들 것이 그려질 때만 팔을 듦)
   {const seat=a.sit4>.5,D9=p?hypot(x-p.x,z-p.z):1,up=[11,14].map(j=>{const u=hypot(at(j,0)-x,at(j,2)-z)/H,y=(at(j,1)-base)/H-(seat?hip-.92:0);return y>1.28||u>.46&&y>1});cur.hand=[11,14].flatMap(j=>[(at(j,0)-x)*c-(at(j,2)-z)*n,at(j,1)-base,(at(j,0)-x)*n+(at(j,2)-z)*c]);const waved=p?.hand&&cur.hand.some((v,i)=>abs(v-p.hand[i])>.03)/* 흔드는 손은 멈춘 팔이 아님: 짝에게 손 흔들기(wave6)·장면 2 가 걸렸음(12/29 사진 확인) */;cur.up=(up[0]||up[1])&&D9<.06?waved?(p?.up||0):(p?.up||0)+1:0
    if(cur.up===4&&p.up===3){const m=live?.get(a),drawn=m&&(tool17(a,m)||m.follow&&/^(photo|wave)$/.test(m.c.style)/* 사진 찍히는 친구가 잡는 자세(1층 2번): 빈손이 맞음 */||m.c.prop&&!m.follow||(m.follow?m.c.stage?.other:m.c.stage)?.items?.length)||a.show17>=s.clock-.01/* 8~10층 장면은 물건을 제 부품이 그림: 이 장에 정말 그린 것만 */,w=(m&&!drawn?'물건 없는 장면 ':'')+why(a)+' '+a.state,q='팔 '+w;S.why[q]=(S.why[q]||0)+1;const near=topAt(a),rest=near&&[11,14].every(j=>(at(j,1)-base)<near+.24*H)/* 두 손이 앞에 있는 대·음식 위(식품관 계산 직원 등) */,held=rest||a.raise48===s.clock/* 비 오는 마당에서 우산·잔·도구를 든 팔(그려짐) */||a.wave7||a.hand9||a.v36?.grip&&a.reach6?.k>.3/* 매장에서 정한 물건·선반에 손을 대는 중 */||a.o35?.reaching||a.v36?.carry/* 매장 직원이 옷·상품을 들고 가 선반에 놓는 중(그려짐) */||a.tray||a.cart7||a.pram6||a.hands7||a.hand7||a.act7||a.play6||a.wc33||a.sale7||a.hand8||a.target||a.draw?.phone||(a.carry6||[]).some(v=>!v.off&&/cup|phone|umbrella|forearm|both/.test(v.how))||a.assets?.length||a.state==='eat';if(!drawn&&(m&&!m.bare||!held)/* 물건 없는 장면(m.bare)은 팔을 원래 자세에 두므로, 팔이 올라간 까닭은 든 것·먹는 중으로 가림 */)mark('팔 들고 멈춤',[11,14].map(j=>[hypot(at(j,0)-x,at(j,2)-z)/H,(at(j,1)-base)/H].map(v=>v.toFixed(2)).join('/'))+' '+Object.keys(a).filter(k=>a[k]&&typeof a[k]==='object'&&!/^(f|foot|four|actor4|motion4|draw|look|field|attention|record|goal|slot)$/.test(k)).join())}}
   if(a.sit4>.05||a.seat9){if(a.sit4>.97&&!(a.seat9&&a.goal)){seated.push([a,x,z,i]);const C=f.src.chairs[a.chair],hi=a.seatH>.58,rest=hi?(a.seatH-.45)*.35:0,foot=[5,8].map(j=>at(j,1)-base-rest),th=[[3,4],[6,7]].map(([p,q])=>{const d=[0,1,2].map(c=>at(q,c)-at(p,c));return Math.asin(max(-1,min(1,d[1]/(hypot(...d)||1))))*180/PI}),fw=atan2(B[k+2],B[k+10]);let turn=0,side=0,deep=0
     if(C&&a.chair>=0){const m=s.seats9?.chair?.(f,a.chair)||[0,0,0],cc=cos(C[2]),ss=sin(C[2]),X=C[0]+cc*m[0]+ss*m[1],Z=C[1]-ss*m[0]+cc*m[1],w=C[2]+(m[2]||0);turn=abs(atan2(sin(fw-w),cos(fw-w)))*180/PI;const u=x-X,v=z-Z;side=abs(cos(w)*u-sin(w)*v);deep=sin(w)*u+cos(w)*v}
     const info=`의자 ${a.chair} 높이 ${(a.seatH||0).toFixed(2)} 발 ${foot.map(v=>v.toFixed(2))} 허벅지 ${th.map(v=>v|0)}도 방향 ${turn|0}도 옆 ${side.toFixed(2)} 앞 ${deep.toFixed(2)}`
     S.feet??=[];if(S.feet.length<4e5)S.feet.push(min(...foot));S.lift??=0;if(max(...foot)>.05)mark('앉은 발이 뜸',info);if(max(...th)>18||min(...th)<-25&&!hi)mark('앉은 허벅지 기욺',info);if(turn>10)mark('의자와 몸 방향 다름',info);if(side>.12)mark('앉은판 가운데서 벗어남',info)}
    if(a.sit4>.9){S.sit++;const h=top(a);if(h){const y=[4,7,5,8].map(j=>at(j,1)-base);if(max(y[0],y[1])>h+.02||max(y[2],y[3])>h-.12)mark('무릎이 식탁 위','윗면 '+h+' 무릎 '+y.map(v=>v.toFixed(2)))}}continue}
   stand.push([a,x,z,at(1,0),at(1,2),at(2,0),at(2,2)]);{const j=k+12,tilt=Math.acos(max(-1,min(1,B[j+5]/(hypot(B[j+1],B[j+5],B[j+9])||1))))*180/PI;if(tilt>38){const w=w0(a);if(!w)mark('까닭 없이 숙임',(tilt|0)+'도');else{const q='숙임 '+w+' '+a.state;S.why[q]=(S.why[q]||0)+1}}}
   {const m=live?.get(a),hold=a.raise48===s.clock||a.show17>=s.clock-.01||a.v36?.carry||a.tray||a.tray6||a.cart7||a.pram6||a.hands7||a.hand7||a.bag7||a.hand8||a.crate||a.act7||a.reach6?.k>.05||a.target||a.play6||a.wc33||a.sale7||a.tap7||a.duty36||m&&(tool17(a,m)||m.c.prop||m.c.stage?.items?.length)
    const arm=[11,14].map(j=>[((at(j,0)-x)*n+(at(j,2)-z)*c)/H,(at(j,1)-base)/H]);cur.arm=!hold&&!a.assets?.length&&arm.every(v=>v[0]>.36&&v[1]>.8&&v[1]<1.45)&&!(topAt(a)&&arm.every(v=>v[1]*H<topAt(a)+.24*H))?(p?.arm||0)+1:0;if(cur.arm===3)mark('빈손으로 두 팔 뻗음',(desk(a)?'앞에 대 있음 ':'')+arm.map(v=>v.map(q=>q.toFixed(2)).join('/'))+' '+Object.keys(a).filter(k=>a[k]&&typeof a[k]==='object'&&!/^(f|foot|four|actor4|motion4|draw|look|field|attention|record|goal|slot)$/.test(k)).join())}
   {const u=p?a.rx-p.gx:0,v=p?a.ry-p.gz:0,q=hypot(u,v);cur.u=u;cur.v=v;if(p?.u!=null&&q>.07&&hypot(p.u,p.v)>.07&&!a.cart7){const k=atan2(p.u*v-p.v*u,p.u*u+p.v*v);cur.k=k;cur.alt=abs(k)>.9&&p.k*k<0&&abs(p.k)>.9?(p.alt||0)+1:0;if(cur.alt===2){S.shake=(S.shake||0)+1;(S.shook??=new Set()).add(a.id)}}}// 떨림: 걷는 쪽이 세 번 잇달아 좌우로 50도 넘게 번갈아 바뀜
   const D=p?hypot(x-p.x,z-p.z):0,move=D>.15&&D<2;if(move)S.walk++
   const w=why(a);if(hip<.76||head<.72){const go=p?hypot(a.rx-p.gx,a.ry-p.gz):0;if(move&&(go>.1||!(a.reach6?.drop>.03)))/* 아래 칸 물건을 집느라 숙이면 엉덩이만 뒤로 15 cm 옮겨 감: 몸 자리가 안 움직였으면 걷는 것이 아님 */mark('기어감',`한 장에 ${D.toFixed(2)} m`);else if(!w)mark('주저앉음');else S.why[w+' '+a.state]=(S.why[w+' '+a.state]||0)+1}
   const len=ank.map(v=>hypot(v[0],v[2])/H),mid=hypot(ank[0][0]+ank[1][0],ank[0][2]+ank[1][2])/2/H,wide=hypot(ank[0][0]-ank[1][0],ank[0][2]-ank[1][2])/H
   if(max(...len)>.68||mid>.36||wide>.88)mark('발 남음','두 발 사이 '+wide.toFixed(2))
   const low=min(ank[0][1],ank[1][1]);if(low>.24*H)mark('떠 있음');if(low<-.01)mark('바닥에 묻힘')
   if(move){const same=max(...[0,1].map(j=>hypot(loc[j][0]-p.loc[j][0],loc[j][1]-p.loc[j][1])));/* 멀리 있는 몸(화면에서 6칸 크기)은 게임이 한 장 걸러 지난 다리를 그대로 씀(옮). 그 장까지 세면 0.6초 뒤 걸음 박자가 우연히 맞을 때 미끄러짐으로 셌음: 가까운 몸으로 0.15초마다 재면 디딘 발은 안 밀림(tools/body_strip.py, 12/29) → 다리를 새로 푼 장끼리만 견줌 */cur.slip=reuse?(p.slip||0):same<.03&&D>.22&&!a.foot?.ride?(p.slip||0)+1:0;if(reuse)cur.loc=p.loc;if(cur.slip===1&&!reuse)S.slip1=(S.slip1||0)+1;if(cur.slip>=2&&!reuse)mark('미끄러짐',`한 장에 ${D.toFixed(2)} m, 다리 ${same.toFixed(3)} ${keys(a)}`)
    const gd=hypot(a.rx-p.gx,a.ry-p.gz),gw=atan2(a.rx-p.gx,a.ry-p.gz),off=side17(gw,p.ra,a.ra);cur.side=off>PI/3&&gd>.2?p.side+1:0 /* 몸이 간 자리로 잼: 엉덩이는 걸을 때 좌우로 흔들려 느린 걸음에서 30도쯤 틀리게 나왔음 */;if(cur.side>=2&&!a.cart7&&!a.pram6)mark('옆걸음',(off*180/PI|0)+'도 '+(v=>v?`몸돌림 뒤 자리 ${hypot(a.rx-v.x,a.ry-v.z).toFixed(2)} m·방향 ${((a.ra-v.r)*180/PI).toFixed(0)}도 바뀜, 그때 ${v.d?.toFixed(2)} m/${v.dt?.toFixed(2)}초 goal${a.goal?1:0} `:'')(globalThis.Audit39?.track?.(a))+keys(a))}
  }
  for(let i=0;i<seated.length;i++)for(let j=0;j<i;j++){const [p,x,z]=seated[i],[q,X,Z]=seated[j];if(hypot(x-X,z-Z)<.40)say('한 자리에 둘',p,`${p.state}·${q.state} 의자 ${p.chair}·${q.chair} 사이 ${hypot(x-X,z-Z).toFixed(2)} 상대 ${q.id} 까닭[${why(p)}] 자리 ${p.rx.toFixed(1)},${p.ry.toFixed(1)}`)}
  for(let i=0;i<stand.length;i++)for(let j=0;j<i;j++){const [p,x,z,cx,cz,hx,hz]=stand[i],[q,X,Z,CX,CZ,HX,HZ]=stand[j];if(abs(x-X)+abs(z-Z)>1.2||p.fam6||q.fam6||p.kid6||q.kid6)continue;const d=min(hypot(x-X,z-Z),hypot(hx-HX,hz-HZ));if(d<.27)say('서로 겹침',p,`${p.state}·${q.state} 사이 ${d.toFixed(2)} 상대 ${q.id} 까닭[${why(p)}] 상대 까닭[${why(q)}] 자리 ${p.rx.toFixed(1)},${p.ry.toFixed(1)}`)}
  // 앉은 사람의 무릎·발이 앞에 선(또는 앉은) 사람 몸에 닿음: 벤치 바로 앞에 서서 겹쳐 보이던 것(광수 12/27 5층)
  {const all=[...seated.map(v=>[v[0],v[1],v[2],1]),...stand.map(v=>[v[0],v[1],v[2],0])];for(const [p,,,i] of seated){const k=i*288,L=[4,7,5,8].map(j=>[B[k+j*12+3],B[k+j*12+11]]);for(const [q,X,Z] of all)if(q!==p&&!(p.fam6&&p.fam6===q.fam6)&&L.some(v=>hypot(v[0]-X,v[1]-Z)<.17)){say('앉은 다리에 몸이 닿음',p,`${p.state} 의자 ${p.chair} · 상대 ${q.id} ${q.state} 까닭[${why(p)}] 상대 까닭[${why(q)}] 자리 ${p.rx.toFixed(1)},${p.ry.toFixed(1)}`);break}}}
  for(const id of S.last.keys())if(!now.has(id))S.last.delete(id)
  if(shots.length){return {t,shots}}
 }
 return {t,shots}
 function say(kind,a,x){const m=S.bad[kind]||(S.bad[kind]={n:0,who:{}});m.n++;if(!(a.id in m.who)){m.who[a.id]=x;if(Object.keys(m.who).length<=cap)shots.push([kind,a.id,a.rx,a.ry,a.ra,x,LOG9.text(a)])}}
}'''
VIEW="q=>{finishInertia();armed=false;view=-2;setPose(q);dirty=true}"
tot=0;err=[]
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import same_page;same_page.check(port);VER=same_page.ver();print('판',VER,flush=True)
with sync_playwright() as w:
  for F in fl:
    T=time.time();b=w.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--disable-gpu-watchdog'])
    p=b.new_page(viewport={'width':360,'height':440},device_scale_factor=1);p.set_default_timeout(900000);er=[];p.on('pageerror',lambda e:er.append(str(e)[:300]))
    p.on('console',lambda m:print('     ',m.text,flush=True) if m.text.startswith('따라가기') else None);p.add_init_script('{const s=window.setTimeout;window.setTimeout=(f,ms,...a)=>s(f,ms>=8000?ms*12:ms,...a)}')
    for kv in filter(None,os.environ.get('SWAP','').split(',')):# 전·후 견주기: SWAP=home38.js=/경로/옛것.js
      n,f=kv.split('=');p.route(f'**/{n}*',(lambda f:lambda q:q.fulfill(path=f,content_type='text/javascript'))(f))
    p.goto(f'http://127.0.0.1:{port}/a26/index.html?people=1'+os.environ.get('Q','')+(f'&seed={SEED}' if SEED else ''),wait_until='domcontentloaded',timeout=300000);p.evaluate('async()=>!!(await window.ready)');p.add_style_tag(content='.ui,.fv,output,nav{display:none!important}')
    p.evaluate('async k=>{for(let i=0;i<8;i++)try{await enterFloor(k);return}catch(e){if(i>6)throw e;await new Promise(r=>setTimeout(r,2500))}}',F);p.evaluate('async()=>{for(let i=0;i<1800&&window.People6?.live&&!People6.live.on;i++)await new Promise(r=>setTimeout(r,100))}');p.wait_for_timeout(2500)
    if os.environ.get('BACK'): # 층을 보다가 다른 층에 다녀온 뒤에 셈(사람 이어지기): BACK=<다녀올 층>:<초> · Q='&life27=1'
      bk,bs=(os.environ['BACK']+':30').split(':')[:2]
      for k,s9 in ((bk,20),(F,float(bs))):p.evaluate('async s=>{for(let i=0;i<s*20;i++){Day33.advance(.05);Life20.advance(.05);if(i%60===59)await new Promise(r=>setTimeout(r,0))}}',s9);p.evaluate('async k=>{await enterFloor(k);for(let i=0;i<1800&&!(People6.live?.on&&People6.live.key===k);i++)await new Promise(r=>setTimeout(r,100))}',k);p.wait_for_timeout(2000)
      print('  다녀옴',bk,p.evaluate('()=>JSON.stringify(window.Life27?.stats.last)')[:300],flush=True)
    p.evaluate(SET,dt+[FAST,os.environ.get('TRACE','')]);y=p.evaluate('()=>readPose()[1]');far=[300,y,-14,.4,.95,130];p.evaluate(VIEW,far);p.wait_for_timeout(600);p.evaluate('async()=>{for(let i=0;i<12;i++)S9.go();await S9.paint(true);S9.last.clear()}');p.screenshot(path=f'{out}/{F}_전체.jpg',type='jpeg',quality=70);t=0
    while t<sec:
      r=p.evaluate(RUN,[sec-t,3]);t+=r['t']
      for kind,i,x,z,a,s,g in r['shots']:
        print('  ',F,kind,i,s,flush=True);print('      속값:',g,flush=True);p.evaluate(VIEW,[x,y+.7,z,a+.9,.95,4.2]);p.wait_for_timeout(500);p.evaluate('()=>S9.paint(true)');p.screenshot(path=f'{out}/{kind}_{F}_{i}.jpg'.replace(' ','_'),type='jpeg',quality=88)
      if r['shots']:p.evaluate(VIEW,far);p.evaluate('()=>S9.paint(true)')
    q=p.evaluate('()=>({n:S9.n,walk:S9.walk,sit:S9.sit,bag:S9.bag,slip1:S9.slip1||0,bag1:S9.bag1||0,shake:[S9.shake||0,S9.shook?.size||0],late:[LOG9.moved||0,LOG9.twice||0,Object.values(LOG9.late).length,Math.max(0,...Object.values(LOG9.late))],frames:S9.frames,miss:S9.miss,why:S9.why,bad:Object.fromEntries(Object.entries(S9.bad).map(([k,v])=>[k,[v.n,Object.keys(v.who).length]])),on:CAP9.n,foot:(S9.feet||[]).sort((a,b)=>a-b)[(S9.feet||[]).length>>1]})');k=sum(v[1] for v in q['bad'].values());tot+=k;err+=er
    print(f"[{F}] 한 장 {'~'.join(map(str,dt)) if dt[0]!=dt[1] else dt[0]}초 {q['frames']}장 · 한 번에 {q['on']}명 · 잰 수 {q['n']}(걷는 중 {q['walk']}, 앉음 {q['sit']}, 손 짐 {q['bag']}, 앉은 발목 가운데 {q.get('foot') or 0:.3f} m) · "+(' · '.join(f'{a} {v[0]}번({v[1]}명)' for a,v in q['bad'].items())+' → 불합격' if k else '모두 0 → 합격')+f' · {time.time()-T:.0f}초',flush=True)
    if q['miss']:tot+=1;print(f"    못 그린 장 {q['miss']}장(45초 기다려도 화면이 안 바뀜) → 불합격",flush=True)
    if q['slip1'] or q['bag1']:print(f"    한 장만 그런 것(세지 않음): 다리 모양이 우연히 같음 {q['slip1']}번 · 짐 0.15 m 넘음 {q['bag1']}번",flush=True)
    print('    지난 관절을 옮겨 쓴 것(세지 않음): %d번 · 두 장 이어 옮겨 씀 %d번 · 앉음값이 0.05 넘게 달라졌는데 옮겨 쓴 사람 %d명(가장 크게 %.2f)'%tuple(q['late']),flush=True)
    print('    걷는 쪽이 네 장 잇달아 좌우로 번갈아 튐(떨림, 세지 않음): %d번 %d명'%tuple(q['shake']),flush=True)
    if q['why']:print('    정한 동작으로 낮춘 것(세지 않음)',json.dumps(q['why'],ensure_ascii=False)[:1500],flush=True)
    g=p.evaluate('()=>[window.Big6?.n||0,(window.Big6?.list||[]).slice(0,8)]')
    if g[0]:print('    큰 물건 막음(늘어난 소품을 안 그린 횟수) %d번'%g[0],json.dumps(g[1],ensure_ascii=False)[:900],flush=True)
    if er:print('    화면 오류',er[:3],flush=True)
    if os.environ.get('EVAL'):print('    덧셈',json.dumps(p.evaluate(os.environ['EVAL']),ensure_ascii=False)[:4000],flush=True)
    b.close()
print('전체',len(fl),'층 걸린 사람',tot,'화면 오류',len(err));sys.exit(1 if err or tot else 0)
