import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {gymHeight,snowHeight} from '../../world/homes/nursery-course.ts'
import {build} from './boksul-yard.ts'
import {group,shape} from '../pets/toys.ts'

const berry=0xd63c49,lemon=0xffbd31,teal=0x209787,blue=0x3377c6,pink=0xff9380
const paint=[teal,blue,pink,lemon,berry]
const wood=new RoundedBoxGeometry(1,1,1,1,.105)
const jewel=new T.IcosahedronGeometry(1,1)
function board(p:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number){
 return shape(p,wood,c,x,y,z,w,h,d)
}
function rail(p:T.Group,c:number,r:number,points:number[][]){
 const path=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)))
 shape(p,new T.TubeGeometry(path,points.length*3,r,7),c,0,0,0)
}
function pennant(p:T.Group,x:number,y:number,z:number,c:number){
 board(p,0x885243,x,y+.33,z,.046,.72,.046)
 const path=new T.Shape()
 path.moveTo(0,0);path.lineTo(.38,-.082);path.lineTo(.26,-.135)
 path.lineTo(.33,-.226);path.lineTo(0,-.188);path.closePath()
 const flag=new T.ExtrudeGeometry(path,{depth:.02,bevelEnabled:false})
 shape(p,flag,c,x,y+.662,z,Math.sign(x),1,1)
 shape(p,jewel,lemon,x,y+.70,z,.065,.065,.065)
}
function hill(p:T.Group){
 // Continuous banked snow surface with a pair of powder tracks.
 const profile=[[-.95,-1],[-.86,-.061],[-.75,.093],[-.65,.07],[-.45,0],[-.34,-.012],
  [-.30,-.012],[-.25,0],[.25,0],[.30,-.012],[.34,-.012],[.45,0],[.65,.07],[.75,.093],[.86,-.061],[.95,-1]]
 const vertices:number[]=[],indices:number[]=[]
 const n=profile.length
 for(let i=0;i<=40;i++){
  const z=-3.25+i*.155
  profile.forEach(([x,dy],j)=>{
   const y=dy===-1?0:snowHeight(z)+dy!
   vertices.push(x!,y,z)
   const k=i*n+j
   if(i&&j)indices.push(k-n-1,k-1,k,k,k-n,k-n-1)
  })
 }
 for(let i=1;i<n-1;i++){
  const end=n*40
  indices.push(0,i,i+1,end,end+i+1,end+i)
 }
 const snow=new T.BufferGeometry()
 snow.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 snow.setIndex(indices)
 snow.computeVertexNormals()
 shape(p,snow,0xe4f8ff,0,0,0)
 for(const s of [-1,1]){
  const points=Array.from({length:18},(_,i)=>{
   const z=-2.87+i*.31
   return [s*.321,snowHeight(z)-.013,z]
  })
  rail(p,0x9acfe9,.018,points)
  for(let j=0;j<5;j++){
   const z=-2.81+1.32*j
   pennant(p,s*.79,snowHeight(z),z,paint[j]!)
  }
 }
}
function runners(p:T.Group){
 for(const s of [-1,1]){
  const x=s*.32
  rail(p,berry,.04,[[x,.052,-.53],[x,.035,-.39],[x,.035,.41],[x,.052,.58],[x,.17,.66],[x,.234,.56]])
  for(const z of [-.31,.28])board(p,berry,x,.108,z,.086,.131,.079)
 }
 for(let i=0;i<5;i++)board(p,i%2?0xeb8c43:0xffba61,0,.151,-.374+i*.19,.792,.061,.168)
 rail(p,0xffe4a0,.023,[[-.32,.234,.56],[-.24,.36,.47],[0,.36,.36],[.24,.36,.47],[.32,.234,.56]])
 board(p,teal,0,.355,.36,.35,.066,.077)
}
function gym(p:T.Group){
 for(let i=0;i<6;i++)board(p,i%2?lemon:0xf89f46,0,1.63,-.53+i*.212,1.23,.1,.199)
 for(const side of [-1,1]){
  const x=side*.564
  for(const s of [-1,1]){
   const z=s*.64
   board(p,teal,x,.91,z,.117,1.82,.123)
   board(p,lemon,x,.106,z,.231,.212,.233)
   rail(p,blue,.059,[[x,1.63,z],[x,.044,2.58*s]])
   for(let j=0;j<4;j++){
    const v=s*(.64+j*.57)
    board(p,berry,x,gymHeight(v)+.24,v,.066,.55,.06)
   }
  }
  const top=[-2.48,-2.34,-1.24,-.68,-.51,.51,.68,1.24,2.34,2.48]
  rail(p,berry,.052,top.map(z=>[x,gymHeight(z)+(Math.abs(z)>2.4?.21:.51),z]))
  pennant(p,x,2.17,-.55,side<0?blue:berry)
  for(let i=0;i<7;i++){
   const z=side*(.64+(i+.5)*1.94/7)
   board(p,paint[i%5]!,0,gymHeight(z)-.055,z,1.19,.11,.177)
  }
  for(let j=0;j<3;j++)board(p,paint[j]!,x,.51+j*.375,0,.095,.083,1.27)
 }
}
export function nurseryToys(yard:T.Group){
 build(yard,'snow-hill',hill).position.x=-7.22
 build(yard,'jungle-gym',gym).position.x=7.22
 const sled=group(yard)
 sled.name='nursery-sled'
 build(sled,'runners',runners)
 return {sled}
}
