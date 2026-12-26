#!/usr/bin/env node
/* 사람 엔진 묶기: lab/people/src → lab/gpt/a26/packs/people6.js. 쓰기: node tools/people_build.cjs */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),src=n=>fs.readFileSync(path.join(root,'lab/people/src',n+'.js'),'utf8')
const js='/* 사람 엔진 — lab/people/src 를 tools/people_build.cjs 로 묶음(여기서 고치지 않음) */\n;(function(){\n"use strict";\n'+['body','attention','rig','shader','render','nav','motion','sim','people','game'].map(src).join('\n')+'\n})();\n'
new Function(js);const out=path.join(root,'lab/gpt/a26/packs/people6.js');fs.writeFileSync(out,js)
console.log('썼음',path.relative(root,out),(js.length/1024).toFixed(0)+' KB, 압축',(require('zlib').gzipSync(js).length/1024).toFixed(0)+' KB')
