// 이 층에 필요한 물건만 staff6의 손 물건 인스턴스에 싣는다.
;(function(G){
 const src=[G.Motions27,G.Motions28],byName=new Map()
 for(const m of src)for(const d of m.list)byName.set(d.name,m)
 let items=[],orig
 G.Upper26={
   select(config){
     items=[...new Set((config?.choices||[]).map(v=>v.item).filter(k=>G.UPPER26_DATA[k]))]
     if(!orig){
       orig=G.Motions26
       G.Motions26={...orig,list:orig.list.concat(...src.map(s=>s.list)),
        sample:(k,...a)=>(byName.get(k)||orig).sample(k,...a)}
     }
   },
   items:()=>items,has:k=>byName.has(k)||!!orig?.list.some(v=>v.name===k),
   fill(k,p,n,c){
     const data=G.UPPER26_DATA[k];if(!data)return
     const [count,bin]=data,b=Uint8Array.from(atob(bin),v=>v.charCodeAt(0)),a=new DataView(b.buffer)
     for(let j=12*count;j<b.length;j+=2){
       const i=a.getUint16(j,true)*12
       for(let u=0;u<3;u++){p.push(a.getInt16(i+2*u,true)/10000);n.push(a.getInt8(i+6+u)/126);c.push(b[i+9+u]/255)}
     }
   },
   prop(P,o,t,T){
     const k=P.item,hand=o.hands.R.position,other=o.hands.L.position
     if(!k)return o.prop
     const mid=hand.map((x,i)=>(x+other[i])*.5)
     let position=hand,rotation=[0,0,0]
     if(k==='robotVacuum')position=[.38-.76*t/T,.007,.365]
     if(k==='basket'){const h=o.joints[2].position;position=[h[0],h[1]+.09,h[2]];rotation=[Math.PI,0,0]}
     if(k==='gamepad'||k==='sketchbook'||k==='largeDoll'||k==='mealTray')position=mid
     if(k==='wok')rotation=[Math.sin(6*t)*.24,0,.13*Math.sin(4*t)]
     if(k==='sketchbook')rotation=[1.05,0,0]
     if(k==='steelCup'||k==='wineGlass')rotation=[-.11,0,.18]
     if(k==='knit')position=o.prop?.position||mid
     return {type:k,position,rotation,weight:t>.18&&t<T-.18?1:0}
   }
 }
})(window)
