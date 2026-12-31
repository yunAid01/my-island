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
