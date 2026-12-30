import {PerspectiveCamera,Vector2,type WebGLRenderer,type Scene} from 'three'
import {tiers,threats,type Level} from '../../world/monsters/attack-marks.ts'
import {retreats} from '../../world/travel/retreat.ts'
import type {IslandId} from '../../world/land/islands.ts'

const css=`
#retreat .forge .ingredients{display:flex;gap:5px;flex-wrap:wrap}
#retreat .forge .ingredients span{border-radius:12px;color:#ffe1c7;background:#853f46;padding:6px 9px;font-size:12px}
#retreat .forge .ingredients span[data-ready=true]{background:#215950;color:#ccffe0}
#retreat .forge .make{width:100%;border-radius:13px;background:#ffdc83;color:#472d24}
#retreat .forge .make:disabled{background:#d3ccdb;color:#4a4355;cursor:default}
#retreat .forge progress{margin:3px auto 13px}
#retreat .forge p[role=status]{margin:12px auto}
@media(orientation:portrait),(max-width:530px){#retreat .forge .ingredients{justify-content:center}}

#retreat.picking[open]{justify-content:center;align-items:flex-end;background:linear-gradient(90deg,transparent 40%,#120f3269)}
#retreat.picking>:not(.difficulty){display:none}
#retreat .difficulty{color:#fff4da;padding:20px;width:min(346px,44vw);overflow:auto;max-height:100%;border:2px solid #fff5cc99;background:linear-gradient(155deg,#312950fa,#201e38f7);border-radius:26px;box-shadow:0 8px 30px #26193655}
#retreat .difficulty[hidden]{display:none}
#retreat .difficulty small{font-size:13px;color:var(--accent);font-weight:800}
#retreat .difficulty h2{margin:6px 0;font-size:23px;line-height:1.25}
#retreat .difficulty p{margin:6px 0 15px;line-height:1.45;color:#ede8ff;font-size:14px;word-break:keep-all}
#retreat .levels{display:grid;gap:8px}
#retreat .levels button{padding:9px 12px 9px 9px;border-radius:13px;display:flex;gap:10px;align-items:center;color:#352d45;box-shadow:0 3px #130e295e}
#retreat .levels button:hover,#retreat .levels button:focus-visible{background:#ffedb7}
#retreat .levels b{font-size:18px;border-radius:14px;background:#196756;color:white;width:40px;line-height:40px}
#retreat .levels button:nth-child(2) b{background:#604b9c}
#retreat .levels button:nth-child(3) b{background:#a03b32}
#retreat .levels span{font-size:13px}
#retreat .levels em{margin-left:auto;font-style:normal;font-size:13px;color:#7c3446}
#retreat .difficulty .cancel{display:block;margin:10px auto 0;padding:6px 14px;background:transparent;box-shadow:none;color:#fff1cf;font-size:14px}
@media(orientation:portrait),(max-width:530px){
 #retreat.picking[open]{justify-content:flex-end;align-items:center;background:linear-gradient(transparent 42%,#120f3269)}
 #retreat .difficulty{width:min(100%,410px);padding:14px 12px 7px;text-align:center}
 #retreat .difficulty h2{font-size:19px;margin:3px 0}
 #retreat .difficulty p{font-size:12px;margin:3px auto 10px}
 #retreat .levels{grid-template-columns:repeat(3,1fr);gap:6px}
 #retreat .levels button{flex-direction:column;gap:4px;padding:7px 0}
 #retreat .levels b{width:35px;line-height:32px;font-size:16px}
 #retreat .levels span,#retreat .levels em{font-size:12px;margin:0}
 #retreat .difficulty .cancel{margin-top:5px}
}
@media(max-height:440px) and (orientation:landscape){
 #retreat .difficulty{padding:11px 13px}
 #retreat .difficulty h2{font-size:18px;margin:1px 0}
 #retreat .difficulty p{font-size:12px;margin:4px auto 9px}
 #retreat .levels button{padding:4px 8px;gap:7px}
 #retreat .levels b{width:34px;line-height:32px}
 #retreat .levels em,#retreat .levels span{font-size:12px}
 #retreat .difficulty .cancel{margin-top:4px}
}`

