import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {prism} from '../sky/landmarks/cuts.ts'
import {sculptor} from '../trees/sculpt.ts'
import {sceneryBatch} from '../draw/scenery-pass.ts'

// Shared shapes for the small wild things of the travel islands. Each is made
// once and drawn many times, so detail here is paid for a single time.
const made=new Map<string,T.BufferGeometry>()
const once=(name:string,make:()=>T.BufferGeometry)=>{let g=made.get(name);if(!g){g=make();made.set(name,g)}return g}

/** A split ice crystal, one unit tall and wide, standing on its foot. */
export const iceShard=()=>once('shard',()=>prism(6,.72,.86,1,.3,.22))
/** Branching coral, one unit tall. */
export const reefCoral=()=>once('coral',()=>{
 const parts:T.BufferGeometry[]=[]
 const twig=(from:T.Vector3,dir:T.Vector3,long:number,r:number,left:number,turn:number)=>{
  const end=from.clone().addScaledVector(dir,long),mid=from.clone().lerp(end,.5);mid.y+=.04*long
  parts.push(new T.TubeGeometry(new T.CatmullRomCurve3([from,mid,end]),2,r,5,false),new T.SphereGeometry(r*1.12,6,4).translate(end.x,end.y,end.z))
  if(left)for(const s of [-1,1])twig(end.clone().addScaledVector(dir,-.02),new T.Vector3(dir.x*.6+s*.62*Math.cos(turn),.72,dir.z*.6+s*.62*Math.sin(turn)).normalize(),long*.76,r*.72,left-1,turn+1.3)
 }
 twig(new T.Vector3(0,-.06,0),new T.Vector3(0,1,0),.4,.085,2,.3)
 return mergeGeometries(parts.map(g=>g.index?g.toNonIndexed():g))
})
const spun=(rows:readonly (readonly [number,number])[],n=16)=>new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),n)
/** Toadstool parts, one unit tall together: stem with a skirt, cap and spots. */
export const toadstool={
 stem:()=>once('stem',()=>spun([[.24,0],[.19,.12],[.14,.42],[.24,.47],[.25,.44],[.13,.5],[.13,.62],[0,.62]])),
 cap:()=>once('cap',()=>spun([[.1,.6],[.5,.52],[.56,.55],[.54,.66],[.4,.86],[.2,.97],[0,1]],20)),
 spots:()=>once('spots',()=>mergeGeometries([[0,0,.12],[1.1,.55,.1],[2.9,.6,.12],[4.3,.55,.09],[5.4,.65,.1],[2,.85,.06],[3.6,.88,.07]].map(([a,t,r])=>{
  const y=.985-.44*t!**2,x=.52*t!,g=new T.SphereGeometry(r,8,4);g.scale(1,.34,1);g.rotateZ(-t!*.95);g.translate(x,y,0);g.rotateY(a!);return g
 })))
}

export type Clump={at:T.Object3D,color:number}
/** Rounded bushes and boughs in real leaves, one draw for all of them. */
export function leafClumps(parent:T.Object3D,clumps:readonly Clump[],name:string){
 if(!clumps.length)return
 const geo=once('clump',()=>{const s=sculptor(77);s.crown([[0,0,0,1,1]],{low:0x9ea59a,mid:0xe2e4dc,high:0xffffff,leaf:.46,wide:.7,density:.62,lift:.2});return s.bake('clump')})
 const mesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.84,side:T.DoubleSide}),clumps.length),tint=new T.Color(),back=new T.Matrix4(),m=new T.Matrix4()
 parent.updateWorldMatrix(true,false);back.copy(parent.matrixWorld).invert()
 clumps.forEach(({at,color},i)=>{at.updateWorldMatrix(true,false);mesh.setMatrixAt(i,m.multiplyMatrices(back,at.matrixWorld));mesh.setColorAt(i,tint.setHex(color))})
 mesh.name=name;mesh.userData.ownMaterial=true;mesh.castShadow=mesh.receiveShadow=true
 sceneryBatch(mesh);parent.add(mesh)
 return mesh
}
