import * as T from 'three'
import {leafSprays} from './leaf-sprays.ts'
import {treePaint} from './tree-finish.ts'

type Row=[x:number,y:number,z:number,width:number,depth:number]
const {sin,cos,PI}=Math
// Rings follow each bend in the stem. Keep the folded foliage and fruit in
// separate batches so growth, harvest and felling can still change independently.
function builder(){
 const xyz:number[]=[],rgb:number[]=[],parts:number[]=[],triangles:number[]=[]
 function sweep(paint:number,part:number,rows:Row[],n:number,phase=0,peach=false){
  const start=parts.length,c=new T.Color(paint)
  rows.forEach(([x,y,z,w,d],row)=>{
   const t=row/(rows.length-1)
   for(let i=0;i<n;i++){
    const a=PI*2*i/n+phase,wave=.69*sin(5*a+phase)+.3*cos(3*a+phase)
    const ripple=part===1?.126*wave:part===0?.1*sin(4*a+y*.67):0
    const seam=peach?Math.abs(cos(a))**12:0
    const k=1+ripple-.092*seam
    xyz.push(x+w*sin(a)*k,y+(part===1?w*(wave*.145-.09*cos(a-phase)):0),z+d*cos(a)*k)
    const shade=part===1?.46+.71*t+.084*wave:part===0?.87+.14*sin(a*3+y):.68+.44*t-.12*seam
    const blush=peach?.57*t*(.71+.29*sin(a)):0
    rgb.push(c.r*shade,c.g*shade*(1-blush),c.b*shade*(1-.35*blush))
    const l=parts.length,r=start+row*n+(i+1)%n
    parts.push(part)
    if(row)triangles.push(l-n,r-n,l,r-n,r,l)
   }
  })
  const last=parts.length-n
  for(let i=1;i<n-1;i++)triangles.push(start,start+i+1,start+i,last,last+i,last+i+1)
 }
 function bake(name:string,sprays=false){
  const g=new T.BufferGeometry()
  g.name=name;g.setIndex(triangles)
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setAttribute('plantPart',new T.Uint8BufferAttribute(parts,1))
  g.computeVertexNormals()
  if(sprays)leafSprays(g)
  const group=new T.Group(),mesh=new T.Mesh(g,treePaint)
  mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
  return group
 }
 return {sweep,bake}
}

// Apples shoulder out around the stalk. Mandarins flatten at each pole.
// The peach has a suture and a pointed blossom end.
const profiles=[
 [[-.89,.32],[-.68,.76],[-.08,.98],[.52,1],[.85,.68],[.72,.24]],
 [[-.78,.32],[-.57,.78],[-.13,.99],[.29,.96],[.67,.67],[.75,.23]],
 [[-1,.09],[-.73,.55],[-.16,.94],[.43,1],[.91,.64],[.74,.19]]
]
function ripen(fruit:ReturnType<typeof builder>,kind:number,x:number,y:number,z:number,a:number,size:number){
 const dx=sin(a),dz=cos(a),r=size
 fruit.sweep([0xef3825,0xff9614,0xffbc78][kind]!,3,
  profiles[kind]!.map(([h,w])=>[x,y+h!*r,z,w!*r,w!*r]),10,0,kind===2)
 fruit.sweep(0x633823,3,[[x,y+.62*r,z,.023,.023],[x-.126*dx,y+.44,z-.126*dz,.029,.03]],5)
 fruit.sweep(0x48862e,3,[[x-.26*dz,y+.23,z+.26*dx,.02,.02],[x-.14*dz,y+.31,z+.14*dx,.113,.094],
  [x-.088*dx,y+.348,z-.088*dz,.021,.024]],5)
}

const palettes=[[0x559a37,0x7ab83a,0xa3ca45],[0x298351,0x419746,0x7fb839],[0x6a9c40,0x8ab544,0xaac749]]
export function sapling(kind:number){
 const stock=builder(),fruit=builder(),peach=kind===2,orange=kind===1
 const height=orange?1.12:peach?1.41:1.62
 stock.sweep(0x985435,0,[[0,0,0,.418,.403],[.024,.215,.02,.352,.341],[-.067,.61,.037,.246,.263],
  [.016,height*.84,-.044,.218,.216],[.082,height+.46,-.084,.136,.136]],12)
 for(let i=0;i<5;i++){
  const x=sin(i*1.256),z=cos(i*1.256)
  stock.sweep(0x85432b,0,[[x*.61,.008,z*.61,.136,.144],[x*.38,.198,z*.38,.164,.157],[0,.626,0,.113,.123]],7)
 }
 function fan(i:number,a:number,reach:number,y:number,w:number,h:number,tier:number){
  const dx=sin(a),dz=cos(a),x=dx*reach,z=dz*reach
  stock.sweep(i%2?0x8a4528:0x9d5934,0,[[.02,height*.77,0,.172,.16],[x*.52-dz*.094,y-.19,z*.54+dx*.094,.116,.13],
   [x,y+.073,z,.089,.084],[x+.18*dx,y+h*.56,z+.18*dz,.056,.056]],7)
  const rows:Row[]=[[.04,.26],[.19,.81],[.43,1],[.76,.79],[.957,.39],[1,.1]].map(([v,k])=>
   [x+dx*w*(.24-.4*v!),y+v!*h,z+dz*w*(.24-.4*v!),k!*w,k!*w*.93])
  stock.sweep(palettes[kind]![tier]!,1,rows,12,a)
  if(i<8){
   const r=(orange?.252:.269)+.021*sin(i*7)
   ripen(fruit,kind,x+dx*w*.96,y-.036,z+dz*w*.96,a,r)
   if(peach&&i%2===0){
    const u=x+dx*w*.87,v=z+dz*w*.84,b=y+h*.67
    for(let k=0;k<5;k++){
     const t=k*PI*.4,l=u+dz*.097*sin(t),m=v-dx*.097*sin(t),p=b+.091*cos(t)
     stock.sweep(0xffc5c2,2,[[l,p-.073,m,.038,.04],[l,p,m,.081,.084],[l,p+.076,m,.034,.033]],4)
    }
    stock.sweep(0xffb23a,2,[[u+dx*.073,b-.052,v+dz*.073,.048,.043],[u+dx*.083,b+.052,v+dz*.083,.045,.04]],6)
   }
  }
 }
 for(let i=0;i<6;i++){
  const a=i*PI/3+.27
  fan(i,a,orange?1.19:1.03,height+.21+(i%2)*.25+.11*sin(3*a),.94,orange?1.26:1.55,i%2)
 }
 if(peach){
  fan(6,1.36,.91,2.825,1.03,1.88,2);fan(7,4.82,1.11,2.986,.963,1.839,2)
 }else{
  fan(6,.63,.775,height+1.03,1.04,orange?1.18:1.65,1)
  fan(7,3.64,.71,height+1.24,1.05,orange?1.26:1.58,2)
  fan(8,5.57,.18,height+1.6,1.12,orange?1.19:1.7,2)
 }
 return {trunk:stock.bake('orchard-stock',true),fruit:fruit.bake('orchard-fruit')}
}
