import {Group,type Object3D} from 'three'
import {bed} from './crops.ts'
import {joinedField,plotSize,type FieldCell} from './joined-field.ts'
import {privateGrassMask} from '../private-grass-mask.ts'
import {group} from '../toys.ts'
import {ground} from '../../world/journey.ts'
import {stage} from '../../world/settlement.ts'
import {freeGrid,regionLimit,type FreePlot} from '../../world/farming/free-farm-save.js'
import {savedIn,worldIn} from '../../world/homestead/isle-frame.ts'
import {freeJoin,type Point} from '../../world/farming/free-farm.ts'
import type {Region} from '../../world/terrain.ts'

// Private land joins wherever two plots touch on level ground.
function fieldSurface(root:Group,region:Region,seed:number,plots:readonly Point[]){
 const cells:FieldCell[]=[]
 for(const {x,z} of plots){
  const y=ground(region,seed,x,z)
  if(y!==null)cells.push({x,z,y:y+.03})
 }
 joinedField(root,cells,{pitchX:freeGrid,pitchZ:freeGrid,width:plotSize,depth:plotSize,join:(a,b)=>{const p=savedIn(region,a),q=savedIn(region,b);return !!p&&!!q&&freeJoin(region,seed,p,q)}})
}

// Bounded reusable crop slots over one static, batched field surface.
export function freeFarmView(scene:Object3D,tilled?:(plots:readonly Point[])=>void,capacity=regionLimit){
 const root=new Group();root.name='private-free-farms';scene.add(root)
 const surfaces=new Group();surfaces.name='private-free-farm-surfaces';scene.add(surfaces)
 const slots:{g:Group,draw:ReturnType<typeof bed>}[]=[]
 const maskGrass=privateGrassMask(scene)
 let last='',beds:Point[]=[]
 return (region:Region,seed:number,plots:readonly FreePlot[],now:number,t:number,visible:boolean)=>{
  root.visible=surfaces.visible=visible
  if(!visible)return
  maskGrass(plots)
  const local=plots.filter(p=>p.region===region&&p.seed===seed).slice(0,capacity)
  const stamp=region+'/'+seed+'/'+local.map(p=>p.x+','+p.z).join(';')
  if(stamp!==last){beds=local.map(p=>worldIn(region,p));fieldSurface(surfaces,region,seed,beds);last=stamp}
  tilled?.(beds)
  local.forEach((p,i)=>{
   let slot=slots[i]
   if(!slot){
    const g=group(root),draw=bed(g,0,0,0)
    slot={g,draw};slots[i]=slot
   }
   const {x,z}=beds[i]!,y=ground(region,seed,x,z)
   slot.g.visible=y!==null
   if(y!==null){
    slot.g.position.set(x,y+.03,z)
    slot.draw(stage(p,now),p.crop,t)
   }
  })
  slots.slice(local.length).forEach(({g})=>g.visible=false)
 }
}
