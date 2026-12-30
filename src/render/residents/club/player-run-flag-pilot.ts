import * as T from 'three'

import {dkrcPlayerBannerMaterial} from '../../plaza/dkrc-banner.ts'
import {relativeRunAir,runCloth} from './run-cloth.ts'
const poleMat=new T.MeshStandardMaterial({color:0x87909c,metalness:.4,roughness:.5})
const width=2.28,height=1.45,lean=.55
const cloths=new WeakMap<T.Group,T.Mesh<T.PlaneGeometry>>()
const flags=new WeakMap<T.Group,T.Group>()
function make(socket:T.Object3D){
 const flag=new T.Group();flag.name='dkrc-player-blue-flag';socket.parent!.add(flag);flag.position.copy(socket.position)
 const pole=new T.Mesh(new T.CylinderGeometry(.018,.018,2.36,10),poleMat);pole.position.y=.81
 const geometry=new T.PlaneGeometry(width,height,12,6),p=geometry.getAttribute('position')
 for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+(width/2-p.getX(i))*Math.tan(lean))
 geometry.computeVertexNormals();geometry.computeBoundingSphere()
 const cloth=new T.Mesh(geometry,dkrcPlayerBannerMaterial());cloth.name='dkrc-blue-cloth';cloth.position.set(-width/2,1.98-height/2,0)
 const tip=new T.Mesh(new T.SphereGeometry(.034,10,8),poleMat);tip.position.y=2.02
 flag.add(pole,cloth,tip);cloths.set(flag,cloth);return flag
}
const inverse=new T.Quaternion(),desired=new T.Quaternion(),tilt=new T.Quaternion(),angle=new T.Euler()
// Call after regular player movement/animation only while no other hand pose
// is active. The flag's own sibling is anchored to the actual mitten socket;
// an equipped tool is never hidden or mutated to allow joining.
export function playerRunFlagPilot(root:T.Group,t:number,show:boolean,speed=1,velocity?:{x:number,z:number}){
 const old=flags.get(root),socket=root.getObjectByName('held-tool')
 if(!show||!socket?.parent||socket.visible||!socket.parent.visible){if(old)old.visible=false;return false}
 const flag=old??make(socket);flags.set(root,flag);flag.visible=true;runCloth(cloths.get(flag)!.geometry,width,height,lean,t,speed,1,relativeRunAir(root.rotation.y,speed,t,undefined,velocity))
 const arm=socket.parent;arm.rotation.set(-1.02+.07*Math.sin(t*7),0,-.61)
 root.updateWorldMatrix(true,true);arm.getWorldQuaternion(inverse).invert();root.getWorldQuaternion(desired)
 tilt.setFromEuler(angle.set(0,0,lean));flag.quaternion.copy(inverse.multiply(desired.multiply(tilt)))
 return true
}
