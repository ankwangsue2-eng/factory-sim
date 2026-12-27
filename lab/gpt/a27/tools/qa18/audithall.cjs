// R13 public navigation. Run with node checks/nav13.cjs from the package root.
// --record refreshes the reference only after all physical invariants pass.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const base = path.resolve(__dirname, '../..');
const T = require(path.join(base, 'B5/src/three.js'));
const read = name => fs.readFileSync(path.join(base, 'cinema', name + '.js'), 'utf8');
const reference = path.join(__dirname, 'nav18hall.json');
const seconds = 600, hz = 30;

// Only media and rasterisation are stubbed. Use the same obstacles, doors,
// seats, wheelchair markings and stair sampler as the public 1F model.
const ctx = new Proxy({}, {get: (_, k) =>
  k === 'measureText' ? () => ({width: 128}) :
  String(k).includes('Gradient') ? () => ({addColorStop(){}}) : () => {}});
const document = {createElement: () => ({getContext: () => ctx})};
const Image = class {decode(){ return Promise.resolve(); }};
const screen = (C,id,x,y,h,w,H,face) => {
  C.screens.push({id});
  return C.plane(x,y,h,w,H,face,C.glow('#C5D0E0'));
};
const board = (C,name,x,y,h,w,H,face) => C.plane(x,y,h,w,H,face,C.glow('#FFFFFF'));
const source = read("../src/lift18")+";"+['plan','kit','passages','foyer','halls','wc13','service','person','nav','street']
  .map(read).join('\n');
const {C,buildNav} = Function('T','window','cinemaAssets','screen11','board12','document','Image',
  source + '\nconst C=kit11("1F");buildEntry(C);passages(C);buildHalls(C);buildStreet(C);buildService(C);return {C,buildNav};'
)(T,{},{},screen,board,document,Image);
const nav = buildNav({...C,THREE:null});
const offline = nav.check(seconds);console.log(offline);
assert.equal(nav.actors.length,10);
assert.equal(offline.steps,seconds*hz);

// Replay the actual viewer's frame step with its moving leaves. Omit media
// and decorative hooks. Compare against the independent scalar replay.
const advanceSource = read('runtime').match(/function advance\(dt\)\s*\{[\s\S]+?\n\s*\}(?=\s*function render\()/);
assert(advanceSource,'The viewer frame step changed. Recheck the replay harness.');
const advance = Function('C','let clock=0;'+advanceSource[0]+'\nreturn advance;')({nav,doors:C.doors,hooks:[]});
const doors = C.doors.filter(d=>Math.abs(d.h)<.08);
const emergency = doors.filter(d=>d.kind==='fire' && d.id!=='D12');
const passages = ['H1-IN','H1-OUT'].map(id=>doors.find(d=>d.id===id));
assert(passages.every(d=>d?.outward && d.leaves.length===2),'IMAX entrance and exit must open outward.');
const visitors = nav.actors.filter(a=>a.seat);
const hall = C.halls.find(h=>h.id===1);
assert.equal(visitors.length,4);
const journeys = Object.fromEntries(visitors.map(a=>[a.id,{entered:0,departed:0}]));
const moving = new Set();
let minPanelGap = Infinity, nearest, minStaff=Infinity, minReader=Infinity;

// Measure distance to each transformed box in the actual door leaf,
// including its side rails, handle and trim, after the frame's door update.
function measure(a,d,frame){
  if(Math.abs(a.x-d.x)>3 || Math.abs(a.y-d.y)>3)return;
  for(const leaf of d.leaves)for(const {m} of leaf.parts){
    if(!m.userData.block || m.position.y-m.scale.y/2>a.h+1.72 || m.position.y+m.scale.y/2<a.h)continue;
    const c=Math.cos(m.rotation.y),s=Math.sin(m.rotation.y);
    const dx=a.x-m.position.x,dy=a.y+m.position.z;
    const u=Math.abs(dx*c+dy*s)-m.scale.x/2;
    const v=Math.abs(dx*s-dy*c)-m.scale.z/2;
    const gap=Math.hypot(Math.max(0,u),Math.max(0,v))-a.r;
    if(gap<minPanelGap){
      minPanelGap=gap;
      nearest={frame,visitor:a.id,door:d.id,open:d.open,position:[a.x,a.y]};
    }
  }
}
for(let frame=1;frame<=seconds*hz;frame++){
  advance(1/hz);
  const pram=nav.actors.find(a=>a.id===3);
  const pramFront=[.36,.74,1.12].map(offset=>({
    id:pram.id,h:pram.h,r:.344,
    x:pram.x+offset*Math.sin(pram.angle),y:pram.y-offset*Math.cos(pram.angle)
  }));
  for(const d of doors){
    if(d.open>0 && d.id!=='D12')moving.add(d.id);
    for(const a of nav.actors)measure(a,d,frame);
    for(const p of pramFront)measure(p,d,frame);
  }
  for(const d of emergency)assert.equal(d.open,0,d.id+' unexpectedly opened');
  for(const a of visitors){minStaff=Math.min(minStaff,Math.hypot(a.x-48,a.y-12.82)-a.r-.31);minReader=Math.min(minReader,Math.hypot(Math.max(0,Math.abs(a.x-48)-.30),Math.max(0,Math.abs(a.y-12)-.20))-a.r);
    if(a.y<hall.y0 || a.y>hall.y1 || (a.x<hall.x1)===(a.px<hall.x1))continue;
    const entering=a.x<hall.x1;
    const d=passages[entering?0:1];
    assert(Math.abs(a.y-d.y)<d.w/2-a.r && d.open>.86,'Unexpected IMAX crossing, actor '+a.id+' at frame '+frame);
    journeys[a.id][entering?'entered':'departed']++;
  }
}
assert.deepEqual(nav.stats,offline,'Viewer door timing differs from offline navigation.');
assert(minPanelGap>=0,'Door interference at '+JSON.stringify({...nearest,minPanelGap}));
for(const key of ['blocked','routeFailures','wallHits','bodyHits','doorHits'])assert.equal(offline[key],0,key+' '+JSON.stringify(offline.examples));
assert.equal(offline.search.failed,0);
assert(offline.minClearance>0 && offline.minSpacing>0);
assert(offline.rounds>=4);
for(const key of ['tickets','entered','sittings','departed'])assert.equal(offline[key],20,key);
for(const v of Object.values(journeys))assert.deepEqual(v,{entered:5,departed:5});

const report = JSON.parse(JSON.stringify({
  pass:true,seconds,hz,actors:nav.actors.length,
  ...offline,journeys,operatedDoors:[...moving].sort(),
  closedEmergencyDoors:emergency.map(d=>d.id).sort(),
  minPanelGap,nearest,minStaff,minReader,
  scope:'1F actor footprints, public routes, IMAX stairs and actual door leaf boxes. Distances in metres. No media, rendering or legal egress review.'
},(_,v)=>typeof v==='number'?Number(v.toFixed(8)):v));
if(true){
  fs.writeFileSync(reference,JSON.stringify(report,null,2)+'\n');
}else{
  assert.deepEqual(report,JSON.parse(fs.readFileSync(reference,'utf8')),'1F navigation regression.');
}
console.log(JSON.stringify(report,null,2));


