import {isResident,type ResidentId} from './living-cast.ts'
// All IDs and story text are fixed game data. No economic rewards or access grants.
export const cases=[
 {id:'lost-fish',title:'빈 액자의 물고기',clues:[{resident:'jiwon',line:'액자 뒤에 조그만 물고기 비늘이 있었어.'},{resident:'fish',line:'노을 때 바다로 돌아가는 빛을 봤어.'},{resident:'yejin',line:'액자는 잡은 물고기보다 함께 본 추억을 담으려는 거였어.'}],answer:'물고기의 비밀은 함께한 노을 사진이었어.'},
 {id:'flag-trail',title:'깃발의 작은 기호',clues:[{resident:'beomjin',line:'깃발 모서리에 작은 발자국 기호가 있지.'},{resident:'taeyoung',line:'그래 .. 그 기호는 잠깐 쉬는 자리야.....'},{resident:'seoyeon',line:'모두의 속도로 완주하는 길을 그렸어.'}],answer:'깃발은 누구도 뒤처지지 않는 휴식 코스의 지도였어.'},
 {id:'siru-photo',title:'사라진 간식 사진',clues:[{resident:'hyerin',line:'시루가 카메라 앞에 자꾸 앉아 있엉.'},{resident:'kang',line:'사진 뒤편에 간식 바구니가 찍혔어.'},{resident:'peace',line:'누구나 웃을 수 있는 사진 실험 대성공!'}],answer:'시루와 친구들이 함께 찍으려고 간식을 준비했어.'}
] as const
type CaseId=typeof cases[number]['id']
type Entry={id:CaseId,mask:number,solved:boolean}
type Snapshot={world:string,entries:Entry[]}
const worlds=['kkuik','dkrc','janghowon','healing','boksul','gang-park-park-min','hyoseon-hyerin'] as const
const validWorld=(w:string)=>worlds.some(x=>x===w)
const validActor=(n:number)=>Number.isInteger(n)&&n>=0&&n<5
export function detective(world:string,raw:unknown={}){
 const entries=new Map<CaseId,Entry>()
 const restore=raw as Partial<Snapshot>
 if(validWorld(world)&&restore?.world===world&&Array.isArray(restore.entries))for(const item of restore.entries){
  const story=cases.find(c=>c.id===item?.id)
  if(story&&Number.isInteger(item.mask)&&item.mask>=0&&item.mask<8&&typeof item.solved==='boolean'&&(!item.solved||item.mask===7))
   entries.set(story.id,{id:story.id,mask:item.mask,solved:item.solved})
 }
 const progress=(story:CaseId)=>({...entries.get(story)??{id:story,mask:0,solved:false}})
 const available=(id:ResidentId)=>isResident(id)?cases.flatMap(c=>c.clues.flatMap((clue,index)=>clue.resident===id?[{caseId:c.id,title:c.title,index,line:clue.line,found:!!(progress(c.id).mask&(1<<index))}]:[])):[]
 return {available,progress,
  discover(actor:number,caseId:string,index:number,resident:ResidentId){
   const story=cases.find(c=>c.id===caseId)
   if(!validWorld(world)||!validActor(actor)||!story||!Number.isInteger(index)||story.clues[index]?.resident!==resident)return false
   const old=progress(story.id),mask=old.mask|(1<<index);if(mask===old.mask)return false
   entries.set(story.id,{...old,mask});return true
  },
  solve(actor:number,caseId:string){const story=cases.find(c=>c.id===caseId);if(!validWorld(world)||!validActor(actor)||!story)return
   const old=progress(story.id);if(old.mask!==7||old.solved)return
   entries.set(story.id,{...old,solved:true});return story.answer
  },
  snapshot:():Snapshot=>({world,entries:[...entries.values()].map(e=>({...e}))})
 }
}
