/* B2 · 지하 전용 Day33. 사람은 DAY 묶음, 소품은 최종 손 뼈에 붙인다.
   x,z는 parking.js 도면, y는 바닥 기준 m. 진행은 기존 영업 시계만 따른다. */
;(function(G){
'use strict'
const {PI,sin,cos,hypot,abs,min,max,floor}=Math, E=PI/2,W=-E,N=PI
const mix=(a,b,k)=>a+(b-a)*k, ramp=(u,a,b)=>{let v=min(1,max(0,(u-a)/(b-a)));return v*v*(3-2*v)}
const pulse=(u,a,b,c,d)=>ramp(u,a,b)*(1-ramp(u,c,d)), lerp=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k))
const off=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z],mid=(p,q)=>lerp(p,q,.5)
const at=(q,x,y,z)=>[q.x+cos(q.yaw)*x+sin(q.yaw)*z,(q.lift||0)+y,q.z+cos(q.yaw)*z-sin(q.yaw)*x]
const ink=0x253442,milk=0xf4efe3,brass=0xc89751,metal=0x9daeb6,red=0xbd4733,mint=0x4a9589,ice=0x91d3df,wood=0x996343
let rig
function release(){
 paint.clear();callTime=Infinity;lastSignal=lastReverse=-Infinity
 if(!rig)return
 for(const p of rig.parts){p.removeFromParent();p.geometry.dispose();p.dispose()}
 rig.mat.dispose();rig=null
}
function pool(T,root){
 const mat=new T.MeshStandardMaterial({roughness:.71})
 const parts=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,12),new T.SphereGeometry(.5,10,7),new T.CylinderGeometry(.06,.5,1,12)].map((g,i)=>{
  const p=new T.InstancedMesh(g,mat,[256,192,112,16][i]);p.frustumCulled=false
  p.name='B2 · 상호작용';p.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(p);return p
 })
 return {parts,mat,o:new T.Object3D(),color:new T.Color(),v:new T.Vector3(),up:new T.Vector3(0,1,0)}
}
function part(i,p,w,y,d,color,az=0,ax=0,roll=0,to=null){
 const {parts,o,v,up}=rig,b=parts[i]
 if(b.count>=b.instanceMatrix.count||min(w,y,d)<.00001)return
 o.position.set(...p);o.scale.set(w,y,d)
 if(to)o.quaternion.setFromUnitVectors(up,v.set(to[0]-p[0],to[1]-p[1],to[2]-p[2]).normalize())
 else o.rotation.set(ax,az,roll,'YXZ')
 o.updateMatrix();b.setMatrixAt(b.count,o.matrix);b.setColorAt(b.count++,rig.color.setHex(color))
}
const box=(...a)=>part(0,...a),cyl=(p,w,h,c,az,ax,roll)=>part(1,p,w,h,w,c,az,ax,roll),ball=(...a)=>part(2,...a)
const rod=(a,b,d,c)=>part(1,mid(a,b),d,hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),d,c,0,0,0,b)

