/* AN'S · crew48 — 딴 줄기(Worker)에서 도는 일꾼(12/30, "3초 안에 다 열리게").
   옷장 묶음을 화면 일꾼과 똑같은 글 그대로 불러 와, 자료만 받아 모양을 셈해 숫자판으로 돌려줌 → 값이 같음.
   부르는 곳은 index.html Crew48(맡기기·기다리기·못 하면 그 자리에서 하기). 주소 뒤에 붙은 스위치(&fine45=0 따위)도 그대로 읽음. */
'use strict'
self.window=self
const forms=d=>{
 self.ANS_SEASON=d.season
 const R=self.Outfit35.build48(self.THREE,d.records,d.plans,d.key,d.compact),move=[R.position,R.color,R.normal,R.index].map(a=>a.buffer)
 return [R,move]
}
// 층 사람들의 옷: 옷본 표의 줄 번호만 받아 점·차례로 이어 붙임
const cloth=d=>{
 self.ANS_CLOTH40=d.cloth40;self.Outfit36=d.outfit36
 try{
  const R=self.ANS_WARDROBE.cloth48(self.THREE,d)
  return [R,[R.index.buffer,...Object.values(R.data).map(a=>a.buffer)]]
 }finally{self.ANS_CLOTH40=self.Outfit36=undefined}
}
// 부른 쪽이 함수 글을 함께 보내는 일(그 묶음 안에만 있는 셈): src = async a=>[답, 옮길 판들]
const code=d=>(0,eval)('('+d.src+')')(d.a)
const pieces=()=>{const q=self.ANS_WARDROBE.pieces48();return [q,[q.at.buffer,q.u.buffer]]}
const jobs={forms,cloth,code,pieces},line=[];let ready=false
async function run({id,kind,data}){
 const t=performance.now()
 try{let r=jobs[kind](data);if(r?.then)r=await r;const [out,move]=r;postMessage({id,out,ms:performance.now()-t},[...new Set(move)])}
 catch(e){postMessage({id,error:String(e?.stack||e)})}
}
onmessage=({data:d})=>{
 if(d.boot){
  const t=performance.now()
  Object.assign(self,d.flags)
  importScripts(...d.files)
  ready=true;postMessage({ready:performance.now()-t})
  for(const q of line.splice(0))run(q)
 }else if(ready)run(d);else line.push(d)
}
