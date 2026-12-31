import * as T from 'three'
import {railJoiner} from '../island-rail/parts.ts'
import {door,type Side} from '../../world/island-bus/boarding.ts'

const side=.9,low=.43,high=1.225
/** One leaf with its handle towards the gap. */
export function doorLeaf(butter:number,milk:number,chrome:number){
 const k=railJoiner(612),w=door.half
 k.box(butter,0,(low+high)/2,0,.045,high-low,w-.008,undefined,.02);for(const s of [-1,1])k.box(milk,s*.02,(low+high)/2,0,.02,high-low-.24,w-.13,undefined,.01)
 // The same from both sides, so that turned about it is the leaf across.
 for(const s of [-1,1]){k.pole(chrome,s*.05,.84,-w/2+.055,.016,.26);for(const y of [.74,.94])k.box(chrome,s*.036,y,-w/2+.055,.03,.022,.022)}
 return k.bake('island-bus-door').geometry
}
/** Two leaves on either side that slide apart along the body; one draw for all four. */
export function busDoors(leaf:T.BufferGeometry,paint:T.Material){
 const mesh=new T.InstancedMesh(leaf,paint,4),m=new T.Matrix4(),turn=new T.Quaternion(),up=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1),at=new T.Vector3(),shown=[-1,-1],open=[0,0]
 mesh.name='island-bus-doors';mesh.castShadow=true;mesh.frustumCulled=false
 const set=()=>{
  let moved=false
  for(const [i,s] of ([1,-1] as const).entries()){
   const u=open[i]!;if(u===shown[i])continue
   shown[i]=u;moved=true
   // Out of the wall first, then along it.
   const out=T.MathUtils.smoothstep(u,0,.25)*.062,along=T.MathUtils.smoothstep(u,.12,1)*(door.half+.03)
   for(const [j,e] of ([1,-1] as const).entries()){
    turn.setFromAxisAngle(up,e>0?0:Math.PI);at.set(s*(side+.012+out),0,door.z+e*(door.half/2+along))
    mesh.setMatrixAt(i*2+j,m.compose(at,turn,one))
   }
  }
  if(moved)mesh.instanceMatrix.needsUpdate=true
 }
 set()
 return {mesh,
  /** `left` and `right` say which door somebody needs. */
  tick(left:boolean,right:boolean,dt:number){for(const [i,want] of [left,right].entries())open[i]=Math.max(0,Math.min(1,open[i]!+(want?1:-1)*dt/.35));set()},
  open:(s:Side)=>open[s>0?0:1]!}
}
