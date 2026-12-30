import * as T from 'three'
import {kit} from '../city/city-kit.ts'
import {carGap,carLength} from '../city/city-train.ts'
import {lightsUp} from '../sky/nightfall.ts'

// After dark the train is a string of warm windows with its lamps lit ahead.
export function cabinLight(train:T.Object3D,cars=3,open=1){
 const step=carLength+carGap,panes=kit(),beam=kit()
 for(let c=0;c<cars;c++)for(const s of [-1,1]){
  const x=-c*step
  for(const d of [-.3,.3])for(const q of [-.235,.235])panes.box(0xffd592,x+d*carLength+q,1.75,s*.857,.3,.62,.004)
  for(let i=-1;i<=1;i++)if(!((c===0||c===cars-1)&&i===1||c===open&&s>0))panes.box(0xffd592,x+i*carLength*.15,1.72,s*.858,.7,.5,.004)
 }
 for(const s of [-1,1])beam.ball(0xfff1c2,carLength/2+1.02,1.12,s*.5,.06,.13,.17,10)
 const glass=lightsUp(new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false}),{opacity:[0,.9]})
 train.add(panes.mesh('ride-window-glow',glass),beam.mesh('ride-headlamps',lightsUp(new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0}),{opacity:[0,1]})))
 const strip=new T.Mesh(new T.BoxGeometry(carLength-.5,.03,.3),lightsUp(new T.MeshStandardMaterial({color:0xfff1c2,emissive:0xffd79a}),{emissive:[.2,1.1]}))
 strip.position.set(-open*step,2.13,0);train.add(strip)
 const lamp=new T.PointLight(0xffd9a0,0,4,1.6);lamp.position.set(-open*step,1.95,.25);train.add(lamp)
 return lamp
}
