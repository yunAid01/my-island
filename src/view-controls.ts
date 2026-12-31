import * as T from 'three'
import {measureView,viewHeight,viewRatio,viewWidth} from './render/draw/view-size.ts'
export function viewControls(camera:T.OrthographicCamera,walkLens:T.PerspectiveCamera,renderer:T.WebGLRenderer,quality:{resize:()=>void},el:(id:string)=>HTMLElement,swap:()=>void,greet:()=>void,setZoom:(value:number)=>void){
 let zoom=1
 const box=el('game')
function resize(){
 measureView(box)
 quality.resize()
 const a=viewRatio(),h=(a<1?Math.max(6.6,4.45/a):5.35)*zoom
 walkLens.aspect=a
 walkLens.updateProjectionMatrix()
 Object.assign(camera,{top:h,bottom:-h,left:-h*a,right:h*a})
 camera.updateProjectionMatrix()
 renderer.setSize(viewWidth(),viewHeight())
}
window.onresize=resize
// Turning a phone or folding the browser bars can settle after the resize event.
if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{if(measureView(box))resize()}).observe(box)
el('switch').onclick=swap
el('wave').onclick=greet
el('zoom').onclick=()=>{
 zoom=zoom===1?1.85:1
 setZoom(zoom)
 el('zoom').textContent=zoom===1?'멀리 보기':'가까이 보기'
 resize()
}
resize()
 return resize
}
