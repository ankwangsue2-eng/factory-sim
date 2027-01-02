// node --expose-internals merge.js <js 폴더>
const ac=require('internal/deps/acorn/acorn/dist/acorn'),fs=require('fs'),p=require('path'),dir=process.argv[2];
let R=[];for(const i of[1,2,3])for(const l of fs.readFileSync(`easy/o${i}.jsonl`,'utf8').trim().split('\n'))R.push(JSON.parse(l));
const drop=[['people.js','밀수꾼 배'],['people.js','포로 {P을}'],['people.js','장부의 한 줄이'],['world.js','왕이나 의회'],['outside.js','화물선'],['names.js','[외교]에서 친한 나라에 청해요'],['quest.js','섬 모임의 이웃 몫'],['ui.js','흐름이 잠시']];
const set={'people.js|약탈꾼 막기':'강도들 막기','battle.js|상대 병과가 까다로움':'상대에게 약함','scout_ui.js|참일 확률 {}%':'진짜 {}%','tip_lines.js|훈련·방어·공격을 정해요':'훈련·막기·공격을 정해요','paths_ui.js|이 마을 방어':'이 마을 막기'};
R=R.filter(r=>!drop.some(d=>d[0]===r.f&&d[1]===r.old));for(const r of R){const k=r.f+'|'+r.old;if(set[k])r.new=set[k];}
// 글자열과 정규식 모으기
const Lit=[],Re=[];for(const f of fs.readdirSync(dir).filter(f=>/\.js$/.test(f))){const c=fs.readFileSync(p.join(dir,f),'utf8'),H=/[가-힣]/;const t=ac.parse(c,{ecmaVersion:'latest',locations:true});
 const w=(n,pa)=>{if(!n||typeof n.type!=='string')return;const L=n.loc.start.line;if(n.type==='Literal'&&n.regex){if(H.test(n.regex.pattern)&&/[가-힣]{2,}/.test(n.regex.pattern))Re.push({f,l:L,s:n.regex.pattern,r:new RegExp(n.regex.pattern,n.regex.flags.replace('g',''))});}
  else if(n.type==='Literal'&&typeof n.value==='string'&&H.test(n.value)){const cmp=pa&&(pa.type==='BinaryExpression'&&/==/.test(pa.operator)||pa.type==='Property'&&pa.key===n||pa.type==='CallExpression'&&pa.callee.property&&/^(includes|indexOf|startsWith|endsWith|split|replace)$/.test(pa.callee.property.name));Lit.push({f,l:L,s:n.value.replace(/\s*\n\s*/g,'⏎'),cmp});}
  else if(n.type==='TemplateLiteral')Lit.push({f,l:L,s:n.quasis.map((q,i)=>q.value.cooked+(i<n.expressions.length?'{}':'')).join('').replace(/\s*\n\s*/g,'⏎')});
  if(n.type==='Property'&&!n.computed&&n.key.type==='Identifier'&&H.test(n.key.name))Lit.push({f,l:n.key.loc.start.line,s:n.key.name,cmp:true});
  for(const k in n){if(k==='loc'||k==='regex')continue;const v=n[k];if(Array.isArray(v))v.forEach(x=>x&&w(x,n));else if(v&&typeof v==='object')w(v,n);}};w(t,null);}
const out=[],gone=[],seen=new Set();
for(const r of R){const hit=Lit.filter(x=>x.f===r.f&&x.s.includes(r.old));if(!hit.length){gone.push(r);continue;}let L=hit.map(x=>x.l);if(!L.includes(r.l))r.l=L[0];
 if([...r.new].length>[...r.old].length)throw new Error('김 '+r.old);const k=[r.f,r.l,r.old].join('|');if(seen.has(k))continue;seen.add(k);
 const full=hit.find(x=>x.l===r.l).s,nf=full.replace(r.old,()=>r.new);r.more=[...new Set(L.filter(x=>x!==r.l))].filter(x=>!R.some(q=>q.f===r.f&&q.l===x&&q.old===r.old));
 r.re=[...new Set(Re.filter(q=>!/^(calm|words|events_)/.test(q.f)&&q.r.test(full)&&!q.r.test(nf)).map(q=>q.f+':'+q.l))];
 r.cmp=[...new Set(Lit.filter(x=>x.cmp&&full.length>1&&x.s===full).map(x=>x.f+':'+x.l))];
 r.dup=[...r.new].length<=7?[...new Set(Lit.filter(x=>x.s===nf&&!/^events_/.test(x.f)).map(x=>x.f+':'+x.l))].slice(0,3):[];out.push(r);}
fs.writeFileSync('easy/all.json',JSON.stringify(out));console.log(out.length,'gone',gone.map(r=>r.f+r.l+r.old));
for(const r of out)if(r.re.length||r.cmp.length)console.log('!',r.f,r.l,r.old,'→',r.new,'| 정규식',r.re.join(),'| 견줌',r.cmp.join());
console.log('--- dup');for(const r of out)if(r.dup.length)console.log(r.f,r.l,r.old,'→',r.new,r.dup.join());
console.log('--- more');console.log(out.filter(r=>r.more.length).map(r=>`${r.f}:${r.l} ${r.old} +${r.more}`).join('\n'));
