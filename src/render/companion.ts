import {walker} from './walker.ts'
import {finishPet} from './finishes.ts'
import {petForms} from './pet-forms.ts'
import {carve} from './carvings.ts'
import * as T from 'three'
import {group,shape,batch} from './toys.ts'
export function companion(scene:T.Scene,dragon:boolean){
 if(!dragon){
  const dog=walker(scene,'pajamas',true)
  return {root:dog.root,idle(t:number){dog.move(t,0,.016)}}
 }
 const root=group(scene),body=group(root,0,.38,0),face=group(body,0,.35,.23)
 const coat=0x5cceac,cream=0xffe7af,ink=0x382638
 const wings:T.Group[]=[]
 const trunk=group(body),mask=group(face)
 root.userData.petName='용용이'
 shape(trunk,petForms.belly,coat,0,0,0,1.1,1,1.47)
 carve('chest',trunk,cream,0,.06,.3,.301,.201,.153)
 carve('spark',trunk,0xffbd4d,0,.029,.458,.071,.081,.026)
 shape(mask,petForms.wawa,coat,0,0,0)
 const eyes=group(face)
 for(const s of [-1,1]){
  for(const z of [-.18,.21])shape(root,petForms.paw,coat,s*.21,.103,z)

   carve('eye',eyes,ink,s*.177,0,.4,.047,.062,.041)
   carve('spark',eyes,0xffffff,s*.177-.012,.021,.442,.015)
   carve('streak',mask,0xf99084,s*.29,-.09,.322,.072,.038,.04).rotation.y=s*.66
   carve('crest',mask,cream,s*.25,.327,0,.115,.19,.111).rotation.z=-s*.25
   const wing=group(body,s*.27,.16,-.18)
   for(let i=0;i<3;i++)carve('wing',wing,i===1?0x95e3b6:0x31ad98,s*.208,.125,-i*.053,.29,.247-i*.041,.049).rotation.z=-s*(.61+i*.48)
   wings.push(wing)

 }
 shape(mask,petForms.paw,cream,0,-.118,.354,1.7,1.24,.84)
 for(const s of [-1,1])carve('beak',mask,ink,s*.064,-.092,.468,.019)
 const tail=group(body,0,0,-.28)
 shape(tail,petForms.tail,coat,0,.014,-.013,1.48,1.51,2)
 for(let i=0;i<3;i++)carve('crest',tail,cream,0,.158+i*.07,-.13-i*.065,.052,.113-i*.011,.071)
 finishPet(root,'dragon')
 batch(mask);batch(trunk)
 return {root,idle(t:number){
  body.position.y=.38+.012*Math.sin(t*3)
  face.rotation.set(-.14+.039*Math.sin(t*2),.27*Math.sin(t*1.37),.087*Math.sin(t*1.6))
  tail.rotation.y=.55*Math.sin(t*3)

  eyes.scale.y=(t+.4)%3.2<.125?.1:1

  wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*.25*Math.sin(t*5))
 }}
}
