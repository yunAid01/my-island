import * as T from 'three'
import type { IslandId } from '../../world/land/islands.ts'
import { atelierGeometry } from '../atelier/atelier.ts'
import { Forge,type Tones,brass } from './rare-forge.ts'
const flame:Tones=[0xffd86a,0xff522b,0xad1838,0xffae19]
const garnet:Tones=[0xff8e54,0xdd2144,0x651d44,0xff4957]
const jade:Tones=[0xcaff94,0x46d871,0x02754c,0xeeff91]
const mint:Tones=[0x91ffef,0x07ab86,0x084a51,0x96eb83]
const amber:Tones=[0xffda65,0xe97320,0x98352b,0xffb826]
const indigo:Tones=[0xadbbff,0x5946ab,0x33214d,0xb381dd]
const cosmos:Tones=[0xf9eaff,0x9d78ed,0x5146cf,0x7dffff]
const frost:Tones=[0xf3ffff,0x49e6fa,0x3667db,0xabfff6]
const sea:Tones=[0xc6ffff,0x3996f5,0x272d89,0x62f7ff]
const sky:Tones=[0xf5faff,0x9fcfff,0x647cd5,0xc5eeff]
const honey:Tones=[0xfffc9b,0xffc529,0xf7900a,0xffffff]
const shell:Tones=[0xfffff2,0xffb8ce,0xcf6ebc,0xfff1f2]

type Arm='sword'|'spear'
const handles=new Map<Arm,T.BufferGeometry>()
const heads=new Map<IslandId,T.BufferGeometry>()

// The artist's grip, leather binding and butt from tools/atelier/arms.py.
// Both tools retain their original vertex attributes. Select just the handle
// faces below the guard or sleeve, without changing the ordinary tool.
function handle(kind:Arm){
 const cached=handles.get(kind)
 if(cached)return cached
 const source=atelierGeometry(kind),index=source.index!,p=source.attributes.position!
 const geo=new T.BufferGeometry()
 for(const [name,attr] of Object.entries(source.attributes))geo.setAttribute(name,attr)
 const keep:number[]=[]
 const limit=kind==='sword'?.1583:1.29
 for(let i=0;i<index.count;i+=3){
  const tri=[index.getX(i),index.getX(i+1),index.getX(i+2)]
  // The lower lip of the normal sword guard overlaps the socket.
  if(kind==='sword'&&tri.every(j=>p.getZ(j)>.122))continue
  if(tri.every(j=>p.getZ(j)<=limit&&Math.hypot(p.getX(j),p.getY(j))<.089))keep.push(...tri)
 }
 geo.setIndex(keep)
 geo.name='atelier-grip-'+kind
 handles.set(kind,geo)
 return geo
}

function sword(p:Forge,metal:Tones){
 p.band(metal,[[.117,.042],[.138,.073],[.179,.089],[.208,.069],[.24,.023]])
 p.band(brass,[[.123,.053],[.134,.079],[.147,.081],[.16,.071]])
}

function spear(p:Forge,metal:Tones,binding:Tones){
 p.band(metal,[[.305,.037],[.341,.043],[.75,.042],[.782,.037]])
 p.braid(binding,.34,.75)
 for(const z of [.32,.762]){
  p.band(brass,[[z-.012,.039],[z-.008,.048],[z+.008,.048],[z+.012,.039]])
 }
 // Extend the cedar core from under the last band and tie the new head on.
 p.band(metal,[[.835,.036],[.868,.038],[1.215,.037],[1.29,.046],[1.39,.043],[1.4,.014]])
 for(const z of [.955,1.055,1.238,1.294]){
  p.band(brass,[[z-.026,.037],[z-.013,.054],[z+.006,.055],[z+.021,.037]])
 }
 p.band(metal,[[1.279,.037],[1.322,.071],[1.392,.086],[1.473,.041]])
}
export {flame,garnet,jade,mint,amber,indigo,cosmos,frost,sea,sky,honey,shell,heads,handle,sword,spear}
