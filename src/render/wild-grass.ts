import {homeReserved} from '../world/forage.ts'
import {laneStop} from '../world/high-street.ts'
import {bottaReserved} from '../world/botta-village.ts'
import {garageReserved} from '../world/village-garage.ts'
import {sceneryBatch} from './scenery-pass.ts'
import * as T from 'three'
import {constructionReserved} from '../world/construction-site.ts'
import {habitatPlacement} from '../world/placement.ts'
import {nearGardenLane,homeLots} from '../world/community.ts'
import {nearStage} from '../world/concert.ts'
import {nurseryReserved} from '../world/boksul-yard.ts'
import {tailorReserved} from '../world/tailor-shop.ts'
import {townReserved} from '../world/new-town.ts'
import {barbecueReserved} from '../world/barbecue.ts'
import {fields} from '../world/fields.ts'
import {span,rise} from '../world/harbor.ts'
import {bridge,coastGap} from '../world/home.ts'
import {nearMeadow} from '../world/meadow.ts'
import {nearOrchard} from '../world/orchard.ts'
import {height} from '../world/terrain.ts'
import {nearPond} from '../world/waters.ts'
import {nearYard} from '../world/yard.ts'
import {skyFor} from './daylight.ts'
import {poolRadius} from './home-cascade.ts'
import {group} from './toys.ts'
import {type Habit,tuft} from './wild-grass/tuft.ts'
export {tuft} from './wild-grass/tuft.ts'

function free(u:number,v:number){
 const x=u*span,z=v*span,a=Math.abs(x)
 if(!habitatPlacement('home',0,x,z)||nearPond(u,v,3.4)||bridge(u,v)||Math.abs(u+11.5)<3.7&&Math.abs(v)<.42)return false
 if(a<13&&v< -7.9&&poolRadius(u,v)<1.32)return false
 if(Math.hypot(x,z-2)<7.4||Math.hypot(x,z+10)<3.7||a<4.2&&z>52)return false
 if(z> -2&&z<59&&Math.abs(u-.55*Math.sin(v/1.5))<.62)return false
 if(Math.abs(a-4*span)<5.9&&Math.abs(z+4*span)<7.4||Math.hypot(x-5.35*span,z+4*span)<6)return false
 if(constructionReserved(x,z,1)||Math.abs(x-10)<5&&Math.abs(z-7.4)<6)return false
 if(homeLots.some(([px,pz])=>Math.abs(x-px)<4&&Math.abs(z-pz-1.2)<5.2)||nearGardenLane(x,z,2.05))return false
 if(fields.some(f=>Math.abs(x-f.x)<4.6&&Math.abs(z-f.z)<4.95))return false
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
 for(let k=0;k<8200;k++){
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
