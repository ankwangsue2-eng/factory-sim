#!/usr/bin/env node
// 38A의 재빌드 호출도 ci/30 단일 번호표 도구를 쓴다.
const {spawnSync}=require('node:child_process')
const p=spawnSync(process.execPath,[require.resolve('./packs_stamp.cjs'),...process.argv.slice(2)],{stdio:'inherit'})
if(p.error)throw p.error
process.exitCode=p.status??1