function phone(p,az=0,tilt=0,c=ice){
 box(p,.081,.154,.015,ink,az,tilt)
 box(off(p,-.009*sin(az)*cos(tilt),.009*sin(tilt),-.009*cos(az)*cos(tilt)),.072,.135,.003,c,az,tilt)
}
function cup(p,c=milk){
 cyl(p,.081,.108,c);cyl(p,.084,.027,wood);cyl(off(p,0,.055,0),.088,.007,milk);cyl(off(p,0,.059,0),.074,.002,0x563d30)
}
function radio(p){
 box(p,.068,.147,.049,ink);rod(off(p,.023,.056,0),off(p,.023,.173,0),.011,ink)
 box(off(p,0,.034,0),.046,.021,.051,mint);box(off(p,0,-.023,0),.043,.033,.051,0x14222f)
}
function bag(p,a,c=brass){
 const pt=(x,y,z)=>[p[0]+x*cos(a)+z*sin(a),p[1]+y,p[2]+z*cos(a)-x*sin(a)]
 box(pt(0,-.177,0),.208,.225,.119,c,a);box(pt(0,-.173,0),.072,.054,.121,milk,a)
 for(const s of [-1,1])rod(pt(0,0,0),pt(s*.057,-.076,0),.009,wood)
}
const paint=new Map()
function draw(T,root,batch,list,h){
 if(!rig&&paint.size)rig=pool(T,root)
 if(!rig)return
 for(const p of rig.parts){p.count=0;p.position.y=h}
 paint.get(0)?.()
 for(let j=0;j<list.length;j++){
  const a=list[j],f=paint.get(a.id)
  if(f)f(grip(batch,j,-1,h),grip(batch,j,1,h),a.trip33)
 }
 for(const p of rig.parts){
  p.visible=!!p.count
  if(p.visible){p.instanceMatrix.needsUpdate=true;p.instanceColor.needsUpdate=true}
 }
}
function collect(A,m,out,visible){
 paint.clear()
 const t=m/2.4,open=A.state(m).valet,weather=G.Weather35?.now?.(),live=G.Cars26?.momB2
 const cycle=(id,len)=>(t/len+id*.381966)%1
 // 고정 역할 ID. 교대 직원과 실차 손님은 기존 경로 우선.
 function V(n,x,z,yaw,body,mom,f,seat=0,lift=0,walk=false){
  if(!visible(x,z))return
  for(const q of out)if(hypot(q.x-x,q.z-z)<.62)return
  if(live?.people)for(const b of live.people.values())if(abs(b.rx-x)<.77&&hypot(b.rx-x,b.ry-z)<.77)return
  if(live&&(n===13||n===52||n===53||n===153||n===54))for(const c of live.cars.values()){
   const dx=x-c.x,dz=z-c.z
   if(abs(dx)>5||abs(dz)>5)continue
   const size=G.Cars26.head?.cars?.[c.type]?.size||[2.25,2,5.5],sn=sin(c.yaw),cs=cos(c.yaw)
   if(abs(cs*dx-sn*dz)<size[0]*.5+.47&&abs(sn*dx+cs*dz)<size[2]*.5+.47)return
  }
  const id=7410000+n,staff=!body.startsWith('guest')
  const q={id,x,z,yaw,body,staff,mom,act:seat?'sit':'work',lift,seat35:seat,walk}
  out.push(q)
  if(f)paint.set(id,f)
  return q
 }
 if(open){
  // V15 · 왼손 단말기와 열쇠함 5단 손잡이
  {
   const u=cycle(15,13),a=pulse(u,.12,.27,.36,.47)+pulse(u,.83,.91,.93,1),b=pulse(u,.48,.57,.69,.79)
   V(15,323.86,-35.71,0,'valet',{r:lerp(lerp([-.18,1,.24],[-.158,1.161,.377],a),[.035,1.113+.014*sin(t*12),.32],b),l:[.123,1.11,.31],nod:.25*(1-a),grip:1-a*.68},(r,l)=>{
    const p=u>.31&&u<.92?[323.702,1.161,-35.333]:r
    rod([323.702,1.161,-35.26],[323.702,1.161,-35.343],.013,brass)
    cyl(p,.044,.011,brass,0,E);box(off(p,0,-.051,0),.031,.07,.016,ink)
    box(l,.156,.016,.203,ink,0,-.37);box(off(l,0,.009,-.003),.141,.004,.186,ice,0,-.37)
   })
  }
  // V16 · 2번 창구 안 두 손이 만나고 다음 인수 방향으로 갈린다.
  {
   const u=cycle(16,16),k=pulse(u,.24,.35,.38,.5),d=.47+.52*(1-pulse(u,.015,.138,.595,.74))
   for(const s of [-1,1]){
    const turn=-s*PI*pulse(u,.518,.591,.746,.85)
    V(s<0?16:116,329.6+s*d,-36.07,-s*E+turn,'valet',{[s<0?'r':'l']:lerp([s*.23,.9,.11],[s*.15,1.555,.419],k),grip:.03,nod:.18*pulse(u,.44,.48,.51,.57)},null,0,0,d>.47&&d<.99)
   }
  }
  // V20·25 · 2.30 m 3인 소파 중앙. 팔걸이에 접은 겉옷과 화면을 올려다보는 손님
  {
   const u=cycle(20,139),look=pulse(u,.13,.16,.22,.25)+pulse(u,.69,.72,.75,.78)
   V(20,306.5,-28.61,N,'guest_04',{yaw:.4*look,nod:.15-.35*look,l:[.145,.657,.29],r:[-.11,.682,.32]},()=>{
    box([305.447,.644,-28.46],.195,.062,.44,0x46586c);box([305.343,.52,-28.46],.048,.285,.417,0x38485e)
    box([305.463,.68,-28.43],.123,.029,.315,0x54657c,.07)
   },.43,.011)
   const v=cycle(25,68),sleep=pulse(v,.025,.46,.6,.635)+pulse(v,.81,.93,.97,1)
   V(25,310.9,-24.115,N,'guest_07',{pitch:.23*sleep,nod:.58*sleep-.2*pulse(v,.62,.64,.655,.68),yaw:.36*sin(38*v)*pulse(v,.63,.7,.77,.82),r:[-.135,.686,.306],l:[.135,.68,.313]},()=>bag([311.243,.301,-24.552],N,wood),.43,.011)
  }
  // V21 · 에스프레소 버튼→컵 받침→김이 오르는 잔→한 모금
  {
   const u=cycle(21,42),push=pulse(u,.02,.08,.11,.16),take=pulse(u,.23,.32,.84,.94),sip=pulse(u,.44,.49,.54,.59)+pulse(u,.65,.7,.74,.79)
   const p=[320.351,1.025,-26.8]
   V(21,319.914,-26.96,E,'guest_01',{pitch:.16*(1-take),r:lerp([-.16,1.014,.437],lerp([-.15,1.233,.305],[-.043,1.469,.177],sip),take),l:lerp([.16,.94,.196],[-.126,1.354,.505],push),nod:.17-.22*sip},r=>{
    const c=u<.23||u>.94?p:r
    cup(c);if(u>.18&&u<.66)for(let j=0;j<3;j++){
     const k=(t*.66+j/3)%1
     ball(off(c,.012*sin(j+t*2),.09+.096*k,0),.018*(1-k),.037,.018*(1-k),0xe3dbcf)
    }
   },0,.011)
  }
  // V22 · 기존 병 냉장고 앞의 미닫이 손잡이와 꺼낸 병
  {
   const u=cycle(22,17),down=pulse(u,.02,.17,.4,.52)+pulse(u,.68,.79,.86,.98),slide=pulse(u,.15,.27,.82,.93),hold=pulse(u,.38,.49,.69,.81)
   V(22,319.91,-23.73,E,'guest_09',{pitch:.72*down,nod:.11,r:lerp([-.13,.674,.357],[-.16,1.155,.322],max(hold,1-down)),l:lerp([.183,1,.15],[.04+.34*slide,.745,.349],down),grip:.8},r=>{
    const p=u<.38||u>.81?[320.267,.685,-23.6]:r
    box([320.277,.589,-23.6],.126,.022,.145,metal)
    box([320.312,.512,-23.52-.34*slide],.015,.61,.021,metal)
    box([320.265,.736,-23.77-.34*slide],.067,.137,.025,ink)
    cyl(p,.065,.17,0x648b77);cyl(p,.068,.069,milk);cyl(off(p,0,.095,0),.04,.044,brass)
   },0,.011)
  }
  // V23 · 충전 테이블 첫 패드에 전화와 선을 놓고, 알림이 오면 분리한다.
  {
   const u=cycle(23,62),k=pulse(u,.06,.14,.74,.83),deep=pulse(u,.01,.14,.18,.27)+pulse(u,.65,.74,.78,.86)
   const p=[317.742,.765,-16]
   V(23,317.201,-16.167,E,'guest_05',{pitch:.66*deep,nod:.18*(1-deep),r:lerp([-.167,1.184,.32],[-.167,.754,.541],deep),l:lerp([.16,1,.19],[.003,.811,.448],deep)},r=>{
    const c=u>=.14&&u<=.74?p:r
    phone(c,E,u>.14&&u<.74?E:.37+1.201*deep,k>.9?mint:ice)
    const pin=lerp([317.78,.759,-16.256],[317.744,.764,-16.08],k)
    rod([317.87,.759,-16.236],pin,.007,milk);box(pin,.022,.012,.018,milk)
   },0,.011)
  }
  // V24 · 꽂이 위쪽의 잡지. 가운데 등에서 한 장씩 세 번 넘긴다.
  {
   const u=cycle(24,38),k=pulse(u,.03,.17,.81,.96),page=(max(0,min(3,(u-.2)*5))%1)*PI
   V(24,320.112,-17.6,E,'guest_02',{nod:.24*k,pitch:.17*(1-k),r:[-.103,1.224,.416-.092*k],l:[.103-.16*sin(page),1.224+.084*sin(page),.416-.092*k]},(r,l,q)=>{
    const p=at(q,0,1.216,.421-.089*k)
    box(p,.274,.017,.187,wood,E,.27);box(off(p,0,.013,0),.26,.016,.173,milk,E,.27)
    box(off(p,0,.024,.072),.128,.003,.14,0xc7b49a,E,.27)
    box(off(p,0,.024+.064*sin(page),-.064*cos(page)),.128,.003,.168,0xe5dbbe,E,.25,page)
   })
  }
  // V26 · 보관 칸 k=2,j=0은 원래 비어 있다. 선반 높이 1.30 m
  {
   const u=cycle(26,29),k=pulse(u,.18,.32,.73,.88),raise=pulse(u,.15,.244,.45,.525)+pulse(u,.569,.65,.84,.924)
   const extend=pulse(u,.25,.305,.392,.441)+pulse(u,.664,.72,.783,.831)
   V(26,304.466,-10.51,W,'valet',{r:[-.16,1.08+.54*raise-.029*extend,.177+.279*extend],l:lerp([.17,1.12,.28],[-.04,1.024,.223],pulse(u,.03,.1,.13,.18)),nod:.23-.36*k},(r,l)=>{
    const p=u>=.32&&u<=.73?[304.01,1.591,-10.67]:r
    bag(p,W,0x8c643c);box(off(p,.064,-.127,.052),.007,.063,.044,milk)
   })
  }
  // V28 · 출차 호출 신호와 네 번째 화면 밑의 녹색 확인등. 앞줄 오른쪽 끝에서 일어선다.
  {
   let called=false
   if(live)for(const c of live.cars.values())if(c.calledB2&&c.stateB2==='ready'){called=true;break}
   if(!called)callTime=Infinity
   else if(!Number.isFinite(callTime)||t<callTime)callTime=t
   const dt=called?t-callTime:0,k=pulse(dt,.4,1.7,7.8,9.3)
   const q=V(28,311.526,-28.603-.452*k,N,'guest_10',{pitch:.4*sin(k*PI),nod:-.17*(1-k),yaw:-.32*k,r:[-.14,.68+.51*k,.26],l:[.164,.69+.4*k,.3]},()=>{
    box([318.5,2.573,-33.414],1.76,.074,.017,called?0x39e490:0x55756b)
    if(called){box([318.395,2.775,-33.4],.164,.047,.03,0x69f0af,0,0,-.7);box([318.55,2.81,-33.4],.283,.047,.03,0x69f0af,0,0,.66)}
   },.43,.011)
   if(q&&k){q.act='rise';q.sitting=1-k}
  }
  // V29 · 원탁의 컵을 걷고 닦은 뒤 같은 옆자리의 등받이를 두드린다.
  {
   const u=cycle(29,34),move=pulse(u,.42,.51,.73,.83),wipe=pulse(u,.16,.2,.37,.42)
   const lift=pulse(u,.09,.17,.86,.94),tap=pulse(u,.5,.56,.71,.75)
   const w=.109*sin(PI*28*u)*wipe
   V(29,304.97+.61*move,-23.381+.294*move+.78*move*(1-move),N,'clean',{pitch:.79-.36*lift+.38*wipe+.21*tap,
    r:lerp(lerp([-.26,.904,.27],[-.08+w,.574,.429+.041*sin(u*PI*14)],wipe),[-.131,.901+.033*sin(t*5),.414],tap),
    l:lerp([.17,1.044,.285],[-.08,.597,.42],1-lift),nod:.1},(r,l,q)=>{
    const c=u>.09&&u<.94?l:[305.05,.595,-23.801]
    cup(c);box(off(r,0,-.024,0),.123,.021,.115,mint)
    box([305.716,.859-.007*tap,.004*sin(t*5)*tap-23.552],.211,.062,.115,0xc59269)
   },0,.011,move>0&&move<1)
  }
  // V37 · 휴게실 교대. 주고받는 무전기는 한 개만 그린다.
  {
   const u=cycle(37,22),k=pulse(u,.1,.25,.36,.47)+pulse(u,.73,.83,.89,.97)
   const got=u>.31&&u<.86
   for(const s of [-1,1]){
    const hand=got===(s>0),reply=pulse(u,.47,.54,.63,.69)
    V(s<0?37:137,323.43+s*.47,-33.654,-s*E,'valet',{[s<0?'r':'l']:lerp([s*.18,hand?1.15:.93,.232],[s*.112,1.15,.434],k),[s<0?'l':'r']:[-s*.226,1+reply*.44,.26],nod:.21*reply,grip:.83},hand?(r,l)=>radio(s<0?r:l):null)
   }
  }
  // V38 · 벤치 옆에 놓는 컵라면. 휴대폰으로 뚜껑을 누르고 호출에 귀를 기울인다.
  {
   const u=cycle(38,134),ring=pulse(u,.25,.28,.63,.69),eat=pulse(u,.78,.88,.9,.98)
   const lid=pulse(u,.045,.09,.697,.73),lift=pulse(u,.78,.84,.922,.96)
   const cover=pulse(u,.095,.14,.195,.228),hold=pulse(u,.728,.77,.967,.996)
   const call=lerp(lerp([.218,.803,.245],[.355,.627,.071],cover),[.182,1.1,.216],ring)
   const bowl=lerp([.355,.524,.065],[.058,.824,.352],lift)
   V(38,329.56,-33.017,N,'valet',{nod:.28*(1-ring),pitch:.213+.043*eat,yaw:.107*(hold+cover),
    r:lerp([-.187,.727,.249],[-.066,.988,.285],eat),l:lerp(call,bowl,hold)},(r,l)=>{
    const p=lift?off(l,0,0,.112*(1-lift)):[329.205,.524,-32.97],y=off(p,0,.083,0)
    cyl(p,.145,.16,red);cyl(p,.149,.055,milk);cyl(y,.14,.009,0xcba348)
    cyl(off(y,0,.064*(1-lid)+.008,.069*(1-lid)),.152,.009,milk,0,1.31*(1-lid))
    if(!hold)phone(off(l,0,0,.075*cover),N,E*cover)
    if(lid<.9)for(let j=0;j<3;j++){
     const k=(t*.84+j/3)%1,d=.021*(1-k)*(1-lid)
     ball(off(y,.022*sin(t*2+j),.025+.14*k,.02*j-.02),d,d*1.67,d,milk)
    }
    for(const s of [-1,1]){
     const v=off(p,s*.012,.062+.085*eat,0)
     rod(v,lerp(off(v,.14,.123,.02),off(r,s*.009,0,0),eat),.007,brass)
     if(eat)rod(off(p,s*.012,.085,0),v,.009,milk)
    }
   },.444)
  }
  // V39 · 방재 수신반 앞의 회전의자. 두 화면을 따라가다가 한 화면을 지목하고 무전한다.
  {
   const u=cycle(39,22),k=pulse(u,.22,.33,.42,.53),talk=pulse(u,.51,.56,.79,.88)
   V(39,268.232,24.15,W,'security',{r:lerp([-.2,.859,.275],[-.155,1.126,.211],talk),l:lerp([.193,.844,.236],[.244,1.002,.539],k),yaw:.29*sin(u*PI*4),nod:.07*sin(t*5)*talk,grip:.24},r=>{
    radio(r)
    // 창 쪽 화면의 네 칸 중 왼쪽 아래 한 칸
    if(u>.15&&u<.85)box([267.064,1.004,24.35],.005,.114,.219,red)
   },.52)
  }
  // V40·41 · 실외 날씨와 연결. 문 중앙 및 정산 동선 밖
  if(weather?.wet||G.ANS_WEATHER==='눈'||G.ANS_WEATHER==='비'){
   const u=cycle(40,41),k=pulse(u,.14,.21,.69,.78),v=max(0,min(1,(u-.18)/.53))
   const sweep=k*.242*sin(6*PI*v),put=pulse(u,.012,.13,.8,.93)
   V(40,302.708,-14.381,E,'clean',{r:[-.191+sweep*.4,.916,.36],l:[.119+sweep*.4,1.241,.29],pitch:.22,grip:1},(r,l)=>{
    const patch=[303.25,.008,-14.29],p=[303.237,.044,-14.29-sweep]
    ball(patch,.46*(1-v),.009,.76*(1-v),0x79959e)
    box(p,.152,.064,.318,metal);box(off(p,0,-.027,0),.181,.028,.35,mint)
    rod(p,r,.026,metal);rod(r,l,.029,mint)
    const x=302.75,z=-13.74+.66*put
    for(const s of [-1,1])box([x+s*.073,.288,z],.024,.586,.32,0xf3bd36,0,0,s*.255)
    box([x,.572,z],.069,.049,.32,ink)
   })
   const w=cycle(41,18),give=pulse(w,.13,.3,.7,.87),spread=pulse(w,.29,.44,.66,.79)
   for(const s of [-1,1]){
    const k=s<0?give:pulse(w,.17,.32,.7,.87)
    V(s<0?41:141,333.35+s*.499,-22.335,-s*E,s<0?'valet':'guest_03',
     {[s<0?'l':'r']:lerp([-s*.18,.972,.197],[-s*.124,1.203+.096*s,.486],k),nod:.16*(1-k),yaw:s>0?0:-.45*(1-give)},
     s<0?(r,l)=>{
      const p=l,b=off(p,0,.837,0),d=.094+1.112*spread
      rod(off(p,0,-.115,0),b,.018,metal)
      part(3,off(b,0,-.27+.186*spread,0),d,.54-.372*spread,d,0x406584)
      ball(b,.038,.066,.038,ink)
     }:null)
   }
  }
  // V42 · 서쪽 벽의 실제 소화전함. 압력계와 종이의 확인 도장
  {
   const u=cycle(42,33),check=pulse(u,.04,.19,.32,.45),stamp=pulse(u,.51,.58,.62,.68)
   V(42,303.062,-20.815,E,'tech',{r:lerp(lerp([-.205,.939,.194],[-.092,1.172,.404],check),[.035,1.093,.337],stamp),l:[.115,1.019,.341],nod:.29-.22*check,pitch:.14},(r,l)=>{
    box(l,.224,.018,.294,milk,E);cyl(off(r,0,-.035,0),.038,.069,red)
    if(u>.58)for(let j=0;j<3;j++)box(off(l,j*.04,.012,.08),.025,.003,.025,red)
    const p=[303.493,1.175,-20.728]
    cyl(p,.096,.026,ink,0,0,E);cyl(off(p,-.015,0,0),.081,.006,milk,0,0,E)
    rod(off(p,-.02,0,0),off(p,-.02,.022,.014-.009*check),.006,red)
   })
  }
  // V46 · CRUMVEL. 앞 유리 밖을 따라 진열대로, 직원은 안쪽 열린 쟁반에서 집는다.
  {
   const u=cycle(46,49),walk=pulse(u,.13,.24,.8,.91),point=pulse(u,.27,.35,.42,.48)
   const pick=pulse(u,.38,.46,.49,.6),pack=pulse(u,.57,.66,.72,.78)
   V(46,291.92-2*walk,-17.933,0,'guest_09',{pitch:.243*(1-walk),r:lerp([-.19,.865,.13],[-.07,1.1,.47],point),grip:.05,nod:.28*walk},null,0,.06,walk>0&&walk<1)
   V(146,289.8,-16.046,N,'brand',{pitch:.13+.25*pick,r:lerp(lerp([-.114,1.204,.304],[-.12,.981,.492],pick),[.131,1.302,.32],pack),l:[.2,1,.287]},(r,l)=>{
    const tip=off(r,0,-.14,-.113+.104*pack)
    for(const s of [-1,1])rod(off(r,s*.012,0,0),off(tip,s*(u<.46?.054:.038),0,0),.013,metal)
    if(u<.666){
     const p=u<.46?[289.92,.9,-16.651]:tip
     ball(p,.08,.07,.07,0xd09b5e);box(off(p,0,.032,0),.055,.013,.024,0xf3c37b,.4)
    }
    box(l,.206,.29,.139,0xceaf80);box(off(l,0,.008,-.073),.081,.06,.01,wood)
    if(u>.66)box(off(l,0,.145,0),.217,.028,.14,milk)
   },0,.06)
  }
  // V47 · ESKAVÉ. 손목에 뿌린 뒤 옆 사람에게 시향을 권한다.
  {
   const u=cycle(47,32),get=pulse(u,.05,.16,.2,.29)+pulse(u,.78,.84,.89,.97)
   const spray=pulse(u,.31,.39,.44,.52),show=pulse(u,.51,.59,.69,.77)
   V(47,290.906,-35.691,N,'guest_03',{pitch:.48*get,yaw:.49*show,nod:.25*spray-.12*(1-get),r:lerp(lerp([-.16,1.21,.227],[.013,1.306,.32],spray),[-.099,.977,.461],get),l:lerp([.165,1.102,.32],[.554,1.172,.284],show)},(r,l)=>{
    const p=u<.16||u>.89?[291.005,1.041,-36.151]:r
    cyl(p,.049,.113,0xc68668);cyl(off(p,0,.067,0),.029,.024,brass)
    if(spray>.85)for(let j=0;j<4;j++)ball(lerp(p,l,((3*t+j*.25)%1)),.013,.013,.013,ice)
   },0,.06)
   V(147,290.046,-35.712,E,'guest_05',{pitch:.254*show,nod:.24*show,yaw:.3},null,0,.06)
  }
  // V48 · 대형 병 줄 맨 끝과 같은 바닥. 보호자 휴대폰의 셔터와 까치발을 동기화
  {
   const u=cycle(48,19),up=pulse(u,.16,.27,.52,.59),snap=pulse(u,.11,.24,.63,.74)
   V(48,293.169,-34.747,0,'guest_01',{H:.653,build:.817,toe:.34*up,yaw:-.46*(1-up),nod:-.24,r:[-.157,.79+.202*up,.141],l:[.179,.724,.141]},null,0,.06)
   V(148,292.91,-32.392,N-.109,'guest_07',{r:[-.055,1.024+.37*snap,.35],l:[.055,1.024+.37*snap,.35],nod:.15*(1-snap)},(r,l,q)=>{
    phone(mid(r,l),q.yaw,.185,u>.38&&u<.39?milk:mint)
   })
  }
  // V49 · 카드 슬롯(1.16)과 지폐 출구(.86)는 높이가 다르다. 선반을 벗어난 다음 들어 올린다.
  {
   const u=cycle(49,53),card=pulse(u,.04,.11,.15,.23),check=pulse(u,.22,.26,.29,.36)
   const get=pulse(u,.36,.425,.565,.62),extend=pulse(u,.43,.48,.51,.56),count=pulse(u,.615,.64,.76,.82),pack=pulse(u,.78,.85,.9,.96)
   const r=lerp(lerp(lerp([-.159,1.091,.282],[-.14,1.164,.459],card),[-.14,.835,.184+.263*extend],get),[.054,1.087,.29],pack)
   V(49,293.258,-33.74,E,'guest_04',{pitch:.5*get,nod:.18*count,yaw:.6*check,r,l:[.123,1.093,.322]},(a,l)=>{
    box(l,.019,.12,.195,0xc29a68)
    if(u<.35||u>.95)box(off(a,.033,0,0),.087,.006,.054,0x467b89)
    if(u>=.385&&u<.906){
     const p=u<.48?[293.705,.835,-33.6]:a
     for(let j=0;j<4;j++)box(off(p,0,.008*j,.013*j*count),.145,.003,.066,j%2?0x86ab9e:0xb5be88,j*.113*count+.087*sin(t*7)*count)
    }
   })
  }
  // V51 · 안내 섬 안쪽 모니터 두 대 사이에서 서쪽 에스컬레이터(277,-20.5) 쪽으로
  {
   const u=cycle(51,17),point=pulse(u,.24,.35,.63,.71),turn=pulse(u,.29,.43,.68,.81)
   V(51,286.162,-26.6,E-1.92*point,'office',{r:lerp([-.139,1.092,.33],[-.232,1.448,.535],point),nod:.18*pulse(u,.13,.17,.19,.24),grip:.04})
   V(151,287.444,-26.6,W+.51*turn,'guest_10',{r:[-.201,1.04,.323],nod:.18*pulse(u,.68,.73,.76,.8),yaw:.26*turn},r=>phone(r,W,.7))
   V(251,287.737,-25.743,W+.47*turn,'guest_09',{yaw:-.49+.59*turn,nod:.092*turn})
  }
  // V55 · 서쪽 로비. 반려견과 꼬리는 유모차 기준, 손등은 코 바로 앞에서 멈춤
  {
   const u=cycle(55,23),up=pulse(u,.08,.22,.78,.9),pet=pulse(u,.25,.37,.69,.8),wave=sin(t*11)*up
   const x=291.539,z=-30.534
   V(55,x,z+.882,N,'guest_02',{r:[-.174,1.035,.431],l:[.174,1.035,.431],nod:.15},(r,l)=>{
    buggy(x,z,0x7a6459,mid(r,l),true)
    const dog=[x,.675,z],face=[x,.801+.142*up+.009*wave,z-.251]
    ball(dog,.266,.259,.417,0xbf8654)
    ball(face,.229,.216,.219,0xe7bd8d);ball(off(face,0,-.023,-.092),.125,.104,.116,milk)
    ball(off(face,0,-.014,-.148),.044,.034,.036,ink)
    for(const s of [-1,1]){
     ball(off(face,s*.103,.042,.006),.082,.145,.085,wood,0,0,s*.407)
     ball(off(face,s*.042,.025,-.099),.024,.026,.025,ink)
    }
    rod(off(dog,0,.03,.155),off(dog,.117*wave,.192,.23),.052,wood)
   })
   V(155,x+.122,z-.909,0,'valet',{r:lerp([-.213,.965,.197],[-.122,.937,.469],pet),pitch:.51*pet,nod:.216,grip:.18})
   const k=pulse(u,.32,.47,.78,.96)
   V(255,x-1.942+.98*k,z-.357,E+.132*k,'parking',{nod:.226*k,yaw:-.16*k},null,0,0,k>0&&k<1)
  }
  // V56 · 빈 충전 탁자 모서리. 소지품을 펼친 뒤 휴대전화 뒤에서 번호표를 찾는다.
  {
   const u=cycle(56,38),search=pulse(u,.12,.28,.67,.78),reach=pulse(u,.29,.37,.54,.63),joy=pulse(u,.62,.69,.82,.91)
   V(56,317.107,-20,E,'guest_03',{r:lerp([-.171,1.083+.273*joy,.274],[-.114,.786,.469],reach),l:lerp([.196,.966,.195],[.17,.947,.434],search),pitch:.58*reach,nod:search*.21+joy*.11*sin(9*t)},(r,l)=>{
    bag([317.657,1.04,-20.275],E,0xceb490)
    for(let i=0;i<3;i++){
     const d=pulse(u,.18+i*.047,.23+i*.047,.85-i*.033,.91-i*.033)
     box(lerp([317.65,.79,-20.275],[317.737+.084*i,.771,-20.048+.082*i],d),.082,.027,.058,[mint,wood,ink][i],i*.43)
    }
    phone(r,E,.38+reach*1.13);box(off(r,.023*joy,.03+joy*.087,-.01),.008,.079,.059,milk)
   },0,.011)
   V(156,316.979,-21.031,0,'valet',{yaw:.22,nod:joy*.11*sin(9*t+.4),pitch:.16*search})
  }
  // V13·52 · 실제 후진등과 B3 진행 신호에 반응. 사람은 차도 밖 유도 위치에 둔다.
  {
   let back,down=false,near=Infinity
   if(live)for(const c of live.cars.values()){
    if(c.stateB2==='down')down=true
    if(c.in26&16&&c.lampRaw&8){
     const d=hypot(345.68-c.x,10.09-c.z)
     if(d<near&&d<16){near=d;back=c}
    }
   }
   const w=sin((live?.time??t)*5.9)
   const dt=t-lastSignal
   if(dt<0||dt>1){reverse=route=0;turn13=W;lastReverse=-Infinity}
   const frame=max(0,min(.15,dt))
   lastSignal=t
   reverse+=max(-2*frame,min(2*frame,Number(!!back)-reverse))
   route+=max(-2*frame,min(2*frame,Number(down)-route))
   const target=back?Math.atan2(back.x-345.68,back.z-10.09):W
   turn13+=max(-1.91*frame,min(1.91*frame,Math.atan2(sin(target-turn13),cos(target-turn13))))
   if(back)lastReverse=t
   if(lastReverse>t)lastReverse=-Infinity
   const stop=back?0:pulse(t-lastReverse,0,.13,.92,1.23),thumb=pulse(t-lastReverse,.91,1.23,2.16,2.55)
   V(13,345.68,10.09,turn13,'parking',
    {r:lerp(lerp([-.25,.844,.138],[-.213,1.582,.294],stop+.56*thumb),[-.31,1.349+.156*w,.398],reverse),grip:stop+.69*thumb,nod:.135*thumb},
    r=>{cyl(off(r,0,.071,0),.032,.146,ink);cyl(off(r,0,.233,0),.037,.181,back?0xf66344:red)})
   V(52,344.125,-44.125,1.53,'parking',{r:lerp([-.191,.867,.14],[-.493,1.333+.109*w,.44],route),l:lerp([.238,.892,.092],[.335,1.51,.31],route),grip:.08,nod:down?.125:0})
  }
  // V53·54 · E-22~24 전면의 폭 1.8 m 보행 띠 안에서만 접근·촬영·되돌아보기
  {
   const u=cycle(53,32),come=pulse(u,.04,.12,.65,.726),photo=pulse(u,.28,.36,.51,.6)
   const k=pulse(u,.24,.33,.58,.63),x=343.773,z=-21.73+come*1.48
   const dir=E*pulse(u,.12,.153,.621,.65)-PI*k+PI*pulse(u,.618,.65,.728,.768)
   V(53,x,z,dir,'guest_02',{r:lerp([-.19,.92,.273],[-.166,1.555,.503],photo),nod:.118*(1-photo)},(r,l,q)=>phone(r,q.yaw,.13,photo>.96?milk:ice),0,0,come>0&&come<1)
   V(153,x+.312,z+.818,dir,'guest_04',{yaw:.225*k,nod:.13*(1-k)},null,0,0,come>0&&come<1)
   const v=cycle(54,11),turn=pulse(v,.2,.257,.319,.382)+pulse(v,.48,.55,.627,.694),walk=ramp(v,.041,.192)+ramp(v,.382,.466)+ramp(v,.711,.793)-3*ramp(v,.832,.994)
   V(54,344.246,-18.077+.72*walk,1.997*turn+PI*pulse(v,.786,.832,.994,1),'guest_05',{yaw:.511*turn,nod:-.084*turn},null,0,0,walk%1!==0)
  }
 }
 // V50 · 보관대 밖으로 당겨내면 옆 유모차가 잠깐 따라온다. 영업 전후에도 대수 보존.
 {
  const u=cycle(50,26),go=open?pulse(u,.17,.34,.61,.82):0,wobble=open?pulse(u,.06,.11,.19,.25):0,x=290.3+.053*sin(45*u)*wobble
  const z=-6.612-2.748*go,bar=[x,1.016,z-.432]
  if(visible(290.72,-6.672)||visible(x,z))paint.set(0,()=>{
   const p=-6.612-.133*wobble
   buggy(291.1,p,0x3e5a6e,[291.1,1.016,p-.432])
   buggy(x,z,0x856854,bar)
  })
  if(open)V(50,x,z-.871,0,'guest_07',{r:[-.174,1.016,.439],l:[.174,1.016,.439],nod:.21*wobble},null,0,0,go>0&&go<1)
 }
 if(live?.people)for(const a of live.people.values()){
  if(a.momB2?.id!==57||!visible(a.rx,a.ry))continue
  const prev=paint.get(0),p={x:a.x,z:a.y}
  paint.set(0,()=>{prev?.();powerCart(p,live.time-a.momB2.start)})
 }
 // V43 · B2-18 냉동기부터 보일러까지의 점검로와 두 계기
 if(m>=360&&m<1450){
  const u=cycle(43,69),trip=pulse(u,.282,.37,.701,.79),leave=pulse(u,.196,.252,.405,.468)+pulse(u,.62,.67,.818,.866)
  const move=trip>0&&trip<1,turn=pulse(u,.239,.282,.37,.418)-pulse(u,.67,.701,.79,.833)
  const check=pulse(u,.035,.09,.118,.162)+pulse(u,.46,.5,.54,.577),write=pulse(u,.122,.147,.182,.213)+pulse(u,.533,.57,.602,.637)
  const x=270.465+4.744*trip
  V(43,x,66.383+.281*leave,N-E*turn,'tech',{pitch:.131*check,nod:.218*write,yaw:.116*check,l:[.114,1.098,.313],r:lerp(lerp([-.18,1,.282],[-.038,1.274-.19*trip,.445],check),[.063+.024*sin(t*9),1.157,.284],write)},(r,l)=>{
   box(l,.178,.017,.235,milk,N,.276);rod(r,off(r,.013,-.061,-.037),.009,ink)
   for(const [a,b] of [[270.46,1.3],[275.215,1.05]]){
    const p=[a,b,65.909]
    cyl(p,.116,.025,metal,0,E);cyl(off(p,0,0,.014),.103,.007,milk,0,E)
    rod(off(p,0,0,.019),off(p,.021+.005*sin(5*t),.031,.019),.005,red)
   }
  },0,0,move||leave>0&&leave<1)
 }
 // V44 · 서쪽 화물 승강기 앞. 두 직원과 롤테이너가 같은 중심을 따라 모퉁이를 돈다.
 if(m>=420&&m<1200){
  const u=cycle(44,38),a=pulse(u,.048,.139,.834,.942),b=pulse(u,.211,.39,.572,.77)
  const ang=W+E*ramp(u,.142,.208)+PI*ramp(u,.41,.566)-E*ramp(u,.775,.83)-PI*ramp(u,.946,1)
  const x=262.478-1.188*a,z=-54.95+4.504*b,w=a>0&&a<1||b>0&&b<1
  for(const s of [-1,1]){
   const p=at({x,z,yaw:ang},s*.372,0,-.881)
   V(s<0?44:144,p[0],p[2],ang,'tech',{[s<0?'l':'r']:[-s*.157,1.043,.442],nod:.056*sin(5*t)},s<0?()=>{
    const q=(i,j,k)=>at({x,z,yaw:ang},i,j,k)
    box(q(0,.206,0),.77,.086,.859,metal,ang)
    for(const i of [-.343,.343]){
     for(const j of [-.349,.349])cyl(q(i,.084,j),.164,.06,ink,ang,0,E)
     for(const j of [-.407,-.14,.14,.407])rod(q(i,.237,j),q(i,1.524,j),.018,metal)
     for(let y=.29;y<1.55;y+=.136)rod(q(i,y,-.41),q(i,y,.41),.013,metal)
    }
    rod(q(-.356,1.043,-.439),q(.356,1.043,-.439),.035,ink)
    for(let j=0;j<3;j++){
     box(q(0,.399+j*.3,.01),.628,.3,.708,[0xb38553,0xd8bc94,0xb17d52][j],ang)
     box(q(0,.4+j*.3,.01),.067,.298,.709,milk,ang)
     box(q(.152,.4+j*.3,.365),.153,.094,.006,milk,ang)
    }
   }:null,0,0,w||ang%E!==0)
  }
 }
 // V45 · B2-22 종이 압축기. 전면으로 넣은 종이는 누름판 아래에서 짧아진다.
 if(m>=420&&m<1380){
  const u=cycle(45,44),feed=pulse(u,.16,.28,.37,.45),press=pulse(u,.46,.52,.54,.6),run=pulse(u,.564,.73,.85,.935)
  const flat=ramp(u,.04,.157),size=.218-.18*flat
  V(45,256.362,-65.572,W,'clean',{r:lerp([-.143,1.141,.284+.134*feed],[-.26,1.352,.402],press),
    l:[.148,1.139,.291+.131*feed],pitch:.16,nod:.2*flat,grip:.43},(r,l)=>{
   const c=[255.928,1.079,-65.571]
   box(c,.059,.678,.646,ink);box([255.949,1.352,-65.832],.046,.068,.069,press>.7?mint:red)
   if(u<.318)box(mid(r,l),.191,size,.345,0xb68556)
   if(u>=.318&&u<.935){
    const h=.356-.194*run,p=[255.993,.77+h*.5,-65.571]
    box(p,.102,h,.413,brass)
    for(const i of [-.12,.12])box(off(p,.001,0,i),.104,h,.016,wood)
   }
   box([255.978,1.237-run*.263,-65.57],.103,.052,.437,metal)
  })
 }

}
let callTime=Infinity,lastReverse=-Infinity,lastSignal=-Infinity,reverse=0,route=0,turn13=W
// 손잡이 중심은 손목에서 손가락 쪽 85 mm. 팔 길이는 People6 원래 값.
// 연출 좌표는 배우 기준 m. 양손과 소품 모두 같은 기준점을 쓴다.
const palmB2=.085
function pose(a,q,t,K){
 const m=q.mom
 if(!m)return
 const H=a.stature=m.H||1,W=a.build=m.build||1,sit=a.sit4||0
 const pitch=a.walk?.033:Math.max(-.2,Math.min(.98,m.pitch||0)),yaw=a.walk?0:Math.max(-.62,Math.min(.62,m.yaw||0))
 // 의자는 배우의 x,z와 실제 방석 윗면을 기준으로 고정. 일어날 때에만 골반 높이를 섞는다.
 // V48은 People6 발목의 원래 발볼 회전축(0.169 m)을 지면에 고정한다.
 const toe=m.toe||0
 if(m.toe!=null){
  a.foot=[-1,1].map(s=>({x:q.x+s*.089*W*H,y:q.z,h:0,roll:-toe,yaw:0,on:true,swing:-1}))
 }
 const drop=toe?-.139*sin(toe):(1-sit)*Math.min(.49,Math.max(0,m.drop??.38*Math.max(0,pitch)**2))+sit*(.925-a.seatH/H-.069)
 const b={pitch,yaw,drop},R=pose.rk??=K.reachKit(),dz=R.hipAt(b)[2],back=(1-sit)*dz
 a.state='duty';a.pose=sit>.5?11:10;a.nod35=m.nod||0
 // Day33에는 매장 시선 지도가 없으므로 고개는 몸이 돌아가는 쪽으로.
 if(!a.f?.sights6){
  const gaze=a.attention??={pitch:0,shoulder:0,kind:'path'}
  gaze.desired=gaze.aim=yaw
 }
 function arm(s,p){
  const S=R.socketAt(b,s,W);S[2]+=back-dz
  const swing=a.walk?s*.102*Math.sin(2*Math.PI*a.phase):0
  const P=p?[p[0]/H,p[1]/H,p[2]/H]:R.mix(
   [s*Math.max(.26*W,s*S[0]+.07),S[1]-.57+1.8*swing*swing,S[2]+.08+swing],[s*.17*W,.925-drop+.14,.28],sit)
  // 팔꿈치는 아래·바깥, 어깨에 가까운 물건은 손목도 살짝 구부린다.
  // 어깨~손목 0.18~0.528 m 한계 밖은 같은 방향의 가장 가까운 점에서 멈춘다.
  const V=R.sub(P,S)
  // 어깨보다 낮은 손이 몸 안으로 들어가거나 팔꿈치가 뒤집히지 않게 한다.
  V[2]=Math.max(V[2],Math.min(.048,.6*(.367+V[1]),.19-Math.abs(V[0]),.035-V[1]))
  const length=R.len(V),v=length>1e-6?R.unit(V):[0,0,1]
  const d=Math.max(.151,Math.min(.609,length))
  const u=.293,f=.256,g=f+palmB2
  // 아래팔과 손이 일직선일 때 어깨~손목 거리의 제곱. 그보다 가까우면 손목을 굽힌다.
  const w2=Math.max(.18*.18,u*u+f*f+(d*d-u*u-g*g)*f/g)
  const l=(d*d+w2-palmB2*palmB2)/(2*d)
  // People6의 마지막 팔꿈치 보정 방향에 맞춘다.
  const k=Math.min(1,Math.max(0,(P[1]+drop-.98)/.28)),up=k*k*(3-2*k)
  const slim=globalThis.STAFF6_DATA?.models?.[a.body6]?.slim
  const pole=[s*(.42-.22*up)*(slim?.5:1),-1,-.55+.25*up],dot=v[0]*pole[0]+v[1]*pole[1]+v[2]*pole[2]
  let n=R.add(pole,v,-dot)
  if(R.len(n)<.02)n=R.add([s,0,0],v,-s*v[0])
  const normal=R.unit(n)
  const wrist=R.add(R.add(S,v,l),normal,Math.sqrt(w2-l*l))
  const dir=R.unit(R.sub(R.add(S,v,d),wrist))
  return {k:1,side:s,grip:p?(m.grip??.7):.04,wrist,dir,tip:R.add(wrist,dir,.137)}
 }
 const right=arm(-1,m.r),left=arm(1,m.l)
 // 걸을 때는 보폭·디딤과 골반의 오르내림을 엔진에 맡긴다.
 a.hold6=a.walk?[right,left]:null
 a.grip7=a.walk?[right.grip,left.grip]:null;a.g7=t
 a.reach6=a.walk?null:{...b,back,...right,other:left}
}
// 손 위치는 목표 좌표가 아니라 속도 제한·관절 보정이 끝난 뼈에서 읽는다.
function grip(batch,index,side,h){
 const A=batch.matrices,i=index*288+(side===-1||side==='r'?11:14)*12,f=palmB2/.137
 return [A[i+3]+A[i+1]*f,A[i+7]+A[i+5]*f-h,A[i+11]+A[i+9]*f]
}
// V50·55 · 유모차 손잡이와 차축은 한 좌표계. 바닥은 고정하고 손잡이만 뼈에 맞춘다.
function buggy(x,z,c,hand,pet=false){
 const p=(u,v,w)=>[x+u,v,z+w]
 for(const s of [-1,1]){
  const a=p(s*.208,.084,-.269),b=p(s*.208,.084,.272)
  for(const v of [a,b]){cyl(v,.154,.037,ink,0,0,E);cyl(v,.078,.043,metal,0,0,E)}
  rod(a,p(s*.205,.694,.28),.021,metal);rod(b,p(s*.205,.575,-.27),.022,ink)
  rod(p(s*.205,.627,.254),off(hand,.203*s,0,0),.022,ink)
 }
 rod(off(hand,-.216,0,0),off(hand,.216,0,0),.031,ink)
 box(p(0,.45,0),.437,.138,.606,c)
 box(p(0,.615,-.268),.439,.31,.065,c)
 for(const s of [-1,1])box(p(.2*s,.59,0),.043,.18,.526,c)
 if(!pet)ball(p(0,.794,-.144),.441,.223,.348,0x54718a)
}
// V57 · 폭 40 cm 보조 전원 수레. V05~08 앞 보행 띠 안에서만 이동한다.
function powerCart(v,t){
 const into=pulse(t,.04,2,12.6,14.97),x=310.283-.86*into,z=v.z-.656
 const q=(a,b,d)=>[x+a,b,z+d]
 box(q(0,.154,0),.472,.048,.392,ink)
 for(const s of [-1,1]){
  for(const j of [-1,1])cyl(q(.194*s,.069,.159*j),.138,.049,ink,0,0,E)
  rod(q(.183,.151,.162*s),q(.226,.858,.162*s),.026,metal)
 }
 rod(q(.226,.858,-.171),q(.226,.858,.171),.04,ink)
 box(q(-.037,.333,0),.339,.312,.316,0x516569)
 box(q(-.037,.506,0),.365,.047,.327,ink)
 box(q(-.04,.358,.16),.185,.078,.012,t>11.5?0x50c88c:red)
 for(const s of [-1,1]){
  const c=s>0?red:ink,b=q(-.037+.11*s,.545,.071),k=pulse(t,2.13,4.33,11.7,12.51)
  cyl(b,.047,.047,c)
  const p=lerp(q(.11,.542,s*.11),[v.x-.389,.901,v.z+.097*s],k)
  const bend=off(mid(b,p),0,-.08*k,.035)
  rod(b,bend,.013,c);rod(bend,p,.013,c)
 }
}
G.MomentsB2={collect,pose,draw,release,get hasProps(){return paint.has(0)}}
})(globalThis)
