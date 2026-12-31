import {sown} from '../../world/land/chance.ts'
import {spanFor} from '../../world/land/scale.ts'
import {forgeSite,forgeReserved} from '../../world/forge/forge-site.ts'
import {islandPaths} from '../../world/land/island-paths.ts'
import {skyBank} from '../../world/land/island-verge.ts'
import {trailTexture} from '../land/island-roads.ts'
import {skylineSite,skylineReserved} from '../../world/sky/skyline.ts'
import {waterfall} from '../sea/waterfall.ts'
import {skyFor} from './daylight.ts'
import * as T from 'three'
import {finish,type Slow} from '../../world/slow-work.ts'
import {peaks,rim} from '../../world/sky/sky.ts'
import {skyExpandedRadius} from '../../world/travel/expedition-expansion.ts'
import {retreatSites,retreatReserved} from '../../world/travel/retreat-sites.ts'
import {mesa} from '../land/mesa.ts'
import {batch,box,group,oval,shape} from '../pets/toys.ts'
import {skyBridges} from '../expedition/sky-bridges.ts'
import {leafClumps,type Clump} from '../quests/wild-props.ts'
import {boulderGeometry} from '../land/island-monuments.ts'

export const skyGarden=(parent:T.Object3D,seed:number)=>finish(gardening(parent,seed))
/** The same garden in small steps, for an island that is built between frames. */
export function* gardening(parent:T.Object3D,seed:number):Slow<(t:number)=>void>{
 const span=spanFor('sky')
 const time={value:0}
 const forge=forgeSite('sky',seed)
 const roads=islandPaths('sky',seed),mask=trailTexture('sky',seed)
 const props=group(parent),hedge:Clump[]=[]
 const dryBank=skyBank(seed)
 const retreat=retreatSites('sky',seed),landmark=skylineSite('sky',seed)
 const trunk=new T.CylinderGeometry(.72,1,1,9)
 const stone=boulderGeometry()
 const hoop=new T.TorusGeometry(1,.085,8,48)
 const rand=sown(seed+123)
 for(const [x,z,r,h] of peaks){
  yield
  const phase=seed*2.4+x+z
  mesa(group(parent,x,h,z),r,phase,mask,{cx:x,cz:z,seed})
  const g=group(props,x,h,z)
  const reserved=(u:number,v:number)=>forgeReserved(forge,(x+u)*span,(z+v)*span,2.9)||roads.near((x+u)*span,(z+v)*span,3.4)||retreatReserved(retreat,(x+u)*span,(z+v)*span)||
   skylineReserved(landmark,(x+u)*span,(z+v)*span,3)
  const temple=x===-1||h>4,falls=temple||x===-8
  for(let j=0;j<r*13;j++){
   const a=j*2.4,d=skyExpandedRadius(x,z,r,a,seed)
   if((falls||x===7&&z===5)&&Math.sin(a)>0&&Math.abs(Math.cos(a))<.27)continue
   const edge=group(g,d*Math.cos(a),-.12,d*Math.sin(a))
   if(reserved(edge.position.x,edge.position.z))edge.removeFromParent()
   const w=.18+rand()*.37
   // The land is stretched sideways, so the cushions are tall here to look round.
   const bush=group(edge,0,.04,0);bush.scale.set(w*.66,w*1.42,w*.66);bush.rotation.y=j
   if(edge.parent)hedge.push({at:bush,color:j%2?0x46ab72:0x93cf55})
   if(j%4===0){
    const len=3+rand()*8
    for(let k=0;k<len;k++)
     oval(edge,k%2?0x297b5a:0x539f43,.15*Math.sin(k),-.21*k,.1*Math.cos(k),.115,.195,.14)
   }
   // The lawn flowers moved to the island verges; their draw keeps the stream.
   rand()
  }
  // Harvestable trees now live in islandForest. Preserve the seeded streams,
  // bridge colours and flower positions after retiring the five old props.
  for(let j=0;j<5*(x===-9||x===7&&z>0?10:3);j++)rand()
  if(temple){
   // Keep the central arch below the sight line from the harp terrace.
   const ruin=group(g,0,.065,x===-1?0:-.66)
   ruin.scale.setScalar(x===-1?.52:.62)
   for(let k=0;k<4;k++)box(ruin,0xf0d49e,0,k*.21,0,4.3-.38*k,.24,2.75-.36*k)
   for(const side of [-1,1]){
    const col=group(ruin,side*1.25,.8,0)
    shape(col,trunk,0xffedc2,0,1.45,0,.33,3,.33)
    for(const y of [.14,.39,2.55,2.82])box(col,0xe69933,0,y,0,.78,.16,.78)
    for(let j=0;j<4;j++)oval(col,0xfff7dc,side*(.55+j*.23),2.63+j*.4,0,.85,.17,.27).rotation.z=side*(.33+.14*j)
   }
   box(ruin,0x148c89,0,3.79,0,3.75,.32,.96)
   box(ruin,0xffbf3a,0,4.03,0,4,.18,1.1)
   shape(ruin,hoop,0xffb42a,0,4.64,0,.83,.83,.83)
   oval(ruin,0x26d6cc,0,4.65,0,.41)
   shape(ruin,trunk,0xf99a21,0,2.62,0,.7,1.45,.7)
   oval(ruin,0xffce42,0,3.27,0,.51,.44,.51)
   oval(ruin,0xffcc38,0,1.94,0,.88,.18,.88)
   oval(ruin,0xa45521,0,1.68,0,.21)
  }else if(x!==7||z!==5){
   // The landing island already has its own shore and water in fishingPool.
   oval(g,0x56ded7,0,.12,0,r*.51,.09,r*.48)
   for(let k=0;k<7;k++)oval(g,0xfff8dc,Math.cos(k)*r*.49,.22,Math.sin(k)*r*.48,.25,.2,.29)
  }
  if(falls){
   const width=r*.155
   // Clear even the irregular outermost part of the ledge.
   let end=0
   for(let i=-4;i<=4;i++){
    const a=Math.PI/2+.044*i
    end=Math.max(end,r*rim(a,phase)*Math.sin(a))
   }
   const river=waterfall(width,end+.06,h,time,!temple,skyFor(parent).tint,(u,v)=>dryBank((x+u)*span,(z+v)*span))
   river.position.set(x,h,z)
   parent.add(river)
   for(let k=0;k<15;k++){
    const side=k%2?1:-1
    const u=side*width*(.98+.21*rand())
    const t=.18+.68*(k+rand())/15
    const v=t*r*rim(Math.atan2(t*r,u),phase)
    const size=.09+rand()*.11
    const dy=.12*Math.sin(1.6*u+phase+Math.cos(2*v))*Math.sin(2.3*v)+.045*Math.cos(u*5+v)
    shape(g,stone,k%3?0xa9bdb4:0xc9d2cb,u,.106-.13*t**4+dy*t,v,size*.8,size*1.9,size*1.05).rotation.y=k
   }
  }
  if(x!==-1){
   for(let k=0;k<=22;k++){
    // The bridges stand in expedition/sky-bridges.ts; their draws keep the stream.
    rand()
   }
  }
 }
 const hedges=new T.Group();parent.add(hedges)
 leafClumps(hedges,hedge,'sky-hedges')
 yield
 yield* skyBridges(parent)
 yield
 batch(props)
 for(const obj of props.children)if(obj instanceof T.InstancedMesh)
  obj.userData.ownGeometry=obj.geometry===hoop||obj.geometry===trunk
 return (t:number)=>{time.value=t}
}
