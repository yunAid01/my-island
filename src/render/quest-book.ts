import {islandStorage} from './island-storage.ts'
import type {Profile} from './profile.ts'
import {dailyQuest,validDaily,type Daily} from '../world/daily.ts'
import type {Settlement} from '../world/settlement.ts'

export function questBook(profile:Profile|null,active:()=>number,home:Settlement,save:()=>void,notice:(s:string)=>void){
 const locals=new Map<number,Daily|undefined>()
 const key=(owner:number)=>'kkuik.daily.v1.'+owner
 function read(owner:number){
  if(profile)return profile.state.daily
  if(!locals.has(owner)){
   let raw
   try{raw=JSON.parse(islandStorage.getItem(key(owner))??'null')}catch{ /* storage unavailable */ }
   locals.set(owner,validDaily(raw)?raw:undefined)
  }
  return locals.get(owner)
 }
 return (who:number,name:string)=>{
  const owner=active(),saved=read(owner)
  const offer=dailyQuest(home,saved,who,Date.now())
  if(!offer)return
  const {text}=offer
  return {text,label:name+' · '+text,run:()=>{
   if(profile?.locked()){notice('저장 상태를 먼저 확인해 줘.');return}
   if(owner!==active()||read(owner)!==saved)return
   const current=dailyQuest(home,saved,who,Date.now())
   if(current?.text!==text){notice('부탁이 바뀌었어. 다시 말을 걸어 줘.');return}
   const {daily,message}=current.run()
   if(daily){
    if(profile)profile.state.daily=daily
    else{
     locals.set(owner,daily)
     try{islandStorage.setItem(key(owner),JSON.stringify(daily))}catch{ /* in-memory play */ }
    }
    save()
   }
   notice(message)
  }}
 }
}
