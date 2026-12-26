import * as T from 'three'
import {dkrcBannerMaterial,dkrcBannerAspect,tickDkrcBanner} from '../../dkrc-banner.ts'
import type {neighborModel} from '../visual/neighbor-model.ts'
type Rig=ReturnType<typeof neighborModel>
const flags=new WeakMap<Rig,T.Group>()
const metal=new T.MeshStandardMaterial({color:0x8e959a,metalness:.55,roughness:.48})
const grip=new T.MeshStandardMaterial({color:0x5d4535,roughness:.85})
const q=new T.Quaternion(),desired=new T.Quaternion(),tilt=new T.Quaternion(),euler=new T.Euler()
function make(rig:Rig){
 const root=new T.Group();root.name='dkrc-running-flag';rig.rightHand.add(root)
 const pole=new T.Mesh(new T.CylinderGeometry(.022,.022,1.48,10),metal);pole.name='dkrc-running-pole';pole.position.y=.54;pole.castShadow=true
 const wrap=new T.Mesh(new T.CylinderGeometry(.034,.034,.19,12),grip);wrap.name='dkrc-running-grip'
 const finial=new T.Mesh(new T.SphereGeometry(.046,10,8),metal);finial.position.y=1.29
 const width=.96,height=width/dkrcBannerAspect,cloth=new T.Mesh(new T.PlaneGeometry(width,height,12,6),dkrcBannerMaterial())
 cloth.name='dkrc-running-cloth';cloth.position.set(-width/2,1.26-height/2,0);cloth.castShadow=true;cloth.onBeforeRender=tickDkrcBanner
 root.add(pole,wrap,finial,cloth);flags.set(rig,root);return root
}
export function runningFlag(rig:Rig,t:number,show:boolean){
 const old=flags.get(rig)
 if(!show){if(old)old.visible=false;return}
 const flag=old??make(rig),arm=rig.rightHand.parent!
 flag.visible=true
 // Hold at the actual sculpted hand. Other arm continues its run cycle.
 arm.rotation.set(-.67+.06*Math.sin(t*7),0,-.83)
 rig.rightHand.rotation.set(0,0,0)
 rig.root.updateWorldMatrix(true,true)
 rig.rightHand.getWorldQuaternion(q).invert()
 rig.root.getWorldQuaternion(desired)
 tilt.setFromEuler(euler.set(.04,.12*Math.sin(t*2),.3+.035*Math.sin(t*7)))
 flag.quaternion.copy(q.multiply(desired.multiply(tilt)))
}
