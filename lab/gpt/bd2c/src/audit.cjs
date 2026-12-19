/* Node, no browser required. Run precisely the same geometry generators as index.html. */
const fs = require('fs')
process.chdir(__dirname)
const plan=JSON.parse(fs.readFileSync('plan.json','utf8'))
const list=['model','poster-art','street','utilities','signs','painted','town','garden','life','theatre','props','protection','commerce','neighborhood']
const code=list.map(n=>fs.readFileSync(n+'.js','utf8')).join('\n')+'\n'+`
const data={art:[],floors:[],rails:[],walls:[],ladders:[],cages:[],shops:[],parts:[],apertures:[],jarZones:[]};
const limits=[]
for(let mode=0;mode<=2;mode++){
 surveyEdges=mode==2?data:null;g=new Batch(1);let total=0,largest=0,focus=0
 for(let h of plan.b){
  g.N=0;g.I=0;vessels=[];blooms=[];buildLot(h,mode)
  let n=g.I/3
  if(!g.N||!n||!g.vertices.subarray(0,12*g.N).every(Number.isFinite))throw Error(h.id+' Invalid geometry')
  data.parts.push([h.id,mode,n,g.N,vessels.length,blooms.length])
  largest=max(largest,n);total+=n;if(h.focus)focus+=n
 }
 limits.push({mode,total,largest,focus})
}
cinema();data.cinema=g.I/3
console.log(limits,data.cinema,data.floors.length,data.rails.length)
fs.mkdirSync('../report/tests',{recursive:true})
fs.writeFileSync('../report/tests/edges.json',JSON.stringify(data))
fs.writeFileSync('budget.json',JSON.stringify(Object.fromEntries(data.parts.filter(p=>p[1]==2).map(([id,_,n])=>[id,n]))))
`
new Function('THREE','plan','fs',code)(require('./three.min.js'),plan,fs)
