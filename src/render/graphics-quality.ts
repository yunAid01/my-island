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
// A device with room to spare earns the sharp picture; if it cannot hold it,
// auto steps back once and does not try again.
export function qualityController(initial:Quality='auto'){
 let mode=initial,current:Tier=mode==='auto'?'standard':mode
 let last:number|undefined,ms=0,count=0,slow=0,fast=0,sharp=true
 const reset=()=>{last=undefined;ms=count=slow=fast=0}
 return {
  mode:()=>mode,tier:()=>current,reset,
  choose(next:Quality){
   if(next===mode)return
   mode=next;current=next==='auto'?'standard':next;sharp=true;reset()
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
    fast=sharp&&mean<30?fast+1:0
    if(slow>=2){current='low';slow=fast=0}
    else if(fast>=2){current='high';slow=fast=0}
   }else if(current==='high'){
    slow=mean>36?slow+1:0
    if(slow>=2){current='standard';sharp=false;slow=fast=0}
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
export function graphicsQuality(renderer:WebGLRenderer,sun:DirectionalLight,software:boolean,resetInput:()=>void,warm?:()=>Promise<void>){
 let initial:Quality='auto'
 try{initial=storedQuality(localStorage.getItem(key))}catch{}
 const control=qualityController(initial)
 const button=document.createElement('button');button.id='graphicsQuality';button.textContent='화질';button.setAttribute('aria-haspopup','dialog')
 document.getElementById('leftHUD')!.append(button)
 const dialog=document.createElement('dialog');dialog.id='graphicsPanel';dialog.setAttribute('aria-label','그래픽 화질')
 dialog.style.cssText='width:min(340px,88vw);max-height:85dvh;border:3px solid #d6ad70;border-radius:22px;background:#fff9e9;color:#624727;padding:18px;box-shadow:0 12px 40px #173b5366;text-align:left;box-sizing:border-box;'
 dialog.innerHTML='<h2 style="margin:0 0 12px;font-size:19px">그래픽 화질</h2><label for="qualityMode">화질 모드 (이 기기에만 저장)</label><select id="qualityMode" style="display:block;width:100%;margin:9px 0;padding:9px;border-radius:12px;font:inherit;color:inherit;background:#fff">'+
 Object.entries(names).map(([value,label])=>'<option value="'+value+'">'+label+'</option>').join('')+
 '</select><p id="qualityStatus" style="min-height:2.5em;font-size:13px;line-height:1.5"></p><small>자동은 느린 화면이 지속되면 그림자와 해상도를 조절해요. 게임 속도·저장·멀티플레이는 바뀌지 않아요.</small><div style="margin-top:13px;text-align:right"><button type="button">닫기</button></div>'
 document.body.append(dialog)
 const select=dialog.querySelector<HTMLSelectElement>('select')!,status=dialog.querySelector<HTMLElement>('#qualityStatus')!
 let last='',warming=false
 function apply(){
  const tier=control.tier(),mode=control.mode()
  const settings=qualitySettings(tier,devicePixelRatio,innerWidth,software)
  const sig=[tier,settings.ratio,settings.shadowSize].join('/')
  if(sig!==last){applyQuality(renderer,sun,settings);last=sig}
  button.dataset.tier=tier;button.dataset.mode=mode
  status.textContent='현재 '+names[tier]+' · '+(settings.shadowSize?'그림자 켬':'동적 그림자 끔')+(software?' (소프트웨어 렌더링)':'')
 }
 button.onclick=()=>{resetInput();control.reset();select.value=control.mode();apply();dialog.showModal()}
 dialog.querySelector('button')!.onclick=()=>dialog.close()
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
