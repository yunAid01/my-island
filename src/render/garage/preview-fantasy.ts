import {T,group,box,oval,pole,solid,finishRig,warm,ink,chrome,glass,wood,brass,type PreviewRig} from './preview-geometry.ts'
import {shape} from '../pets/toys.ts'
import {kingDragon} from '../monsters/king-dragon.ts'
import type {PreviewVehicle} from '../../world/garage-preview/catalog.ts'
const sides=[-1,1] as const,pi=Math.PI
export {giantTeddy} from './preview-teddy.ts'
export function ufoModel(v:PreviewVehicle):PreviewRig{
 const root=new T.Group();root.name=v.id;const craft=group(root,0,.44,0)
 const hull=new T.LatheGeometry([[0,-.28],[.57,-.25],[1.08,-.12],[1.19,.03],[.94,.18],[.56,.25],[0,.26]].map(([x,y])=>new T.Vector2(x!,y!)),40)
 solid(craft,'ufo-shell',p=>{
  shape(p,hull,v.color,0,0,0)
  oval(p,warm,0,.025,0,1.13,.10,1.13)
  oval(p,v.color,0,.028,0,.98,.135,.98)
  oval(p,glass,0,.28,0,.54,.40,.54)
  oval(p,0xb7e2d9,-.17,.49,.22,.17,.095,.05)
  oval(p,0x6660a1,0,-.18,0,.55,.16,.55)
 })
 const lights=group(craft,0,.02,0)
 const lightMat=new T.MeshStandardMaterial({color:0xffd88c,emissive:0xf6b750,emissiveIntensity:.35,roughness:.35})
 const lightGeom=new T.SphereGeometry(.085,12,8)
 for(let i=0;i<12;i++){const a=i*pi/6,m=new T.Mesh(lightGeom,lightMat);m.position.set(Math.cos(a)*1.112,0,Math.sin(a)*1.112);lights.add(m)}
 return finishRig(root,(t,_d,steer,active)=>{craft.position.y=(active?.78:.44)+.10*Math.sin(t*2.5);craft.rotation.z=-steer*.13;lights.rotation.y=t*.8})
}
export function mechaModel(v:PreviewVehicle):PreviewRig{
 const root=new T.Group();root.name=v.id
 const body=group(root,0,1.01)
 solid(body,'robot-body-cockpit',p=>{
  oval(p,v.color,0,.34,0,.53,.62,.40)
  box(p,ink,0,.38,.30,.67,.48,.27)
  box(p,glass,0,.40,.45,.57,.37,.09)
  box(p,warm,0,.02,.03,.66,.25,.57)
  oval(p,warm,0,1.03,.02,.43,.37,.38)
  box(p,glass,0,1.00,.31,.61,.31,.13)
  for(const s of sides)oval(p,warm,s*.13,1.015,.386,.06,.071,.024)
  pole(p,chrome,0,1.43,.02,.028,.24);oval(p,brass,0,1.57,.02,.071)
  box(p,brass,0,.04,.34,.17,.11,.04)
  for(const s of sides)box(p,chrome,s*.36,.30,-.32,.11,.40,.17)
 })
 const arms=sides.map(s=>{const a=group(body,s*.57,.52)
  solid(a,'robot-arm',p=>{oval(p,v.color,0,0,0,.23,.24,.23);box(p,warm,0,-.28,0,.26,.38,.26);oval(p,v.color,0,-.50,.04,.21,.21,.21);for(let i=-1;i<=1;i++)box(p,chrome,i*.085,-.56,.17,.028,.075,.036)});return a})
 const legs=sides.map(s=>{const l=group(root,s*.24,.95)
  solid(l,'robot-leg-foot',p=>{pole(p,chrome,0,-.18,0,.14,.36);box(p,v.color,0,-.48,.05,.37,.41,.37);box(p,warm,0,-.79,.15,.48,.30,.62);box(p,ink,0,-.91,.15,.44,.07,.58)});return l})
 let phase=0
 return finishRig(root,(_t,d,steer)=>{phase+=d*4;const pace=Math.min(1,d*28)
  arms.forEach((a,i)=>a.rotation.x=.45*pace*Math.sin(phase+i*pi))
  legs.forEach((l,i)=>l.rotation.x=-.31*pace*Math.sin(phase+i*pi))
  body.position.y=1.01+.035*pace*Math.sin(phase*2);body.rotation.y=steer*.09})
}
export function dragonPreview():PreviewRig{
 const dragon=kingDragon()
 const root=new T.Group();root.name='king-dragon-preview';root.add(dragon.root)
 return finishRig(root,(t,d,steer,active)=>{
  dragon.move(t,active?Math.max(.02,d):0,steer)
  dragon.root.position.y=active?.78+.12*Math.sin(t*3.4):0
 })
}
export function gardenCrawler(v:PreviewVehicle):PreviewRig{
 const root=new T.Group();root.name=v.id
 solid(root,'display-only-crawler',p=>{
  for(const s of sides){
   box(p,ink,s*.65,.35,0,.42,.60,1.70)
   for(let i=-5;i<=5;i++)box(p,chrome,s*.65,.67,i*.14,.46,.045,.10)
   for(const z of [-.57,0,.57]){const hub=pole(p,brass,s*.88,.35,z,.22,.04);hub.rotation.z=pi/2}
  }
  box(p,v.color,0,.71,0,1.25,.42,1.56)
  oval(p,warm,0,1.02,0,.48,.3,.48)
  box(p,glass,0,1.03,.31,.48,.19,.07)
  pole(p,wood,.45,1.15,-.38,.033,.72)
  for(let j=0;j<8;j++)oval(p,brass,.45+.12*Math.sin(j*pi/4),1.54+.12*Math.cos(j*pi/4),-.38,.075,.075,.032)
  oval(p,wood,.45,1.54,-.34,.071,.071,.025)
 })
 return finishRig(root,()=>{})
}
