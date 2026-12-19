// Exercise the same full geometry build, recording the counters actually emitted for each stall.
const fs=require("fs")
const list=['model','poster-art','street','utilities','signs','painted','town','garden','life','theatre','props','protection','commerce','neighborhood']
const code=list.map(n=>fs.readFileSync(n+'.js','utf8')).join('\n')+'\n'+`
let output={counters:[],rooms:[],ages:[],lots:[],apertures:[],tradeSigns:trades};
const oldCounter=marketCounter,oldRoom=shopNook,oldAperture=aperture;
marketCounter=function(f,shop,width){
 let start=g.I;oldCounter(...arguments)
 output.counters.push([activeLot.id,shop.uid,trades[shop.sign],stockType[shop.sign],width,(g.I-start)/3,shop.serial])
}
shopNook=function(f,w,shop){
 let start=g.I;oldRoom(...arguments)
 output.rooms.push([activeLot.id,shop.uid,shop.sign,(g.I-start)/3])
}
const sheets=JSON.parse(fs.readFileSync("profiles.js","utf8").split("const frontsArt=")[1].split("let actors=")[0].trim().replaceAll("'",'"').replace(/,\s*\]/g,"]"))
const threshold0=threshold6;output.soles=[]
threshold6=function(f,B,k){
 let j=['B202','B194','B193','B237'].indexOf(k)+34
 let u=plan.w.goals[k],link=plan.w.선.find(e=>e[0]===u||e[1]===u),n=plan.w.노드[link[0]+link[1]-u]
 let start=g.N;threshold0(...arguments)
 const pt=f(),x=n[0]-pt[0],y=n[1]-pt[1],a=x*cos(f.a)+y*sin(f.a),b=x*sin(f.a)-y*cos(f.a)
 const row=sheets[j],sole=.107+.01*row[7]/(326-row[2]),top=g.vertices[12*start+2]
 output.soles.push({j,k,top,sole,diffmm:Math.abs(sole-top)*1000,edge:Math.min(B/2-Math.abs(a),b+.188,.322-b)})
}
let widths=new Set()
aperture=function(f,x,z,w,H,style,frameC,door){
 if(!door)widths.add([w.toFixed(2),H.toFixed(2),style].join('/'));oldAperture(...arguments)
}
g=new Batch(1)
for(let h of plan.b){
 g.N=g.I=0;vessels=[];blooms=[];buildLot(h,2);
 output.ages.push(repairAge(h));output.lots.push(h.id);
}
output.apertures=Array.from(widths)
fs.writeFileSync('../report/tests/details.json',JSON.stringify(output,null,1))
`
new Function('THREE','plan','fs',code)(require('./three.min.js'),JSON.parse(fs.readFileSync('plan.json','utf8')),fs)
