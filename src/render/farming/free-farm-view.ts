import {Group,type Object3D} from 'three'
import {bed} from './crops.ts'
import {cropBatches,type Sown} from './crop-batches.ts'
import {joinedField,plotSize,type FieldCell} from './joined-field.ts'
import {privateGrassMask} from '../land/private-grass-mask.ts'
import {group} from '../pets/toys.ts'
import {ground} from '../../world/travel/journey.ts'
import {stage} from '../../world/land/settlement.ts'
import {freeGrid,type FreePlot} from '../../world/farming/free-farm-save.js'
import {savedIn,worldIn} from '../../world/homestead/isle-frame.ts'
import {freeJoin,type Point} from '../../world/farming/free-farm.ts'
import type {Region} from '../../world/land/terrain.ts'

// Private land joins wherever two plots touch on level ground.
function fieldSurface(root:Group,region:Region,seed:number,plots:readonly Point[]){
 const cells:FieldCell[]=[]
 for(const {x,z} of plots){
  const y=ground(region,seed,x,z)
  if(y!==null)cells.push({x,z,y:y+.03})
 }
 joinedField(root,cells,{pitchX:freeGrid,pitchZ:freeGrid,width:plotSize,depth:plotSize,join:(a,b)=>{const p=savedIn(region,a),q=savedIn(region,b);return !!p&&!!q&&freeJoin(region,seed,p,q)}})
}

// Crops within reach are live, a bounded number of reusable slots; the rest of
// the farm is drawn in shared batches. Soil is one static, batched surface.
const liveBeds=12,settled=2,horizon=130
type Slot={g:Group,draw:ReturnType<typeof bed>,key:string}
export function freeFarmView(scene:Object3D,tilled?:(plots:readonly Point[])=>void,eye?:()=>Point){
 const root=new Group();root.name='private-free-farms';scene.add(root)
 const surfaces=new Group();surfaces.name='private-free-farm-surfaces';scene.add(surfaces)
 const slots:Slot[]=[],maskGrass=privateGrassMask(scene),drawFar=cropBatches(scene),farRoot=scene.children.at(-1)!
 let last='',beds:Point[]=[],levels:(number|null)[]=[],near=new Set<number>(),from:Point|undefined,farStamp=''
 // Which beds are live is settled again after a few steps, not every frame.
 function choose(at:Point){
  const far=(i:number)=>Math.hypot(beds[i]!.x-at.x,beds[i]!.z-at.z)
  near=new Set(beds.map((_,i)=>i).sort((a,b)=>far(a)-far(b)).slice(0,liveBeds));from={x:at.x,z:at.z}
 }
 return (region:Region,seed:number,plots:readonly FreePlot[],now:number,t:number,visible:boolean)=>{
  root.visible=surfaces.visible=farRoot.visible=visible
  if(!visible)return
  maskGrass(plots)
  const local=plots.filter(p=>p.region===region&&p.seed===seed)
  const stamp=region+'/'+seed+'/'+local.map(p=>p.x+','+p.z).join(';'),laid=stamp!==last
  if(laid){
   beds=local.map(p=>worldIn(region,p));levels=beds.map(p=>ground(region,seed,p.x,p.z))
   fieldSurface(surfaces,region,seed,beds);last=stamp
  }
  tilled?.(beds)
  const at=eye?.()??beds[0]??{x:0,z:0}
  if(laid||!from||Math.hypot(at.x-from.x,at.z-from.z)>settled)choose(at)
  const keys=local.map(p=>region+'/'+seed+'/'+p.x+','+p.z),live=[...near],free=slots.filter(s=>!live.some(i=>keys[i]===s.key))
  for(const i of live){
   const key=keys[i]!
   let slot=slots.find(s=>s.key===key),fresh=false
   if(!slot){
    slot=free.pop()
    if(!slot){const g=group(root);slot={g,draw:bed(g,0,0,0),key};slots.push(slot)}
    slot.key=key;fresh=true
   }
   const {x,z}=beds[i]!,y=levels[i]!,p=local[i]!
   slot.g.visible=y!==null
   if(y!==null){
    slot.g.position.set(x,y+.03,z)
    slot.draw(stage(p,now),p.crop,t,fresh)
   }
  }
  for(const slot of free){slot.g.visible=false;slot.key=''}
  const sown:Sown[]=[]
  local.forEach((p,i)=>{
   const y=levels[i],b=beds[i]!,n=near.has(i)?-1:stage(p,now)
   if(n>=0&&y!=null&&Math.hypot(b.x-from!.x,b.z-from!.z)<horizon)sown.push({x:b.x,y:y+.03,z:b.z,crop:p.crop,stage:n})
  })
  const next=sown.map(b=>b.x+','+b.z+','+b.crop+','+b.stage).join(';')
  if(next!==farStamp){farStamp=next;drawFar(sown)}
 }
}
