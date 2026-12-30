import * as T from 'three'

/** While the whole island is seen from out at sea, `coarse` is how many dots wide
 *  something must be to be worth a draw; 1 is the usual fine picture. */
export const distantView={coarse:1}
const spot=new T.Vector3(),ball=new T.Sphere(),first=new T.Matrix4()
/** Is all of this too small to make out? `dots` is half the picture's height in
 *  dots for something one metre off and one metre tall. */
export function tooSmall(o:T.Object3D,g:T.BufferGeometry,eye:T.Vector3,dots:number){
 if(!o.frustumCulled)return false
 if(!g.boundingSphere)g.computeBoundingSphere()
 const many=o instanceof T.InstancedMesh?o:undefined
 let size=g.boundingSphere!.radius
 if(many){if(!many.boundingSphere)many.computeBoundingSphere();many.getMatrixAt(0,first);size*=first.getMaxScaleOnAxis()}
 ball.copy(many?many.boundingSphere!:g.boundingSphere!).applyMatrix4(o.matrixWorld)
 const far=Math.max(1,spot.copy(ball.center).distanceTo(eye)-(many?ball.radius:0))
 return size*o.matrixWorld.getMaxScaleOnAxis()*dots/far<distantView.coarse*1.5
}
export type Step={size:number,count:number}
// The triangles of one square from large to small, and a few places to stop.
export function bySize(list:readonly number[],pos:T.BufferAttribute|T.InterleavedBufferAttribute){
 const edge=(i:number,j:number)=>Math.hypot(pos.getX(i)-pos.getX(j),pos.getY(i)-pos.getY(j),pos.getZ(i)-pos.getZ(j))
 const each=Array.from({length:list.length/3},(_,i)=>{const [a,b,c]=[list[i*3]!,list[i*3+1]!,list[i*3+2]!];return {a,b,c,size:Math.max(edge(a,b),edge(b,c),edge(c,a))}}).sort((p,q)=>q.size-p.size)
 const steps:Step[]=[];let last=each[0]?.size??0
 each.forEach(({size},i)=>{if(size<last/1.4){steps.push({size,count:i*3});last=size}})
 return {order:each.flatMap(({a,b,c})=>[a,b,c]),steps}
}
