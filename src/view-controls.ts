import * as T from 'three'
export function viewControls(camera:T.OrthographicCamera,walkLens:T.PerspectiveCamera,renderer:T.WebGLRenderer,quality:{resize:()=>void},el:(id:string)=>HTMLElement,swap:()=>void,greet:()=>void,setZoom:(value:number)=>void){
 let zoom=1
function resize(){
 quality.resize()
 walkLens.aspect=innerWidth/innerHeight
 walkLens.updateProjectionMatrix()
 const a=innerWidth/innerHeight,h=(a<1?Math.max(6.6,4.45/a):5.35)*zoom
 Object.assign(camera,{top:h,bottom:-h,left:-h*a,right:h*a})
 camera.updateProjectionMatrix()
 renderer.setSize(innerWidth,innerHeight)
}
window.onresize=resize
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
