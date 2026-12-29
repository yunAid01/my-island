import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Small parts pressed into one mesh: a whole piece costs a single draw.
export const clayMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.42})
const ball=new T.SphereGeometry(1,20,14)
export function clay(){
 const parts:T.BufferGeometry[]=[],tint=new T.Color()
 function add(geo:T.BufferGeometry,color:number,m?:T.Matrix4){
  const g=geo.index?geo.toNonIndexed():geo.clone();if(m)g.applyMatrix4(m)
  g.deleteAttribute('uv');tint.set(color)
  const n=g.getAttribute('position').count,c=new Float32Array(n*3);for(let i=0;i<n;i++)tint.toArray(c,i*3)
  g.setAttribute('color',new T.BufferAttribute(c,3));parts.push(g)
 }
 return {add,
  oval(color:number,x:number,y:number,z:number,w:number,h=w,d=w,turn:readonly [number,number,number]=[0,0,0]){
   add(ball,color,new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(...turn)),new T.Vector3(w,h,d)))
  },
  // A turned shape: radius and height pairs, rounded where `soft`.
  turned(color:number,points:readonly (readonly [number,number])[],soft=true){
   const p=points.map(([r,y])=>new T.Vector2(r,y)),line=soft?new T.SplineCurve(p).getPoints(points.length*6).map(v=>v.setX(Math.max(0,v.x))):p
   add(new T.LatheGeometry(line,36),color)
  },
  done(scale=1){const g=mergeGeometries(parts)!;for(const p of parts)p.dispose();return scale===1?g:g.scale(scale,scale,scale)}
 }
}
