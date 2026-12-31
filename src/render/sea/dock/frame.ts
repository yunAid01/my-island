import {expeditionHeight} from '../../../world/travel/expedition-expansion.ts'
import {harbor,rise,type Port} from '../../../world/harbor/harbor.ts'
import {counter} from '../../../world/shops/port-shops.ts'
import {walkingGround} from '../../../world/travel/journey.ts'
import {spanFor} from '../../../world/land/scale.ts'
import type {IslandId} from '../../../world/land/islands.ts'
import {type Mason,type P3,PI,abs,sides} from '../../sky/landmarks/mason.ts'

// The carpentry every pier shares. Units are metres, z runs from the shore to
// the water, y=0 is the floor people walk on, which `harbor` decides.
export type Dock={length:number,stall:number,bays:readonly number[],
 /** The land or sea bed below a spot. */
 bed:(x:number,z:number)=>number,
 /** Nobody can step off here, so a rail may stand in the way. */
 open:(s:number,z:number)=>boolean}
export type Side=-1|1
export const edge=1.72,mast=2.58
// Under the boards the walking floor is the pier itself, so look beside it.
const meadow=(id:IslandId,seed:number,p:Port,x:number,z:number)=>(walkingGround(id,seed,p.x+(Math.abs(x)>1.95?x:x<0?-1.95:1.95),p.start+z)??-10)-p.y
export function survey(id:IslandId,seed:number,bay:number):Dock{
 const p=harbor(id,seed),unit=spanFor(id),length=p.end-p.start,n=Math.max(2,Math.round((length-.6)/bay)),stall=counter(id,seed).z-p.start
 return {length,stall,bays:Array.from({length:n+1},(_,i)=>.3+(length-.6)*i/n),
  // The meadow of 하늘섬 is a floor of its own, with nothing under it.
  bed:(x,z)=>id==='sky'?meadow(id,seed,p,x,z):expeditionHeight(id,(p.x+x)/unit,(p.start+z)/unit,seed)*rise-p.y,
  open:(s,z)=>!(s>0&&abs(z-stall)<2)&&walkingGround(id,seed,p.x+s*2.3,p.start+z)===null}
}
/** Posts leave room for the counter on the right and the flag on the left. */
export const free=(d:Dock,s:Side,z:number)=>s>0?abs(z-d.stall)>1.85:abs(z-(d.length-mast))>.45
export const foot=(d:Dock,x:number,z:number,deep=3.6)=>Math.max(-deep,d.bed(x,z)-.45)

