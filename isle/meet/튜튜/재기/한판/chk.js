// 글 속 붙일 줄 맞대기: ```js 있던 글 ``` ```js 바꿀 글 ``` 짝마다 그 파일에 한 번 있고 바꾼 뒤 문법이 맞는지. node chk.js 글.md
const fs=require('fs'),vm=require('vm'),D='/home/user/isle_24/isle/js/',t=fs.readFileSync(process.argv[2],'utf8'),F={};let n=0;
for(const m of t.matchAll(/`([a-z_]+\.js):(\d+)` 있던 글\n```js\n([\s\S]*?)\n```\n바꿀 글\n```js\n([\s\S]*?)\n```/g)){const [,f,l,a,b]=m,c=F[f]||fs.readFileSync(D+f,'utf8'),k=c.split(a).length-1;if(k!==1)throw new Error(f+' '+k+'번');const L=fs.readFileSync(D+f,'utf8').split(a)[0].split('\n').length;if(L!==+l)throw new Error(f+' 줄 '+l+' 아니고 '+L);F[f]=c.replace(a,()=>b);new vm.Script(F[f]);n++;}
console.log('붙일 짝',n,'모두 한 번, 줄 맞음, 문법 맞음',Object.keys(F).join(' '));if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(F));
