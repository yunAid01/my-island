// Loads something once for each version. A load that fails is tried again, a
// little later each time, and at once on the next visit; it is never given up.
const first=2000,most=30000
export function retried(load:()=>Promise<void>){
 let done=-1,busy=false,wait=0,next=0,at=0
 return {
  /** Called every frame while the thing is in view; `now` in milliseconds. */
  want(version:number,now:number){
   at=now
   if(busy||done===version||now<next)return
   busy=true
   void load().then(()=>{done=version;wait=0;next=0},()=>{wait=Math.min(most,wait*2||first);next=at+wait}).finally(()=>{busy=false})
  },
  /** Out of view: the next look does not wait. */
  leave(){wait=0;next=0},
  /** Somebody else may have changed it meanwhile: load afresh. */
  again(){done=-1;wait=0;next=0}
 }
}
