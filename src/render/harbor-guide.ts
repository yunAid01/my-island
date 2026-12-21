import * as T from 'three'
import {tourStops} from '../world/harbor-tour.ts'
import {ground} from '../world/journey.ts'
import {harbor} from '../world/harbor.ts'
import {ids,names,type Region} from '../world/terrain.ts'
import {stride} from '../world/footpath.ts'
import type {Walk} from './autowalk.ts'
import {group,box,batch} from './toys.ts'
import {carve} from './carvings.ts'
import {tailored} from './tailoring.ts'
import {contactShade} from './daylight.ts'

type Point={x:number,z:number}
type Host={walk:Walk,busy:()=>boolean,path:()=>Point[],reset:()=>void,notice:(text:string)=>void,travel:()=>void}
const plum=0x283954,cream=0xfff7dc,gold=0xffb729,teal=0x147978,red=0xfe5e4a
const jackets=[0x127977,0xa53632,0x2776b3,0x3a4998,0x248249,0x66418f,0xb74e36,0x925035,0x544a94]

// A little penguin in a double-breasted officer's coat. Keep the scarf,
// peaked cap and the paddle-shaped sleeves readable from above the dock.
function officer(scene:T.Scene){
 const root=group(scene),body=group(root,0,.47),head=group(body,0,.701,.034)
 const uniform=group(body),face=group(head),eyes=group(head),hat=group(head)
 root.name='harbor-guide'
 contactShade(root,1.46)()
 const jacket=tailored(body,'shirt',teal,0,.018,0,.87,.69,.731)
 jacket.material=jacket.material.clone()
 tailored(uniform,'brim',cream,0,-.218,0,.86,.084,.716)
 tailored(uniform,'brim',red,0,.281,0,.83,.116,.707)
 tailored(uniform,'pouch',red,0,.206,.361,.142,.159,.104)
 carve('leaf',uniform,red,.085,.113,.357,.077,.155,.055).rotation.z=.26
 const limbs=[-1,1].map(s=>{
  const foot=tailored(root,'shoe',gold,s*.174,.099,.052,.313,.193,.454)
  const arm=group(body,s*.361,.187,.006)
  tailored(arm,'mitt',plum,0,-.18,0,.217,.459,.276)
  tailored(arm,'brim',gold,0,-.196,0,.237,.066,.296)
  tailored(arm,'brim',cream,0,-.125,0,.236,.042,.293)
  for(let i=0;i<2;i++)carve('pin',uniform,gold,.183*s,.061-.141*i,.338,.036,.036,.019)
  box(uniform,gold,s*.32,.246,.078,.141,.061,.395).rotation.z=-s*.31
  // Two ivory face patches meet just above the beak.
  tailored(face,'pouch',cream,s*.178,-.059,.33,.524,.589,.353).rotation.z=-s*.154
  carve('eye',eyes,0x271e29,s*.215,.002,.506,.044,.065,.029)
  carve('spark',eyes,cream,s*.215-.007,.026,.535,.014)
  carve('streak',face,0xff8e74,s*.309,-.094,.482,.067,.033,.021).rotation.y=s*.39
  return {s,foot,arm}
 })
 tailored(face,'cheeks',plum,0,0,0,.846,.89,.726)
 carve('beak',face,0xc96a2a,0,-.108,.532,.128,.066,.079)
 carve('beak',face,gold,0,-.073,.556,.144,.064,.104)
 hat.rotation.z=-.089
 tailored(hat,'cap',cream,0,.516,-.046,1.136,.416,1.062)
 tailored(hat,'brim',plum,0,.414,-.035,1.081,.147,.985)
 tailored(hat,'brim',plum,0,.354,.337,.912,.079,.516).rotation.x=.133
 tailored(hat,'brim',gold,0,.445,-.034,1.104,.043,1.008)
 carve('crest',hat,teal,0,.543,.446,.156,.162,.046)
 carve('spark',hat,gold,0,.537,.507,.103,.12,.032)
 for(const g of [hat,face,eyes,uniform])batch(g)
 let phase=0
 function animate(t:number,d:number,wave:boolean,id:Region){
  jacket.material.color.setHex(jackets[ids.indexOf(id)]!)
  phase+=d*3.59
  const moving=Math.min(1,d*44)
  body.position.y=.47+.009*Math.sin(t*2.31)+.036*Math.abs(Math.sin(phase))*moving
  body.rotation.z=.078*Math.sin(phase)*moving
  head.rotation.y=.084*Math.sin(t*1.7)
  head.rotation.x=-.124+.041*Math.sin(t*3)
  eyes.scale.y=1-.935*T.MathUtils.smoothstep(Math.cos(t*1.713),.978,1)
  for(const {s,foot,arm} of limbs){
   const step=s*Math.sin(phase)*moving
   foot.position.z=.052+.174*step
   foot.position.y=.099+.122*Math.max(0,s*Math.cos(phase)*moving)
   foot.rotation.x=.246*step
   arm.rotation.x=-.21+.656*step
   arm.rotation.z=s*(s<0&&wave?2.02+.316*Math.sin(8*t):.309+.052*Math.sin(3*t))
  }
 }
 return {root,animate}
}

