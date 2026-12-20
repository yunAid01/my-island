import * as T from 'three'
import {forms} from './forms.ts'
import {oval,group,shape,batch} from './toys.ts'
export function companion(scene:T.Scene,dragon:boolean){
 const root=group(scene),body=group(root,0,.38,0),face=group(body,0,.35,.23)
 const coat=dragon?0x5cceac:0xfff9e9,cream=0xffe7af,ink=0x382638
 const ears:T.Mesh[]=[],wings:T.Group[]=[],paws:T.Mesh[]=[]
 const trunk=group(body),mask=group(face)
 oval(trunk,coat,0,0,0,.37,.31,.43)
 oval(trunk,dragon?cream:0xf26458,0,.14,.24,.33,.12,.26)
 oval(trunk,0xffbd4d,0,.085,.49,.061)
 oval(mask,coat,0,0,0,.48,.397,.41)
 const eyes=group(face)
 for(const s of [-1,1]){
  for(const z of [-.18,.21]){
   const paw=oval(root,coat,s*.21,.124,z,.127,.124,.162)
   paw.name='paw-'+paws.length;paws.push(paw)
  }
  oval(eyes,ink,s*.177,0,.381,.047,.062,.041)
  oval(eyes,0xffffff,s*.177-.012,.021,.414,.015)
  oval(mask,0xf99084,s*.29,-.09,.322,.072,.038,.04).rotation.y=s*.66
  if(dragon){
   shape(mask,forms.feather,cream,s*.25,.26,0,.35,.3,.51).rotation.z=-s*.25
   const wing=group(body,s*.27,.16,-.18)
   for(let i=0;i<3;i++)shape(wing,forms.feather,i===1?0x95e3b6:0x31ad98,0,0,0,.49,.51-i*.08,.35).rotation.z=-s*(.61+i*.48)
   wings.push(wing)
  }else{
   ears.push(shape(face,forms.ear,0xe9d9c4,s*.38,.19,0,s*.43,.55,.67))
   for(let i=0;i<3;i++)oval(mask,coat,s*(.084+.088*i),.32-.038*i,.12,.13,.12,.15)
  }
 }
 oval(mask,dragon?cream:coat,0,-.118,.354,.214,.126,.116)
 if(!dragon)oval(mask,ink,0,-.073,.464,.075,.048,.033)
 else for(const s of [-1,1])oval(mask,ink,s*.064,-.092,.468,.019)
 const tail=group(body,0,0,-.28)
 oval(tail,coat,0,.09,-.196,.14,.145,.29).rotation.x=.53
 if(dragon)for(let i=0;i<3;i++)oval(tail,cream,0,.224+i*.024,-.11-i*.13,.052,.117-i*.018,.075)
 else oval(tail,coat,0,.24,-.33,.17)
 batch(mask);batch(trunk)
 let phase=0
 function animate(t:number,distance=0){
  phase=(phase+distance*Math.PI/.32)%(2*Math.PI)
  const walk=distance>.0001?1:0
  paws.forEach((paw,i)=>{
   const q=phase+((i===0||i===3)?0:Math.PI)
   paw.position.y=.124+walk*.09*Math.max(0,Math.cos(q))
   paw.position.z=(i%2?.21:-.18)+walk*.09*Math.sin(q)
   paw.rotation.x=walk*.23*Math.sin(q)
  })
  body.position.y=.38+.012*Math.sin(t*3)+walk*.033*Math.abs(Math.sin(phase))
  face.rotation.set(-.14+.039*Math.sin(t*2),.27*Math.sin(t*1.37),.087*Math.sin(t*1.6))
  tail.rotation.y=.55*Math.sin(t*(dragon?3:6))
  eyes.scale.y=(t+.4)%3.2<.125?.1:1
  for(const ear of ears)ear.rotation.x=.14*Math.sin(t*3-.6)
  wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*.25*Math.sin(t*5))
 }
 return {root,animate,idle:(t:number)=>animate(t,0)}
}
