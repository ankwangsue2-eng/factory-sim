// AN'S portraits. All identity decisions are made once, independently of LOD and animation.
const FACE_SEED=191215, STAFF_IDS=['brand','desk','security','cleaner','tech','valet','park','cook','cinema','office']
const LOOKUP={
 shape:['둥근형','갸름형','각진형','긴형'],
 eye:['아몬드','둥근 눈','가늘고 긴 눈','반달눈','수평형'],
 brow:['일자','완만한 아치','각진 눈썹','높은 아치','내려간 눈썹'],
 nose:['작고 둥근 코','곧은 코','높은 콧대','넓은 코','좁은 콧대'],
 mouth:['잔잔한 미소','활짝 웃음','차분한 입매','한쪽 미소','옅은 미소'],
 glasses:['없음','골드 원형','검정 사각','로즈 타원','브라운 뿔테','실버 반무테'],
 beard:['없음','짧은 턱수염','콧수염과 턱수염','옅은 수염 자국'],
 hairName:['검정','짙은 갈색','흑갈색'],tone:['밝은색','밝은 중간색','중간색','약간 어두운색'],
 femaleHair:['단정한 로번','옆가르마 단발','시스루뱅 포니테일','중단발 웨이브','숏컷','일자 앞머리 보브','올림머리','긴 가르마 생머리'],
 maleHair:['옆가르마','댄디컷','올백','웨이브 펌','짧은 크롭','가르마펌','이마 넓은 숏컷','내린 앞머리']
}
function faceRandom(seed){
 let x=seed>>>0
 return ()=>{x=(x+0x6D2B79F5)>>>0;let t=x;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}
}
const faceKey=s=>[s.shape,s.eye,s.eyeSize,+s.lid,s.slant,s.brow,s.weight,s.nose,s.mouth,s.full,s.lipWidth].join('.')
function describeFace(s){
 const d=LOOKUP
 return [d.shape[s.shape],d.eye[s.eye]+' · '+['작게','보통','크게'][s.eyeSize]+' · '+(s.lid?'유쌍':'무쌍')+' · '+['처진 꼬리','일자','올린 꼬리'][s.slant],d.brow[s.brow]+' · '+['얇게','보통','두껍게'][s.weight],d.nose[s.nose],d.mouth[s.mouth]+' · '+['작은 입','보통','넓은 입'][s.lipWidth]+' · '+['얇은 입술','보통','도톰한 입술'][s.full],d.tone[s.tone],(s.cap?{cook:'위생모',park:'짧은 머리와 모자',cinema:'묶은 머리와 모자'}[s.cap]:(s.male?d.maleHair:d.femaleHair)[s.style])+' · '+d.hairName[s.hairName]+(s.grey>.05?' · 새치':''),d.glasses[s.glasses],d.beard[s.beard]]
}
function generatePeople(seed=FACE_SEED){
 const r=faceRandom(seed),pick=a=>a[Math.floor(a.length*r())],rng=n=>Math.floor(r()*n)
 const shuffle=a=>{for(let j=a.length-1;j>0;j--){let n=rng(j+1);[a[n],a[j]]=[a[j],a[n]]}return a}
 function bag(counts){return shuffle(counts.flatMap((n,i)=>Array(n).fill(i)))}
 let used=new Set,all=[]
 const customers=bag([11,13,11,8,5]),women=bag([4,4,3,1]),sex=bag([28,20])
 const haircut=[bag([4,4,4,4,3,3,3,3]),bag([3,3,2,3,2,2,2,3])]
 const ash=[0x211c1f,0x503329,0x322424]
 const palette=[0xffe2cf,0xf7d1b6,0xe9b995,0xce9573]
 const jobs=[// male, age range, cut, glasses, chin, skin, shape
  [0,24,1,0,0,0,1],[0,32,6,3,0,1,0],[1,36,2,0,0,2,2],
  [0,53,0,0,0,2,0],[1,49,4,0,1,3,2],[1,25,5,0,0,1,3],
  [1,55,0,2,0,2,3],[0,40,0,0,0,1,2],[0,21,2,0,0,0,0],[1,31,1,4,0,1,1]]
 const deck=bag([12,12,12,12]),tones=bag([11,18,13,6]),cuts=bag([2,2,2,0,2,2,2,0]),light=bag([3,5,3,1]),form=bag([3,3,3,3])
 const eyewear=bag([8,1,0,1,1,1]),beards=bag([15,2,1,2])
 for(let i=0;i<70;i++){
  let staff=i>=60,uniform=i>=48&&!staff,j=i-(staff?60:uniform?48:0),job=staff?jobs[j]:null
  const male=!!(staff?job[0]:uniform?0:sex[j])
  const age=staff?job[1]+rng(4):20+10*(uniform?women[j]:customers[j])+rng(10)
  const shape=staff?job[6]:uniform?form[j]:deck[j]
  const tone=staff?job[5]:uniform?light[j]:tones[j]
  const style=staff?job[2]:uniform?cuts[j]:haircut[+male].pop()
  const cap=staff&&[6,7,8].includes(j)?STAFF_IDS[j]:false
  let glasses=staff?job[3]:uniform?eyewear[j]:r()<(age>=50?.52:.27)?1+rng(5):0
  let beard=staff?job[4]:male?beards.pop():0
  const hairName=rng(3),grey=age<40?0:age<50?r()*.15:age<60?.18+r()*.34:.45+.44*r()
  // Enforce real differences in the underlying features even if hair, glasses,
  // skin and age are stripped from the identity.
  let s
  for(let attempt=0;attempt<512;attempt++){
   const a=faceRandom(Math.floor(r()*4294967296)),v=()=>a()-.5,ageFactor=smooth(28,68,age)
   const eye=rng(5),eyeSize=rng(3),slant=rng(3),lid=r()<(male?.42:.67),brow=rng(5),weight=male?pick([1,1,2,2,0]):rng(3)
   const nose=rng(5),full=rng(3),lipWidth=rng(3),mouth=staff&&j===8?1:staff&&[2,4].includes(j)?2:pick([0,1,2,3,4,0,4])
   const width=[1.047,.954,1.028,.957][shape]+(male?.009:-.006)+v()*.026
   s={index:i,code:(staff?'S':uniform?'U':'C')+String(j+1).padStart(2,'0'),job:staff?STAFF_IDS[j]:null,group:staff?'staff':uniform?'uniform':'customer',
      seed:Math.floor(a()*0xffffffff),variant:a(),male,age,ageFactor,shape,tone,skin:palette[tone],width,
      height:[.935,.992,1.014,1.104][shape]+v()*.033,
      jaw:[1.095,.87,1.255,1.011][shape]+(male?.042:0)+v()*.042,
      eye,eyeY:231+v()*6,spacing:(male?32:31)+v()*4.5+([1,-.6,.6,-1][shape]),eyeSize,slant,lid,brow,weight,arch:v()*3,
      nose,ridge:[.77,1.04,1.3,.98,1.12][nose]+v()*.1,
      noseWidth:[.91,1.01,.97,1.29,.80][nose]+v()*.07,
      mouth,full,lipWidth,lipY:296+v()*6,style,hair:ash[hairName],hairName,grey,glasses,beard,cap}
   const key=faceKey(s)
   if(used.has(key))continue
   if(all.some(q=>q.male===s.male&&q.group===s.group&&['shape','eye','eyeSize','slant','lid','brow','weight','nose','mouth','full','lipWidth'].filter(k=>q[k]!==s[k]).length<5))continue
   used.add(key);break
  }
  if(!s||used.size!==i+1)throw Error('Unable to generate a distinct face')
  all.push(s)
 }
 return all
}
const STAFF_FACES=Object.fromEntries(generatePeople().slice(60).map(s=>[s.job,s]))

