import * as T from 'three'
import {skylineSites} from '../world/skyline.ts'
import {rise,span} from '../world/harbor.ts'
import type {Region} from '../world/terrain.ts'

const {sin,cos,PI,abs}=Math
const ivory=0xfff0c3,gold=0xffb233,lemon=0xffeb78,reef=0x188f9c,blue=0x394778

// Bake coloured architectural pieces into a static mesh and a moving one.
// Geometry and material are owned by the atlas, which disposes both on exit.
function sculpture(){
 const positions:number[]=[],indices:number[]=[],colors:number[]=[],normals:number[]=[]
 const p=new T.Vector3(),n=new T.Vector3(),color=new T.Color()
 const transform=new T.Matrix4(),normal=new T.Matrix3()
 const rotation=new T.Quaternion(),angle=new T.Euler()
 function add(g:T.BufferGeometry,c:number,x:number,y:number,z:number,w=1,h=1,d=1,spin=0,lean=0){
  transform.compose(p.set(x,y,z),rotation.setFromEuler(angle.set(lean,0,spin)),n.set(w,h,d))
  normal.getNormalMatrix(transform)
  const count=positions.length/3,points=g.attributes.position!,dirs=g.attributes.normal!
  color.setHex(c)
  for(let i=0;i<points.count;i++){
   p.fromBufferAttribute(points,i).applyMatrix4(transform)
   n.fromBufferAttribute(dirs,i).applyNormalMatrix(normal)
   positions.push(p.x,p.y,p.z)
   normals.push(n.x,n.y,n.z)
   colors.push(color.r,color.g,color.b)
  }
  const idx=g.index
  for(let i=0;i<(idx?.count??points.count);i++)indices.push(count+(idx?idx.getX(i):i))
 }
 const block=new T.BoxGeometry(),gem=new T.OctahedronGeometry(),sphere=new T.SphereGeometry(1,16,10)
 const ring=new T.TorusGeometry(1,.065,6,32)
 function stone(c:number,x:number,y:number,z:number,w:number,h:number,d:number,r=0){
  add(block,c,x,y,z,w,h,d,r)
 }
 function jewel(c:number,x:number,y:number,z:number,r:number,h=r,d=r,s=0){
  add(gem,c,x,y,z,r,h,d,s)
 }
 function disc(c:number,x:number,y:number,z:number,r:number,d:number){
  add(new T.CylinderGeometry(r,r,d,28),c,x,y,z,1,1,1,0,PI/2)
 }
 function tower(c:number,x:number,y:number,z:number,lo:number,hi:number,h:number,sides=8){
  add(new T.CylinderGeometry(hi,lo,h,sides),c,x,y,z,1,1,1)
 }
 function plate(c:number,x:number,y:number,z:number,d:number,path:number[][],spin=0,lean=0){
  const outline=new T.Shape(path.map(([a,b])=>new T.Vector2(a,b)))
  outline.closePath()
  const g=new T.ExtrudeGeometry(outline,{depth:d,bevelSize:.12,bevelThickness:.12,bevelSegments:1})
  add(g,c,x,y,z-d*.5,1,1,1,spin,lean)
 }
 function finish(parent:T.Group,name:string){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setIndex(indices)
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.62}))
  mesh.name=name
  parent.add(mesh)
  return mesh
 }
 return {stone,jewel,disc,tower,plate,finish,
  orb:(c:number,x:number,y:number,z:number,r:number)=>add(sphere,c,x,y,z,r,r,r),
  ring:(c:number,x:number,y:number,z:number,r:number,lean=0)=>add(ring,c,x,y,z,r,r,r,0,lean)}
}

