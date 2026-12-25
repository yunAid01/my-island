import type * as T from 'three'
import type {friend} from '../friends.ts'
import type {Pose} from '../../world/pair.ts'
import type {parkWalker} from '../../world/park-walker.ts'
import {parkPeople} from '../park-scale.ts'
import {applyAvatar} from '../player-avatar.ts'
import {dressPlayer} from '../player-clothes.ts'
import {advanceSnack} from '../../world/snack.ts'
import {parkPetVisitors,petParkSite,type PetVisitor} from '../../world/park-pet-play.ts'
import type {ParkScene} from './scene.ts'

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
   applyAvatar(other.root,p.avatar)
   dressPlayer(other.root,p.wearing,p.hat)
   other.animate(peerClock,pose.step>.001?1:0,p.wave,pose.step)
   other.snack(advanceSnack(p.snack,pose.age))
  }
  for(const [role,other] of actors)if(other!==actor&&!riders.includes(other)&&!(present&(1<<role)))other.root.visible=false
 return present
}
type PetsFrame={world:ParkScene,actor:Actor,peers:readonly Pose[],present:number,petVisitors:readonly PetVisitor[],mode:string,watchPets:boolean,dt:number,time:number,now:number,walkClear:(x:number,z:number)=>boolean}
export function petVisitorsFrame({world,actor,peers,present,petVisitors,mode,watchPets,dt,time,now,walkClear}:PetsFrame){
 const {scene,actors,ferry}=world,p=actor.root.position
  // A pet is rendered once: accompanying its visible owner or playing in
  // the pet pen when that owner is at the viewing area. During the ferry
  // ride the local party boards the deck with its owner.
  const playingPets:PetVisitor[]=[],owners:{root:T.Object3D,pets:readonly PetVisitor[]}[]=[]
  const nearPen=(root:T.Object3D)=>Math.hypot(root.position.x-petParkSite.goal.x,root.position.z-petParkSite.goal.z)<5
  const addOwner=(root:T.Object3D,pets:readonly PetVisitor[],watch=false)=>{
   if(watch||nearPen(root))playingPets.push(...pets)
   else owners.push({root,pets})
  }
  if(actor.root.parent===ferry.deck)world.followers.aboard(ferry.deck,petVisitors,time)
  else{
   if(actor.root.parent===scene&&walkClear(p.x,p.z)&&['walk','snack','wait','chop','build','depart','ferry'].includes(mode))addOwner(actor.root,petVisitors,watchPets)
   for(const peer of peers)if(present&(1<<peer.role)){
    const other=actors.get(peer.role)
    if(other?.root.visible&&other.root.parent===scene)addOwner(other.root,parkPetVisitors(peer))
   }
   world.followers.walk(owners,dt,time,walkClear)
  }
  const petsNear=(watchPets||actor.root.parent===scene&&Math.hypot(p.x-petParkSite.x,p.z-petParkSite.z)<34)
  world.petPlay.tick(now/1000,dt,petsNear&&mode!=='ferry'&&mode!=='depart',playingPets)
}
