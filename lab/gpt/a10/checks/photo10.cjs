// Read-only regression measurements. Compare original and delivered frames; compare trimmed and untrimmed R10.
'use strict'
const fs=require('fs'),path=require('path'),sharp=require('sharp'),crypto=require('crypto'),assert=require('assert')
const root=path.resolve(__dirname,'..'),ref=path.resolve(process.argv[2]||'../../../w10/ref/a10')
const image=(dir,fn)=>fs.readFileSync(path.resolve(dir,'comparisons',fn))
const read=(dir,key)=>JSON.parse(fs.readFileSync(path.resolve(dir,'checks/renders-'+key+'.json')))
const hash=b=>crypto.createHash('sha256').update(b).digest('hex')
const before=read(root,'a9'),after=read(root,'a10'),full=read(ref,'a10')
function arrayDelta(x,y){return Math.max(...x.map((v,j)=>Math.abs(v-y[j])))}
async function diff(a,b){
 if(a.equals(b))return {exact:true,mae:0,maxDelta:0,over12:0}
 const [x,y]=await Promise.all([a,b].map(b=>sharp(b).removeAlpha().raw().toBuffer()))
 assert.equal(x.length,y.length)
 let err=0,maxDelta=0,over12=0
 for(let i=0;i<x.length;i+=3){
  const d0=Math.abs(x[i]-y[i]),d1=Math.abs(x[i+1]-y[i+1]),d2=Math.abs(x[i+2]-y[i+2])
  err+=d0+d1+d2
  const m=Math.max(d0,d1,d2)
  if(m>12)over12++
  if(m>maxDelta)maxDelta=m
 }
 return {exact:err===0,mae:err/x.length,maxDelta,over12}
}
;(async()=>{
 const checks=[],errors=[]
 const test=(v,s)=>{if(!v)errors.push(s)}
 test(full.pass&&after.pass&&before.pass,'render status')
 test(after.sha256===hash(fs.readFileSync(path.resolve(root,'index.html'))),'index.html')
 test(hash(fs.readFileSync(path.resolve(ref,'B1/light.png')))===hash(fs.readFileSync(path.resolve(root,'B1/light.png'))),'lighting')
 for(const [i,target] of after.pairs.entries()){
  const source=before.pairs[i],raw=full.pairs.find(a=>a.key===target.key),key=target.key
  const a=image(root,source.name),b=image(root,target.name)
  test(hash(a)===source.sha256&&hash(b)===target.sha256&&source.key===key,key+' receipt')
  const matrix=arrayDelta(source.mat,target.mat)
  test(matrix<1e-10&&arrayDelta(source.pose,target.pose)<1e-10&&source.level===target.level,key+' cameras')
  const scene=await diff(a,b)
  const same=key.startsWith('B')||['board','produce'].includes(key)
  test(same?(scene.mae<.04&&scene.over12<1600):scene.mae>.02,key+' scope')
  let optimized=null
  if(target.level==='B1'){
   assert(raw)
   const untrimmed=image(ref,raw.name)
   test(hash(untrimmed)===raw.sha256&&arrayDelta(raw.mat,target.mat)<1e-10,key+' original')
   optimized=await diff(untrimmed,b)
   test(optimized.mae<.05&&optimized.over12<1600,key+' geometry optimization')
  }
  checks.push({key,matrix,scene,same,optimized})
  console.log(key,scene.mae.toFixed(4),optimized?.mae.toFixed(5),optimized?.over12)
 }
 const report={passed:!errors.length,errors,checks,full:full.sha256,before:before.sha256,after:after.sha256}
 fs.writeFileSync(path.resolve(__dirname,'photo10.json'),JSON.stringify(report,null,2))
 if(errors.length){console.error(errors);process.exitCode=1}
})().catch(e=>{console.error(e);process.exitCode=1})
