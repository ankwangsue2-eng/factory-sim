// 틱 구간 재기(dept_ai_bldg.js의 G.__AIP.mark 지점) — node -r 로 붙임. 엔진은 G.__AIP가 없으면 아무 일 안 함
const {performance}=require('perf_hooks');let last=0,cur=null;let tk={};const cnt={};
global.__AIP={mark(k){const t=performance.now();if(k==='0')tk={};if(cur!=null)tk[cur]=(tk[cur]||0)+(t-last);cur=k;last=t},end(){const t=performance.now();if(cur!=null)tk[cur]=(tk[cur]||0)+(t-last);cur=null;return tk},spike(d){let b=null,bv=0;for(const k in tk)if(tk[k]>bv){bv=tk[k];b=k}cnt[b]=(cnt[b]||0)+1;if(process.env.SPV)console.log('SPIKE',d.toFixed(1),JSON.stringify(Object.fromEntries(Object.entries(tk).map(([k,v])=>[k,+v.toFixed(1)]))))}};
process.on('exit',()=>console.log('튄 틱(>2 ms) 가장 큰 구간:',JSON.stringify(cnt)));
