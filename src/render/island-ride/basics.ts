import type * as T from 'three'
import {emotionLabel,emotions,type Emotion} from '../../world/reactions/reaction.ts'
import {petNames} from '../../world/pets/pet-looks.ts'
import {isPlay,playNames,type Play} from '../../world/fair/play.ts'
import {dances,isDance} from '../../world/quests/dance.ts'
import {travelPetSlot,type TravelPetVisitor} from '../../world/pets/travel-pet-visitors.ts'
import type {friend} from '../people/friends.ts'
import {menuPhoto,photoFill,type MenuPhoto} from '../icons/menu-photo.ts'
import {startLocalReaction,supportsLocalReaction} from '../reactions/local-reaction.ts'
import {enabled} from '../pets/toy-hammer.ts'

/** What the traveller is up to on the island: a toy or the hammer and for how long, and the pet in their arms. */
export type Act={game:Play|'',age:number,carry:number}
type Pets={pet:(slot:number)=>T.Object3D|undefined}
const pictures:Record<Exclude<Play,'hammer'>,MenuPhoto>={picnic:'basket',chair:'chair',swing:'swing',sled:'sled',bounce:'bounce',bubbles:'bubbles',dance:'dance',twirl:'twirl',disco:'disco'}

/** The things you can always do on 꾸익섬, for the far islands: the hammer, toys, dances, faces, and a pet in your arms. */
export function travelBasics(actor:ReturnType<typeof friend>,pets:Pets,who:{role:()=>number,pets:()=>readonly TravelPetVisitor[]}){
 const slots=()=>who.pets().map(p=>({slot:travelPetSlot(p.role,p.id),name:p.id==='siru'?'시루':petNames[p.id]}))
 return {
  toys:Object.keys(playNames).filter(isPlay).flatMap(id=>id==='hammer'?[]:[{id,name:isDance(id)?dances[id]:playNames[id],dance:isDance(id),picture:menuPhoto(pictures[id])}]),
  faces:emotions.map(id=>({id,name:emotionLabel[id]})),
  /** The menu pictures are already in this window; the island's page borrows the strip. */
  photos:()=>({fill:photoFill,strip:getComputedStyle(document.documentElement).getPropertyValue('--menuPhotos')}),
  hammer:()=>enabled(who.role()),
  canFeel:()=>supportsLocalReaction(actor.root),
  /** Seated on a ride; the page of the island places the figure itself. */
  sit:(t:number,inverse:T.Quaternion)=>actor.ridePose(t,inverse),
  feel:(kind:Emotion)=>startLocalReaction(actor.root,kind),
  /** The pet closest to its owner, near enough to pick up. */
  closest(){
   let best:{slot:number,name:string}|undefined,least=3.4
   for(const p of slots()){
    const root=pets.pet(p.slot),far=root?.visible?root.position.distanceTo(actor.root.position):Infinity
    if(far<least){least=far;best=p}
   }
   return best
  },
  /** After the ordinary step: the pose of the game, and the carried pet held against the chest. */
  draw(t:number,{game,age,carry}:Act){
   actor.play(game,t,age,0)
   for(const {slot} of slots()){
    const pet=pets.pet(slot);if(!pet)continue
    const held=slot===carry,shade=pet.getObjectByName('contact-shade');if(shade)shade.visible=!held
    if(!held)continue
    const {x,y,z}=actor.root.position,yaw=actor.root.rotation.y
    actor.cradle();pet.scale.setScalar(.57)
    pet.position.set(x+.59*Math.sin(yaw),y+.39+.026*Math.sin(t*10),z+.59*Math.cos(yaw));pet.rotation.set(-.14,yaw,.045*Math.sin(7*t))
   }
  }
 }
}
