// 아주 작은 가짜 화면
class E{constructor(t){this.tag=t;this.ch=[];this.at={};this.style={};this.ev={};this.dataset={};this.className='';this.classList={add:c=>{this.className+=' '+c},remove:c=>{this.className=this.className.split(' ').filter(x=>x!==c).join(' ')},contains:c=>this.className.split(' ').includes(c),toggle(){}};this.scrollLeft=this.scrollTop=this.clientWidth=this.clientHeight=this.width=this.height=0;}
append(...k){for(const x of k){if(x instanceof E)x.parent=this;this.ch.push(x);}}before(){}after(){}prepend(...k){this.append(...k)}remove(){if(this.parent)this.parent.ch=this.parent.ch.filter(x=>x!==this)}replaceChildren(...k){this.ch=[];this.append(...k)}replaceWith(){}
setAttribute(k,v){if(k==='id')this.id=String(v);else if(k==='class')this.className=v;else this.at[k]=v}getAttribute(k){return this.at[k]}removeAttribute(){}addEventListener(k,f){this.ev[k]=f}scrollTo(){}get isConnected(){return true}closest(){return null}getBoundingClientRect(){return{top:400,left:0,width:0,height:0}}focus(){}
getContext(){return new Proxy({},{get:(t,k)=>k in t?t[k]:()=>({data:[]}),set:()=>true})}
get textContent(){return this.ch.map(x=>x instanceof E?x.textContent:String(x)).join('')}set textContent(v){this.ch=[v]}get children(){return this.ch.filter(x=>x instanceof E)}get firstChild(){return this.ch[0]||null}
all(){return this.children.flatMap(c=>[c,...c.all()])}is(s){return s.split(',').some(q=>{q=q.trim();const m=/^([a-z0-9]*)((?:[#.][\w-]+)*)$/i.exec(q);if(!m)return false;if(m[1]&&m[1]!==this.tag)return false;return (m[2].match(/[#.][\w-]+/g)||[]).every(p=>p[0]==='#'?this.id===p.slice(1):this.className.split(' ').includes(p.slice(1)))})}
querySelectorAll(s){const p=s.trim().split(/\s+/);let l=[this];for(const q of p)l=[...new Set(l.flatMap(e=>e.all().filter(x=>x.is(q))))];return l}querySelector(s){return this.querySelectorAll(s)[0]||null}
click(){const e={stopPropagation(){},preventDefault(){},target:this};if(this.ev.click)this.ev.click(e);else if(this._on)this._on(e)}}
const body=new E('body'),head=new E('head');const ui=new E('div');ui.id='ui';body.append(ui);
const doc={createElement:t=>new E(t),createElementNS:(n,t)=>new E(t),body,head,documentElement:new E('html'),getElementById:i=>body.querySelector('#'+i),querySelector:s=>body.querySelector(s),querySelectorAll:s=>body.querySelectorAll(s),addEventListener(){}};
module.exports={E,doc,ui,body};