export function skyline(parent:T.Group,id:Region){
 if(id==='home')return (_t:number)=>{}
 const site=skylineSites[id]
 const base=new T.Group()
 base.name=site.name
 base.position.set(site.x/span,0,site.z/span)
 base.scale.set(1/span,1/rise,1/span)
 parent.add(base)
 const still=sculpture(),motion=sculpture()
 const {plate,stone,jewel,disc,tower,ring,orb}=still
 let pivot=0,offset=0,turn=0,hover=0
 const sides=[-1,1] as const
 if(id==='lava'){
  for(let j=-4;j<=4;j++){
   const h=17-2*abs(j)+sin(j*8)
   tower(0x432f47,j*3.6,h/2-3,0,3.9,2,h+4,6)
   tower(0xff5d24,j*3.6,h-1,0,2,1.85,.83,6)
   jewel(0xff9940,j*3.6,h-4,2,1.2,4,.51)
  }
  ring(gold,0,27,-2,10)
  for(const s of sides){
   for(let j=0;j<6;j++){
    const x=4+j*2.5,h=17+2.4*j
    plate([0xffbe31,0xff8129,0xe54125][j%3]!,s*x,h,0,2,
     [[-2,0],[2,-1],[3,7],[1,14],[-2,9],[-3,4]],-s*(.77-.09*j))
   }
   plate(0xfa5523,0,7,1,2,[[0,0],[5,6],[2,10],[0,18],[-3,7]],s*.25)
  }
  plate(gold,0,14,2,4,[[-1,0],[-5,12],[-1,18],[1,23],[2,18],[6,16],[2,15],[4,9]])
  jewel(0x471b31,1,31,4.2,.55)
  pivot=27;hover=1
  for(let i=0;i<11;i++)motion.jewel(lemon,18*sin(i*5.3),14*cos(i*3.12)+2,4+sin(i),.39,1.8)
 }else if(id==='sky'){
  jewel(0x85bcb7,0,5,0,14,12,7)
  tower(ivory,0,9,0,6,8,5)
  for(const s of sides){
   plate(ivory,0,10,0,3,[[0,0],[s*8,2],[s*13,8],[s*15,19],[s*18,31],[s*13,29],[s*10,10],[s*5,5],[0,4]])
   for(let j=0;j<4;j++)plate(j%2?ivory:0xffc588,s*(11.5+j*.59),19+j*3,-1,1.5,
    [[0,0],[s*7,2],[s*12,9],[s*6,7],[0,4]])
   orb(gold,s*15.3,39,.2,2.35)
  }
  for(let i=-5;i<=5;i++){
   const y=35+2*sin(i*.7),start=13+.19*i*i
   stone(lemon,i*2.45,(start+y)/2,0,.31,y-start,.42)
   stone(gold,i*2.45,y,0,3.55,1.5,2.26,.46*cos(i*.7))
   motion.jewel(i%2?ivory:0x66f8f7,i*2.45,24+4*cos(i*.91),.71,.68,1.44)
  }
  hover=3.1
 }else if(id==='ice'){
  for(let i=-3;i<=3;i++){
   const x=i*5.2,y=27-abs(i)*5,z=i%2?-2:1
   tower(i%2?0x577abb:0x91cded,x,y*.5-1,z,5.6,3.11,y+4)
   for(let j=0;j<3;j++){
    const yj=y-.2-j*5.3
    tower(j?0x71acd9:ivory,x,yj,z,3.7,4.17,1.2)
    jewel(0x344aa3,x,yj-2.54,z+3.42,.82,1.85,.7)
   }
   tower(0x83ebff,x,y+5,z,4.65,.15,9.8,6)
   jewel(ivory,x,y+10,z,.73,2)
  }
  pivot=43;turn=.21
  for(let i=0;i<6;i++){
   const a=i*PI/3
   motion.jewel(0x85e9ff,-sin(a)*3,cos(a)*3,0,1.16,3.4,.9,a)
  }
 }else if(id==='amazon'){
  for(let i=0;i<7;i++){
   stone(i%2?0x348868:0x486755,0,i*3.7-1,0,40-i*3.4,4,13-i*.9)
   stone(i%2?0x92bc4a:0x69aa51,0,i*3.7+1,0,41-i*3.4,.89,14-i*.9)
  }
  for(const s of sides){
   stone(0x366254,7*s,28,0,4,12,7)
   for(let j=0;j<5;j++)plate(j%2?0x81bb45:0x237354,13*s,11,-1,1,
    [[0,0],[2,6],[1,12],[-1,17],[-3,10],[-2,6]],s*(j*.35-.84))
   jewel(gold,7*s,29,3.8,1.6,3.4,1)
  }
  stone(0x235952,0,34,0,22,3,9)
  stone(0x8bcd49,0,36,0,20,1.3,8)
  jewel(lemon,0,39,0,4,5,2)
  for(let j=-3;j<=3;j++){
   const x=j*1.2
   plate(j%2?0x4edbcc:0x2dacbf,x,0,8.22,.84,[[-.63,-2],[.63,-2],[.63,28],[-.63,28]],0,-.152)
   for(let k=0;k<3;k++)motion.stone(0xd1ffff,x,4+k*8+2*sin(j*3.7),8.2-k*1.2,.41,4.3,.66)
  }
  hover=1.7
 }else if(id==='deep'){
  for(let i=-6;i<=6;i++){
   const a=i*.195
   plate(i%2?0xed82ac:0xffbbac,0,5,-1.5+abs(i)*.68,2.5,
    [[0,0],[4,17],[4.4,30],[2.6,34],[0,35],[-2.6,34],[-4.4,30],[-4,17]],a,-.109)
   jewel(ivory,-sin(a)*31,5+cos(a)*31,-2+abs(i)*.67,.55,1.5,.59,a)
  }
  for(let j=-4;j<=4;j++){
   jewel(j%2?0xb14b89:0xf16c92,j*4,4+abs(j),3,5,8,5.8,-j*.21)
   orb(0xffdadc,j*4,8.4+abs(j),7.3,1.24)
  }
  pivot=18;hover=1.61;offset=3
  motion.orb(0xfff5df,0,0,0,7.34)
  motion.orb(0xffffff,-2.6,3,6.06,1.41)
  motion.orb(ivory,-4.4,.95,5.83,.53)
 }else if(id==='desert'){
  for(const s of sides){
   const x=s*14.3
   tower(0xd37d39,x,14,0,8,4.8,35,4)
   for(let j=0;j<6;j++)stone(j%2?0xffc152:0x267f90,x,3+j*4.42,6.73-j*.4,4,.88,2.5)
   tower(gold,x,34,0,5,0,6,4)
  }
  stone(0xb25c32,0,29,0,37,3.1,6)
  stone(gold,0,31.3,0,39,1.51,7.2)
  for(let i=-4;i<=4;i++)jewel(reef,i*3.7,29,3.22,1.44,1.46,.53)
  pivot=35;offset=4;turn=.29
  motion.disc(gold,0,0,0,7,2)
  motion.ring(lemon,0,0,1.1,5.5)
  for(let i=0;i<14;i++){
   const a=i*PI/7
   motion.jewel(i%2?gold:lemon,-sin(a)*8.91,cos(a)*8.91,0,.9,2.8,1,a)
  }
 }else if(id==='squirrel'){
  tower(0x924424,0,12,0,8.7,6.33,30)
  for(let i=0;i<4;i++){
   tower(0xf6bf62,0,2+i*5.3,0,9.7-i*.64,9.7-i*.64,1)
   for(const s of sides)jewel(0xffdd87,s*3.6,5+i*5.3,5.88-i*.48,1.1,2,1.46)
  }
  tower(0xdb8235,0,26,0,6,10,14)
  tower(0x733625,0,35,0,10.7,8,5)
  tower(0x934f32,0,38,0,8,2,3)
  stone(0x623820,1,41,0,3,7,2,-.28)
  plate(0x8fc553,0,41,0,1.2,[[0,0],[6,4],[12,4],[9,0],[5,-1]])
  disc(0x663228,0,25,7,9,3)
  disc(ivory,0,25,8.8,8,1)
  for(let j=0;j<12;j++)stone(0x783620,-6.7*sin(j*PI/6),25+6.7*cos(j*PI/6),9.43,.63,1.5,.42,j*PI/6)
  pivot=25;offset=9.94;turn=-.27
  motion.stone(0x653733,0,2.6,0,.9,6,.44)
  motion.stone(0x653733,1.88,0,0,4,.79,.52)
  motion.disc(gold,0,0,.31,1.06,.6)
 }else{
  tower(blue,0,4,0,9,6,16)
  for(const s of sides)for(let j=0;j<4;j++)stone(0x647acb,s*(8+j*4),8,0,3.8,7,.73)
  stone(ivory,0,8,.52,44,.59,.7)
  ring(0xc8baff,0,28,-1,18)
  const crescent:number[][]=[]
  for(let j=0;j<=30;j++){
   const a=1.02+j*(2*PI-2.04)/30
   crescent.push([15*cos(a),15*sin(a)])
  }
  for(let j=0;j<=24;j++){
   const a=-1.593-3.097*j/24
   crescent.push([8.17+12.65*cos(a),12.65*sin(a)])
  }
  plate(lemon,0,28,0,3,crescent,.22)
  pivot=28;offset=2.21;turn=.32
  motion.jewel(0x7ddaf6,7,0,0,2.55,5,1)
  motion.jewel(ivory,7,0,0,4.1,1)
  motion.orb(0xffb981,-18,0,-3.21,2.13)
 }
 still.finish(base,'architecture')
 const moving=motion.finish(base,'ornament')
 moving.position.set(0,pivot,offset)
 return (t:number)=>{
  moving.rotation.z=t*turn
  moving.position.y=pivot+hover*sin(1.53*t)
 }
}
