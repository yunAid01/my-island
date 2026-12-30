import * as T from 'three'
import {ground,rise,span} from '../../world/travel/journey.ts'
import {readBarrel,type BarrelKind} from '../../world/gifts/gift-store.js'
import {barrelNames,goodName} from '../../world/gifts/gift-bag.ts'
import type {Decor} from '../../world/plaza/village-decor.ts'
import {toWorld} from '../../world/homestead/isle-frame.ts'
import {giftPost,type GiftHost} from '../../app/gift-post.ts'
import {group} from '../pets/toys.ts'
import {giftHeap} from './gift-heaps.ts'
import {giftMenu} from './gift-menu.ts'

type Options=GiftHost&{scene:T.Object3D,names:readonly string[],reset:()=>void,notice:(text:string)=>void,
 mine:()=>Decor,share:(others:Decor)=>void}
type Standing={id:string,kind:BarrelKind,x:number,z:number,turn:number}
const every=60,sight=36
// Barrels on the island: who owns them, what peeks out and which one is in reach.
export function giftRoom(ctx:Options){
 const post=giftPost(ctx),root=group(ctx.scene),heaps=new Map<string,T.Group>(),shared=new Map<BarrelKind,T.Group>()
 root.scale.set(1/span,1/rise,1/span);root.name='gift-heaps'
 let standing:Standing[]=[],drawn='',next=0,decor:Decor|undefined,stamp=''
 function arrange(){
  const own=ctx.seat(),reply=post.last()
  const mine=ctx.mine().flatMap(v=>v.length===4&&readBarrel(own+'-'+v[0])?[{id:own+'-'+v[0],kind:v[0] as BarrelKind,...toWorld(v[1],v[2]),turn:v[3]}]:[])
  const others=Object.entries(reply?.spots??{}).flatMap(([id,[x,z,turn]])=>{const b=readBarrel(id);return b&&b.owner!==own?[{id,kind:b.kind,x,z,turn}]:[]})
  standing=[...mine,...others.map(o=>({...o,...toWorld(o.x,o.z)}))]
  const key=JSON.stringify(others)
  if(key!==stamp){stamp=key;ctx.share(others.map(o=>[o.kind,o.x,o.z,o.turn]))}
  const filled=new Set((reply?.waiting??[]).map(p=>p.barrel)),state=standing.map(s=>[s.id,s.x,s.z,s.turn,filled.has(s.id)].join()).join('/')
  if(state===drawn)return
  drawn=state
  for(const h of heaps.values())root.remove(h)
  heaps.clear()
  for(const s of standing)if(filled.has(s.id)){
   let model=shared.get(s.kind);if(!model){model=giftHeap(s.kind);shared.set(s.kind,model)}
   const heap=model.clone();heap.position.set(s.x,(ground('home',0,s.x,s.z)??0)+.012,s.z);heap.rotation.y=-s.turn*Math.PI/2
   root.add(heap);heaps.set(s.id,heap)
  }
 }
 const menu=giftMenu(ctx,post,ctx.names,ctx.reset,arrange)
 async function look(){
  try{
   const got=await post.look()
   if(got.length)ctx.notice('선물 '+goodName(got[0]!.good)+(got.length>1?' 외 '+(got.length-1)+'가지':'')+', 가방에 잘 들어왔어!')
  }catch{ /* The barrels simply keep their last known contents. */ }
  arrange();menu.refresh()
 }
 return {
  open:menu.open,
  tick(t:number,at:{x:number,z:number}){
   const items=ctx.mine()
   if(items!==decor){decor=items;arrange();next=Math.min(next,t+1.5)}
   for(const h of heaps.values())h.visible=Math.hypot(h.position.x-at.x,h.position.z-at.z)<sight
   if(document.hidden||t<next)return
   next=t+every;void look()
  },
  nearby(x:number,z:number){
   let best:Standing|undefined,d=1.9
   for(const s of standing){const r=Math.hypot(s.x-x,s.z-z);if(r<d){d=r;best=s}}
   if(!best)return
   const {id,kind}=best
   return {label:barrelNames[kind].name+' 열기',run:()=>menu.show(id)}
  }
 }
}
