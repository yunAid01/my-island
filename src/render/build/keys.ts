const steps:Record<string,[number,number]>={ArrowLeft:[-.08,0],ArrowRight:[.08,0],ArrowUp:[0,-.08],ArrowDown:[0,.08]}
// Everything the table does with a mouse also has a key.
export function buildKeys(dialog:HTMLElement,run:(action:string)=>void,nudge:(x:number,z:number)=>void){
 dialog.onkeydown=e=>{
  e.stopPropagation()
  if(e.isComposing||e.altKey)return
  if(e.ctrlKey||e.metaKey){
   const act=e.code==='KeyY'||e.code==='KeyZ'&&e.shiftKey?'redo':e.code==='KeyZ'?'undo':''
   if(act){e.preventDefault();run(act)}
   return
  }
  if(e.target instanceof HTMLInputElement)return
  const step=steps[e.code]
  if(step){e.preventDefault();nudge(...step)}
  if(e.code==='KeyR')run(e.shiftKey?'left':'right')
  if(e.code==='Delete'||e.code==='Backspace')run('remove')
 }
}
