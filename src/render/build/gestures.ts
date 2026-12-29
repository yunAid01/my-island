// One finger or the left button works on the piece; two fingers, the wheel or
// the right button move the view.
export type Touch={x:number,y:number}
export type Hands={down:(p:Touch)=>void,move:(p:Touch,start:Touch,moved:boolean)=>void,up:(p:Touch,start:Touch,moved:boolean)=>void,cancel:()=>void,hover:(p:Touch)=>void,pan:(dx:number,dy:number)=>void,zoom:(k:number)=>void}
export function gestures(stage:HTMLElement,h:Hands){
 const live=new Map<number,Touch>()
 let start:Touch|undefined,moved=false,sliding=false,mode:'one'|'two'|'pan'|undefined,span=0,middle:Touch={x:0,y:0}
 const at=(e:PointerEvent):Touch=>({x:e.clientX,y:e.clientY})
 const pair=()=>{const [a,b]=[...live.values()] as [Touch,Touch];return {d:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2}}
 stage.onpointerdown=e=>{
  stage.setPointerCapture(e.pointerId);live.set(e.pointerId,at(e))
  if(live.size===1){
   start=at(e);moved=false;mode=e.button===0?'one':'pan';sliding=mode==='pan';middle=start
   if(mode==='one')h.down(start)
  }else if(live.size===2){if(mode==='one')h.cancel();mode='two';const p=pair();span=p.d;middle=p}
 }
 stage.onpointermove=e=>{
  if(!live.has(e.pointerId)){if(e.pointerType!=='touch')h.hover(at(e));return}
  const p=at(e);live.set(e.pointerId,p)
  if(mode==='two'&&live.size===2){const q=pair();h.pan(q.x-middle.x,q.y-middle.y);if(span>8&&q.d>8)h.zoom(q.d/span);span=q.d;middle=q;return}
  if(sliding){h.pan(p.x-middle.x,p.y-middle.y);middle=p;return}
  if(mode==='one'&&start){moved||=Math.hypot(p.x-start.x,p.y-start.y)>7;h.move(p,start,moved)}
 }
 const end=(e:PointerEvent,lost:boolean)=>{
  if(!live.delete(e.pointerId))return
  if(mode==='one'&&start){if(lost)h.cancel();else h.up(at(e),start,moved)}
  // The second finger of a pinch must not turn into a stray tap.
  if(live.size)mode='two';else{mode=undefined;start=undefined}
  sliding=false
 }
 stage.onpointerup=e=>end(e,false);stage.onpointercancel=e=>end(e,true)
 stage.oncontextmenu=e=>e.preventDefault()
 stage.addEventListener('wheel',e=>{e.preventDefault();h.zoom(Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.0017))},{passive:false})
}
