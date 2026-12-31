// One answer for how big the picture is. Phones report the window size late
// after a turn, and differently while the keyboard is up, so every camera takes
// its shape from the size the canvas was really given.
let wide=0,tall=0
export const viewWidth=()=>wide||innerWidth
export const viewHeight=()=>tall||innerHeight
export const viewRatio=()=>viewWidth()/Math.max(1,viewHeight())
export function measureView(box?:Element|null){
 const w=box?.clientWidth||innerWidth,h=box?.clientHeight||innerHeight,changed=w!==wide||h!==tall
 wide=w;tall=h
 return changed
}
type Lens={aspect:number,fov:number,updateProjectionMatrix():void}
/** Fits a lens to the picture. Upright phones get a wider one so the street around the player stays in view. */
export function shapeLens(lens:Lens,tall=lens.fov,wide=lens.fov,turn=1){
 const ratio=lens.aspect=viewRatio()
 lens.fov=ratio<turn?tall:wide;lens.updateProjectionMatrix()
 return ratio
}
