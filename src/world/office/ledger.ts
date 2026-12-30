import {crops,duration,prices,rice,produceName,stage,type Settlement} from '../land/settlement.ts'
import {bedsPerField,fields} from '../farming/fields.ts'
import {bedSites,meadows,type Task} from '../farming/meadow.ts'

// The farm as a stock list. Every row is a real bed: what the sheet calls a
// state is the one job that bed is waiting for.
export type Target={kind:'bed',i:number}|{kind:'grass',i:number}|{kind:'free',x:number,z:number}
export type Job=Exclude<Task,'restore'>
export type Row={key:string,target:Target,store:string,item:string,percent:number|undefined,state:string,job?:Job,due?:number,place:string,crop:number}
type Soil={crop:number,watered:number,dug:boolean}

export const wares=['당근(특)','토마토(완숙)','호박(단)','쌀(햅)'] as const
export const states={dig:'등록 전',plant:'발주 대기',water:'검수 필요',harvest:'출고 가능',grow:'진행 중'} as const
const verbs={dig:'땅파기',plant:'심기',water:'물주기',harvest:'수확'} as const

function row(key:string,target:Target,store:string,place:string,p:Soil,now:number):Row{
 const n=stage(p,now),job:Job|undefined=!p.dug&&n<0?'dig':n<0?'plant':n===0?'water':n===3?'harvest':undefined
 const due=n>0?p.watered+duration[p.crop]!:undefined
 return {key,target,store,place,crop:p.crop,item:p.crop<0?'':wares[p.crop]!,job,state:states[job??'grow'],due,
  percent:n<0?undefined:due===undefined?0:Math.min(100,Math.floor((now-p.watered)*100/duration[p.crop]!))}
}
export function stockRows(s:Settlement,now:number):Row[]{
 const beds=s.plots.map((p,i)=>{
  const field=Math.floor(i/bedsPerField)
  return row('bed'+i,{kind:'bed',i},(field+1)+'창고',(fields[field]?.name??'텃밭')+' '+(i%bedsPerField+1)+'번',p,now)
 })
 const half=bedSites.length/meadows.length
 const grass=(s.meadow?.beds??[]).flatMap((p,i)=>p?[row('grass'+i,{kind:'grass',i},(fields.length+1+Math.floor(i/half))+'창고',
  meadows[Math.floor(i/half)]!.name+' '+(i%half+1)+'번',p,now)]:[])
 const free=(s.freePlots??[]).filter(p=>p.region==='home').map((p,i)=>
  row('free'+p.x+'/'+p.z,{kind:'free',x:p.x,z:p.z},'외부 보관','내 밭 '+(i+1)+'번',p,now))
 return [...beds,...grass,...free]
}
/** What selecting the cell really does, written the way a sheet would. */
export const formula=(r:Row)=>r.job?'='+verbs[r.job]+'('+(r.crop<0?'':produceName(r.crop)+', ')+r.place+')':'=자라는중('+produceName(r.crop)+', '+r.place+')'
/** Seeds that can go into this bed, or why none can. */
export function orders(s:Settlement,target:Target){
 const shared=target.kind==='bed'
 return crops.flatMap((name,crop)=>{
  const left=s.seeds?.[crop]??0
  // The first four beds are the shared garden, which does not grow rice.
  if(shared?target.i<bedsPerField&&crop===rice:!left)return []
  return [{crop,label:wares[crop]!,real:name+' 씨앗'+(shared?'':' '+left+'개')}]
 })
}
export function refusal(s:Settlement,r:Row){
 if(r.job==='water'&&!s.can)return '물뿌리개가 없어요. 마일 상점에서 '+prices.can+'마일에 살 수 있어요.'
 if(r.job==='plant'&&!orders(s,r.target).length)return '씨앗이 없어요. 마일 상점에서 살 수 있어요.'
 return r.job?'':'아직 자라는 중이에요.'
}
export const totals=(s:Settlement):[string,number][]=>[['예산 잔액',s.miles],['누적 출고',s.harvested],
 ...wares.map((name,i):[string,number]=>[name,s.stock[i]??0])]
