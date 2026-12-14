// Test both approved cards without making up a single location.
const fs=require('fs'),path=require('path'),T=require('../B5/src/three.js'),assert=require('node:assert/strict')
const files=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8')
const src=files('B5/src/directions.js').replace('__EXIT_ROWS__',files('levels/exit_rows.json'))
const boards=Function('T','LEVEL',src+'\nreturn DirectionBoards')(T,'B2')
const data={}
for(const dir of ['left','right']){
 const g=boards.card(dir),uv=g.attributes.uv
 g.computeBoundingBox()
 const size=g.boundingBox.getSize(new T.Vector3())
 assert(Math.abs(size.x-2.7)<1e-6 && Math.abs(size.y-.9)<1e-6)
 const xx=Array.from({length:4},(_,i)=>Math.round(uv.getX(i)*1940))
 const yy=Array.from({length:4},(_,i)=>Math.round((1-uv.getY(i))*700))
 const crop=[Math.min(...xx),Math.min(...yy),Math.max(...xx),Math.max(...yy)]
 assert.deepEqual(crop,dir==='left'?[21,71,919,369]:[991,71,1889,369])
 data[dir]=crop
}
assert.throws(()=>boards.card(''))
assert.throws(()=>boards.validate({}))
assert.throws(()=>boards.validate({arrow:'right'}))
fs.writeFileSync(path.resolve(__dirname,'exit.json'),JSON.stringify({cards:data,invalidRejected:3,pass:true},null,2))
console.log('Both sides verified. Three invalid input sets rejected.')
