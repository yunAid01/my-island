import {islandNow} from '../../island-time.ts'
import {islandStorage} from '../online/island-storage.ts'
import type {Profile} from '../online/profile.ts'
import {validDaily} from '../../world/quests/daily.ts'
import {hourlyQuest,migrateQuests,questProgress,validQuests,type Quests} from '../../world/quests/hourly-quests.ts'
import type {Settlement} from '../../world/land/settlement.ts'
import type {questPages} from './quest-pages.ts'

type Local={quests:Quests,raw:string|null,temporary?:boolean}
const key=(owner:number)=>'kkuik.quests.v1.'+owner
function parse(raw:string|null):unknown{
 try{return JSON.parse(raw??'null')}catch{return null}
}

export function questBook(profile:Profile|null,active:()=>number,home:Settlement,save:()=>void,notice:(s:string)=>void){
 const locals=new Map<number,Local>()
 // Nearby prompts run every frame. Check device storage again only on a
 // deliberate interaction, keeping the same object identity between prompts.
 function read(owner:number,refresh=false){
  if(profile?.state.quests)return profile.state.quests
  const prior=locals.get(owner)
  if(prior&&(!refresh||profile||prior.temporary))return prior.quests
  let raw:string|null=null,legacy:unknown=profile?.state.daily
  if(!profile)try{
   raw=islandStorage.getItem(key(owner))
   if(prior&&prior.raw===raw)return prior.quests
   if(!raw)legacy=parse(islandStorage.getItem('kkuik.daily.v1.'+owner))
  }catch{if(prior)return prior.quests}
  const saved=parse(raw)
  const quests=validQuests(saved)?saved:migrateQuests(home,validDaily(legacy)?legacy:undefined,islandNow())
  locals.set(owner,{quests,raw})
  return quests
 }
 function write(owner:number,quests:Quests){
  if(profile){
   profile.state.quests=quests
   delete profile.state.daily
  }else{
   const entry:Local={quests,raw:JSON.stringify(quests)}
   locals.set(owner,entry)
   try{islandStorage.setItem(key(owner),entry.raw!)}catch{entry.temporary=true}
  }
  save()
 }
 function offer(who:number,name:string){
  const owner=active(),saved=read(owner)
  const action=hourlyQuest(home,saved,who,islandNow())
  if(!action)return
  const {text}=action
  return {text,label:name+' · '+text,run:()=>{
   if(profile?.locked()){notice('저장 상태를 먼저 확인해 줘.');return}
   if(owner!==active()||read(owner,true)!==saved)return
   const current=hourlyQuest(home,saved,who,islandNow())
   if(current?.text!==text){notice('부탁이 바뀌었어. 다시 말을 걸어 줘.');return}
   const {quests,message}=current.run()
   if(quests)write(owner,quests)
   notice(message)
  }}
 }
 let pages:ReturnType<typeof questPages>|undefined
 async function show(){
  const owner=active()
  const view=await import('./quest-pages.ts').catch(()=>undefined)
  if(owner!==active())return
  if(!view){notice('퀘스트 수첩을 열지 못했어. 다시 접속해 줘.');return}
  read(owner,true)
  pages??=view.questPages()
  pages.show(now=>owner===active()?questProgress(home,read(owner),now):undefined,view.readLifeEvaluation(profile,home,owner))
 }
 return Object.assign(offer,{show,open:()=>pages?.open()??false})
}
