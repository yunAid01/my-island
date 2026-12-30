import * as T from 'three'
import {sides} from '../vehicles/transport.ts'
import {atelierMesh} from '../atelier/atelier.ts'
import {PI} from './gardens/paint.ts'
import {palace,fountain} from './gardens/palace.ts'
import {gardenPlots,drifts} from './gardens/flowers.ts'
import {avenues,fence} from './gardens/hedges.ts'

for(const side of sides)for(const [x,z,rx,rz] of [
 [35,5.8,4.6,2.15],[51,5.8,4.1,2.35],[59,-3.9,2.8,5.2],
 [29,-7.6,2.3,3.5],[33,-25,2.8,3.2],[46,-25.5,3.65,3.2],
 [59,-23.4,2.95,5.1],[47,-36.4,3.15,2.3],[59,-42.4,2.9,5.8],
 [19.9,-37.5,2.1,3.7],[8.7,-36.7,5.1,2.5],[7.4,-48.9,3.8,2.5],
 [13.5,-57.8,3.9,2.3],[25,-59.4,3.9,2.4],[39.5,-63,5.1,3.3],
 [56.8,-60.2,3.3,4.1],[19.5,-67.2,5.5,1.8],[4.3,-67.4,3.3,1.8]
] as const)gardenPlots.push([side*x,z,rx,rz])
export function parkGardens(scene:T.Scene){
 const {castle,arm}=palace(scene),mist=fountain(scene)
 const photoBooth=atelierMesh('photoBooth')
 photoBooth.name='park-photo-booth'
 photoBooth.position.set(30.8,0,-12.5)
 scene.add(photoBooth)
 avenues(scene)
 fence(scene)
 drifts(scene)
 return (t:number,behindPalace=false)=>{
  castle.visible=arm.visible=!behindPalace
  arm.rotation.z=-t*PI/30
  mist(t)
 }
}
