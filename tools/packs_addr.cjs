#!/usr/bin/env node
/* 백화점 a26 이 부르는 packs 주소를 화면 코드에서 그대로 꺼내 계산(브라우저 없이).
     node tools/packs_addr.cjs <전> [<뒤>] [--표]     전·뒤 = 커밋 이름 또는 index.html 파일. 뒤를 안 쓰면 지금 작업 폴더
   보는 것: ① 번호를 뗀 주소와 받는 순서가 전에서 빠진 것 없나(주소 조건 6가지 × 23곳) ② 뒤가 부르는 파일이 모두 있고 표에 있나 ③ 번호가 그 파일 내용대로인가 */
const fs=require('fs'),path=require('path'),vm=require('vm'),{execFileSync}=require('child_process'),S=require('./packs_stamp.cjs')
const git=(...a)=>execFileSync('git',['-c','core.quotepath=off',...a],{cwd:S.ROOT,encoding:'utf8',maxBuffer:1<<28,stdio:['ignore','pipe','ignore']})
const FLOORS='B5 B4 B3 B2 B1 1F 2F 3F 4F 5F 6F 7F 8F 9F 10F 11F 12F 13F 14F 15F 16F 17F'.split(' ')
const COND=['','?people=1','?cars=1','?people=1&carmove=0','?cars=1&carmove=0','?people=1&cars=1']
function open(at){ // 화면 글, 묶음 글, 파일 목록
 const file=at&&fs.existsSync(at),work=!at||file
 const seen={},get=f=>seen[f]??=(()=>{try{return work?fs.readFileSync(path.join(S.ROOT,S.P,f),'utf8'):git('show',at+':'+S.P+'/'+f)}catch{return ''}})()
 const html=work?fs.readFileSync(file?at:path.join(S.ROOT,S.A,'index.html'),'utf8'):git('show',at+':'+S.A+'/index.html')
 const list=work?S.scan():Object.fromEntries(git('ls-tree','-r','-z',at,'--',S.P+'/').split('\0').filter(Boolean).map(l=>{const m=l.match(/blob (\w+)\t(.*)/s);return[m[2].slice(S.P.length+1).normalize('NFC'),m[1].slice(0,8)]}).filter(([f])=>f!==S.OUT))
 return{html,get,list}
}
function one(s,re,what){const m=s.match(re);if(!m)throw Error('코드에서 못 찾음: '+what);return m[1]}
function run(v,q){ // 한 주소 조건에서 부르는 것 전부
 const {html,get,list}=v,tags=[],ctx={console:{warn(){},log(){}},URL,URLSearchParams,Date:class extends Date{static now(){return 0}},location:{search:q},window:{}}
 const push=h=>{for(const m of h.matchAll(/<script src="([^"]+)"/g)){tags.push(m[1]);if(m[1].startsWith('packs/versions.js'))vm.runInContext(get('versions.js'),ctx)}}
 ctx.document={write:push,baseURI:'http://x/'};vm.createContext(ctx)
 // 머리의 표와 첫 묶음: </style> 뒤부터 AN'S shared startup 앞까지에서 packs 를 부르는 토막만
 const end=html.indexOf("<script>// AN'S shared startup."),i=html.lastIndexOf('</script>',html.search(/<script[^>]*>[^<]*(?:묶음 번호표)|<script src="packs\//))
 {const j=html.indexOf('ANS37=Object'),q=html.lastIndexOf('<script>',j);if(j>0&&q>=0&&q<i){ctx.localStorage={getItem(){return null},setItem(){}};ctx.window.ANS37??=undefined;vm.runInContext('window.location=location;globalThis.window=globalThis',ctx);vm.runInContext(html.slice(q+8,html.indexOf('</script>',j)),ctx)}}/* 기능 켜고 끄는 표(12/27) */
 for(const m of html.slice(i,end).matchAll(/<script(?: src="[^"]+")?>([\s\S]*?)<\/script>/g)){if(m[0].startsWith('<script src='))push(m[0]);else if(/packs/.test(m[1]))vm.runInContext(m[1],ctx)}
 // 옛 번호 줄이 있으면 그것도(옛 판, 또는 합쳐져 들어온 줄)
 const L=html.split('\n'),a=L.findIndex(l=>/^const PEOPLE26=|^const PACK26=/.test(l)),b=L.findIndex(l=>l.startsWith('const Loader18='))
 vm.runInContext(L.slice(a,b).join('\n').replace(/^const /gm,'var '),ctx)
 const E=(code,o={})=>{Object.assign(ctx,o);return vm.runInContext(code,ctx)}
 const js=one(html,/await fetch\(((?:'packs\/'\+k\+'\.js|packPath37\(k\+'\.js'\)\+')\?v='\+packV26\([^)]*\))/,'묶음 받기'),js2=one(html,/node\.src=((?:'packs\/'\+k\+'\.js|packPath37\(k\+'\.js'\)\+')\?v='\+packV26\([^)]*\))/,'묶음 받기 2')
 const J=k=>{const x=E(js,{k});if(E(js2,{k})!==x)throw Error('두 받기 주소가 다름 '+k);return x}
 // 층마다 받는 묶음과 순서
 const p=html.indexOf('const floorPack=cinema?'),r0=html.indexOf('\n return {floorPack,',p),r=r0>0?r0:html.indexOf("await Loader18.run(key,['people'",p),floors={}/* 목록이 floorPacks26 함수로 빠진 판도 읽음 */
 for(const key of FLOORS)floors[key]=E(`(()=>{const key=${JSON.stringify(key)},cinema=/F$/.test(key);${html.slice(p,r)};return['people',...floorPack]})()`).map(J)
 // 대괄호 안에 조건 목록(...(…?['x']:[]))이 들어 있을 수 있어 짝을 맞춰 읽음
 floors['밖']=[...html.matchAll(/Loader18\.(?:run\([^[\n]*?(?=\[)|load\((?=\[|'[^']+'\)))/g)].filter(m=>!m[0].includes('key,')).flatMap(m=>{let i=m.index+m[0].length,d=0,k=i;if(html[i]==="'")k=html.indexOf("'",i+1)+1;else do{if(html[k]==='[')d++;else if(html[k]===']')d--;k++}while(d);return[].concat(E('('+html.slice(i,k)+')',{streetOn26:/[?&]people=1/.test(q||'')}))}).map(J)
 // 코드가 이름을 만들어 부르는 묶음과 그림·자료
 const more={},names=re=>Object.keys(list).filter(f=>re.test(f)),stem=f=>f.replace(/\.[^.]+$/,'')
 more['뒤에 받는 묶음']=names(/^[^/]+\.js$/).map(f=>J(stem(f)))
 const bin=one(html,/return fetch\(('packs\/inside-'[^\n]*?)\)\.then/,'inside 자료'),web=one(html,/TextureLoader\(\)\.load\(('packs\/inside-'[^\n]*?),t=>/,'inside 그림')
 more['밖에서 보이는 실내']=[...names(/^inside-\d+F(-far)?\.bin$/).map(f=>E(bin,{id:f.match(/-(\d+F)/)[1],far:/-far/.test(f)})),...names(/^inside-.*\.webp$/).map(f=>{const id=stem(f).slice(7);return E(web,{id,key:id.replace('-art','')})})]
 more['표지판']=[E(one(html,/img\.src=('packs\/plates11[^\n]*)/,'표지판'))]
 const base='packs/vista26/',vs=one(html,/new URL\(name,base\);url\.searchParams\.set\('v',([^\n]*)\);/,'배경'),vt=one(html,/new URL\(src\.file,base\);url\.searchParams\.set\('v',([^\n]*)\);/,'배경 그림')
 E(get('vista26/config.js'));const c=ctx.ANSVista26Choice;E(get('vista26/'+c.file))
 more['바깥 배경']=[base+'config.js?v='+E(vs,{name:'config.js',revision:0}),base+c.file+'?v='+E(vs,{name:c.file,revision:c.revision}),...Object.values(ctx.ANSVista26Pack.textures).map(src=>base+src.file+'?v='+E(vt,{src,revision:c.revision}))]
 const P=(f,re,vars)=>{const s=get(f);if(!s)return[];const x=one(s,re,f);return vars.map(o=>E(x,o))}
 more['간판 그림']=[...P('boards26.js',/\.src=('packs\/boards26\/'\+f\+[^;\n]*);/,names(/^boards26\//).map(f=>({f:stem(f).slice(9)}))),...P('retail-upper.js',/\.src=('packs\/boards26\/'\+file\+[^\n]*)\n/,['G11','G12'].map(file=>({file})))]
 more['16층 직원 그림']=P('floor-16F.js',/book04\.src=('packs\/crew16-04[^\n]*)\n/,[{}])
 more['보이는 면 표']=P('wide28.js',/\?fetch\(('packs\/see-'[^\n]*?)\)\.then/,names(/^see-/).map(f=>({level:+f.match(/\d+/)[0]})))
 more['차 자료']=P('cars26.js',/await fetch\(('packs\/cars26\/'[^\n]*?)\);if/,names(/^cars26\//).map(f=>({n:stem(f).slice(7),V:'5'})))
 more['거리 손님']=P('streetFoot.js',/(?:await fetch\(|const url=)('packs\/streetBody[^\n]*?\))\)?\s*\n/,[{}])
 // 글자로 그대로 적힌 주소(번호 없는 것 포함)
 if(!v.lit){const lit=v.lit=new Set(),from=html.indexOf("<script>// AN'S shared startup.");for(const t of [html.slice(from),...names(/\.js$/).map(get)])for(let i=t.indexOf('packs/');i>=0;i=t.indexOf('packs/',i+6)){if(!/["'`]/.test(t[i-1]))continue;const m=t.slice(i,i+160).match(/^packs\/[^"'`?\s+$]+\.(?:webp|bin|jpg|json|js|woff2)(?=["'`?])/);if(m)lit.add(m[0])}}
 more['글자로 적힌 주소']=[...v.lit].filter(x=>!/^packs\/(plates11|crew16|streetBody|versions)/.test(x)).sort()
 return{first:tags,floors,more}
}
// 일부러 앞으로 옮긴 묶음: 이름 → [이제 그 앞에 서도 되는 묶음들, 까닭]. 여기 적힌 짝만 순서가 바뀌어도 됨(12/28). 늘릴 때는 옮긴 묶음이 읽힐 때 그 묶음들을 안 쓰는지 볼 것
const MOVED={
 'people-body.js':['cars26.js yard38.js street.js streetView.js people6.js streetFoot.js','몸 자료(값 하나만 넣음). 거리 사람도 옷장·얼굴표를 같이 쓰게 거리보다 먼저 받음(12/27 merge40)'],
 'audit36/01-hours.js':['glass26.js gates26.js escalator26.js sign26.js','영업시간. 뒤에 생긴 audit36~39 가 한 줄로 이어 읽어서 앞으로 옮김, 유리·문·에스컬·안내판을 안 씀(12/27 merge39)'],
 'audit36/02-family.js':['glass26.js gates26.js escalator26.js sign26.js','위와 같음'],
}
// 순서가 뒤바뀐 짝. 같은 묶음을 두 번 부르면 처음 것만 진짜로 읽힘(Loader18 의 memo) → 처음 나온 자리끼리 견줌
function swapped(a,b){
 const x=[...new Set(a)].filter(f=>b.includes(f)).map(f=>f.replace(/^packs\//,'')),at=new Map([...new Set(b)].map((f,i)=>[f.replace(/^packs\//,''),i])),out=[]
 for(let i=0;i<x.length;i++)for(let j=i+1;j<x.length;j++)if(at.get(x[i])>at.get(x[j])&&!MOVED[x[j]]?.[0].split(' ').includes(x[i]))out.push(x[j]+' 이(가) '+x[i]+' 앞으로 감')
 return out
}
const bare=u=>u.replace(/\?.*$/,'').normalize('NFC')
if(require.main===module){
 const av=process.argv.slice(2),args=av.filter(x=>!x.startsWith('--')),show=av.includes('--표'),A=args[0]&&open(args[0]),B=open(args[1]);let bad=0
 const X=t=>{bad++;if(bad<20)console.log('X '+t)}
 const rows={}
 for(const q of COND){
  const n=run(B,q),o=A&&run(A,q),flat=v=>({['맨 처음 묶음']:v.first.filter(x=>!x.startsWith('packs/versions.js')),...Object.fromEntries(Object.entries(v.floors).map(([k,x])=>['층 '+k,x])),...v.more}),N=flat(n),O=o&&flat(o)
  for(const k in N){
   for(const u of N[k]){const f=bare(u);if(!f.startsWith('packs/'))continue;const w=f.slice(6),v=u.match(/\?v=(.*)$/)?.[1]
    if(!B.list[w])X(`없는 파일을 부름 ${q||'(없음)'} ${k}: ${f}`)
    else if(v&&w!=='vista26/config.js'&&v!==B.list[w])X(`번호가 내용과 다름 ${k}: ${u} ≠ ${B.list[w]}`)}
   if(!O)continue
   const a=(O[k]||[]).map(bare),b=N[k].map(bare),miss=a.filter(x=>!b.includes(x)),add=b.filter(x=>!a.includes(x)),same=a.join()===b.join(),turn=same?[]:swapped(a,b)
   if(miss.length)X(`빠짐 ${q||'(없음)'} ${k}: ${miss.slice(0,5).join(' ')}`);else if(turn.length)X(`순서가 다름 ${q||'(없음)'} ${k}: ${turn.slice(0,3).join(', ')}`)
   if(add.length&&!show)console.log(`더함 ${q||'(없음)'} ${k}: ${add.slice(0,5).join(' ')}`)
   ;(rows[k]??=[]).push(same?a.length+'=':`${a.length}→${b.length}`)
  }
 }
 if(show&&A){console.log('부르는 곳 | '+COND.map(q=>q||'(없음)').join(' | ')+'   ("="는 번호를 뗀 주소와 순서가 똑같음)');for(const k in rows)console.log(k+' | '+rows[k].join(' | '))}
 console.log(bad?`불합격 ${bad}건`:'합격: 빠진 묶음 없음');process.exit(bad?1:0)
}
