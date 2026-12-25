import * as T from 'three'
import {box,oval,group,shape,batch} from './toys.ts'
import type {Watercraft} from '../world/watercraft.js'

const cream=0xfff5dc,teal=0x207c83,deep=0x21485f,wood=0xa96c40,rope=0xe2c78e,gold=0xf3bd4c
const pole=new T.CylinderGeometry(1,1,1,10),torus=new T.TorusGeometry(1,.17,6,20)
function beam(parent:T.Group,color:number,a:T.Vector3,b:T.Vector3,r=.045){
 const mid=a.clone().lerp(b,.5),m=shape(parent,pole,color,mid.x,mid.y,mid.z,r,a.distanceTo(b),r)
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());return m
}
// A flared hull, not a coloured rectangular box: each station is wider
// at the gunwale, follows the bow and closes at the keel.
function hull(parent:T.Group,length:number,width:number,height:number,color:number){
 const outline=[[-.50,-.47],[.50,-.47],[.53,-.17],[.49,.18],[.32,.40],[0,.53],[-.32,.40],[-.49,.18],[-.53,-.17]]
 const verts:number[]=[],indices:number[]=[],n=outline.length
 for(const [y,k] of [[-.25,.57],[.05,.9],[height,1]]){
  for(const [x,z] of outline)verts.push(x!*width*k!,y!,z!*length)
 }
 for(let row=0;row<2;row++)for(let i=0;i<n;i++){
  const j=(i+1)%n,a=row*n+i,b=row*n+j,c=(row+1)*n+i,d=(row+1)*n+j
  indices.push(a,b,c,b,d,c)
 }
 // The deck is inset; the raised rail shows the actual hull edge.
 const centre=verts.length/3;verts.push(0,height,0)
 for(let i=0;i<n;i++)indices.push(centre,2*n+i,2*n+(i+1)%n)
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals()
 const skin=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.72,side:T.DoubleSide}));skin.castShadow=skin.receiveShadow=true;parent.add(skin)
 const rail=outline.map(([x,z])=>new T.Vector3(x!*width,height+.025,z!*length))
 for(let i=0;i<n;i++)beam(parent,cream,rail[i]!,rail[(i+1)%n]!, .055)
}
function seat(parent:T.Group,x:number,y:number,z:number,color:number){
 box(parent,deep,x,y-.17,z,.67,.33,.68)
 box(parent,color,x,y,z,.82,.17,.75)
 box(parent,color,x,y+.27,z-.33,.86,.48,.15)
}
function controls(parent:T.Group,x:number,y:number,z:number){
 box(parent,deep,x,y-.12,z,.64,.35,.39)
 const wheel=shape(parent,torus,cream,x,y+.19,z,.20,.20,.095);wheel.rotation.x=-.48
 for(let i=0;i<3;i++)box(parent,gold,x+(i-1)*.08,y+.09,z+.2,.04,.05,.025)
}
function raft(parent:T.Group){
 for(let i=0;i<5;i++){
  const x=(i-2)*.44,c=i%2?0xb87945:0xd39155
  shape(parent,pole,c,x,-.01,0,.22,3.7,.22).rotation.x=Math.PI/2
  for(const z of [-1.85,1.85])shape(parent,pole,0x945c35,x,-.01,z,.18,.055,.18).rotation.x=Math.PI/2
 }
 for(const z of [-1.27,1.27]){
  box(parent,wood,0,.24,z,2.35,.15,.23)
  for(const x of [-.8,-.36,.36,.8])box(parent,rope,x,.32,z,.10,.065,.30)
 }
 seat(parent,0,.43,-.15,0xd49a4e)
 // Oars mounted at the edge, not floating accessories.
 for(const s of [-1,1]){
  const a=new T.Vector3(s*.75,.36,.1),b=new T.Vector3(s*1.52,-.07,-.76)
  beam(parent,wood,a,b,.055)
  const paddle=box(parent,0xd0a163,s*1.58,-.1,-.90,.26,.09,.58);paddle.rotation.y=-s*.72
  shape(parent,torus,rope,s*1.03,.22,-.08,.13,.13,.06).rotation.y=Math.PI/2
 }
}
function banana(parent:T.Group){
 // Long inflatable centre tube with raised curved ends, two pontoons, seams,
 // grips, and an actual towing craft ahead of the rider.
 oval(parent,0xffce40,0,.18,-1.15,.52,.48,2.12)
 oval(parent,0xffdc5a,0,.45,-3.12,.47,.78,.63).rotation.x=-.38
 oval(parent,0xffdc5a,0,.43,.81,.47,.71,.68).rotation.x=.38
 for(const s of [-1,1]){
  oval(parent,0xf1ab31,s*.67,-.01,-1.15,.30,.34,1.67)
  for(const z of [-2.23,-.7,.36]){
   box(parent,deep,s*.38,.34,z,.12,.13,.15)
   beam(parent,deep,new T.Vector3(s*.28,.43,z-.17),new T.Vector3(s*.39,.53,z+.12),.048)
  }
 }
 for(const z of [-2.4,-1.12,.1])box(parent,0x267984,0,.54,z,.60,.078,.33)
 const tow=group(parent,0,0,3.6)
 hull(tow,2.8,1.35,.27,teal)
 box(tow,cream,0,.39,-.48,.82,.28,.74)
 controls(tow,0,.59,.25)
 // A miniature gull pilot actually sits behind the tow helm. Its cap,
 // beak and contrasting life jacket remain readable at this distance.
 oval(tow,deep,0,.61,-.40,.22,.34,.18)
 oval(tow,cream,0,.96,-.39,.25,.25,.21)
 oval(tow,gold,0,.91,-.18,.12,.055,.13)
 for(const s of [-1,1]){oval(tow,deep,s*.10,.99,-.202,.037,.043,.019);oval(tow,teal,s*.20,.68,-.35,.075,.17,.11)}
 box(tow,gold,0,.67,-.22,.30,.25,.055)
 oval(tow,teal,0,1.15,-.39,.27,.07,.22)
 box(tow,teal,0,1.12,-.19,.29,.035,.18)
 // Rope follows the tow eyes; nothing hangs disconnected.
 beam(parent,rope,new T.Vector3(0,.27,1.42),new T.Vector3(0,.26,2.25),.035)
}
function motorboat(parent:T.Group){
 hull(parent,4.45,2.2,.38,0x37969b)
 box(parent,cream,0,.43,-.82,1.61,.11,1.46)
 seat(parent,0,.67,-.45,0xf6b65e)
 controls(parent,0,.82,.38)
 const wind=box(parent,0x9dd9e6,0,.78,.74,1.62,.50,.075);wind.rotation.x=-.29
 beam(parent,deep,new T.Vector3(-.79,.53,.82),new T.Vector3(.79,.53,.82),.045)
 box(parent,deep,0,.28,-2.31,.52,.63,.38)
 shape(parent,pole,deep,0,-.15,-2.48,.10,.54,.10)
 oval(parent,gold,0,-.34,-2.48,.22,.08,.15)
 for(const s of [-1,1]){
  box(parent,0xf6b65e,s*.9,.4,1.31,.30,.11,.85)
  oval(parent,deep,s*.94,.45,-1.22,.16,.14,.29)
 }
}
function yacht(parent:T.Group){
 hull(parent,6.4,3.0,.48,0x4f9ab7)
 box(parent,0xdac296,0,.51,-.15,2.2,.10,4.15)
 for(let i=-4;i<=4;i++)box(parent,0xcaa873,i*.235,.57,-.14,.018,.011,4.05)
 box(parent,cream,0,.85,-.89,1.91,.61,1.91)
 box(parent,deep,0,1.06,-.05,1.53,.29,.075)
 for(const s of [-1,1]){
  box(parent,0x90d3e0,s*.96,.91,-.85,.035,.35,1.28)
  box(parent,cream,s*.971,.91,-.85,.055,.37,.065)
 }
 box(parent,cream,0,1.24,-.87,2.04,.16,1.92)
 seat(parent,0,.8,1.05,0xf7b956)
 controls(parent,0,1.0,1.84)
 for(const s of [-1,1]){
  for(const z of [-2.5,-1.55,.85,1.83])beam(parent,cream,new T.Vector3(s*1.34,.52,z),new T.Vector3(s*1.34,1.0,z),.035)
  for(const [a,b] of [[-2.5,-1.55],[.85,1.83]])beam(parent,cream,new T.Vector3(s*1.34,1,a!),new T.Vector3(s*1.34,1,b!),.035)
 }
 beam(parent,deep,new T.Vector3(0,1.32,-.85),new T.Vector3(0,2.24,-.85),.043)
 box(parent,teal,.20,2.15,-.85,.42,.25,.045)
 oval(parent,gold,0,1.43,-.85,.10)
}
export function watercraftModel(id:Watercraft){
 const root=new T.Group();root.name='watercraft-'+id
 const build=group(root)
 const designs={raft,banana,motorboat,yacht};designs[id](build)
 batch(build)
 // Rider root uses the seated skeleton (hip .4 above root). Match the seat
 // top and keep feet above the deck or the soft flotation tubes.
 const seatPosition:Record<Watercraft,[number,number,number]>={
  raft:[0,.13,-.15],banana:[0,.23,-1.12],motorboat:[0,.36,-.45],yacht:[0,.49,1.05]
 }
 return {root,seat:new T.Vector3(...seatPosition[id])}
}
