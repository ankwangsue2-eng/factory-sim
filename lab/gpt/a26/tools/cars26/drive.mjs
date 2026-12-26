// 듀투의 차 움직임 계산(lab/people/src/cars.js + data/cars_floor.json)을 고치지 않고 한 덩어리로 묶음 → packs/cars26/drive.bin
//  node tools/cars26/drive.mjs [가지이름]     가지이름이 없으면 작업 폴더의 파일을 씀
import fs from 'fs';import zlib from 'zlib';import {execFileSync} from 'child_process'
const ref=process.argv[2],get=p=>ref?execFileSync('git',['show',ref+':lab/people/'+p],{maxBuffer:1e8}).toString():fs.readFileSync('../../people/'+p,'utf8')
const src=get('src/cars.js'),data=JSON.parse(get('data/cars_floor.json'))
const z=zlib.gzipSync(JSON.stringify({src,data}),{level:9});fs.writeFileSync('packs/cars26/drive.bin',z);console.log('drive.bin',(z.length/1024).toFixed(0)+' KB')
