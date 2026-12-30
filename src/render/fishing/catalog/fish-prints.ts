import * as T from 'three'
import type {CatchRow} from '../../../world/wardrobe/bag.ts'
import {fishStage,sideView} from './fish-stage.ts'

export const printStyle=`
#fishBook .fishGrid .fishCard{grid-template-rows:auto clamp(74px,22vw,104px) auto auto;gap:5px;padding:9px 7px 11px;border:1px solid #b9d9ca;background:#f1f7e9;box-shadow:0 2px 0 #165f5112}
#fishBook .fishCard>strong{color:#194f4a;line-height:1.2}
#fishBook .fishPlate{width:100%;height:100%;position:relative;isolation:isolate;border-radius:13px;cursor:pointer;overflow:hidden;background:radial-gradient(ellipse at 35% 0%,#faffdd,transparent 65%),linear-gradient(160deg,#c6f6ea,#71c4ce)}
#fishBook .fishPlate:before{content:'';position:absolute;inset:78% 15% 1%;background:radial-gradient(ellipse,#14537348,transparent 67%)}
#fishBook .fishPlate:after{content:'';position:absolute;inset:0;background:radial-gradient(circle at 84% 29%,transparent 2px,#fff9 3px,transparent 4px),radial-gradient(circle at 89% 17%,transparent 1px,#fffa 2px,transparent 3px),linear-gradient(115deg,transparent 20%,#ffffff3b 21% 24%,transparent 25% 26%,#ffffff25 27% 35%,transparent 36%);z-index:-1}
#fishBook .fishPlate canvas{position:relative;display:block;width:100%;height:100%;object-fit:contain;transform:scaleY(-1)}
#fishBook .fishPlate.rare{background:radial-gradient(ellipse at 32% 8%,#fff4c0,transparent 72%),linear-gradient(158deg,#f4d589,#73c5c8)}
#fishBook .fishPlate.missing{background:linear-gradient(160deg,#deefe5,#a9d7da)}
#fishBook .fishPlate.missing canvas{opacity:.68}
@media(hover:hover) and (prefers-reduced-motion:no-preference){#fishBook .fishPlate canvas{transition:transform .24s}#fishBook .fishPlate:hover canvas{transform:scale(1.06,-1.06)}}
`
const w=280,h=160

// Use the game's existing WebGL context to make one small still per visible
// card. No animation loops, WebGL contexts or render targets per species.
export function fishPrints(){
 let stage:ReturnType<typeof fishStage>|undefined,target:T.WebGLRenderTarget|undefined
 let observer:IntersectionObserver|undefined
 const cards=new Map<HTMLCanvasElement,{row:CatchRow,exhibit:boolean}>()
 const pending=new Set<HTMLCanvasElement>()
 const clear=new T.Color()
 function attach(card:HTMLElement,row:CatchRow,exhibit:boolean,open:()=>void){
  card.classList.add('fishCard')
  const plate=document.createElement('div'),canvas=document.createElement('canvas')
  plate.className='fishPlate'+(!row.entry&&!exhibit?' missing':row.f.period==='rare'?' rare':'')
  plate.setAttribute('aria-hidden','true')
  plate.onclick=open
  plate.append(canvas)
  card.firstElementChild!.after(plate)
  cards.set(canvas,{row,exhibit})
  observer??=new IntersectionObserver(entries=>{
   for(const entry of entries){
    const elem=entry.target as HTMLCanvasElement
    if(entry.isIntersecting&&cards.has(elem))pending.add(elem)
    else pending.delete(elem)
   }
  })
  observer.observe(canvas)
 }
 function draw(renderer:T.WebGLRenderer){
  const canvas=pending.values().next().value
  if(!canvas)return
  pending.delete(canvas)
  observer!.unobserve(canvas)
  const {row,exhibit}=cards.get(canvas)!
  cards.delete(canvas)
  if(!canvas.isConnected)return
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  if(!target){
   target=new T.WebGLRenderTarget(w,h,{samples:Math.min(4,renderer.capabilities.maxSamples)})
   target.texture.colorSpace=T.SRGBColorSpace
  }
  stage??=fishStage()
  stage.pose(row,exhibit,4,...sideView(row.f))
  stage.frame(w,h,w/2,h/2,w-20,h-18)
  const previous=renderer.getRenderTarget(),alpha=renderer.getClearAlpha()
  renderer.getClearColor(clear)
  const print=ctx.createImageData(w,h)
  try{
   renderer.setRenderTarget(target)
   renderer.setClearColor(0,0)
   renderer.render(stage.scene,stage.camera)
   renderer.readRenderTargetPixels(target,0,0,w,h,new Uint8Array(print.data.buffer))
  }finally{
   renderer.setRenderTarget(previous)
   renderer.setClearColor(clear,alpha)
  }
  canvas.width=w;canvas.height=h
  ctx.putImageData(print,0,0)
  canvas.dataset.ready=''
 }
 function reset(){
  observer?.disconnect();observer=undefined
  pending.clear();cards.clear()
  stage?.dispose();stage=undefined
  target?.dispose();target=undefined
 }
 return {attach,draw,reset}
}
