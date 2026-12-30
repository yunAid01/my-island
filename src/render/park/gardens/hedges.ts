import {sideFenceX,sideFenceCenter,fencePostStep,sideFenceGateOpen,sideFenceRailOpen} from '../../../world/park/park-footprints.ts'
import * as T from 'three'
import {group,shape} from '../../pets/toys.ts'
import {cream,gold,sides} from '../../vehicles/transport.ts'
import {red,teal,sun,bar,gem,star} from '../park-craft.ts'
import {paint} from '../island/paint.ts'
import {parkPaths} from '../park-paths.ts'
import {PI,sin,cos} from './paint.ts'

export function avenues(scene:T.Scene){
 parkPaths(scene)
 const g=new T.Group()
 // The compass of the home plaza marks the gate to each garden district.
 for(const side of sides){
  for(const z of [-31.872,-18.76,.689,11.91]){
   // The fountain basin already closes this corner.
   if(side>0&&z===-18.76)continue
   const base=group(g,side*26.73,-.039,z)
   for(const [r,c,y] of [[1.76,0xd18d5e,0],[1.67,0xffe6b8,.003],[1.52,0xe9a767,.006]] as const)
    shape(base,new T.CircleGeometry(r,40),c,0,y,0).rotation.x=-PI/2
   const ray=star(base,0,.012,0,1.3,0xfff5dc)
   ray.rotation.x=-PI/2;ray.scale.z=.018
  }
 }
 const plinth=group(g,26,-.04,-23)
 for(const [r,c,y] of [[4.95,0xd18d5e,0],[4.86,0xffe6b8,.003],[4.7,0xe9a767,.006]] as const)
  shape(plinth,new T.CircleGeometry(r,48),c,0,y,0).rotation.x=-PI/2
 const floor=paint(g,'park-gardens');floor.castShadow=false;scene.add(floor)
}
export function fence(scene:T.Scene){
 const g=new T.Group()
 for(const s of sides){
  const arcade=group(g,s*sideFenceX,0,sideFenceCenter)
  arcade.rotation.y=PI/2
  for(let j=-21;j<=21;j++){
   const x=j*fencePostStep
   if(!sideFenceGateOpen(s,j)){
    bar(arcade,teal,x,.56,0,.164,1.31,.174)
    gem(arcade,gold,x,1.266,0,.183)
   }
   if(j<21&&!sideFenceRailOpen(s,j))for(const y of [.45,.894])bar(arcade,cream,x+fencePostStep/2,y,0,fencePostStep-.011,.124,.129)
  }
 }
 for(let i=-31;i<=31;i++){
  const x=i*2.036
  bar(g,red,x,.582,-71,.164,1.403,.164)
  gem(g,sun,x,1.278,-71,.175)
  if(i<31)for(const y of [.366,.894])bar(g,cream,x+1.018,y,-71,2.04,.154,.121)
 }
 scene.add(paint(g,'park-fence'))
}
// One clipped shrub, shared by the outer hedges and the pavilion garden.
export function hedgeGeometry(){
 const outline=[[.76,0],[.89,.16],[.94,.44],[.9,.64],[.73,.83],[.38,.96],[0,1.02]] as const
 const shrub=new T.LatheGeometry(outline.map(([r,y])=>new T.Vector2(r,y)),10)
 const pos=shrub.getAttribute('position')
 const colors:number[]=[],color=new T.Color()
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
  const wave=1+.075*sin(Math.atan2(x,z)*5+y*4)+.032*cos(Math.atan2(x,z)*9)
  pos.setXYZ(i,x*wave,y,z*wave)
  color.setHex(0x477b54).lerp(new T.Color(0x85b371),T.MathUtils.clamp(y+.13*cos(i*2.19),0,1))
  colors.push(color.r,color.g,color.b)
 }
 shrub.computeVertexNormals();shrub.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 return shrub
}
