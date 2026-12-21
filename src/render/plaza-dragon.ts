import * as T from 'three'
import {finishMesh,finishPet} from './finishes.ts'
import {bonnet,suitForms} from './fleece.ts'
import {petForms} from './pet-forms.ts'
import {carve} from './carvings.ts'
import {group,shape,batch} from './toys.ts'

const coat=0x5cceac,cream=0xffe7af,ink=0x382638
const pulse=(t:number,center:number,width:number)=>Math.max(0,1-((t-center)/width)**2)**2

// A stationary four-legged rig. The three supporting pads stay in world
// contact while the shoulders shift onto the right leg to free the left.
export function plazaDragon(scene:T.Scene){
 const root=group(scene),body=group(root,0,.38),face=group(body,0,.35,.23)
 root.userData.petName='용용이'
 const chest=group(body),mask=group(face),eyes=group(face),horns=group(face)
 horns.name='dragon-horns'
 shape(chest,petForms.belly,coat,0,0,0,1.1,1,1.47)
 carve('chest',chest,cream,0,.06,.3,.301,.201,.153)
 carve('spark',chest,0xffbd4d,0,.029,.458,.071,.081,.026)
 shape(mask,petForms.wawa,coat,0,0,0)
 shape(mask,petForms.paw,cream,0,-.118,.354,1.7,1.24,.84)
 const wings:{side:number,elbow:T.Group,tip:T.Group}[]=[]
 const fore=group(root,-.21,.103,.21)
 fore.name='front-left'
 const planted=group(root)
 for(const side of [-1,1]){
  shape(planted,petForms.paw,coat,side*.21,.103,-.18)
  shape(planted,petForms.sleeve,coat,side*.208,.234,-.209,1.22,1.1,1.15).rotation.x=.21
  if(side>0){
   shape(planted,petForms.paw,coat,.21,.103,.21)
   shape(planted,petForms.sleeve,coat,.21,.236,.191)
  }else{
   shape(fore,petForms.paw,coat,0,0,0)
   shape(fore,petForms.sleeve,coat,0,.133,-.019)
  }
  carve('eye',eyes,ink,side*.177,0,.4,.047,.062,.041)
  carve('spark',eyes,0xffffff,side*.177-.012,.021,.442,.015)
  carve('streak',mask,0xf99084,side*.29,-.09,.322,.072,.038,.04).rotation.y=side*.66
  carve('crest',horns,cream,side*.25,.327,0,.115,.19,.111).rotation.z=-side*.25
  carve('beak',mask,ink,side*.064,-.092,.468,.019)
  const elbow=group(body,side*.252,.137,-.18)
  elbow.name=side<0?'wing-left':'wing-right'
  const tip=group(elbow,side*.222,.117,-.034)
  carve('wing',elbow,0x31ad98,side*.147,.066,0,.212,.191,.052).rotation.z=-side*.72
  carve('wing',tip,0x95e3b6,side*.088,.037,-.017,.203,.17,.041).rotation.z=-side*1.09
  carve('wing',tip,0x31ad98,side*.049,-.038,-.067,.204,.138,.037).rotation.z=-side*1.61
  wings.push({side,elbow,tip})
 }
 const tail=group(body,0,0,-.28)
 tail.name='dragon-tail'
 shape(tail,petForms.tail,coat,0,.014,-.013,1.48,1.51,2)
 for(let i=0;i<3;i++)carve('crest',tail,cream,0,.158+i*.07,-.13-i*.065,.052,.113-i*.011,.071)
 finishPet(root,'dragon')
 batch(mask);batch(planted);batch(eyes);batch(tail);batch(horns)

 // The longer back and short hem clear the four feet and wing hinges.
 type Costume=Parameters<typeof suitForms>[0]
 function fit(style:Costume){
  const {coat,color}=suitForms(style)
  const jacket=group(body)
  const wrap=shape(jacket,coat,color,0,.014,0,.408,.285,.477)
  wrap.name='dragon-coat'
  finishMesh(wrap,'fur')
  if(style==='bunny'){
   const bib=shape(jacket,coat,0xfff5e3,0,-.06,.308,.231,.173,.192)
   finishMesh(bib,'fur')
  }
  const cap=group(face)
  const {ears}=bonnet(cap,style)
  // Set the long ears wide to leave room for the horns and berry clip.
  if(style==='bunny')for(const ear of ears)ear.position.set(Math.sign(ear.position.x)*.355,.348,.082)
  return {cap,jacket,ears,style}
 }
 const wardrobe:Partial<Record<Costume,ReturnType<typeof fit>>>={}
 let worn:ReturnType<typeof fit>|undefined
 function dress(look:Costume|'base'){
  const next=look==='base'?undefined:(wardrobe[look]??=fit(look))
  if(next===worn)return
  if(worn)worn.jacket.visible=worn.cap.visible=false
  worn=next
  chest.visible=!worn
  if(worn)worn.jacket.visible=worn.cap.visible=true
  face.position.y=worn?.43:.35
  // Bring the tips through the brim, in front of the two long ears.
  horns.scale.x=look==='bunny'?.86:1
  horns.position.set(0,worn?.099:0,worn?.184:0)
 }
 function idle(t:number){
  const cycle=t%7.6,breath=Math.sin(t*2.71)
  const lean=pulse(cycle,2.14,1.02),paw=pulse(cycle,2.19,.64)
  const stretch=pulse(cycle,5.55,1.23),sniff=pulse(cycle,3.35,.54)
  body.position.set(.055*lean,.38+.012*breath+.032*stretch-.022*sniff,0)
  body.rotation.set(.073*sniff-.056*stretch,0,-.095*lean)
  fore.position.set(-.21-.047*paw,.103+.122*paw,.21+.102*paw)
  fore.rotation.x=-.45*paw
  face.rotation.set(-.14+.031*breath+.16*sniff,-.32*lean+.23*Math.sin(t*1.37),.16*lean+.035*Math.sin(t*1.6))
  eyes.scale.y=1-.93*(pulse(cycle,.86,.095)+pulse(cycle,3.48,.092)+pulse(cycle,5.64,.19))
  tail.rotation.set(.072*breath,.36*Math.sin(t*2.9)-.47*lean,.145*Math.sin(t*2.9-.38))
  if(worn){
   const rabbit=worn.style==='bunny'
   worn.ears.forEach((ear,i)=>{
    const side=i?1:-1
    const twitch=pulse(cycle,1.68+i*.31,.29)
    const tilt=rabbit?(i?-.49:-.26):-.13
    ear.rotation.x=rabbit?(i?.29:-.09)-.18*sniff+.06*breath:0
    ear.rotation.z=side*(tilt+.15*twitch+.074*breath+.12*stretch)
   })
  }
  for(const {side,elbow,tip} of wings){
   elbow.rotation.set(-.17*stretch,side*.19*stretch,side*(.088*breath+.66*stretch))
   tip.rotation.z=side*(.13*Math.sin(t*2.71-.56)+.44*pulse(cycle,5.69,1.06))
  }
 }
 idle(0)
 return {root,idle,dress}
}
