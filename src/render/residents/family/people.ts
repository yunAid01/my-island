import {jobPose,type StaffJob} from '../../staff/work-motions.ts'
import * as T from 'three'; import {roundHair} from '../../people/posterior-head.ts'
import type {ClerkId} from '../../../world/residents/family/clerks.ts'
import {folkRig} from '../../people/folk-rig.ts'
import type {Build} from '../../people/folk-spec.ts'
import {kit,shade,type Kit} from '../newcomers/kit.ts'
import {clay,type Point} from '../newcomers/clay.ts'
import {cloth} from '../../people/folk-materials.ts'
import {hairShell} from './hair.ts'
import {familyFace,sheets} from './ink.ts'

type Person={build:Omit<Build,'head'|'tone'>,hair:number,shell:Parameters<typeof hairShell> extends [unknown,...infer R]?R:never,wear:(k:Kit)=>void,bring:(k:Kit)=>void}
const green=0x3e873f,deep=0x1f5a22,grain=0xffdb02
function ears(k:Kit,tone:number,sides:readonly number[],w:number,h:number,y:number){
 for(const s of sides){k.hair.bead(tone,s*.72,y,-.02,w,h,.1);k.hair.bead(shade(tone,-.09),s*.745,y-.01,.066,w*.5,h*.6,.03)}
}
// A flat leaf in one piece, widest in the middle and pointed at the tip.
function leaf(k:Kit,c:number,a:Point,b:Point,w:number){
 k.body.rings(c,[0,.1,.25,.42,.6,.76,.88,.96,1].map((u,i)=>[a[1]+(b[1]-a[1])*u,w*[.18,.45,.8,1,.95,.72,.42,.17,.02][i]!,.022,a[0]+(b[0]-a[0])*u,a[2]+(b[2]-a[2])*u]),14)
}
export const people:Record<ClerkId,Person>={
 produce:{hair:0x2a2010,build:{top:0xf6efe0,bottom:0x4c7590,shoe:0x5a4a30,style:'tee',legs:'pants',pose:'free',girth:1.12},
  shell:[[[285,452],[327,312],[372,358],[400,308],[437,332],[465,282],[513,306],[540,248],[585,274],[607,234],[650,254],[686,230],[736,282]],[[-108,.1],[-125,-.16],[-150,-.24],[180,-.26],[150,-.24],[125,-.16],[108,.1]]],
  wear(k){
   ears(k,sheets.produce.tone,[-1,1],.15,.22,-.03)
   // Two overlapping sweeps on the crown, as drawn.
   k.hair.sweep(0x35290f,[[-.6,.3,.2],[-.49,.47,.2],[-.27,.585,.17]],.055,.02);k.hair.sweep(0x35290f,[[-.02,.64,.08],[.25,.6,.08],[.42,.5,.1]],.055,.02)
   // Dungarees, a towel round the neck, and the year's best rice.
   k.body.rings(0x4c7590,[[.44,.275,.215],[.62,.262,.208],[.7,.2,.212,0,.012]],18,.86);for(const s of [-1,1]){k.tube(k.body,0x4c7590,[[s*.14,.66,.215],[s*.16,.8,.17],[s*.16,.88,.02],[s*.13,.7,-.2]],.03);k.body.bead(0xe6b84a,s*.14,.68,.232,.028,.028,.02)}
   k.scarf(0xffffff,0x9cc9dd)
  },
  bring(k){
   for(const [x,b] of [[.4,.56],[.47,.6]] as const)k.tube(k.body,green,[[x-.06,.28,.4],[x,.7,.42],[b,1.12,.4]],.045,.03)
   leaf(k,deep,[.62,1.2,.36],[.6,2.02,.3],.105);leaf(k,green,[.52,.98,.43],[1.02,1.86,.36],.115);leaf(k,deep,[.62,1.08,.38],[1.2,1.42,.32],.085)
   for(const [x,y,n,s] of [[.56,1.38,3,-1],[.86,1.3,3,1],[.74,1.12,4,-.5],[.78,1.76,3,1],[.62,1.16,2,-.6]] as const)for(let i=0;i<n;i++)k.body.bead(grain,x+s*.06*i,y-.135*i,.46,.05,.075,.05)
  }},
 orchard:{hair:0x2e2110,build:{top:0xfff3df,bottom:0xd9785f,shoe:0x8a4b3a,style:'dress',legs:'socks',pose:'free',girth:1},
  shell:[[[188,420],[238,382],[288,275],[330,217],[371,213],[410,196],[448,196],[500,246],[522,330],[540,400],[590,480],[640,500]],[[-103,.1],[-122,-.3],[-150,-.45],[180,-.47],[150,-.45],[122,-.42],[95,-.36],[76,-.28]],.1],
  wear(k){const c=0x2e2110
   ears(k,sheets.orchard.tone,[-1],.15,.175,-.06)
   // The ends flick outward behind the ear.
   k.hair.sweep(c,[[-.5,-.12,-.2],[-.62,-.36,-.14],[-.76,-.44,-.08],[-.9,-.4,-.04]],.14,.05);k.hair.sweep(c,[[.6,-.1,.02],[.68,-.36,0],[.8,-.47,.02],[.92,-.43,.04]],.12,.05);k.hair.sweep(c,[[-.42,-.2,-.3],[-.55,-.48,-.24],[-.72,-.56,-.16]],.12,.04)
   // Apron with an apple pocket.
   k.body.rings(0xf08c78,[[.3,.345,.283],[.58,.25,.207],[.74,.16,.205,0,.012]],20,.86);k.body.bead(0xd8413c,0,.47,.27,.07,.065,.03);k.body.bead(0x5aa84f,.03,.545,.262,.04,.018,.02)
   for(const s of [-1,1])k.tube(k.body,0xf08c78,[[s*.12,.72,.2],[s*.16,.85,.12],[s*.13,.88,-.06]],.022)
  },
  bring(k){
   // Her flower pot: two broad leaves and one pink flower.
   k.body.rings(0x654a26,[[.42,.15,.15,.42,.42],[.72,.215,.215,.45,.42],[.78,.23,.23,.455,.42]],20);k.body.rings(0x4a3520,[[.77,.2,.2,.455,.42],[.785,.02,.02,.455,.42]],16)
   leaf(k,0x8fee94,[.42,.8,.4],[.5,1.42,.36],.13);leaf(k,0x55ce5c,[.52,.8,.38],[.96,1.38,.3],.13);leaf(k,0x55ce5c,[.55,.78,.42],[.98,.86,.4],.09)
   for(const [a,b] of [[[.43,.86,.44],[.49,1.34,.4]],[[.58,.9,.42],[.88,1.26,.34]]] as const)k.tube(k.body,0x2f7d3a,[a,b],.009)
   for(let i=0;i<5;i++){const a=i*1.257+.35;const at=(r:number):Point=>[.66+Math.sin(a)*r,.93+Math.cos(a)*r,.6];k.tube(k.body,0xff90c6,[at(.04),at(.12),at(.19)],.036,.052)};k.body.bead(0xe2400f,.66,.93,.63,.055,.055,.035)
  }},
 fish:{hair:0x22211d,build:{top:0x2f4358,bottom:0x3b3f46,shoe:0xf2c23a,style:'tee',legs:'pants',pose:'free',girth:1.05},
  shell:[[[186,444],[228,356],[285,410],[318,354],[352,400],[386,356],[437,402],[488,342],[530,378],[566,342],[615,386],[650,356],[678,404]],[[-108,.08],[-125,-.14],[-150,-.22],[180,-.24],[150,-.22],[125,-.14],[108,.08]]],
  wear(k){
   ears(k,sheets.fish.tone,[-1,1],.15,.2,-.04)
   k.hair.sweep(0x22211d,[[-.4,.52,.08],[-.5,.62,.08],[-.53,.72,.08],[-.47,.8,.08]],.075,.015);k.hair.sweep(0x32302a,[[.06,.64,.1],[.24,.58,.2],[.34,.47,.28]],.055,.02)
   // A rubber apron, and today's catch over the arm.
   k.body.rings(0x2f8bbd,[[.24,.3,.235],[.5,.268,.212],[.72,.19,.212,0,.01]],20,.86);for(const s of [-1,1])k.tube(k.body,0xf3f0e4,[[s*.14,.7,.205],[s*.17,.85,.12],[s*.13,.89,-.06]],.02);k.body.rings(0xf3f0e4,[[.49,.276,.219],[.52,.274,.218]],20,.86)
  },
  bring(k){
   const c=0x7fb0d0;k.body.bead(c,.47,.72,.42,.3,.12,.09);k.body.bead(0xe8f2f5,.47,.67,.43,.25,.075,.085);for(const e of [-1,1])k.body.bead(c,.14,.72+e*.07,.42,.09,.05,.03);k.body.bead(c,.46,.84,.42,.11,.05,.03);k.body.bead(0xffffff,.65,.75,.495,.036,.036,.02);k.body.bead(0x17131a,.655,.75,.512,.02,.02,.015)
  }}
}
export function familyModel(parent:T.Object3D,id:ClerkId,busy=true){
 const model=new T.Group(),{build,hair,shell,wear,bring}=people[id],sheet=sheets[id];parent.add(model);model.name='clerk-'+id
 const arms:T.Object3D[]=[]
 const perform=folkRig(model,{...build,head:sheet.head,tone:sheet.tone},id.length*1.9,familyFace(id),(head,body,hand)=>{
  const k=kit(head,body,hand);wear(k);k.finish();roundHair(head)
  // Tailor the clothing, never stretch the rice, flower pot or fish with it.
  for(const o of body.children)if(o instanceof T.Mesh){
   o.scale.set(1.42,1,1.36)
   if(o.name==='new-body'){o.scale.x*=1.06;o.scale.z*=1.07}
  }
  for(const o of body.children)if(o instanceof T.Group&&o!==head)o.position.x*=1.42
  if(busy){
   const prop=clay(cloth),at=new T.Group();at.name='clerk-prop-anchor';body.add(at)
   bring({...k,body:prop});prop.finish(at,'clerk-prop')
   at.position.set(.242*build.girth*.42,0,-.013)
  }
  const cap=new T.Mesh(hairShell(sheet,...shell),new T.MeshStandardMaterial({color:hair,roughness:.72,side:T.DoubleSide}));cap.castShadow=true;cap.name='clerk-hair';head.add(cap)
  arms.push(...body.children.filter(o=>o instanceof T.Group&&o!==head&&o.name!=='clerk-prop-anchor'))
 },true)
 // The left arm always holds what they brought along.
 const animate=(...now:Parameters<typeof perform>)=>{perform(...now);arms[1]?.rotation.set(-1.05,0,.1)}
 function work(t:number){
  const role:StaffJob=id==='produce'?'supplies':id==='orchard'?'flowers':'market',pose=jobPose(role,t)
  // The second arm keeps its actual held rice/fruit/fish pose; the free hand
  // makes the sorting/inspecting gesture without moving its display prop.
  arms[0]?.rotation.set(pose.left,0,pose.leftZ)
 }
 return {model,animate,work}
}
