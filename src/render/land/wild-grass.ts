import {homeReserved} from '../../world/nature/forage.ts'
import {laneStop} from '../../world/plaza/high-street.ts'
import {bottaReserved} from '../../world/botta-village.ts'
import {garageReserved} from '../../world/vehicles/village-garage.ts'
import {sceneryBatch} from '../draw/scenery-pass.ts'
import * as T from 'three'
import {fishingStoreReserved} from '../../world/fishing/market/fishing-store.ts'
import {habitatPlacement} from '../../world/plaza/placement.ts';import {townReserved} from '../../world/plaza/new-town.ts'
import {nearGardenLane,homeLots} from '../../world/talk/community.ts'
import {nearStage} from '../../world/plaza/concert.ts'
import {nurseryReserved} from '../../world/homes/boksul-yard.ts'
import {tailorReserved} from '../../world/shops/tailor-shop.ts'
import {barbecueReserved} from '../../world/plaza/barbecue.ts'
import {fields} from '../../world/farming/fields.ts'
import {span,rise} from '../../world/harbor/harbor.ts'
import {bridge,coastGap,groves} from '../../world/homes/home.ts'
import {nearMeadow} from '../../world/farming/meadow.ts'
import {nearOrchard} from '../../world/farming/orchard.ts'
import {height} from '../../world/land/terrain.ts'
import {nearPond} from '../../world/waterpark/waters.ts'
import {nearYard} from '../../world/homes/yard.ts'
import {skyFor} from '../sky/daylight.ts'
import {poolRadius} from '../sea/home-cascade.ts'
import {group} from '../pets/toys.ts'

