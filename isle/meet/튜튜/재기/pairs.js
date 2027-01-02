// node pairs.js <src> <글.md>... : 글의 "있던 글/바꿀 글" 짝을 뽑아 한 번씩만 있는지, 줄 번호, 모두 함께 바꾼 뒤 문법을 봄. --out 이면 바꾼 파일을 만듦
const fs=require('fs'),vm=require('vm');const a=process.argv.slice(2),src=a[0],mds=a.slice(1).filter(x=>!x.startsWith('--')),out=(a.find(x=>x.startsWith('--out='))||'').slice(6);const F={},n0={};let bad=0,n=0;
const rd=f=>{if(F[f]==null){F[f]=fs.readFileSync(src+'/'+(f.endsWith('.js')?'js/':'')+f,'utf8');n0[f]=F[f];}return F[f];};
for(const m of mds){const t=fs.readFileSync(m,'utf8');const re=/`([a-z_0-9]+\.(?:js|css|html))(?::(\d+))?`[^`]*?있던 글:?\s*```\w*\n([\s\S]*?)\n```\s*바꿀 글:?\s*```\w*\n([\s\S]*?)\n```/g;let x;while(x=re.exec(t)){const [,f,ln,o,w]=x;n++;const c=rd(f),k=c.split(o).length-1,at=n0[f].split(o)[0].split('\n').length;if(k!==1||(ln&&+ln!==at&&!(n0[f].split(o).length-1===0))){bad++;console.log('문제',m.split('/').pop(),f,ln,'있는 수',k,'진짜 줄',at);}F[f]=c.replace(o,()=>w);}}
for(const f in F)if(f.endsWith('.js'))try{new vm.Script(F[f],{filename:f});}catch(e){bad++;console.log('문법',f,e.message);}
console.log('짝',n,'파일',Object.keys(F).length,'문제',bad);if(out){fs.mkdirSync(out,{recursive:true});for(const f in F)fs.writeFileSync(out+'/'+f,F[f]);}
