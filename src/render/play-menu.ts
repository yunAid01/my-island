import {isPlay,playNames,slide,withinReach,type Play} from '../world/play.ts'
import type {Pose} from '../world/pair.ts'
import type {friend} from './friends.ts'

export function playMenu(players:readonly ReturnType<typeof friend>[],active:()=>number,now:()=>number,
 available:()=>boolean,reset:()=>void,notice:(s:string)=>void){
 const menu=document.createElement('dialog')
 menu.id='playMenu'
 const button=document.createElement('button')
 button.id='play'
 document.querySelector('#wave')!.before(button)
 document.body.append(menu)
 const games:[Play|'',Play|'']=['','']
 const start=[0,0]
 let lastAge=-1
 let velocity={x:0,z:0}
 function label(){
  const g=games[active()]
  const text=g?playNames[g]+' 끝내기':'놀이'
  if(button.textContent!==text)button.textContent=text
 }
 function stop(i:number){
  games[i]=''
  if(i===active())velocity={x:0,z:0}
  label()
 }
 function clear(){
  stop(0);stop(1)
  players.forEach(a=>a.play('',0,0,0))
  menu.close()
 }
 function toggle(){
  if(menu.open){menu.close();return}
  if(!available())return
  if(games[active()])stop(active())
  else{reset();menu.showModal()}
 }
 button.onclick=toggle
 menu.innerHTML='<b>우리 뭐 하고 놀까?</b><section></section><button>닫기</button>'
 menu.querySelector('button')!.onclick=()=>menu.close()
 for(const [g,title] of Object.entries(playNames)){
  if(!isPlay(g))continue
  const choice=document.createElement('button')
  choice.textContent=title
  choice.dataset.game=g
  choice.onclick=()=>{
   menu.close()
   if(!available())return
   const i=active(),me=players[i]!.root,other=players[1-i]!.root
   if(g==='hammer'){
    if(!other.visible||!withinReach(me.position,other.position)){notice('친구에게 조금 더 가까이 가 줘!');return}
    me.rotation.y=Math.atan2(other.position.x-me.position.x,other.position.z-me.position.z)
   }else if(g==='sled')notice('방향키나 조이스틱으로 출발! 손을 떼면 천천히 멈춰.')
   else me.rotation.y=0
   games[i]=g;start[i]=now();label()
  }
  menu.querySelector('section')!.append(choice)
 }
 label()
 return {clear,toggle,open:()=>menu.open,
  key(e:KeyboardEvent){
   if(menu.open)return true
   if(e.code==='KeyP'){if(!e.repeat)toggle();return true}
   if(e.code==='Escape'&&games[active()]){stop(active());return true}
   return false
  },
  tick(t:number){
   if(!available()){clear();return}
   games.forEach((g,i)=>{if(g==='hammer'&&t-start[i]!>=1)stop(i)})
   label()
  },
  packet(t:number){
   const i=active(),action=games[i]!
   return {action,age:action==='hammer'?t-start[i]!:0}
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
  draw(t:number,peer:Pose|null,online:boolean,worldTime=t){
   const remote=1-active()
   if(online){
    const game=peer&&isPlay(peer.action)?peer.action:''
    if(game==='hammer'&&peer&&(games[remote]!==game||peer.age<lastAge))start[remote]=t-peer.age
    lastAge=peer?.age??-1
    games[remote]=game
   }
   players.forEach((actor,i)=>{
    const other=1-i,age=t-start[i]!,strike=t-start[other]!-.33
    const hit=games[other]==='hammer'&&strike>0&&strike<.59&&withinReach(actor.root.position,players[other]!.root.position)
     ?Math.sin(Math.PI*strike/.59):0
    const game=games[i]!
    actor.play(game==='hammer'&&age>1?'':game,worldTime,age,hit)
   })
  }
 }
}
