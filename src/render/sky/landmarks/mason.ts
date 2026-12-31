import * as T from 'three'
import {rolled} from '../../../world/land/chance.ts'
import {sculptPiece,type Piece} from '../../parts/soft-form.ts'
import {hewn,prism,tileTop} from './cuts.ts'
import {weathered,type Weather} from './weathered.ts'

// Tools for the big landmarks. Everything lands in one mesh, so a monument of
// hundreds of stones is still a single draw. Units are metres, y=0 is the ground.
export type P3=readonly [number,number,number]
export type Turn={rx?:number,ry?:number,rz?:number,s?:number|P3}
export type Mood={gloss?:number,glow?:number,cap?:number}
export type Paint=number|((p:T.Vector3,n:T.Vector3)=>number)
export const {sin,cos,PI,abs,hypot,sqrt}=Math,tau=2*PI,sides=[-1,1] as const

export function mason(seed=1){
 const at:number[]=[],turn:number[]=[],rgb:number[]=[],finish:number[]=[],faces:number[]=[]
 const roll=rolled(seed*7919+17),frames=[new T.Matrix4()]
 const p=new T.Vector3(),n=new T.Vector3(),c=new T.Color(),m=new T.Matrix4(),nm=new T.Matrix3(),q=new T.Quaternion(),e=new T.Euler()
 let mood:Required<Mood>={gloss:.1,glow:0,cap:0},vary=.05
 const place=(x:number,y:number,z:number,t:Turn={},w=1,h=1,d=1)=>{
  const s=t.s??1,[a,b,g]=typeof s==='number'?[s,s,s]:s
  return m.compose(new T.Vector3(x,y,z),q.setFromEuler(e.set(t.rx??0,t.ry??0,t.rz??0,'YXZ')),new T.Vector3(w*a,h*b,d*g)).premultiply(frames[frames.length-1]!)
 }
 // `own` geometry brings its own colours; a number paints the whole part.
 function put(g:T.BufferGeometry,paint:Paint|'own',matrix:T.Matrix4,shade?:(p:T.Vector3,n:T.Vector3)=>number){
  const first=at.length/3,pos=g.attributes.position!,dir=g.attributes.normal!,old=g.attributes.color,tone=1+(roll()-.5)*2*vary
  const mirrored=matrix.determinant()<0;nm.getNormalMatrix(matrix)
  if(typeof paint==='number')c.setHex(paint)
  for(let i=0;i<pos.count;i++){
   p.fromBufferAttribute(pos,i);n.fromBufferAttribute(dir,i)
   if(paint==='own')c.fromBufferAttribute(old as T.BufferAttribute,i);else if(typeof paint!=='number')c.setHex(paint(p,n))
   const k=tone*(shade?shade(p,n):1)
   p.applyMatrix4(matrix);n.applyMatrix3(nm).normalize()
   // Light from above, a little earth from below: soft contact shade in the paint.
   const lit=k*(.93+.09*n.y)
   at.push(p.x,p.y,p.z);turn.push(n.x,n.y,n.z);rgb.push(c.r*lit,c.g*lit,c.b*lit);finish.push(mood.glow,mood.gloss,mood.cap,0)
  }
  const index=g.index,count=index?.count??pos.count
  for(let i=0;i<count;i+=3){
   const a=first+(index?index.getX(i):i),b=first+(index?index.getX(i+1):i+1),d=first+(index?index.getX(i+2):i+2)
   if(mirrored)faces.push(a,d,b);else faces.push(a,b,d)
  }
 }
 const k={
  roll,put:(g:T.BufferGeometry,paint:Paint|'own',x=0,y=0,z=0,t?:Turn,shade?:(p:T.Vector3,n:T.Vector3)=>number)=>put(g,paint,place(x,y,z,t),shade),
  pick:(list:readonly number[])=>list[Math.floor(roll()*list.length)]!,
  // Everything built inside is glossier, glows at dusk or gathers moss and snow.
  as(next:Mood,build:()=>void){const old=mood;mood={...mood,...next};build();mood=old},
  within(x:number,y:number,z:number,t:Turn,build:()=>void){frames.push(place(x,y,z,t).clone());build();frames.pop()},
  // A hewn block with soft edges, centred on x and z, standing on y.
  block(paint:number,x:number,y:number,z:number,w:number,h:number,d:number,t?:Turn,bevel=.06){
   const cut=Math.min(bevel,Math.min(w,h,d)*.3)
   // Thin bars and hidden cores have no edge worth a triangle.
   put(cut<.021?new T.BoxGeometry(w,h,d):hewn(w,h,d,cut),paint,place(x,y+h/2,z,t))
  },
  // Only the face you see: a slab in a floor, or a stone in a wall when turned.
  tile(paint:number,x:number,y:number,z:number,w:number,d:number,t?:Turn,deep=.07){put(tileTop(w,d,deep),paint,place(x,y,z,t))},
  lathe(paint:Paint,x:number,y:number,z:number,rows:readonly (readonly [number,number])[],around=20,t?:Turn,shade?:(p:T.Vector3,n:T.Vector3)=>number){
   // Rows may be given from either end; the skin always faces outward.
   const up=rows[rows.length-1]![1]>=rows[0]![1]?rows:[...rows].reverse()
   put(new T.LatheGeometry(up.map(([r,h])=>new T.Vector2(r,h)),around),paint,place(x,y,z,t),shade)
  },
  post(paint:Paint,x:number,y:number,z:number,low:number,high:number,h:number,around=10,t?:Turn){
   put(new T.CylinderGeometry(high,low,h,around,1),paint,place(x,y+h/2,z,t))
  },
  // Flat faces and a sharp rim: basalt, ice, cut gems.
  prism(paint:Paint,x:number,y:number,z:number,low:number,high:number,h:number,n=6,t?:Turn,bevel=.05,tip=0){
   put(prism(n,low,high,h,bevel,tip),paint,place(x,y,z,t))
  },
  orb(paint:Paint,x:number,y:number,z:number,r:number|P3,fine=12,t?:Turn){
   const [a,b,d]=typeof r==='number'?[r,r,r]:r
   put(new T.SphereGeometry(1,fine,Math.max(5,Math.round(fine*.62))),paint,place(x,y,z,t,a,b,d))
  },
  gem(paint:Paint,x:number,y:number,z:number,r:number,h=r,d=r,t?:Turn){put(new T.OctahedronGeometry(),paint,place(x,y,z,t,r,h,d))},
  ring(paint:number,x:number,y:number,z:number,r:number,thick:number,t?:Turn,around=28,arc=tau){put(new T.TorusGeometry(r,thick,6,around,arc),paint,place(x,y,z,t))},
  // Along a soft curve, `r` thick at u from 0 to 1; `flat` squeezes it.
  sweep(paint:Paint|((u:number)=>number),path:readonly P3[],r:(u:number)=>number,steps=12,around=7,flat=1,byLength=false){
   const g=swept(path,r,steps,around,flat)
   if(!byLength){put(g,paint as Paint,place(0,0,0));return}
   const f=paint as (u:number)=>number,own=new T.Color(),col:number[]=[]
   for(let i=0;i<=steps;i++)for(let j=0;j<around;j++)own.setHex(f(i/steps)).toArray(col,col.length)
   g.setAttribute('color',new T.Float32BufferAttribute(col,3));put(g,'own',place(0,0,0))
  },
  panel(paint:Paint,x:number,y:number,z:number,depth:number,path:readonly (readonly [number,number])[]|T.Shape,t?:Turn,bevel=.04){
   const line=path instanceof T.Shape?path:new T.Shape(path.map(([a,b])=>new T.Vector2(a,b)))
   const g=new T.ExtrudeGeometry(line,{depth:depth-2*bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:8})
   g.translate(0,0,-depth/2+bevel);put(g,paint,place(x,y,z,t))
  },
  // Clay forms that melt into each other, for anything alive.
  clay(piece:Piece,x:number,y:number,z:number,t?:Turn){
   const s=sculptPiece(piece),g=new T.BufferGeometry()
   for(const [name,data] of [['position',s.position],['normal',s.normal],['color',s.color]] as const)g.setAttribute(name,new T.Float32BufferAttribute(data,3))
   g.setIndex(s.index);put(g,'own',place(x,y,z,t))
  },
  steady(amount:number,build:()=>void){const old=vary;vary=amount;build();vary=old},
  count:()=>faces.length/3,
  finish(parent:T.Object3D,name:string,weather:Weather){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(at,3))
   g.setAttribute('normal',new T.Int8BufferAttribute(turn.map(v=>Math.round(v*127)),3,true))
   g.setAttribute('color',new T.Uint16BufferAttribute(rgb.map(v=>Math.round(Math.min(1,v)*65535)),3,true))
   g.setAttribute('finish',new T.Uint8BufferAttribute(finish.map(v=>Math.round(Math.min(1,v)*255)),4,true))
   g.setIndex(faces)
   const mesh=new T.Mesh(g,weathered(weather));mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh)
   return mesh
  }
 }
 return k
}
export type Mason=ReturnType<typeof mason>
export type Update=(moving:T.Mesh,t:number)=>void

function swept(path:readonly P3[],r:(u:number)=>number,steps:number,around:number,flat:number){
 const curve=new T.CatmullRomCurve3(path.map(a=>new T.Vector3(...a))),{normals,binormals}=curve.computeFrenetFrames(steps,false)
 const pos:number[]=[],ix:number[]=[]
 for(let i=0;i<=steps;i++){
  const o=curve.getPointAt(i/steps),w=r(i/steps),a=normals[i]!,b=binormals[i]!
  for(let j=0;j<around;j++){
   const s=tau*j/around,u=cos(s)*w*flat,v=sin(s)*w
   pos.push(o.x+u*a.x+v*b.x,o.y+u*a.y+v*b.y,o.z+u*a.z+v*b.z)
   if(i){const k=(i-1)*around+j,l=(i-1)*around+(j+1)%around;ix.push(k,l,k+around,k+around,l,l+around)}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals()
 return g
}
