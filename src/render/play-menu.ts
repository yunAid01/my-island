import {menuPhoto,type MenuPhoto} from './menu-photo.ts'
import {isPlay,playNames,slide,type Play} from '../world/play.ts'
import {seatRole} from './island-storage.ts'
import type {HammerActor} from '../world/toy-hammer.ts'
import {dances,danceStep,isDance} from '../world/dance.ts'
import type {Pose} from '../world/pair.ts'
import type {friend} from './friends.ts'; import {localReactionMenu} from './reactions/local-menu.ts'

const pictures:Record<Exclude<Play,'hammer'>,MenuPhoto>={picnic:'basket',chair:'chair',swing:'swing',sled:'sled',bounce:'bounce',bubbles:'bubbles',dance:'dance',twirl:'twirl',disco:'disco'}
export function playMenu(players:readonly ReturnType<typeof friend>[],active:()=>number,now:()=>number,
 available:()=>boolean,reset:()=>void,notice:(s:string)=>void,connected=false,
 atHome=()=>false,visitStage?:(arrive:()=>void)=>void,visitBarbecue?:()=>void,visitPark?:()=>void,visitShop?:(id:0|1)=>void){
 const menu=document.createElement('dialog')
 menu.id='playMenu'
 const button=document.createElement('button')
 button.id='play'
 document.querySelector('#wave')!.before(button)
 document.body.append(menu)
 const games:[Play|'',Play|'']=['','']
 const start=[0,0],targets:number[]=[],power:number[]=[]
 let previous:Pose|null=null
 let velocity={x:0,z:0}
 function label(){
  const g=games[active()]
  const text=g&&g!=='hammer'?(isDance(g)?'춤 멈추기':playNames[g]+' 끝내기'):'놀이'
  button.disabled=g==='hammer'
  if(button.textContent!==text)button.textContent=text
 }
 function stop(i:number){
  const mode=games[i]!
  if(!connected&&isDance(mode)&&games[1-i]===mode)games[1-i]=''
  games[i]=''
  if(i===active())velocity={x:0,z:0}
  label()
 }
 function clear(){
  stop(0);stop(1)
  players.forEach(a=>a.play('',0,0,0));emotion?.close()
  menu.close()
 }
 function toggle(){
  if(emotion?.open()){emotion.close();return};if(menu.open){menu.close();return}
  if(!available()||games[active()]==='hammer')return
  if(games[active()])stop(active())
  else{reset();for(const b of shops)b.hidden=!visitShop||!atHome();park.hidden=!visitPark||!atHome();stage.hidden=!visitStage||!atHome();picnic.hidden=!visitBarbecue||!atHome();emotion?.sync();menu.showModal()}
 }
 button.onclick=toggle
 menu.innerHTML=`<style>
  #playMenu .duet small{display:block;margin-top:1px;font-weight:500;letter-spacing:0;color:inherit}
  @media(max-height:530px){#playMenu section{margin:10px 0;gap:5px}#playMenu section button{padding-block:7px}}
 </style><b>우리 뭐 하고 놀까?</b><section></section><button>닫기</button>`
 menu.querySelector('button')!.onclick=()=>menu.close();const emotion=localReactionMenu(menu,players,active,notice)
 for(const [g,title] of Object.entries(playNames)){
  if(!isPlay(g)||g==='hammer')continue
  const choice=document.createElement('button')
  choice.innerHTML=menuPhoto(pictures[g])+title
  if(isDance(g)){
   choice.className='duet'
   choice.innerHTML=menuPhoto(pictures[g])+'<span>'+title+'<small>'+dances[g]+'</small></span>'
  }
  choice.dataset.game=g
  choice.onclick=()=>{
   menu.close()
   if(!available())return
   const i=active(),me=players[i]!.root,other=players[1-i]!.root
   if(isDance(g)){
    me.rotation.y=0
    if(!connected&&other.visible){
     games[1-i]=g;start[1-i]=now();other.rotation.y=0
    }
    notice(connected&&games[1-i]!==g?'펫들과 '+dances[g]+'! 친구도 같은 번호를 고르면 박자가 맞아.':'펫들과 함께 '+dances[g]+'!')
   }else if(g==='sled')notice('방향키나 조이스틱으로 출발! 손을 떼면 천천히 멈춰.')
   else me.rotation.y=0
   games[i]=g;start[i]=now();label()
  }
  menu.querySelector('section')!.append(choice)
 }
 const stage=document.createElement('button')
 stage.id='visitStage'
 stage.innerHTML=menuPhoto('stage')+'별빛 공연장'
 stage.onclick=()=>{
  if(!available()||!visitStage||!atHome())return
  menu.close()
  visitStage(()=>{
   if(!available()||!atHome())return
   players[active()]!.root.rotation.y=0
   if(!connected)players[1-active()]!.root.rotation.y=0
   toggle()
   stage.hidden=true
   menu.querySelector<HTMLButtonElement>('[data-game=dance]')?.focus()
  })
 }
 const picnic=document.createElement('button')
 picnic.id='visitBarbecue'
 picnic.innerHTML=menuPhoto('barbecue')+'바비큐장'
 picnic.onclick=()=>{
  if(!atHome()||!visitBarbecue)return
  menu.close()
  visitBarbecue()
 }
 const park=document.createElement('button')
 park.id='visitPark'
 park.innerHTML=menuPhoto('park')+'꾸버랜드'
 park.onclick=()=>{
  if(!atHome()||!visitPark)return
  menu.close();visitPark()
 }
 const shops=['별콩 커피','나뭇결 가구점'].map((name,i)=>{
  const b=document.createElement('button')
  b.id=i?'visitFurniture':'visitCafe';b.innerHTML=menuPhoto(i?'furniture':'coffee')+name
  b.onclick=()=>{if(atHome()&&available()){menu.close();visitShop?.(i?1:0)}}
  return b
 })
 menu.querySelector('section')!.append(stage,picnic,...shops,park)
 label()
 const canSwing=()=>!games[active()]&&!menu.open&&!emotion?.open()&&available()
 return {clear,toggle,open:()=>menu.open||!!emotion?.open(),canSwing,
  swing(target:HammerActor,charge=0){
   if(!canSwing())return
   const i=active(),me=players[i]!.root
   me.rotation.y=Math.atan2(target.x-me.position.x,target.z-me.position.z)
   targets[i]=target.role;power[i]=charge
   games[i]='hammer';start[i]=now();label()
  },
  dance(i:number,seconds:number){
   const g=games[i]!
   return isDance(g)&&players[i]!.root.visible?danceStep(g,seconds,i):undefined
  },
  key(e:KeyboardEvent){
   if(emotion?.open()){if(e.code==='Escape')emotion.close();return true};if(menu.open)return true
   if(e.code==='KeyP'){if(!e.repeat)toggle();return true}
   if(e.code==='Escape'&&games[active()]){stop(active());return true}
   return false
  },
  tick(t:number){
   if(!available()){clear();return}
   games.forEach((g,i)=>{if(g==='hammer'&&t-start[i]!>=1)stop(i)})
   label()
  },
  packet(t:number,i=active()){
   const action=games[i]!
   return {action,age:action==='hammer'?t-start[i]!:0,
    ...(action==='hammer'?{hammerTarget:targets[i],hammerPower:power[i]||undefined}:{})}
  },
  drive(x:number,z:number,dt:number){
   const i=active(),g=games[i]
   if(g==='sled'){
    velocity=slide(velocity,x,z,dt)
    return velocity
   }
   velocity={x:0,z:0}
   if(g==='hammer')return velocity
   if(g&&g!=='bubbles'&&Math.hypot(x,z)>.05)stop(i)
   return {x,z}
  },
  draw(t:number,peer:Pose|null,online:boolean,worldTime=t,hits:readonly number[]=[],away:readonly (number|undefined)[]=[],pressure:readonly number[]=[]){
   const remote=1-active()
   if(online){
    const game=peer&&isPlay(peer.action)?peer.action:''
    if(game==='hammer'&&peer&&peer!==previous)start[remote]=t-peer.age
    previous=peer
    games[remote]=game
   }
   players.forEach((actor,i)=>{
    const age=t-start[i]!,hit=hits[seatRole(i)]??0
    const game=games[i]!
    actor.play(game==='hammer'&&age>1?'':game,worldTime,age,hit,undefined,away[seatRole(i)],pressure[seatRole(i)])
   })
  }
 }
}
