import type {Pose} from '../talk/pair.ts'
import {isSeat,seatLimit} from '../homes/house-lots.ts'
import {withinReach} from '../fair/play.ts'
import {petPlace,petStride,rosters,type DressId} from '../pets/pet-looks.ts'
/** until is the immutable legacy wire claim token (start + offset), NOT an expiry. */
export type Dash={kind:'dash',slot:number,until:number,scoop?:true}
export const dashStarted=(g:Dash)=>g.until-12000
export type TagReceipt={kind:'recall',slot:number,carrier:number,claim:number,until:number}
/** Decode older peer packets without honoring their remote recall shortcut. */
export type Recall=TagReceipt|{kind:'recall',until:number}
export type Player=Pick<Pose,'role'|'x'|'y'|'z'|'game'|'hammerOff'|'vehicle'|'tubes'|'rail'|'carpool'|'fall'|'daycare'|'action'|'tool'|'snack'|'fishing'>&{yaw?:number}
export type Follower={slot:number,x:number,y:number,z:number}
const claimOffset=12000,tagWindow=4000
const places=[0,1].map(seat=>{const row:(DressId|undefined)[]=[];for(const id of [...rosters[seat]!,'siru'] as const)row[petPlace(seat,id)]=id;return row})
export const ownerOf=(slot:number)=>Math.floor(slot/petStride)
export function petAt(slot:number):DressId|undefined{
 if(!Number.isInteger(slot)||slot<0||slot>=petStride*seatLimit())return
 return places[ownerOf(slot)%2]![slot%petStride]
}
export function canWalk(p:Player){
 return !p.vehicle&&!p.tubes&&!p.rail&&!p.fall&&!(p.carpool&&'yes' in p.carpool&&p.carpool.yes)
}
export const emptyHands=(p:Player)=>!p.tool&&!p.snack&&!p.fishing&&!p.action
export const canCarry=(p:Player)=>canWalk(p)&&!p.hammerOff&&emptyHands(p)
function available(slot:number,people:readonly Player[]){
 const owner=people.find(p=>p.role===ownerOf(slot)),id=petAt(slot)
 return !!owner&&canWalk(owner)&&!owner.hammerOff&&!!id&&
  (id==='siru'||!owner.daycare?.includes(id))&&(!owner.game||owner.game.kind==='dash'||owner.game.kind==='recall')
}
export function isTagReceipt(g:Recall):g is TagReceipt{
 return 'slot' in g&&'carrier' in g&&'claim' in g
}
export function validRecall(g:Recall,owner:number){
 if(!Number.isSafeInteger(g.until)||g.until<=0)return false
 if(!isTagReceipt(g))return Object.keys(g).length===2 // legacy-format packet, no recovery authority
 const keys=['kind','slot','carrier','claim','until']
 return Object.keys(g).length===keys.length&&keys.every(k=>Object.hasOwn(g,k))&&
  !!petAt(g.slot)&&ownerOf(g.slot)===owner&&isSeat(g.carrier)&&g.carrier!==owner&&Number.isSafeInteger(g.claim)&&g.claim>0
}
type Claim={carrier:Player,owner:Player,game:Dash}
/** One deterministic duel per participant and slot. Concurrent opposite grabs
 * cannot deadlock or render the same follower twice; older claim wins. */
function claims(people:readonly Player[],now:number){
 const candidates:Claim[]=[]
 for(const p of people){
  const g=p.game
  if(g?.kind!=='dash'||!Number.isSafeInteger(g.until)||g.until<=0||g.until>now+claimOffset+1000||
   p.role===ownerOf(g.slot)||!isSeat(p.role)||!canCarry(p)||!available(g.slot,people))continue
  const owner=people.find(x=>x.role===ownerOf(g.slot))!
  candidates.push({carrier:p,owner,game:g})
 }
 candidates.sort((a,b)=>a.game.until-b.game.until||a.carrier.role-b.carrier.role)
 const selected:Claim[]=[],used=new Set<number>()
 for(const c of candidates)if(!used.has(c.carrier.role)&&!used.has(c.owner.role)){
  used.add(c.carrier.role);used.add(c.owner.role);selected.push(c)
 }
 return selected
}
function recovered(c:Claim,now:number){
 const r=c.owner.game
 return r?.kind==='recall'&&isTagReceipt(r)&&validRecall(r,c.owner.role)&&r.slot===c.game.slot&&
  r.carrier===c.carrier.role&&r.claim===c.game.until&&r.until>now&&r.until<=now+tagWindow+1000&&
  withinReach(c.owner,c.carrier)&&!c.owner.action
}
export const dashClaimKey=(slot:number,carrier:number,claim:number)=>slot+':'+carrier+':'+claim
export function observedTags(people:readonly Player[],now:number){
 return claims(people,now).filter(c=>recovered(c,now)).map(c=>dashClaimKey(c.game.slot,c.carrier.role,c.game.until))
}
export function dashWinner(slot:number,people:readonly Player[],now:number){
 const c=claims(people,now).find(c=>c.game.slot===slot)
 return c&&!recovered(c,now)?c.carrier:undefined
}
/** Only the actual owner, standing within the existing 2.2m reach and height
 * tolerance of the current carrier, can issue a claim-specific tag receipt. */
export function tagCarrier(me:Player,people:readonly Player[],now:number):TagReceipt|undefined{
 if(!canWalk(me)||me.hammerOff||me.action||me.game&&me.game.kind!=='recall')return
 const c=claims(people,now).find(c=>c.owner.role===me.role&&withinReach(me,c.carrier)&&!recovered(c,now))
 if(c)return {kind:'recall',slot:c.game.slot,carrier:c.carrier.role,claim:c.game.until,until:Math.floor(now)+tagWindow}
}
/** Beside the pet, or beside its owner while the pet plays close by. */
const roam=7
const near=(me:Player,owner:Player,pet:Follower)=>withinReach(me,pet)||
 withinReach(me,owner)&&Math.abs(pet.y-me.y)<.9&&Math.hypot(pet.x-me.x,pet.z-me.z)<=roam
/** Boksul first, then whoever is nearest. */
export function caughtPet(me:Player,people:readonly Player[],pets:readonly Follower[],now:number):Dash|undefined{
 if(me.game||!canCarry(me)||claims(people,now).some(c=>c.owner.role===me.role||c.carrier.role===me.role))return
 let nearest:Follower|undefined,range=Infinity
 for(const pet of pets){
  const {slot}=pet,owner=people.find(p=>p.role===ownerOf(slot))
  if(ownerOf(slot)===me.role||!owner||owner.game?.kind==='recall'&&owner.game.until>now||
   !near(me,owner,pet)||!available(slot,people)||claims(people,now).some(c=>c.owner.role===owner.role||c.carrier.role===owner.role))continue
  const d=Math.hypot(pet.x-me.x,pet.z-me.z)+(slot%petStride?roam*2:0)
  if(d<range){nearest=pet;range=d}
 }
 if(nearest)return {kind:'dash',slot:nearest.slot,until:Math.floor(now)+claimOffset}
}
/** Separate net interaction: the actual tool must be equipped, then stowed
 * by the controller before publishing a carry packet. */
export function scoopPet(me:Player,people:readonly Player[],pets:readonly Follower[],now:number):Dash|undefined{
 if(me.tool!=='net'||me.snack||me.fishing||me.action)return
 const game=caughtPet({...me,tool:undefined},people,pets,now)
 if(game)return {...game,scoop:true}
}
