import * as T from 'three'
import {batch,box,group,shape} from '../pets/toys.ts'
import {stationWorkBounds} from '../../world/city/city.ts'

// World metres, transformed by the parent station. Solid props stay inside
// the same fenced footprint used by the movement rules.
export function stationWorksite(site:T.Object3D){
 const g=group(site)
 g.name='station-worksite'
 const {halfWidth,back,front}=stationWorkBounds
 const sand=0xd7b38b,timber=0xa6714f,steel=0x697f86,orange=0xe39e46,cream=0xf9e6bd,dark=0x4b5455
 box(g,0xc7b49b,0,.04,(back+front)/2,halfWidth*2,.12,front-back)
 // Poured slab, unfinished brickwork, timber framing and half-installed roof.
 box(g,0xb9b5ad,0,.18,-.9,5.3,.27,2.9)
 for(const x of [-2.45,2.45])for(const z of [-2.2,.4])
  box(g,timber,x,1.52,z,.21,2.7,.21)
 for(const z of [-2.2,.4])box(g,timber,0,2.82,z,5.15,.23,.23)
 for(let i=0;i<5;i++){
  const x=-2.2+i*1.1
  for(const side of [-1,1])
   box(g,timber,x,3.0,-.9+side*.65,.13,.16,1.54).rotation.x=side*.43
 }
 for(const side of [-1,1])box(g,0xad6b50,-1.37,3.06,-.9+side*.68,2.8,.13,1.61).rotation.x=side*.43
 for(const x of [-2.42,2.42])box(g,0xe4c4a2,x,.9,-.9,.17,1.2,2.7)
 for(let row=0;row<3;row++)for(let x=-2.2;x<2.4;x+=.52){
  if(Math.abs(x)<.68)continue
  box(g,0xc98a69,x+(row%2)*.12,.36+row*.29,.43,.48,.25,.18)
 }
 // Exposed tracks behind the building; no boarded train.
 for(let x=-3.4;x<3.7;x+=.68)box(g,0x80625a,x,.12,-2.87,.22,.12,1.1)
 for(const z of [-3.23,-2.52])box(g,steel,0,.2,z,7.65,.1,.08)
 // Scaffolding: braces, plank deck and ladder.
 for(const x of [2.8,3.65])for(const z of [-1.95,.15])box(g,steel,x,1.63,z,.10,3.2,.10)
 for(const z of [-1.95,.15])for(const y of [.35,1.5,2.65])box(g,steel,3.23,y,z,.96,.08,.08)
 for(const x of [2.8,3.65]){
  box(g,steel,x,1.51,-.9,.08,.08,2.2)
  box(g,steel,x,1.6,-.9,.08,2.85,.09).rotation.x=.64
 }
 box(g,timber,3.23,1.64,-.9,.94,.12,2.2)
 for(const x of [2.92,3.5])box(g,timber,x,.94,.64,.07,1.86,.09).rotation.x=-.12
 for(let i=0;i<5;i++)box(g,timber,3.21,.25+i*.32,.73-i*.038,.65,.08,.09)
 // Stacked planks, crates, sand and cones.
 for(let i=0;i<5;i++)box(g,timber,-2.65,.18+i*.11,1.5,1.95,.10,.35)
 for(const x of [-3.5,-1.2]){box(g,0xa47d55,x,.39,1.8,.67,.66,.63);box(g,cream,x,.39,2.12,.09,.63,.04)}
 shape(g,new T.ConeGeometry(.63,.52,10),sand,1.72,.35,1.67)
 const cone=new T.ConeGeometry(.18,.47,12),stripe=new T.CylinderGeometry(.095,.13,.07,12)
 for(const x of [-3.55,-.9,.9,3.55]){
  box(g,dark,x,.14,2.45,.34,.12,.34);shape(g,cone,orange,x,.4,2.45)
  shape(g,stripe,cream,x,.42,2.45)
 }
 const fence=(x:number,z:number,len:number,yaw:number)=>{
  const f=group(g,x,0,z);f.rotation.y=yaw
  const count=Math.ceil(len/.86)
  for(let i=0;i<=count;i++){
   const u=-len/2+i*len/count
   box(f,dark,u,.55,0,.095,1.07,.13)
   box(f,0xbfa88a,u,.09,0,.25,.13,.25)
  }
  for(const y of [.38,.89])for(let i=0;i<count;i++)
   box(f,i%2===0?orange:cream,-len/2+(i+.5)*len/count,y,0,len/count,.16,.1)
 }
 fence(0,front-.15,halfWidth*2-.32,0)
 fence(0,back+.15,halfWidth*2-.32,0)
 for(const x of [-halfWidth+.15,halfWidth-.15])fence(x,(back+front)/2,front-back-.32,Math.PI/2)
 box(g,timber,0,.84,2.73,.11,1.55,.12)
 box(g,cream,0,1.65,2.74,3.26,.83,.14)
 batch(g)
 return g
}
