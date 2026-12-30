import * as T from 'three'
import {plazaBenches,plazaPlanters} from '../../world/plaza/plaza.ts'
import {atelierMesh} from '../atelier/atelier.ts'
import {railJoiner,turned} from '../island-rail/parts.ts'
import {repeatScenery} from '../draw/repeat-scenery.ts'
import {firedStone} from '../parts/material-grain.ts'

const iron=0x285c55,trim=0x428677,brass=0xe6ab50

function bench(){
 const k=railJoiner(431)
 // Splayed legs with foot plates and a cross rail under the slats.
 for(const s of [-1,1]){
  const x=s*.78
  for(const end of [-1,1]){
   k.box(iron,x,.215,.038+end*.175,.085,.356,.083,{rx:-end*.22})
   k.box(trim,x,.031,.038+end*.212,.15,.062,.135)
  }
  k.box(iron,x,.412,.032,.108,.086,.524)
  k.box(iron,x,.67,-.258,.082,.63,.072,{rx:-.165})
  k.box(trim,x,.576,.19,.061,.284,.059,{rx:.21})
  k.box(iron,x,.715,-.01,.076,.056,.52)
  k.box(0xae643c,x,.753,-.01,.117,.042,.54)
 }
 k.box(trim,0,.382,.036,1.58,.075,.07)
 for(let i=0;i<4;i++){
  const edge=i===0||i===3
  const tilt=i===0?-.1:i===3?.1:0
  k.box(i%2?0xd48b50:0xe6ae6b,0,edge?.487:.474,-.14+i*.126,1.94,.069,.111,{rx:tilt},.03)
 }
 // The metal uprights sit behind the wood. Brass caps face the sitter.
 const pin=new T.CylinderGeometry(.018,.026,.018,6)
 for(let i=0;i<3;i++){
  const y=.638+i*.145,z=-.189-i*.024
  k.box(i===1?0xd48849:0xe6a762,0,y,z,i===2?2:1.94,i===2?.145:.11,.068,{rx:-.165},.03)
  for(const x of [-.78,.78])k.put(pin,0xa9682a,x,y,z+.036,{rx:Math.PI/2-.165})
 }
 pin.dispose()
 return k.bake('plaza-bench')
}

function planter(){
 const k=railJoiner(432)
 // The inset soil and undercut lip keep the stems seated inside the bowl.
 turned(k,0xb29975,0,0,0,[[.71,0],[.76,.04],[.76,.105],[.72,.135]],24)
 turned(k,0xe9d6ad,0,0,0,[[.72,.135],[.78,.18],[.87,.374]],24)
 turned(k,iron,0,0,0,[[.87,.374],[.89,.39],[.89,.45]],24)
 turned(k,0xffedcc,0,0,0,[[.89,.45],[.95,.47],[.95,.54],[.92,.58],[.78,.58],[.748,.54],[.748,.45]],24)
 turned(k,0x744735,0,0,0,[[.75,.477],[0,.49]],24)
 for(let i=0;i<12;i++)k.within(0,0,0,{ry:i*Math.PI/6},()=>{
  k.box(brass,0,.419,.887,.061,.061,.029,{rz:Math.PI/4})
 })
 const bowl=k.bake('plaza-planter')
 bowl.material=firedStone
 return bowl
}

export function squareSeats(){
 const root=new T.Group()
 root.name='plaza-seats'
 repeatScenery(root,bench(),plazaBenches.map(b=>new T.Matrix4().makeRotationY(b.yaw).setPosition(b.x,.02,b.z)))
 repeatScenery(root,planter(),plazaPlanters.map(p=>new T.Matrix4().makeTranslation(p.x,0,p.z)))
 const flowers=plazaPlanters.flatMap((p,n)=>Array.from({length:8},(_,i)=>{
  const a=i*2.4,r=i?.2+.05*i:0,size=1.05+.15*Math.sin(i*3+n)
  return new T.Matrix4().makeRotationY(a+n).scale(new T.Vector3(size,size,size))
   .setPosition(p.x+r*Math.cos(a),.46,p.z+r*Math.sin(a))
 }))
 repeatScenery(root,atelierMesh('posy'),flowers)
 return root
}