type Battle=typeof import('../monsters/hollow.ts')['hollow']
// The arena arrives in the later part of the authenticated game download.
// A closed portal must never launch a delayed fight on another island.
export function gateChoice<T>(ready:Promise<T|undefined>,enter:(level:Level,fight:T)=>void,notice:(text:string)=>void){
 let request=0
 return {
  async start(level:Level){
   const token=++request,fight=await ready
   if(token!==request)return
   if(fight)enter(level,fight)
   else notice('전투장을 불러오지 못했어. 다시 접속해 줘.')
  },
  cancel(){request++}
 }
}

export function gateMenu(panel:HTMLDialogElement,choose:(level:Level,fight:Battle)=>void,cancel:()=>void,notice:(s:string)=>void){
 const load=gateChoice(import('../monsters/hollow.ts').then(m=>m.hollow,()=>undefined),choose,notice)
 const sheet=document.createElement('style')
 sheet.textContent=css
 document.head.append(sheet)
 const card=document.createElement('section')
 card.className='difficulty'
 panel.append(card)
 card.hidden=true
 const title=document.createElement('h2'),tip=document.createElement('p'),label=document.createElement('small')
 const row=document.createElement('div')
 row.className='levels'
 const leave=document.createElement('button')
 leave.className='cancel';leave.textContent='돌아가기';leave.onclick=cancel
 card.append(label,title,tip,row,leave)
 for(const tier of ['하','중','상'] as const){
  const btn=document.createElement('button')
  btn.dataset.level=tier
  const name=document.createElement('b'),pace=document.createElement('span'),life=document.createElement('em')
  name.textContent=tier
  pace.textContent={하:'천천히 연습',중:'기본 전투',상:'빠른 도전'}[tier]
  life.textContent='체력 '+tiers[tier].life
  btn.append(name,pace,life)
  btn.onclick=()=>load.start(tier)
  row.append(btn)
 }
 const draw=showLandmark(card,'gate')
 function show(id:IslandId,level:Level,wins:number){
  label.textContent='난이도 선택   ·   3라운드   ·   '+wins+'승'
  title.textContent=retreats[id].dungeon
  tip.textContent=threats[id]+'의 빛이 차오르면 피해요.'
  panel.classList.add('picking')
  panel.setAttribute('aria-label',title.textContent+' 난이도 선택')
  panel.style.setProperty('--accent','#'+retreats[id].accent.toString(16).padStart(6,'0'))
  card.hidden=false
  if(!panel.open)panel.showModal()
  row.querySelector<HTMLElement>('[data-level="'+level+'"]')?.focus({preventScroll:true})
 }
 return {show,draw,active:()=>!card.hidden,hide(){load.cancel();card.hidden=true;panel.classList.remove('picking')}}
}

export function showLandmark(card:HTMLElement,kind:'gate'|'forge'){
 const camera=new PerspectiveCamera(39,1,.05,160),size=new Vector2(),small=kind==='forge'
 return function draw(renderer:WebGLRenderer,scene:Scene){
  const gate=scene.getObjectByName('retreat-'+kind)
  if(!gate)return false
  const {x,y,z}=gate.position
  const {x:w,y:h}=renderer.getSize(size)
  const narrow=w<=h||w<=530
  const du=narrow?0:Math.min(w*.49,card.offsetWidth+w*.03)
  const dv=narrow?Math.min(h*.58,card.offsetHeight+h*.038):0
  // Fit the whole monument into the part of the viewport left by the controls.
  const d=Math.max((small?5.15:8.05)*h/(h-dv),(small?5.35:8.45)*h/(w-du))*.5/Math.tan(camera.fov*Math.PI/360)
  // A nearby building can stand between the lot and the camera on a
  // portrait screen. Clip the foreground before projecting either facade.
  camera.near=Math.max(.05,d-(small?2.15:3.25))
  camera.far=d+160
  camera.setViewOffset(w,h,du/2,dv/2,w,h)
  camera.position.set(x+.14*d,y+(small?1.73:3.14)+.23*d,z+d)
  camera.lookAt(x,y+(small?1.73:3.14),z-(small?0:.45))
  renderer.render(scene,camera)
  return true
 }
}
