import * as T from 'three'
import {ground} from '../world/journey.ts'
import {blocksDecor,buyDecor,canDecorate,changeDecor,decorShop,freeGround,isBarrel,validDecor,type Decor} from '../world/village-decor.ts'
import type {Settlement} from '../world/settlement.ts'
import type {Placement} from '../world/yard.ts'
import {villageMenu} from './village-menu.ts'
import {villageView,type Draft} from './village-view.ts'
export {villageView} from './village-view.ts'

type Options={
 home:T.Scene,stock:()=>Settlement,player:()=>{x:number,z:number},people:()=>readonly {x:number,z:number}[],
 reset:()=>void,save:()=>boolean,locked:()=>boolean
}
const empty:Decor=[]
export function villageDecor(ctx:Options){
 const menu=villageMenu(run),view=villageView(ctx.home)
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,140),focus=new T.Vector3()
 const mine=()=>ctx.stock().decor??empty
 let peer:Decor=empty,live:Decor=empty,barrels:Decor=empty,observed:Decor|undefined,cached:Decor|undefined,visible:Decor=empty
 let selected=-1,x=0,z=0,turn=0,draft:Draft|undefined
 function packet(){
  const items=mine()
  if(items!==cached){
   cached=items
   // Barrels stand where the shared gift record says, also while away.
   visible=items.filter(item=>item.length===4&&!isBarrel(item[0]))
  }
  return visible
 }
 function observe(next?:Decor){
  if(!next||next===observed||!validDecor(next))return
  const previous=observed
  observed=next
  if(previous&&next.length===previous.length&&next.every((item,i)=>item.every((v,k)=>previous[i]?.[k]===v)))return
  // Ignore out-of-bounds positions, even from friends on older builds.
  live=next.filter(item=>item.length===4&&!isBarrel(item[0])&&freeGround(item[1],item[2]))
  join()
 }
 function join(){peer=[...live,...barrels];if(menu.open())update()}
 function share(others:Decor){barrels=others.filter(item=>item.length===4&&freeGround(item[1],item[2]));join()}
 function near(){
  const p=ctx.player(),a=Math.round(p.x),b=Math.round(p.z)
  x=a;z=b
  if(selected<0)return
  const people=ctx.people()
  for(let r=1;r<=15;r++){
   for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
    if(Math.max(Math.abs(i),Math.abs(j))!==r)continue
    if(!canDecorate(ctx.stock(),selected,[a+i,b+j,turn],peer,people)){
     x=a+i;z=b+j;return
    }
   }
  }
 }
 function choose(i:number){
  const slot=mine()[i]
  selected=slot?i:-1
  if(slot?.length===4){[,x,z,turn]=slot}
  else{turn=0;near()}
 }
 function update(message=''){
  const at:Placement=[x,z,turn]
  const error=selected<0?'':canDecorate(ctx.stock(),selected,at,peer,ctx.people())
  draft=selected<0?undefined:{i:selected,at,valid:!error}
  focus.set(x,ground('home',0,x,z)??0,z)
  menu.update({selected,x,z,turn,error,message,miles:ctx.stock().miles,shop:document.body.dataset.gifts==='1'?decorShop:decorShop.filter(r=>!isBarrel(r.kind)),
   items:mine().map(slot=>({kind:slot[0],name:decorShop.find(r=>r.kind===slot[0])!.name,
    location:slot.length===1?'가방':slot[1]+', '+slot[2]}))})
 }
 function run(action:string,i=-1){
  if(action==='close'){menu.hide();ctx.reset();return}
  if(action==='buy'||action==='place'||action==='return'){
   if(action==='buy'&&decorShop[i]&&isBarrel(decorShop[i]!.kind)&&document.body.dataset.gifts!=='1')return
   if(ctx.locked())return update('저장 상태를 먼저 확인해 줘.')
   const error=action==='buy'?buyDecor(ctx.stock(),i):
    changeDecor(ctx.stock(),selected,action==='return'?'bag':[x,z,turn],peer,ctx.people())
   if(error)return update(error)
   if(action==='buy')choose(mine().length-1)
   if(action==='return'){selected=-1;near()}
   const message=action==='buy'?'구매했어! 자리를 골라 놓아 봐.':action==='return'?'가방에 담았어.':'마을에 놓았어!'
   return update(ctx.save()?message:'저장 공간이 부족해 이번 접속 동안만 유지돼.')
  }
  if(action==='choose')choose(i)
  if(action==='near')near()
  if(action==='rotate')turn=(turn+1)%4
  x=Math.max(-150,Math.min(150,x+Number(action==='right')-Number(action==='left')))
  z=Math.max(-150,Math.min(150,z+Number(action==='down')-Number(action==='up')))
  update()
 }
 function show(){
  if(menu.open())return
  ctx.reset()
  choose(mine().length?0:-1)
  update();menu.show()
 }
 function draw(t:number){
  view.draw(t,mine(),peer,menu.open()?draft:undefined)
  if(!menu.open())return
  const {top,bottom}=menu.bounds(),height=Math.max(1,bottom-top)
  const px=Math.min(innerWidth/10,height/7)
  const y=(top+bottom)/2+height*.12
  camera.position.set(x,focus.y+28,z+28)
  camera.lookAt(focus)
  Object.assign(camera,{left:-innerWidth/(2*px),right:innerWidth/(2*px),top:y/px,bottom:(y-innerHeight)/px})
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  return camera
 }
 return {show,draw,focus,open:menu.open,observe,packet,share,mine,
  refresh:()=>{if(menu.open()){choose(selected);update()}},
  blocked:(u:number,v:number)=>blocksDecor(mine(),u,v)||blocksDecor(peer,u,v)}
}
