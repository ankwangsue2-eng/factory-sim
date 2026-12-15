/* Native-size contact sheets. Each supplied frame is copied exactly once
   per panel. No texture merging, face retouching, axis flips, or resampling. */
function buildPlate32(records,kind='front'){
  const mode={
    front:{cols:4,rows:8,keys:['raw','front'],title:'원화와 3D 정면',sub:'32명 · 32쌍',index:'01'},
    side:{cols:8,rows:4,keys:['side'],title:'3D 옆모습',sub:'32명 · 같은 방향',index:'02'},
    pairs:{cols:2,rows:2,keys:['raw','front','side'],title:'닮은 두 쌍 비교',sub:'02번과 26번   /   04번과 28번',index:'03'}
  }[kind]
  if(!mode||!mode.keys)throw new Error('비교판 종류를 확인하세요.')
  const rows=new Map()
  for(const r of records){
    const id=Number(r.id)
    if(!Number.isInteger(id)||id<1||id>32||rows.has(id))throw new Error('인물 번호가 중복되거나 범위를 벗어났습니다.')
    rows.set(id,r)
  }
  const order=kind==='pairs'?[2,26,4,28]:Array.from({length:32},(_,i)=>i+1)
  const W=320,H=384,pad=8,head=56,gap=16,edge=48,top=150
  const cw=2*pad+mode.keys.length*W+(mode.keys.length-1)*2,ch=head+H+10
  const sheet=document.createElement('canvas')
  sheet.width=edge*2+mode.cols*cw+(mode.cols-1)*gap
  sheet.height=top+mode.rows*ch+(mode.rows-1)*gap+102
  if(sheet.width*sheet.height>12e6)throw new Error('비교판 출력 크기가 너무 큽니다.')
  const ctx=sheet.getContext('2d',{alpha:false})
  if(!ctx)throw new Error('비교판을 만들 메모리가 부족합니다.')
  const wine='#602339',ink='#382b2c',oak='#866039',gray='#675b57',border='#ddd4c7',paper='#f5f1e9'
  const sans='"Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif'
  function block(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  function label(text,x,y,size,color,align='left',font=sans,weight=600){
    ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle'
    ctx.font=weight+' '+size+'px '+font
    ctx.fillText(text,x,y)
  }
  const right=sheet.width-edge,bot=sheet.height-102
  block(0,0,sheet.width,sheet.height,paper)
  block(0,0,sheet.width,8,wine)
  label('AN’S',edge,78,62,wine,'left','Georgia,serif',700)
  block(edge+199,48,2,57,'#cabba9')
  label(mode.title,edge+235,75,44,ink)
  label(mode.sub,right-295,80,28,gray,'right',sans,500)
  block(right-256,53,2,47,'#cabba9')
  label('PORTRAIT   /   '+mode.index,right,79,27,oak,'right','Georgia,serif',500)
  block(edge,130,right-edge,2,border)
  ctx.imageSmoothingEnabled=false
  const names={raw:'원화',front:'3D 정면',side:'3D 옆면'}
  order.forEach((id,i)=>{
    const rec=rows.get(id)
    if(!rec)throw new Error(id+'번 얼굴 자료가 없습니다.')
    const x=edge+(cw+gap)*(i%mode.cols),y=top+(ch+gap)*Math.floor(i/mode.cols)
    const hi=kind!=='pairs'&&[2,4,26,28].includes(id)
    block(x,y,cw,ch,border)
    block(x+1,y+1,cw-2,ch-2,'#ffffff')
    block(x+1,y+1,cw-2,head-1,'#fffdf9')
    block(x+1,y+1,70,head-1,hi?wine:'#ece2d4')
    label(String(id).padStart(2,'0'),x+36,y+30,30,hi?'#fffdf9':wine,'center','Georgia,serif',700)
    const score=rec.score?.score
    const scoreText=Number.isFinite(score)?score.toFixed(1)+'점':'검토 필요'
    if(kind==='side')label('정면 대조',x+89,y+28,20,gray,'left',sans,500)
    label(scoreText,x+cw-16,y+28,Number.isFinite(score)?23:20,wine,'right')
    mode.keys.forEach((key,j)=>{
      const frame=rec[key],px=x+pad+j*(W+2)
      if(!frame||frame.width!==W||frame.height!==H)throw new Error(id+'번 '+names[key]+' 화면이 320×384가 아닙니다.')
      if(kind!=='side')label(names[key],px+W/2-(j===mode.keys.length-1?14:0),y+28,22,gray,'center')
      if(j>0)block(px-2,y+head-30,2,H+30,'#e7dfd5')
      ctx.drawImage(frame,px,y+head)
    })
  })
  block(edge,bot+23,right-edge,2,border)
  label('정면 대조 점수는 원화와 3D 정면의 선·색을 비교한 값입니다. 옆면의 깊이는 정면 원화에서 추정했습니다.',edge,bot+61,24,gray,'left',sans,500)
  if(kind!=='pairs'){
    block(right-388,bot+50,22,22,wine)
    label('별도 비교    02 · 26   /   04 · 28',right,bot+61,24,wine,'right')
  }else label('AN’S    /    PORTRAIT STUDY',right,bot+61,23,oak,'right','Georgia,serif',500)
  return sheet
}
