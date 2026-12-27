// 듀투의 차 움직임 계산(lab/people/src/cars.js + tools/cars_floor.cjs)을 한 덩어리로 묶음 → packs/cars26/drive.bin
//  node tools/cars26/drive.mjs [가지이름]     가지이름이 없으면 작업 폴더의 파일을 씀. 듀투 파일은 고치지 않고 사본에 큰 차 두 크기만 더함
// 뽑은 뒤 꼭 node tools/cars26/way_gap.cjs (가까이 붙는 길 지움·합류 줄임)
import fs from 'fs';import os from 'os';import path from 'path';import zlib from 'zlib';import {execFileSync} from 'child_process'
const ref=process.argv[2],root=path.resolve('../../..'),get=p=>ref?execFileSync('git',['show',ref+':'+p],{maxBuffer:1e8,cwd:root}).toString():fs.readFileSync(path.join(root,p),'utf8')
const rep=(s,a,b)=>{if(s.split(a).length!==2)throw Error('듀투 파일이 바뀌어 맞출 수 없음: '+a);return s.replace(a,()=>b)}
// 4 큰 SUV(쏘렌토·싼타페·렉스턴) · 5 대형(그랜저·팰리세이드·카니발)
let src=rep(get('lab/people/src/cars.js'),"tw:1.62,r0:4.32,wr:.36,share:.25}]","tw:1.62,r0:4.32,wr:.36,share:.25},\n {n:'큰 SUV',l:4.86,w:1.96,h:1.8,wb:2.84,ro:1.10,tw:1.68,r0:4.42,wr:.37,share:0},{n:'대형',l:5.17,w:2.00,h:1.8,wb:3.02,ro:1.15,tw:1.72,r0:4.62,wr:.37,share:0}]")
let tool=rep(rep(get('tools/cars_floor.cjs'),'let dead=[0,0,0,0]','let dead=[0,0,0,0,0,0]'),'for(let kind=0;kind<4;kind++)','for(let kind=0;kind<6;kind++)')
tool=rep(tool,"Promise.all(['B2','B3','B4','B5'].map(run))",";['B2','B3','B4','B5'].reduce((p,f)=>p.then(()=>run(f)),Promise.resolve())")   // 메모리를 아끼려고 한 층씩
const T=fs.mkdtempSync(path.join(os.tmpdir(),'drive26-'));for(const d of ['tools','lab/people/src','lab/people/data','lab/gpt/a26'])fs.mkdirSync(path.join(T,d),{recursive:true})
fs.symlinkSync(path.join(root,'lab/gpt/a26/packs'),path.join(T,'lab/gpt/a26/packs'));fs.writeFileSync(path.join(T,'lab/people/src/cars.js'),src);fs.writeFileSync(path.join(T,'tools/cars_floor.cjs'),tool)
execFileSync(process.execPath,[path.join(T,'tools/cars_floor.cjs')],{stdio:'inherit'})
const data=JSON.parse(fs.readFileSync(path.join(T,'lab/people/data/cars_floor.json'),'utf8'));if(!process.env.KEEP)fs.rmSync(T,{recursive:true})
const z=zlib.gzipSync(JSON.stringify({src,data}),{level:9});fs.writeFileSync('packs/cars26/drive.bin',z);console.log('drive.bin',(z.length/1024).toFixed(0)+' KB')
