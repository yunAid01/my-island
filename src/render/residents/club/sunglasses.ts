import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {skullPower} from '../../people/folk-rig.ts'
import {skullAt} from '../family/hair.ts'

const glass=new T.MeshStandardMaterial({vertexColors:true,roughness:.27,metalness:.13,side:T.DoubleSide})
const acetate=new T.MeshStandardMaterial({vertexColors:true,roughness:.39,metalness:.18})
const bend=(n:number)=>Math.sign(n)*Math.abs(n)**skullPower
function onHair(a:number,y:number,out:number){
 const [w,d]=skullAt(y*.8)
 return new T.Vector3(w*out*bend(Math.sin(a)),y,d*out*bend(Math.cos(a)))
}
const smoky=new T.Color(0x171620),sky=new T.Color(0x46556a)
const paint=(g:T.BufferGeometry,c:number)=>{
 const p=g.getAttribute('position'),ink=new T.Color(c),colors=new Float32Array(3*p.count)
 for(let i=0;i<p.count;i++)ink.toArray(colors,i*3)
 return g.setAttribute('color',new T.BufferAttribute(colors,3))
}

function frames(){
 const lenses:T.BufferGeometry[]=[],parts:T.BufferGeometry[]=[]
 const black=0x24202a,edge=0x594543,brass=0xe7b765
 const wire=(path:T.Vector3[],r:number,color:number,loop=false)=>{
  const curve=new T.CatmullRomCurve3(path,loop)
  parts.push(paint(new T.TubeGeometry(curve,path.length*2,r,6,loop),color))
 }
 for(const s of [-1,1]){
  const at=(u:number,v:number,depth=0)=>{
   const lo=.168+.105*u*u,hi=.456-.017*u*u
   const a=s*.502+.39*u*(1-.078*(2*v-1)**4)
   return onHair(a,T.MathUtils.lerp(lo,hi,v),1.273+.028*(1-u*u)+depth)
  }
  const lens=new T.PlaneGeometry(1,1,16,9),uv=lens.getAttribute('uv'),p=lens.getAttribute('position')
  const tint=new T.Color(),colors=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){
   const u=uv.getX(i)*2-1,v=uv.getY(i)
   const point=at(u,v)
   p.setXYZ(i,point.x,point.y,point.z)
   tint.copy(smoky).lerp(sky,.12+.85*v*v).toArray(colors,i*3)
  }
  lens.setAttribute('color',new T.BufferAttribute(colors,3));lens.computeVertexNormals()
  lenses.push(lens)
  const rim:T.Vector3[]=[]
  for(let j=0;j<=10;j++)rim.push(at(j/5-1,0))
  for(let j=1;j<5;j++)rim.push(at(1,j/5))
  for(let j=10;j>=0;j--)rim.push(at(j/5-1,1))
  for(let j=4;j>0;j--)rim.push(at(-1,j/5))
  wire(rim,.018,black,true)
  for(const x of [-.29,-.06]){
   const height=x<-.1?.27:.15
   wire([0,.5,1].map(k=>at(x+k*height,.84-height*(1-k)*1.32,.012)),x<-.1?.01:.006,0xc6d6da)
  }
  const hinge=at(s,.82)
  wire([hinge,onHair(1.08*s,.389,1.266),onHair(1.32*s,.289,1.192),onHair(1.56*s,.175,1.16),onHair(1.75*s,.033,1.125)],.024,black)
  const stud=new T.SphereGeometry(.033,10,7)
  parts.push(paint(stud.translate(hinge.x+s*.012,hinge.y,hinge.z+.008),brass))
 }
 wire([-.143,0,.143].map(a=>onHair(a,.422-.075*Math.abs(a),1.29)),.023,black)
 wire([-.114,0,.114].map(a=>onHair(a,.365-.164*Math.abs(a),1.3)),.011,edge)
 const result=new T.Group()
 for(const [name,pieces,finish] of [['beomjin-lenses',lenses,glass],['beomjin-rims',parts,acetate]] as const){
  const m=new T.Mesh(mergeGeometries(pieces),finish)
  m.name=name;m.castShadow=true;result.add(m)
  for(const g of pieces)g.dispose()
 }
 result.name='club-shades'
 return result
}
let original:T.Group|undefined
export function shades(){return (original??=frames()).clone()}
