import type {Settlement} from '../../world/land/settlement.ts'
import {ownHall,type InteriorKey} from '../../world/shops/shop-interiors.ts'
import {plants} from '../../world/halls/plants.ts'
import {bedLimit,bedSize,isBugKind} from '../../world/halls/save.js'
import {ownRooms,type Hall} from '../../world/halls/own-rooms.ts'
import {halls} from '../../world/halls/market.ts'
import {decodeBeds,lift,nameOf,newBlooms,water,type Bed} from '../../world/halls/layout.ts'
import {hallPost,joinHalls,splitHalls} from '../../world/halls/mail.ts'
import {shareIsles,type Wire} from '../build/share.ts'
import {islandStorage} from '../online/island-storage.ts'
import type {ShopScene} from '../shops/shop-goods.ts'
import {hallBook,type Tab} from './book.ts'
import {carePage} from './care.ts'
import {gardenHands} from './hands.ts'
import {hallScene} from './room.ts'
export type Rooms={pass:(key:InteriorKey)=>void,shop:()=>InteriorKey|undefined}
type Context={state:()=>Settlement,save:()=>unknown,locked:()=>boolean,now:()=>number,say:(text:string)=>void,wire:Wire|null,me:()=>number,names:()=>readonly string[],rooms:()=>Rooms}
type Place={shop:ShopScene,room:ReturnType<typeof hallScene>,hands:ReturnType<typeof gardenHands>}
/** One's own greenhouse and insect house, their notebook, and the copies friends keep of each other's. */
export function ownHalls(ctx:Context){
 const places:Partial<Record<Hall,Place>>={}
 let visiting:number|undefined,text='',beds:readonly Bed[]=[],next=0
 const share=shareIsles(ctx.wire,islandStorage,()=>joinHalls(halls(ctx.state())),()=>{},Date.now,hallPost);share.remember([0,1,2,3,4])
 const theirs=(role:number,hall:Hall)=>{const copy=share.copy(role);return copy?splitHalls(copy)[hall]:''}
 const own=()=>visiting===undefined,friend=(role:number)=>ctx.names()[role]??'친구'
 function list(hall:Hall){
  const now=own()?halls(ctx.state())[hall]:theirs(visiting!,hall)
  if(now!==text){text=now;beds=decodeBeds(now)}
  return beds
 }
 const saved=()=>{ctx.save();share.changed();next=0}
 const care=carePage(),here=():Hall|undefined=>{const at=ctx.rooms().shop();return at==='greenhouse'?'garden':at==='bughouse'?'bugs':undefined}
 const go=(hall:Hall)=>{next=0;if(here()!==hall)ctx.rooms().pass(ownRooms[hall].room)}
 // The stalls stand outside, where one can shop but not walk through a wall into the hall.
 const inside=()=>ctx.rooms().shop()!==undefined
 const book=hallBook({state:ctx.state,save:ctx.save,locked:ctx.locked,now:ctx.now,inside,
  at:hall=>here()===hall&&own(),toHall:hall=>{visiting=undefined;go(hall)},
  take(hall,kind){visiting=undefined;go(hall);places[hall]?.hands.take(kind);ctx.say(nameOf(kind)+' 놓을 자리로 걸어가 봐.')},
  friends:hall=>share.roles().filter(r=>r!==ctx.me()&&theirs(r,hall)).map(role=>({role,name:friend(role),beds:theirs(role,hall).length/bedSize})),
  visit(hall,role){places[hall]?.hands.clear();visiting=role;go(hall);ctx.say(role===undefined?ownRooms[hall].plan.name+'으로 돌아왔어.':friend(role)+'의 '+(hall==='garden'?'온실':'곤충관')+'이야. 천천히 구경해!')},visiting:()=>visiting})
 function tend(hall:Hall,i:number){
  const b=list(hall)[i];if(!b)return
  const change=(run:()=>boolean,said:string)=>()=>{if(ctx.locked()){ctx.say('저장 상태를 확인해 줘.');return}if(run()){saved();ctx.say(said)}}
  care.show(b,ctx.now(),own(),{water:change(()=>water(ctx.state(),hall,i,ctx.now()),'촉촉해졌어! 더 빨리 필 거야.'),move:()=>places[hall]!.hands.take(b.kind,i),lift:change(()=>lift(ctx.state(),hall,i),nameOf(b.kind)+(isBugKind(b.kind)?' 잠시 쉬게 했어. 수첩에서 다시 꺼낼 수 있어.':' 가방에 넣었어.'))})
 }
 function each(hall:Hall){
  share.tick();const now=ctx.now(),{hands,room}=places[hall]!,hidden=hands.moving()
  if(Date.now()<next&&hidden<0)return
  next=Date.now()+700
  if(own()&&!ctx.locked()&&ctx.state().halls){
   const s=ctx.state(),got=newBlooms(s,now)
   if(got.kinds.length){s.miles+=got.miles;ctx.save();ctx.say('처음 핀 '+got.kinds.map(k=>plants[k]!.name).join(', ')+'! 도감에 적고 '+got.miles.toLocaleString('ko')+'마일을 받았어.')}
  }
  room.show(list(hall),now,hidden)
 }
 function scene(hall:Hall){
  let p=places[hall]
  if(!p){
   const {room:key,plan}=ownRooms[hall],room=hallScene(hall),mine=()=>list(hall)
   const hands=gardenHands(room.scene,{hall,own,locked:ctx.locked,home:ctx.state,beds:mine,now:ctx.now,saved,say:ctx.say,care:i=>tend(hall,i)})
   const shop=room.complete(hands,mine,()=>each(hall),()=>own()?plan.name+' · '+mine().length+' / '+bedLimit:friend(visiting!)+'의 '+(hall==='garden'?'온실':'곤충관'),()=>ownHall(key,visiting??ctx.me()))
   shop.refresh=()=>{next=0};places[hall]=p={shop,room,hands}
  }
  return p.shop
 }
 return {
  scene:(key:'greenhouse'|'bughouse')=>scene(key==='greenhouse'?'garden':'bugs'),
  /** Through the inner door of a public hall: always into one's own. */
  enter(hall:Hall){places[hall]?.hands.clear();visiting=undefined;go(hall)},
  show:(hall:Hall,tab:Tab,message?:string)=>book.show(hall,tab,message),open:()=>book.open()||care.open(),
  tick(){visiting=undefined;share.tick()}
 }
}
