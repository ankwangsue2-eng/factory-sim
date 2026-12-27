// 표준 34.1이나 합본이 먼저 들어왔으면 같은 옷을 두 번 등록하지 않는다.
;(function(G){
 const v=G.packV26||(()=>35),a=G.ANS_WARDROBE,files=[]
 if(!a)files.push('wardrobe34','wardrobe34-catalog')
 for(const [x,id] of [['W','W34_T01'],['M','wm34_T01'],['K',null]]){
  if(G['ANS_WEAR34_'+x]||id&&a?.get(id))continue
  files.push('wardrobe34-'+x)
  if(x==='K')files.push('wardrobe34-K-fit')
 }
 if(!a?.fabric)files.push('wardrobe34-collections')
 if(!a?.world)files.push('wardrobe34-plan')
 if(!a?.bind)files.push('wardrobe34-view')
 files.push('outfit35-lines','outfit35','outfit36-lines','outfit36','outfit36-view')
 document.write(files.map(k=>'<script src="packs/'+k+'.js?v='+v(k)+ '"><\/script>').join(''))
})(window)
