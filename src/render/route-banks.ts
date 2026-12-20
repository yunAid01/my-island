import * as T from 'three'
import type {Region} from '../world/terrain.ts'
import {edge,profile,phase} from '../world/route-land.ts'
import {shape,group,batch} from './toys.ts'
import {carve} from './carvings.ts'

const ramps={
 lava:[0x372e45,0x633846,0xbc5538,0xffc150],
 ice:[0x377aa5,0x70cee1,0xc6faff,0xf7ffff],
 sky:[0x94aed8,0xcdddf4,0xfff7ef,0xffffff],
 amazon:[0xcfa760,0x327857,0x195347,0x679773],
 desert:[0xe4ac61,0xe78b44,0xffc768,0xffe1a3],
 deep:[0x154866,0x155878,0x293e69,0x36a1aa],
 squirrel:[0xd89558,0x946337,0xca7830,0xeead49],
 home:[0xffce7c,0x749944,0x487a51,0x7ca857]
} as const
const rock=new T.DodecahedronGeometry(1,0)
const trunk=new T.CylinderGeometry(.09,.22,1,7)
const shard=new T.CylinderGeometry(.58,1,1,5)
export function banks(parent:T.Group,id:Region,haze:number){
 const props=group(parent)
 const palette=ramps[id].map(c=>new T.Color(c))
 let seed=Math.floor(phase[id]*721)+342
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 for(const side of [-1,1]){
  const xyz:number[]=[],faces:number[]=[],rgb:number[]=[]
  const n=48
  for(let i=0;i<=180;i++){
   const x=i*1.5-76
   for(let j=0;j<=n;j++){
    const d=j*1.5,z=side*(edge(id,x,side)+d)
    const margin=Math.min(i,180-i,n-j)
    const y=profile(id,x,d,side)-Math.max(0,7-margin)*4.5
    xyz.push(x,y,z)
    const k=i*(n+1)+j
    if(i&&j){
     const a=k-n-2
     if(side>0)faces.push(a,a+1,k,a,k,k-1)
     else faces.push(a,k,a+1,a,k-1,k)
    }
    const slope=profile(id,x+.8,d,side)-y
    let level=Math.min(2.99,Math.max(0,.45+y*.19+slope*.4+random()*.23))
    if(id==='deep'||id==='sky')level=Math.min(2.99,Math.max(0,1.1+j*.036+slope*.14+.12*random()))
    if(id==='lava')level=y>21?2.99:Math.min(1.7,Math.max(0,.47+slope*.69+random()*.31))
    const m=Math.floor(level),tint=palette[m]!.clone().lerp(palette[m+1]!,level-m)
    rgb.push(tint.r,tint.g,tint.b)
    if(x< -40||x>166||j<4||j>22||random()>(id==='amazon'?.19:.061))continue
    const h=1.6+random()*4.5
    if(id==='amazon'||id==='squirrel'){
     const jungle=id==='amazon'
     shape(props,trunk,0x593926,x,y+h*.41,z,1,h*1.25,1)
     for(let b=0;b<3;b++){
      const shade=(jungle?[0x124939,0x227255,0x61a33b]:[0x9e3828,0xde5720,0xffaf22])[b]!
      shape(props,rock,shade,x+(b-1)*h*.21,y+h*(b===1?1.19:.93),z+.39*b,h*.47,h*(jungle?.43:.67),h*.51)
     }
     if(jungle&&j<10)for(let r=0;r<6;r++){
      const frond=carve('leaf',props,0x8abb41,x,y+h*1.39,z,.44,h*.49,.21)
      frond.rotation.set(.96,r*1.047,.19,'YXZ')
     }
    }else if(id==='deep'){
     const c=[0xec7968,0xa37de9,0x50e6c5][i%3]!
     for(let b=-2;b<=2;b++){
      const stalk=carve('crest',props,c,x+b*.35,y+h*.29,z,.36,h*(.31+random()*.3),.34)
      stalk.rotation.z=-b*.29
     }
    }else if(id==='sky'){
     if(j<10&&random()<.36){
      const lift=y+8+random()*6
      shape(props,shard,0x93757e,x,lift,z,2.7,h,2.7).rotation.z=Math.PI
      shape(props,rock,0x68b687,x,lift+h*.43,z,3.19,.86,3.29)
      shape(props,rock,0xffe9c1,x,lift+h*.46+.75,z,1.09,1.65,1.32)
     }
    }else if(id==='ice'){
     shape(props,shard,0x92e8ff,x,y+h*.21,z,1,h,1.13).rotation.z=.47-random()*.9
    }else if(id==='lava'){
     shape(props,shard,0x362637,x,y+h*.17,z,1.41,h,1.38)
     if(random()<.39)carve('flame',props,0xff782e,x,y+h*.67,z,.6,h*.39,.6)
    }else if(id==='desert'&&j>12&&random()<.26){
     for(let b=0;b<3;b++)shape(props,shard,b===1?0xb45732:0xc77042,x,y+h*(.25+b*.44),z,3-b*.48,h*(b===0?1.4:.6),2.53-b*.41)
    }
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(faces);geo.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:id==='ice'||id==='lava'})
  const terrain=new T.Mesh(geo,mat)
  terrain.name='shore-'+side
  parent.add(terrain)
 }
 batch(props)
 // Shared prop materials also live on actors. Keep atmospheric scatter local to this route.
 const coatings=new Map<T.Material,T.Material>()
 parent.traverse(node=>{
  if(!(node instanceof T.Mesh))return
  const base=node.material as T.Material
  let mat=coatings.get(base)
  if(!mat){
   mat=base.clone()
   mat.onBeforeCompile=shader=>{
    shader.uniforms.routeMist={value:new T.Color(haze)}
    shader.uniforms.mistRange={value:new T.Vector2(id==='deep'?6:11,id==='deep'?43:72)}
    shader.fragmentShader='uniform vec3 routeMist;uniform vec2 mistRange;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     float bankFog=smoothstep(mistRange.x,mistRange.y,length(vViewPosition));
     outgoingLight=mix(outgoingLight,routeMist,bankFog);
     #include <opaque_fragment>
    `)
   }
   coatings.set(base,mat)
  }
  node.material=mat
 })
}
