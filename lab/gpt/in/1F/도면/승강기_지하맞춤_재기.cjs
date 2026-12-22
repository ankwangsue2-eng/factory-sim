// 지하 5층~지하 1층 승강로와 1층 승강로의 차이. node 승강기_지하맞춤_재기.cjs → 승강기_지하맞춤.json
const fs=require('fs'),A=__dirname+'/../../../a26/',T=global.T=require(A+'B5/src/three.js');global.window=global;global.D=new T.Scene()
const l=Function(fs.readFileSync(A+'src/lift18.js','utf8')+';return lifts18')(),r=v=>Math.round(v*1000)/1000,g=f=>Object.fromEntries(l.survey(f).shafts.map(s=>[s.id,{칸:[r(s.bay[0]-260),r(18-s.bay[3]),r(s.bay[2]-260),r(18-s.bay[1])],문:s.faces.map(q=>[r(q.x-260),r(18-q.z),q.nx,-q.nz])}]))
const out={'1F':g('1F')};for(const f of ['B1','B2','B3','B4','B5'])out[f]=g(f)
const d=[];for(const id in out.B1){const a=out.B1[id],b=out['1F'][id];if(b&&JSON.stringify(a)!==JSON.stringify(b))d.push({id,지하:a,일층:b,지하다섯층같음:['B2','B3','B4','B5'].filter(f=>out[f][id]&&JSON.stringify(out[f][id])===JSON.stringify(a)).length,그층에없음:['B2','B3','B4','B5'].filter(f=>!out[f][id])})}
fs.writeFileSync(__dirname+'/승강기_지하맞춤.json',JSON.stringify(d,null,1));d.forEach(q=>console.log(q.id,JSON.stringify(q.지하),'→',JSON.stringify(q.일층),q.지하다섯층같음,q.그층에없음.join()))
