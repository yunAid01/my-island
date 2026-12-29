import type {Pose} from '../pair.ts'
import {seatLimit} from '../house-lots.ts'
import {withinReach} from '../play.ts'
import {rosters,type DressId} from '../pet-looks.ts'
export type Dash={kind:'dash',slot:number,until:number}
export type Recall={kind:'recall',until:number}
export type Player=Pick<Pose,'role'|'x'|'y'|'z'|'game'|'hammerOff'|'vehicle'|'tubes'|'rail'|'carpool'|'fall'|'daycare'|'action'>
export type Follower={slot:number,x:number,y:number,z:number}
export const dashTime=12000
const ids=rosters.map(list=>list.filter(p=>p!=='plaza'))
export const ownerOf=(slot:number)=>Math.floor(slot/5)
export function petAt(slot:number):DressId|undefined{
 if(!Number.isInteger(slot)||slot<0||slot>=5*seatLimit())return
 return slot%5===4?'siru':ids[ownerOf(slot)%2]![slot%5]
}
export function canWalk(p:Player){
 return !p.vehicle&&!p.tubes&&!p.rail&&!p.fall&&!(p.carpool&&'yes' in p.carpool&&p.carpool.yes)
}
function available(slot:number,people:readonly Player[],now:number){
 const owner=people.find(p=>p.role===ownerOf(slot)),id=petAt(slot)
 return !!owner&&canWalk(owner)&&!owner.hammerOff&&!!id&&
  (id==='siru'||!owner.daycare?.includes(id))&&(!owner.game||owner.game.kind==='dash'||
   owner.game.kind==='recall'&&now>=owner.game.until)
}
export function dashWinner(slot:number,people:readonly Player[],now:number){
 if(!available(slot,people,now))return
 let first=Infinity,winner:Player|undefined
 for(const p of people){
  const g=p.game
  if(g?.kind!=='dash'||g.slot!==slot||p.role===ownerOf(slot)||p.hammerOff||!canWalk(p)||p.action||
   g.until<=now||g.until>now+dashTime+1000)continue
  if(g.until<first||g.until===first&&winner&&p.role<winner.role){winner=p;first=g.until}
 }
 return winner
}
export function caughtPet(me:Player,people:readonly Player[],pets:readonly Follower[],now:number):Dash|undefined{
 if(me.hammerOff||me.game||me.action||!canWalk(me))return
 let nearest:Follower|undefined,range=Infinity
 for(const pet of pets){
  const {slot}=pet
  if(ownerOf(slot)===me.role||!withinReach(me,pet)||!available(slot,people,now)||dashWinner(slot,people,now))continue
  const d=Math.hypot(pet.x-me.x,pet.z-me.z)
  if(d<range){nearest=pet;range=d}
 }
 if(nearest)return {kind:'dash',slot:nearest.slot,until:Math.floor(now)+dashTime}
}
