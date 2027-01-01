import * as T from 'three'
import type {DesignerOutfit} from '../../../world/wardrobe/designer-clothes.ts'
import {yarn} from '../geometry.ts'
import {sewn} from '../sewing.ts'
import {clothShell,cord,panel,plain,type Rows,type Spot} from './surface.ts'

// Matching trousers for the T1 tops. Each half is drafted in leg units (one
// tall, half a unit in radius) and rides on the leg part it covers, so the
// stripe down the outside follows the knee when walking, sitting and riding.
type Half='thigh'|'calf'
export const hasTrousers=(o:DesignerOutfit|undefined)=>o?.designer==='jersey'||o?.designer==='track'||o?.designer==='spa'||o?.designer==='dungarees'
const turn=Math.PI/180,black=0x252328,white=0xf6f4f2
const rows:Record<Half,Rows>={
 thigh:[[-.47,.22],[-.42,.40],[-.30,.51],[0,.535],[.34,.52],[.47,.44],[.52,.30]],
 calf:[[-.36,.40],[-.32,.50],[-.16,.565],[.10,.57],[.28,.53],[.41,.41],[.46,.22]]
}
// Bath-house trousers balloon and gather at the ankle; dungaree legs hang wide and open.
const loose:Record<'spa'|'dungarees',Record<Half,Rows>>={
 spa:{thigh:[[-.47,.26],[-.42,.44],[-.30,.56],[0,.60],[.34,.57],[.47,.47],[.52,.30]],
  calf:[[-.40,.36],[-.37,.50],[-.22,.635],[.04,.67],[.28,.60],[.41,.45],[.46,.24]]},
 dungarees:{thigh:[[-.47,.26],[-.42,.44],[-.30,.55],[0,.58],[.34,.56],[.47,.47],[.52,.30]],
  calf:[[-.30,.42],[-.295,.60],[-.25,.625],[.10,.61],[.28,.56],[.41,.43],[.46,.24]]}
}
export function trouserCut(p:T.Group,o:DesignerOutfit,half:Half){
 // Flat over the knee, which comes right up to the hem of the shirt in a stride.
 if(o.designer==='spa'||o.designer==='dungarees'){plain(p,clothShell(loose[o.designer][half],.88,.95),o.lower,12);return}
 const s=clothShell(rows[half],.84,.95),low=half==='thigh'?-.46:-.34,high=half==='thigh'?.5:.45
 plain(p,s,black,12)
 // The knee sits forward of hip and ankle, so the stripe leans the other way in
 // each half: it hangs straight when standing and still meets at the bent knee.
 const lean=half==='thigh'?-50:50,line=(a:number)=>(u:number):Spot=>{const y=low+(high-low)*u;return [(a+lean*y)*turn,y]}
 const band=(color:number,from:number,to:number,lift:number)=>panel(p,s,color,line(from),line(to),12,4,lift)
 if(o.designer==='track'){
  band(o.trim,68,112,.012)
  for(const a of [65,115])cord(p,s,white,.02,[0,.5,1].map(line(a)),6)
  return
 }
 // Home answers the white shirt with a white stripe edged in red; night wears plain red.
 if(o.id==='kd_t1_white'){band(o.trim,64,116,.010);band(white,74,106,.018)}else band(o.trim,74,106,.012)
}
const cuts=new Map<string,T.BufferGeometry>()
function cutOf(o:DesignerOutfit,half:Half){
 const key=o.id+half
 let g=cuts.get(key)
 if(!g)cuts.set(key,g=sewn(p=>trouserCut(p,o,half)))
 return g
}
const worn=new WeakMap<T.Object3D,T.Mesh>()
// A riding leg is measured from the hip down, a walking one from the foot up.
export function sewTrousers(mount:T.Object3D,o:DesignerOutfit|undefined,half:Half,side:number,down=false){
 let mesh=worn.get(mount)
 if(!o||!hasTrousers(o)){if(mesh)mesh.visible=false;return}
 if(!mesh){
  mesh=new T.Mesh(undefined,yarn);mesh.name='designer-trousers';mesh.castShadow=mesh.receiveShadow=true
  mesh.scale.x=side;if(down)mesh.rotation.x=Math.PI
  worn.set(mount,mesh);mount.add(mesh)
 }
 mesh.geometry=cutOf(o,half);mesh.visible=true
}
