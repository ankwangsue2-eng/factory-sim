// node --expose-internals ext.js <js 폴더> → 파일\t줄\t글  (주석 빼고, 한글이 든 글자열만)
const ac=require('internal/deps/acorn/acorn/dist/acorn'),fs=require('fs'),p=require('path'),dir=process.argv[2];
for(const f of fs.readdirSync(dir).filter(f=>/\.js$/.test(f)&&!/^events_(data|duet|words)/.test(f))){const c=fs.readFileSync(p.join(dir,f),'utf8');const t=ac.parse(c,{ecmaVersion:'latest',locations:true});const H=/[가-힣]/;
 const out=(n,s)=>{if(H.test(s))console.log([f,n.loc.start.line,s.replace(/\s*\n\s*/g,'⏎').replace(/\t/g,' ')].join('\t'));};
 const walk=(n)=>{if(!n||typeof n.type!=='string')return;if(n.type==='Literal'&&typeof n.value==='string')out(n,n.value);if(n.type==='TemplateLiteral'){out(n,n.quasis.map((q,i)=>q.value.cooked+(i<n.expressions.length?'{}':'')).join(''));}
  for(const k in n){if(k==='loc'||k==='regex')continue;const v=n[k];if(Array.isArray(v))v.forEach(x=>x&&walk(x));else if(v&&typeof v==='object')walk(v);}};walk(t);}
