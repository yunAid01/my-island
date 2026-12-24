import {sideFenceX,sideFenceCenter,fencePostStep,sideFenceGateOpen,sideFenceRailOpen} from '../world/park-footprints.ts'
import {gardenBridge,gardenConnectorArea} from '../world/park-garden-district.ts'
import * as T from 'three'
import {spray} from './vfx.ts'
import {group,shape} from './toys.ts'
import {cut,cream,gold,sides} from './transport.ts'
import {red,rose,teal,navy,blue,mint,wood,sun,bar,gem,hoop,lathe,star,spire} from './park-craft.ts'
import {paint} from './park-island.ts'
import {atelierMesh} from './atelier.ts'
import {parkClear} from '../world/theme-park.ts'
import {parkAttendants} from '../world/park-social.ts'
import {hauntedGoal,hauntedSite} from '../world/park-haunt.ts'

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
  // A deliberately understated limestone coursing, alternating recessed
  // seams and proud corner pillars. Windows keep their full openings.
  for(let j=0;j<Math.floor((h-1.25)/.69);j++){
   const y=.87+j*.69
   if(y>h-2.59&&y<h-1.05)continue
   hoop(base,j%2?0xe5ba90:0xcea47d,0,y,0,r+.006,.029).rotation.x=PI/2
  }
  for(let k=0;k<8;k++){
   const a=(k+.5)*PI/4
   const pilaster=group(base,cos(a)*r*.87,.0,sin(a)*r*.87)
   pilaster.rotation.y=PI/2-a
   for(const y of [.64,h-.82]){
    bar(pilaster,0xffefd4,0,y,.078,.17,.31,.19)
   }
  }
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
 // Masonry panel reliefs and slender ivory pilasters keep the castle's
 // long front from reading as an undecorated rectangular block.
 for(const side of sides){
  for(let j=0;j<6;j++){
   const z=-2.7+j*1.08
   bar(court,j%2?0xe5be93:0xeac8a0,side*6.235,1.44,z,.035,.672,1.045)
   bar(court,0xf7e8c9,side*6.255,2.91,z,.067,1.68,.094)
   bar(court,0xe0b88d,side*6.268,1.98,z,.072,.12,.31)
  }
  for(const x of [2.53,4.05]){
   bar(court,0xf5e1be,side*x,2.4,3.146,.125,2.52,.079)
   bar(court,0xffedc9,side*x,1.14,3.175,.215,.19,.13)
   bar(court,0xffedc9,side*x,3.62,3.175,.215,.19,.13)
  }
 }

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
 const basin=atelierMesh('fountain')
 basin.name='park-fountain'
 basin.position.set(26,0,-23)
 // Eight jets from the rim arc inward over the star and drop into the upper
 // bowl: launch 7.2 up and 2.5 inward under g = 10.
 const jets=spray({count:320,life:1.12,velocity:[0,7.21,0],spread:.07,gravity:10,radius:3.39,ring:-2.46,jets:8,size:[.16,.22],color:[0xffffff,0xbdeef0],opacity:.85,seed:7})
 const splash=spray({count:120,life:.5,velocity:[0,1.6,0],spread:.6,gravity:10,radius:.7,size:[.14,.08],color:[0xffffff,0xd4f6f2],opacity:.7,seed:9})
 // Twelve carved lips on the upper bowl (h 2.2, r 1.62) pour over the edge:
 // water leaves sideways at about 1.1 and falls 1.6 into the basin, landing
 // near r 2.25 after sqrt(2*1.6/9.8) = .57 s, where it splashes.
 const pour=spray({count:600,life:.57,velocity:[0,-.1,0],spread:.05,gravity:9.8,radius:1.62,ring:1.1,jets:12,size:[.14,.18],color:[0xf4feff,0xa9e6ea],opacity:.8,seed:11})
 const land=spray({count:96,life:.32,velocity:[0,.8,0],spread:.32,gravity:9.8,radius:2.25,jets:12,size:[.1,.06],color:[0xffffff,0xd4f6f2],opacity:.7,seed:13})
 const drops=jets.points
 drops.name='park-mist';pour.points.name='park-overflow'
 drops.position.set(26,.54,-23);splash.points.position.set(26,2.24,-23)
 pour.points.position.set(26,2.15,-23);land.points.position.set(26,.56,-23)
 scene.add(basin,drops,splash.points,pour.points,land.points)
 return (t:number)=>{for(const e of [jets,splash,pour,land])e.time.value=t}
}

