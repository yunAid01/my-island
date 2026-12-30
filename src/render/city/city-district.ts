import * as T from 'three'
import {spray,waterSheet} from '../draw/vfx.ts'
import {cityBlocks,cityPlazaFountain,cityLookout} from '../../world/city/city-district.ts'
import {cityBuildings} from './city-buildings.ts'
import {cityFrontage} from './city-frontage.ts'
import {type NightGrade} from '../sky/nightfall.ts'
import {kit,cutaway} from './city-kit.ts'
import {cityStreets} from './city-streets.ts'
import {finish} from './city-finish.ts'
import {cityNature} from './city-nature.ts'
import {cityLandmarks} from './city-landmarks.ts'
import {citySky,citySea,cityBackdrop} from './city-sky.ts'
import {PI,type Blob} from './district/paint.ts'
import {globeLights,station,streetLife} from './district/station.ts'
import {contactShade,ground} from './district/ground.ts'

export function cityDistrict(scene:T.Scene){
 const root=new T.Group();root.name='city-district';scene.add(root)
 const k=kit()
 const shade:Blob[]=[]
 ground(k,shade);station(k,root,shade);streetLife(k);cityNature(root,k)
 const landmarks=cityLandmarks(root,k)
 // Road markings, small signal heads and street fixtures must stay solid.
 // Only tall scenery uses an occlusion window, so signs do not dissolve into speckles.
 const streetKit=kit(),streets=cityStreets(streetKit,root)
 root.add(streetKit.mesh('city-street-solid',finish(new T.MeshStandardMaterial({vertexColors:true,roughness:.82}),false)))
 root.add(k.mesh('city-ground',finish(cutaway(new T.MeshStandardMaterial({vertexColors:true,roughness:.82})),true)))
 root.add(contactShade(shade))
 cityBuildings(root,cityBlocks)
 cityFrontage(root,cityBlocks)
 globeLights(root)
 const sky=citySky(scene),water=citySea(root),beyond=cityBackdrop(root)
 // Moving parts: fountain jets, lighthouse beam and the lake sparkle.
 const jets=new T.Group();jets.name='city-fountain-jets';root.add(jets)
 // Water on real arcs (g = 9.8): a crown jet falling back into the upper
 // bowl, six nozzle streams landing in the basin, the bowl's overflow
 // curtain and splashes where the streams land.
 const {x:fx,z:fz}=cityPlazaFountain
 const at=(e:ReturnType<typeof spray>,y:number)=>{e.points.position.set(fx,y,fz);jets.add(e.points);return e}
 const effects=[
  at(spray({count:120,life:.88,velocity:[0,3.4,0],spread:.22,gravity:9.8,radius:.05,size:[.13,.1],color:[0xffffff,0xbfeaf4],opacity:.8,seed:1}),2.5),
  at(spray({count:240,life:.77,velocity:[0,2,0],spread:.06,gravity:9.8,radius:.8,ring:1.3,jets:6,size:[.11,.13],color:[0xffffff,0xc8eef6],opacity:.8,seed:2}),1.9),
  at(spray({count:200,life:.44,velocity:[0,0,0],spread:.04,gravity:9.8,radius:1.22,ring:.35,size:[.12,.1],color:[0xe8fbff,0xa8dcea],opacity:.55,seed:3}),1.5),
  at(spray({count:90,life:.36,velocity:[0,.9,0],spread:.35,gravity:9.8,radius:1.8,jets:6,size:[.1,.06],color:[0xffffff,0xd8f4fa],opacity:.7,seed:4}),.56)
 ]
 const sheet=waterSheet(2.2,.45),curtain=new T.CylinderGeometry(1.22,1.3,.95,28,1,true),uv=curtain.getAttribute('uv')
 for(let i=0;i<uv.count;i++)uv.setXY(i,1-uv.getY(i),uv.getX(i))
 const veil=new T.Mesh(curtain,sheet.material);veil.position.set(fx,1.02,fz);veil.name='city-fountain-curtain';jets.add(veil)
 const beam=new T.Mesh(new T.ConeGeometry(1.6,14,16,1,true),new T.MeshBasicMaterial({color:0xfff6c8,transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide}))
 beam.geometry.translate(0,-7,0);beam.geometry.rotateZ(PI/2)
 const pivot=new T.Group();pivot.position.set(cityLookout.x,9.55,cityLookout.z);pivot.add(beam);root.add(pivot)
 return {root,night(g:NightGrade){sky.set(g);water.set(g)},tick(t:number){
  for(const e of effects)e.time.value=t
  landmarks(t);streets.tick(t);sky.tick(t);water.tick(t);beyond.tick(t)
  sheet.time.value=t;pivot.rotation.y=t*.6
 }}
}
