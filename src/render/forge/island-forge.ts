import * as T from 'three'
import type {IslandId} from '../../world/land/islands.ts'
import {type Tones,oak,honey,espresso,brass,iron,tin,sides,sin,cos,mould} from './house/clay.ts'
import {cabin,finial} from './house/cabin.ts'
import {hearth,flames} from './house/hearth.ts'
import {display} from './house/display.ts'
import {bench} from './house/bench.ts'

// Shingle shadow, glaze, cut gem, highlights.
const hues:Record<IslandId,Tones>={
 lava:[0x862f35,0xe24b31,0xff6a31,0xffd969],
 ice:[0x30598b,0x4fa9cc,0x84eeff,0xf3ffff],
 sky:[0x286d9d,0x43cfc7,0xffc531,0xfff8d8],
 deep:[0x334074,0x6357a8,0x39e2d1,0xffdec2],
 amazon:[0x13544c,0x388956,0x93db3a,0xffee94],
 desert:[0xb35332,0xe18b36,0x42e4c5,0xffe586],
 moon:[0x3f3374,0x8567c9,0xebbaff,0xffed9a],
 squirrel:[0x91492b,0xd77927,0xf6ab2c,0xffef92]
}
function hammerhead(){
 const g=mould()
 g.bar(oak,.223,0,0,.633,.067,.076)
 g.bar(honey,.31,.024,.033,.31,.023,.023)
 g.bar(espresso,.033,0,0,.128,.104,.102)
 for(let j=0;j<3;j++)g.bar(j?iron:brass,.059+j*.044,0,0,.024,.091,.11)
 g.cut(iron,0,.212,[[.362,-.093],[.392,-.12],[.574,-.12],[.612,-.084],[.612,.084],[.576,.116],[.397,.116],[.362,.091]])
 for(const s of sides)g.bar(tin,.488,s*.118,0,.223,.04,.212)
 g.gem(brass,.483,0,.108,.064,.058,.023)
 return g
}
function pump(){
 const g=mould()
 for(let i=0;i<3;i++){
  const y=.067+i*.096
  g.cut(i===1?0x853735:0xab4c37,0,.236,[[-.314,y],[-.225,y-.057],[.21,y-.057],[.325,y],[.211,y+.058],[-.221,y+.058]])
  g.bar(espresso,0,y,.124,.53,.024,.021)
 }
 for(const y of [0,.324])g.bar(honey,-.032,y,0,.707,.049,.271)
 g.bar(iron,-.342,.163,0,.056,.342,.298)
 g.bar(brass,.331,.163,0,.039,.318,.198)
 return g
}
export function islandForge(base:T.Group,id:IslandId){
 const set=new T.Group()
 set.name='island-forge-'+id
 base.add(set)
 const solid=new T.MeshStandardMaterial({vertexColors:true,roughness:.71,side:T.DoubleSide})
 const hot=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide})
 const wood=mould(),shop=mould()
 cabin(wood,hues[id])
 hearth(wood,hues[id])
 finial(wood,id,hues[id])
 bench(wood,hues[id])
 display(shop,id,hues[id])
 const frame=wood.cast(solid,'forge-cabin'),window=shop.cast(solid,'forge-display')
 const fire=flames().cast(hot,'forge-fire'),hammer=hammerhead().cast(solid,'forge-hammer')
 const bellows=pump().cast(solid,'forge-bellows')
 fire.position.set(-1.193,.852,.684);fire.castShadow=false
 bellows.position.set(-.763,.224,1.026)
 hammer.position.set(-.486,1.202,.892)
 // Reuse a single instanced spray and transform. No timed allocations,
 // lights, or scene-level effects survive outside this lot.
 const sparkShape=new T.OctahedronGeometry(1)
 const sparkPaint=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false})
 const sparks=new T.InstancedMesh(sparkShape,sparkPaint,16)
 sparks.name='forge-sparks'
 sparks.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const grain=new T.Object3D()
 grain.position.set(0,1.061,.894)
 grain.scale.setScalar(0)
 grain.updateMatrix()
 for(let i=0;i<sparks.count;i++){
  sparks.setColorAt(i,new T.Color([0xff932f,0xffd54e,0xfffacc][i%3]!))
  sparks.setMatrixAt(i,grain.matrix)
 }
 sparks.boundingSphere=new T.Sphere(new T.Vector3(0,1.35,.923),1.17)
 set.add(frame,window,fire,hammer,bellows,sparks)
 let start:number|undefined,closed=false
 function tick(t:number,working:boolean){
  if(closed)return
  if(!working)start=undefined
  else if(start===undefined||start>t)start=t
  const phase=start===undefined?0:(t-start)%1
  const ease=(a:number,b:number)=>T.MathUtils.smoothstep(phase,a,b)
  const up=ease(.01,.396)*(1-ease(.396,.562))
  const bounce=ease(.578,.655)*(1-ease(.672,.845))
  hammer.rotation.z=.013+up*1.127+.257*bounce
  const air=ease(.07,.363)*(1-ease(.51,.92))
  bellows.scale.y=1-.625*air
  fire.scale.y=.733+.087*sin(16.41*t)+.048*sin(23*t)+.349*air
  fire.rotation.z=.047*sin(t*8.181)
  const age=(phase-.562)/.39
  sparks.visible=working&&age>=0&&age<1
  if(!sparks.visible)return
  for(let i=0;i<sparks.count;i++){
   const dx=sin(i*2.4+.8),height=.283+.53*(i%7)/6
   const sz=(.019+.015*(i%3))*(1-age*age)
   grain.position.set(dx*age*.781,1.058+4*height*age*(1-age),.908+.287*age*cos(i*2.4+.8))
   grain.rotation.z=-Math.atan2(.781*dx,4*height*(1-2*age))
   grain.scale.set(sz*.58,sz*1.91,sz*.58)
   grain.updateMatrix()
   sparks.setMatrixAt(i,grain.matrix)
  }
  sparks.instanceMatrix.needsUpdate=true
 }
 tick(0,false)
 function dispose(){
  if(closed)return
  closed=true
  set.removeFromParent()
  for(const part of [frame,window,fire,hammer,bellows,sparks])part.geometry.dispose()
  solid.dispose();hot.dispose();sparkPaint.dispose();sparks.dispose()
 }
 return {tick,dispose}
}
