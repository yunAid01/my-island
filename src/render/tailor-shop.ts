import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {ground,span,rise} from '../world/journey.ts'
import {tailorCenter} from '../world/tailor-shop.ts'
import {group,shape} from './toys.ts'
import {carve} from './carvings.ts'
import {priceTag} from './retail-display.ts'

const wood=0x82483a,ink=0x552f33,oak=0xca7640,cream=0xffedcc,honey=0xffb941
const teal=0x177a73,spruce=0x164e50,rose=0xc84358,pink=0xff928b,snow=0xf6fffe
const cube=new T.BoxGeometry()
const soft=new RoundedBoxGeometry(1,1,1,1,.11)
const stud=new T.IcosahedronGeometry(1,1)
const sides=[-1,1]
function block(g:T.Group,color:number,x:number,y:number,z:number,w:number,h:number,d:number){
 return shape(g,Math.min(w,h,d)<.052?cube:soft,color,x,y,z,w,h,d)
}
function cut(g:T.Group,color:number,z:number,depth:number,points:number[]){
 const path=new T.Shape()
 path.moveTo(points[0]!,points[1]!)
 for(let i=2;i<points.length;i+=2)path.lineTo(points[i]!,points[i+1]!)
 path.closePath()
 const geo=new T.ExtrudeGeometry(path,{depth,bevelSegments:1,bevelThickness:.012,bevelSize:.011})
 return shape(g,geo,color,0,0,z)
}

// Bake stationary details by surface finish. No texture downloads or per-frame text.
function finish(g:T.Group,name:string,lit=false){
 g.updateMatrixWorld()
 const pieces:T.BufferGeometry[]=[]
 g.traverse(m=>{
  if(!(m instanceof T.Mesh))return
  const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
  geo.applyMatrix4(m.matrixWorld)
  geo.deleteAttribute('uv')
  const colors=new Float32Array(geo.getAttribute('position').count*3)
  for(let i=0;i<colors.length;i+=3)m.material.color.toArray(colors,i)
  geo.setAttribute('color',new T.BufferAttribute(colors,3))
  pieces.push(geo)
 })
 const mat=lit?new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}):
  new T.MeshStandardMaterial({vertexColors:true,roughness:.77})
 const m=new T.Mesh(mergeGeometries(pieces),mat)
 m.name=name
 m.castShadow=m.receiveShadow=!lit
 return m
}

function outfit(coat:boolean){
 const g=new T.Group()
 block(g,wood,0,-.51,0,.063,.36,.065)
 block(g,honey,0,-.64,0,.436,.055,.231)
 shape(g,stud,honey,0,.559,0,.088,.108,.088)
 const cloth=coat?teal:rose
 for(const s of sides){
  const arm=group(g,s*.31,.228)
  arm.rotation.z=s*(coat?.44:.69)
  block(arm,cloth,0,0,0,.173,coat?.57:.311,.207)
  block(arm,cream,0,coat?-.243:-.137,0,.18,.07,.214)
 }
 if(coat){
  cut(g,teal,-.124,.237,[-.25,.384,-.103,.482,.112,.482,.251,.384,.317,-.445,.034,-.412,0,-.34,-.036,-.433,-.305,-.445])
  block(g,cream,0,.41,.077,.473,.166,.263)
  block(g,cream,.126,.232,.161,.128,.433,.084).rotation.z=.24
  for(const y of [.198,.019,-.173])shape(g,stud,honey,-.021,y,.126,.038,.038,.029)
  for(const s of sides)block(g,spruce,.187*s,-.202,.118,.143,.053,.038).rotation.z=s*.216
 }else{
  cut(g,rose,-.125,.238,[-.273,.371,-.126,.459,.116,.459,.273,.371,.177,.121,.405,-.449,.213,-.503,-.19,-.503,-.405,-.449,-.177,.121])
  for(const s of sides){
   block(g,cream,.107*s,.369,.135,.174,.146,.064).rotation.z=s*.56
   block(g,pink,.161*s,-.225,.117,.073,.48,.036).rotation.z=.288*s
  }
  block(g,cream,0,-.461,.108,.634,.071,.053)
  block(g,honey,0,.052,.117,.447,.074,.052)
  carve('roseHeart',g,cream,0,.074,.17,.087,.087,.039)
 }
 return finish(g,coat?'tailor-coat':'tailor-dress')
}

