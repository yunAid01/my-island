import {trailTexture} from './island-roads.ts'
import {surface} from '../parts/surface.ts'
import {reef} from '../sea/reef.ts'
import {gathering} from '../sky/clouds.ts'
import {sea} from '../sea/sea.ts'
import {skyFor} from '../sky/daylight.ts'
import {homeCascade} from '../sea/home-cascade.ts'
import {lavaBursts,lavaLake} from './lava-bursts.ts'
import {islandPaths} from '../../world/land/island-paths.ts'
import {moonRim} from '../expedition/moon-rim.ts'
import {tileGeometry} from '../draw/draw-savings.ts'
import * as T from 'three'
import {finish,type Slow} from '../../world/slow-work.ts'
import {expeditionHeight,expeditionGrid,expeditionGridPoint} from '../../world/travel/expedition-expansion.ts'
import {height,ease,type Region} from '../../world/land/terrain.ts'
import {harbor,rise} from '../../world/harbor/harbor.ts'
import {spanFor} from '../../world/land/scale.ts'
import {coastAt,hasCoast} from '../../world/expedition/coast.ts'

export const palettes:Record<Region,number[]> = {
 home:[0xffdba0,0xd48a5c,0x92c65a,0x6cb05a,0x177399,0x49ddd0],
 lava:[0x634353,0x422f41,0x724443,0x35283a,0x362644,0xb84236],
 sky:[0xe5d5fe,0x806da1,0x7dd6a5,0xc6ed8b,0x679ade,0xfbf3ff],
 ice:[0x98dcfa,0x468cc2,0xd4f6ff,0xffffff,0x155693,0x59cef1],
 amazon:[0xd6bf7a,0x8b6c4f,0x72b556,0x3f8c55,0x0d6266,0x40bda4],
 deep:[0x5aa2ad,0x3c607d,0x68bdae,0x7172c4,0x111942,0x227dad],
 desert:[0xffedb9,0xc27b52,0xfcd088,0xe6a566,0x087d92,0x50ded4],
 moon:[0x564669,0x554666,0xb2abc5,0xe3def7,0x100c24,0x393358],
 squirrel:[0xeecb8a,0x925642,0xcdb35c,0x9dba57,0x246f88,0x81d3bb]
}
/** Leaves out the triangles of a mesh that `wanted` turns down. */
function keepFaces(geo:T.BufferGeometry,wanted:(corners:readonly number[])=>boolean){
 const all=geo.getIndex()!,kept:number[]=[]
 for(let i=0;i<all.count;i+=3){
  const face=[all.getX(i),all.getX(i+1),all.getX(i+2)]
  if(wanted(face))kept.push(...face)
 }
 geo.setIndex(kept)
}
export const landscape=(parent:T.Object3D,id:Region,seed:number)=>finish(landscaping(parent,id,seed))
/** The same land in small steps, for an island that is built between frames. */
export function* landscaping(parent:T.Object3D,id:Region,seed:number):Slow<(t:number)=>void>{
 const colors=palettes[id].map(c=>new T.Color(c))
 const [sand,rock,grass,summit]=colors as [T.Color,T.Color,T.Color,T.Color]
 if(id==='sky')return yield* gathering(parent,seed)
 // Keep the original triangle spacing under the paths and extend the ocean rim.
 const segments=id==='home'?384:id==='amazon'?270:expeditionGrid.segments,wide=id==='home'?546:segments
 const size=id==='home'?segments*(52/284):expeditionGrid.size
 const geo=new T.PlaneGeometry(size*wide/segments,size,wide,segments)
 geo.rotateX(-Math.PI/2)
 const pos=geo.attributes.position!,rgb=new Float32Array(pos.count*3)
 // The land dips a little under the pier, which would otherwise be buried in it.
 const port=harbor(id,seed),unit=spanFor(id),under=(x:number,z:number)=>Math.abs(x-port.x)<2.4&&z>port.start-.3&&z<port.end?(port.y-.1)/rise:9
 for(let i=0;i<pos.count;i++){
  const x=id==='home'||id==='amazon'?pos.getX(i):expeditionGridPoint(i%(segments+1)),z=id==='home'||id==='amazon'?pos.getZ(i):expeditionGridPoint(Math.floor(i/(segments+1)))
  if(id==='deep'&&Math.max(Math.abs(x),Math.abs(z))>21.9){
   pos.setXYZ(i,Math.abs(x)>21.9?110*Math.sign(x):x,-3,Math.abs(z)>21.9?110*Math.sign(z):z)
  }else pos.setXYZ(i,x,id==='home'?height(id,x,z,seed):Math.min(expeditionHeight(id,x,z,seed),under(x*unit,z*unit)),z)
  if(i%2048===0)yield
 }
 yield
 geo.computeVertexNormals()
 yield
 const wet=new T.Color(0xb58856)
 const shade=new T.Color(),night=new T.Color(0x0d0a22)
 const lit=new T.Color(0xfff3d2),moss=grass.clone().lerp(rock,.28).multiplyScalar(.82)
 const row=wide+1,step=size/segments
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i)
  const steep=1-geo.attributes.normal!.getY(i)
  // Cavity from the height grid, as in Blender's pointiness: creases collect
  // shade and moss, crests and ledge rims catch light and wear paler.
  const c=i%row,r=(i-c)/row
  const n=(a:number,b:number)=>pos.getY(Math.min(segments,Math.max(0,r+b))*row+Math.min(wide,Math.max(0,c+a)))
  let molten=false
  const curve=T.MathUtils.clamp((n(-1,0)+n(1,0)+n(0,-1)+n(0,1)-4*y)/(step*step)*.045,-1,1)
  const fleck=Math.sin(13*x+19*z)*.036+.052*Math.sin(2*x+Math.cos(z*4))*Math.cos(z*2)
  // Where the first shore now lies inland it is a meadow bank, not a beach.
  const coast=hasCoast(id)&&y>-.6?coastAt(id,x,z,seed):null
  const inner=coast&&!coast.lake?ease(1,2.2,coast.inland)*(coast.from>0?1-ease(.9,1.6,coast.from)*.6:1-ease(.2,.7,y)):0
  shade.copy(grass).lerp(summit,ease(.25,4,y)).lerp(rock,ease(.13,.49,steep)*(1-.8*inner))
  shade.lerp(sand,(1-ease(-.41,-.17,y))*(1-inner))
  if(id==='home'){
   shade.lerp(wet,.58*(1-ease(-.77,-.46,y)))
   shade.multiplyScalar(.96+.07*Math.sin(x*.78+Math.cos(z*.96))*Math.cos(z*.77))
  }
  if(id==='lava'){
   const vein=Math.abs(Math.sin(Math.atan2(z+2,x)*3+.37*Math.sin(y*1.7)+fleck))
   // The glowing channels themselves are drawn per pixel in surface.ts; the
   // vertices only leave scorched rock there, so no jagged triangles show.
   if(Math.hypot(x,z+2)<1.56||vein<.123&&y>.37&&Math.hypot(x,z+2)<10.6){shade.copy(rock).multiplyScalar(.7);molten=true}
  }
  shade.multiplyScalar(1+fleck+.039*Math.sin(y*15))
  if(id!=='lava'&&id!=='moon'&&(y>-.12||inner>.5)){
   // Meadow clumps: two octaves of soft patches so open lawns are not flat.
   const clump=Math.sin(x*1.37+Math.sin(z*.83)*1.6)*Math.cos(z*1.21-Math.sin(x*.61))
   const tuft=Math.sin(x*4.3+z*2.1+Math.sin(z*3.7))*Math.sin(z*3.9-x*1.3)
   const flat=1-ease(.05,.3,steep)
   shade.lerp(clump>0?summit:moss,flat*(.16*Math.abs(clump)+.05*tuft*tuft))
  }
  if(!molten){
   if(curve>0){
    if(id!=='lava'&&id!=='moon')shade.lerp(moss,.5*curve)
    shade.multiplyScalar(1-.22*curve)
   }else shade.lerp(id==='lava'?rock:lit,-.24*curve)
  }
  // The moon ends in the dark: its underside fades before the mesh does.
  if(id==='moon')shade.lerp(night,ease(-1,-2.5,y))
  shade.toArray(rgb,3*i)
  if(i%2048===0)yield
 }
 geo.setAttribute('color',new T.BufferAttribute(rgb,3))
 yield
 const {mat,time}=surface(id,id==='home'?undefined:trailTexture(id,seed))
 if(id==='moon'){moonRim(pos,seed);keepFaces(geo,face=>face.some(i=>pos.getY(i)>-2.88))}
 const reach=geo.parameters.width/2,water=id==='deep'||id==='moon'?undefined:sea(id,geo,colors,skyFor(parent))
 yield
 // The sea hides its own bed, and the land hides the sea that runs on beneath
 // it. Both share one lattice and no wave lifts a fifth of a metre, so what
 // goes here could never be seen from above.
 if(water){
  const depths=water.geometry.getAttribute('depthAt')
  keepFaces(water.geometry,face=>face.some(i=>depths.getX(i)>-.25))
  keepFaces(geo,face=>face.some(i=>pos.getY(i)>-1.1))
 }
 yield
 tileGeometry(geo,id==='home'?14:10,0,reach)
 yield
 const land=new T.Mesh(geo,mat)
 land.receiveShadow=land.castShadow=true
 parent.add(land)
 if(id==='deep'){
  const shimmer=reef(parent,seed)
  return (t:number)=>{time.value=t;shimmer(t)}
 }
 if(!water)return (t:number)=>{time.value=t}
 tileGeometry(water.geometry,id==='home'?14:10,.4,reach)
 if(id==='home')homeCascade(land,water.material.uniforms.time!,skyFor(parent))

 parent.add(water)

 yield
 if(id==='lava')lavaLake(parent,mat)
 const boil=id==='lava'?lavaBursts(parent,seed,islandPaths('lava',seed).lots):undefined
 // The ground has its own clock: molten rock, frost and dunes move with it.
 return (t:number)=>{water.material.uniforms.time!.value=time.value=t;boil?.(t)}
}
