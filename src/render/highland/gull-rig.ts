import * as T from 'three'
import {joiner,type Joiner} from '../parts/house-kit.ts'
import {group} from '../pets/toys.ts'

type Wing={side:number,shoulder:T.Group,tip:T.Group}
// A softly beveled feather outline, not separate disconnected floating shapes.
function feather(k:Joiner,side:number,points:readonly (readonly [number,number])[],color:number,tip=false){
 const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(side*x,z)))
 const g=new T.ExtrudeGeometry(shape,{depth:.045,steps:1,bevelEnabled:true,bevelThickness:.017,bevelSize:.018,bevelSegments:2})
 g.rotateX(Math.PI/2)
 k.put(g,color,0,.022,0,undefined,.025,tip?p=>1-.52*T.MathUtils.smoothstep(p.x*side,.56,.94):undefined)
 g.dispose()
}
export function flightWings(model:T.Group):Wing[]{
 return [-1,1].map(side=>{
  const name=side>0?'right':'left'
  const shoulder=group(model,side*.32,.80,.01),tip=group(shoulder,side*.69,0,-.10)
  shoulder.name='gull-flight-wing-'+name;tip.name='gull-flight-tip-'+name
  const inner=joiner(971),outer=joiner(972)
  feather(inner,side,[[0,-.16],[.06,.12],[.28,.19],[.52,.15],[.75,.03],[.71,-.18],[.48,-.31],[.19,-.26]],0xf2f6f7)
  feather(outer,side,[[0,-.16],[0,.07],[.32,.12],[.66,.03],[.98,-.10],[.86,-.19],[.73,-.18],[.72,-.29],[.54,-.23],[.51,-.36],[.32,-.27],[.23,-.35],[.12,-.24]],0xc5d3de,true)
  shoulder.add(inner.bake('gull-inner-feathers'));tip.add(outer.bake('gull-primary-feathers'))
  return {side,shoulder,tip}
 })
}
export function flap(wings:readonly Wing[],air:boolean,spread:number,beat:number,phase:number){
 for(const {side,shoulder,tip} of wings){
  shoulder.visible=air
  shoulder.rotation.z=side*(beat-.12-1.18*(1-spread))
  shoulder.rotation.y=side*(.04+.65*(1-spread))
  tip.rotation.z=side*(.18+Math.sin(phase-.85)*.30*spread-.52*(1-spread))
  tip.rotation.y=side*(.08+.78*(1-spread))
 }
}
// Coordinates use the existing gull bill's sculpted upper/lower seam.
// The top-left paper corner is exactly the socket origin, even as the head nods.
export function beakLetter(head:T.Group){
 const grip=group(head,.04,-.105,.51);grip.name='gull-beak-corner'
 const note=group(grip);note.name='gull-envelope';note.rotation.z=-.21
 const k=joiner(973)
 k.box(0xfff4d8,.235,-.145,.012,.47,.29,.025,undefined,.004)
 for(const s of [-1,1])k.box(0xe0bd88,.235+s*.107,-.105,.028,.25,.012,.008,{rz:s*-.57})
 k.ball(0xe8605a,.235,-.155,.033,.047,.047,.012)
 note.add(k.bake('gull-letter'))
 return note
}
