// 게임 lift18.js에서 1층·지하 1층 승강기가 그 층에 서는지 뽑음. node 승강기_서는층.cjs → 승강기_서는층.json
const fs=require('fs'),A=__dirname+'/../../../a26/',T=global.T=require(A+'B5/src/three.js');global.window=global;global.D=new T.Scene()
const l=Function(fs.readFileSync(A+'src/lift18.js','utf8')+';return lifts18')(),LV=['B5','B4','B3','B2','B1',...Array.from({length:17},(_,i)=>i+1+'F')],r=v=>Math.round(v*1000)/1000,out={}
for(const f of ['1F','B1'])out[f]=l.survey(f).shafts.map(s=>{const b=s.bay;return{id:s.id,칸:[r(b[0]-260),r(18-b[3]),r(b[2]-260),r(18-b[1])],섬:s.stops.includes(LV.indexOf(f)),문:s.faces.map(q=>[r(q.x-260),r(18-q.z)]),서는층:s.stops.map(k=>LV[k])}})
fs.writeFileSync(__dirname+'/승강기_서는층.json',JSON.stringify(out,null,1));for(const f in out)console.log(f,out[f].length,'대, 안 서는 것',out[f].filter(s=>!s.섬||!s.문.length).map(s=>s.id))
