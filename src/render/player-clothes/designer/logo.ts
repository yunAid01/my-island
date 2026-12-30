import * as T from 'three'
import {dkrcMonoTexture} from '../../plaza/dkrc-mono-texture.ts'
import {bend,softTorso} from '../../parts/soft-body.ts'
import type {DesignerOutfit} from '../../../world/wardrobe/designer-clothes.ts'
// Use the exact supplied silhouette: the mono asset's white coverage becomes
// alpha. No black decal block, no new font, no back print or mirrored mapping.
const width=.49,height=width*394/832
let geometry:T.BufferGeometry|undefined,material:T.MeshStandardMaterial|undefined
export function designerLogo(o:DesignerOutfit){
 if(o.designer!=='runner')return undefined
 if(!geometry){
  geometry=new T.PlaneGeometry(width,height,16,6)
  const p=geometry.getAttribute('position')
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setXYZ(i,x,.637+y,.361-.018*(x/(width/2))**2)}
  geometry.computeVertexNormals();bend(geometry,softTorso)
 }
 if(!material){const map=dkrcMonoTexture();material=new T.MeshStandardMaterial({color:0xfff8eb,alphaMap:map,transparent:true,alphaTest:.18,opacity:map?1:0,depthWrite:false,roughness:.93,side:T.FrontSide,polygonOffset:true,polygonOffsetFactor:-2})}
 const print=new T.Mesh(geometry,material);print.name='designer-dkrc-original-logo';print.renderOrder=2
 return print
}

let ready:Promise<boolean>|undefined
export function designerLogoReady(){
 if(ready)return ready
 const map=dkrcMonoTexture()
 if(!map)return Promise.resolve(false)
 return ready=new Promise(resolve=>{
  const start=performance.now()
  const check=()=>{
   if(map.image?.complete&&map.image.naturalWidth>0)return resolve(true)
   if(performance.now()-start>=1500)return resolve(false)
   requestAnimationFrame(check)
  }
  check()
 })
}
