global.window={};require('/home/claude/factory-sim/lab/gpt/a22/src/source/jyp_data.js');
const D=window.JYP_DATA;require('fs').writeFileSync('jyp.json',JSON.stringify({outer:D.outer,inner:D.inner,cap:D.cap,arch:D.arch,passage:D.passage,levels:D.levels}));
