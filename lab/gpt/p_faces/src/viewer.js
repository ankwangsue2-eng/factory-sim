;(function(){
 'use strict'
 const ask=new URLSearchParams(location.search)
 if(ask.has('studio'))return
 const $=id=>document.getElementById(id), modal=document.querySelector('dialog')
 const grid=$('people'), tabs=[...document.querySelectorAll('.tab')]
 const active=portraits.slice(), previews={...THUMBS}
 const colors=['#ebdfcf','#dfddd6','#e4d8ce','#e4e3d9','#efe1d2','#e5dad5','#dbe3e1','#ebe6de']
 const names=['얼굴형','눈','눈썹','코','입','피부톤','머리','안경','수염']
 let uniform=ask.get('group')==='uniform',index=0,yaw=0,pitch=0,drag=null,raf=0
 const tint=s=>uniform?'#e9dfd1':colors[(s.index*3+Math.floor(s.index/6))%colors.length]
 const short=s=>s.age+'세 · '+(s.male?'남':'여')
 function placeCard(s,btn){
  btn.type='button';btn.className='card'
  btn.setAttribute('aria-haspopup','dialog')
  btn.style.setProperty('--bg',tint(s))
  btn.innerHTML='<div class="tile"><img alt="" decoding="async" loading="lazy"></div><div class="caption"><small>'+s.code+'</small><span>'+short(s)+'</span></div>'
  btn.querySelector('img').src=previews[s.code]||''
  btn.onclick=()=>select(s.index,true)
 }
 function populate(){
  tabs.forEach(btn=>btn.setAttribute('aria-pressed',String(Boolean(+btn.dataset.uniform)===uniform)))
  $('series').textContent=uniform?'02  /  UNIFORM':'01  /  GUESTS'
  grid.classList.toggle('uniform',uniform);grid.replaceChildren()
  for(const s of active.slice(uniform?48:0,uniform?60:48)){
   const btn=document.createElement('button')
   placeCard(s,btn);grid.append(btn)
  }
 }
 function draw(){
  raf=0;if(!modal.open)return
  const dpr=Math.min(devicePixelRatio||1,2),stage=$('window')
  try{
   renderPortrait(active[index],Math.round(stage.clientWidth*dpr),Math.round(stage.clientHeight*dpr),0,yaw,pitch)
   $('fallback').hidden=true;portraitCanvas.hidden=false
   $('front').disabled=$('roll').disabled=false
  }catch(e){
   $('fallback').src=previews[active[index].code];$('fallback').hidden=false;portraitCanvas.hidden=true
   $('tip').textContent='3D를 표시할 수 없어 정면 사진으로 보여 드립니다.'
   $('tip').hidden=false;$('roll').disabled=$('front').disabled=true
  }
 }
 function queue(){if(!raf)raf=requestAnimationFrame(draw)}
 function select(i,reset){
  if(reset){yaw=pitch=0;$('tip').hidden=false}
  index=i
  const s=active[i]
  $('window').style.setProperty('--bg',tint(s))
  $('code').textContent=s.code;$('role').textContent=uniform?'직영 판매 직원':'손님'
  $('identity').textContent=short(s)+'성'
  $('count').textContent=uniform?(i-47)+' / 12':(i+1)+' / 48'
  $('details').innerHTML=describeFace(s).map((v,j)=>'<div><dt>'+names[j]+'</dt><dd>'+v+'</dd></div>').join('')
  $('restore').disabled=s===portraits[i]
  if(!modal.open){modal.showModal();modal.scrollTop=0}
  queue()
 }
 function turn(delta){
  const first=uniform?48:0,n=uniform?12:48
  select(first+(n+index-first+delta)%n)
 }
 function adjust(a,b){
  pitch=Math.max(-.73,Math.min(.73,pitch+b));yaw+=a
  $('tip').hidden=true;queue()
 }
 function refresh(original){
  if(original){
   active[index]=portraits[index];previews[active[index].code]=THUMBS[active[index].code]
  }else{
   // Keep the selected age and gender. Reject identities that would equal
   // even a currently hidden original, so restoring another card stays safe.
   const known=portraits.concat(active)
   const seed=new Uint32Array(1),base=active[index]
   const fields=['shape','eye','eyeSize','slant','lid','brow','weight','nose','mouth','full','lipWidth']
   const ok=s=>s.group===base.group&&s.male===base.male&&Math.floor(s.age/10)===Math.floor(base.age/10)
      &&known.every(o=>o.group===s.group&&o.male===s.male?fields.filter(k=>s[k]!==o[k]).length>=5:faceKey(o)!==faceKey(s))
   let next
   for(let k=0;k<32&&!next;k++){crypto.getRandomValues(seed);next=generatePeople(seed[0]).slice(0,60).find(ok)}
   if(!next)return
   active[index]={...next,code:base.code,index}
   renderPortrait(active[index],uniform?440:360,uniform?458:432,0,0,0)
   previews[base.code]=portraitCanvas.toDataURL('image/webp',.94)
  }
  placeCard(active[index],grid.children[index-(uniform?48:0)])
  select(index)
 }
 tabs.forEach(btn=>btn.onclick=()=>{uniform=!!+btn.dataset.uniform;populate()})
 $('dismiss').onclick=()=>modal.close()
 $('front').onclick=()=>adjust(-yaw,-pitch)
 $('prev').onclick=()=>turn(-1);$('next').onclick=()=>turn(1)
 $('restore').onclick=()=>refresh(true);$('roll').onclick=()=>refresh(false)
 portraitCanvas.onpointerdown=e=>{
  if(!e.isPrimary)return
  portraitCanvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]
 }
 portraitCanvas.onpointermove=e=>{
  if(!drag||!e.isPrimary)return
  adjust((drag[0]-e.clientX)*5.6/portraitCanvas.clientWidth,(e.clientY-drag[1])*2.7/portraitCanvas.clientHeight)
  drag=[e.clientX,e.clientY]
 }
 portraitCanvas.onlostpointercapture=()=>drag=null
 modal.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
  let step=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1
  if(e.target===portraitCanvas){
   if(e.key==='ArrowLeft'||e.key==='ArrowRight')adjust(step*Math.PI/12,0)
   else adjust(0,-step*Math.PI/20)
  }else if(e.key==='ArrowLeft'||e.key==='ArrowRight')turn(step)
  else return
  e.preventDefault()
 }
 modal.onclick=e=>{
  if(e.target!==modal)return
  const r=modal.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
 }
 modal.onclose=()=>{if(portraitStudio)portraitStudio.clear();drag=null}
 window.addEventListener('resize',()=>{if(modal.open)queue()})
 populate()
})()
