import * as T from 'three'
import {box,group,oval,shape,batch} from '../pets/toys.ts'
import {squareScoop,squareScoopGrips} from './square-scoop.ts'
import type {Specialty} from '../../world/gear-dungeon/specialty-craft.ts'
const cylinder=new T.CylinderGeometry(.5,.5,1,12)
const skin=0xf2d1aa,hair=0x704e42,blue=0x82b7cf,dark=0x5d6f88
export const scoopPoses={hold:{pitch:.63,y:.83,z:.72},raise:{pitch:1.33,y:.96,z:.72}} as const
function arm(g:T.Group,a:T.Vector3,b:T.Vector3,c:number,width:number){
 const d=b.clone().sub(a),mid=a.clone().lerp(b,.5),m=shape(g,cylinder,c,mid.x,mid.y,mid.z,width,d.length(),width)
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
}
export function scoopAvatar(parent:T.Object3D,c:Specialty,pose:'hold'|'raise'='hold'){
 if(c.kind!=='scoop-net')throw new RangeError('scoop only')
 const g=group(parent),man=group(g),state=pose==='hold'?'folded':'spread',net=squareScoop(g,c,state),p=scoopPoses[pose]
 net.position.set(0,p.y,p.z);net.rotation.x=p.pitch
 for(const side of [-1,1]){
  box(man,dark,side*.18,.25,-.44,.29,.5,.30);box(man,hair,side*.18,.09,-.30,.34,.18,.51)
 }
 box(man,blue,0,.84,-.45,.82,.7,.49);shape(man,cylinder,skin,0,1.23,-.45,.24,.17,.24)
 oval(man,skin,0,1.53,-.45,.36,.38,.34);box(man,hair,0,1.75,-.53,.69,.22,.56)
 for(const side of [-1,1]){oval(man,dark,side*.115,1.56,-.148,.036,.045,.025)}
 oval(man,hair,0,1.41,-.12,.07,.023,.025)
 g.updateWorldMatrix(true,true)
 const hands=squareScoopGrips(c,state).map(v=>g.worldToLocal(net.localToWorld(new T.Vector3(...v))))
 for(let i=0;i<hands.length;i++){
  const side=i===0?-1:1,hand=hands[i]!,shoulder=new T.Vector3(side*.37,1.04,-.44),elbow=new T.Vector3(side*.48,(shoulder.y+hand.y)/2,-.1)
  arm(man,shoulder,elbow,blue,.19);arm(man,elbow,hand,skin,.13)
  oval(man,skin,hand.x,hand.y,hand.z,.105,.105,.1)
 }
 batch(man,true)
 return {group:g,net,hands}
}
