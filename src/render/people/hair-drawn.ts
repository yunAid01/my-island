import * as T from 'three'
import {dyed} from './idle-life.ts'
import {isDrawn,type Avatar} from '../../world/wardrobe/avatar.ts'

// A new cut for the people 예진 drew. Their ears, and on some a hat, are pressed
// into the same mesh as the hair, so the mesh is sorted by colour: skin stays.
type Hue=T.BufferAttribute|T.InterleavedBufferAttribute
const locks=/^(sister|clerk|club|folk|new)-hair$/,loose=/^folk-(braid|spikes|spike-tuft|veil-tail|fringe|trim)$/
// Hatted or bald, these have no hair to dye: the barber gives them a short cut.
const covered:readonly string[]=['lava-3','ice-1','ice-2','ice-3','desert-0','desert-1','desert-2','desert-3']
export const bareHead=(key:Avatar)=>covered.includes(key)
const skin=(c:Hue,i:number)=>c.getX(i)>.9&&c.getY(i)>.4&&c.getZ(i)<.8&&c.getZ(i)>.2&&c.getX(i)-c.getZ(i)>.2
const at=new T.Color()
export function drawnHair(head:T.Object3D,key:Avatar|undefined,cut:number|undefined){
 if(!key||!isDrawn(key))return
 const undo:(()=>void)[]=[],hide=(o:T.Object3D)=>{o.visible=false;undo.push(()=>{o.visible=true})}
 head.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  if(cut===undefined&&loose.test(o.name)){hide(o);return}
  if(!locks.test(o.name)&&!(cut!==undefined&&/^folk-(braid|spikes|spike-tuft)$/.test(o.name)))return
  const old=o.geometry as T.BufferGeometry,color=old.getAttribute('color') as Hue|undefined
  if(!color){
   if(cut===undefined)hide(o)
   else{const was=o.material as T.MeshStandardMaterial,next=dyed(was,cut);o.material=next;undo.push(()=>{o.material=was;next.dispose()})}
   return
  }
  const next=old.clone(),count=color.count
  if(cut===undefined){
   const index=old.index,all=index?Array.from(index.array):[...Array(count).keys()],keep:number[]=[]
   for(let i=0;i<all.length;i+=3)if([0,1,2].every(j=>skin(color,all[i+j]!)))keep.push(all[i]!,all[i+1]!,all[i+2]!)
   next.setIndex(keep)
  }else{
   // The dye keeps the light and dark strands the drawing had.
   const paint=next.getAttribute('color') as Hue,light=(i:number)=>color.getX(i)*.3+color.getY(i)*.6+color.getZ(i)*.1
   let sum=0,n=0;for(let i=0;i<count;i++)if(!skin(color,i)){sum+=light(i);n++}
   for(let i=0;i<count;i++)if(!skin(color,i)){at.setHex(cut).multiplyScalar(Math.min(1.25,Math.max(.72,light(i)/(sum/n||1))));paint.setXYZ(i,at.r,at.g,at.b)}
  }
  o.geometry=next;undo.push(()=>{o.geometry=old;next.dispose()})
 })
 return ()=>undo.forEach(f=>f())
}
