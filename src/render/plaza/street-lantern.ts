import * as T from 'three'
import {railJoiner,turned} from '../island-rail/parts.ts'

const pine=0x225650,edge=0x163b38,jade=0x40867a,brass=0xe2a248

export function lanternFrame(){
 const k=railJoiner(37)
 // Cut stone plinth, bolted foot and a fluted cast-iron shaft.
 turned(k,0xb99573,0,0,0,[[.39,0],[.39,.07],[.35,.105],[.35,.18],[.32,.21],[0,.21]],10)
 turned(k,pine,0,0,0,[[.29,.21],[.29,.26],[.21,.29],[.155,.47],[.117,.58],[.078,2.32],[.125,2.42]],10)
 turned(k,brass,0,0,0,[[.16,.455],[.18,.49],[.18,.53],[.14,.56]],10)
 for(let i=0;i<6;i++)k.within(0,0,0,{ry:i*Math.PI/3},()=>{
  k.pole(brass,0,.236,.302,.033,.06)
  k.box(jade,0,1.42,.097,.024,1.63,.021,{rx:-.022})
 })
 turned(k,brass,0,0,0,[[.09,2.28],[.125,2.32],[.125,2.39],[.105,2.42]],10)
 // Hexagonal gallery and swept roof. Keep the facets aligned with the ribs.
 function band(c:number,y:number,h:number,bottom:number,top:number){
  const g=new T.CylinderGeometry(top,bottom,h,6,1,true).toNonIndexed()
  g.computeVertexNormals()
  k.put(g,c,0,y+h/2,0)
  g.dispose()
 }
 band(pine,2.39,.18,.115,.207)
 band(jade,2.57,.105,.207,.36)
 band(edge,2.675,.04,.36,.36)
 band(brass,2.715,.044,.36,.32)
 for(let i=0;i<6;i++)k.within(0,0,0,{ry:i*Math.PI/3},()=>{
  k.box(pine,0,3.106,.349,.052,.75,.055,{rx:.14})
  k.box(brass,0,3.29,.383,.083,.083,.06,{rz:Math.PI/4})
  for(const s of [-1,1])k.box(pine,.055*s,3.381,.36,.033,.2,.034,{ry:s*Math.PI/6,rz:-s*.64})
 })
 band(edge,3.45,.055,.39,.51)
 band(brass,3.505,.036,.51,.54)
 band(pine,3.541,.11,.54,.29)
 band(jade,3.651,.154,.29,.115)
 turned(k,brass,0,0,0,[[.11,3.795],[.13,3.825],[.13,3.86],[.06,3.905]],10)
 k.pole(edge,0,3.94,0,.039,.14)
 // Two curled leaves face different directions so the finial reads in profile.
 const leaf=new T.Shape()
 leaf.moveTo(0,0);leaf.quadraticCurveTo(.1,.24,.36,.23)
 leaf.quadraticCurveTo(.265,-.04,0,0)
 const blade=new T.ExtrudeGeometry(leaf,{depth:.04,bevelEnabled:false,curveSegments:5})
 k.put(blade,0xf5b83f,0,3.95,-.02,{ry:-.38})
 k.put(blade,0x99c957,0,3.92,.02,{ry:2.27,rz:-.12})
 blade.dispose()
 return k.bake('lantern-frame')
}

export function lanternGlass(){
 // A small linear radiance ramp keeps the honey-coloured edges at night.
 const ramp=new T.DataTexture(new Uint8Array([
  116,62,24,255, 242,186,88,255, 255,242,196,255, 234,150,56,255, 112,56,20,255
 ]),1,5)
 ramp.magFilter=ramp.minFilter=T.LinearFilter
 ramp.needsUpdate=true
 const glass=new T.MeshStandardMaterial({color:0xffdf9e,emissive:0xffda85,emissiveMap:ramp,roughness:.32})
 const mesh=new T.Mesh(new T.CylinderGeometry(.4,.296,.72,6).translate(0,3.105,0),glass)
 mesh.name='lantern-glass'
 return mesh
}