// The park has a single avenue plan shared by the tiled surface and the
// planted plots. Intersections are drawn only once, not stacked rectangles.
type Avenue={x:number,z:number,hx:number,hz:number}
const avenuesPlan:Avenue[]=[]
function avenue(x:number,z:number,length:number,width:number,north:boolean){
 avenuesPlan.push({x,z,hx:(north?width:length)/2,hz:(north?length:width)/2})
}
for(const side of sides){
 avenue(side*26.72,-9.06,44.75,4.175,true)
 avenue(side*27.54,.676,16.83,3.997,false)
 avenue(side*29.23,11.87,17.73,2.466,false)
 avenue(side*15.67,-25.09,13.09,2.73,true)
 avenue(side*44,.676,20,3.997,false)
 avenue(side*50,-5.78,16,4,true)
 avenue(side*39.5,-21.6,44.5,3.3,true)
 avenue(side*15.67,-37.6,12.7,3.3,true)
 avenue(side*46,-31.85,27.4,3.87,false)
 avenue(side*54.3,-43.5,22,3.3,true)
 avenue(side*30.7,-54.5,47.7,3.3,false)
 avenue(side*31.7,-59.4,10,3.3,true)
}
avenue(0,-18.704,55.655,3.125,false)
avenue(0,-31.848,69.458,3.87,false)
avenue(0,-64,65.7,3.3,false)
avenue(0,-43.75,81.6,3.94,false)
avenue(0,-46,5.2,4,true)
avenue(hauntedGoal.x,(hauntedGoal.z-43.75)/2,Math.abs(hauntedGoal.z+43.75)+.7,3.2,true)
const avenueContains=(x:number,z:number,pad=0)=>avenuesPlan.some(r=>Math.abs(x-r.x)<=r.hx+pad&&Math.abs(z-r.z)<=r.hz+pad)
function avenues(scene:T.Scene){
 const g=new T.Group(),step=.72
 const p:number[]=[],colors:number[]=[]
 const tint=new T.Color(),grout=new T.Color(0xa88f73)
 const stones=[0xe9d8b7,0xe0cba6,0xf1e2c5,0xdac2a3,0xe8d1b0]
 // Grout and separate chamfered sandstone faces, with a subtle bevel shade,
 // are one static vertex-coloured mesh. The tiled surface is below y=0.
 const tri=(a:readonly number[],b:readonly number[],c:readonly number[],color:T.Color,y=-.054)=>{
  for(const t of [a,b,c]){p.push(t[0]!,y,t[1]!);colors.push(color.r,color.g,color.b)}
 }
 for(let j=-99;j<=20;j++)for(let i=-88;i<=88;i++){
  const x=i*step,z=j*step
  if(!avenueContains(x,z))continue
  const edge=!avenueContains(x-step,z)||!avenueContains(x+step,z)||!avenueContains(x,z-step)||!avenueContains(x,z+step)
  const r=step/2,ri=r-.019,c=.074
  const outer=[[x-r,z-r],[x-r,z+r],[x+r,z+r],[x+r,z-r]]
  // Eight bevel corners and a shallow recessed grout strip avoid z-fighting.
  const inner=[[x-ri,z-ri+c],[x-ri,z+ri-c],[x-ri+c,z+ri],[x+ri-c,z+ri],[x+ri,z+ri-c],[x+ri,z-ri+c],[x+ri-c,z-ri],[x-ri+c,z-ri]]
  const border=edge?([0x8da7a0,0xd3a891][Math.abs(i+j)%2]!):stones[Math.abs(i*11+j*17)%stones.length]!
  tint.setHex(border)
  for(let k=0;k<8;k++){
   const a=inner[k]!,b=inner[(k+1)%8]!
   tri([x,z],a,b,tint)
  }
  // One recessed grout quad per tile; all intersections share the grid.
  tri(outer[0]!,outer[1]!,outer[2]!,grout,-.059)
  tri(outer[0]!,outer[2]!,outer[3]!,grout,-.059)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.computeVertexNormals()
 const tiles=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide}))
 tiles.name='park-avenue-stones';tiles.receiveShadow=true;scene.add(tiles)
 // Turquoise compass medallions at the gate to each garden district.
 for(const side of sides){
  for(const z of [-31.872,-18.76,.689,11.91]){
   const base=group(g,side*26.73,-.043,z)
   for(const [r,c,y] of [[3.004,0x557d79,0],[2.875,0xdeb189,.003],[2.70,cream,.006],[2.565,0x7ab3a5,.009]] as const)
    shape(base,new T.CircleGeometry(r,40),c,0,y,0).rotation.x=-PI/2
   const ray=star(base,0,.018,0,1.851,0xf1d59d)
   ray.rotation.x=-PI/2;ray.scale.z=.023
   for(let k=0;k<12;k++){
    const a=k*PI/6
    shape(base,new T.CircleGeometry(k%3?.11:.16,12),cream,sin(a)*2.29,.016,cos(a)*2.29).rotation.x=-PI/2
   }
  }
 }
 const plinth=group(g,25.966,-.049,-23.352)
 for(const [r,c,y] of [[5.34,0xbda38a,0],[5.19,0xf1e2c5,.003],[5.01,0x86ada2,.006],[4.67,0xdce1cc,.009]] as const)
  shape(plinth,new T.CircleGeometry(r,48),c,0,y,0).rotation.x=-PI/2
 const floor=paint(g,'park-gardens');floor.castShadow=false;scene.add(floor)
}
function fence(scene:T.Scene){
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
// Garden carpets are low groundcover, not raised scenery that players can
// walk through. Authored lozenge beds have layered leaves and three colours
// of blossom; the paths and attraction doorways remain physically clear.
type GardenPlot=readonly [number,number,number,number]
const gardenPlots:GardenPlot[]=[]
for(const side of sides)for(const [x,z,rx,rz] of [
 [35,5.8,4.6,2.15],[51,5.8,4.1,2.35],[59,-3.9,2.8,5.2],
 [29,-7.6,2.3,3.5],[33,-25,2.8,3.2],[46,-25.5,3.65,3.2],
 [59,-23.4,2.95,5.1],[47,-36.4,3.15,2.3],[59,-42.4,2.9,5.8],
 [19.9,-37.5,2.1,3.7],[8.7,-36.7,5.1,2.5],[7.4,-48.9,3.8,2.5],
 [13.5,-57.8,3.9,2.3],[25,-59.4,3.9,2.4],[39.5,-63,5.1,3.3],
 [56.8,-60.2,3.3,4.1],[19.5,-67.2,5.5,1.8],[4.3,-67.4,3.3,1.8]
] as const)gardenPlots.push([side*x,z,rx,rz])
const allowedGround=(x:number,z:number)=>{
 if(!parkClear(x,z)||avenueContains(x,z,.45)||gardenConnectorArea(x,z,.5))return false
 // Preserve the pet district, staff/queue zone and the curved east/west
 // approaches (whose stone surface comes from park-island).
 if(x>29&&x<52&&z> -57&&z< -39)return false
 if(Math.abs(x-hauntedSite.x)<5.3&&Math.abs(z-hauntedSite.z)<6.2)return false
 if(Math.abs(x)>19&&Math.abs(x)<49&&z> -15.5&&z< -7.3)return false
 if(Math.abs(x)>15&&Math.abs(x)<23&&z> -43&&z< -12)return false
 if(Math.abs(x)>2&&Math.abs(x)<18&&z> -50&&z< -44)return false
 if(parkAttendants.some(a=>Math.hypot(x-a.x,z-a.z)<2.8))return false
 return ![-1,1].some(side=>[-31.872,-18.76,.689,11.91].some(q=>Math.hypot(x-side*26.73,z-q)<3.35))
}
function groundBloom(pink:boolean){
 const g=new T.Group(),leaf=new T.BufferGeometry()
 leaf.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.082,.027,.13,0,.087,.26,.082,.027,.13,0,.044,.113],3))
 leaf.setIndex([0,1,4,1,2,4,2,3,4,3,0,4]);leaf.computeVertexNormals()
 for(let k=0;k<3;k++){
  const l=shape(g,leaf,k%2?0x4b8d61:0x69a56c,0,0,0,1,1,1)
  l.rotation.y=k*PI*2/3+.24
 }
 for(const a of [0,PI/2]){
  shape(g,new T.PlaneGeometry(.032,.24),0x4e985d,0,.12,0).rotation.y=a
 }
 const petals=pink?7:5
 for(let k=0;k<petals;k++){
  const a=group(g);a.rotation.y=k*PI*2/petals
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([0,.24,0,-.074,.278,.083,0,.325,.152,.074,.278,.083,0,.29,.071],3))
  geo.setIndex([0,1,4,1,2,4,2,3,4,3,0,4]);geo.computeVertexNormals()
  shape(a,geo,pink?0xf8add0:0xffefd0,0,0,0)
 }
 shape(g,new T.CircleGeometry(.059,8),pink?0xf1b154:0xe4a445,0,.295,0).rotation.x=-PI/2
 return paint(g,'park-bloom')
}
function drifts(scene:T.Scene){
 const points:{x:number,z:number,s:number,angle:number,kind:number}[]=[]
 const ground=new T.Group(),land:number[]=[],landColors:number[]=[]
 const gardenTints=[0x54804c,0x6b985b,0x839f66,0x99b97a].map(c=>new T.Color(c))
 for(let i=0;i<gardenPlots.length;i++){
  const [x,z,rx,rz]=gardenPlots[i]!
  // Two intentional contour bands instead of a uniform scatter. The flowers
  // are ankle-scale and the mottled ground remains inside the garden.
  // A shaped lawn carpet with a soft graduated edge reads as landscaping
  // rather than a handful of randomly scattered flowers. A clipped polar
  // mesh leaves every path and actor interaction footprint untouched.
  const vertex=(angle:number,r:number):[number,number,number]=>{
   const scallop=1+.045*cos(angle*5+i*.7)+.03*sin(angle*9)
   return [x+cos(angle)*rx*r*scallop,-.079,z+sin(angle)*rz*r*scallop]
  }
  const put=(a:[number,number,number],b:[number,number,number],c:[number,number,number],j:number)=>{
   if([a,b,c].some(v=>!allowedGround(v[0],v[2])))return
   const col=gardenTints[j]!
   for(const v of [a,b,c]){land.push(...v);landColors.push(col.r,col.g,col.b)}
  }
  for(let j=0;j<4;j++)for(let k=0;k<48;k++){
   const a=k*PI/24,b=(k+1)*PI/24,lo=j/4,hi=(j+1)/4
   const p=vertex(a,lo),q=vertex(b,lo),r=vertex(b,hi),t=vertex(a,hi)
   if(j>0)put(p,q,r,j)
   put(p,r,t,j)
  }
  const count=Math.min(86,Math.floor(rx*rz*7.4))
  for(let j=0;j<count;j++){
   const golden=j*2.39996+i*.65
   const r=Math.sqrt((j+.5)/count)
   const px=x+cos(golden)*r*rx,pz=z+sin(golden)*r*rz
   if(!allowedGround(px,pz))continue
   const kind=(i+j)%3===0?1:0
   points.push({x:px,z:pz,s:.64+.22*cos(i*4.7+j*2.4)+.17*(r<.64?1:0),angle:golden,kind})
  }
  // Pebbled moss rosettes visually tie the contour together but stay flat.
  for(let k=0;k<32;k++){
   const a=k*PI/16
   const px=x+cos(a)*rx*.93,pz=z+sin(a)*rz*.93
   if(!allowedGround(px,pz))continue
   shape(ground,new T.CircleGeometry(.19,7),k%3?0x709b6a:0x8dae72,px,-.08,pz,1+.28*cos(k*2.7),1,1).rotateX(-PI/2)
  }
 }
 const lawnGeo=new T.BufferGeometry()
 lawnGeo.setAttribute('position',new T.Float32BufferAttribute(land,3))
 lawnGeo.setAttribute('color',new T.Float32BufferAttribute(landColors,3))
 lawnGeo.computeVertexNormals()
 const lawn=new T.Mesh(lawnGeo,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}))
 lawn.name='park-ornamental-lawn';lawn.receiveShadow=true;scene.add(lawn)
 scene.add(paint(ground,'park-garden-rosettes'))
 for(let kind=0;kind<2;kind++){
  const model=groundBloom(kind===1),places=points.filter(v=>v.kind===kind)
  const carpet=new T.InstancedMesh(model.geometry,model.material,places.length)
  carpet.name='park-garden-carpet-'+kind
  carpet.castShadow=false;carpet.receiveShadow=true
  const stamp=new T.Object3D()
  places.forEach(({x,z,s,angle},i)=>{
   stamp.position.set(x,-.11,z);stamp.rotation.y=angle;stamp.scale.setScalar(s);stamp.updateMatrix()
   carpet.setMatrixAt(i,stamp.matrix)
   carpet.setColorAt(i,new T.Color(kind?[0xfff3ff,0xffd4be,0xe2d9ff][i%3]!: [0xffffff,0xffe4a2,0xf0e9b9][i%3]!))
  })
  scene.add(carpet)
 }
 // Sculpted hedges on the OUTSIDE of the existing walk limit. These give
 // the outer gardens volume without adding invisible collision obstacles.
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
 const border:{x:number,z:number}[]=[]
 for(const side of sides)for(let z=-68;z<=12;z+=1.36){
  if(side>0&&Math.abs(z-gardenBridge.z)<gardenBridge.half+1.1)continue // leave the new bridge entry clear
  border.push({x:side*64.05,z})
 }
 for(let x=-61.7;x<=61.7;x+=1.36)border.push({x,z:-70.97})
 const rim=new T.InstancedMesh(shrub,new T.MeshStandardMaterial({vertexColors:true,roughness:.94}),border.length)
 rim.name='park-border-hedges';rim.castShadow=true;rim.receiveShadow=true
 const stamp=new T.Object3D()
 border.forEach(({x,z},i)=>{
  const n=.84+.08*sin(i*1.47)
  stamp.position.set(x,-.11,z);stamp.rotation.y=.08*sin(i*2.4)
  stamp.scale.set(Math.abs(x)>63?.62:n,.65+.16*cos(i*1.7),z< -70?.62:n)
  stamp.updateMatrix();rim.setMatrixAt(i,stamp.matrix)
 })
 scene.add(rim)
}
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