// Incised Hangul profiles for 바늘꽃 옷집. Keep every letter legible without a browser font.
function lettering(){
 const sign=new T.Group()
 const face=group(sign,-1.196,.214)
 face.scale.set(.041,.041,.041)
 function pen(x:number,...segments:number[][]){
  for(const path of segments)for(let i=2;i<path.length;i+=2){
   const a=path[i-2]!,b=path[i-1]!,dx=path[i]!-a,dy=path[i+1]!-b
   block(face,ink,x+a+dx/2,-b-dy/2,0,Math.hypot(dx,dy)+.92,1.18,.757).rotation.z=-Math.atan2(dy,dx)
  }
 }
 pen(0,[0,1,0,9,5,9,5,1],[0,5,5,5],[8,0,8,10],[8,5,10,5])
 pen(12,[1,0,1,2,8,2],[0,4,9,4],[1,6,8,6,8,8,1,8,1,10,8,10])
 pen(24,[0,0,3,0,3,3],[4.9,0,8,0,8,3],[0,5,9,5],[4.5,3,4.5,5],[1,7,8,7],[3,6,6,6],[4.5,7,1,10],[4.5,7,8,10])
 shape(face,new T.TorusGeometry(1.84,.61,6,16),ink,42.5,-1.86,0,1.47,.9,1)
 pen(38,[0,6,9,6],[4.5,4,4.5,6],[4.5,7,1,10],[4.5,7,8,10])
 pen(50,[0,0,5,0],[2.5,0,2.5,2,0,4],[2.5,2,5,4],[8,0,8,4],[1,6,1,10,8,10,8,6],[1,8,8,8])
 return finish(sign,'바늘꽃 옷집',true)
}

function facade(g:T.Group,light:T.Group){
 block(g,ink,0,.018,0,5.034,.214,2.851)
 block(g,cream,0,1.445,-.091,4.827,2.77,2.345)
 block(g,wood,0,2.714,0,5.121,.222,2.695)
 block(g,wood,0,.268,0,4.975,.29,2.753)
 for(const side of sides){
  for(const z of [-1.232,1.213])block(g,wood,side*2.389,1.541,z,.193,2.777,.229)
  for(let k=0;k<6;k++)
   block(g,k%2?0xf7d3a1:0xffdfb1,side*2.403,.66+k*.344,0,.063,.336,2.282)
  const x=side*1.551
  block(g,spruce,x,1.28,1.146,1.582,1.849,.28)
  block(light,0xffcf7c,x,1.3,1.286,1.405,1.632,.084)
  for(const s of sides){
   block(g,oak,x+s*.67,1.299,1.415,.06,1.659,.178)
   block(g,wood,x,1.293+s*.804,1.43,1.536,.129,.325)
   block(g,cream,x+s*.512,1.291,1.337,.041,1.597,.031)
   block(g,cream,x,1.291+s*.621,1.34,1.367,.038,.037)
  }
  block(g,wood,side*.638,1.114,1.236,.11,2.112,.196)
  for(let i=0;i<3;i++){
   const x2=side*(1.96+.188*i)
   carve('leaf',g,i%2?teal:spruce,x2,.497+i*.037,1.639,.141,.219,.048).rotation.z=-side*.67
   shape(g,stud,i%2?rose:honey,x2,.64,1.664,.086,.082,.066)
  }
  block(g,oak,side*2.155,.301,1.548,.672,.284,.367)
  block(g,snow,side*2.155,.429,1.548,.71,.081,.379)
 }
 block(g,teal,0,1.083,1.206,1.153,2.05,.173)
 block(g,ink,0,1.403,1.301,.868,1.039,.056)
 block(light,0xffdf96,0,1.403,1.335,.737,.921,.038)
 for(const y of [1.48,.641,.384])block(g,spruce,0,y,1.37,.793,.067,.048)
 block(g,spruce,0,1.403,1.37,.053,.965,.043)
 shape(g,stud,honey,.396,.85,1.404,.076,.081,.079)
 block(g,oak,0,.114,1.592,1.49,.225,.671)
 block(g,rose,0,.229,1.672,1.107,.023,.437)
 for(const s of sides)block(g,cream,.455*s,.244,1.672,.036,.012,.426)
}

