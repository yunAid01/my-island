import * as T from 'three'
import {plush} from '../../people/idle-life.ts'
import {appendResidentHand} from './resident-hand.ts'
import {combCrown,hairFinish} from './combed-crown.ts'
import type {Neighbor} from '../../../world/residents/roster/neighbors.ts'

export const skin=0xffe6c7
export const paint=plush(new T.MeshStandardMaterial({vertexColors:true,roughness:.83}),'cloth')
export const shoeFinish=plush(new T.MeshStandardMaterial({name:'Soft leather',vertexColors:true,roughness:.54}),'cloth')
export const swimFinish=plush(new T.MeshStandardMaterial({name:'Swim jersey',vertexColors:true,roughness:.65}),'cloth')

// One twill swatch for every garment dye. The neutral margin keeps the
// neck clear of the weave without splitting a resident into more draws.
function twill(){
 const size=128,pixels=new Uint8Array(2*size*size*4)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const stitch=(y===12||y===13||y===41||y===42)&&x%12<8
  const thread=(x+2*y)%7<3?8:0
  const hem=y<10||y>=39&&y<46
  const tone=y>=112?0:stitch?42:hem?18+thread:thread
  pixels.set([255-tone,255-tone,255-Math.round(.84*tone),255],(2*y*size+x)*4)
  // The second half of the same swatch carries Seoyoung's woven checks.
  const band=(u:number)=>u<3?.43:u<6?.19:u===8?.65:0
  const warp=band(x%24),weft=band(y%21),white=warp+weft-warp*weft
  const dark=(x%24>18||y%21>16)?.88:1
  const yarn=(base:number)=>Math.max(0,Math.round((base*dark+(250-base*dark)*white)-thread))
  pixels.set([yarn(56),yarn(169),yarn(98),255],(2*y*size+size+x)*4)
 }
 const map=new T.DataTexture(pixels,2*size,size)
 map.channel=1
 map.colorSpace=T.SRGBColorSpace
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return map
}
export const clothFinish=plush(new T.MeshStandardMaterial({name:'Island twill',vertexColors:true,map:twill(),roughness:.92}),'cloth')
type Ring=[y:number,width:number,depth:number,x?:number,z?:number]
export const tint=(color:number,light:number)=>new T.Color(color).lerp(new T.Color(light<0?0:0xffffff),Math.abs(light)).getHex()

// Bake the differently colored pieces of each rigid part into one indexed mesh.
// Rings run from the bottom to the crown. The seam is behind the character.
export function sculpture(material=paint){
 const positions:number[]=[],colors:number[]=[],indices:number[]=[],uv:number[]=[],clothUV:number[]=[],comb:number[]=[]
 function rings(c:number,rows:Ring[],sides=12,power=1){
  const value=new T.Color(c),first=positions.length/3
  const curve=(n:number)=>Math.sign(n)*Math.abs(n)**power
  for(const [j,[y,w,d,x=0,z=0]] of rows.entries()){
   for(let i=0;i<sides;i++){
    const a=i*2*Math.PI/sides
    const px=x+w*curve(Math.sin(a)),pz=z+d*curve(Math.cos(a))
    positions.push(px,y,pz)
    uv.push(.5+px/1.4,pz<-.15?.98:.5+y/1.4)
    if(material===clothFinish){
     if(c===skin)clothUV.push(.25,.94)
     else clothUV.push(.25+px/1.36,T.MathUtils.clamp((y-.3)*1.44,0,1))
    }
    if(material===hairFinish)comb.push(c===skin||c===0xf7b687?0:1)
    if(material===hairFinish&&c!==skin&&c!==0xf7b687){
     // Curve the sheen over the temples. Bake it in linear light so the
     // glTF performance carries it along with the swaying hair tips.
     const arc=y+.29*px*px-.42
     const shine=.026*Math.exp(-90*arc*arc)*(.84+.16*Math.cos(39*px+6*y))
     const shade=1-.3*T.MathUtils.smoothstep(-y,.06,.9)
     colors.push(value.r*shade+shine,value.g*shade+.91*shine,value.b*shade+.81*shine)
    }else colors.push(value.r,value.g,value.b)
    if(j){
     const l=first+(j-1)*sides+i,r=first+(j-1)*sides+(i+1)%sides
     indices.push(l,r,l+sides,r,r+sides,l+sides)
    }
   }
  }
  const last=first+(rows.length-1)*sides
  for(let i=1;i<sides-1;i++)indices.push(first,first+i+1,first+i,last,last+i,last+i+1)
 }
 function bead(c:number,x:number,y:number,z:number,w:number,h:number,d:number){
  rings(c,[-.97,-.73,-.28,.28,.73,.97].map(u=>[y+u*h,w*Math.sqrt(1-u*u),d*Math.sqrt(1-u*u),x,z]),10)
 }
 function mesh(parent:T.Object3D,name:string){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  if(clothUV.length)geo.setAttribute('uv1',new T.Float32BufferAttribute(clothUV,2))
  if(comb.length)geo.setAttribute('comb',new T.Uint8BufferAttribute(comb,1))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const m=new T.Mesh(geo,material)
  m.castShadow=m.receiveShadow=true
  m.name=name
  parent.add(m)
  return m
 }
 const crown=(style:Neighbor['hair'],dye:number)=>combCrown({positions,colors,indices,uv,comb},style,dye)
 return {rings,bead,mesh,crown,hand:(c:number,side:number,x:number,y:number,z:number,w:number,h:number,d:number)=>appendResidentHand({positions,colors,indices,uv,clothUV:material===clothFinish?clothUV:undefined},c,side,x,y,z,w,h,d)}
}
