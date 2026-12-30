import type * as T from 'three'
import type {Journal} from '../world/fishing/catalog/fishing.ts'
import type {Settlement} from '../world/land/settlement.ts'
import type {Decor} from '../world/plaza/village-decor.ts'
import type {Profile} from '../render/online/profile.ts'
import {laterRoom} from './later-room.ts'

type Context={
 scene:T.Scene|T.Group,token:string,live:boolean,profile?:Profile|null,seat:()=>number,names:readonly string[],
 studio:{state:()=>Settlement,save:()=>unknown,decor:{mine:()=>Decor,share:(others:Decor)=>void}},
 angler:{book:()=>Journal,saveBook:()=>unknown},reset:()=>void,notice:(text:string)=>void
}
// Gift barrels arrive after the island. Online they wait for a truly stored save.
export function giftBarrels({scene,token,live,profile,seat,names,studio,angler,reset,notice}:Context){
 const save=async()=>{
  studio.save();angler.saveBook()
  if(!live||!profile)return true
  await profile.flush()
  return !profile.pending()&&!profile.locked()
 }
 return laterRoom(()=>import('../render/gifts/gift-room.ts').then(m=>m.giftRoom({
  scene,token:live&&profile?token:'',seat,names,home:studio.state,book:angler.book,locked:()=>!!profile?.locked(),
  save,reset,notice,mine:studio.decor.mine,share:studio.decor.share
 })),notice)
}
