(async()=>{
'use strict';
const T=THREE,$=id=>document.getElementById(id),press=(id,v)=>$(id).setAttribute('aria-pressed',v),stage=$('field'),s=new T.Scene,c=new T.OrthographicCamera(-3,3,2,-2,.1,40);
try{
const r=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
stage.appendChild(r.domElement);await new Promise(res=>setTimeout(res,400));r.setPixelRatio(Math.min(2,devicePixelRatio));r.outputEncoding=T.sRGBEncoding;r.autoClear=false;r.info.autoReset=false;
s.add(new T.HemisphereLight(0xf0f6ff,0x9fa6b1,.725));
for(const [col,p,x,y,z] of [[0xfff6e9,.68,3,5,4],[0xdceeff,.345,-3,3,-5]]){let a=new T.DirectionalLight(col,p);a.position.set(x,y,z);s.add(a)}
let angle=.83,el=.315,far=false,door=0,goal=0,frame=0,last=0;
const doors=['FL','FR','RL','RR'],fmt=n=>n.toLocaleString('ko-KR');
const fleet=CARS.map((d,i)=>{
 const card=document.createElement('article'),url=d.key+'/index.html',car=makeEV6(T,d.near,d.far,d.fit);s.add(car.root);car.root.visible=false;
 card.innerHTML='<div class="names"><a href="'+url+'">'+d.title+'</a><small>'+d.sub+'</small><em>0'+(i+1)+'</em></div><div class="view"></div><div class="bar"><output></output><a href="'+url+'">승하차 <strong>↗</strong></a></div>';
 $('cards').appendChild(card);let v=card.querySelector('.view'),drag;
 let li=document.createElement('li'),a=document.createElement('a');a.href=d.link;a.textContent=d.title+' · '+d.artist.split(' (')[0];li.append(a);$('license').querySelector('ul').appendChild(li);
 v.onpointerdown=e=>{drag=[e.clientX,angle];v.setPointerCapture(e.pointerId)};
 v.onpointermove=e=>{if(!drag)return;angle=drag[1]-(e.clientX-drag[0])*.012;for(let id of ['heroBtn','side','tail'])press(id,false);schedule()};
 v.onlostpointercapture=()=>drag=null;
 return {d,car,v,output:card.querySelector('output')};
});
function draw(){
 let b=stage.getBoundingClientRect(),w=Math.round(b.width),h=Math.round(b.height),sz=r.getSize(new T.Vector2);
 if(sz.x!==w||sz.y!==h)r.setSize(w,h,false);
 r.info.reset();r.setViewport(0,0,w,h);r.clear();
 let n=0;const isFar=far&&door===0;
 for(let {car,v,d,output} of fleet){
  car.root.visible=true;car.detail(!isFar);for(let id of doors)car.setDoor(id,door);
  let f=v.getBoundingClientRect(),a=f.width/f.height,H=Math.max((6.15+door*.65)/a,3.96+door*.47),z=.79;
  const scale=H/f.height;c.left=-w*.5*scale;c.right=-c.left;c.top=h*.5*scale;c.bottom=-c.top;c.position.set(11*Math.sin(angle),z+11*Math.tan(el),11*Math.cos(angle));c.lookAt(0,z,0);c.updateProjectionMatrix();
  car.root.position.set((f.x+f.width/2-b.x-w/2)*scale,(h/2-f.y+b.y-f.height/2)*scale,0).applyQuaternion(c.quaternion);
  let nn=d.fit[isFar?'far':'near'];n+=nn;const m=fmt(nn)+' △';if(output.textContent!==m)output.textContent=m;
 }
 r.render(s,c);let str='6대 합계　'+fmt(n)+' △';if($('total').textContent!==str)$('total').textContent=str;
}
function animate(t){frame=0;let u=Math.min(.07,(t-last)/1000);last=t;door+=Math.sign(goal-door)*Math.min(Math.abs(goal-door),u*1.5);draw();if(door!==goal)schedule()}
function schedule(){if(!frame)frame=requestAnimationFrame(animate)}
for(let [id,a,b] of [['heroBtn',.83,.315],['side',Math.PI/2,.055],['tail',-2.45,.26]])$(id).onclick=()=>{angle=a;el=b;for(let k of ['heroBtn','side','tail'])press(k,k===id);schedule()};
function toggle(){press('far',far);press('doors',!!goal);$('doors').textContent=goal?'네 문 닫기':'네 문 열기';schedule()}
$('far').onclick=()=>{far=!far;if(far)goal=0;toggle()};
$('doors').onclick=()=>{goal=1-goal;if(goal)far=false;toggle()};
$('credit').onclick=()=>$('license').showModal();$('license').querySelector('button').onclick=()=>$('license').close();
window.demo={fleet,r,draw};new ResizeObserver(schedule).observe(stage);draw()
}catch(e){$('note').textContent='차량을 표시할 수 없습니다. '+e.message;console.error(e)}
})();
