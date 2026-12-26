import {descentGround,descentShape,parkBlocked,parkReserved} from './hill-park.ts'
import {smooth} from '../smooth.ts'
import {cascadeBlocked} from './cascade-footprint.ts'
import {crossing,crossingY,isletRise,nearCrossing,onIslet,onTower,towerGround,towerWall} from './lighthouse.ts'

// The hill behind the falls is open country: a broad, level lawn above the
// railway tunnel, won from the sea to the north. World metres.
export const highlandLevel=6.9
const lawn={x:0,z:-109,w:62,d:39.5,corner:17} as const
export const stairs={x:22.4,half:1.9,bottom:-48.9,top:-64.4} as const
export const highlandLanes=[
 [[22.4,-40.6],[22.4,-48.9]],
 [[22.4,-64.4],[22.8,-66.4],[28.5,-69.2]],
 [[28.5,-69.2],[33,-70.4],[39.4,-72.8],[48.5,-79],[51.4,-95],[54,-103.4],[crossing.from-1,crossing.z]]
] as const
// Metres outside the lawn; the shore wanders so no edge is drawn by a ruler.
export function highlandOutside(x:number,z:number){
 const u=Math.abs(x-lawn.x)-lawn.w+lawn.corner,v=Math.abs(z-lawn.z)-lawn.d+lawn.corner
 return Math.hypot(Math.max(0,u),Math.max(0,v))+Math.min(0,Math.max(u,v))-lawn.corner+
  1.3*Math.sin(x*.13+z*.07)+.8*Math.sin(z*.21-x*.09)
}
// A cliff falls from the lawn to a strip of sand. Heights are in terrain units.
export function highlandShape(x:number,z:number,h:number,level:number){
 if(z>-60)return h
 if(x>68){const rock=isletRise(x,z);if(rock>0)return h+(level-h)*rock}
 if(Math.abs(x)>84)return h
 const out=highlandOutside(x,z),sand=smooth(14,5,out)
 h+=(Math.max(h,-.45)-h)*sand
 return descentShape(x,z,h+(level-h)*smooth(4.4,.2,out))
}
export const stairY=(z:number)=>highlandLevel*Math.max(0,Math.min(1,(z-stairs.bottom)/(stairs.top-stairs.bottom)))
// Floor of the stairs, the tower and the open hill; null is a wall or an edge,
// and undefined leaves the question to the rest of the island.
export function highlandGround(x:number,z:number,terrain:()=>number):number|null|undefined{
 const descent=descentGround(x,z)
 if(descent!==undefined)return descent
 if(z>stairs.bottom||x<-70||x>112)return undefined
 const side=Math.abs(x-stairs.x)
 if(z>stairs.top&&side<stairs.half+.55){
  const y=stairY(z)
  return side<stairs.half?y:y>.45?null:undefined
 }
 if(onTower(x,z)){const y=towerGround(x,z);return y===null?null:highlandLevel+y}
 const deck=crossingY(x,z)
 if(deck!==undefined)return deck===null?null:highlandLevel+deck
 if(onIslet(x,z))return highlandLevel
 if(z>-62.5||x>70)return undefined
 const y=terrain()
 return y>6.1&&(z>-74&&Math.abs(x)<37||highlandOutside(x,z)<-1)?y:undefined
}
// A few trees along the way; the rest of the lawn is free for everybody's own plans.
export const highlandTrees=[[38.6,-63.6],[39.5,-86],[19,-87],[33,-96],[-20,-72],[-27,-71],[-32,-84],[-50,-88],[-54,-112],[-38,-136],[-8,-140],[22,-138],[50,-128],[47,-113],[6,-112],[-22,-108]] as const
// Boulders and the stream above the falls.
const torrent=(x:number,z:number,margin=0)=>Math.abs(x)<15.5+margin&&z>-94-margin&&z<-60
export const highlandBlocked=(x:number,z:number)=>z<-50&&(parkBlocked(x,z)||cascadeBlocked(x,z)||onTower(x,z)&&towerWall(x,z)||highlandTrees.some(([a,b])=>Math.hypot(x-a,z-b)<.95))
export const highlandReserved=(x:number,z:number,margin=0)=>z<-48&&(parkReserved(x,z,margin)||torrent(x,z,.6+margin)||Math.abs(x-stairs.x)<stairs.half+.9+margin&&z>stairs.top-1||onTower(x,z,1.2+margin)||nearCrossing(x,z,margin)||highlandTrees.some(([a,b])=>Math.hypot(x-a,z-b)<1.9+margin))
