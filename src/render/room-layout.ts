import {wardrobeCabinet} from './running-gear-pilot.ts'
import {exitRunner} from './exit-runner.ts'
import * as T from 'three'
import type {HousePlan} from '../world/house-plan.ts'
import {group,box,oval,batch,shape} from './toys.ts'
import {roomFurnishings} from './room-furnishings.ts'
import {carve,carving} from './carvings.ts'
import {outward,sheet} from './boat-form.ts'
import {indoorPieces} from './furniture.ts'
import {roomLight} from './room-light.ts'
const wood=0x9a5331,cream=0xffefc8,honey=0xd4834f,teal=0x348475,red=0xc94d46,brass=0xefad3a
const cylinder=new T.CylinderGeometry(1,1,1,32)
const handle=new T.TorusGeometry(.088,.022,6,12)

function bookcase(p:T.Group){
 p.name='bookcase'
 box(p,wood,0,.82,-.31,2.2,1.61,.11)
 for(const x of [-1.04,1.04])box(p,wood,x,.82,0,.12,1.64,.72)
 for(const y of [.08,.837,1.6])box(p,honey,0,y,0,2.29,.134,.841)
 for(const row of [0,1])for(let i=0;i<8;i++){
  const h=.45+.114*Math.cos(i*3.53+row*2.1)
  const x=-.847+.226*i,y=.147+.757*row
  const book=group(p,x,y,0)
  if(i===7)book.rotation.z=-.38
  box(book,[teal,red,brass,0x597eb8][(i+row)%4]!,0,h*.5,.04,.202,h,.513)
  box(book,cream,0,h*.73,.301,.15,.046,.012)
 }
 batch(p)
}

export function teaCup(p:T.Object3D,color=0xffbc47){
 const cup=group(p)
 shape(cup,cylinder,color,0,.151,0,.128,.233,.128)
 shape(cup,cylinder,cream,0,.229,0,.13,.026,.13)
 shape(cup,cylinder,wood,0,.266,0,.109,.009,.109)
 shape(cup,handle,color,.13,.152,0)
 return cup
}

function teaTable(p:T.Group){
 p.name='tea-table'
 shape(p,cylinder,wood,0,.068,0,.45,.126,.45)
 shape(p,cylinder,honey,0,.36,0,.147,.55,.147)
 shape(p,cylinder,wood,0,.672,0,.725,.145,.725)
 shape(p,cylinder,cream,0,.747,0,.674,.014,.674)
 for(const s of [-1,1]){
  const cushion=group(p,s*.8,0,s*.64)
  cushion.rotation.y=.55
  box(cushion,teal,0,.118,0,.654,.236,.658)
  box(cushion,cream,0,.16,0,.664,.041,.67)
  oval(cushion,brass,0,.233,0,.055,.021,.055)
  shape(p,cylinder,cream,s*.308,.768,s*.201,.212,.039,.212)
 }
 teaCup(p,red).position.set(-.308,.75,-.201)
 for(let i=0;i<3;i++)shape(p,cylinder,honey,.019*i,.789+.064*i,-.32,.127,.061,.127)
 batch(p)
 const cup=teaCup(p)
 cup.position.set(.308,.75,.201)
 return cup
}

