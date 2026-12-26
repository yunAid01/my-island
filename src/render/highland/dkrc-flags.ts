import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {highlandLevel,northGuardConnectorPaths} from '../../world/homestead/highland.ts'
import type {Joiner} from '../house-kit.ts'
import {dkrcBannerAspect,dkrcBannerMaterial,tickDkrcBanner} from '../dkrc-banner.ts'
const brass=0xc49a62,navy=0x33475c
export const dkrcFlagWidth=3.3,dkrcFlagHeight=dkrcFlagWidth/dkrcBannerAspect
export const dkrcFlagTop=highlandLevel+5.20
export const dkrcFlagPoles=northGuardConnectorPaths.map((path,i)=>{
 const [x,z]=path[0]!,side=i?1:-1
 return {x,z,side,center:x+side*(dkrcFlagWidth/2+.12)}
})
// Both flags use the existing stair-head stone supports, not new land or
// collision footprints. Their yards and fabric extend outwards, above the bank.
export function dkrcFlags(parent:T.Object3D,k:Joiner){
 const sheets=dkrcFlagPoles.map(({x,z,side,center})=>{
  const base=highlandLevel+1.03,head=dkrcFlagTop+.22
  k.pole(navy,x,(base+head)/2,z,.085,head-base)
  k.pole(brass,x,base+.16,z,.115,.32);k.pole(brass,x,head-.15,z,.105,.18)
  k.ball(brass,x,head+.07,z,.13)
  k.pole(brass,center,dkrcFlagTop+.045,z,.045,dkrcFlagWidth+.23,{rz:Math.PI/2})
  k.ball(brass,center+side*(dkrcFlagWidth/2+.12),dkrcFlagTop+.045,z,.07)
  // Straps wrap the top edge of the cloth; this keeps the banner anchored.
  for(const u of [-.46,-.23,0,.23,.46])k.box(navy,center+u*dkrcFlagWidth,dkrcFlagTop+.015,z,.09,.08,.11)
  return new T.PlaneGeometry(dkrcFlagWidth,dkrcFlagHeight,14,6).translate(center,dkrcFlagTop-dkrcFlagHeight/2,z)
 })
 const g=mergeGeometries(sheets);sheets.forEach(s=>s.dispose());g.computeBoundingSphere();g.boundingSphere!.radius+=.3
 const mesh=new T.Mesh(g,dkrcBannerMaterial());mesh.name='dkrc-hill-flags'
 mesh.receiveShadow=true
 mesh.onBeforeRender=tickDkrcBanner
 parent.add(mesh);return mesh
}
