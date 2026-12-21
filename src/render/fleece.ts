import * as T from 'three'
import {group,shape} from './toys.ts'
import {finishMesh} from './finishes.ts'
import {petForms} from './pet-forms.ts'

const cream=0xfff5d3

// A continuous hood, from the rolled fringe around the face to the nape.
// The scallops narrow into valleys where adjacent locks meet.
function hood(){
 const points:number[]=[],index:number[]=[]
 const segments=84
 // horizontal radius, vertical radius, centre height, depth, scallop
 const rings=[
  [.32,.235,-.063,.184,0],[.374,.286,-.059,.308,-.014],
  [.406,.318,-.049,.372,-.024],[.445,.361,-.046,.391,-.009],
  [.487,.408,-.031,.368,.014],[.542,.45,-.013,.303,.024],
  [.569,.497,.002,.205,.026],[.552,.501,0,.103,.014],
  [.554,.49,0,.044,-.016],[.558,.495,0,-.062,-.024],
  [.534,.47,0,-.164,-.019],[.48,.421,0,-.256,.014],
  [.444,.392,0,-.33,.024],[.382,.336,0,-.405,.017],
  [.29,.248,0,-.445,-.011],[.22,.179,0,-.489,-.022],
  [.106,.091,0,-.518,0]
 ] as const
 rings.forEach(([w,h,y,z,amount],j)=>{
  for(let i=0;i<segments;i++){
   const a=i*2*Math.PI/segments,c=Math.cos(a),s=Math.sin(a)
   const lock=Math.sqrt(.5+.5*Math.cos(14*a+.56*Math.sin(5*a)+.27*Math.sin(3*a)))
   const swell=amount*(2*lock-1)
   const curved=Math.min(1,Math.max(0,(6-j)*.5))
   const corner=.14*curved
   const trim=(j<5?(.025*(lock-.5)-.029*(1-c*c)):0)
    +Math.min(0,c)*.085*curved
   const rear=j>9?Math.sin((j-9)*1.15)*Math.min(1,w*w*8)*.018*Math.cos(a*6+Math.sin(3*a)):0
   points.push((w+swell)*s*(1-.067*c+corner*c*c),(h+swell)*c*(1+corner*s*s)+y,z+trim+rear)
   const p=j*segments+i,q=j*segments+(i+1)%segments
   if(j>0)index.push(p-segments,q,p,q,p-segments,q-segments)
   if(j===rings.length-1)index.push(p,q,rings.length*segments)
  }
 })
 points.push(0,0,-.525)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setIndex(index)
 g.computeVertexNormals()
 return g
}

// Round the romper between tufts without overlapping individual spheres.
function romper(){
 const g=new T.SphereGeometry(1,45,17)
 const p=g.attributes.position!
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const row=Math.asin(y)*9
  const wave=Math.cos(9*Math.atan2(z,x)+1.55*Math.sin(row*.5))
  const puff=.047*(wave+Math.cos(row))*(1-y*y)
  p.setXYZ(i,x*(1-.15*y+puff),y*(1+.11*(1-y*y)+puff),z*(1+puff))
 }
 g.computeVertexNormals()
 // The UV seam has two copies of the same position. Smooth it after sculpting.
 const n=g.attributes.normal!,normal=new T.Vector3(),other=new T.Vector3()
 const row=g.parameters.widthSegments+1
 for(let i=0;i<p.count;i+=row){
  const k=i+row-1
  normal.fromBufferAttribute(n,i).add(other.fromBufferAttribute(n,k)).normalize()
  for(const j of [i,k])n.setXYZ(j,normal.x,normal.y,normal.z)
 }
 return g
}

let crown:T.BufferGeometry|undefined,suit:T.BufferGeometry|undefined
export function fleece(head:T.Group,body:T.Group){
 crown??=hood()
 const curl=suit??=romper()
 const hoodMesh=shape(head,crown,cream,0,0,0)
 hoodMesh.name='wool-hood'
 const coat=shape(body,curl,cream,0,.01,0,.482,.31,.39)
 finishMesh(hoodMesh,'fur')
 finishMesh(coat,'fur')
 const bob=shape(body,curl,0xfff9e5,0,-.064,-.385,.135,.128,.133)
 finishMesh(bob,'fur')
 const pieces:T.Object3D[]=[hoodMesh,coat,bob]
 const ears:T.Group[]=[],arms:T.Group[]=[]
 for(const side of [-1,1]){
  const arm=group(body,side*.319,.114,.188)
  const ear=group(head,side*.507,.038,.21)
  ear.name='wool-ear'
  const flap=shape(ear,petForms.flop,0xfffefa,side*.077,0,0,.61,.919,.79)
  flap.rotation.z=side*1.5
  const sleeve=shape(arm,curl,cream,0,-.08,0,.153,.169,.14)
  const paw=shape(arm,petForms.paw,0xfffefa,0,-.236,0,.61,1.06,.56)
  for(const part of [flap,sleeve,paw])finishMesh(part,'fur')
  pieces.push(ear,arm)
  ears.push(ear)
  arms.push(arm)
 }
 return {pieces,ears,arms}
}
