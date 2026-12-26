const fs=require('fs')
module.exports=function(program,...names){
 let js=names.map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')
 return new Function('fs','require','process',js+'\n'+program)(fs,require,process)
}
