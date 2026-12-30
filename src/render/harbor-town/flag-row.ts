import * as T from 'three'
import {harbor} from '../../world/harbor/harbor.ts'
import {ids,type Region} from '../../world/land/terrain.ts'
import {flutter} from '../../world/land/view.ts'
import {joiner} from '../parts/house-kit.ts'
import {cloths,drawFlag,flagSize} from '../land/island-flags.ts'
import {duskLevel} from '../parts/window-glow.ts'
import {brass,stone,turned} from './masonry.ts'

const wide=1.74,high=wide*flagSize[1]/flagSize[0],top=4.02,columns=9,rows=6,scale=.6
// The eight islands in voyage order, near to far, left and right in turn. The
// masts stand between the pier lamps.
const along=[18.4,24.6,32.8,38.9]
export const flagPoles=ids.slice(1).map((id,i)=>({id,side:i%2?1:-1,x:(i%2?1:-1)*2.02,z:harbor('home',0).start+along[i>>1]!}))
function atlas(){
 if(typeof document==='undefined')return null
 const canvas=document.createElement('canvas'),[w,h]=flagSize
 canvas.width=w*4*scale;canvas.height=h*2*scale
 const c=canvas.getContext('2d')!
 c.scale(scale,scale)
 flagPoles.forEach(({id},i)=>{c.save();c.translate(i%4*w,(i>>2)*h);c.beginPath();c.rect(0,0,w,h);c.clip();drawFlag(c,id);c.restore()})
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
// All eight cloths share one picture and one mesh, so the row is a single draw.
export function flagRow(parent:T.Object3D){
 const k=joiner(991),each=(columns+1)*(rows+1),at=new Float32Array(each*8*3),uv=new Float32Array(each*8*2),faces:number[]=[]
 const spots:{id:Region,x:number,z:number,side:number,u:number,v:number}[]=[]
 flagPoles.forEach(({id,side,x,z},f)=>{
  k.box(stone.white,x,-.42,z,.5,1.5,.5);k.box(Number(cloths[id].dye.replace('#','0x')),x,.36,z,.58,.1,.58)
  k.pole(0x365368,x,2.35,z,.055,3.95);turned(k,brass,x,4.28,z,[[.05,0],[.12,.05],[.15,.15],[.1,.26],[.04,.32],[.03,.42],[0,.56]],12)
  k.pole(brass,x+side*(wide/2+.05),top+.06,z,.032,wide+.2,{rz:Math.PI/2});k.ball(brass,x+side*(wide+.17),top+.06,z,.07)
  for(let r=0;r<=rows;r++)for(let c=0;c<=columns;c++){
   const n=f*each+r*(columns+1)+c,u=c/columns,v=r/rows,l=side>0?u:1-u
   uv[n*2]=(f%4+.004+l*.992)/4;uv[n*2+1]=1-((f>>2)+.004+v*.992)/2
   spots.push({id,x:x+side*(.08+u*wide),z,side,u,v})
   if(r&&c){const a=n-columns-2,b=a+1,d=n-1;if(side>0)faces.push(a,d,b,b,d,n);else faces.push(a,b,d,b,n,d)}
  }
 })
 const poles=k.bake('flag-poles');parent.add(poles)
 const g=new T.BufferGeometry(),position=new T.BufferAttribute(at,3);position.setUsage(T.DynamicDrawUsage)
 g.setAttribute('position',position);g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(faces)
 const material=new T.MeshBasicMaterial({map:atlas(),side:T.DoubleSide}),mesh=new T.Mesh(g,material)
 mesh.name='island-flags';mesh.frustumCulled=false;parent.add(mesh)
 const tick=(t:number)=>{
  // Hung from a yard along the top edge, so the cloth swings from there.
  spots.forEach(({id,x,z,side,u,v},i)=>{const wave=flutter(id,.25+.75*u,v,t),loose=v*v;position.setXYZ(i,x+side*.05*wave.rise*loose,top-v*high,z+.62*wave.depth*loose)})
  position.needsUpdate=true;material.color.setScalar(1-.42*duskLevel.value)
 }
 tick(0)
 return tick
}
