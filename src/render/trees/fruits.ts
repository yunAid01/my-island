import * as T from 'three'
import {bark,sculptor,type Blob,type Foliage,type Sculptor} from './sculpt.ts'

const {sin,cos,PI}=Math
// One row per entry of `fruitTrees`: how the tree stands and how its fruit is
// turned. A profile is [height, radius] from the blossom end to the stalk.
type Look={trunk:number,wood:number,wide:number,tall:number,leaf:Foliage,skin:readonly [number,number],size:number,profile:readonly (readonly [number,number])[],pair?:boolean,cap?:number,bloom?:number}
const round=[[-.92,.3],[-.62,.79],[-.02,1],[.52,.87],[.84,.45],[.74,.1]] as const
const looks:readonly Look[]=[
 {trunk:1.75,wood:0x8a5238,wide:1.5,tall:1,skin:[0xb81c1c,0xff5038],size:.3,profile:[[-.86,.4],[-.62,.76],[.02,1],[.55,1],[.86,.66],[.66,.1]],
  leaf:{low:0x2f7d34,mid:0x62b03b,high:0xb4dc58,leaf:.66,wide:.8,density:1.2,point:.4}},
 {trunk:1.2,wood:0x7f5a3a,wide:1.56,tall:.82,skin:[0xf07d0a,0xffb02e],size:.28,profile:[[-.76,.4],[-.5,.82],[0,1],[.46,.86],[.74,.4],[.66,.1]],
  leaf:{low:0x1d6a45,mid:0x379a4c,high:0x86c64c,leaf:.6,wide:.7,density:1.2,point:.3}},
 {trunk:1.55,wood:0x93583f,wide:1.5,tall:1.02,skin:[0xff8f7a,0xffd99a],size:.3,profile:[[-1.05,.06],[-.74,.56],[-.14,.97],[.42,1],[.86,.6],[.7,.1]],bloom:0xffb9c4,
  leaf:{low:0x4d8a3a,mid:0x88b848,high:0xcfdf70,leaf:.76,wide:.5,density:1.35,point:.2}},
 {trunk:1.9,wood:0x7d5b45,wide:1.36,tall:1.22,skin:[0xd9a63a,0xf4dc78],size:.32,profile:[[-.9,.36],[-.66,.8],[-.24,.98],[.3,.7],[.78,.42],[1.02,.26],[1,.06]],
  leaf:{low:0x33703c,mid:0x6ea548,high:0xb7cf67,leaf:.62,wide:.76,density:1.2,point:.36}},
 {trunk:1.8,wood:0x8d4a43,wide:1.52,tall:1.1,skin:[0xa80f2c,0xf0384a],size:.17,profile:round,pair:true,
  leaf:{low:0x2b6f45,mid:0x57a04a,high:0xa3cf5e,leaf:.7,wide:.62,density:1.3,point:.28}},
 {trunk:1.95,wood:0x6b5246,wide:1.55,tall:.98,skin:[0xe8590f,0xff9130],size:.31,profile:[[-.6,.56],[-.42,.9],[.04,1],[.42,.9],[.6,.6],[.54,.1]],cap:0x7d8f45,
  leaf:{low:0x8a5a24,mid:0xc98a2e,high:0xf0bf4e,leaf:.78,wide:.8,density:1.15,point:.4}},
 {trunk:1.35,wood:0x8b6a48,wide:1.42,tall:1.08,skin:[0xeebf12,0xffee62],size:.27,profile:[[-1.3,.1],[-1.02,.32],[-.58,.8],[0,1],[.58,.8],[.98,.34],[1.08,.1]],
  leaf:{low:0x2f7a3e,mid:0x5fae44,high:0xbfe05a,leaf:.62,wide:.58,density:1.3,point:.28}},
 {trunk:1.7,wood:0x6f4a48,wide:1.48,tall:.96,skin:[0x4a2070,0x9250b4],size:.26,profile:[[-1.02,.16],[-.72,.66],[-.04,1],[.52,.86],[.9,.44],[.82,.1]],
  leaf:{low:0x5a2c40,mid:0x8d4358,high:0xc9777a,leaf:.62,wide:.74,density:1.2,point:.36}}
]
export const fruitTreeCount=looks.length

