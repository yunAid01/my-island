import {islandSettings} from './island-settings.ts'
import type {WebGLRenderer,DirectionalLight} from 'three'

export type Tier='low'|'standard'|'high'
export type Quality='auto'|Tier
const key='kkuik.graphics-quality.v1'
export function storedQuality(value:string|null):Quality{
 return value==='low'||value==='standard'||value==='high'?value:'auto'
}
export function qualitySettings(tier:Tier,dpr:number,width:number,software:boolean){
 const cap=tier==='high'?1.7:tier==='standard'?1.15:.75
 const ratio=software?(tier==='low'?.4:.52):Math.min(dpr,cap)
 return {ratio,shadowSize:software||tier==='low'?0:tier==='standard'||width<700?1024:2048}
}

// A two-window slowdown triggers a downshift (about 5 seconds).
// Recovery waits for four good windows, with a wide hysteresis band.
export function qualityController(initial:Quality='auto'){
 let mode=initial,current:Tier=mode==='auto'?'standard':mode
 let last:number|undefined,ms=0,count=0,slow=0,fast=0
 const reset=()=>{last=undefined;ms=count=slow=fast=0}
 return {
  mode:()=>mode,tier:()=>current,reset,
  choose(next:Quality){
   if(next===mode)return
   mode=next;current=next==='auto'?'standard':next;reset()
  },
  sample(now:number,active:boolean){
   if(mode!=='auto'||!active){reset();return}
   const dt=last===undefined?0:now-last
   last=now
   if(dt<=0)return
   if(dt>1000){reset();last=now;return}
   ms+=dt;count++
   if(ms<2500)return
   const mean=ms/count
   ms=count=0
   if(current==='standard'){
    slow=mean>39?slow+1:0
    if(slow>=2){current='low';slow=fast=0}
   }else if(current==='low'){
    fast=mean<23?fast+1:0
    if(fast>=4){current='standard';slow=fast=0}
   }
  }
 }
}

export function applyQuality(renderer:WebGLRenderer,sun:DirectionalLight,settings:ReturnType<typeof qualitySettings>){
 if(renderer.getPixelRatio()!==settings.ratio)renderer.setPixelRatio(settings.ratio)
 const enabled=settings.shadowSize>0
 renderer.shadowMap.enabled=enabled
 // Also drops the shadow from the light set, so materials recompile without it.
 // Otherwise they keep reading the discarded map and the ground turns dark.
 sun.castShadow=enabled
 const shadow=sun.shadow
 if(!enabled&&shadow.map){shadow.map.dispose();shadow.map=null}
 if(enabled&&shadow.mapSize.x!==settings.shadowSize){
  shadow.map?.dispose();shadow.map=null
  shadow.mapSize.set(settings.shadowSize,settings.shadowSize)
  shadow.needsUpdate=true
 }
}

const names:Record<Quality,string>={auto:'자동',low:'저사양',standard:'표준',high:'고화질'}
export function graphicsQuality(renderer:WebGLRenderer,sun:DirectionalLight,software:boolean,resetInput:()=>void,warm?:()=>Promise<void>,active=()=>0){
 let initial:Quality='auto'
 try{initial=storedQuality(localStorage.getItem(key))}catch{}
 const control=qualityController(initial)
 const button=document.createElement('button');button.id='graphicsQuality';button.textContent='설정';button.setAttribute('aria-haspopup','dialog')
 document.getElementById('leftHUD')!.append(button)
 const {dialog,show}=islandSettings(names,active)
 const select=dialog.querySelector<HTMLSelectElement>('select')!,status=dialog.querySelector<HTMLElement>('#qualityStatus')!
 let last='',warming=false
 function apply(){
  const tier=control.tier(),mode=control.mode()
  const settings=qualitySettings(tier,devicePixelRatio,innerWidth,software)
  const sig=[tier,settings.ratio,settings.shadowSize].join('/')
  if(sig!==last){applyQuality(renderer,sun,settings);last=sig}
  button.dataset.tier=tier;button.dataset.mode=mode
  status.textContent=mode==='auto'?'화면이 느려지면 화질을 맞춰요. 지금은 '+names[tier]+'이에요.':'이 기기에서만 '+names[mode]+'로 보여요.'
 }
 button.onclick=()=>{resetInput();control.reset();select.value=control.mode();apply();show()}
 dialog.onclose=()=>{resetInput();control.reset()}
 select.onchange=()=>{
  const next=storedQuality(select.value);control.choose(next)
  try{localStorage.setItem(key,next)}catch{}
  apply()
 }
 apply()
 return {open:()=>dialog.open,resize:apply,frame(now:number,active:boolean){
  const before=control.tier()
  control.sample(now,active)
  if(before===control.tier()||warming)return
  // Losing or gaining shadows changes every material. Prepare those programs
  // while the old picture keeps moving, then switch in a single frame.
  const lit=sun.castShadow,next=qualitySettings(control.tier(),devicePixelRatio,innerWidth,software).shadowSize>0
  if(!warm||next===lit){apply();return}
  warming=true
  sun.castShadow=next
  const ready=warm()
  sun.castShadow=lit
  void ready.finally(()=>{warming=false;apply()})
 }}
}
