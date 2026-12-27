/* 손 닿는 자리 · kw/gpt41 · 원래 진열 상품과 일대일, 높이·거리 m, 방향 rad.
   spots는 기존 v1 순서, meta[i]는 같은 행의 상품 면과 동작. 층이 열린 뒤에만 읽는다. */
;(function(G){
'use strict'
// 9층은 카메라에 따라 바뀌는 그리기 목록 대신 원본 색인에서 낱개만 꺼낸다.
// 꼭짓점·무늬·재질 그대로. 선반과 헤드폰 받침은 건드리지 않는다.
function adapter9(T,unit,root,data,scene){
 const name='9F · individual merchandise'
 const mesh=unit?.unit9?.store9?.mesh||unit?.store9?.mesh||root?.getObjectByName?.(name)||scene?.getObjectByName?.(name)
 const source=mesh?.touch41?.(),stream=mesh?.geometry?.attributes?.position?.data
 if(!source||stream?.stride!==8||!mesh.parent)return data.spots.map(()=>null)
 const {ix,invalidate}=source,raw=stream.array,G=data.ground
 const none=()=>{}
 return data.meta.map((info,i)=>{
   if(!info.range)return {begin:none,pose:none,hide:none,restore:none,dispose:none}
   const s=data.spots[i],base=s.slice(3,6),[v0,v1,start,end]=info.range
   if(v0<0||v0>=v1||v1>stream.count||start<0||start>=end||end>ix.length||start%3||end%3)return null
   // 다른 판의 상품 표를 섞어 읽은 경우 엉뚱한 상품을 빼지 않는다.
   for(let j=start;j<end;j++)if(ix[j]<v0||ix[j]>=v1)return null
   const {pivot,angle,push}=info
   let part,copy,detached=false,previous=0
   function init(){
     if(part)return
     copy=ix.slice(start,end)
     const g=new T.BufferGeometry(),a=raw.slice(v0*8,v1*8)
     const buf=new T.InterleavedBuffer(a,8)
     for(const [key,n,k] of [['position',3,0],['coating',3,3],['uv',2,6]])g.setAttribute(key,new T.InterleavedBufferAttribute(buf,n,k))
     g.setIndex(new T.BufferAttribute(copy.map(x=>x-v0),1))
     part=new T.Mesh(g,mesh.material);part.name='9F · '+info.sku
     part.visible=false;part.renderOrder=mesh.renderOrder;part.layers.mask=mesh.layers.mask
     // 정지된 층에서는 배경이 캐시된다. 움직이는 조각만 손님과 같은 패스에서 갱신한다.
     const moving=scene||mesh.parent;moving.add(part)
   }
   function detach(){
     if(detached)return
     init();ix.fill(copy[0],start,end);invalidate();detached=true
   }
   function begin(){detach();part.visible=true}
   const amount=t=>t<=0||t>=1?0:Math.sin(Math.PI*t*(push?3:1))**2
   function contact(t){
     const [x,y,z]=base,u=amount(t)
     if(push)return [x+push[0]*u,y,z+push[2]*u]
     if(!pivot)return base
     const a=angle*u,c=Math.cos(a),r=Math.sin(a),dx=x-pivot[0],dz=z-pivot[2]
     return [pivot[0]+c*dx+r*dz,y,pivot[2]+c*dz-r*dx]
   }
   function pose(at,yaw,t){
     begin()
     if(pivot||push)at=contact(t)
     const a=pivot?angle*amount(t):push?0:yaw-s[9]
     const x=base[0]-260,z=base[2]-18,c=Math.cos(a),r=Math.sin(a)
     part.position.set(at[0]-260-(c*x+r*z),at[1]-base[1],at[2]-18-(c*z-r*x))
     if(scene){part.position.x+=260;part.position.y+=G;part.position.z+=18}
     if(a===previous)return
     previous=a;part.rotation.y=a
     // 이 층의 셰이더는 법선을 coating.y 한 칸에 정수로 받는다.
     const buf=part.geometry.attributes.position.data
     for(let j=4;j<buf.array.length;j+=8){
       const n=raw[v0*8+j],x=(n>>16)-128,z=(n&255)-128
       buf.array[j]=((128.5+c*x+r*z|0)<<16)|(n&0xff00)|(128.5+c*z-r*x|0)
     }
     buf.needsUpdate=true
   }
   function hide(){detach();part.visible=false}
   function restore(){
     if(!detached)return
     // 다음 손님이 집는 첫 순간에도 방금 전의 자세가 남지 않게 한다.
     pose(base,s[9],0);part.visible=false;ix.set(copy,start);invalidate();detached=false
   }
   function dispose(){
     restore()
     if(part){part.parent?.remove(part);part.geometry.dispose();part=null;copy=null;previous=0}
   }
   return {begin,pose,hide,restore,dispose,...(pivot||push?{contact}:{})}
 })
}

const data={"v":1,"floor":"9F","ground":38.9,"rooms":["NESTRIVA(스마트홈)","ORBYNEX(모바일·카메라)","KELVARA(대형 가전 1)","HUMMIO(소형 가전)","VOTRIXEN(대형 가전 2)","LUMITREN(컴퓨터·IT 2)","삼성스토어(가전·IT 체험관)","LG베스트샵(IT 1)"],"names":["반달 스피커","벽 화면 허브","온습도계","네모 스마트시계","투명 통 이어폰","렌즈 닦개 세트","네 문 냉장고","리모컨 견본","손잡이 꺾인 막대 청소기","스팀 물걸레","세 문 냉장고","에어프라이어","진공 포장기","납작 저장 장치","돌리는 노트북","큰 게임 노트북","떼는 노트북","작은 키보드","키 덮개 상자","게임 마우스","세로 마우스","벽 증폭기","헤드폰과 거치대","냉장고 색 큐브 모형","둥근 거울 판","작은 조명 기둥","전동 커튼 견본","노크 유리 냉장고"],"sorts":["만져보기","눌러보기","집었다놓기","거울보기"],"doors":[],
"spots":[
[290.22,-49.4843,-1.5708,289.73645,40.0817,-49.6143,0.06,0.06,0.06,1.5708,2,0,0,0,0,-1,0,0.44,41,-1,0],
[290.22,-50.74343,-1.5708,289.74936,40.26094,-50.87343,0.06,0.06,0.06,1.5708,2,1,1,0,1,-1,0,0.44,41,-1,0],
[290.18,-51.587,-1.5708,289.72031,40.01908,-51.797,0.1144,0.18313,0.05538,1.5708,2,2,2,0,2,-1,0.08738,0.4,41,-1,1],
[309.78,-50.67398,1.5708,310.27003,40.29851,-50.54398,0.06,0.06,0.06,-1.5708,2,1,3,1,14,-1,0,0.44,41,-1,0],
[309.82,-51.53888,1.5708,310.30774,40.2273,-51.40888,0.08987,0.05528,0.05873,-1.5708,2,2,4,1,15,-1,0.1171,0.4,41,-1,1],
[309.82,-53.6535,1.5708,310.29177,40.26955,-53.5235,0.07954,0.13241,0.07953,-1.5708,2,2,5,1,17,-1,0.11153,0.4,41,-1,1],
[269.39,-31.85,-1.5708,268.856,40.08,-32.02,0.06,0.06,0.06,1.5708,2,0,6,2,32,-1,0,0.56,40.75,-1,0],
[269.39,-32.27,-1.5708,268.856,40.08,-32.1,0.06,0.06,0.06,1.5708,2,0,6,2,32,1,0,0.56,40.75,-1,0],
[269.65,-38.53785,1.5708,270.25955,40.19583,-38.53785,0.1436,0.15966,0.05781,-1.57079,2,2,7,2,48,-1,0.23845,0.4,40.1,-1,1],
[331.16,-38.37913,1.5708,331.64469,39.89273,-38.24913,0.06,0.06,0.06,-1.5708,2,0,8,3,59,-1,0,0.36,41,-1,0],
[331.16,-39.00273,1.5708,331.67592,40.23356,-38.87273,0.06,0.06,0.06,-1.5708,2,0,9,3,60,-1,0,0.36,41,-1,0],
[265.39,-18.76,-1.5708,264.856,40.08,-18.59,0.06,0.06,0.06,1.5708,2,0,10,4,78,1,0,0.56,40.75,-1,0],
[265.39,-18.84,-1.5708,264.856,40.08,-18.67,0.06,0.06,0.06,1.5708,2,0,10,4,78,1,0,0.56,40.75,-1,0],
[267.15954,-19.21696,-1.52129,266.68129,40.13694,-19.32342,0.06,0.06,0.06,1.6203,2,0,11,4,92,-1,0,0.44,40.1,-1,0],
[267.13797,-19.65231,-1.52129,266.58321,40.00673,-19.75498,0.06,0.06,0.06,1.6203,2,1,12,4,92,-1,0,0.44,40.1,-1,0],
[334.75921,-17.88,0,334.62921,39.85452,-17.41959,0.11797,0.12229,0.04058,3.14159,2,2,13,5,107,-1,0.0807,0.4,41,-1,1],
[335.08,-20.99478,1.5708,335.65315,39.98008,-20.86478,0.06,0.06,0.06,-1.5708,2,1,14,5,113,-1,0,0.44,41,-1,0],
[335.08,-22.19843,1.5708,335.64823,39.99407,-22.06843,0.06,0.06,0.06,-1.5708,2,1,15,5,114,-1,0,0.44,41,-1,0],
[335.08,-21.75343,1.5708,335.64942,39.98935,-21.62343,0.06,0.06,0.06,-1.5708,2,1,16,5,114,-1,0,0.44,41,-1,0],
[335.08,-23.14039,1.5708,335.59318,40.0882,-23.01039,0.06,0.06,0.06,-1.5708,2,1,17,5,115,-1,0,0.44,41,-1,0],
[335.12,-23.67112,1.5708,335.58738,39.85676,-23.54112,0.10893,0.12848,0.04989,-1.5708,2,2,18,5,116,-1,0.09232,0.4,41,-1,1],
[335.08,-24.34609,1.5708,335.58987,39.86561,-24.21609,0.06,0.06,0.06,-1.5708,2,1,19,5,117,-1,0,0.44,41,-1,0],
[335.12,-24.49706,1.5708,335.62738,39.84904,-24.62706,0.07837,0.15619,0.12277,-1.5708,2,2,20,5,117,1,0.16877,0.4,41,-1,1],
[331.12,-15.46211,1.5708,331.57567,40.18506,-15.33211,0.09832,0.17165,0.04766,-1.5708,2,2,21,5,135,-1,0.0795,0.4,41,-1,1],
[276.31977,-0.3,3.14159,276.31977,39.7982,-0.89955,0.18938,0.22935,0.06658,0,2,2,22,6,174,-1,0.23284,0.4,39.64,-1,1],
[276.12638,-0.3,3.14159,276.12638,39.7982,-0.91357,0.18939,0.22935,0.06658,0,2,2,22,6,174,-1,0.24686,0.4,39.64,-1,1],
[270.05,-6.36,0,269.92,39.9216,-5.74226,0.06,0.06,0.06,3.14159,2,0,23,6,180,-1,0,0.44,39.5,-1,0],
[270.51,-6.36,0,270.38,39.7793,-5.84,0.06,0.06,0.06,3.14159,2,3,24,6,180,-1,0,0.44,39.5,-1,0],
[270.74,-6.36,0,270.61,39.7593,-5.8333,0.06,0.06,0.06,3.14159,2,0,25,6,181,-1,0,0.44,39.5,-1,0],
[277.57496,-4.07571,-3.09209,277.67715,39.89258,-4.64035,0.119,0.08515,0.119,0.0495,2,2,26,6,186,-1,0.1684,0.45,40.1,-1,1],
[331.57,1.16,0,331.4,40.01613,1.694,0.06,0.06,0.06,3.14159,2,0,27,7,191,-1,0,0.56,40.75,-1,0],
[331.15,1.16,0,331.32,40.01613,1.694,0.06,0.06,0.06,3.14159,2,0,27,7,191,1,0,0.56,40.75,-1,0]
],
"meta":[
{"action":"touch","sku":"A01-2"},
{"action":"press","sku":"A02-2"},
{"action":"pick","sku":"A03-5","range":[14381,14474,21324,21468]},
{"action":"press","sku":"B02-2"},
{"action":"pick","sku":"B03-5","range":[66468,66726,101688,102072]},
{"action":"pick","sku":"B05-6","range":[117694,117920,174522,174822]},
{"action":"fridge","sku":"C01-1","range":[149300,149528,219570,219912],"pivot":[268.824,38.9,-31.633],"angle":-0.53,"doc":41},
{"action":"fridge","sku":"C01-1","range":[149528,149664,219912,220116],"pivot":[268.824,38.9,-32.487],"angle":0.53,"doc":41},
{"action":"remote","sku":"C16-4","range":[169702,169814,248796,248958]},
{"action":"vacuum","sku":"D08-2","range":[211430,211783,312525,313077],"push":[0.072,0,0],"doc":29},
{"action":"vacuum","sku":"D09-4","range":[213678,214031,315993,316545],"push":[0.072,0,0],"doc":29},
{"action":"fridge","sku":"E04-1","range":[270132,270356,398010,398346],"pivot":[264.824,38.9,-18.203],"angle":-0.53,"doc":41},
{"action":"fridge","sku":"E04-1","range":[270356,270488,398346,398544],"pivot":[264.824,38.9,-19.057],"angle":0.53,"doc":41},
{"action":"touch","sku":"E17-3"},
{"action":"press","sku":"E17-5"},
{"action":"pick","sku":"F01-2","range":[314895,314990,461964,462132]},
{"action":"press","sku":"F07-4"},
{"action":"press","sku":"F08-1"},
{"action":"press","sku":"F08-4"},
{"action":"press","sku":"F09-2"},
{"action":"pick","sku":"F10-3","range":[343288,343373,505350,505482]},
{"action":"press","sku":"F11-3"},
{"action":"pick","sku":"F11-2","range":[346502,346691,509910,510162]},
{"action":"pick","sku":"F22-6","range":[415625,415718,611310,611478]},
{"action":"headphone","sku":"G15-3","range":[465070,465587,682056,682788],"doc":31},
{"action":"headphone","sku":"G15-3","range":[465672,466189,682908,683640],"doc":31},
{"action":"touch","sku":"G18-1"},
{"action":"mirror","sku":"G18-3"},
{"action":"touch","sku":"G19-4"},
{"action":"pick","sku":"G23-6","range":[491629,491741,721818,721980]},
{"action":"fridge","sku":"H03-1","range":[499637,499777,733158,733368],"pivot":[331.727,38.9,1.726],"angle":-0.53,"doc":41},
{"action":"fridge","sku":"H03-1","range":[499777,499917,733368,733578],"pivot":[330.873,38.9,1.726],"angle":0.48444,"doc":41}
],
}
data.adapter41=adapter9
;(G.PEOPLE_TOUCH||={})[data.floor]=data
})(window)
