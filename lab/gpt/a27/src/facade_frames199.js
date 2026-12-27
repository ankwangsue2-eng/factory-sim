// Keep both sides of every mullion even in the joined B5/B6 display.
// Budget the reveal using the next opening on the same curved shell.
winS().forEach(([s0,s1])=>{
 const z0=WIN_Y0,z1=WIN_Y1;
 const left=holes().filter(a=>a[1]<s0).reduce((r,v)=>Math.min(r,s0-v[1]),10);
 const right=holes().filter(a=>a[0]>s1).reduce((r,v)=>Math.min(r,v[0]-s1),10);
 const trim=x=>x<.2?.06:x<.5?.097:.25;
 const l=trim(left),r=trim(right);
 SR(s0-l,s0-.031,-.1,.02,z0-.35,z1+.4,STN);
 SR(s1+.031,s1+r,-.1,.02,z0-.35,z1+.4,STN);
 SR(s0-l,s1+r,-.1,.02,z1+.12,z1+.4,STN);
 SR(s0-l,s1+r,-.1,.02,z0-.35,z0-.1,STN);
 SR(s0-.031,s0,-.135,.195,z0,z1,AU);
 SR(s1,s1+.031,-.135,.195,z0,z1,AU);
 SR(s0,s1,.13,.216,z0,z0+.03,AU);
 SR(s0,s1,.13,.216,z1-.03,z1,AU);
});

