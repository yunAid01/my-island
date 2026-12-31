import * as T from 'three'
import {plants} from '../../world/halls/plants.ts'
import {isPlant,stageOf,type Bed} from '../../world/halls/layout.ts'
import {drift,glowing} from '../plaza-gardens/room-kit.ts'
import {plantModel} from './models.ts'
export const lawnTop=.045
/** Everything set down in the greenhouse: one draw for each kind at each stage. */
export function plantings(scene:T.Scene){
 const root=new T.Group();root.name='greenhouse-plantings';scene.add(root)
 const at=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1),spot=new T.Vector3()
 let drawn='',stars:{x:number,z:number,high:number}[]=[]
 const twinkle=drift(scene,new T.OctahedronGeometry(1,0),glowing(0xffeaa0,1.5),36,(o,i,t)=>{
  const s=stars[i%Math.max(1,stars.length)],u=(t*.16+i*.137)%1
  if(!s||i>=stars.length*6){o.scale.setScalar(0);return}
  o.position.set(s.x+.42*Math.cos(i*2.4+t*.3),.25+s.high*u,s.z+.42*Math.sin(i*2.4+t*.3));o.rotation.y=t+i;const r=.034*Math.sin(u*Math.PI);o.scale.set(r*.7,r*1.5,r*.7)
 })
 return {
  show(list:readonly Bed[],now:number,hidden=-1){
   const groups=new Map<string,Bed[]>(),names:string[]=[]
   list.forEach((b,i)=>{
    if(i===hidden)return
    const key=b.kind+'/'+stageOf(b,now),same=groups.get(key)
    if(same)same.push(b);else groups.set(key,[b])
    names.push(key+','+b.x+','+b.z+','+b.turn)
   })
   const next=names.join(' ')
   if(next===drawn)return
   drawn=next
   for(const o of [...root.children]){o.removeFromParent();(o as T.InstancedMesh).dispose()}
   for(const [key,beds] of groups){
    const [kind,stage]=key.split('/').map(Number),model=plantModel(kind!,stage as 0|1|2|3)
    const mesh=new T.InstancedMesh(model.geometry,model.material,beds.length)
    beds.forEach((b,i)=>mesh.setMatrixAt(i,at.compose(spot.set(b.x,lawnTop,b.z),q.setFromAxisAngle(up,b.turn*Math.PI/4),one)))
    mesh.castShadow=mesh.receiveShadow=true;mesh.name='planting-'+key;mesh.computeBoundingSphere();root.add(mesh)
   }
   stars=list.filter(b=>isPlant(b.kind)&&plants[b.kind]!.rarity!=='common'&&stageOf(b,now)===3).map(b=>({x:b.x,z:b.z,high:plants[b.kind]!.rarity==='legend'?1.5:.9})).slice(0,12)
  },
  tick:twinkle
 }
}
