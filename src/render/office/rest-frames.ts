/** A far island draws in a frame of its own. Hold its next picture until the sheet is put away. */
export function restFrames(){
 const frames=[...document.querySelectorAll('iframe')].flatMap(({contentWindow:view})=>{
  // A frame from elsewhere keeps its own time.
  try{if(!view?.requestAnimationFrame)return []}catch{return []}
  const draw=view.requestAnimationFrame,held:FrameRequestCallback[]=[]
  view.requestAnimationFrame=run=>held.push(run)
  return [()=>{view.requestAnimationFrame=draw;for(const run of held)draw.call(view,run)}]
 })
 return ()=>{for(const wake of frames)wake()}
}
