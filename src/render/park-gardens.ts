import * as T from 'three'
import {group,shape} from './toys.ts'
import {cut,cream,gold,sides} from './transport.ts'
import {red,rose,teal,navy,blue,mint,wood,sun,bar,gem,hoop,lathe,star,spire} from './park-craft.ts'
import {paint} from './park-island.ts'

const {PI,sin,cos}=Math
const stone=0xffdfaa,deep=0x244279
function palace(scene:T.Scene){
 const g=new T.Group(),court=group(g,0,0,-25)
 const arch:[number,number][]=[[-.39,0],[-.39,.89],[-.27,1.19],[0,1.352],[.27,1.19],[.39,.89],[.39,0]]
 function opening(p:T.Group,x:number,y:number,z:number,s:number){
  const bay=group(p,x,y,z)
  bay.scale.setScalar(s)
  cut(bay,cream,arch,.102,.033)
  cut(bay,blue,arch,.082,.009,0,.063,.059).scale.set(.834,.878,1)
  bar(bay,gold,0,.581,.122,.057,1.131,.034)
  bar(bay,gold,0,.712,.122,.682,.054,.039)
  bar(bay,rose,0,.025,.022,.981,.116,.209)
 }
 function tower(p:T.Group,x:number,z:number,c:number,h:number,r:number){
  const base=group(p,x,0,z)
  lathe(base,stone,[[r*1.13,0],[r*1.13,.463],[r,.78],[r,h-.861],[1.041*r,h-.55],[1.14*r,h-.378],[1.14*r,h]],12)
  for(const y of [.446,h-.684,h-.135])hoop(base,y===.446?rose:gold,0,y,0,r*(y===.446?1.126:y===h-.684?1.05:1.139),.089).rotation.x=PI/2
  for(const a of [-1.05,0,1.05]){
   const pane=group(base)
   pane.rotation.y=a
   opening(pane,0,h-2.49,r*.99,1.06)
  }
  spire(base,0,h,0,r*1.13,c)
 }
 bar(court,rose,0,.437,0,12.72,.978,6.35)
 bar(court,stone,0,2.413,0,12.46,3.34,6.22)
 for(const y of [.962,3.91])bar(court,cream,0,y,0,12.72,.295,6.42)
 for(let i=-7;i<=7;i++)bar(court,i%2?stone:cream,i*.832,4.185,3.09,.431,i%2?.918:.448,.287)
 for(const s of sides){
  tower(court,s*4.21,-1.61,blue,7.95,1.393)
  tower(court,s*5.56,2.065,red,5.228,1.192)
  for(let j=0;j<2;j++)opening(court,s*(2.86+j*.926),1.875,3.146,.843)
 }
 const centre=group(court,0,0,.42)
 tower(centre,0,-.86,teal,9.81,2.086)
 bar(centre,cream,0,3.087,.84,4.978,6.302,4.54)
 bar(centre,rose,0,5.953,.84,5.36,.312,4.852)
 cut(centre,deep,[[-2.681,6.002],[0,8.824],[2.68,6.002]],4.84,.028,0,0,.835)
 for(const s of sides){
  bar(centre,blue,s*1.4,7.384,.849,.255,4.1,5.319).rotation.z=s*.766
  bar(centre,gold,s*1.4,7.374,3.51,.166,4.24,.163).rotation.z=s*.766
  bar(centre,red,s*2.214,3.011,3.143,.27,5.913,.192)
  for(const y of [.436,4.92,5.467])bar(centre,gold,s*2.211,y,3.144,.384,.166,.246)
 }
 cut(centre,red,arch,.165,.022,0,.13,3.155).scale.set(4.515,3.13,1)
 cut(centre,wood,arch,.146,.026,0,.136,3.259).scale.set(4.062,2.801,1)
 for(let i=-4;i<=4;i++)bar(centre,0xb56143,i*.307,1.353,3.345,.268,2.41,.079)
 for(const s of sides){
  hoop(centre,gold,s*.354,1.367,3.429,.138,.044)
  for(const y of [.584,2.121])bar(centre,navy,s*1.22,y,3.42,.688,.108,.065)
 }
 star(centre,0,3.15,3.36,.428)
 const z=3.63
 shape(centre,new T.CircleGeometry(1.27,32),cream,0,6.279,z)
 hoop(centre,gold,0,6.279,z,1.204,.12)
 for(let i=0;i<12;i++){
  const a=i*PI/6
  gem(centre,i%3?teal:red,cos(a)*.933,6.279+sin(a)*.933,z+.097,i%3?.061:.118)
 }
 bar(centre,navy,-.234,6.429,z+.089,.081,.671,.108).rotation.z=.98
 const hand=new T.Group()
 bar(hand,navy,0,.362,0,.086,.84,.076)
 gem(hand,red,0,0,.044,.159)
 const arm=paint(hand,'park-clock')
 arm.position.set(0,6.279,-25+.42+z+.168)
 const castle=paint(g,'park-palace')
 scene.add(castle,arm)
 return {castle,arm}
}
function fountain(scene:T.Scene){
 const g=new T.Group(),pool=group(g,26,0,-23)
 lathe(pool,stone,[[3.94,-.12],[3.94,.344],[4.05,.456],[4.05,.62],[3.56,.62],[3.56,.42]],32)
 hoop(pool,teal,0,.303,0,3.971,.097).rotation.x=PI/2
 shape(pool,new T.CircleGeometry(3.58,48),0x47d1e0,0,.517,0).rotation.x=-PI/2
 lathe(pool,teal,[[.986,.458],[.71,.911],[.321,1.606],[1.46,2.001],[1.512,2.259],[.33,2.259],[.233,2.74],[.078,2.829],[0,2.829]],16)
 hoop(pool,gold,0,2.158,0,1.49,.095).rotation.x=PI/2
 for(let i=0;i<12;i++){
  const a=i*PI/6,x=sin(a),z=cos(a)
  const p=group(pool)
  p.rotation.y=a
  const stream=new T.CatmullRomCurve3([new T.Vector3(0,2.213,1.39),new T.Vector3(0,2.094,1.632),new T.Vector3(0,1.486,1.917),new T.Vector3(0,.52,2.182)])
  shape(p,new T.TubeGeometry(stream,8,.059,5),0x95f6ee,0,0,0)
  gem(pool,cream,x*3.811,.71,z*3.811,.149)
  star(p,0,.339,3.967,.205)
 }
 const statue=group(pool,0,3.561)
 star(statue,0,0,0,.841,gold)
 for(const s of sides)gem(statue,navy,s*.184,0,.073,.065)
 cut(statue,rose,[[-.077,-.113],[.077,-.113],[0,-.217]],.041,.012,0,0,.085)
 const basin=paint(g,'park-fountain')
 const drops=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xcdfaef}),128)
 drops.name='park-mist'
 drops.position.set(26,0,-23)
 scene.add(basin,drops)
 const temp=new T.Object3D()
 return (t:number)=>{
  for(let i=0;i<drops.count;i++){
   const a=PI*(i%8)*.25,u=(t*.89+i*.38196)%1,r=3.39-2.762*u
   temp.position.set(r*sin(a),.539+u*1.796+(6.28+.571*sin(t*1.68+i%8))*u*(1-u),r*cos(a))
   temp.scale.setScalar(.078+.037*u)
   temp.updateMatrix()
   drops.setMatrixAt(i,temp.matrix)
  }
  drops.instanceMatrix.needsUpdate=true
 }
}

