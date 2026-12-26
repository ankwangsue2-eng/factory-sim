#!/usr/bin/env node
/* 푸드홀을 사람 엔진·게임에 끼우는 이음 줄: node tools/food_link.cjs <저장소 뿌리> [--dry]  — 줄이 바뀌어 못 찾으면 멈춤, 이미 있으면 건너뜀 */
const fs=require('fs'),path=require('path'),root=process.argv[2],dry=process.argv.includes('--dry');if(!root)throw Error('뿌리 폴더를 적으세요')
const E={
'lab/people/src/sim.js':[
 ['{touch=null,can=null,carry=null','{food=null,touch=null,can=null,carry=null'],
 ['a.prevChair=a.chair;a.stamp=step\n','a.prevChair=a.chair;a.stamp=step\n    if(food?.hold(a,time))continue\n'],
 ['   if(audit)check()\n','   food?.tick(time)\n   if(audit)check()\n'],
 ['\n init()\n return {frames','\n init()\n food?.start({frames,active,roster,go,stop,make,rackLine,queue,release,leaveChair})\n return {frames']],
'lab/people/src/motion.js':[
 ['let v=links[i];if(mark[v]===stamp)continue','let v=links[i];if(mark[v]===stamp||n.shut&&n.shut[v])continue'],
 ['if(field[v]>=field[u])continue','if(field[v]>=field[u]||n.shut&&n.shut[v])continue']],
'lab/people/src/shader.js':[
 [' bool hidden=(id==11.',' #ifdef NOTRAY\n if(id==13.||id==22.||id==23.||(id==14.||id==15.)&&(prop==1.||meal)){gl_Position=vec4(2.,2.,2.,1.);return;}\n #endif\n bool hidden=(id==11.']],
'lab/people/src/people.js':[
 ['props=null,floorName=null}={}){\n','props=null,floorName=null,foods=null}={}){\n NOTRAY6=!!foods\n'],
 ["function createEngine(T,D,P","let NOTRAY6=false\nfunction createEngine(T,D,P"],
 [' let floor=Object.keys(P.floors)[0]'," const hall=foods?createFoodhall(D,P,{ground,female:a=>(bodies||[])[a.face6]==='F'}):null\n let floor=Object.keys(P.floors)[0]"],
 ['can:s=>!view||view.can(s),carry}','can:s=>!view||view.can(s),carry,food:hall}'],
 ['props.ground=ground};','props.ground=ground};if(foods)scene.add(foods.mesh);'],
 ['   sim.advance(dt,floor)\n','   sim.advance(dt,floor);hall?.hands(sim.clock)\n'],
 ['   const prep=performance.now()-begin',"   if(hall){foods.begin(focal,projection);const q=hall.draw(foods,ordered,batch.matrices,sim.clock,ROW);info.triangles+=q.triangles;info.calls+=q.calls;info.foods=q.props}\n   const prep=performance.now()-begin"],
 ['loaded:Promise.all([batch.loaded,props?.loaded])','hall,loaded:Promise.all([batch.loaded,props?.loaded,foods?.loaded])'],
 ['props?.dispose();','props?.dispose();foods?.dispose();']],
'lab/people/src/game.js':[
 ["a.role==='server'?['cinema']","a.role==='server'||a.role==='cash'&&a.station?.food?['cinema']"],
 ['lift:cars(key),',"foods:key==='B1'&&G.FOODS6_DATA&&flags.get('food')!=='0'?createFoods6(T,G.FOODS6_DATA,{linear:key!=='B1'}):null,lift:cars(key),"],
 ['live.shelves(u,()=>G.B5?.resize())',"live.shelves(u,()=>G.B5?.resize());if(live.hall){const M=G.Moved26||(G.Moved26={ids:new Set(),rev:0}),ids=G.FOODS6_DATA.items.chair.ids,out=live.dispose;for(const i of ids)M.ids.add(i);M.rev++;G.B5.resize();live.dispose=()=>{for(const i of ids)M.ids.delete(i);M.rev++;out()}}"]],
'tools/people_build.cjs':[
 ["m.defines.NOTOTE=1;","m.defines.NOTOTE=1;if(NOTRAY6)m.defines.NOTRAY=1;"],
 ["reach=plain('reach'),touch=plain('touch')","reach=plain('reach'),touch=plain('touch')+'\\n'+plain('foods6')+'\\n'+plain('foodhall')"],
 ["fs.copyFileSync(path.join(root,'lab/people/props/props6_data.js'),pk('people-props.js'))","fs.copyFileSync(path.join(root,'lab/people/props/props6_data.js'),pk('people-props.js'));fs.copyFileSync(path.join(root,'lab/people/props/foods6_data.js'),pk('people-food.js'))"]],
'lab/gpt/a26/index.html':[
 ["PACK26.people6='","PACK26['people-food']='f1';PACK26.people6='f1"],
 [",'people6','people-'+key,",",'people6',...(key==='B1'?['people-food']:[]),'people-'+key,"]]}
let n=0;for(const [f,L] of Object.entries(E)){const p=path.join(root,f);let s=fs.readFileSync(p,'utf8');for(const [a,b] of L){if(s.includes(b)&&!a.includes(b))continue;const k=s.split(a).length-1;if(k!==1)throw Error(f+' 줄이 바뀜('+k+'): '+a.slice(0,70));s=s.replace(a,()=>b);n++}if(!dry)fs.writeFileSync(p,s)}
console.log(dry?'넣을 수 있음':'넣음',n,'줄')