function ripe(s:Sculptor,k:Look,x:number,y:number,z:number,a:number,r:number,sides=9){
 const [deep,light]=k.skin.map(c=>new T.Color(c)) as [T.Color,T.Color],tint=new T.Color()
 s.limb(k.profile.map(([h,w])=>[x,y+h*r,z,w*r] as const),sides,(t,w)=>[tint.lerpColors(deep,light,Math.min(1,.15+t*.6+.35*Math.max(0,sin(w+a)))),1],3)
 const seat=y+k.profile.at(-1)![0]*r
 if(k.cap){
  const leaf=new T.Color(k.cap),o=new T.Vector3(x,seat+.02,z),up=new T.Vector3(0,1,0),out=new T.Vector3()
  for(let i=0;i<4;i++){out.set(sin(i*PI/2+a),-.12,cos(i*PI/2+a)).normalize();s.blade(o,up,out,r*.78,r*.62,leaf,1,{lift:.16,p:3})}
 }
 return seat
}
const stalk=new T.Color(0x6b4526)
function bear(s:Sculptor,k:Look,blobs:readonly Blob[]){
 const top=k.trunk+.55,spots:[number,number][]=[]
 for(let i=0;i<7;i++)spots.push([i*2*PI/7+.2,top+.12*sin(i*5)])
 for(let i=0;i<4;i++)spots.push([i*PI/2+.75,top+1.05*k.tall+.1*cos(i*4)])
 for(const [a,y] of spots){
  // The stalk starts within the leaves and the fruit hangs clear of them.
  const d=s.edge(blobs,a,y+.12)
  if(!d)continue
  const root=[sin(a)*(d-.14),y+.2,cos(a)*(d-.14)] as const
  const hang=(u:number,v:number,drop:number)=>{
   const seat=ripe(s,k,u,y-drop,v,a,k.size)
   s.limb([[root[0],root[1],root[2],.034],[(root[0]+u)/2,(root[1]+seat)/2+.05,(root[2]+v)/2,.026],[u,seat-.04,v,.026]],5,()=>[stalk,1],3)
  }
  const x=sin(a)*(d+k.size*.45),z=cos(a)*(d+k.size*.45)
  if(k.pair){const w=k.size*1.12;hang(x+cos(a)*w,z-sin(a)*w,.2);hang(x-cos(a)*w,z+sin(a)*w,.32)}
  else hang(x,z,k.size*(k.profile.at(-1)![0]>1?1.1:.72))
 }
}
type Grown={full:T.BufferGeometry,bare:T.BufferGeometry,fruit:T.BufferGeometry}
const cache=new Map<number,Grown>()
const share=(g:T.BufferGeometry,name:string,index:number[])=>{
 const out=new T.BufferGeometry();out.name=name
 for(const [key,value] of Object.entries(g.attributes))out.setAttribute(key,value)
 out.setIndex(index);out.boundingBox=g.boundingBox;out.boundingSphere=g.boundingSphere
 return out
}
// The same vertices three ways: in fruit, picked, and the fruit alone.
export function fruitTree(kind:number):Grown{
 const known=cache.get(kind)
 if(known)return known
 const k=looks[kind%looks.length]!,s=sculptor(1201+97*kind),b=bark(k.wood),h=k.trunk,w=k.wide
 s.limb([[0,-.16,0,.46],[0,.08,0,.4],[.02,.34,0,.29],[.05,h*.6,.03,.23],[-.02,h+.35,0,.19],[0,h+1.3,0,.1]],12,b,0,.5)
 for(let i=0;i<5;i++){
  const a=i*2*PI/5+.4
  s.limb([[0,h*.72,0,.14],[sin(a)*w*.4,h+.1,cos(a)*w*.4,.11],[sin(a)*w*.8,h+.75,cos(a)*w*.8,.06]],7,b)
 }
 const blobs:Blob[]=[[0,h+1.86*k.tall,0,w*.86,.95*k.tall]]
 for(let i=0;i<5;i++){const a=i*2*PI/5+.2;blobs.push([sin(a)*w*.72,h+.85+.16*sin(i*3),cos(a)*w*.72,w*.7,.82*k.tall])}
 for(let i=0;i<3;i++){const a=i*2*PI/3+.9;blobs.push([sin(a)*w*.5,h+1.42*k.tall+.1*i,cos(a)*w*.5,w*.62,.72*k.tall])}
 s.crown(blobs,k.leaf)
 if(k.bloom){
  const c=new T.Color(k.bloom),o=new T.Vector3(),out=new T.Vector3(),along=new T.Vector3()
  for(let i=0;i<9;i++){
   const a=i*2.4+.5,y=h+1.05+.13*i,d=s.edge(blobs,a,y);if(!d)continue
   out.set(sin(a),.35,cos(a)).normalize();o.set(sin(a)*(d+.05),y+.1,cos(a)*(d+.05))
   for(let j=0;j<5;j++){const t=j*2*PI/5;along.set(cos(a)*cos(t)-sin(a)*.35*sin(t),sin(t),-sin(a)*cos(t)-cos(a)*.35*sin(t)).normalize();s.blade(o,out,along,.15,.14,c,1.05,{lift:.12})}
  }
 }
 const cut=s.mark();bear(s,k,blobs)
 const full=s.bake('tree-fruit-'+kind),index=Array.from(full.index!.array)
 const grown={full,bare:share(full,full.name+'-picked',index.slice(0,cut)),fruit:share(full,full.name+'-only',index.slice(cut))}
 cache.set(kind,grown)
 return grown
}
// One fruit in the hand: about .36 m across, with its stalk and a leaf.
const pieces=new Map<number,T.BufferGeometry>()
const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.55,side:T.DoubleSide})
export function pickedFruit(parent:T.Object3D,kind:number){
 let g=pieces.get(kind)
 if(!g){
  const k=looks[kind]!,s=sculptor(71+kind),r=k.pair?.13:.175,up=new T.Vector3(0,1,0)
  for(const x of k.pair?[-.12,.12]:[0]){
   const seat=ripe(s,k,x,0,0,0,r,18)
   s.limb(k.pair?[[x,seat-.03,0,.014],[x*.45,seat+.13,0,.012],[0,seat+.2,0,.013]]:[[0,seat-.04,0,.02],[-.02,seat+.1,0,.014]],6,()=>[stalk,1],3)
   if(!k.cap&&(x>=0))s.blade(new T.Vector3(0,seat+(k.pair?.19:.02),0),up,new T.Vector3(.95,.3,.1).normalize(),.2,.12,new T.Color(k.leaf.mid),1.1,{p:3})
  }
  pieces.set(kind,g=s.bake('picked-fruit-'+kind))
 }
 const mesh=new T.Mesh(g,skin);mesh.castShadow=true;parent.add(mesh)
 return mesh
}
