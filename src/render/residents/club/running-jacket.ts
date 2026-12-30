import * as T from 'three'
import {clay} from '../newcomers/clay.ts'
import {cloth} from '../../people/folk-materials.ts'
import {dkrcBadgeMaterial,dkrcBannerAspect} from '../../plaza/dkrc-banner.ts'
import {members} from './model.ts'
import type {ClubId} from '../../../world/residents/club/people.ts'
import type {neighborModel} from '../visual/neighbor-model.ts'
type Rig=ReturnType<typeof neighborModel>
const blue=0x275dc5,navy=0x20448c,light=0xaac7ee,zip=0xd4e2f0
const jackets=new WeakMap<Rig,{parts:T.Group[],print?:T.Object3D}>()
function make(rig:Rig,id:ClubId){
 const k=members[id].build.girth,w=k*1.42,d=k*1.36,torso=new T.Group()
 torso.name='dkrc-running-jacket';rig.body.add(torso)
 const mesh=clay(cloth)
 // A single soft shell with elastic hem, lightly puffed torso and stand collar.
 mesh.rings(blue,[[.445,.254*w,.204*d],[.49,.271*w,.218*d],[.61,.263*w,.211*d],[.78,.282*w,.211*d],[.846,.23*w,.17*d],[.875,.152*w,.145*d]],24,.86)
 mesh.rings(navy,[[.438,.251*w,.201*d],[.466,.274*w,.219*d],[.483,.272*w,.219*d]],22,.86)
 mesh.rings(navy,[[.865,.155*w,.145*d],[.903,.148*w,.138*d],[.913,.122*w,.121*d]],22,.85)
 mesh.sweep(zip,[[0,.47,.223*d],[0,.60,.215*d],[0,.78,.215*d],[0,.853,.172*d],[0,.905,.14*d]],.009,.008)
 mesh.bead(zip,0,.868,.161*d,.018,.027,.011)
 for(const s of [-1,1]){
  mesh.sweep(light,[[s*.13*w,.83,.194*d],[s*.20*w,.79,.17*d],[s*.25*w,.75,.116*d]],.012,.012)
  mesh.sweep(navy,[[s*.105*w,.51,.215*d],[s*.18*w,.55,.201*d],[s*.22*w,.59,.17*d]],.013,.012)
 }
 mesh.finish(torso,'dkrc-windbreaker-shell')
 // Printed logo is reused from the flag, with no additional texture.
 const stamp=(width:number,x:number,y:number,z:number,back=false)=>{
  const m=new T.Mesh(new T.PlaneGeometry(width,width/dkrcBannerAspect),dkrcBadgeMaterial());m.name='dkrc-jacket-logo'
  m.position.set(x,y,z);m.rotation.y=back?Math.PI:0;torso.add(m)
 }
 stamp(.19*k,.15*w,.72,.219*d);stamp(.42*k,0,.685,-.227*d,true)
 const parts=[torso]
 for(const [hand,s] of [[rig.rightHand,-1],[rig.leftHand,1]] as const){
  const sleeve=new T.Group();sleeve.name='dkrc-running-sleeve';hand.parent!.add(sleeve)
  const a=clay(cloth)
  // Keep the original hand and its grip socket. Only clothe the arm above it.
  a.bead(blue,.035*s,-.032,.01,.119,.128,.121)
  a.bead(blue,.082*s,-.074,.034,.091,.092,.097)
  a.sweep(light,[[s*.01,.06,.097],[s*.07,-.012,.122],[s*.10,-.055,.105]],.010,.009)
  a.bead(navy,s*.10,-.065,.057,.07,.066,.067)
  a.finish(sleeve,'dkrc-windbreaker-arm');parts.push(sleeve)
 }
 const print=rig.body.getObjectByName('club-letters')
 const result={parts,print};jackets.set(rig,result);return result
}
export function runningJacket(rig:Rig,id:ClubId,show:boolean){
 const old=jackets.get(rig)
 if(!show&&!old)return
 const item=old??make(rig,id)
 for(const p of item.parts)p.visible=show
 if(item.print)item.print.visible=!show
}
