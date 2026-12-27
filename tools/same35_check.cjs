/* 정밀 모드(same35.js)가 묶음을 읽을 때 바꿔 끼우는 줄이 지금 묶음과 맞나 — 안 맞으면 그 묶음이 폰에서 아예 안 열림(12/27 plaza). 합칠 때마다 돌림 */
const fs=require('fs'),path=require('path'),A=path.join(__dirname,'../lab/gpt/a26/packs');globalThis.window=globalThis;let bad=0
let s=fs.readFileSync(path.join(A,'same35.js'),'utf8');s=s.replace(/G\.Same35=\{/,'G.__edits=edits;G.Same35={');new Function(s)();
for(const k of Object.keys(globalThis.__edits||{})){let L;try{L=fs.readFileSync(path.join(A,k+'.js'),'utf8').replace(/\r\n?/g,'\n').split('\n')}catch(e){console.log('파일 없음',k);continue}
 const st=globalThis.__edits[k];for(let n=st.length-1;n>=0;n--){const [line,ex,nx]=st[n],m=i=>ex.every((v,j)=>L[i+j]===v);let pos=line-1;if(!m(pos)){const h=[];for(let i=0;i<L.length;i++)if(m(i))h.push(i);if(h.length!==1){bad++;console.log('안 맞음',k,line,'찾은 곳',h.length,JSON.stringify(ex).slice(0,900));continue}pos=h[0]}L.splice(pos,ex.length,...nx)}
 try{new Function(L.join('\n'))}catch(e){if(!/import|export|await/.test(e.message)){bad++;console.log('바꾼 뒤 문법 오류',k,e.message)}}}
console.log(bad?'불합격 '+bad:'정밀 모드 줄 합격');process.exit(bad?1:0)
