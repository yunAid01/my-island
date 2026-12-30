import * as T from 'three'; import {roundPosterior,roundHair} from '../../people/posterior-head.ts'
import type {ClubId} from '../../../world/residents/club/people.ts'
import {trainer} from '../visual/portrait-shoes.ts'
import {garment,limb} from '../../people/folk-body.ts'
import {skullPower,skullRows} from '../../people/folk-rig.ts'
import type {Build} from '../../people/folk-spec.ts'
import {group} from '../../pets/toys.ts'
import {hairShell} from '../family/hair.ts'
import {drawnFace} from '../family/ink.ts'
import {kit,shade,type Kit} from '../newcomers/kit.ts'
import {sculpture,type neighborModel} from '../visual/neighbor-model.ts'
import {neighborStance} from '../visual/neighbor-stance.ts'
import {seoyeonHair,trackTop} from './seoyeon.ts'
import {clubSkin as bare} from './palette.ts'
import {clubFaces,clubSheets} from './ink.ts'
import {lettering,shades} from './wear.ts'
import {taeBuild,taeHair,taeFringe,taeNape,taeSandal} from './taeyoung.ts'

type Shell=Parameters<typeof hairShell> extends [unknown,...infer R]?R:never
type Member={build:Build,hair:number,shell:Shell,ear:readonly [number,number,number],tucked?:1,wear:(k:Kit,head:T.Group)=>void}
// Both have the wide, square jaw of the drawing under the shared skull.
const jaw=[[-.566,.33,.2],[-.548,.5,.35],[-.5,.59,.44],[-.4,.65,.495],[-.265,.675,.54],[-.129,.682,.556],...skullRows.filter(([y])=>y>0)] as [number,number,number][]
export const members:Record<ClubId,Member>={
 taeyoung:{hair:taeHair,ear:[.19,.19,-.12],build:taeBuild,
  shell:[taeFringe,taeNape,.106,.103,-.39],wear(){}},
 beomjin:{hair:0x272727,ear:[.19,.2,-.1],build:{top:0x45475a,bottom:0x005a2b,shoe:0x101012,style:'tee',legs:'shorts',pose:'free',girth:1,sleeve:bare},
  shell:[[[1146,436],[1158,385],[1185,352],[1240,335],[1290,300],[1340,287],[1368,318],[1384,372],[1412,425],[1452,452],[1500,460],[1550,452],[1570,440]],[[106,.08],[116,-.2],[135,-.36],[160,-.34],[180,-.3],[-150,-.24],[-125,-.12],[-106,.08]],.12,.12,-.185],
  wear(k,head){
   k.hair.sweep(0x272727,[[.6,-.1,-.2],[.68,-.3,-.18],[.76,-.4,-.16],[.86,-.41,-.15]],.1,.03)
   head.add(shades())
  }},
 // Long waves parted in the middle, one big ear showing, and the club's track top.
 seoyeon:{hair:0x232122,ear:[.24,.25,-.1],tucked:1,build:{top:0x4038ff,bottom:0xfff6b8,shoe:0xffa08a,style:'tee',legs:'bare',pose:'free',girth:.92,sleeve:0x4038ff},
  shell:[[[545,575],[536,480],[546,420],[570,378],[606,346],[642,331],[672,327],[702,311],[756,303],[815,322],[866,364],[897,420],[908,480]],[[103,-.06],[114,-.3],[130,-.45],[155,-.5],[180,-.5],[-150,-.5],[-125,-.46],[-108,-.4]],.13,.12],
  wear(k){seoyeonHair(k);trackTop(k)}}
}
// Keep the ear cartilage separate from the dyed hair and its brushed finish.
function ears(head:T.Group,tone:number,height:number){
 const f=sculpture()
 for(const s of [-1,1]){
  f.rings(tone,[[-.154,.036,.032,s*.725],[-.127,.092,.072,s*.735],[-.055,.133,.103,s*.74],
   [.046,.138,.112,s*.733],[.118,.098,.083,s*.729],[.144,.043,.044,s*.72]],16,.84)
  f.rings(shade(tone,-.17),[[-.075,.029,.014,s*.775,.082],[-.038,.057,.027,s*.775,.086],
   [.043,.064,.032,s*.778,.083],[.084,.034,.018,s*.759,.08]],14)
  f.bead(tone,s*.736,-.037,.107,.034,.041,.022)
 }
 f.mesh(head,'club-ears').position.y=height
}
export const clubFace=(id:ClubId)=>drawnFace(clubSheets[id],clubFaces[id],'Club '+id)
export function clubModel(parent:T.Object3D,id:ClubId):ReturnType<typeof neighborModel>{
 const {build:own,hair,shell,ear,wear}=members[id],sheet=clubSheets[id],build={...own,tone:sheet.tone}
 const root=group(parent),body=group(root),[wide,high]=sheet.head,headY=1.45-.5*(1-high),head=group(body,0,headY,0)
 root.name='club-'+id;head.scale.set(wide,high,Math.sqrt(wide))
 const {open,shut,talk}=clubFace(id),skull=sculpture(open)
 skull.rings(sheet.tone,jaw,34,skullPower)
 const face=skull.mesh(head,'club-face');roundPosterior(face.geometry)
 garment(body,build,id==='seoyeon'?undefined:g=>{
  const green=id==='taeyoung',rib=green?0x243d31:0x32354a,thread=green?0x456e50:0xc7c6c1
  g.rings(rib,[[.812,.254,.189],[.852,.222,.173],[.867,.197,.156]],20,.85)
  g.rings(thread,[[.473,.249,.193],[.482,.252,.195]],20,.85)
  if(green){
   g.rings(0x365e41,[[.574,.018,.011,.114,.17],[.598,.06,.023,.114,.164],[.709,.057,.023,.114,.166]],16,.76)
   g.rings(thread,[[.693,.06,.025,.114,.166],[.707,.06,.025,.114,.166]],16,.76)
   g.bead(0xc59c61,.115,.669,.193,.011,.011,.006)
  }else for(const side of [-1,1]){
   g.rings(rib,[[.492,.024,.046,.217*side,.031],[.636,.025,.048,.204*side,.026],[.791,.035,.061,.225*side,.043]])
   g.rings(thread,[[.5,.007,.017,.226*side,.058],[.637,.007,.016,.209*side,.07],[.784,.01,.017,.245*side,.068]])
  }
 })
 const shoe=id==='taeyoung'?taeSandal:id==='beomjin'?trainer:undefined
 const right=limb(root,body,build,-1,shoe),left=limb(root,body,build,1,shoe),k=kit(head,body,right.hand)
 if(members[id].tucked){k.hair.bead(sheet.tone,.76,ear[2],-.03,ear[0],ear[1],.12);k.hair.bead(shade(sheet.tone,-.09),.82,ear[2]-.01,.065,ear[0]*.5,ear[1]*.6,.035)}
 else ears(head,sheet.tone,ear[2])
 wear(k,head);k.finish();roundHair(head)
 const print=id==='taeyoung'?undefined:lettering(id,build.girth);if(print)body.add(print)
 for(const piece of body.children)if(piece instanceof T.Mesh){piece.scale.x*=1.42;piece.scale.z*=1.36}
 for(const limb of [right,left])limb.arm.position.x*=1.42
 const cap=new T.Mesh(hairShell(sheet,...shell),new T.MeshStandardMaterial({color:hair,roughness:.72,side:T.DoubleSide}));cap.castShadow=true;cap.name='club-hair';head.add(cap)
 if(!shoe)for(const l of [right,left]){const boot=sculpture();boot.rings(build.shoe,[[-.31,.088,.1],[-.23,.096,.106],[-.215,.08,.09]]);boot.mesh(l.leg!,'club-boot')}
 return {root,body,head,leftHand:left.hand,rightHand:right.hand,sleeve:build.sleeve!,
  ...neighborStance({root,body,head,pair:[right,left],sturdy:true,seed:id.length*1.3,prop:'',face,open,blink:shut,speech:talk,headY})}
}