function avenues(scene:T.Scene){
 const g=new T.Group()
 // The ochre promenade splits at the new station, continues through the
 // gardens, and joins the park's original brick floor at its two side gates.
 function path(x:number,z:number,length:number,width:number,north:boolean){
  const trail=group(g,x,-.061,z)
  trail.rotation.y=north?PI/2:0
  bar(trail,0xf9ca89,0,0,0,length,.012,width)
  for(const s of sides){
   bar(trail,0xd78a69,0,-.008,s*width*.5,length,.012,.623)
   const n=Math.floor(length/.91)
   for(let j=0;j<n;j++)bar(trail,j%2?cream:rose,((j+.5)/n-.5)*length,0,s*(width*.5+.143),length/n-.039,.016,.232)
  }
 }
 for(const s of sides){
  path(s*26.72,-9.06,44.75,4.175,true)
  path(s*27.54,.676,16.83,3.997,false)
  path(s*29.23,11.87,17.73,2.466,false)
  path(s*15.67,-25.09,13.09,2.73,true)
 }
 path(0,-18.704,55.655,3.125,false)
 path(0,-31.848,69.458,3.87,false)
 for(const s of sides){
  for(const z of [-31.872,-18.76,.689,11.91]){
   const base=group(g,s*26.73,-.044,z)
   for(const [r,c,y] of [[3.004,teal,0],[2.759,cream,.004],[2.582,mint,.008]] as const)
    shape(base,new T.CircleGeometry(r,24),c,0,y,0).rotation.x=-PI/2
   const ray=star(base,0,.013,0,1.851)
   ray.rotation.x=-PI/2
   ray.scale.z=.023
  }
 }
 for(const s of sides){
  path(s*44,.676,20,3.997,false)
  path(s*50,-5.78,16,4,true)
  path(s*39.5,-21.6,44.5,3.3,true)
  path(s*15.67,-37.6,12.7,3.3,true)
  path(s*46,-31.85,27.4,3.87,false)
  path(s*54.3,-43.5,22,3.3,true)
  path(s*30.7,-54.5,47.7,3.3,false)
  path(s*31.7,-59.4,10,3.3,true)
  const plinth=group(g,s*25.966,-.049,-23.352)
  if(s>0)shape(plinth,new T.CircleGeometry(5.34,32),0x52beab,0,.006,0).rotation.x=-PI/2
 }
 path(0,-64,65.7,3.3,false)
 path(0,-43.75,81.6,3.94,false)
 path(0,-46,5.2,4,true)
 const floor=paint(g,'park-gardens')
 floor.castShadow=false
 scene.add(floor)
}
function fence(scene:T.Scene){
 const g=new T.Group()
 for(const s of sides){
  const arcade=group(g,s*64.28,0,-28)
  arcade.rotation.y=PI/2
  for(let j=-21;j<=21;j++){
   const x=j*2.025
   bar(arcade,teal,x,.56,0,.164,1.31,.174)
   gem(arcade,gold,x,1.266,0,.183)
   if(j<21)for(const y of [.45,.894])bar(arcade,cream,x+1.012,y,0,2.014,.124,.129)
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
// A shared low-poly blossom bends up at every petal. The little drifts sit
// in the grass between walks, outside the platform queue and picnic plaza.
function drifts(scene:T.Scene){
 const petal=new T.Group()
 for(let k=0;k<5;k++){
  const a=group(petal)
  a.rotation.y=k*PI*.4
  const pts=[0,.14,0,-.067,.17,.083,-.043,.213,.159,.043,.213,.159,.067,.17,.083]
  const flower=new T.BufferGeometry()
  flower.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  flower.setIndex([0,1,2,0,2,3,0,3,4])
  flower.computeVertexNormals()
  shape(a,flower,cream,0,0,0)
 }
 gem(petal,gold,0,.156,0,.068)
 bar(petal,0x49935d,0,.071,0,.031,.156,.031)
 const stem=paint(petal,'bud')
 const plots=[[10.72,-25.54],[20.92,-27.11],[34,-22.67],[32.91,-6.48],[32.91,5.43],[23.01,8.71],
  [-10.46,-24.87],[-20.39,-26.34],[-34.35,-25.72],[-33.02,6.125],[-23.08,7.7],[-23.21,-9.02]]
 for(const s of sides){
  for(const [x,z] of [[52,6],[44,-5],[59,-12],[56,-26],[49,-36],[48,-49],[38,-59],[32,-49],[27,-39],[22,-60],[11,-49],[7,-68]] as const)
   plots.push([s*x,z])
 }
 const bed=new T.InstancedMesh(stem.geometry,stem.material,plots.length*23)
 bed.name='park-blossoms'
 const stamp=new T.Object3D()
 for(let i=0;i<bed.count;i++){
  const [x,z]=plots[Math.floor(i/23)]!
  const angle=i*2.4,r=.41*Math.sqrt(i%23)
  stamp.position.set(x!+cos(angle)*r*.81,-.11,z!+sin(angle)*r*1.43)
  stamp.rotation.y=angle
  stamp.scale.setScalar(.93+.365*cos(i*7)+.085*sin(i*1.39))
  stamp.updateMatrix()
  bed.setMatrixAt(i,stamp.matrix)
  bed.setColorAt(i,new T.Color([0xffffff,0xffbe6e,0xff96af,0xd6c9ff][(i+Math.floor(i/23))%4]!))
 }
 scene.add(bed)
}
export function parkGardens(scene:T.Scene){
 const {castle,arm}=palace(scene),mist=fountain(scene)
 avenues(scene)
 fence(scene)
 drifts(scene)
 return (t:number,behindPalace=false)=>{
  castle.visible=arm.visible=!behindPalace
  arm.rotation.z=-t*PI/30
  mist(t)
 }
}
