import * as T from 'three'
import {group} from '../../toys.ts'
import {sculpture,type neighborModel} from './neighbor-model.ts'
import {villagerMotion} from '../../../world/residents/life/villager-motion.ts'
import type {AnimalResident} from '../../../world/residents/roster/animal-residents.ts'
import type {LineCue} from '../../../world/residents/life/porch.ts'

const ink=0x332c31
const blush=0xe7a1a1
const lining=0xeec2b1
const coat=new T.MeshStandardMaterial({vertexColors:true,roughness:.91})
const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.96})
// Biped figures use small baked indexed meshes per moving joint. Torso,
// paws, ears and species silhouettes share a palette and material.
export function animalResidentModel(parent:T.Object3D,spec:AnimalResident,variant=0):ReturnType<typeof neighborModel>{
 const animal=spec.species,root=group(parent),body=group(root),head=group(body,0,1.32,0)
 root.name='animal-resident-'+spec.id
 root.userData.animalSpecies=animal
 const {fur,cream,accent,trim}=spec
 const garment=new T.Color(spec.clothes).lerp(new T.Color(trim),Math.min(.33,.17*variant)).getHex()
 const torso=sculpture(cloth)
 torso.rings(fur,[[.79,.12,.115],[.91,.12,.125],[.99,.105,.104]],16,.86)
 torso.rings(garment,[[.29,.225,.165],[.34,.295,.214],[.57,.285,.215],[.81,.26,.2],[.865,.17,.15]],20,.86)
 torso.rings(trim,[[.33,.298,.217],[.385,.3,.218]],18)
 for(const s of [-1,1])torso.bead(trim,s*.087,.8,.164,.112,.06,.033)
 for(let i=0;i<3;i++)torso.bead(ink,0,.68-i*.085,.217,.025,.025,.014)
 torso.bead(trim,.135,.53,.19,.082,.09,.031)
 torso.mesh(body,'animal-resident-garment')
 const skull=sculpture(coat)
 skull.rings(fur,[[-.47,.12,.15],[-.41,.32,.29],[-.29,.49,.38],[-.05,.56,.435],[.15,.555,.43],[.34,.46,.36],[.46,.29,.24],[.5,.04,.045]],30,.86)
 if(animal==='fox'||animal==='raccoon'||animal==='cat'||animal==='deer'||animal==='dog'||animal==='squirrel'){
  skull.bead(cream,0,-.175,.333,.33,.213,.19)
  for(const s of [-1,1])skull.bead(cream,s*.17,-.13,.335,.19,.15,.13)
 }
 if(animal==='bear'||animal==='rabbit')skull.bead(cream,0,-.157,.35,.27,.19,.146)
 if(animal==='owl')for(const s of [-1,1]){
  skull.bead(cream,s*.213,.017,.328,.245,.283,.147)
  skull.bead(accent,s*.22,.073,.435,.16,.188,.037)
 }
 if(animal==='raccoon')for(const s of [-1,1])skull.bead(accent,s*.224,.045,.352,.23,.145,.12)
 if(animal==='deer')for(const s of [-1,1])for(let k=0;k<3;k++)skull.bead(cream,s*(.28+.047*k),.26+.065*(k%2),.315-.036*k,.039,.048,.022)
 if(animal==='duck'){
  skull.rings(accent,[[-.21,.09,.08,0,.42],[-.16,.205,.22,0,.49],[-.077,.237,.23,0,.5],[.007,.176,.18,0,.475],[.037,.07,.07,0,.435]],20,.78)
 }else if(animal==='owl'){
  skull.rings(trim,[[-.19,.032,.06,0,.48],[-.083,.121,.114,0,.49],[.008,.082,.073,0,.48]],12)
 }else{
  skull.bead(accent,0,-.081,.496,.073,.048,.039)
  for(const s of [-1,1])skull.bead(0x764e43,s*.052,-.2,.497,.063,.022,.014)
 }
 if(animal!=='raccoon'&&animal!=='owl')for(const s of [-1,1])skull.bead(blush,s*.344,-.099,.35,.082,.047,.028)
 skull.mesh(head,'animal-resident-head')
 const ears=sculpture(coat)
 for(const s of [-1,1]){
  const x=s*.34
  if(animal==='rabbit'){
   ears.rings(fur,[[.28,.072,.082,x,-.05],[.48,.127,.104,x,-.05],[.77,.145,.105,x+s*.022,-.03],[1.01,.1,.08,x+s*.07,-.016],[1.08,.019,.024,x+s*.08,-.012]],18)
   ears.rings(lining,[[.48,.058,.023,x,.046],[.69,.081,.027,x+s*.02,.063],[.93,.061,.018,x+s*.06,.063],[.995,.015,.01,x+s*.078,.052]],14)
  }else if(animal==='fox'||animal==='cat'||animal==='owl'||animal==='squirrel'){
   ears.rings(fur,[[.2,.12,.13,x,-.025],[.38,.185,.16,x,-.03],[.61,.108,.087,x+s*.06,-.025],[.78,.018,.02,x+s*.12,-.01]],16,.83)
   ears.rings(animal==='owl'?accent:lining,[[.37,.105,.035,x,.098],[.55,.075,.027,x+s*.047,.052],[.66,.013,.012,x+s*.098,.022]],12,.8)
  }else if(animal==='dog'){
   ears.rings(accent,[[-.33,.07,.055,x+s*.208,-.046],[-.21,.16,.118,x+s*.204,-.04],[.1,.18,.133,x+s*.14,-.05],[.31,.132,.118,x+s*.05,-.045],[.39,.04,.041,x,-.04]],18)
  }else if(animal==='deer'){
   ears.rings(fur,[[.21,.05,.06,x,-.03],[.36,.21,.075,x+s*.116,-.04],[.52,.146,.052,x+s*.23,-.045],[.62,.025,.03,x+s*.34,-.046]],18)
   ears.bead(lining,x+s*.16,.41,.027,.144,.088,.022)
   ears.rings(accent,[[.36,.042,.039,s*.18,-.14],[.56,.049,.048,s*.19,-.14],[.76,.034,.032,s*.26,-.15],[.85,.013,.017,s*.25,-.15]],9)
   ears.rings(accent,[[.63,.022,.023,s*.235,-.14],[.74,.035,.032,s*.34,-.14],[.79,.012,.014,s*.38,-.14]],8)
  }else if(animal==='bear'||animal==='raccoon'){
   ears.bead(fur,x+s*.046,.43,-.043,.205,.22,.127)
   ears.bead(animal==='raccoon'?accent:lining,x+s*.046,.43,.058,.13,.14,.054)
  }
 }
 if(animal==='duck')for(let i=0;i<3;i++)ears.bead(fur,(i-1)*.08,.485+i*.045,-.04,.104,.116+i*.02,.1)
 const earMesh=ears.mesh(head,'animal-resident-ears')
 const eyes=group(head,0,.057,animal==='owl'||animal==='raccoon'?.484:.428)
 for(const s of [-1,1]){
  const eye=sculpture(coat)
  eye.bead(ink,s*.225,0,0,animal==='owl'?.096:.052,animal==='owl'?.108:.075,.042)
  eye.bead(0xfff8e7,s*.225-.016,.024,.036,.016,.018,.012)
  eye.mesh(eyes,'animal-resident-eye')
 }
 const mouth=sculpture(coat)
 mouth.bead(animal==='duck'?0xa66735:ink,0,-.178,animal==='duck'?.712:.503,.043,.012,.014)
 const mouthMesh=mouth.mesh(head,'animal-resident-mouth')
 const tail=group(body,0,.46,-.2),brush=sculpture(coat)
 if(animal==='squirrel'){
  brush.rings(fur,[[-.08,.065,.068,0,0],[.17,.16,.185,0,-.2],[.43,.27,.259,0,-.32],[.78,.27,.25,0,-.38],[1.04,.166,.19,0,-.24],[1.12,.042,.046,0,-.16]],20)
  brush.bead(accent,0,.78,-.5,.19,.28,.1)
 }else if(animal==='fox'||animal==='raccoon'||animal==='cat'){
  const long=animal==='cat'
  brush.rings(fur,[[-.05,.055,.055,0,0],[.04,long?.074:.13,long?.07:.13,0,-.17],[.25,long?.084:.205,long?.084:.22,0,-.35],[.48,long?.079:.247,long?.077:.22,.04,-.52],[.61,long?.068:.15,long?.067:.16,.12,-.62]],18)
  brush.rings(animal==='raccoon'?accent:cream,[[.51,.15,.12,.05,-.53],[.62,.139,.14,.13,-.62],[.75,.08,.08,.19,-.66],[.82,.018,.017,.23,-.65]],16)
  if(animal==='raccoon')brush.bead(accent,0,.29,-.36,.21,.093,.23)
 }else brush.bead(animal==='rabbit'||animal==='duck'?cream:fur,0,.09,-.12,.17,.16,.19)
 brush.mesh(tail,'animal-resident-tail')
 const limbs=[-1,1].map(side=>{
  const arm=group(body,side*.277,.73,.01),hand=group(arm,side*.075,-.16,.065)
  const a=sculpture(coat)
  a.bead(garment,side*.025,-.045,.025,.13,.145,.119)
  a.bead(fur,side*.057,-.145,.049,.12,.129,.12)
  a.mesh(arm,'animal-resident-paw')
  const foot=group(root,side*.15,0,0),p=sculpture(coat)
  const toe=animal==='duck'?accent:fur
  p.rings(toe,[[.003,.1,animal==='duck'?.181:.11,0,.05],[.032,.125,animal==='duck'?.21:.155,0,.045],[.12,.113,.145,0,.025],[.2,.08,.075,0,-.01]],14,.85)
  if(animal!=='duck')for(let j=-1;j<=1;j++)p.bead(cream,j*.046,.065,.166,.032,.031,.024)
  p.mesh(foot,'animal-resident-foot')
  const shin=group(root,side*.15,.34,0),l=sculpture(coat)
  l.rings(fur,[[-.27,.075,.08],[-.16,.088,.093],[0,.104,.112]],12)
  l.mesh(shin,'animal-resident-leg')
  return {arm,hand,foot,shin,side}
 })
 const seed=Array.from(spec.id).reduce((a,c)=>(a*31+c.charCodeAt(0))%65521,0)*.017
 const motion=villagerMotion(.15,.31,seed),down=new T.Vector3(0,-1,0),legVector=new T.Vector3()
 function plant(i:number,x:number,lift:number,z:number,turn=0,hipY=.34,shift=0){
  const limb=limbs[i]!
  limb.foot.position.set(x,lift,z);limb.foot.rotation.y=turn
  limb.shin.position.set(limb.side*.15+shift,hipY,0)
  legVector.set(x-limb.shin.position.x,lift+.08-hipY,z)
  limb.shin.scale.y=legVector.length()/.27
  limb.shin.quaternion.setFromUnitVectors(down,legVector.normalize())
 }
 function animate(t:number,speed:number,greet:boolean,speaking=false,_cue?:LineCue){
  const m=motion(t,root.position.x,root.position.z,root.rotation.y,speed,greet,speaking)
  body.position.set(m.shift,-m.drop,0);body.rotation.set(.04*m.nod,-.09*m.stride,.05*m.weight)
  head.rotation.set(.075*m.nod+.024*m.idle,.15*m.glance,.045*m.aware-.035*m.weight)
  eyes.scale.y=Math.max(.07,1-m.blink*.96)
  mouthMesh.scale.y=1+.18*m.voice
  mouthMesh.position.y=.03*m.voice
  tail.rotation.y=.28*m.lag+.12*m.idle
  earMesh.rotation.z=.018*m.lag
  for(let i=0;i<limbs.length;i++){
   const f=m.feet[i]!,limb=limbs[i]!
   plant(i,f.x,f.lift,f.z,f.turn,.34-m.drop,m.shift)
   limb.arm.rotation.x=-.55*m.stride*limb.side*(limb.side<0?1-m.wave:1)
   limb.arm.rotation.z=limb.side<0?-1.79*m.wave:0
  }
 }
 function sit(){
  body.position.y=-.15
  for(let i=0;i<limbs.length;i++)plant(i,limbs[i]!.side*.17,0,.25,0,.19)
 }
 function lounge(asleep:boolean,t:number){
  const breath=Math.sin(t*(asleep?1.3:2.1)+seed)
  body.position.y=-.27+.008*breath
  body.rotation.x=-.13
  for(let i=0;i<limbs.length;i++)plant(i,limbs[i]!.side*.19,.06,.38,0,.13)
  if(asleep){eyes.scale.y=.07;head.rotation.x=.18+.03*breath;head.rotation.z=.16}
 }
 return {root,body,head,leftHand:limbs[1]!.hand,rightHand:limbs[0]!.hand,sleeve:garment,animate,sit,lounge}
}