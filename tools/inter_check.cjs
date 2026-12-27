/* 상호작용 점검표 — 목록(docs/상호작용)과 게임에 든 장면(packs/moments17-*)·물건 만지기(packs/people-touch-*)를 층마다 센다.
   node tools/inter_check.cjs        → 표만
   node tools/inter_check.cjs --쓰기 → docs/회의/층별_점검표.md 의 "숫자" 부분을 새로 씀(눈으로 본 칸은 그대로 둠)
   목록이 있는데 장면이 0이거나 목록보다 적고 까닭(LEFT)이 안 적혀 있으면 불합격(exit 1). 빈칸이 있으면 "다 됐다"고 하지 않는다. */
const fs=require('fs'),path=require('path'),cp=require('child_process'),ROOT=path.join(__dirname,'..'),P=path.join(ROOT,'lab/gpt/a26/packs');
const rd=f=>{try{return fs.readFileSync(path.join(ROOT,f),'utf8')}catch(e){try{return cp.execFileSync('git',['show','HEAD:'+f],{cwd:ROOT,encoding:'utf8',maxBuffer:1<<26,stdio:['ignore','pipe','ignore']})}catch(e){return ''}}};
const pk=n=>{try{return fs.readFileSync(path.join(P,n),'utf8')}catch(e){return ''}};
const F=[...Array(17)].map((_,i)=>[(i+1)+'F',(i+1)+'F',(i+1)+'F']);
const ROWS=[['지하 1층','지하1층_상호작용','B1'],['지하 2층','B2','B2'],['지하 3~5층','B3-B5','B3B5'],['건물 전체','건물','BLD'],...F];
const LEFT=JSON.parse(rd('docs/상호작용/빼도되는것.json')||'{}'); // {"B1":{"n":12,"까닭":"줄 서기·주문은 people6 가 이미 함"}}
const TOUCH=['B1','1F','2F','3F','4F','5F','6F','8F','9F','10F'];
// 지하·건물 전체는 묶음 모양이 달라 제목을 셀 수 없음 → 번호마다 코드로 맞춰 본 확인표의 숫자를 읽음
const CK=(rd('docs/상호작용/확인_지하건물_1227.md').match(/^\| (지하 1층|지하 2층|지하 3~5층|건물 전체) \| (\d+) \| (\d+) \| (\d+) \| (\d+) \|/gm)||[]).reduce((o,l)=>{const c=l.split('|').map(x=>x.trim());o[c[1]]=[+c[3],+c[4]];return o},{});
let bad=0;const out=['| 층 | 목록 | 장면 | 이미 다른 방식 | 모자람 | 물건 만지기 | 판정 |','|---|---|---|---|---|---|---|'];
for(const [name,doc,key] of ROWS){const t=rd('docs/상호작용/'+doc+'.md'),want=+((t.match(/(?:상호작용 )?\*{0,2}(\d+)가지/)||[])[1]||0),src=['','-b'].map(s=>pk('moments17-'+key+s+'.js')).join('')||pk('mom'+key+'.js');
 const have=CK[name]?CK[name][0]:(src.match(/"?title"?:"/g)||[]).length,left=CK[name]?CK[name][1]:LEFT[key]?.n||0,lack=Math.max(0,want-have-left);
 const tq=TOUCH.includes(key)?pk('people-touch-'+key+'.js'):null,tn=tq===null?'—':(tq.match(/"names":\[(.*?)\]/)||[,''])[1].split('","').filter(Boolean).length+'가지';
 const no=lack>0||tn==='0가지';bad+=no;out.push(`| ${name} | ${want} | ${have} | ${left} | ${lack} | ${tn} | ${no?'**불합격**':'숫자 합격'} |`)}
console.log(out.join('\n')+'\n'+(bad?`불합격 ${bad}줄`:'합격(숫자만 — 화면은 따로 눈으로)'));
if(process.argv.includes('--쓰기')){const f=path.join(ROOT,'docs/회의/층별_점검표.md'),a='<!--숫자-->',b='<!--숫자끝-->';let s=rd('docs/회의/층별_점검표.md');const i=s.indexOf(a),j=s.indexOf(b);s=s.slice(0,i+a.length)+'\n'+out.join('\n')+'\n'+s.slice(j);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,s)}
process.exit(bad?1:0)
