import * as T from 'three'

const {sin,cos,PI}=Math
// A swept tube whose radius follows r(u); aspect < 1 squashes the section
// along the curve normal. The radius should reach ~0 at the ends to close it.
export function sweep(points:T.Vector3[],r:(u:number)=>number,segments=24,sides=10,aspect=1,tint?:(u:number)=>T.Color){
 const curve=new T.CatmullRomCurve3(points)
 const frames=curve.computeFrenetFrames(segments,false)
 const pos:number[]=[],col:number[]=[],ix:number[]=[]
 for(let i=0;i<=segments;i++){
  const u=i/segments,c=curve.getPointAt(u),rad=r(u)
  const n=frames.normals[i]!,b=frames.binormals[i]!
  for(let j=0;j<sides;j++){
   const a=2*PI*j/sides,p=cos(a)*aspect,q=sin(a)
   pos.push(c.x+rad*(p*n.x+q*b.x),c.y+rad*(p*n.y+q*b.y),c.z+rad*(p*n.z+q*b.z))
   if(tint)col.push(...tint(u).toArray())
   if(i)ix.push((i-1)*sides+j,(i-1)*sides+(j+1)%sides,i*sides+j,i*sides+j,(i-1)*sides+(j+1)%sides,i*sides+(j+1)%sides)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 if(tint)g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setIndex(ix);g.computeVertexNormals()
 return g
}
export const v3=(list:number[][])=>list.map(([x,y,z])=>new T.Vector3(x,y,z))