export function harborGuide(scene:T.Scene,host:Host){
 const {root,animate}=officer(scene)
 const dialog=document.createElement('dialog')
 dialog.id='guideTalk'
 dialog.setAttribute('aria-labelledby','guideName')
 dialog.style.cssText='margin:auto auto max(4dvh,env(safe-area-inset-bottom));background:#fffaea;color:#463b34;padding:21px;border:3px solid #fcdf9e;border-radius:28px;box-shadow:0 8px 20px #25343a33;width:min(430px,94vw);max-width:95vw;max-height:90dvh;overflow:auto'
 dialog.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><b id="guideName"></b><button aria-label="닫기" style="background:#eee6cd;padding:9px 16px">닫기</button></div><p aria-live="polite" style="line-height:1.65;word-break:keep-all;margin:12px 0 16px"></p><div style="display:flex;flex-wrap:wrap;gap:9px"></div>'
 document.body.append(dialog)
 const title=dialog.querySelector('b')!,text=dialog.querySelector('p')!,buttons=dialog.lastElementChild!
 const close=()=>{dialog.close();host.reset()}
 dialog.querySelector('button')!.onclick=close
 dialog.addEventListener('keydown',e=>e.stopPropagation())
 dialog.addEventListener('cancel',host.reset)
 let id:Region='home',seed=-1,clock=0,where='',chatter=0,leading=false
 let stops:ReturnType<typeof tourStops>=[],index=-1
 let player:T.Group|undefined
 root.visible=false
 function station(){
  const h=harbor(id,seed)
  root.position.set(h.x-.84,h.y,h.start+1.77)
  root.rotation.y=.66
  index=-1;leading=false
 }
 function button(label:string,run:()=>void,primary=false){
  const b=document.createElement('button')
  b.textContent=label
  b.style.cssText='flex:auto;padding:12px 14px;min-height:44px;background:'+(primary?'#167463;color:white':'#ffdf93')
  b.onclick=run
  buttons.append(b)
 }
 function talk(line?:string){
  if(!player||!root.visible||host.busy())return
  host.reset()
  const i=ids.indexOf(id),spot=stops[index],next=stops[index+1]
  title.textContent='안내원 보리 · '+(spot?spot.name:names[i]!)
  text.textContent=line??(spot?spot.line:'어서 와요! 저는 항구 안내원 보리예요. 오늘은 '+stops.map(s=>s.name).join(', ')+' 순서로 걸어 봐요.')
  buttons.replaceChildren()
  if(next)button(index<0?'섬 산책 시작':'다음 · '+next.name,()=>{
   close()
   leading=true
   host.walk(next.x,next.z,()=>{
    leading=false
    index++
    talk()
   })
   if(!host.busy())leading=false
   else host.notice('보리를 따라 '+next.name+'까지 걸어요.')
  },true)
  else button('항구로 같이 걷기',()=>{
   close()
   const h=harbor(id,seed)
   leading=true
   host.walk(h.x+.39,h.start+1.77,()=>{
    station();talk('오늘 제일 좋았던 곳은 어디예요? 다음에도 함께 걸어요!')
   })
   if(!host.busy())leading=false
  },true)
  button('이야기 나누기',()=>{
   const lines=[
    '날개가 짧아서 경례를 해도 모자에 닿지 않아요. 그래서 손님이 오면 이렇게 크게 흔들어요!',
    '처음 이 섬에 왔을 때는 '+stops[1]!.name+'에서 도시락을 먹었어요. 김밥 끝 조각은 항상 제 몫이었지요.',
    '둘이 걸을 땐 먼저 도착한 친구가 뒤돌아서 손을 흔들어 줘요. 그게 제가 가장 좋아하는 풍경이에요.'
   ]
   talk(lines[chatter++%lines.length])
  })
  button(id==='home'?'여행지 고르기':'꾸익 섬으로 돌아가기',()=>{close();host.travel()})
  if(!dialog.open)dialog.showModal()
 }
 function find(){
  if(!player||!root.visible||host.busy()||dialog.open)return
  const p=root.position
  if(p.distanceTo(player.position)<2.8){talk();return}
  const x=index<0?p.x+1.29:p.x,z=index<0?p.z:p.z+1.47
  host.walk(x,z,()=>talk())
 }
 function tick(region:Region,variant:number,t:number,actor:T.Group){
  const key=region+'/'+variant
  player=actor
  if(where!==key){
   id=region;seed=variant;where=key
   if(dialog.open)close()
   stops=tourStops(id,seed)
   station()
  }
  root.visible=true
  const p=root.position,q=actor.position,dt=Math.min(.18,Math.max(0,t-clock))
  clock=t
  let d=0,yaw=Math.atan2(q.x-p.x,q.z-p.z)
  if(leading&&!host.busy())leading=false
  if(leading){
   // Read the player's real obstacle-checked path without consuming a waypoint.
   const path=host.path(),aim={...stride(q,path.slice(),1.81)}
   if(path.length===1&&Math.hypot(aim.x-q.x,aim.z-q.z)<2.63){
    const angle=Math.atan2(aim.x-q.x,aim.z-q.z)
    const x=aim.x+1.19*Math.cos(angle),z=aim.z-1.19*Math.sin(angle)
    if(ground(id,seed,x,z)!==null){aim.x=x;aim.z=z}
   }
   if(path.length){
    const a=stride(p,[aim],dt*9.2),y=ground(id,seed,a.x,a.z)
    if(y!==null){
     d=Math.hypot(a.x-p.x,a.z-p.z)
     if(d>.001)yaw=Math.atan2(a.x-p.x,a.z-p.z)
     p.set(a.x,y,a.z)
    }
   }
  }
  const distance=q.distanceTo(p)
  if(!leading&&distance>13&&index>=0)station()
  const angle=(distance>6&&!leading?.61:yaw)-root.rotation.y
  root.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-dt*13))
  animate(t,d,!leading&&distance<5,id)
  return !leading&&!dialog.open&&distance<=2.93?{label:'안내원 보리와 대화',run:()=>talk()}:undefined
 }
 function hide(){
  root.visible=false
  if(dialog.open)close()
 }
 return {tick,find,hide,open:()=>dialog.open}
}
