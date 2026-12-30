import type * as T from 'three'

type Compiled={isReady:()=>boolean}
const pause=(ms:number)=>new Promise<void>(done=>{setTimeout(done,ms)})
// Hand every material to the graphics driver at once and let it work on them side
// by side. Drawing without this waits for each program in turn, for seconds.
export async function warmShaders(renderer:T.WebGLRenderer,scene:T.Scene,camera:T.Camera,limit=9000){
 const before=new Set<unknown>(renderer.info.programs??[])
 renderer.compile(scene,camera)
 const fresh=((renderer.info.programs??[]) as unknown as Compiled[]).filter(p=>!before.has(p))
 const end=performance.now()+limit
 while(fresh.some(p=>!p.isReady())&&performance.now()<end)await pause(12)
}
