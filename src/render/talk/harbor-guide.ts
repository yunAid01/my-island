import * as T from 'three'
import {tourStops} from '../../world/harbor/harbor-tour.ts'
import {ground} from '../../world/travel/journey.ts'
import {harbor} from '../../world/harbor/harbor.ts'
import {counter,stallNearer} from '../../world/shops/port-shops.ts'
import {ids,names,type Region} from '../../world/land/terrain.ts'
import {stride} from '../../world/land/footpath.ts'
import type {Walk} from '../hud/autowalk.ts'
import {speakLine} from './talk-text.ts'
import {guideCat} from '../people/guide-cat.ts'
import {stroll} from '../../world/harbor/guide-cat/stroll.ts'
import {guides,guideTips,josa} from '../../world/quests/island-guide.ts'

type Point={x:number,z:number}
type Host={walk:Walk,busy:()=>boolean,path:()=>Point[],reset:()=>void,notice:(text:string)=>void,travel:()=>void}
export function harborGuide(scene:T.Scene,host:Host){
 const cat=guideCat(scene),{root}=cat,wander=stroll()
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
 // Everything said since the visitor walked up, so any of it can be reread.
 let said:string[]=[],page=0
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
  return b
 }
 function talk(line?:string){
  if(!player||!root.visible||host.busy())return
  host.reset()
  const i=ids.indexOf(id),{name}=guides[id],spot=stops[index],next=stops[index+1]
  title.textContent='안내원 '+name+' · '+(spot?spot.name:names[i]!)
  if(!dialog.open)said=[]
  said.push(line??(spot?spot.line:'어서 와요! 저는 항구 안내원 '+josa(name,'이에요','예요')+'. 오늘은 '+stops.map(s=>s.name).join(', ')+' 순서로 걸어 봐요.'))
  page=said.length-1;speakLine(text,said[page]!)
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
   else host.notice(josa(name,'을','를')+' 따라 '+next.name+'까지 걸어요.')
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
  const turn=(step:number)=>{page+=step;speakLine(text,said[page]!);text.classList.add('spoken');back.disabled=!page}
  const back=button('이전',()=>{if(page)turn(-1)})
  back.className='back';back.disabled=!page
  button('다음 이야기',()=>{
   if(page<said.length-1){turn(1);return}
   const lines=[
    '앞발이 짧아서 경례를 해도 모자에 닿지 않아요. 그래서 손님이 오면 이렇게 살랑살랑 흔들어요!',
    '처음 이 섬에 왔을 때는 '+stops[1]!.name+'에서 도시락을 먹었어요. 김밥 끝 조각은 항상 제 몫이었지요.',
    '둘이 걸을 땐 먼저 도착한 친구가 뒤돌아서 손을 흔들어 줘요. 그게 제가 가장 좋아하는 풍경이에요.',
    ...guideTips(id)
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
  const distance=q.distanceTo(p),h=harbor(id,seed)
  if(!leading&&distance>13&&index>=0)station()
  // With nobody near, it pads along the pier, clear of the stall and the edge.
  const roam=wander.step(t,dt,p,{x:h.x-.84,z:h.start+1.77},!leading&&index<0&&distance>5&&!host.busy()&&!dialog.open,cat.busy(),(x,z)=>clear(p.y,x,z))
  if(roam){d=Math.hypot(roam.x-p.x,roam.z-p.z);yaw=Math.atan2(roam.x-p.x,roam.z-p.z);p.set(roam.x,p.y,roam.z)}
  const angle=(distance>6&&!leading&&!roam?.61:yaw)-root.rotation.y
  // Paws stay planted in the middle of a trick; otherwise it steps round.
  const turn=!leading&&cat.busy()?0:Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-dt*(leading?13:6)))
  root.rotation.y+=turn
  cat.animate(t,d,!leading&&distance<5,id,turn,dialog.open)
  return !leading&&!dialog.open&&distance<=2.93&&!stallNearer(id,seed,q,distance)?{label:'안내원 '+josa(guides[id].name,'과','와')+' 대화',run:()=>talk()}:undefined
 }
 function clear(level:number,x:number,z:number){
  const c=counter(id,seed),y=ground(id,seed,x,z)
  return y!==null&&Math.abs(y-level)<.05&&Math.hypot(x-c.x,z-c.z)>2.3
 }
 function hide(){
  root.visible=false
  if(dialog.open)close()
 }
 return {tick,find,hide,open:()=>dialog.open}
}