type Habit='sedge'|'plantain'|'foxtail'|'runner'|'plume'
// All dimensions here are in player units. Fold each blade along a lighter
// midrib, then curve its outer half away from the crown.
export function tuft(habit:Habit){
 const positions:number[]=[],colors:number[]=[],weights:number[]=[],indices:number[]=[]
 const runner=habit==='runner',plume=habit==='plume'
 const low=new T.Color(runner?0x287452:0x54883e),high=new T.Color(runner?0x78ceb2:habit==='plantain'?0xa7d95e:0xe2ee83)
 const straw=new T.Color(plume?0xffedbf:0xffdc87),tint=new T.Color()
 function vertex(x:number,y:number,z:number,light:number,fold:number,seed=false){
  positions.push(x,y,z)
  weights.push(Math.max(0,y)**1.8*(plume?.71:1))
  tint.copy(low).lerp(seed?straw:high,light).multiplyScalar(fold)
  colors.push(tint.r,tint.g,tint.b)
 }
 const broad=habit==='plantain'
 const profile=runner?[[0,.009],[.54,.014],[.68,.08],[.88,.093]] as const:
  broad?[[0,.022],[.42,.112],[.78,.107]] as const:[[0,.046],[.57,.054]] as const
 for(let i=0;i<(runner?5:broad?7:6);i++){
  const angle=i*2.4,dx=Math.cos(angle),dz=Math.sin(angle)
  const reach=(broad?.42:.39)*(1-.091*i)
  const size=(runner?.135:plume?.82:broad?.36:.57)*(.76+.25*Math.cos(i*4.6)+.045*i)
  for(const [t,w] of profile){
   const k=weights.length,r=.02+reach*t*t,y=size*t+.29*reach*Math.sin(Math.PI*t)
   for(const edge of [-1,0,1]){
    vertex(dx*r-dz*w*edge,y+(edge?0:w*.41*t),dz*r+dx*w*edge,
     t*(.87-.22*(i%3)),edge===0?1.12:edge<0?.8:.98)
   }
   if(t)for(const j of [k,k+1])indices.push(j-3,j-2,j,j,j-2,j+1)
  }
  const k=weights.length
  vertex(dx*(reach+.02),size,dz*(reach+.02),.8-.11*(i%3),1)
  indices.push(k-3,k-2,k,k-2,k-1,k)
 }
 if(plume){
  // The two arched culms carry alternating spikelets rather than solid cones.
  for(const side of [-1,1]){
   const h=side<0?1.02:1.24
   for(const t of [0,.42,.7,.85,1]){
    const x=side*.205*t*t,z=side*.09*t,k=weights.length
    for(const edge of [-1,1])vertex(x+.014*edge,t*h,z,t,1,t>.7)
    if(t)indices.push(k-2,k-1,k,k,k-1,k+1)
   }
   for(let j=0;j<11;j++){
    const t=.68+j*.028,x=side*.205*t*t,z=side*.09*t,y=h*t,k=weights.length
    const a=j*2.4,dx=Math.cos(a)*(.107-j*.006),dz=Math.sin(a)*(.107-j*.006)
    vertex(x,y,z,.73,.93,true)
    vertex(x+dx*.6-dz*.32,y+.056,z+dz*.6+dx*.32,.91,1.08,true)
    vertex(x+dx,y+.14,z+dz,1,1,true)
    vertex(x+dx*.6+dz*.32,y+.056,z+dz*.6-dx*.32,.78,.95,true)
    indices.push(k,k+1,k+2,k,k+2,k+3)
   }
  }
 }
 if(habit==='foxtail'){
  // Three leaning stems, each with a short spindle of ripe seed.
  for(const side of [-1,0,1]){
   const h=.89-Math.abs(side)*.14+.064*side
   for(const [t,r] of [[0,.013],[.7,.014],[.83,.051],[.94,.037],[1,.004]] as const){
    const k=weights.length
    for(let j=0;j<4;j++){
     const a=Math.PI*j/2
     vertex(side*.24*t*t+r*Math.cos(a),h*t,t*side*.09+r*Math.sin(a),t,.94+.13*Math.cos(a),t>.7)
     if(t){
      const p=k+j,q=k+(j+1)%4
      indices.push(p-4,p,q,q,q-4,p-4)
     }
    }
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('flex',new T.Float32BufferAttribute(weights,1))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 return geo
}

function free(u:number,v:number){
 const x=u*span,z=v*span,a=Math.abs(x)
 if(nearPond(u,v,3.4)||bridge(u,v)||Math.abs(u+11.5)<3.7&&Math.abs(v)<.42)return false
 if(a<13&&v< -7.9&&poolRadius(u,v)<1.32)return false
 if(Math.hypot(x,z-2)<7.4||Math.hypot(x,z+10)<3.7||a<4.2&&z>52)return false
 if(z> -2&&z<59&&Math.abs(u-.55*Math.sin(v/1.5))<.62)return false
 if(groves.some(([p,q])=>Math.hypot(p*span-x,q*span-z)<1.4)||Math.hypot(x-5.35*span,z+4*span)<6)return false
 if(fishingStoreReserved(x,z,1)||Math.abs(x-10)<5&&Math.abs(z-7.4)<6)return false
 if(homeLots.some(([px,pz])=>Math.abs(x-px)<4&&Math.abs(z-pz-1.2)<5.2)||nearGardenLane(x,z,2.05))return false
 if(fields.some(f=>Math.abs(x-f.x)<4.6&&Math.abs(z-f.z)<4.95)||!habitatPlacement('home',0,x,z))return false
 // Include the canopy at maximum wind displacement, not just its root.
 for(const dx of [-.94,.94])for(const dz of [-.94,.94]){
  const p=x+dx,q=z+dz
  if(homeReserved(p,q)||nearStage(p,q)||nearMeadow(p,q)||nearOrchard(p,q)||nearYard(p,q))return false
 }
 return true
}

// Taller clumps for the outer lawns, where a walk used to cross bare green.
// They have their own sequence, so no existing plant or forage slot moves.
export type LawnClump={x:number,y:number,z:number,turn:number,kind:number}
let clumps:LawnClump[]|undefined
export function lawnClumps(){
 if(clumps)return clumps
 clumps=[]
 let state=4177
 const next=()=>{state=Math.imul(state,1664525)+1013904223>>>0;return state/4294967296}
 for(let k=0;k<9000&&clumps.length<150;k++){
  const u=next()*36-18,v=next()*36-18,turn=next()*6.283,kind=Math.floor(next()*3),edge=next(),x=u*span,z=v*span
  // Dense along the shore and thinning towards the village.
  if(Math.hypot(x,z)<27||coastGap(u,v)>3.6+7*edge*edge)continue
  const y=height('home',u,v,0)
  if(y<-.04||y>2||!free(u,v)||reservedNow(x,z)||clumps.some(c=>Math.hypot(c.x-x,c.z-z)<2.7+3*edge))continue
  if([-.2,.2].some(d=>Math.abs(height('home',u+d,v,0)-y)>.05||Math.abs(height('home',u,v+d,0)-y)>.05))continue
  clumps.push({x,y:y*rise,z,turn,kind})
 }
 return clumps
}
const reservedNow=(x:number,z:number)=>nurseryReserved(x,z,1)||Math.hypot(x-laneStop.x,z-laneStop.z)<4.2||[-1,1].some(dx=>[-1,1].some(dz=>
 tailorReserved(x+dx,z+dz)||townReserved(x+dx,z+dz)||garageReserved(x+dx,z+dz)||bottaReserved(x+dx,z+dz)||barbecueReserved(x+dx,z+dz)))

export function wildGrass(scene:T.Scene,time:{value:number},gust:string){
 const root=group(scene)
 root.name='wild-grass'
 root.scale.set(1/span,1/rise,1/span)
 const material=new T.ShaderMaterial({
  // Soft light bounced from the lawn keeps the folded blades readable at night.
  uniforms:{time,skyTint:{value:skyFor(scene).tint},leafLight:{value:new T.Color(.24,.38,.27)}},
  vertexColors:true,side:T.DoubleSide,
  vertexShader:`
   uniform float time;
   uniform vec3 skyTint;
   uniform vec3 leafLight;
   attribute float flex;
   varying vec3 tint;
   ${gust}
   void main(){
    vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
    vec2 base=instanceMatrix[3].xz;
    float wind=breeze(base/${span},time);
    float sway=flex*wind;
    p.xz+=vec2(.22,.094)*sway;
    p.y-=.043*sway*wind;
    vec3 light=leafLight+(1.-leafLight)*skyTint;
    tint=color*instanceColor*light*(1.+.093*sway);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   varying vec3 tint;
   void main(){
    gl_FragColor=vec4(tint,1.);
    #include <colorspace_fragment>
   }`
 })
 let seed=9402
 function random(){seed=Math.imul(seed,1664525)+1013904223>>>0;return seed/4294967296}
 const clusters:Record<Habit,{matrix:T.Matrix4,color:T.Color}[]>={sedge:[],plantain:[],foxtail:[],runner:[],plume:[]}
 const plant=new T.Object3D(),warm=new T.Color(0xffefb7)
 for(let k=0;k<5500;k++){
  const u=random()*40-20,v=random()*40-20,y=height('home',u,v,0)
  const patch=Math.sin(1.8*u+Math.cos(v))+Math.cos(v*1.6+.8*u)
  if(y<-.05||y>2||patch<-.69||!free(u,v))continue
  if([-.12,.12].some(d=>Math.abs(height('home',u+d,v,0)-y)>.062||Math.abs(height('home',u,v+d,0)-y)>.062))continue
  const choice=random(),kind=choice<.075?'foxtail':choice<.33?'plantain':choice<.49?'runner':
   choice<.64&&patch>.5&&Math.hypot(u,v)>5?'plume':'sedge'
  const scale=.63+.4*random()+.087*patch
  plant.position.set(u*span,y*rise-.034,v*span)
  plant.rotation.y=random()*Math.PI*2
  plant.scale.set(scale,scale*(.8+.44*random()),scale)
  plant.updateMatrix()
  const color=new T.Color(0xc2efca).lerp(warm,random()).multiplyScalar(.87+.22*random())
  // Filter after sampling so changing a lot never reseeds the surrounding field.
  const {x,z}=plant.position
  if(reservedNow(x,z))continue
  clusters[kind].push({matrix:plant.matrix.clone(),color})
 }
 for(const c of lawnClumps())for(let i=0;i<9;i++){
  const a=c.turn+i*2.4,r=.11+.29*Math.sqrt(i),kind:Habit=i<5?'sedge':i<7?'plantain':c.kind===1?'plume':'foxtail'
  const scale=1.5-.085*i+.12*Math.sin(a*3)
  const x=c.x+r*Math.cos(a),z=c.z+r*Math.sin(a)
  if(!free(x/span,z/span)||reservedNow(x,z))continue
  plant.position.set(x,height('home',x/span,z/span,0)*rise-.034,z)
  plant.rotation.y=a*1.7;plant.scale.set(scale,scale*(kind==='plume'?.8:1),scale);plant.updateMatrix()
  clusters[kind].push({matrix:plant.matrix.clone(),color:new T.Color(0xc2efca).lerp(warm,.25+.5*(i%3)/2).multiplyScalar(.9+.03*(i%4))})
 }
 for(const kind of ['sedge','plantain','foxtail','runner','plume'] as const){
  const patches=clusters[kind],mesh=new T.InstancedMesh(tuft(kind),material,patches.length)
  mesh.name=kind
  patches.forEach(({matrix,color},i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
  sceneryBatch(mesh)
  root.add(mesh)
 }
}
