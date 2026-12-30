import * as T from 'three'
import {dkrcHandheldBannerMaterial,dkrcBannerAspect} from '../../plaza/dkrc-banner.ts'
import {highlandTrees} from '../../../world/homestead/highland.ts'
import {relativeRunAir,runCloth} from './run-cloth.ts'
import type {neighborModel} from '../visual/neighbor-model.ts'
type Rig=ReturnType<typeof neighborModel>
const flags=new WeakMap<Rig,T.Group>()
const width=2.98,height=width/dkrcBannerAspect,lean=.55
const clothParts=new WeakMap<T.Group,T.Mesh<T.PlaneGeometry>>()
const metal=new T.MeshStandardMaterial({color:0x8e959a,metalness:.55,roughness:.48})
const grip=new T.MeshStandardMaterial({color:0x5d4535,roughness:.85})
const q=new T.Quaternion(),desired=new T.Quaternion(),tilt=new T.Quaternion(),euler=new T.Euler()
function make(rig:Rig){
 const root=new T.Group();root.name='dkrc-running-flag';rig.rightHand.add(root)
 const pole=new T.Mesh(new T.CylinderGeometry(.022,.022,2.36,10),metal);pole.name='dkrc-running-pole';pole.position.y=.81;pole.castShadow=true
 const wrap=new T.Mesh(new T.CylinderGeometry(.034,.034,.19,12),grip);wrap.name='dkrc-running-grip'
 const finial=new T.Mesh(new T.SphereGeometry(.046,10,8),metal);finial.position.y=2.02
 const geometry=new T.PlaneGeometry(width,height,16,8)
 // The pole leans outward for head clearance; the wind carries the free
 // fabric edge level rather than letting the long cloth drag on the ground.
 const p=geometry.getAttribute('position')
 for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+(width/2-p.getX(i))*Math.tan(lean))
 geometry.computeVertexNormals();geometry.computeBoundingSphere()
 const cloth=new T.Mesh(geometry,dkrcHandheldBannerMaterial())
 cloth.name='dkrc-running-cloth';cloth.position.set(-width/2,1.98-height/2,0);cloth.castShadow=true
 root.add(pole,wrap,finial,cloth);flags.set(rig,root);clothParts.set(root,cloth);return root
}
// Gather the free cloth edge when passing a tree, like a runner drawing
// the flag closer. The attached edge and logo height never move; the fabric
// opens to its full area over the broad lawn. UVs remain continuous.
function gather(flag:T.Group,x:number,z:number,t:number,speed:number,yaw:number,motionYaw:number){
 const gap=Math.min(...highlandTrees.map(([a,b])=>Math.hypot(x-a,z-b)))
 const scale=.06+.94*T.MathUtils.smoothstep(gap,5.5,9),cloth=clothParts.get(flag)!
 cloth.userData.scale=scale;cloth.position.x=-width*scale/2
 runCloth(cloth.geometry,width,height,lean,t,speed,scale,relativeRunAir(yaw,speed,t,undefined,{x:Math.sin(motionYaw)*3*speed,z:Math.cos(motionYaw)*3*speed}))
}
export function runningFlag(rig:Rig,t:number,show:boolean,speed=1,motionYaw=rig.root.rotation.y){
 const old=flags.get(rig)
 if(!show){if(old)old.visible=false;return}
 const flag=old??make(rig),arm=rig.rightHand.parent!
 flag.visible=true;gather(flag,rig.root.position.x,rig.root.position.z,t,speed,rig.root.rotation.y,motionYaw)
 // Hold at the actual sculpted hand. Other arm continues its run cycle.
 arm.rotation.set(-.67+.06*Math.sin(t*7),0,-.83)
 rig.rightHand.rotation.set(0,0,0)
 rig.root.updateWorldMatrix(true,true)
 rig.rightHand.getWorldQuaternion(q).invert()
 rig.root.getWorldQuaternion(desired)
 tilt.setFromEuler(euler.set(0,0,lean))
 flag.quaternion.copy(q.multiply(desired.multiply(tilt)))
}
