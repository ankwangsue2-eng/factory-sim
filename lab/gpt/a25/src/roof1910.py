from pathlib import Path
import sys
def patch(s):
 if 'Stair1910.openRF' in s:return s
 x='edge(Ia,bI,R2,NI,1,VI);return edges}'
 assert x in s
 s=s.replace(x,'edge(Ia,bI,R2,NI,1,VI);window.Stair1910.openRF(rim);return edges}',1)
 start=s.index(' for(const p of PH){rbox(a,p.x,p.y,RZ-4')
 end=s.index('rbox(a,p.x,p.y,RZ+3.4',start)
 s=s[:start]+''' // Stair1910: openings are cut in the deck itself. Both landings share
 // the last riser and handrail coordinates used on the 17th floor.
 for(const p of PH){
  const side=p.door,axis=p.x+side*2.94,gy=p.y-1.60
  for(const off of [-3.94,3.94])rbox(a,p.x,p.y+off,RZ-4,6,.12,7.4,RC.ph,RC.phTop)
  rbox(a,p.x-side*2.94,p.y,RZ-4,.12,7.76,7.4,RC.ph,RC.phTop)
  rbox(a,axis,p.y,RZ-4,.12,7.76,4,RC.ph)
  rbox(a,axis,p.y-3.19,RZ,.12,1.38,3.4,RC.ph,RC.phTop)
  rbox(a,axis,p.y+1.59,RZ,.12,4.58,3.4,RC.ph,RC.phTop)
  rbox(a,axis,gy,RZ+2.2,.12,1.8,1.2,RC.ph,RC.phTop)
  rbox(a,p.x,p.y,RZ+3.24,5.76,7.76,.16,RC.ph,RC.phTop)
  if(!near)rbox(a,axis,gy,RZ,.09,1.80,2.2,RC.door)
  if(near){
   for(const s of [-1,1]){
    rbox(a,axis+side*.025,gy+s*.895,RZ,.16,.062,2.24,RC.band)
    rbox(a,axis-side*.09,gy+s*1.34,RZ,.05,.9,2.2,RC.door)
   }
   rbox(a,axis+side*.025,gy,RZ+2.2,.16,1.85,.042,RC.band)
   rbox(a,axis+side*.090,gy,RZ+2.32,.025,.37,.125,'#94bfa5')
   const A=window.Stair1910,flight=A.roofPlan(side>0?'A':'B')
   A.draw(flight,{
    box:(x,z,y,w,d,h,c)=>{
     if(y+h< -3.66)return
     // Exterior rooftop only. Below the 17F soffit the storey has its own wall.
     if(h>6.9&&y< -6.9){h+=y+3.61;y=-3.61}
     rbox(a,x-260,18-z,RZ+y,w,d,h,c)
    },
    rod:(x,z,y,u,v,h,r,c)=>{
     if(Math.max(y,h)<-2.50)return
     const a0=new T.Vector3(x-260,RZ+y,z-18),b0=new T.Vector3(u-260,RZ+h,v-18),dir=b0.sub(a0),len=dir.length()
     if(len<.004)return
     const g=new T.CylinderGeometry(r,r,len,6,1,true),mat=LC(c)
     g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.clone().normalize()))
     g.translate(a0.x+dir.x*.5,a0.y+dir.y*.5,a0.z+dir.z*.5)
     roofPush(a,g,()=>mat);g.dispose()
    }
   })
   ''' +s[end:]
 assert 'CT={x:29.4,y:68.6,sx:7.6' in s and 'AH={x:50.6,y:68.6,sx:7.6' in s
 s=s.replace('CT={x:29.4,y:68.6,sx:7.6','CT={x:30.05,y:68.6,sx:6.30').replace('AH={x:50.6,y:68.6,sx:7.6','AH={x:49.95,y:68.6,sx:6.30').replace('CT.x+4.6,CT.y+4.9','CT.x+3.95,CT.y+4.9')
 return s
