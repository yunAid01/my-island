import type * as T from 'three'
import {islandNow} from '../../island-time.ts'
import {ground} from '../../world/travel/journey.ts'
import {plotHome} from '../../world/build/plots.ts'
import {seatLimit} from '../../world/homes/house-lots.ts'
import {brazierSlot,burning,changeFire} from '../../world/homes/hearth.ts'
import {slotCode} from '../../world/build/kinds.ts'
import {decode} from '../../world/build/pieces.ts'
import {buildSite,type Site} from '../../world/build/site.ts'
import {inside} from '../../world/build/shape.ts'
import {firmGround,laySites} from '../../world/build/lay.ts'
import {nearOffice} from '../../world/build/office.ts'
import type {Spot as PetSpot} from '../../world/pet-home/spot.ts'
import type {World} from '../../world/build/rules.ts'
import type {Settlement} from '../../world/land/settlement.ts'
import type {YardBook} from '../homes/yard-book.ts'
import {islandStorage,seatNames,seatRole} from '../online/island-storage.ts'
import {clearing} from './clearing.ts'
import {buildEditor} from './editor.ts'
import {pieceBatches} from './scene.ts'
import {constructionOffice} from './office/index.ts'
import {orderMenu} from './office/menu.ts'
import {livingWorks} from './living.ts'
import {shareIsles,type Wire} from './share.ts'

export type RoomOptions={home:T.Scene,book:YardBook,stock:()=>Settlement,active:()=>number,people:()=>readonly {x:number,z:number}[],player:()=>{x:number,y:number,z:number},onHome:()=>boolean,
 locked:()=>boolean,reset:()=>void,save:()=>boolean,obstacles:(x:number,z:number)=>boolean,beds:(x:number,z:number)=>boolean,live:Wire|null,petSpot:(role:number)=>PetSpot|undefined}
// Everything free on the home islands and the yard on the hill: what stands, what blocks the way,
// the building table and the news between friends. Arrives after the start.
export function isleRoom(ctx:RoomOptions){
 const memo=new Map<number,number|null>()
 // Ground is asked for thousands of times over the same lawn.
 const floor=(x:number,z:number)=>{
  const key=Math.round(x*50)*40000+Math.round(z*50),known=memo.get(key)
  if(known!==undefined)return known
  if(memo.size>60000)memo.clear()
  const y=ground('home',0,x,z);memo.set(key,y);return y
 }
 const sites=new Map<number,Site>(),scenes=new Map<number,ReturnType<typeof pieceBatches>>(),mow=clearing(ctx.home),living=livingWorks(ctx.home),office=constructionOffice(ctx.home),keepDry=firmGround(floor)
 const mine=()=>ctx.live?[ctx.active()]:[0,1],ownerOf=(role:number)=>mine().find(o=>seatRole(o)===role)
 let trim=0
 function stand(role:number,site:Site,seen=site){
  sites.set(role,site)
  let scene=scenes.get(role)
  if(!scene){scene=pieceBatches(ctx.home,'isle-'+role);scenes.set(role,scene)}
  scene.show(seen.standing);trim=2
  const all=[...sites.values()];living.lay(all,laySites(all))
 }
 const load=(role:number,text:string)=>{if(plotHome(role)&&(text||sites.has(role)))stand(role,buildSite(floor,decode(role,text)))}
 const share=shareIsles(ctx.live,islandStorage,()=>ctx.book.build(ctx.active()),(role,text)=>{if(ownerOf(role)===undefined)load(role,text)})
 const world=(owner:number):World=>({role:seatRole(owner),ground:floor,people:ctx.people(),blocked:ctx.obstacles,beds:ctx.beds,petSpot:()=>ctx.petSpot(seatRole(owner))})
 const lit=(owner:number)=>burning(ctx.book.fire(owner),islandNow())
 const editor=buildEditor({home:ctx.home,at:ctx.player,owner:ctx.active,name:o=>seatNames()[o as 0|1],world,read:ctx.book.build,yard:ctx.book.get,purse:ctx.stock,
  locked:ctx.locked,save:ctx.save,reset:ctx.reset,
  write(owner,text){
   ctx.book.setBuild(owner,text);share.changed()
   if(!text.length||!decode(seatRole(owner),text).some(p=>p.code===slotCode+brazierSlot))ctx.book.setFire(owner,0)
  },
  show:(owner,site)=>stand(seatRole(owner),site),
  fire:{
   label(owner){const left=Math.ceil((ctx.book.fire(owner)-islandNow())/1000);return left>0?'불 끄기 '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):'불 피우기 · 목재 1'},
   toggle(owner){const r=changeFire(ctx.stock(),true,ctx.book.fire(owner),!lit(owner),islandNow());if(!r.error){ctx.book.setFire(owner,r.until);ctx.save()}return r.error}
  }})
 function refresh(){for(const o of mine())load(seatRole(o),ctx.book.build(o))}
 const orders=orderMenu({state:ctx.stock,save:ctx.save,locked:ctx.locked,reset:ctx.reset,build:()=>editor.show('works'),room:()=>!!plotHome(seatRole(ctx.active())),
  placed:code=>decode(seatRole(ctx.active()),ctx.book.build(ctx.active())).filter(p=>p.code===code).length})
 refresh();share.remember(Array.from({length:seatLimit()},(_,i)=>i).filter(r=>ownerOf(r)===undefined))
 return {
  show:editor.show,open:editor.open,focus:editor.focus,refresh,debug:editor.debug,
  nearby:(x:number,z:number)=>nearOffice(x,z)?{label:'꾸익 건설 · 주문하기',run:orders.show}:undefined,
  blocked(x:number,z:number){for(const s of sites.values())if(s.blocked(x,z))return true;return false},
  /** Where an owner put the pet house; null while it is in their hand, nothing if it was never moved. */
  petHouse(role:number):PetSpot|null|undefined{
   const p=sites.get(role)?.standing.find(s=>s.kind.pet)
   return p?{x:p.x,z:p.z,angle:p.turn*Math.PI/180}:editor.open()&&role===seatRole(ctx.active())?null:undefined
  },
  // Is this ground taken by something built, paving and flower beds included?
  covers:(x:number,z:number)=>[...sites.values()].some(site=>site.near(x,z).some(s=>!s.on&&[s.kind.base,...s.kind.bulk??[]].some(b=>(b.from??0)<2&&inside(s,b,x,z,.08)))),
  draw(t:number){
   share.tick()
   const p=ctx.player();if(ctx.onHome())keepDry(p)
   living.tick(t,editor.open()&&editor.focus()||p);office(t,p)
   if(trim&&!--trim)mow([...sites.values()])
   for(const [role,scene] of scenes){const o=[0,1].find(o=>seatRole(o)===role);scene.tick(t,o!==undefined&&lit(o))}
   return editor.camera(t)
  }
 }
}
