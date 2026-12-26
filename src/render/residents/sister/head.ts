import * as T from 'three'; import {roundPosterior} from '../../posterior-head.ts'
import {across,faceWide,hairLines,unit,up} from './trace.ts'

// Height, half width and half depth: broad cheeks running down to a small chin.
const skull=[[-.572,.06,.07],[-.556,.17,.17],[-.51,.285,.28],[-.42,.41,.38],[-.3,.5,.45],[-.15,.555,.49],[.02,.572,.505],
 [.2,.56,.5],[.35,.5,.455],[.47,.385,.355],[.55,.21,.2],[.575,.04,.04]] as const
const sides=36,round=.86
const bend=(n:number)=>Math.sign(n)*Math.abs(n)**round
function at(y:number){
 const j=Math.max(1,skull.findIndex(r=>r[0]>=y)),b=skull[j]!,a=skull[j-1]!,k=Math.min(1,Math.max(0,(y-a[0])/(b[0]-a[0])))
 return [a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k] as const
}
// How far forward the face is under a point of the drawing.
function front(x:number,y:number){
 const [w,d]=at(y),s=Math.min(.94,Math.abs(x)/w)**(1/round)
 return d*Math.sqrt(1-s*s)**round
}
function surface(rows:readonly (readonly T.Vector3[])[],uv:boolean){
 const n=rows[0]!.length,index:number[]=[],spots=rows.flat(),geo=new T.BufferGeometry().setFromPoints(spots)
 for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
  const l=(j-1)*n+i,r=(j-1)*n+(i+1)%n
  index.push(l,r,l+n,r,r+n,l+n)
 }
 if(uv)geo.setAttribute('uv',new T.Float32BufferAttribute(spots.flatMap(p=>[p.z<-.1?.02:.5+p.x/faceWide,p.z<-.1?.02:.5+p.y/faceWide]),2))
 geo.setIndex(index);geo.computeVertexNormals()
 return geo
}
export function skullShape(){
 return roundPosterior(surface(skull.map(([y,w,d])=>Array.from({length:sides},(_,i)=>{const a=i*2*Math.PI/sides;return new T.Vector3(w*bend(Math.sin(a)),y,d*bend(Math.cos(a)))})),true))
}
// One smooth shell from the hairline over the outline to the back of the head.
export function hairShape(){
 const count=80
 const inner=new T.CatmullRomCurve3(hairLines.map(([x,y])=>{
  const u=across(x),v=up(y),low=T.MathUtils.smoothstep(-v,.34,.5)
  return new T.Vector3(u,v,front(u,v)*(1-low)-.12*low)
 }),true,'centripetal')
 const outer=new T.CatmullRomCurve3(hairLines.map(([,,x,y])=>{
  const v=up(y)
  return new T.Vector3(x>465?(x-465)/unit*1.02:across(x),v,-.07-.09*T.MathUtils.smoothstep(-v,.1,.5))
 }),true,'centripetal')
 // The curves share their numbering, not their lengths.
 const ring=(c:T.CatmullRomCurve3)=>Array.from({length:count},(_,i)=>c.getPoint(i/count))
 const lip=ring(inner),edge=ring(outer),rows:T.Vector3[][]=[]
 rows.push(lip.map(p=>p.clone().setZ(p.z-.06)))
 for(let j=0;j<=7;j++){
  const a=j/7*Math.PI/2
  rows.push(lip.map((p,i)=>{const e=edge[i]!,k=Math.sin(a),f=Math.cos(a);return new T.Vector3(p.x+(e.x-p.x)*k,p.y+(e.y-p.y)*k,e.z+(p.z+.045-e.z)*f)}))
 }
 for(let j=1;j<=8;j++){
  const a=j/8*Math.PI/2,k=j===8?0:Math.cos(a)**.62,f=Math.sin(a)**.9
  rows.push(edge.map(e=>new T.Vector3(e.x*k,-.08+(e.y+.08)*k,e.z+(-.62-e.z)*f)))
 }
 const geo=roundPosterior(surface(rows,false)),pos=geo.getAttribute('position'),sway=new Float32Array(pos.count*3)
 for(let i=0;i<pos.count;i++){const free=T.MathUtils.smoothstep(-pos.getY(i),.2,.66);sway[3*i]=free*.07;sway[3*i+2]=free*.03*Math.sign(pos.getX(i))}
 geo.morphTargetsRelative=true
 geo.morphAttributes.position=[new T.BufferAttribute(sway,3)]
 return geo
}
