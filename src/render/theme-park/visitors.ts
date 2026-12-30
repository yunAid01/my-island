import type * as T from 'three'
import {isSeat} from '../../world/homes/house-lots.ts'
import type {friend} from '../people/friends.ts'
import type {Pose} from '../../world/talk/pair.ts'
import type {parkWalker} from '../../world/park/park-walker.ts'
import {parkPeople} from '../park/park-scale.ts'
import {applyAvatar} from '../people/player-avatar.ts'
import {lookOf} from '../../world/wardrobe/hair.ts'
import {dressPlayer} from '../player-clothes.ts'
import {advanceSnack} from '../../world/plaza/snack.ts'
import {allocateParkPets,petParkIdentity,petParkSite,type PetVisitor} from '../../world/park/park-pet-play.ts'
import {travelPetVisitors,type TravelPetVisitor} from '../../world/pets/travel-pet-visitors.ts'
import {selectedWorld} from '../online/island-storage.ts'
import type {ParkScene} from './scene.ts'

export {travelPetVisitors,type TravelPetVisitor}

type Actor=ReturnType<typeof friend>
type VisitorsFrame={world:ParkScene,actor:Actor,riders:readonly Actor[],peers:readonly Pose[],now:number,mode:string,walkers:ReturnType<typeof parkWalker>[],peerClock:number}
export function remoteVisitors({world,actor,riders,peers,now,mode,walkers,peerClock}:VisitorsFrame){
 const {scene,actors,player}=world
  let present=0
  for(const p of peers)if(p.park&&(!p.fair?.start||p.fair.start>now)&&p.zone==='travel'&&(mode==='walk'||mode==='snack'||mode==='wait'||mode==='chop'||mode==='build')){
   const other=player(p.role)
   if(other===actor)continue
   present|=1<<p.role
   const pose=walkers[p.role]!(p,peerClock,!other.root.visible||other.root.parent!==scene)
   if(other.root.parent!==scene)scene.add(other.root)
   other.root.visible=true
   other.root.position.set(pose.x,.045,pose.z)
   other.root.rotation.set(0,pose.yaw,0)
   other.root.scale.setScalar(parkPeople)
   applyAvatar(other.root,lookOf(p))
   dressPlayer(other.root,p.wearing,p.hat)
   other.animate(peerClock,pose.step>.001?1:0,p.wave,pose.step)
   other.snack(advanceSnack(p.snack,pose.age))
  }
  for(const [role,other] of actors)if(other!==actor&&!riders.includes(other)&&!(present&(1<<role)))other.root.visible=false
 return present
}
type PetsFrame={world:ParkScene,actor:Actor,peers:readonly Pose[],present:number,petVisitors:readonly TravelPetVisitor[],mode:string,watchPets:boolean,dt:number,time:number,now:number,walkClear:(x:number,z:number)=>boolean}
export function petVisitorsFrame({world,actor,peers,present,petVisitors,mode,watchPets,dt,time,now,walkClear}:PetsFrame){
 const {scene,actors,ferry}=world,p=actor.root.position
  // A pet is rendered once: accompanying its visible owner or playing in
  // the pet pen when that owner is at the viewing area. During the ferry
  // ride the local party boards the deck with its owner.
  const candidates:PetVisitor[]=[],owners:{root:T.Object3D,pets:readonly TravelPetVisitor[]}[]=[]
  const nearPen=(root:T.Object3D)=>Math.hypot(root.position.x-petParkSite.goal.x,root.position.z-petParkSite.goal.z)<5
  const addOwner=(root:T.Object3D,pets:readonly TravelPetVisitor[],watch=false)=>{
   const atPen=watch||nearPen(root)
   const play=(v:TravelPetVisitor):v is PetVisitor=>atPen&&isSeat(v.role)&&v.id!=='siru'
   candidates.push(...pets.filter(play))
   owners.push({root,pets})
  }
  let playingPets:PetVisitor[]=[]
  if(actor.root.parent===ferry.deck)world.followers.aboard(ferry.deck,petVisitors,time,'rail')
  else{
   if(actor.root.parent===scene&&walkClear(p.x,p.z)&&['walk','snack','wait','chop','build','depart','ferry'].includes(mode))addOwner(actor.root,petVisitors,watchPets)
   for(const peer of peers)if(present&(1<<peer.role)){
    const other=actors.get(peer.role)
    if(other?.root.visible&&other.root.parent===scene)addOwner(other.root,travelPetVisitors(peer,selectedWorld()))
   }
   playingPets=allocateParkPets(candidates,now/1000).playing
   const playing=new Set(playingPets.map(petParkIdentity))
   world.followers.walk(owners.map(({root,pets})=>({root,pets:pets.filter(v=>!playing.has(petParkIdentity(v)))})),dt,time,walkClear)
  }
  const petsNear=(watchPets||actor.root.parent===scene&&Math.hypot(p.x-petParkSite.x,p.z-petParkSite.z)<34)
  world.petPlay.tick(now/1000,dt,petsNear&&mode!=='ferry'&&mode!=='depart',playingPets)
}
