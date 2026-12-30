import * as T from 'three'
import {tintGeometry} from '../parts/finishes.ts'
import {petForms} from './pet-forms.ts'
import type {Kind} from '../people/portrait.ts'

// The studio exports 32 vertices per latitude. Split UVs at the nape
// while preserving the smooth Blender surface normals.
export function unwrap(kind:Kind){
 const source=petForms[kind]
 const mesh=source.toNonIndexed()
 const uv:number[]=[]
 for(let i=0;i<source.index!.count;i+=3){
  const ids=[0,1,2].map(j=>source.index!.getX(i+j))
  const cap=ids.every(v=>Math.floor(v/32)===Math.floor(ids[0]!/32))
  const us=ids.map(v=>((v+8)%32)/32)
  ids.forEach((v,j)=>{
   let u=us[j]!
   if(cap)u=.01
   else if(u===0&&us.includes(31/32))u=1
   uv.push(u,.5+source.attributes.position!.getY(v)/.96)
  })
 }
 mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 return tintGeometry(mesh,'fur')
}

// The ink is applied afterwards. The same strokes stay fixed on the
// coat in both eye poses, with short scallops for the curly puppy.
export function groom(c:CanvasRenderingContext2D,kind:Kind){
 c.save()
 const curl=kind==='curl'
 for(let layer=0;layer<2;layer++){
  c.beginPath()
  for(let j=0;j<900;j++){
   const i=j+layer*900
   const x=6+1012*(i*.618034%1),y=9+352*(i*.754878%1)
   if(Math.abs(x-512)<121&&y>126&&y<266)continue
   const lean=4*Math.sin((x-512)*Math.PI/512)
   c.moveTo(x,y)
   if(curl)c.quadraticCurveTo(x+3,y+7,x+8,y+1)
   else c.quadraticCurveTo(x+lean,y+2,x+lean*.74,y+4+i%5)
  }
  c.lineWidth=curl?3.1:2.2
  c.strokeStyle=layer?'#fffdf243':'#60354223'
  c.stroke()
 }
 c.restore()
}
