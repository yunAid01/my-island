// Work that can stop after every small step, so a frame never waits for all of
// it. `finish` does the rest at once and gives the same answer.
export type Slow<T>=Generator<void,T,void>
export function finish<T>(work:Slow<T>){
 for(;;){
  const step=work.next()
  if(step.done)return step.value
 }
}
// A shared purse of milliseconds per frame: true once the work is done.
export function purse(clock=()=>performance.now()){
 let frame=NaN,spent=0
 return (work:Slow<unknown>,now:number,most:number)=>{
  if(now!==frame){frame=now;spent=0}
  const from=clock(),left=most-spent
  let done=false
  while(!done&&clock()-from<left)done=!!work.next().done
  spent+=clock()-from
  return done
 }
}
