// Navigation is screen UI only. All scene typography goes through the print / logo audit.
const $=id=>document.getElementById(id),panel=$('viewsPanel'),more=$('more'),secondary=[2,3,5,7,8,9,10,11,12,13,15,16,17,18,19]
const shortcuts=new Map()
function togglePanel(show){
 panel.hidden=!show;more.setAttribute('aria-expanded',String(show));syncControls()
}
for(const [i,v] of [6,0,1,4,9,7,14].entries()){
 let b=nav.children[v];b.className='quick'+(v===7||v===9?' wide':'');b.style.order=i
}
for(let i of secondary){
 let b=document.createElement('button')
 b.textContent=({5:'중앙 코어',10:'횡단보도',11:'보행 확대',13:'자동문',15:'천장 설비',16:'모든 문 열기',17:'기둥 번호 전환',18:'도면 글씨'})[i]||nav.children[i].textContent
 $(i<14?'cameraList':'modeList').append(b);shortcuts.set(i,b)
 b.onclick=()=>{nav.children[i].click();if(i<14)togglePanel(false)}
}
nav.children[14].id='playback';more.style.order=9;nav.append(more)
let lastUI=''
function syncControls(){
 const state=[view,ceiling,paused,testDoors,hideCars,panel.hidden,nav.children[17].className,nav.children[18].className].join(',')
 if(state===lastUI)return
 lastUI=state
 let b=nav.children[14]
 b.innerHTML=paused?'&#9654;':'<i></i><i></i>';b.title=paused?'재생':'일시 정지';b.setAttribute('aria-label',b.title)
 for(let [i,btn] of shortcuts){
  let active=i<14?view===i:i===15?ceiling:i===16?testDoors:nav.children[i].classList.contains('on')
  btn.classList.toggle('on',active);btn.setAttribute('aria-pressed',String(active))
 }
 more.classList.toggle('on',!panel.hidden||![6,0,1,4,...(innerWidth>670?[7,9]:[])].includes(view))
 more.classList.toggle('modified',ceiling||testDoors||hideCars||[17,18].some(i=>nav.children[i].classList.contains('on')))
}
more.onclick=()=>togglePanel(panel.hidden)
$('dismiss').onclick=()=>togglePanel(false)
document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!panel.contains(e.target)&&!more.contains(e.target))togglePanel(false)})
$('plus').onclick=()=>zoom(.72,innerWidth/2,innerHeight/2)
$('minus').onclick=()=>zoom(1/.72,innerWidth/2,innerHeight/2)
$('home').onclick=()=>{let small=innerWidth<=innerHeight*1.28;preset(6);if(!small)fly(308.65,1,-10.45,.585,.637,fitHeight(6)*.985)}
