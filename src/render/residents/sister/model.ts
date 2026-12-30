import {relaxedReach} from '../../people/player-arm-fit.ts'
import * as T from 'three'
import type {Neighbor} from '../../../world/residents/roster/neighbors.ts'
import {group} from '../../pets/toys.ts'
import {sculpture} from '../visual/neighbor-model.ts'
import {neighborStance} from '../visual/neighbor-stance.ts'
import {hairShape,skullShape} from './head.ts'
import {sisterFace} from './ink.ts'

import {clothFinish} from '../visual/resident-sculpture.ts'
import {jinjuShoe} from './shoes.ts'

const skin=0xffebce
const drop=Math.sqrt(relaxedReach**2-.051**2-.049**2)
const down=new T.Vector3(0,-1,0),line=new T.Vector3()
function put(parent:T.Group,shape:T.BufferGeometry,finish:T.Material,name:string){
 const m=new T.Mesh(shape,finish)
 m.castShadow=m.receiveShadow=true;m.name=name
 parent.add(m)
 return m
}
function limb(root:T.Group,body:T.Group,spec:Neighbor,side:number){
 const arm=group(body,.377*side,.81,0),hand=group(arm,.051*side,-drop,.049),leg=group(root,side*.105,.421,0)
 const puff=sculpture(clothFinish),fore=sculpture(),l=sculpture(clothFinish)
 puff.rings(spec.top,[[-.142,.092,.103,.028*side],[-.119,.098,.108,.026*side],[-.03,.098,.111,.01*side],[.028,.078,.09],[.058,.028,.04,-.025*side]],16,.86)
 puff.rings(0x302d35,[[-.142,.094,.106,.028*side],[-.13,.097,.108,.027*side]],16,.86)
 puff.mesh(arm,'sister-sleeve')
 fore.rings(skin,[[-drop,.062,.064,.051*side,.049],[-.308,.07,.07,.05*side,.036],[-.184,.074,.076,.045*side,.017],[-.05,.061,.065,.03*side]],12)
 const thin=fore.mesh(arm,'sister-arm')
 const palm=sculpture();palm.hand(skin,side,0,0,0,.224,.256,.23);palm.mesh(hand,'sister-hand')
 l.rings(spec.bottom,[[-.312,.094,.098],[-.263,.104,.114],[-.23,.101,.115],[-.138,.111,.129],[.02,.124,.142]],16,.86)
 l.mesh(leg,'sister-leg')
 const sole=jinjuShoe(root,side>0?'sole-l':'sole-r')
 sole.position.x=.105*side
 return {arm,hand,leg,sole,side,thin}
}
export function sisterModel(parent:T.Object3D,spec:Neighbor){
 const root=group(parent),body=group(root),head=group(body,0,1.45,0)
 const open=sisterFace('calm'),blink=sisterFace('blink'),speech=sisterFace('speech')
 const face=put(head,skullShape(),open,'sister-face')
 const hair=put(head,hairShape(),new T.MeshStandardMaterial({color:spec.hairColor,roughness:.78,side:T.DoubleSide}),'sister-hair')
 hair.updateMorphTargets()
 const tie=new T.Mesh(new T.TorusGeometry(.146,.024,8,28),new T.MeshStandardMaterial({color:0xc5c4be,roughness:.4}))
 tie.position.set(.595,.12,-.256);tie.rotation.y=-1.17;tie.name='jinju-tie';hair.add(tie)
 const ear=sculpture()
 for(const side of [-1,1]){
  ear.bead(skin,side*.567,-.14,.052,.124,.158,.103)
  ear.bead(0xd58e70,side*.6,-.116,.139,.046,.081,.024)
  ear.bead(0xc0c4cb,side*.605,-.208,.153,.041,.045,.032)
  ear.bead(0xfcfdfd,side*.595,-.195,.18,.014,.014,.008)
 }
 ear.mesh(head,'sister-ear')
 const s=sculpture(clothFinish)
 s.rings(skin,[[.74,.07,.08],[.99,.07,.08]])
 s.rings(spec.top,[[.455,.193,.152],[.47,.2,.158],[.6,.182,.15],[.75,.203,.155],[.835,.195,.145],[.878,.13,.11],[.885,.07,.07]],20,.86)
 s.bead(skin,0,.855,.123,.064,.078,.04)
 s.rings(0x302d35,[[.463,.198,.157],[.473,.201,.16]],20,.86)
 s.rings(spec.bottom,[[.36,.184,.145],[.39,.19,.152],[.457,.193,.15],[.468,.188,.146]],20,.86)
 s.mesh(body,'sister-outfit').scale.set(1.75,1,1.65)
 const right=limb(root,body,spec,-1),left=limb(root,body,spec,1),pair=[right,left]
 const stance=neighborStance({root,body,head,pair,sturdy:true,seed:2.3,prop:'',hair,face,open,blink,speech})
 // The yellow twinkle beside her head.
 const twinkle=put(body,new T.OctahedronGeometry(1),new T.MeshStandardMaterial({color:0xffee3c,emissive:0xffd400,emissiveIntensity:.35,roughness:.6}),'sister-twinkle')
 twinkle.position.set(-.86,2.02,.1);twinkle.castShadow=false
 twinkle.visible=false
 function shine(t:number){
  const beat=(t%6)/1.8,k=beat<1?Math.sin(beat*Math.PI):0
  twinkle.visible=k>.02;twinkle.scale.set(.095*k,.12*k,.03*k);twinkle.rotation.z=.12
 }
 function reach(arm:typeof right,far:number){arm.thin.scale.y=1+far*.12;arm.hand.position.y=-drop*arm.thin.scale.y}
 // Hands behind her back, one foot crossed behind the other.
 function lean(k:number){
  for(const {arm,leg,sole,side} of pair){
   arm.rotation.x+=(.95-arm.rotation.x)*k;arm.rotation.z+=(-.32*side-arm.rotation.z)*k
   if(side<0){sole.position.x+=.03*k;sole.position.y+=.075*k;sole.position.z-=.15*k;sole.rotation.x=.75*k}
   else{sole.position.x-=.05*k;sole.position.z+=.02*k}
   line.set(sole.position.x-leg.position.x,sole.position.y+.168-leg.position.y,sole.position.z-leg.position.z)
   leg.scale.y=line.length()/.308
   leg.quaternion.setFromUnitVectors(down,line.normalize())
  }
 }
 // Glass up and out in front, where the big head does not hide it.
 function cheers(lift:number){
  reach(right,1)
  line.set(-1,-.12+.5*lift,.62).normalize()
  right.arm.quaternion.setFromUnitVectors(down,line)
  right.hand.quaternion.copy(right.arm.quaternion).invert()
  body.position.y+=.04*lift
 }
 function animate(...now:Parameters<typeof stance.animate>){reach(right,0);stance.animate(...now);shine(now[2]?now[0]:0)}
 return {root,body,head,leftHand:left.hand,rightHand:right.hand,sleeve:spec.top,...stance,animate,lean,cheers}
}
