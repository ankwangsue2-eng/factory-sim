// A review sheet typeset around pairs of unmarked original WebGL captures.
'use strict'
const sharp=require('sharp'),fs=require('fs'),path=require('path')
const out=path.resolve(__dirname,'..')
const info=[
 ['line','주방과 식당 사이의 배식대','주방 안의 두 줄을 걷어 내고 경계에 12m 배식대 한 줄을 놓았습니다. 양끝에서 받아 중앙에서 물을 받습니다.'],
 ['grid','빈자리 없는 식탁 배치','6인용 식탁을 6열 6행으로 맞췄습니다. 총 216석이며 등받이와 옆줄 사이에 1.2m를 비웠습니다.'],
 ['core','SE 피난계단과 부속실','서쪽 부속실을 계단 북쪽으로 옮겼습니다. 지하 1층부터 지하 5층까지 같은 7.2 × 10m 안에 들어옵니다.'],
 ['market','B 엘리베이터 홀 앞 반찬·델리','왼쪽 화장실 뒤에 있던 냉장 매대 두 칸을 오른쪽 마켓 앞에 붙였습니다. 옛 매장은 직원 전용 조리실입니다.']
]
const width=2336,height=3755,left=76,step=1104,w=1080,h=720,ink='#172f2b',green='#104c3e',gold='#996733',muted='#505f59'
const header=(x,y,size,t,color=ink,bold=false,end=false)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-family="Malgun Gothic, Noto Sans CJK KR, sans-serif" fill="'+color+'" font-weight="'+(bold?'700':'400')+'" text-anchor="'+(end?'end':'start')+'">'+t+'</text>'
const rect=(x,y,w,h,color)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+color+'"/>'
function tag(x,y,ver,text,c){return rect(x,y,125,55,c)+header(x+27,y+39,31,ver,'#fff',true)+header(x+152,y+39,32,text,c,true)}
;(async()=>{
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'">'+rect(0,0,width,height,'#f8f6f1')
svg+=header(left,68,30,'AN’S   /   백화점 건축 모형     •     지하 1층',gold,true)+header(width-left,68,29,'R09     →     R10',green,true,true)
svg+=header(left,166,72,'직원 식당과 식품관, 네 곳의 변화',ink,true)+header(width-left,160,28,'같은 위치와 각도에서 본 3D 화면',muted,false,true)
const layers=[]
for(let [i,[key,name,desc]] of info.entries()){
 const top=217+i*858
 svg+=rect(left,top,width-2*left,2,'#bdc7bc')
 svg+=header(left,top+64,35,'0'+(i+1),gold,true)+header(left+75,top+66,42,name,ink,true)
 svg+=header(width-left,top+62,25,desc,muted,false,true)
 for(const [n,kind] of ['a9','a10'].entries()){
  const x=left+step*n,y=top+92
  const pic=await sharp(path.join(out,'comparisons',key+'-'+kind+'.jpg')).resize(w,h,{fit:'contain'}).png().toBuffer()
  layers.push({input:pic,left:x,top:y})
  const badge='<svg xmlns="http://www.w3.org/2000/svg" width="124" height="52">'+rect(0,0,124,52,n?green:'#474c49')+header(n?22:29,37,30,n?'10차':'9차','#fff',true)+'</svg>'
  layers.push({input:Buffer.from(badge),left:x+14,top:y+14})
 }
}
svg+=rect(left,3650,width-2*left,2,'#bdc7bc')+header(left,3715,27,'AN’S   /   B1',green,true)+header(width-left,3715,27,'01_Compare.html에서 매대 정면과 출입문 등 총 19쌍을 확대해 볼 수 있습니다.',muted,false,true)+'</svg>'
await sharp(Buffer.from(svg)).composite(layers).jpeg({quality:95,chromaSubsampling:'4:4:4'}).toFile(path.join(out,'03_Before_After.jpg'))
})().catch(e=>{console.error(e);process.exitCode=1})
