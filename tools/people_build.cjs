#!/usr/bin/env node
/* 사람 엔진 묶기: lab/people/src → packs/people6.js.  쓰기: node tools/people_build.cjs [몸 폴더]
   몸 폴더(staff6.js · staff6_data.js)를 주면 몸을 새로 받아 lab/people/body/staff6.js 와 packs/people-body.js(쓰는 몸만)를 만든다. */
const fs=require('fs'),path=require('path'),zlib=require('zlib'),root=path.join(__dirname,'..'),pk=f=>path.join(root,'lab/gpt/a26/packs',f),src=n=>fs.readFileSync(path.join(root,'lab/people/src',n+'.js'),'utf8')
const kb=s=>(Buffer.byteLength(s)/1024).toFixed(0)+' KB, 압축 '+(zlib.gzipSync(s).length/1024).toFixed(0)+' KB'
const body=path.join(root,'lab/people/body/staff6.js')
if(process.argv[2]){
 fs.copyFileSync(path.join(process.argv[2],'staff6.js'),body)
 const w={};new Function('window',fs.readFileSync(path.join(process.argv[2],'staff6_data.js'),'utf8'))(w)
 const D=w.STAFF6_DATA,guests=Object.keys(D.models).filter(k=>D.models[k].sex),keep=['cook','cinema','desk',...(guests.length?guests:['brand','office'])],bin=Buffer.from(D.bin,'base64'),parts=[];let at=0
 const models={};keep.forEach((k,i)=>{const m=models[k]=JSON.parse(JSON.stringify(D.models[k]));for(const l of m.lods)for(const b in l.b){const [o,n]=l.b[b];parts.push(bin.subarray(o,o+n));l.b[b]=[at,n];at+=n}})
 const out='/* 사람 몸 자료 — tools/people_build.cjs 가 staff6_data.js 에서 쓰는 몸만 골라 만듦 */\nwindow.STAFF6_DATA='+JSON.stringify({...D,models,bin:Buffer.concat(parts).toString('base64')})+';\n'
 fs.writeFileSync(pk('people-body.js'),out);console.log('몸',keep.join(' '),kb(out))
}
// 몸 부품을 이 엔진에 맞추는 곳(원본 staff6.js 는 그대로 둠). 못 찾는 줄이 있으면 멈춤.
let staff=fs.readFileSync(body,'utf8')
const fit=(a,b)=>{if(staff.split(a).length!==2)throw Error('몸 부품이 바뀌어 맞출 수 없음: '+a.slice(0,60));staff=staff.replace(a,()=>b)}
fit("const old=personBatch(T),solve=createRig()","const old=personBatch(T,W),solve=createPose()")
fit("const pv=vertexPerson.replace(","const pv=vertexPerson;0&&vertexPerson.replace(")
fit("m.uniforms={marks:old.mesh.material[0].uniforms.marks,bones,ward:{value:ward},block:{value:0}}","m.defines.ROWS=W.toFixed(1);m.uniforms={marks:old.mesh.material[0].uniforms.marks,bones,wear:{value:ward},block:{value:0}}")
fit("sin((a.id+1)*12.9898","sin((a.id+1+a.seed*31)*12.9898")
fit("const n=ordered.length;if(n>W)throw Error('People budget exceeded')","const n=min(W,ordered.length)")
fit("vC=c;vT=vec3(aT,float(z-zone*10));","float plain=0.;if(iT.w>.5&&zone==7&&aP.y*2.0479<1.47&&aP.y*2.0479>.88){c=iT.rgb*.96;plain=9.;} // 손님은 이름표·사원증·스카프를 윗옷 색으로 눌러 안 보이게\n vC=c;vT=vec3(aT,float(z-zone*10)+plain);")
fit("vec4 t=texture2D(map,vT.xy);","vec4 t=texture2D(map,vT.xy);if(vT.z>8.)t=vec4(.93,.93,.93,1.);")
fit("{carry(a,time);solve(a,time,matrices,j,styles);tune(a,j,time)}","{if(!reuse6(a,j,matrices,styles,time)){carry(a,time);solve(a,time,matrices,j,styles);tune(a,j,time);keep6(a,j,matrices,styles,time)}}")
fit("max:W,mode:'normal'","max:W,cap:W,mode:'normal'")
const js='/* 사람 엔진 — lab/people/src 와 lab/people/body 를 tools/people_build.cjs 로 묶음(여기서 고치지 않음) */\n;(function(){\n"use strict";\n'+[...['body','attention','rig','shader','render'].map(src),staff,...['nav','motion','sim','people','game'].map(src)].join('\n')+'\n})();\n'
new Function(js);fs.writeFileSync(pk('people6.js'),js);console.log('썼음 packs/people6.js',kb(js))
