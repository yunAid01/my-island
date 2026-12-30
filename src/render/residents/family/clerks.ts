import type * as T from 'three'
import {ground} from '../../../world/travel/journey.ts'
import {span,rise} from '../../../world/harbor/harbor.ts'
import {clerks,nearClerk,type Clerk,type ClerkId} from '../../../world/residents/family/clerks.ts'
import {clerkLines} from '../../../world/residents/family/talk.ts'
import {contactShade} from '../../sky/daylight.ts'
import {group} from '../../pets/toys.ts'
import {travelDialogue} from '../../travel/travel-dialogue.ts'
import {residentGreeting,mysteryActions} from '../dialogue/living-controls.ts'
import {familyModel} from './people.ts'

const turnTo=(from:number,to:number)=>Math.atan2(Math.sin(to-from),Math.cos(to-from))
// The clerks at their three counters. Each asks first: a talk, or shopping?
export function familyClerks(home:T.Object3D){
 const chat=travelDialogue(),told:Record<ClerkId,string[]>={produce:[],orchard:[],fish:[]}
 let host:Clerk|undefined,last=-1
 const staff=clerks.map(c=>{const y=ground('home',0,c.x,c.z)??0,at=group(home,c.x/span,y/rise,c.z/span);at.scale.set(1/span,1/rise,1/span);return {...c,y,at,figure:undefined as ReturnType<typeof familyModel>|undefined}})
 function talk(c:Clerk,reset:()=>void,buy:()=>void){
  host=c
  chat.start({names:[c.name],members:[0],lines:[residentGreeting(c.id,'street','shop'),...clerkLines(c.id,told[c.id])].map(text=>({who:0,text})),reset,leave:'그만 듣기',last:'또 올게!',actions:[{text:c.buy,run:buy},...mysteryActions(c.id)]})
 }
 function greet(c:Clerk,reset:()=>void,buy:()=>void){
  host=c
  chat.start({names:[c.name],members:[0],lines:[{who:0,text:c.ask}],reset,ask:true,leave:'다음에 올게',actions:[{text:'대화할래',run:()=>talk(c,reset,buy)},{text:c.buy,run:buy}]})
 }
 return {
  nearby(x:number,z:number,buy:Record<ClerkId,()=>void>,reset:()=>void){
   const c=nearClerk(x,z)
   return c&&{label:c.shop+' · '+c.name+'에게 말 걸기',run:()=>greet(c,reset,buy[c.id])}
  },
  tick(t:number,p:{x:number,z:number}){
   const dt=last<0?1:Math.max(0,t-last),voice=chat.now();last=t
   let made=false
   for(const c of staff){
    const far=Math.hypot(p.x-c.x,p.z-c.z);c.at.visible=far<40
    if(far>=40||!c.figure&&made)continue
    if(!c.figure){made=true;c.figure=familyModel(c.at,c.id);contactShade(c.figure.model,1.3)();c.figure.model.rotation.y=c.yaw}
    const {model,animate,work}=c.figure,near=far<3.6,face=near?Math.atan2(p.x-c.x,p.z-c.z):c.yaw,talking=!!voice&&host?.id===c.id
    model.rotation.y+=turnTo(model.rotation.y,face)*(1-Math.exp(-dt*7))
    animate(t,c.x,c.z,model.rotation.y,0,near&&!talking,0,undefined,c.y,talking?voice.speaking?'talk':'hear':undefined)
    if(!near&&!talking)work(t)
   }
  }
 }
}
