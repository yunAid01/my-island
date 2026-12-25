// The rock the mine is cut from.
import * as T from 'three'
import {ball,block,carveOut,melt,sculpt,type Field} from '../soft-form.ts'
import {mix} from '../animal-crew.ts'

// ---- The cave -----------------------------------------------------------
export const rockSkin=new T.MeshStandardMaterial({name:'cave-rock',vertexColors:true,roughness:.95})
// Rock breaks into rounded blocks with a dark seam between them.
const blocks=(a:number,y:number)=>{const row=Math.floor(y/.82+.18*Math.sin(a*.7)),u=a/1.25+row*.47+.16*Math.sin(row*3+a),e=Math.abs(Math.sin(u*Math.PI)),v=Math.abs(Math.sin((y/.82+.18*Math.sin(a*.7))*Math.PI));return Math.min(e,v)**.42}
const wave=(a:number,b:number,c:number)=>Math.sin(a*1.7+c*1.3)*.5+Math.sin(b*2.3-a*.9+1.1)*.3+Math.sin(c*3.1+a*2.7+b)*.2
export function cave(x:number,z:number){
 // One continuous wall runs up the left side, across the back and down the
 // right. It leans in overhead and its foot swells out onto the floor.
 const corner=2.6,path=new T.CurvePath<T.Vector3>(),v=(a:number,b:number)=>new T.Vector3(a,0,b),e=.15
 path.add(new T.LineCurve3(v(-x-e,z+1.2),v(-x-e,-z+corner)));path.add(new T.QuadraticBezierCurve3(v(-x-e,-z+corner),v(-x-e,-z-e),v(-x+corner,-z-e)))
 path.add(new T.LineCurve3(v(-x+corner,-z-e),v(x-corner,-z-e)));path.add(new T.QuadraticBezierCurve3(v(x-corner,-z-e),v(x+e,-z-e),v(x+e,-z+corner)))
 path.add(new T.LineCurve3(v(x+e,-z+corner),v(x+e,z+1.2)))
 const nx=300,ny=36,high=4.1,at=path.getSpacedPoints(nx),points:number[]=[],rgb:number[]=[],faces:number[]=[],c=new T.Color()
 for(let i=0;i<=nx;i++){
  const p=at[i]!,q=at[Math.min(nx,i+1)]!,r=at[Math.max(0,i-1)]!,tx=q.x-r.x,tz=q.z-r.z,l=Math.hypot(tx,tz),nxx=-tz/l,nzz=tx/l
  for(let j=0;j<=ny;j++){
   const y=j/ny*high,seam=blocks(i/nx*path.getLength(),y),bump=.26*wave(p.x*.9,y*1.15,p.z*.9)+.2*(seam-.7),foot=.3*Math.exp(-y*2.6),lean=.1*Math.max(0,y-2.1)**1.6,out=bump*Math.min(1,.35+y)-.3+foot+lean
   // Inside of the room is to the right of the path's direction.
   points.push(p.x+nxx*out,y-.06+(j===ny?.18*wave(p.x*1.6,2,p.z*1.6):0),p.z+nzz*out)
   const band=.5+.5*Math.sin(y*4.4+.9*Math.sin(p.x*.8)+.7*Math.cos(p.z*.9)),deep=.5+.5*T.MathUtils.smoothstep(seam,.12,.75)
   c.setHex(mix(mix(0x7a7088,0x9a8f9f,band),0x8a7465,Math.max(0,.7-y))).multiplyScalar(deep*(j===ny?.55:1));rgb.push(c.r,c.g,c.b)
   if(i&&j){const k=ny+1,a=(i-1)*k+j-1;faces.push(a,a+k,a+1,a+1,a+k,a+k+1)}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(faces);g.computeVertexNormals()
 const wall=new T.Mesh(g,rockSkin);wall.material=rockSkin.clone();wall.material.side=T.DoubleSide;wall.receiveShadow=true;wall.name='cave-wall'
 // Trodden earth, paler where everyone walks.
 const f=new T.PlaneGeometry(x*2+2,z*2+3,60,44).rotateX(-Math.PI/2),p=f.getAttribute('position'),tint:number[]=[]
 for(let i=0;i<p.count;i++){
  const px=p.getX(i),pz=p.getZ(i),edge=Math.max(Math.abs(px)/x,-pz/z),h=wave(px*.8,pz*.7,px*.3)
  p.setY(i,-.03+.018*h+.2*Math.max(0,edge-.93));c.setHex(mix(mix(0x9b7d62,0x84695a,.5+.5*h),0x5f5360,Math.max(0,edge-.55)*1.9));tint.push(c.r,c.g,c.b)
 }
 f.setAttribute('color',new T.Float32BufferAttribute(tint,3));f.computeVertexNormals()
 const floor=new T.Mesh(f,rockSkin);floor.receiveShadow=true;floor.name='cave-floor'
 return [wall,floor]
}
// Three boulders, each with a hollow face where the ore sits.
export function boulder(n:number){
 const lump:Field=[
  melt(.22,block(0,.42,-.05,.55,.42,.4,.24,.05),ball(-.26,.8,-.12,.34,.34,.3),ball(.3,.6,.05,.33,.4,.32)),
  melt(.22,block(0,.36,0,.58,.36,.42,.22,-.08),ball(.2,.78,-.1,.38,.32,.3),ball(-.36,.42,.1,.28,.36,.3)),
  melt(.22,block(0,.5,-.08,.48,.5,.38,.24),ball(.34,.34,.06,.3,.34,.32),ball(-.32,.3,.08,.3,.3,.32),ball(0,1.0,-.12,.28,.26,.24))][n]!
 const rough:Field=(a,b,c)=>lump(a,b,c)+.025*Math.sin(a*9+n)*Math.sin(b*8+1)*Math.sin(c*7)
 const cut=carveOut(rough,ball(0,.68,.52,.4,.38,.24),.08)
 return sculpt([{form:cut,paint:(a,b)=>mix(mix(0x7d7488,0xa39aa8,.5+.5*Math.sin(b*7+a*2+n)),0x8a7465,Math.max(0,.3-b)*2),cell:.055}])
}
