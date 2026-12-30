import * as T from 'three'
import {hauntedGoal} from '../../world/park/park-haunt.ts'
import {flowerSite} from '../../world/park/park-zones.ts'
import {gardenBridge} from '../../world/park/park-garden-district.ts'
import {parkClear,parkGoal} from '../../world/park/theme-park.ts'
import {sceneryBatch} from '../draw/scenery-pass.ts'
import {kerbGeometry,kerbs,layPath,limestone,pathField,pathMaterial,slab,soften,type Field,type Spot,type Walk} from '../stone-path/stone-path.ts'

// Every place a visitor can walk to hangs on one street plan. Main streets are
// four metres wide, garden streets a little narrower, and nothing overlaps.
const main=1.95,side=1.6
const walks:Walk[]=[]
const walk=(half:number,...line:Spot[])=>{walks.push({line:soften(line,2.2),half})}
for(const s of [-1,1]){
 // From the square to the outer rides, and the long north-south streets.
 walk(main,[s*18,.68],[s*50,.68],[s*50,s<0?-9.6:-7.5])
 walk(main,[s*26.72,11.87],[s*26.72,-31.85])
 walk(side,[s*39.5,.68],[s*39.5,-43.75])
 // Around both ends of the hedge behind the square, up to the cups.
 walk(side,[s*17.6,-12.6],[s*20.2,-16],[s*20.2,-18.7])
 walk(side,[s*15.67,-18.7],[s*15.67,-43.75])
 walk(side,[s*39.5,-31.85],[s*54.3,-31.85],[s*54.3,-54.5],[s*8.4,-54.5])
}
walk(side,[-26.72,-18.7],[26.72,-18.7])
walk(main,[-39.5,-31.85],[39.5,-31.85])
walk(main,[-39.5,-43.75],[39.5,-43.75])
walk(main,[0,-43.75],[0,-47])
walk(side,[-31.7,-54.5],[-31.7,-64],[31.7,-64],[31.7,-54.5])
walk(side,[hauntedGoal.x,hauntedGoal.z],[hauntedGoal.x,-43.75])
// The eastern street runs on to the garden bridge, and beyond it.
walk(main,[50,.68],[57,.2],[gardenBridge.left+.3,0])
walk(2.3,[gardenBridge.right-.3,0],[95,0],[99,-2.5],[108,-2.5])
// Doorsteps: the coaster and railway platforms, the petting zoo, the tulips.
walk(side,[-39.5,-31.85],[-56.5,-31.85],[-56.5,-34.6])
walk(side,[-45,-31.85],[-45,-34.2])
walk(side,[-18,11.87],[-45.5,11.87],[-48.6,9],[-48.8,5])
walk(side,[18,11.87],[43.2,11.87],[43.2,.68])
walk(side,[flowerSite.x,.3],[flowerSite.x,flowerSite.z-flowerSite.hz])

const disc=(x:number,z:number,r:number):Field=>(u,v)=>Math.hypot(u-x,v-z)-r
export const parkSquare=slab(0,0,19.16,14.78,1.2)
export const parkPaving=pathField(walks,[parkSquare,disc(26,-23,5.5)],1.6)

// The square is flush with the walking plane. Outside it the stones settle to
// the level of the lawn, over a metre of gentle fall.
const level=(x:number,z:number)=>-.048+.036*(1-T.MathUtils.smoothstep(parkSquare(x,z),-.2,1))
export function parkPaths(scene:T.Scene){
 const {at,index,loops}=layPath(parkPaving,{x0:-63,x1:113,z0:-68,z1:16},.7)
 const xyz:number[]=[],rim:number[]=[]
 for(const [x,z,inside] of at){xyz.push(x,level(x,z),z);rim.push(inside)}
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 shape.setAttribute('normal',new T.Float32BufferAttribute(at.flatMap(()=>[0,1,0]),3))
 shape.setAttribute('rim',new T.Float32BufferAttribute(rim,1))
 shape.setIndex(index)
 const stones=new T.Mesh(shape,pathMaterial())
 stones.name='park-avenue-stones';stones.receiveShadow=true
 // Kerbs stop at doorways, ride platforms and the two ends of the bridge.
 const open=kerbs(loops,.78).filter(k=>parkClear(k.x,k.z)&&
  !(Math.abs(k.x-flowerSite.x)<flowerSite.hx&&Math.abs(k.z-flowerSite.z)<flowerSite.hz+.1)&&
  !Array.from({length:19},(_,i)=>parkGoal(i)).some(g=>Math.hypot(k.x-g.x,k.z-g.z)<1.5)&&
  !(Math.abs(k.z)<3&&(Math.abs(k.x-gardenBridge.left)<2.2||Math.abs(k.x-gardenBridge.right)<2.2)))
 const edge=new T.InstancedMesh(kerbGeometry(),new T.MeshStandardMaterial({roughness:.86}),open.length)
 edge.name='park-kerbs';edge.receiveShadow=true
 const stamp=new T.Object3D(),tint=new T.Color()
 for(const [i,k] of open.entries()){
  stamp.position.set(k.x,level(k.x,k.z)-.02,k.z)
  stamp.rotation.set(0,-k.yaw,0)
  stamp.scale.set(k.length*.97,.095,.21)
  stamp.updateMatrix()
  edge.setMatrixAt(i,stamp.matrix)
  edge.setColorAt(i,tint.setHex(limestone[i%limestone.length]!))
 }
 sceneryBatch(edge)
 scene.add(stones,edge)
}
