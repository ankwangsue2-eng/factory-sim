#!/usr/bin/env node
/* 백화점 a26 묶음 번호표(packs/versions.js) — 폰이 "내용이 바뀐 파일만" 새로 받게(12/26).
   번호 = 파일 내용의 git 해시 앞 8자리. index.html 은 이 표만 읽음 → 번호를 손으로 적지 않음.
     node tools/packs_stamp.cjs            표를 새로 씀(packs 안 파일을 고치거나 합친 뒤, 커밋 전에)
     node tools/packs_stamp.cjs --정리      합칠 때 딸려 온 옛 번호 줄(PACK26…)을 index.html 에서 지우고, 번호 줄뿐인 부딪힌 자리를 풀고, 표를 새로 씀
     node tools/packs_stamp.cjs --검사      표가 지금 파일과 맞나(틀리면 끝값 1). --검사 --커밋 은 HEAD 에 담긴 것끼리 견줌
   표가 합칠 때 부딪히면 고르지 말고 이 도구를 다시 돌리면 됨. 새 줄은 '파일 하나 = 한 줄'이라 보통 저절로 합쳐짐(.gitattributes 의 union). */
const fs=require('fs'),path=require('path'),{createHash}=require('crypto'),{execFileSync}=require('child_process')
const ROOT=path.resolve(__dirname,'..'),A='lab/gpt/a26',P=A+'/packs',OUT='versions.js'
const skip=f=>f===OUT||f.split('/').some(x=>x.startsWith('.'))
const git=(...a)=>execFileSync('git',['-c','core.quotepath=off',...a],{cwd:ROOT,encoding:'utf8',maxBuffer:1<<28})
const sort=o=>Object.fromEntries(Object.keys(o).sort((a,b)=>a<b?-1:a>b?1:0).map(k=>[k,o[k]]))
function scan(){ // 작업 폴더의 파일
 const o={},walk=d=>{for(const e of fs.readdirSync(path.join(ROOT,P,d),{withFileTypes:true})){const f=d?d+'/'+e.name:e.name;if(skip(f))continue;if(e.isDirectory())walk(f);else{const b=fs.readFileSync(path.join(ROOT,P,f));o[f.normalize('NFC')]=createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex').slice(0,8)}}}
 walk('');return sort(o)
}
function committed(){ // HEAD 에 담긴 파일(같은 해시라 내용은 안 읽음)
 const o={};for(const l of git('ls-tree','-r','-z','HEAD','--',P+'/').split('\0')){const m=l.match(/^\d+ blob ([0-9a-f]+)\t(.*)$/s);if(!m)continue;const f=m[2].slice(P.length+1);if(!skip(f))o[f.normalize('NFC')]=m[1].slice(0,8)}return sort(o)
}
const text=o=>'/* 만들어지는 파일 — 손으로 고치지 마세요. 부딪히면 node tools/packs_stamp.cjs */\nglobalThis.PACKV={\n'+Object.entries(o).map(([k,v])=>JSON.stringify(k)+':"'+v+'",\n').join('')+'}\n'
const OLD=/^\s*(?:(?:PACK26[.\[]|Object\.assign\(PACK26,)|for\((?:const \w+ of|let \w+=)[^\n]*?\)(?:if\(PACK26\[\w+\]\))?PACK26\[|if\(streetOn26\)for\(const k of \[[^\]]*\]\)PACK26\[)/ // 줄 전체가 번호뿐인 줄의 앞머리
function pure(l){ // 번호 말고 다른 일도 하는 줄은 안 지움
 if(!OLD.test(l))return false
 let s=l.replace(/\/\*.*?\*\//g,'').replace(/'[^'\n]*'|"[^"\n]*"/g,"''").trim()
 s=s.replace(/Array\.from\(\{length:\d+\},\(_,i\)=>[^)]*\)[^)]*\)/g,'x').replace(/\.map\(n=>[^)]*\)/g,'').replace(/packV26\([^()]*\)|\(PACK26\[\w+\]\|\|''\)/g,'x')
 return s.split(';').every(p=>!p.trim()||/^(?:if\(streetOn26\))?(?:for\((?:const \w+ of|let \w+=\d+)?[^()]*\))?(?:if\(PACK26\[\w+\]\))?PACK26(?:\.\w+|\[[^\]]*\])\+?=[^()]*$/.test(p.trim())||/^(?:for\(let \w+=\d+|\w+<\d+|\w+\+\+\)PACK26\[[^\]]*\]\+?=[^()]*)$/.test(p.trim())||/^Object\.assign\(PACK26,\{[^()]*\}\)$/.test(p.trim())||/^(?:PACK26(?:\.\w+|\[[^\]]*\])=)+[^()]*$/.test(p.trim()))
}
const trim=l=>l.replace(/^(const PEOPLE26=new Set\(.*?:\[\]\));(?:PACK26|for\(const k of ).*$/,'$1') // 층 목록 줄 뒤에 붙던 번호
function leftover(s){const out=[];s.split('\n').forEach((l,i)=>{if(pure(l)||trim(l)!==l)out.push(i+1)});return out}
const PL=/^(const PEOPLE26=new Set\(.*?\?\[)([^\]]*)(\]:\[\]\).*)$/m
function floors(x,y){ // 사람 있는 층 목록만 다르면 두 목록을 더함
 const a=x.match(PL),b=y.match(PL);if(!a||!b||a[1]!==b[1]||a[3]!==b[3])return[x,y]
 const all=[...new Set([...a[2].split(','),...b[2].split(',')].map(t=>t.trim()).filter(Boolean))].join(','),f=t=>t.replace(PL,(_,p,m,q)=>p+all+q);return[f(x),f(y)]
}
function clean(){
 const f=path.join(ROOT,A,'index.html');let s=fs.readFileSync(f,'utf8'),n=0,h=0
 const wipe=t=>t.split('\n').flatMap(l=>{const k=trim(l);if(k!==l)n++;if(pure(l)){n++;return[]}return[k]}).join('\n')
 s=s.replace(/^<<<<<<< [^\n]*\n([\s\S]*?)(?:^\|{7}[^\n]*\n[\s\S]*?)?^=======\n([\s\S]*?)^>>>>>>> [^\n]*\n/gm,(all,a,b)=>{let x=wipe(a),y=wipe(b);[x,y]=floors(x,y);if(!x.trim()||!y.trim()||x===y){h++;return x.trim()?x:y}return all})
 s=wipe(s);fs.writeFileSync(f,s);console.log(`옛 번호 줄 ${n}개 지움 · 번호뿐이던 부딪힌 자리 ${h}곳 풀림`)
 if(/^<{7} /m.test(s)){console.log('!! 번호 말고 다른 것도 부딪힌 자리가 남음 — 손으로 풀 것');process.exitCode=1}
}
function read(src){ // 표를 읽음. 겹친 줄(union 으로 합쳐진 것)도 셈
 const o={};let dup=0;for(const m of src.matchAll(/^("(?:[^"\\]|\\.)*"):"([0-9a-f]{8})",$/gm)){const k=JSON.parse(m[1]);if(k in o)dup++;o[k]=m[2]}return{o,dup}
}
module.exports={scan,committed,read,leftover,pure,OUT,P,A,ROOT}
if(require.main===module){
 const a=process.argv.slice(2),out=path.join(ROOT,P,OUT)
 if(a.includes('--검사')){
  const head=a.includes('--커밋'),want=head?committed():scan()
  let src='',page;try{src=head?git('show','HEAD:'+P+'/'+OUT):fs.readFileSync(out,'utf8')}catch{}
  page=head?git('show','HEAD:'+A+'/index.html'):fs.readFileSync(path.join(ROOT,A,'index.html'),'utf8')
  const {o,dup}=read(src),bad=[];for(const k in want)if(!o[k])bad.push('표에 없음 '+k);else if(o[k]!==want[k])bad.push('내용이 바뀜 '+k);for(const k in o)if(!want[k])bad.push('파일이 없음 '+k)
  if(!src)bad.unshift('번호표가 없음');if(dup)bad.push(`두 번 적힌 줄 ${dup}개`)
  if(/^\s*const PACK26\s*=/m.test(page))bad.push('index.html 에 옛 번호표(const PACK26=…)가 되살아남')
  const left=leftover(page);if(left.length)console.log(`주의: 옛 번호 줄 ${left.length}개가 남음(안 쓰임) — ${left.slice(0,6).join(', ')}번째 줄. node tools/packs_stamp.cjs --정리`)
  if(bad.length){console.log('불일치: '+bad.slice(0,8).join(' / ')+(bad.length>8?` 밖에 ${bad.length-8}개`:'')+'\n→ node tools/packs_stamp.cjs 를 돌리고 커밋');process.exit(1)}
  console.log(`번호표 맞음 · 파일 ${Object.keys(o).length}개`)
 }else{
  if(a.includes('--정리'))clean()
  const o=scan(),t=text(o);let was='';try{was=fs.readFileSync(out,'utf8')}catch{}
  const w=read(was).o,ch=Object.keys(o).filter(k=>w[k]!==o[k])
  if(was!==t)fs.writeFileSync(out,t)
  console.log(`번호표 파일 ${Object.keys(o).length}개 · 바뀐 것 ${ch.length}개`+(ch.length&&ch.length<30?': '+ch.join(' '):''))
 }
}