function roof(g:T.Group,light:T.Group){
 // Pitched snow roof, timber fascia and wrapped eaves.
 const pitch=.637
 for(const side of sides){
  const y=3.276,z=side*.816
  const panel=group(g,0,y,z)
  panel.rotation.x=side*pitch
  block(panel,spruce,0,0,0,5.336,.236,2.132)
  block(panel,snow,0,.137,0,5.359,.179,2.017)
  for(let i=-6;i<=6;i++){
   block(panel,teal,i*.416,-.093,side*.967,.39,.17,.316)
   block(panel,snow,i*.416,.138,side*.95,.427,i%3?.171:.235,.137)
  }
  const end=group(g,side*2.385,0,0)
  end.rotation.y=side*Math.PI*.5
  cut(end,oak,-.145,.171,[-1.452,2.754,0,3.823,1.452,2.754])
  carve('roseHeart',end,cream,0,3.166,.063,.237,.216,.054)
 }
 block(g,wood,-1.728,3.737,-.594,.544,1.564,.697)
 block(g,ink,-1.728,4.474,-.594,.753,.204,.843)
 block(g,snow,-1.728,4.612,-.594,.786,.156,.872)
 block(g,snow,0,3.962,0,5.327,.303,.406)
 for(let i=-6;i<=6;i++){
  const shade=i%2?cream:rose
  block(g,shade,.389*i,2.517,1.518,.389,.08,.886).rotation.x=.436
  const drop=group(g,.389*i,2.35,1.91)
  cut(drop,shade,-.043,.063,[-.184,0,.184,0,.181,-.168,.122,-.221,0,-.256,-.122,-.221,-.181,-.168])
 }
 block(g,ink,0,3.156,1.478,3.505,.91,.282)
 block(light,0xffe0ac,0,3.156,1.632,3.264,.691,.046)
 block(g,snow,0,3.622,1.475,3.618,.132,.34)
 for(const s of sides){
  for(let k=0;k<5;k++){
   const a=k*2*Math.PI/5
   shape(g,stud,rose,1.432*s+.097*Math.cos(a),3.154+.097*Math.sin(a),1.67,.077,.077,.049)
  }
  shape(g,stud,honey,1.432*s,3.154,1.726,.068,.068,.032)
  block(g,ink,s*2.239,2.872,1.626,.061,.42,.062)
  block(light,0xffc54d,s*2.239,2.898,1.672,.229,.288,.245)
  for(const y of [2.733,3.055])block(g,wood,s*2.239,y,1.672,.329,.059,.321)
 }
}

export function tailorShop(home:T.Scene){
 const {x,z}=tailorCenter
 const root=group(home,x/span,(ground('home',0,x,z)??0)/rise,z/span)
 root.scale.set(1/span,1/rise,1/span)
 root.name='tailor-shop'
 const g=new T.Group(),light=new T.Group()
 facade(g,light)
 roof(g,light)
 const sign=lettering()
 sign.position.set(0,3.156,1.67)
 root.add(finish(g,'tailor-building'),finish(light,'tailor-lights',true),sign)
 for(const side of sides){
  const display=outfit(side>0)
  display.position.set(1.551*side,1.197,1.51)
  root.add(display)
  const shelf=new T.Group();shelf.position.set(1.551*side,.48,1.42)
  block(shelf,oak,0,0,0,.96,.095,.35)
  for(let i=0;i<3;i++)block(shelf,i%2?teal:rose,0,.09+i*.065,-.04,.54-i*.045,.062,.23)
  priceTag(shelf,.31,.02,.19)
  root.add(finish(shelf,'tailor-folded-fabrics'))
  shelf.removeFromParent()
 }
 return root
}
