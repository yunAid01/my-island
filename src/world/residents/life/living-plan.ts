import {residentIds,type ResidentId} from '../dialogue/living-cast.ts'
import {livingHash,type Context} from '../dialogue/context-talk.ts'
// Plans are opportunities, not teleport destinations. Only route adapters with
// collision-verified path and existing scene action may move a model.
export type Activity='home'|'shop'|'train'|'fish'|'swim'|'run'|'pet'|'campfire'|'picnic'|'rest'
const outdoors:readonly Activity[]=['fish','swim','run','pet','picnic','train']
const indoors:readonly Activity[]=['home','shop','rest','pet']
const preferences:Partial<Record<ResidentId,readonly Activity[]>>={
 beomjin:['run','train','pet'],taeyoung:['rest','run','train'],seoyeon:['run','picnic','train'],
 chicken:['run','shop','pet'],toast:['rest','shop','train'],spoon:['fish','shop','run'],peace:['pet','train','swim'],
 hyerin:['pet','picnic','swim'],hyoseon:['swim','shop','picnic'],jiwon:['fish','pet','train'],yejin:['picnic','shop','pet']
}
export type LivingOpportunity={activity:Activity,members:readonly ResidentId[],slot:number}
export function livingOpportunity(world:string,context:Context,available:readonly ResidentId[]=residentIds):LivingOpportunity|undefined{
 if(!world||!Number.isFinite(context.day)||!Number.isFinite(context.hour)||context.hour<0||context.hour>=24)return
 const slot=Math.floor(context.hour*4),seed=world+'/'+context.day+'/'+slot
 const active=residentIds.filter(id=>available.includes(id))
 if(!active.length)return
 const possible=context.hour<6||context.hour>=23?['home','rest'] as const:context.weather==='rain'||context.weather==='snow'?indoors:context.hour>=20?['campfire','rest','pet','train'] as const:outdoors
 const activity=possible[livingHash(seed)%possible.length]!
 // Joint outings can include anyone, but preferences influence order.
 const ordered=active.map(id=>({id,rank:livingHash(seed+'/'+id)+(preferences[id]?.includes(activity)?0:2**32)})).sort((a,b)=>a.rank-b.rank)
 return {activity,slot,members:ordered.slice(0,Math.min(5,2+livingHash(seed+'/count')%4)).map(x=>x.id)}
}