function fireplace(p:T.Group){
 p.name='fireplace'
 const masonry=group(p)
 box(masonry,0x502e31,0,.856,-.482,2.37,1.71,.273)
 box(masonry,0xa66953,0,.1,0,2.8,.2,1.36)
 for(let j=0;j<5;j++){
  for(const s of [-1,1])box(masonry,j%2?0xbb5746:0xcd684c,s*.986,.342+j*.263,-.039,.407,.245,1.057)
 }
 for(let k=-3;k<=3;k++)box(masonry,k%2?0xbb5746:0xcd684c,.347*k,1.644,-.048,.329,.267,1.085)
 box(masonry,wood,0,1.844,-.065,2.68,.162,1.21)
 box(masonry,cream,0,1.781,.535,2.53,.058,.068)
 for(const s of [-1,1]){
  shape(masonry,cylinder,wood,s*.111,.349,.17,.132,1.22,.132).rotation.z=1.57+.17*s
  for(let i=0;i<4;i++)carve('leaf',masonry,teal,s*(.268+i*.251),1.948,.23,.213,.117,.063).rotation.z=-s*.33
 }
 carve('roseHeart',masonry,red,0,1.992,.27,.18,.17,.07)
 for(let j=-3;j<=3;j++)box(masonry,brass,j*.206,.402,.452,.034,.41,.047)
 box(masonry,brass,0,.587,.452,1.55,.043,.048)
 batch(masonry)
 const flame=group(p,0,.433,-.036)
 flame.name='hearth-fire'
 carve('flame',flame,0xff6b22,0,.421,0,.585,.553,.124)
 carve('flame',flame,0xffdf56,.048,.261,.17,.338,.347,.092)
 const glow=new T.PointLight(0xff9639,2.9,4.4)
 glow.name='hearth-glow'
 glow.position.set(0,.991,.62)
 p.add(glow)
 return (t:number,lit:boolean)=>{
  flame.visible=glow.visible=lit
  const flicker=Math.sin(8.53*t)*.11+.057*Math.cos(14*t)
  flame.scale.y=1+flicker
  glow.intensity=2.9+3*flicker
 }
}

// One length of cloth: pleats run from the rail, gather at the tie, and open again.
const drapes:T.BufferGeometry[]=[]
const drape=(side:number)=>outward(sheet(26,60,(u,v)=>{
 const tie=.68,k=u<tie?u/tie:(u-tie)/(1-tie),wide=u<tie?.86-.6*T.MathUtils.smoothstep(k,0,1):.26+.3*Math.sin(k*Math.PI/2)
 const outer=1.44+.05*Math.sin(u*3),x=outer-(1-v)*wide,fold=.035+.03*wide
 return [side*x,1.29-u*2.36,.47+fold*Math.sin(v*Math.PI*12)+.05*Math.sin(k*Math.PI)]
}),()=>[0,0,1])

function windowBay(wall:T.Group,x:number,z:number){
 const bay=group(wall,x,2.25,z)
 box(bay,wood,0,0,.2,2.4,2.35,.13)
 for(const side of [-1,1]){
  for(const dy of [-.5,.5]){
   box(bay,dy>0?0x87cddf:0xbbe8dd,.51*side,dy,.3,.94,.91,.1)
   box(bay,0xe1ffff,side*.51,dy,.359,.043,.91,.019)
  }
  box(bay,cream,side*.506,-.239,.369,.926,.049,.034)
  // Each panel is drawn back into a tied waist, then fans out below the sash.
  if(!drapes[side<0?0:1])drapes[side<0?0:1]=drape(side)
  shape(bay,drapes[side<0?0:1]!,teal,0,0,0)
  box(bay,brass,side*1.32,-.32,.5,.34,.1,.2)
  oval(bay,brass,side*1.594,1.309,.408,.12)
 }
 box(bay,honey,0,-1.157,.35,2.84,.129,.489)
 box(bay,wood,0,1.309,.408,3.18,.088,.094)
 for(let i=-3;i<=3;i++)
  box(bay,cream,i*.4,1.093,.489,.419,.29,.127).rotation.z=i*.032
}

function projector(room:T.Group,plan:HousePlan){
 const stars=new T.InstancedMesh(carving('spark'),new T.MeshBasicMaterial({color:0xffdf91}),72)
 stars.name='projected-stars'
 stars.visible=false
 stars.frustumCulled=false
 room.add(stars)
 const stamp=new T.Object3D()
 return (t:number,on:boolean)=>{
  stars.visible=on
  if(!on)return
  for(let i=0;i<stars.count;i++){
   const angle=i*2.4+t*.067,radius=.46+i%17*.03,size=.073+.033*Math.sin(1.7*t+i)
   const x=(plan.width/2-.18)*radius*Math.sin(angle)
   if(i%3){
    stamp.position.set(x,.062,(plan.depth/2-.18)*radius*Math.cos(angle))
    stamp.rotation.set(-Math.PI/2,0,angle)
   }else{
    stamp.position.set(x,2.1+1.7*Math.sin(i*2.3+t*.16),.18-plan.depth/2)
    stamp.rotation.set(0,0,angle)
   }
   stamp.scale.set(size,size,.01)
   stamp.updateMatrix()
   stars.setMatrixAt(i,stamp.matrix)
  }
  stars.instanceMatrix.needsUpdate=true
 }
}

