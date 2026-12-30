import * as T from 'three'
import {shape} from '../../pets/toys.ts'
import type {Rows} from './surface.ts'
export function clothRadius(rows:Rows,y:number){
 for(let i=1;i<rows.length;i++)if(y<=rows[i]![0]){
  const [a,r]=rows[i-1]!,[b,s]=rows[i]!
  return T.MathUtils.lerp(r,s,T.MathUtils.clamp((y-a)/(b-a),0,1))
 }
 return rows.at(-1)![1]
}
export const folded=(r:number,y:number,a:number)=>r*(1+(.013+.024*(1-T.MathUtils.smoothstep(y,.14,.58)))*Math.cos(8*a+.15*Math.sin(3*a)))
// One closed cloth shell with eight gentle folds and millimetre-thick hem.
export function skirt(p:T.Group,color:number,rows:Rows,depth=.91){
 const n=48,pos:number[]=[],indices:number[]=[]
 const path=[...rows,...rows.slice().reverse().map(([y,r])=>[y+.009,r-.012] as [number,number])]
 path.forEach(([y,r],i)=>{for(let j=0;j<n;j++){
  const a=j/n*Math.PI*2,k=i*n+j,l=i*n+(j+1)%n,fold=folded(r,y,a)
  pos.push(fold*Math.sin(a),y,fold*depth*Math.cos(a)-.014)
  if(i)indices.push(k-n,l-n,k,k,l-n,l)
 }})
 for(let j=0;j<n;j++){const a=(path.length-1)*n+j,b=(path.length-1)*n+(j+1)%n;indices.push(a,b,j,j,b,(j+1)%n)}
 const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(indices);g.computeVertexNormals();shape(p,g,color,0,0,0)
}
