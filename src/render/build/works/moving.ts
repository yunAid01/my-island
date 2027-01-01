import * as T from 'three'
import type {PartId} from '../../../world/build/rides.ts'
import {partAt} from '../../../world/build/rides.ts'

export type MovingPart={part:PartId,i:number}
// A part that turns or tips on its own. It hangs in the finished model at rest,
// for the picture and the ghost; on the island `living.ts` moves it.
export function moving(part:PartId,i:number,mesh:T.Mesh){
 mesh.name='moving';mesh.userData.move={part,i} satisfies MovingPart
 mesh.traverse(o=>{o.name='moving'})
 partMatrix(part,i,0,0).decompose(mesh.position,mesh.quaternion,mesh.scale);return mesh
}
const euler=new T.Euler(0,0,0,'YXZ'),turn=new T.Quaternion(),spot=new T.Vector3(),size=new T.Vector3()
export function partMatrix(part:PartId,i:number,t:number,ridden:number,out=new T.Matrix4()){
 const p=partAt(part,i,t,ridden)
 return out.compose(spot.set(p.u,p.y,p.v),turn.setFromEuler(euler.set(p.rx,p.turn*Math.PI/180,p.rz)),size.set(p.size??1,(p.size??1)*(p.tall??1),p.size??1))
}
