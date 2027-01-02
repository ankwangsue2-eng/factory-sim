// node hlp.js file name : name( 부름의 인자 통째로
const fs=require('fs');const [,,f,nm,mx]=process.argv;const L=fs.readFileSync('/home/user/isle_src/isle/js/'+f,'utf8').split('\n');
L.forEach((l,i)=>{let j=-1;while((j=l.indexOf(nm+'(',j+1))>=0){if(/[\w.$]/.test(l[j-1]||' '))continue;let d=0,q=j+nm.length;let s=null;for(;q<l.length;q++){const c=l[q];if(c=='(')d++;if(c==')'){d--;if(!d)break}}console.log(f+':'+(i+1)+' '+l.slice(j,Math.min(q+1,j+(+mx||420))))}})
