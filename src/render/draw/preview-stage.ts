import * as T from 'three'

export interface PreviewRenderer{
 readonly domElement:HTMLCanvasElement
 setSize(width:number,height:number,updateStyle?:boolean):void
 render(scene:T.Object3D,camera:T.Camera):void
}

export interface PreviewMount{
 readonly canvas:HTMLCanvasElement
 mount(host:HTMLElement,mode?:'append'|'prepend'):HTMLCanvasElement
 render(scene:T.Scene,camera:T.Camera):void
 snapshot(size:number):HTMLCanvasElement
}

let shared:PreviewRenderer|undefined

/** One off-screen GPU context; each dialog owns a small 2D presentation canvas. */
export function previewRenderer(factory:()=>PreviewRenderer=()=>new T.WebGLRenderer({alpha:true,antialias:true})){
 if(!shared){
  shared=factory()
  shared.domElement.setAttribute('aria-hidden','true')
 }
 return shared
}

/** Test hook to clear the cached preview renderer between isolated unit tests. */
export function resetPreviewRenderer(){
 shared=undefined
}

export function previewStage(
 width:number,
 height:number,
 drag?:{get:()=>number,set:(angle:number)=>void},
 factory?:()=>PreviewRenderer,
 createCanvas:()=>HTMLCanvasElement=()=>document.createElement('canvas')
):PreviewMount{
 const renderer=previewRenderer(factory)
 // The visible canvas must not migrate between dialogs. The pet's RAF loop,
 // a roster portrait, and the furniture/clothing display may render in turn.
 // Copy synchronously after render so no modal ever shows another modal's scene.
 const canvas=createCanvas()
 canvas.width=width;canvas.height=height
 canvas.setAttribute('aria-hidden','true')
 const display=canvas.getContext('2d')
 if(!display)throw Error('Preview display canvas unavailable')
 let pointer=-1,start=0,origin=0
 function bindDrag(){
  pointer=-1
  if(!drag){
   canvas.onpointerdown=null
   canvas.onpointermove=null
   canvas.onlostpointercapture=null
   return
  }
  canvas.onpointerdown=e=>{
   if(pointer!==-1)return
   start=e.clientX
   origin=drag.get()
   pointer=e.pointerId
   canvas.setPointerCapture(pointer)
  }
  canvas.onpointermove=e=>{
   if(pointer!==e.pointerId||!canvas.clientWidth)return
   drag.set(origin+(e.clientX-start)*Math.PI*2/canvas.clientWidth)
  }
  canvas.onlostpointercapture=()=>{pointer=-1}
 }
 function mount(host:HTMLElement,mode:'append'|'prepend'='append'){
  if(canvas.parentElement!==host){
   if(mode==='prepend')host.prepend(canvas)
   else host.append(canvas)
  }
  bindDrag()
  return canvas
 }
 function render(scene:T.Scene,camera:T.Camera){
  const source=renderer.domElement
  if(source.width!==width||source.height!==height)renderer.setSize(width,height,false)
  renderer.render(scene,camera)
  display!.clearRect(0,0,width,height)
  display!.drawImage(source,0,0,width,height)
 }
 function snapshot(size:number){
  const icon=createCanvas()
  icon.width=icon.height=size
  icon.setAttribute('aria-hidden','true')
  icon.getContext('2d')!.drawImage(canvas,0,0,size,size)
  return icon
 }
 return {canvas,mount,render,snapshot}
}
