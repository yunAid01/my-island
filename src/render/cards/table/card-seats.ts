import * as T from 'three'
import {friend} from '../../people/friends.ts'
import {guestStyle} from '../../people/guest-style.ts'
import {applyAvatar} from '../../people/player-avatar.ts'
import {dressPlayer} from '../../player-clothes.ts'
import {petModel} from '../../pets/pet-model.ts'
import type {PetId} from '../../../world/pets/pet-looks.ts'
import {walkingHosts} from '../../residents/botta/botta.ts'
import {group,shape,box} from '../../pets/toys.ts'

export type Sitter={kind:'player',role:number}|{kind:'pet',pet:PetId}|{kind:'host'}
export type Clothes={avatar?:string,wearing?:number,hat?:number}
export const sitterKey=(s:Sitter)=>s.kind==='player'?'player'+s.role:s.kind==='pet'?s.pet:s.kind
const post=new T.CylinderGeometry(1,1,1,10)
function chair(root:T.Group){
 const g=group(root)
 box(g,0x9a5c38,0,.06,-.02,1.34,.13,1.05);box(g,0xd86f62,0,.15,-.02,1.2,.1,.93)
 for(const s of [-1,1])shape(g,post,0x9a5c38,s*.59,.66,-.5,.055,1.25,.055)
 for(const y of [.62,1.12])box(g,0xb5744a,0,y,-.5,1.2,.2,.07)
 return g
}
// Everyone across the table is the same model that walks the island. `hold`
// is where the middle of the fan rests, in table space.
export function sitter(scene:T.Scene,who:Sitter){
 const root=new T.Group();root.name='card-seat-'+sitterKey(who);scene.add(root)
 const body=group(root)
 let pose:(t:number,hold:number,turn:number,nod:number,reach:number)=>void,hold:T.Vector3
 let dress=(_:Clothes)=>{}
 // The rigs need a scene as parent while they are built.
 const nursery=new T.Scene()
 if(who.kind==='player'){
  const actor=friend(nursery,who.role%2===1)
  if(who.role===2||who.role===3)guestStyle(actor.root,who.role)
  body.add(actor.root);body.position.y=-.5
  pose=(t,hold,turn,nod,reach)=>hold>0?actor.holdCards(t+who.role*1.7,turn,nod,reach):actor.animate(t+who.role*1.7,0,false)
  dress=c=>{if(who.role<2)applyAvatar(actor.root,c.avatar);dressPlayer(actor.root,c.wearing,c.hat)}
  hold=new T.Vector3(0,.27,.62)
 }else if(who.kind==='host'){
  // The rule guide deals, as she does everywhere else in the parlour.
  const actor=walkingHosts(nursery).find(h=>h.root.name==='stroll-peace')!
  actor.root.position.set(0,0,0);body.add(actor.root)
  const tall=new T.Box3().setFromObject(actor.root,true).getSize(new T.Vector3()).y
  body.scale.setScalar(2/Math.max(.1,tall));body.position.y=-.5
  pose=(t,_,turn,nod,reach)=>{actor.emote(reach>.2||t%7<1.2);actor.body.rotation.set(nod*.5+.02*Math.sin(t*2),turn*.6,.025*Math.sin(t*1.3))}
  hold=new T.Vector3(0,.2,.7)
 }else{
  const pet=petModel(nursery,who.pet)
  pet.root.position.set(0,0,0);body.add(pet.root)
  const box=new T.Box3().setFromObject(pet.root,true),size=box.getSize(new T.Vector3())
  body.scale.setScalar(1.62/Math.max(.1,size.y));body.position.y=-.34
  pose=(t,_,turn,nod,reach)=>{body.rotation.set(nod*.5+.03*Math.sin(t*2.2),turn*.8,.035*Math.sin(t*1.7));body.position.y=-.34+.05*reach}
  hold=new T.Vector3(0,.3,.66)
 }
 const seat=chair(root);seat.position.set(0,-.62,-.12)
 return {root,hold,pose,dress}
}
export type SeatedModel=ReturnType<typeof sitter>
