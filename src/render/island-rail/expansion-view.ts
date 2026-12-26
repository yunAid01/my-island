import * as T from 'three'
import {span,rise} from '../../world/harbor.ts'
import {annex,annexRailPoints,annexLine,annexStops,annexCrossings,crossingShut} from '../../world/island-rail/expansion.ts'
import {railTime} from '../../world/island-rail/service.ts'
import {expansionIsland} from './expansion-island.ts'
import {trackStretch,type RailPoint} from './track.ts'
import {stationModels} from './stations/index.ts'
import {deckHeight} from './stations/platform.ts'
import {levelCrossing} from './crossing.ts'
import {islandTrain} from './train.ts'
import {engineDriver} from './driver.ts'
export function expansionRailView(home:T.Object3D){
 let scene:ReturnType<typeof build>|undefined
 function build(){
  const root=new T.Group();root.name='rail-expansion';root.scale.set(1/span,1/rise,1/span);home.add(root);expansionIsland(root)
  const rails=new T.Group();root.add(rails)
  const line:RailPoint[]=annexRailPoints.map(p=>[p.x,annex.y,p.z]);line.push(line[0]!)
  for(let i=0;i<line.length-1;i+=55)rails.add(trackStretch(line.slice(i,i+56),i+1))
  const stations=annexStops.map(s=>{
   const model=stationModels[s.id]();model.root.position.set(s.origin.x,annex.y+deckHeight,s.origin.z);model.root.rotation.y=s.angle;root.add(model.root)
   return {s,model}
  })
  const crossings=annexCrossings.map(p=>{
   const model=levelCrossing(),line=annexLine(p.distance);model.root.position.set(p.x,annex.y,p.z);model.root.rotation.y=-line.tangent;root.add(model.root)
   return {p,model}
  })
  const train=islandTrain(),driver=engineDriver();train.cars[0]!.root.getObjectByName('engine-footplate')!.add(driver.root);root.add(train.root)
  return {root,stations,crossings,train,driver}
 }
 return {tick(seconds:number,at:{x:number,z:number}){
   if(at.x<48&&!scene)return
   scene??=build()
   scene.root.visible=at.x>45
   if(!scene.root.visible)return
   const frame=railTime(seconds),{train,driver,stations,crossings}=scene
   train.tick(seconds,frame.distance,frame.speed,annexLine)
   driver.tick(seconds,frame.speed>0?1:0,frame.stop?1:0)
   for(const {s,model} of stations){model.root.visible=Math.hypot(at.x-s.origin.x,at.z-s.origin.z)<43;if(model.root.visible)model.tick(seconds)}
   for(const {p,model} of crossings)model.tick(seconds,crossingShut(p.distance,frame.distance)?1:0)
  }}
}
