import {flat} from './portrait-shoes.ts'
import {residentArm} from './resident-arm.ts'
import {guestInk} from '../../guest-ink.ts'
import * as T from 'three'
import {roundPosterior} from '../../posterior-head.ts'
import {mainRole,type Neighbor} from '../../../world/residents/roster/neighbors.ts'
import {registerTaste} from '../../expression.ts'
import {group} from '../../toys.ts'
import {drawPortrait} from './neighbor-ink.ts'
import {neighborStance} from './neighbor-stance.ts'
import {hairPart} from './resident-hair.ts'
import {sculpture,skin,paint,tint,shoeFinish,swimFinish,clothFinish} from './resident-sculpture.ts'
export {sculpture,hairPart}

const cream=0xfff6df,ink=0x261f2a
const faces=new Map<string,T.MeshStandardMaterial>()
function expression(spec:Neighbor,closed:boolean,talking=false){
 const key=spec.id+'-'+spec.prop+'-'+spec.face+(closed&&talking?'-delight':closed?'-blink':talking?'-speech':'')
 const cached=faces.get(key)
 if(cached)return cached
 if(typeof document==='undefined')return closed&&talking?paint.clone():paint
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=512
 const pen=canvas.getContext('2d')!
 pen.fillStyle='#ffe6c7'
 pen.fillRect(0,0,512,512)
 pen.translate(256,256)
 const role=mainRole(spec.id)
 if(role){
  pen.scale(2,2);pen.translate(-128,-120)
  pen.lineJoin='round';pen.lineCap='round'
  guestInk(pen,role,closed,talking)
 }else drawPortrait(pen,spec,closed,talking)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 const mat=new T.MeshStandardMaterial({map,roughness:.91})
 faces.set(key,mat)
 return mat
}

function outfit(body:T.Group,spec:Neighbor){
 const {top,bottom,outfit:style}=spec
 const check=style==='check',dress=style==='dress'||style==='skirt'||check,swim=style==='swim'
 const s=sculpture(swim?swimFinish:clothFinish)
 s.rings(skin,[[.74,.12,.123],[.99,.123,.114]])
 s.rings(top,[[.46,.236,.182],[.5,.249,.195],[.629,.227,.18],[.799,.26,.188],[.864,.208,.15],[.9,.123,.119]],16,.86)
 if(dress){
  const cloth=style==='dress'?top:bottom
  s.rings(cloth,[[.318,.316,.239],[.348,.325,.251],[.577,.239,.194]],20,.86)
  s.rings(cream,[[.329,.325,.253],[.357,.325,.255]],20,.86)
  s.rings(style==='dress'?bottom:tint(cloth,-.28),[[.539,.256,.205],[.584,.242,.197]],16,.86)
 }else{
  s.rings(bottom,[[.359,.216,.157],[.445,.238,.175],[.493,.224,.173]],16,.84)
  s.rings(tint(top,-.17),[[.462,.241,.185],[.503,.254,.199]],16,.86)
 }
 if(swim){
  for(let i=0;i<3;i++)s.rings(cream,[[.55+i*.099,.249,.195],[.588+i*.099,.249,.195]],16)
 }else{
  for(const side of [-1,1])s.bead(cream,side*.083,.825,.134,.088,.058,.045)
  for(let i=0;i<3;i++)s.bead(ink,0,.746-i*.061,.186,.014,.014,.009)
 }
 if(check){
  const contrast=tint(top,.65)
  for(let i=0;i<2;i++)s.rings(contrast,[[.393+i*.086,.318-i*.032,.246-i*.021],[.412+i*.086,.311-i*.032,.24-i*.021]],20,.86)
  for(const side of [-1,1])for(const i of [1,2]){
   s.rings(contrast,[[.36,.014,.017,.106*i*side,i===1?.238:.193],[.551,.013,.017,.083*i*side,i===1?.193:.155]],6)
  }
  for(let i=0;i<3;i++)s.rings(contrast,[[.544+i*.095,.252,.197],[.565+i*.095,.252,.197]],16,.86)
  for(const side of [-1,1])for(const i of [1,2]){
   const x=side*i*.084,z=i===1?.182:.14
   s.rings(contrast,[[.503,.012,.017,x,z],[.812,.012,.017,x,z]],6)
  }
 }
 s.mesh(body,'neighbor-outfit').scale.set(1.42,1,1.36)
}
function limbs(root:T.Group,body:T.Group,spec:Neighbor,side:number){
 const a=sculpture(),l=sculpture(),leg=group(root,side*.116,.421,0)
 const swim=spec.outfit==='swim',pants=spec.outfit==='pants',shorts=spec.outfit==='shorts'
 const shoe=swim?0xf3a952:tint(spec.bottom,-.37)
 const {arm,hand}=residentArm(body,a,side,skin,swim?skin:spec.top,!!mainRole(spec.id))
 a.mesh(arm,'neighbor-sleeve')
 l.rings(pants?spec.bottom:skin,[[-.308,.075,.086],[-.207,.083,.087],[-.052,.092,.101],[0,.094,.107]])
 if(pants||shorts)l.rings(spec.bottom,[[shorts?-.146:-.265,.1,.105],[.012,.106,.133]],12,.84)
 if(!swim)l.rings(cream,[[-.33,.081,.091],[-.203,.088,.094]])
 l.mesh(leg,'neighbor-leg')
 if(spec.id==='min'&&spec.outfit==='check')return {arm,leg,hand,side,sole:flat(root,side>0?'sole-l':'sole-r')}
 const shoePart=sculpture(shoeFinish)
 shoePart.rings(shoe,[[.028,.109,.146,0,.037],[.076,.111,.164,0,.049],[.131,.093,.128,0,.034],[.151,.076,.084]],14,.72)
 shoePart.rings(cream,[[0,.104,.145,0,.044],[.038,.115,.163,0,.041]],14,.76)
 if(!swim)shoePart.bead(cream,0,.118,.154,.059,.019,.019)
 const sole=shoePart.mesh(root,side>0?'sole-l':'sole-r')
 sole.position.x=.116*side
 return {arm,leg,hand,side,sole}
}

export function portraitParts(head:T.Group,spec:Neighbor){
 const open=expression(spec,false),blink=expression(spec,true),speech=expression(spec,false,true)
 const skull=sculpture(open)
 skull.rings(skin,[[-.566,.102,.104],[-.543,.304,.309],[-.491,.454,.421],
  [-.4,.561,.48],[-.265,.637,.536],[-.129,.664,.554],[.04,.679,.562],[.183,.67,.55],
  [.31,.622,.509],[.45,.503,.403],[.532,.343,.27],[.566,.067,.064]],32,.802)
 const face=skull.mesh(head,'neighbor-face');roundPosterior(face.geometry)
 registerTaste(face,blink,()=>expression(spec,true,true))
 const hair=hairPart(head,spec)
 return {face,hair,open,blink,speech}
}

export function neighborModel(parent:T.Object3D,spec:Neighbor){
 const root=group(parent),body=group(root),head=group(body,0,1.45,0)
 const {face,hair,open,blink,speech}=portraitParts(head,spec)
 outfit(body,spec)
 const right=limbs(root,body,spec,-1),left=limbs(root,body,spec,1)
 const pair=[right,left]
 const seed=Array.from(spec.id).reduce((h,c)=>(h*31+c.charCodeAt(0))%65521,0)*.017
 const stance=neighborStance({root,body,head,pair,sturdy:true,seed,prop:spec.prop,hair,face,open,blink,speech})
 return {root,body,head,leftHand:left.hand,rightHand:right.hand,sleeve:spec.outfit==='swim'?skin:spec.top,...stance}
}
