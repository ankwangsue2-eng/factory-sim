;(function(G){
'use strict'
const Q=G.Audit39,C=G.Audit38B,B=G.Audit37,A=G.Audit36
if(!Q?.enabled||!C)return
const {sin,cos,abs,hypot,min,max,sqrt,atan2,PI}=Math

const rims=Q.rims={"tray":[{"xyz":[-0.2080142,0.0220099,-0.0120121],"index":510},{"xyz":[0.2080142,0.0220099,-0.0120121],"index":474}],"dish_gomtang":[{"xyz":[-0.1311441,0.0829859,0.0613422],"index":2567},{"xyz":[0.0451552,0.0829859,0.0613422],"index":2587}],"dish_kalguksu":[{"xyz":[-0.1371502,0.0880032,0.0875271],"index":4543},{"xyz":[0.0511612,0.0880032,0.0875271],"index":4567}],"dish_ramen":[{"xyz":[-0.1371502,0.0880032,0.0875271],"index":5803},{"xyz":[0.0511612,0.0880032,0.0875271],"index":5827}],"dish_jajang":[{"xyz":[-0.1371502,0.0880032,0.0875271],"index":7063},{"xyz":[0.0511612,0.0880032,0.0875271],"index":7087}],"dish_jjamppong":[{"xyz":[-0.1371502,0.0880032,0.0875271],"index":8323},{"xyz":[0.0511612,0.0880032,0.0875271],"index":8347}],"dish_pho":[{"xyz":[-0.1311441,0.0829859,0.0613422],"index":9585},{"xyz":[0.0451552,0.0829859,0.0613422],"index":9605}],"dish_grill":[{"xyz":[-0.1471847,0.0350108,0.059035],"index":11475},{"xyz":[0.0611591,0.0350108,0.059035],"index":11495}],"dish_donkatsu":[{"xyz":[-0.1471847,0.0350108,0.059035],"index":14487},{"xyz":[0.0611591,0.0350108,0.059035],"index":14507}],"dish_naengmyeon":[{"xyz":[-0.1371502,0.0880032,0.0875271],"index":17585},{"xyz":[0.0511612,0.0880032,0.0875271],"index":17609}],"dish_tteokbokki":[{"xyz":[-0.1471847,0.0350108,0.059035],"index":18759},{"xyz":[0.0611591,0.0350108,0.059035],"index":18779}],"dish_gimbap":[{"xyz":[-0.1471847,0.0350108,0.059035],"index":22571},{"xyz":[0.0611591,0.0350108,0.059035],"index":22591}],"dish_burger":[{"xyz":[-0.1471847,0.0350108,0.059035],"index":28219},{"xyz":[0.0611591,0.0350108,0.059035],"index":28239}],"dish_sushi":[{"xyz":[-0.1471847,0.0350108,0.059035],"index":33297},{"xyz":[0.0611591,0.0350108,0.059035],"index":33317}],"dish_dimsum":[{"xyz":[-0.1471847,0.0350108,0.059035],"index":35645},{"xyz":[0.0611591,0.0350108,0.059035],"index":35665}],"dish_pasta":[{"xyz":[-0.1471847,0.0350108,0.059035],"index":41257},{"xyz":[0.0611591,0.0350108,0.059035],"index":41277}],"dish_pizza":[{"xyz":[-0.1471847,0.0350108,0.059035],"index":52677},{"xyz":[0.0611591,0.0350108,0.059035],"index":52697}],"dish_sotbap":[{"xyz":[-0.1460128,0.0629902,0.088992],"index":60728},{"xyz":[0.0599872,0.0629902,0.088992],"index":60759}],"dish_cake":[{"xyz":[-0.1471847,0.0350108,0.059035],"index":64699},{"xyz":[0.0611591,0.0350108,0.059035],"index":64719}],"dish_skewers":[{"xyz":[-0.1038972,0.0406507,0.0683004],"index":83325},{"xyz":[0.0178716,0.0446791,0.0765038],"index":82781}],"dish_skewers_1":[{"xyz":[-0.1038972,0.0406507,0.0683004],"index":85377},{"xyz":[0.0178716,0.0446791,0.0765038],"index":85033}],"dish_skewers_2":[{"xyz":[-0.1037141,0.0422254,0.0583026],"index":86873},{"xyz":[0.0178716,0.040614,0.05768],"index":86685}],"dish_skewers_3":[{"xyz":[-0.135136,0.034901,0.1514328],"index":87587},{"xyz":[0.049147,0.034901,0.1514328],"index":87599}],"dish_bibimbap":[{"xyz":[-0.1396039,0.0803125,0.0740135],"index":88064},{"xyz":[0.0536149,0.0803125,0.0740135],"index":88091}],"dish_bibimbap_1":[{"xyz":[-0.1396039,0.0803125,0.0740135],"index":89564},{"xyz":[0.0536149,0.0803125,0.0740135],"index":89591}],"dish_bibimbap_2":[{"xyz":[-0.1396039,0.0803125,0.0740135],"index":90686},{"xyz":[0.0536149,0.0803125,0.0740135],"index":90713}],"dish_bibimbap_3":[{"xyz":[-0.1396039,0.0803125,0.0740135],"index":91538},{"xyz":[0.0536149,0.0803125,0.0740135],"index":91565}]}
const prior=Q.finishWork,arms=new WeakMap(),place=C.place
Q.finishWork=(a,i,t,M,stride,per,hand)=>{
 prior(a,i,t,M,stride,per,hand)
 if(a.state==='serve'&&a.ticket)arms.set(a,{i,M,stride,per,hand})
}
C.place=(g,a,hand,seat,u,blend)=>{
 const init=place(g,a,hand,seat,u,blend),f=arms.get(a),m=g.food8
 if(!f||a.ticket?.a!==g||!m||u<=.12||u>=.66)return init
 const key=m.tray?'tray':'dish_'+m.dish,edges=rims[key]
 if(!edges)return init
 const w=C.ease((u-.12)/.22)*C.ease((.66-u)/.23),rot=a.ra,c=cos(rot),s=sin(rot)
 const offset=m.tray?0:-.0175
 const mid=[0,1,2].map(j=>(edges[0].xyz[j]+edges[1].xyz[j])*.5)
 // Orient in the server's hands, then settle into the reserved place setting.
 const reach=.323*a.stature,x=a.rx+s*reach-c*mid[0]-s*mid[2],z=a.ry+c*reach+s*mid[0]-c*mid[2]
 const h=seat[7]+.138
 const M=blend(init,new Float32Array([c,0,s,x,0,1,0,h,-s,0,c,z]),w)
 const lower=C.ease((u-.43)/.23)
 M[7]=max(seat[7],M[7]-lower*.04*w)
 for(let j=0;j<2;j++){
  const [u,y,v]=edges[j].xyz
  const p=[0,4,8].map(k=>M[k]*u+M[k+1]*(y+offset)+M[k+2]*v+M[k+3])
  Q.contact(a,f.i,p,rot,w,f.M,f.stride,f.per,f.hand,key,j)
 }
 return M
}

})(globalThis)
