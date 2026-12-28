// Turning my head at the table: drag the cloth or the room, or press an edge
// button. Let go and the view settles back on my own cards.
export function tableGaze(box:HTMLElement,changed:()=>void,calm:boolean){
 const buttons=([-1,1] as const).map(side=>{
  const b=document.createElement('button');b.type='button';b.className='ct-look';b.dataset.look=String(side);b.textContent=side<0?'‹':'›';b.setAttribute('aria-label',side<0?'왼쪽 친구 보기':'오른쪽 친구 보기')
  b.onclick=()=>{held=held===side?0:side;until=held?performance.now()+6000:0;mark();changed()}
  box.append(b);return b
 })
 let yaw=0,most=0,rest=0,held=0,until=0,drag:{id:number,x:number,from:number}|undefined
 const clamp=(v:number)=>Math.max(-most,Math.min(most,v))
 const mark=()=>buttons.forEach((b,i)=>{b.hidden=most<.42;b.setAttribute('aria-pressed',String(held===(i?1:-1)))})
 box.addEventListener('pointerdown',e=>{
  if(e.button||most<.2||(e.target as Element).closest('button'))return
  drag={id:e.pointerId,x:e.clientX,from:yaw};held=0;mark();box.setPointerCapture(e.pointerId)
 })
 box.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId){yaw=clamp(drag.from+(e.clientX-drag.x)/box.clientWidth*2.1);changed()}})
 const drop=(e:PointerEvent)=>{if(drag?.id===e.pointerId){drag=undefined;until=performance.now()+2200;changed()}}
 box.addEventListener('pointerup',drop);box.addEventListener('pointercancel',drop)
 return {
  yaw:()=>yaw,
  // `rest` is where the eyes belong right now, such as the fan I draw from.
  limits(next:number,natural:number){most=next>.35?Math.min(1.2,next):0;rest=clamp(natural);mark()},
  // True while the view is still turning.
  step(dt:number){
   const now=performance.now();if(held&&now>until){held=0;mark()}
   if(drag||!held&&now<until)return true
   const goal=held?-held*most:rest,gap=goal-yaw
   if(Math.abs(gap)<.002){if(!gap)return false;yaw=goal;return true}
   yaw=calm?goal:yaw+gap*Math.min(1,dt*6);return true
  },
  reset(){yaw=rest=0;held=0;drag=undefined;until=0}
 }
}
