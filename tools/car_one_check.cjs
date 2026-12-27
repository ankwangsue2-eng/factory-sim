// 차 모형은 정밀 한 가지뿐인가(광수 12/27 10:23 "깨져서 보이고 확대 구간별로 일정하지 않음"): node tools/car_one_check.cjs
// 줄인 모형 파일이나 확대에 따라 모형을 고르는 코드가 돌아오면 불합격
const fs=require('fs'),path=require('path'),P=path.resolve(__dirname,'../lab/gpt/a26/packs'),bad=[],rd=f=>fs.readFileSync(P+'/'+f,'utf8')
for(const f of fs.readdirSync(P+'/cars26'))if(!/^(base|drive|fine|hide|work27|near-\w+)\.bin$/.test(f))bad.push('모르는 차 자료 '+f)
for(const [f,L] of Object.entries({'cars26.js':['midSet','texelFetch(m2','texelFetch(m3','AVG[','streetNear',"gz('mid')",'detail33'],'streetView.js':['levels[1]','levels[2]','stream.lay','loadStreet','budget'],'journey33View.js':['near33','levels[1]','levels[2]']}))for(const w of L)if(rd(f).includes(w))bad.push(f+' 에 '+w)
if(!/RoadPerf36\.attach\(st,await everyNear\(\),head\)/.test(rd('cars26.js')))bad.push('바깥 차가 정밀 모형 한 벌을 안 씀')
if(!/RoadPerf36\.service\(st,pass,list\)/.test(rd('yard39.js'))||rd('yard39.js').includes('G.SameCars33')||rd('streetView.js').includes('SameCars33.load'))bad.push('타고 내리는 차가 세운 차와 다른 모형 표를 씀')
if(!/const lod=0\n/.test(rd('parking.js')))bad.push('발렛 고급차가 정밀 고정이 아님')
console.log(bad.length?'불합격\n '+bad.join('\n '):'합격: 차는 어느 확대에서나 정밀 모형 하나');process.exit(bad.length?1:0)
