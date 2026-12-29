// 깃허브 페이지처럼 주는 시험 서버(HTTP/2 · gzip · 10분 저장): node tools/pages_like.cjs <폴더> <포트>   크롬은 --ignore-certificate-errors
const h2=require('http2'),fs=require('fs'),path=require('path'),z=require('zlib'),os=require('os'),{execFileSync}=require('child_process')
const root=path.resolve(process.argv[2]||'lab/gpt'),port=+process.argv[3]||8993,dir=path.join(os.tmpdir(),'pages_like');fs.mkdirSync(dir,{recursive:true})
const K=dir+'/k.pem',C=dir+'/c.pem';if(!fs.existsSync(C))execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-keyout',K,'-out',C,'-days','30','-subj','/CN=localhost'],{stdio:'ignore'})
const T={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp4':'video/mp4','.svg':'image/svg+xml','.woff2':'font/woff2','.wasm':'application/wasm','.txt':'text/plain; charset=utf-8'},zip=new Set(['.html','.js','.json','.css','.svg','.wasm','.txt'])
h2.createSecureServer({key:fs.readFileSync(K),cert:fs.readFileSync(C),allowHTTP1:true},(q,s)=>{
 try{let p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!p.startsWith(root))throw 0;let st=fs.statSync(p);if(st.isDirectory()){p=path.join(p,'index.html');st=fs.statSync(p)}
  const e=path.extname(p),tag='"'+st.size.toString(16)+'-'+Math.floor(st.mtimeMs).toString(16)+'"',H={'content-type':T[e]||'application/octet-stream','cache-control':'max-age=600','access-control-allow-origin':'*',etag:tag}
  if(q.headers['if-none-match']===tag){s.writeHead(304,H);return s.end()}
  let b=p;if(zip.has(e)){b=path.join(dir,Buffer.from(p+tag).toString('base64url').slice(-180)+'.gz');if(!fs.existsSync(b))fs.writeFileSync(b,z.gzipSync(fs.readFileSync(p),{level:6}));H['content-encoding']='gzip'}
  H['content-length']=fs.statSync(b).size;s.writeHead(200,H);fs.createReadStream(b).pipe(s)
 }catch{s.writeHead(404);s.end()}
}).listen(port,'127.0.0.1',()=>console.log('켜짐',root,port))