export function roomLayout(plan:HousePlan){
 const root=new T.Group(),wall=group(root)
 const {width,depth,bed,dresser,books,tea,fire}=plan
 for(const side of [-1,1]){
  const x=side*(width/2-2.4)
  box(wall,wood,width/2*side,4,0,.26,.16,depth+.1)
  windowBay(wall,x,-depth/2)
  box(wall,wood,(width/2-.15)*side,2,.16-depth/2,.218,4,.218)
  if(plan.room)continue
  box(wall,wood,bed.x+side*1.269,.693,bed.z-1.851,.134,1.388,.125)
  oval(wall,brass,bed.x+side*1.269,1.417,bed.z-1.851,.109)
 }
 box(wall,wood,0,4,-depth/2,width+.18,.16,.25)
 if(!plan.room){
 box(wall,honey,bed.x,.976,bed.z-1.844,2.5,.611,.116)
 box(wall,wood,bed.x,1.286,bed.z-1.844,2.5,.084,.174)
 for(let i=-2;i<=2;i++)carve('spark',wall,cream,bed.x+i*.465,1.162,bed.z-1.771,.066,.082,.026)
 box(wall,wood,bed.x,.28,bed.z,bed.w,.55,bed.d)
 box(wall,cream,bed.x,.61,bed.z,2.62,.32,3.92)
 box(wall,0xfffbeb,bed.x,.89,bed.z-1.3,1.91,.35,.81)
 const cabinet=group(wall,dresser.x,0,dresser.z)
 box(cabinet,wood,0,.391,0,dresser.w,.782,dresser.d)
 box(cabinet,wood,0,1.16,0,dresser.w,.08,dresser.d)
 box(cabinet,wood,0,.957,-.688,dresser.w,.36,.09)
 for(const s of [-1,1])box(cabinet,wood,s*1.29,.943,0,.105,.371,dresser.d)
 for(const i of [-1,0]){
  box(wall,honey,dresser.x,.6+i*.36,dresser.z+.8,2.5,.33,.1)
  oval(wall,cream,dresser.x,.6+i*.36,dresser.z+.91,.09)
 }
 }
 if(!plan.room){const closet=wardrobeCabinet();closet.position.set(dresser.x,1.21,dresser.z-.24);root.add(closet)}
 root.add(exitRunner(depth/2,0x225c54,0x398474))
 batch(wall)
 const drawer=group(root,dresser.x,.96,dresser.z+.8)
 drawer.name='room-drawer'
 drawer.visible=!plan.room
 box(drawer,honey,0,0,0,2.5,.33,.1)
 oval(drawer,cream,0,0,.11,.09)
 box(drawer,wood,0,-.128,-.681,2.42,.071,1.28)
 for(const s of [-1,1])box(drawer,honey,s*1.172,0,-.684,.074,.286,1.285)
 for(let i=-1;i<=1;i++)box(drawer,[teal,red,cream][i+1]!,i*.699,-.015,-.35,.642,.156,.514)
 batch(drawer)
 if(books)bookcase(group(root,books.x,0,books.z))
 const cup=tea?teaTable(group(root,tea.x,0,tea.z)):undefined
 const hearth=fire?fireplace(group(root,fire.x,0,fire.z)):undefined
 const furniture=indoorPieces(root),stars=fire?projector(root,plan):undefined
 function animate(t:number,dt=0,opened=false,lit=true,starlight=false){
  furniture.tick(dt)
  stars?.(t,starlight)
  drawer.position.z=T.MathUtils.damp(drawer.position.z,dresser.z+.8+(opened?.67:0),13,dt)
  hearth?.(t,lit)
 }
 return {root,furniture,light:roomLight(root,plan),paint:roomFurnishings(root,plan),animate,plan,drawer,cup}
}
