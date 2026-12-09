()=>{(()=>{SIM.setSpeed(12);window.__BURST=6;window.__STEP=50;const S=SIM,G=S.G;
const M=window.__MON={days:{},frozen:[],last:{},samp:{}};
const dd=()=>M.days[G.day]||(M.days[G.day]={made0:G.made,ship0:G.shipped,made:0,ship:0,trucks:0,rej0:S.REJ.items.length,checks:[]});
let lastTr=S.TR.state;
const f=()=>{requestAnimationFrame(f);if(G.speed!==12)S.setSpeed(12);const d=dd();d.made=G.made-d.made0;d.ship=G.shipped-d.ship0;d.rej=S.REJ.items.length-d.rej0;
 if(lastTr!=='leaving'&&S.TR.state==='leaving')d.trucks++;lastTr=S.TR.state;
 // frozen check: at 07:30,10:00,14:00 record workers not at work
 for(const [ck,nm] of [[6*60+25,'pl1'],[7*60+30,'pl2'],[12*60+20,'lunch']]){if(G.t>=ck&&!d[nm]){d[nm]=nm==='lunch'?{drvIn:S.F.driverIn,drvState:(S.W.find(w=>w.role==='지게차 운전')||{}).state}:{vis:S.W.filter(w=>w.root.visible).length,plain:S.W.filter(w=>w.root.visible&&w._plain).length}}}
 for(const ck of [7*60+30,10*60,14*60+30]){if(G.t>=ck&&!d['c'+ck]){d['c'+ck]=1;const bad=S.W.filter(w=>!w.dead&&w.absent<=0).filter(w=>!w.root.visible||w.root.position.z>40||w.state!=='work').map(w=>w.name+'/'+w.role+':'+w.state+(w.override?'+OV['+(w._hj||'')+'/'+(w._ppe&&w._ppe.busy||'')+'/'+(w._bh&&w._bh.busy||'')+(w._pdL?'/pd':'')+(w._edu?'/edu':'')+']':'')+(w.root.visible?'':'(inv)')+'@'+w.root.position.x.toFixed(0)+','+w.root.position.z.toFixed(0));d.checks.push(Math.floor(ck/60)+':'+(ck%60)+' '+bad.length+(bad.length?' '+bad.join(' '):''))}}
 // stuck detection: per worker position unchanged during work for >120 sim s while override
 if(S.PH()==='작업'){for(const w of S.W){const k=w.name;const p=w.root.position;const L=M.last[k];if(!L||Math.abs(L.x-p.x)+Math.abs(L.z-p.z)>.05){M.last[k]={x:p.x,z:p.z,t:G.simT}}else if(G.simT-L.t>150&&!L.rep){L.rep=1;M.frozen.push(G.day+'d '+k+' '+w.role+' '+w.state+(w.override?' OV':'')+' @'+p.x.toFixed(1)+','+p.z.toFixed(1))}}}
};f();
M.status=()=>({day:G.day,t:Math.floor(G.t/60)+':'+String(Math.floor(G.t%60)).padStart(2,'0'),ph:S.PH(),made:G.made,ship:G.shipped,conv:S.convParts.length,rej:S.REJ.items.length,tr:S.TR.state,fk:S.F.task,stop:G.stop,ev:!!G.ev,closed:!!G.closedToday,tick:window.__ticks,drv:(w=>w?[w.state,w.root.visible?1:0,w.override?1:0,w._pdL?1:0,w._bh&&w._bh.busy,w.root.position.x.toFixed(0)+','+w.root.position.z.toFixed(0)]:0)(S.W.find(w=>w.role==='지게차 운전')),din:S.F.driverIn,rp:S.robotPal.pal?S.robotPal.pal.items.length:-1,wrap:S.wrapZ.pal?(S.wrapZ.pal.wrapped?'W':'w'):'-',slots:S.slots.filter(s=>s.pal).length});
M.report=()=>({days:M.days,frozen:M.frozen});})()
;(()=>{const M=window.__MON;M.logs=[];M.craneOff=0;const lg=document.getElementById('lg');new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){const t=n.textContent;if(/TBM 완료|국민체조 —|오전 작업 시작|통근버스|탈의실/.test(t))M.logs.push(t.slice(0,60));if(/크레인 짐 아래/.test(t)&&SIM.PH()!=='작업')M.craneOff++}}).observe(lg,{childList:true});
let lh=SIM.hookT.clone();(function g(){requestAnimationFrame(g);const h=SIM.hookT;if(SIM.PH()!=='작업'&&SIM.PH()!=='밤'&&h.distanceTo(lh)>.001)M.craneMove=(M.craneMove||0)+1;lh.copy(h)})();
const rr=M.report;M.report=()=>Object.assign(rr(),{logs:M.logs,craneOff:M.craneOff,craneMoveFrames:M.craneMove||0,ovKill:window.__ovKill})})();
}