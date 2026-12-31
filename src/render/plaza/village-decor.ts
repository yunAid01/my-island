import {viewHeight,viewWidth} from '../draw/view-size.ts'
import * as T from 'three'
import {ground} from '../../world/travel/journey.ts'
import {blocksDecor,buyDecor,canDecorate,changeDecor,decorShop,freeGround,isBarrel,validDecor,type Decor} from '../../world/plaza/village-decor.ts'
import type {Settlement} from '../../world/land/settlement.ts'
import type {Placement} from '../../world/homes/yard.ts'
import {toSaved,toWorld} from '../../world/homestead/isle-frame.ts'
import {worldReach} from '../../world/homes/home-bounds.js'
import {villageMenu} from '../hud/village-menu.ts'
import {villageView,type Draft} from './village-view.ts'

type Options={
 home:T.Scene,stock:()=>Settlement,player:()=>{x:number,z:number},people:()=>readonly {x:number,z:number}[],
 reset:()=>void,save:()=>boolean,taken:(x:number,z:number)=>boolean,locked:()=>boolean
}
const empty:Decor=[]
const dry=(x:number,z:number)=>{const p=toWorld(x,z);return freeGround(p.x,p.z)}
// The workbench points in world metres; saves count in their island's frame.
const placed=(x:number,z:number,turn:number):Placement|undefined=>{const p=toSaved(x,z);return p&&[p.x,p.z,turn]}
const atSea='길과 건물을 피해 평평한 땅을 골라 줘.'
export function villageDecor(ctx:Options){
 const menu=villageMenu(run),view=villageView(ctx.home)
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,140),focus=new T.Vector3()
 const mine=()=>ctx.stock().decor??empty
 let peer:Decor=empty,barrels:Decor=empty,cached:Decor|undefined,visible:Decor=empty
 const towns=new Map<number,{observed:Decor,live:Decor}>()
 let selected=-1,x=0,z=0,turn=0,draft:Draft|undefined
 // Walls and fences set down freely on a home island take up their ground too.
 function refusal(at:Placement){
  const p=toWorld(at[0],at[1])
  return canDecorate(ctx.stock(),selected,at,peer,ctx.people())||([[0,0],[-.7,-.7],[-.7,.7],[.7,-.7],[.7,.7]].some(([u,v])=>ctx.taken(p.x+u!,p.z+v!))?'섬에 세운 것과 겹쳐. 조금 옮겨 봐.':'')
 }
 function packet(){
  const items=mine()
  if(items!==cached){
   cached=items
   // Barrels stand where the shared gift record says, also while away.
   visible=items.filter(item=>item.length===4&&!isBarrel(item[0]))
  }
  return visible
 }
 // Every friend's part of the town, by seat.
 function observe(next?:Decor,from=0){
  const previous=towns.get(from)?.observed
  if(!next||next===previous||!validDecor(next))return
  if(previous&&next.length===previous.length&&next.every((item,i)=>item.every((v,k)=>previous[i]?.[k]===v))){towns.get(from)!.observed=next;return}
  // Ignore out-of-bounds positions, even from friends on older builds.
  towns.set(from,{observed:next,live:next.filter(item=>item.length===4&&!isBarrel(item[0])&&dry(item[1],item[2]))})
  join()
 }
 function join(){peer=[...[...towns.values()].flatMap(town=>town.live),...barrels];if(menu.open())update()}
 function share(others:Decor){barrels=others.filter(item=>item.length===4&&dry(item[1],item[2]));join()}
 function near(){
  const p=ctx.player(),a=Math.round(p.x),b=Math.round(p.z)
  x=a;z=b
  if(selected<0)return
  for(let r=1;r<=15;r++){
   for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
    if(Math.max(Math.abs(i),Math.abs(j))!==r)continue
    const at=placed(a+i,b+j,turn)
    if(at&&!refusal(at)){
     x=a+i;z=b+j;return
    }
   }
  }
 }
 function choose(i:number){
  const slot=mine()[i]
  selected=slot?i:-1
  if(slot?.length===4){turn=slot[3];({x,z}=toWorld(slot[1],slot[2]))}
  else{turn=0;near()}
 }
 function update(message=''){
  const at=placed(x,z,turn),error=selected<0?'':at?refusal(at):atSea
  draft=selected<0?undefined:{i:selected,at:[x,z,turn],valid:!error}
  focus.set(x,ground('home',0,x,z)??0,z)
  menu.update({selected,x,z,turn,error,message,miles:ctx.stock().miles,shop:decorShop,
   items:mine().map(slot=>({kind:slot[0],name:decorShop.find(r=>r.kind===slot[0])!.name,
    location:slot.length===1?'가방':Object.values(toWorld(slot[1],slot[2])).join(', ')}))})
 }
 function run(action:string,i=-1){
  if(action==='close'){menu.hide();ctx.reset();return}
  if(action==='buy'||action==='place'||action==='return'){
   const barrel=action==='return'&&isBarrel(mine()[selected]?.[0]??'bench')
   if(ctx.locked())return update('저장 상태를 먼저 확인해 줘.')
   const at=action==='return'?'bag':placed(x,z,turn)
   const error=action==='buy'?buyDecor(ctx.stock(),i):!at?atSea:at!=='bag'&&refusal(at)||changeDecor(ctx.stock(),selected,at,peer,ctx.people())
   if(error)return update(error)
   if(action==='buy')choose(mine().length-1)
   if(action==='return'){selected=-1;near()}
   const message=action==='buy'?'구매했어! 자리를 골라 놓아 봐.':barrel?'가방에 담았어. 안에 든 선물은 다시 놓으면 그대로 있어.':action==='return'?'가방에 담았어.':'마을에 놓았어!'
   return update(ctx.save()?message:'저장 공간이 부족해 이번 접속 동안만 유지돼.')
  }
  if(action==='choose')choose(i)
  if(action==='near')near()
  if(action==='rotate')turn=(turn+1)%4
  x=Math.max(-worldReach,Math.min(worldReach,x+Number(action==='right')-Number(action==='left')))
  z=Math.max(-worldReach,Math.min(worldReach,z+Number(action==='down')-Number(action==='up')))
  update()
 }
 // The florist opens the same workbench at the shelf of flowers.
 function show(flowers=false){
  if(menu.open())return
  ctx.reset()
  choose(mine().length?0:-1)
  update();menu.show(flowers)
 }
 function draw(t:number){
  view.draw(t,mine(),peer,menu.open()?draft:undefined)
  if(!menu.open())return
  const {top,bottom}=menu.bounds(),height=Math.max(1,bottom-top)
  const px=Math.min(viewWidth()/10,height/7)
  const y=(top+bottom)/2+height*.12
  camera.position.set(x,focus.y+28,z+28)
  camera.lookAt(focus)
  Object.assign(camera,{left:-viewWidth()/(2*px),right:viewWidth()/(2*px),top:y/px,bottom:(y-viewHeight())/px})
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  return camera
 }
 return {show,draw,focus,open:menu.open,observe,packet,share,mine,
  refresh:()=>{if(menu.open()){choose(selected);update()}},
  blocked:(u:number,v:number)=>blocksDecor(mine(),u,v)||blocksDecor(peer,u,v)}
}