export type Timber={boards:readonly number[],beam:number,trim:number,nail:number,cap?:number}
/** Boards on two stringers, no two cut quite alike, with their nails. */
export function planking(k:Mason,d:Dock,{boards,beam,trim,nail,cap=.15}:Timber){
 const n=Math.ceil(d.length/.44),step=d.length/n
 for(let i=0;i<n;i++){
  const z=(i+.5)*step,worn=k.roll()
  k.as({cap:worn>.72?cap+.3:cap},()=>k.block(k.pick(boards),(k.roll()-.5)*.06,-.15,z,3.62+.1*k.roll(),.15,step-.03-.02*worn,{ry:(k.roll()-.5)*.014},.032))
  for(const s of sides)for(const e of [-.1,.1])k.tile(nail,s*1.36,.008,z+e,.05,.05,{},.006)
 }
 for(const s of sides){
  k.block(beam,s*1.34,-.42,d.length/2,.24,.27,d.length-.1,{},.04)
  // A rubbing strake takes the boats, so the board ends never do.
  k.block(trim,s*1.86,-.24,d.length/2,.09,.17,d.length+.04,{},.03)
 }
}
/** The square floor under the market counter, on its own four legs. */
export function stallFloor(k:Mason,d:Dock,{boards,beam,trim,cap=.15}:Timber,leg:(x:number,z:number)=>void){
 k.within(3.44,0,d.stall,{},()=>{
  for(let i=-3;i<=3;i++)k.as({cap:i%3?cap:cap+.35},()=>k.block(k.pick(boards),(k.roll()-.5)*.05,-.15,i*.487,3.38,.15,.457,{},.032))
  for(const s of sides){k.block(beam,s*1.3,-.4,0,.22,.25,3.3,{},.04);k.block(trim,0,-.25,s*1.73,3.44,.19,.07,{},.025)}
  k.block(trim,1.74,-.25,0,.07,.19,3.52,{},.025)
 })
 for(const x of [2.14,4.74])for(const z of [-1.3,1.3])leg(x,d.stall+z)
}
/** Crossed struts between the piles, only where they stand well clear. */
export function bracing(k:Mason,d:Dock,colour:number,r=.055,x=1.72){
 for(const s of sides)for(let i=1;i<d.bays.length;i++){
  const a=d.bays[i-1]!,b=d.bays[i]!,low=Math.max(-1.75,foot(d,s*x,a),foot(d,s*x,b))
  if(low>-1.1)continue
  for(const [from,to] of [[a,b],[b,a]] as const)k.sweep(colour,[[s*x,-.35,from],[s*x,low+.2,to]],()=>r,1,5)
 }
}
export function sagging(a:P3,b:P3,dip:number,n=5):P3[]{
 return Array.from({length:n+1},(_,i)=>{const u=i/n;return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-dip*4*u*(1-u),a[2]+(b[2]-a[2])*u]})
}
/** Calls back for each gap between two posts that may carry a rail. */
export function railing(d:Dock,build:(s:Side,a:number,b:number)=>void){
 for(const s of sides)for(let i=1;i<d.bays.length;i++){
  const a=d.bays[i-1]!,b=d.bays[i]!
  // The flag pole stands on the line and is just passed by.
  if(d.open(s,a+.2)&&d.open(s,(a+b)/2)&&d.open(s,b-.2)&&(s<0||free(d,s,a)&&free(d,s,b)))build(s,a,b)
 }
}
/** Horn cleats, wound fenders and the ladder at the head of the pier. */
export function fittings(k:Mason,d:Dock,metal:number,rope:number,wood:number){
 const {length:l}=d
 for(const s of sides)for(const z of [l-1.05,l-3.6]){
  if(s>0&&abs(z-d.stall)<2)continue
  k.as({gloss:.5},()=>{k.block(metal,s*1.64,0,z,.08,.08,.12,{},.02);k.sweep(metal,[[s*1.64,.13,z-.2],[s*1.64,.09,z],[s*1.64,.13,z+.2]],()=>.035,4,5)})
 }
 // Nothing moors where the pier ends over a meadow.
 if(d.bed(0,l+.3)>-1.2)return
 for(const s of sides)for(const z of [l-.62,l-1.55]){
  k.sweep(rope,[[s*1.88,-.1,z],[s*1.97,-.3,z]],()=>.02,1,4)
  k.lathe((_,n)=>n.y>.5?0xf3e6c4:rope,s*1.99,-.86,z,[[0,0],[.09,.03],[.12,.12],[.12,.46],[.09,.55],[0,.58]],8)
 }
 // A coil of spare rope, left where nobody walks.
 for(let i=0;i<3;i++)k.ring(rope,-1.42,.035+.055*i,l-4.4,.17-.02*i,.033,{rx:PI/2,ry:i},12)
 const low=Math.max(-1.7,d.bed(0,l+.1))
 for(const x of [-.27,.27])k.block(wood,x,low,l+.07,.07,-low-.04,.07,{},.015)
 for(let y=-.32;y>low;y-=.3)k.block(wood,0,y,l+.07,.52,.055,.09,{},.015)
}
/** A shoe of metal that holds the flag pole to the side of the deck. */
export function mastShoe(k:Mason,d:Dock,metal:number){
 k.as({gloss:.5},()=>k.block(metal,-1.71,-.34,d.length-mast,.27,.42,.27,{},.04))
}
