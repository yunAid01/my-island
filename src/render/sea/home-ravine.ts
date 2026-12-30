import * as T from 'three'
import {softNormals} from '../plants/woodland.ts'
import {homeHeight} from '../../world/homes/home.ts'

const lip=(x:number)=>-10.14+.32*x+.033*Math.sin(x*10)

// Hand-placed ledges support the stream where the natural cliff bends away
// from it. Ring outlines fracture differently through each layer.
export function ravine(parent:T.Object3D){
 const xyz:number[]=[],rgb:number[]=[],faces:number[]=[]
 let state=741
 const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 function vertex(x:number,y:number,z:number,c:number,shade:number){
  const index=xyz.length/3
  xyz.push(x,y,z)
  new T.Color(c).multiplyScalar(shade).toArray(rgb,rgb.length)
  return index
 }
 function plants(x:number,y:number,z:number,size:number){
  for(let i=0;i<13;i++){
   const a=i*2.4,b=.13+.15*rnd(),u=Math.cos(a)*size,v=Math.sin(a)*size
   const h=(.16+rnd()*.314)*size,t=i%3===0?0x4b9a45:i%3===1?0x7cbb4d:0x227451
   const root=vertex(x,y-.06,z,0x215d44,.79)
   const tip=vertex(x+u*b,y+h*.62,z+v*b,0xc9dc6f,1)
   const rib=vertex(x+u*b*.5,y+h*.77,z+v*b*.5,t,1.18)
   for(const s of [-1,1]){
    const edge=vertex(x+u*b*.48+s*v*.051,y+h*.51,z+v*b*.48-s*u*.051,t,s===1?.83:1.04)
    faces.push(root,rib,edge,edge,rib,tip)
   }
  }
 }
 function rock(x:number,z:number,w:number,d:number,base:number,top:number,moss=false){
  const n=8,first=xyz.length/3,tilt=(rnd()-.5)*.12
  // A bedrock outcrop continues below the meadow instead of hovering.
  const foot=Math.min(base,homeHeight(x,z)-.075)
  const c=[0x918279,0x807b76,0x958375,0x827878,0x8a817b][Math.floor(rnd()*5)]!
  const corners=Array.from({length:n},(_,i)=>{
   const a=(i+.25+.39*rnd())*Math.PI*2/n
   return [Math.sin(a)*(.96+.08*rnd()),Math.cos(a)*(.93+.13*rnd())] as const
  })
  const green=rnd()<.4?0x6e9351:0x809b5e
  const rings=[[0,.84,.58],[.15,.95,.76],[.69,.957,.91],[.91,.91,1.12],[1,.75,1.16]] as const
  for(const [j,[f,r,k]] of rings.entries()){
   for(const [i,[u,v]] of corners.entries()){
    const radial=r*(.982+.058*rnd())
    const y=foot+(top-foot)*f+.039*u+.026*rnd()
    const moist=1-T.MathUtils.smoothstep(Math.abs(x+w*u*radial),.99,1.65)
    const wet=.79+.21*T.MathUtils.smoothstep(y,.15,.57)
    const patch=moss&&j===4&&Math.sin(i*2.8+x*9+z*4)>.02
    const id=vertex(x+w*(u*radial+tilt*f),y,
     z+d*v*radial,patch?green:c,k*(.88+.19*rnd())*wet*(1-.14*moist)*
     (.92+.12*Math.sin(y*9+u*2+v)))
    if(j){
     const next=i===n-1?id-n+1:id+1
     faces.push(id-n,next-n,id,next-n,next,id)
    }
   }
  }
  const center=vertex(x,top+.057,z,moss?green:c,1.02)
  for(let j=0;j<n;j++)faces.push(center,first+4*n+j,first+4*n+(j+1)%n)
  if(moss&&w>.14)plants(x,top+.032,z,Math.min(w*2,.96))
 }
 // Slabs behind both stair steps. Water runs in front of their beveled rims.
 for(let j=-2;j<=2;j++){
  const x=.445*j
  rock(x,lip(x)-.521,.404,.658,-.14,2.469+.126*x)
  rock(x,-12.19,.453,.76,2.03,2.484+.124*x)
 }
 for(const s of [-1,1]){
  for(let i=0;i<6;i++){
   const x=s*(1.318+.084*Math.sin(i*2.41)),z=lip(x)-.27-i*.74
   const h=homeHeight(x,z)
   rock(x,z,.426,.571,i===0?.09:Math.min(1.81,h-.496),Math.max(h+.34,2.76)+.22*rnd(),i%2===0)
  }
  const edge=lip(s*1.16)
  for(let i=0;i<4;i++){
   // Recess the east ledges behind the mine frame, preserving the wet lip.
   const inset=s<0?0:[0,.6,.51,.15][i]!
   const x=s*(1.34+.403*i),z=edge+.596-.292*i-inset
   const y=1.33+.5*i+.49*rnd()
   rock(x,z,.455,.398,-.19,y-.6)
   rock(x,z-.184,.468,.414,y-.78,y,i%2===0)
   rock(x,z-.538,.42,.516,1.057,2.75+.38*rnd(),i!==1)
   const shoulder=s>0&&i===0
   rock(x+s*(shoulder?.075:.227),z+(shoulder?-.14:.223),.404,.328,-.12,.33+.96*rnd(),i%2===1)
  }
  for(let i=0;i<8;i++){
   const a=.04+i*.169
   rock(s*1.352*Math.cos(a),-9.21+.802*Math.sin(a),.106+.092*rnd(),.103+.03*rnd(),-.067,.164+.16*rnd(),i===2||i===5)
  }
 }
 rock(.521,-10.145,.19,.398,.11,2.737,true)
 rock(.526,-9.733,.194,.235,.06,1.42)
 rock(.471,-9.608,.152,.217,-.05,.722,true)
 rock(-.978,-9.688,.312,.289,-.05,.459,true)
 rock(.948,-9.245,.247,.16,-.071,.48)
 rock(-1.14,-9.412,.209,.197,-.082,.34)
 rock(.499,-12.73,.221,.673,2.094,3.51,true)
 rock(.512,-13.239,.18,.48,2.344,4.445)
 rock(-1.224,-12.247,.355,.651,1.903,3.78)
 rock(-.439,-8.456,.174,.139,-.076,.235)
 rock(.533,-8.425,.18,.142,-.073,.151)
 rock(-1.786,-12.849,.681,.561,1.716,3.546,true)
 rock(1.788,-12.203,.637,.653,1.654,4.031,true)
 rock(2.247,-12.459,.578,.488,2.116,3.47)
 rock(-1.315,-13.714,.682,.414,3.024,4.238)
 rock(-.399,-14.18,.647,.465,3.869,4.751,true)
 rock(.62,-14.12,.682,.565,3.81,4.942,true)
 rock(1.438,-13.87,.626,.479,3.96,4.789)
 // Low wet stones stitch the jagged rim into the grass.
 for(let i=0;i<23;i++){
  const a=i*.286,u=Math.sin(a),v=Math.cos(a)
  if(v<0||Math.abs(u)<.41)continue
  rock(u*1.407,-9.189+v*.838,.051+.116*rnd(),.074+.054*rnd(),-.046,.133+.081*rnd())
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(faces)
 // Split the sediment faces, sharing normals across small folds only.
 const shaped=softNormals(geo.toNonIndexed(),.89)
 geo.dispose()
 shaped.setIndex(Array.from({length:shaped.attributes.position!.count},(_,i)=>i))
 const mat=new T.MeshStandardMaterial({
  vertexColors:true,roughness:.91,side:T.DoubleSide,shadowSide:T.BackSide
 })
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 bedrock;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nbedrock=position;')
  shader.fragmentShader='varying vec3 bedrock;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float strata=bedrock.y*19.+sin(bedrock.x*4.8+bedrock.z*2.7)*1.3+bedrock.x*1.6;
   float seam=smoothstep(.72,.98,sin(strata));
   float chip=.5+.5*sin(17.*bedrock.x+25.*bedrock.y)*sin(19.*bedrock.z-16.*bedrock.y);
   diffuseColor.rgb*=1.-seam*(.045+.11*chip)+.048*chip;
  `)
 }
 const m=new T.Mesh(shaped,mat)
 m.name='falls-banks';m.castShadow=m.receiveShadow=true
 parent.add(m)
}
