import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {boardingSpot,ship} from '../../world/cruise/route.ts'
import {buildHull,hullLines,sheet,yard,type Band,type V} from '../boats/boat-form.ts'
import {litGlass} from '../parts/window-glow.ts'
import {cabins,deckFloor,deckGate,decks,gateLeaf,raised,rails,sun,wire} from './decks.ts'
import {paint} from './paint.ts'
import {funnels,trimmings} from './fittings.ts'

// The island cruise liner: a round, generous passenger ship with a navy hull,
// two decks of cabins and an open stern terrace on the sun deck. Local +z is
// the bow, y=0 the water line, one unit one metre.
export const hullShape={length:ship.length,beam:ship.beam,draft:1.9,free:4.25,sheer:1.15,transom:.7,rake:.62}
const lines=hullLines(hullShape)
/** The opening in the promenade's rail on either side, where a gangway lands:
 *  its place along the ship, the hull's half width, its rim and the deck. */
export const boardingGate=(()=>{const z=-1,u=z/ship.length+.5;return {z,wide:.72,rim:lines.rim(u),half:lines.wide(u,lines.rim(u)),deck:3.86}})()
export type Glass=ReturnType<typeof yard>
let made:{leaf:T.BufferGeometry,body:T.BufferGeometry,wood:T.Material|T.Material[],lights:{geometry:T.BufferGeometry,color:number,day:number,night:number}[]}|undefined
function build(){
 const y=yard(),upper=yard(),panes=yard(),ports=yard(),bulbs=yard(),bay=new T.Group()
 const line=(o:number)=>(u:number)=>o+hullShape.sheer*u**2.2*.85
 const bands:Band[]=[[paint.red,()=>.42],[paint.cream,()=>.62],[paint.navy,line(3.3)],[paint.gold,line(3.46)],[paint.white,u=>lines.rim(u)]]
 buildHull(y,hullShape,bands,paint.white,0xd9a26a,undefined,3.85,paint.gold,.1)
 // Portholes with brass rings along the navy side.
 for(const s of [-1,1])for(let i=0;i<13;i++){
  const u=.1+i*.062,h=2.28+1.15*u*u*.8,x=lines.wide(u,h),z=lines.z(u,lines.height(u,h)),b=lines.wide(u+.02,h),yaw=s*(Math.PI/2-Math.atan2(x-b,.02*hullShape.length))
  // Tipped like the plating, which flares outward as it rises.
  const flare=Math.atan((lines.wide(u,h+.2)-lines.wide(u,h-.2))/.4),at:V=[s*(x+.02),h,z]
  y.put(new T.TorusGeometry(.27,.06,5,16).rotateX(flare),paint.gold,at,[0,yaw,0])
  ports.put(new T.CylinderGeometry(.25,.25,.05,14).rotateX(Math.PI/2+flare),undefined,at,[0,yaw,0])
 }
 for(const d of decks){if(d.y>2.4)deckFloor(upper,d);cabins(upper,panes,d);rails(upper,d)}
 funnels(upper,bulbs);trimmings(upper,panes,bulbs,lines)
 // An anchor hangs either side of the bow.
 for(const s of [-1,1]){
  const at=(u:number,h:number):V=>[s*(lines.wide(u,h)+.13),h,lines.z(u,lines.height(u,h))]
  y.tube(paint.gold,[at(.9,3.75),at(.9,2.9)],.07,6);y.tube(paint.gold,[at(.917,3.16),at(.91,2.92),at(.9,2.85),at(.89,2.92),at(.883,3.16)],.07,6)
  y.tube(paint.gold,[at(.908,3.58),at(.892,3.58)],.05,6)
 }
 // The stern board is as thick as the bulwark, and an oak rail runs along it.
 const top=lines.rim(0)-.03,wide=lines.wide(0,top)
 y.put(sheet(1,1,(a,b)=>[(b*2-1)*wide,top,-hullShape.length/2+a*.62]),paint.white)
 // A flat board over the stern, banded like the sides.
 for(const [low,high,color] of [[.62,3.3,paint.navy],[3.3,3.46,paint.gold],[3.46,top,paint.white]] as const)y.put(sheet(1,6,(a,b)=>{const h=low+(high-low)*a;return [(1-b*2)*lines.wide(0,h),h,lines.z(0,lines.height(0,h))-.03]}),color)
 for(const s of [-1,1]){
  const at=(u:number,h:number):V=>[s*(lines.wide(u,lines.rim(u))-.07),lines.rim(u)+h,lines.z(u,1)],along=(h:number)=>Array.from({length:24},(_,i)=>at(.004+i*.0385,h))
  for(const p of along(.3))if(Math.abs(p[2]-boardingGate.z)>boardingGate.wide+.1)y.put(new T.CylinderGeometry(.03,.04,.6,6),paint.white,p)
  for(const e of [-1,1]){
   const {z,wide}=boardingGate,part=(h:number)=>{const l=along(h).filter(p=>(p[2]-z)*e>wide+.2),end=at((z+e*wide)/ship.length+.5,h);return e>0?[end,...l]:[...l,end]}
   wire(y,paint.oak,part(.61),.05,false);wire(y,paint.white,part(.32),.024,false)
   y.put(new T.CylinderGeometry(.06,.07,.78,8),paint.gold,at((z+e*wide)/ship.length+.5,.36))
  }
 }
 const body=y.launch(bay,.58),house=upper.launch(bay,.58),lift=(g:T.BufferGeometry)=>g.translate(0,raised,0)
 const leaf=yard();gateLeaf(leaf)
 const glow=(g:Glass,color:number,day:number,night:number)=>({geometry:g.launch(bay).geometry,color,day,night})
 const glass=glow(panes,0xe8dfb4,0,.9),round=glow(ports,0xe8dfb4,0,.9),lamps=glow(bulbs,0xffe2a0,.35,1.8)
 for(const g of [house.geometry,glass.geometry,lamps.geometry])lift(g)
 glass.geometry=mergeGeometries([glass.geometry,round.geometry])
 return {leaf:leaf.launch(bay,.58).geometry,body:mergeGeometries([body.geometry,house.geometry]),wood:body.material,lights:[glass,lamps]}
}
/** Every ship shares one set of shapes and paints. */
export function liner(name='island-liner'){
 made??=build()
 const root=new T.Group();root.name=name
 const body=new T.Mesh(made.body,made.wood);body.castShadow=body.receiveShadow=true;root.add(body)
 for(const l of made.lights){const m=new T.Mesh(l.geometry);litGlass(m,l.color,l.day,l.night);root.add(m)}
 for(const s of [-1,1]){const g=new T.Mesh(made.leaf,made.wood);g.name=s>0?'gate-port':'gate-starboard';g.position.set(s*deckGate.x,raised+sun,boardingSpot-deckGate.wide/2);root.add(g)}
 return root
}
/** Swings the gate of one side inward while a gangway lies there. */
export function swingGate(ship:T.Object3D,side:1|-1,open:number){const g=ship.getObjectByName(side>0?'gate-port':'gate-starboard');if(g)g.rotation.y=-side*open*1.5}
