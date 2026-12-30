import * as T from 'three'
import {joiner,type Joiner} from '../parts/house-kit.ts'

// The garage wears the face of a big old car: round fenders and headlamps each
// side of the shutter, which reads as the grille, and a windscreen upstairs.
const coral=0xe5573f,deep=0xc4412f,cream=0xfff0cd,chrome=0xd9e2e0,iron=0x3a4a55,rubber=0x2c3239,brass=0xf0b545
const lens=new T.CylinderGeometry(1,1,1,28),ring=new T.TorusGeometry(.6,.085,8,30)
const oval=new T.SphereGeometry(1,24,14)
function fender(k:Joiner,s:number){
 k.within(s*2.98,0,.08,{},()=>{
  k.loft(coral,[[.12,.62,1.9],[.5,.67,1.98],[1.7,.67,1.98],[2.5,.62,1.9],[2.9,.5,1.72],[3.12,.3,1.4],[3.18,.05,.9]],5,undefined,p=>p.y<.55?.8:1)
  k.box(iron,0,.16,0,1.36,.3,4)
  k.box(cream,0,.98,0,1.37,.09,3.98);k.box(chrome,0,.82,0,1.39,.06,4)
  // Bumper guards.
  k.box(chrome,0,.46,2.02,1.3,.24,.2);k.pole(chrome,-s*.32,.52,2.12,.09,.5)
  k.put(ring,chrome,0,2.2,1.98);k.pole(iron,0,2.2,1.93,.58,.12,{rx:Math.PI/2})
 })
 // Side windows of the workshop and a wing mirror.
 k.box(iron,s*3.64,1.85,-.35,.06,1.1,2.1);for(const z of [-.88,.18])k.box(0x9fd9dc,s*3.665,1.85,z,.04,.9,.92)
 k.box(chrome,s*3.55,2.92,1.35,.34,.06,.06,{rz:s*.35});k.ball(coral,s*3.72,3.05,1.35,.14,.21,.24)
}
function tyre(k:Joiner,x:number,y:number,z:number,r:number,flat=false){
 k.within(x,y,z,flat?{rx:Math.PI/2}:{},()=>{
  const t=new T.TorusGeometry(r*.72,r*.28,9,24);k.put(t,rubber,0,0,0,undefined,.02);t.dispose()
  for(let i=0;i<16;i++){const a=i*Math.PI/8;k.box(0x424b53,Math.cos(a)*r*.98,Math.sin(a)*r*.98,0,.07,.13,r*.5,{rz:a})}
  k.pole(cream,0,0,0,r*.5,.16,{rx:Math.PI/2});k.pole(coral,0,0,.02,r*.34,.18,{rx:Math.PI/2});k.pole(chrome,0,0,.03,r*.13,.2,{rx:Math.PI/2})
 })
}
function luggage(k:Joiner){
 // Off on a trip: a roof rack with cases, a spare tyre and a surfboard.
 for(const z of [-.95,.75])k.pole(chrome,0,5.13,z,.045,3.9,{rz:Math.PI/2});for(const x of [-1.9,1.9])k.pole(chrome,x,5.13,-.1,.045,1.8,{rx:Math.PI/2})
 for(const x of [-1.6,1.6])for(const z of [-.95,.75])k.pole(chrome,x,4.98,z,.04,.3)
 k.box(0xb5753f,-1.15,5.43,-.15,1.05,.52,.72);for(const x of [-1.45,-.85])k.box(0x6d4327,x,5.43,-.15,.09,.55,.75);k.box(brass,-1.15,5.5,.23,.16,.11,.04)
 k.box(0x4d9a94,-1.05,5.84,-.15,.8,.3,.58);k.box(cream,-1.05,5.84,-.15,.82,.06,.6)
 tyre(k,.2,5.32,-.15,.52,true)
 const board=new T.SphereGeometry(1,20,8);board.scale(1.25,.09,.3);k.put(board,0xffd45e,1.05,5.62,-.1,{rz:.2,ry:.25},0,p=>Math.abs(p.z)<.05?.72:1.05);board.dispose()
}
export function carFront(light:T.Group,name:string){
 const k=joiner(88)
 for(const s of [-1,1])fender(k,s)
 // Bonnet line over the shutter, then the cabin with its windscreen.
 k.box(deep,0,2.86,1.72,5.2,.3,.5);k.box(chrome,0,2.72,2,4.75,.08,.12)
 k.within(0,0,0,{},()=>k.loft(coral,[[2.76,3.3,2.02],[3.1,3.28,2],[3.62,3.12,1.86],[3.84,2.92,1.66]],5))
 k.within(0,0,-.18,{},()=>{
  k.loft(0x8fd0d6,[[3.7,2.62,1.6],[4.72,2.18,1.22]],5,undefined,p=>1.05-.22*(4.72-p.y))
  k.loft(cream,[[4.66,2.3,1.33],[4.78,2.36,1.4],[4.93,2.26,1.32],[5.05,1.86,1.02],[5.08,1.2,.6]],4.5)
  for(const s of [-1,1]){for(const z of [-1,1])k.box(coral,s*2.12,4.22,z*1.22,.17,1.16,.17,{rz:s*.36,rx:-z*.32});k.box(coral,s*2.37,4.22,0,.1,1.1,.15,{rz:s*.38})}
  k.box(coral,0,4.2,1.44,.1,1.12,.1,{rx:-.36})
  // Wipers resting on the glass.
  for(const s of [-1,1])k.box(iron,s*.85+.2,4.02,1.55,1.0,.045,.05,{rz:.28,rx:-.36})
 })
 luggage(k)
 tyre(k,2.98,.74,2.3,.56)
 for(const s of [-1,1]){
  const lamp=new T.Mesh(lens,new T.MeshStandardMaterial({color:0xfff1b8}));lamp.position.set(s*2.98,2.2,2.03);lamp.rotation.x=Math.PI/2;lamp.scale.set(.53,.07,.53);light.add(lamp)
  const dome=new T.Mesh(oval,new T.MeshStandardMaterial({color:0xfff8da}));dome.position.set(s*2.98,2.2,2.04);dome.scale.set(.44,.44,.16);light.add(dome)
  const blink=new T.Mesh(oval,new T.MeshStandardMaterial({color:0xffa53d}));blink.position.set(s*3.35,1.18,2.05);blink.scale.set(.17,.12,.09);light.add(blink)
 }
 return k.bake(name)
}
