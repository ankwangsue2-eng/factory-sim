}else if(kind>6.5&&kind<7.5){
        b=wc*(2.0+.042*(hash21(floor(q*120.))-.5))*(.38+.62*contact);
      }else if((kind>1.5&&kind<2.5)||(kind>5.5&&kind<6.5)){
        // One surveyed world-space pattern. The lounge margin is inlaid in the slab.
        bool valet=kind>5.5;
        vec2 local=valet?q-vec2(303.6,-32.6):q;
        vec2 pitch=vec2(1.2,valet?.6:1.2);
        vec2 uv=local/pitch;
        vec2 fw=max(vec2(.0005),fwidth(q));
        vec2 dist=(.5-abs(fract(uv)-.5))*pitch;
        vec2 grout=(1.-smoothstep(vec2(.0),.002+fw*.6,dist))*min(vec2(1.),.004/fw);
        float vein=sin(dot(q,vec2(2.,1.4))+sin(q.x*7.32)*.32+sin(q.y*2.9)*1.8);
        vec3 cream=valet?vec3(.687,.597,.462):vec3(.838,.753,.638);
        b=cream*(1.+.024*(hash21(floor(uv))-.5)-.024*pow(max(0.,vein),16.));
        b=mix(b,valet?vec3(.552,.462,.332):vec3(.546,.487,.424),max(grout.x,grout.y));
        if(valet){
          vec2 edge=min(local,vec2(19.6,28.6)-local);
          float d=min(edge.x,edge.y), aa=max(.001,fwidth(d)*.5);
          b=mix(b,vec3(.156,.102,.060),1.-smoothstep(.125-aa,.125+aa,abs(d-.575)));
          b=mix(b,vec3(.391,.258,.112),(1.-smoothstep(.015-aa,.015+aa,abs(d-.715)))*min(1.,.04/aa));
          b=mix(b,vec3(.381,.381,.36),1.-smoothstep(.055-aa,.055+aa,d));
        }
        b=mix(vec3(.052,.068,.105),b*(.988+.022*sin(q.x*1.4)*sin(q.y*1.6)),contact);
      }else if(kind>2.5&&kind<4.5){
        vec2 uv=q/vec2(1.2,.6);
        vec2 f=abs(fract(uv)-.5);
        vec2 fw=max(vec2(.0005),fwidth(q));
        vec2 c=(.5-f)*vec2(1.2,.6);
        vec2 joint=(1.-smoothstep(vec2(.0),.0032+fw*.72,c))*min(vec2(1.),.009/fw);
        float crack=max(joint.x,joint.y);

