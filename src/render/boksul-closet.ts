import {isBoksulLook,type BoksulLook} from '../world/boksul.ts'
import type {Profile} from './profile.ts'

type Store=Pick<Storage,'getItem'|'setItem'>
const key='kkuik.boksul.v1.yun'

export function boksulCloset(profile:Profile|null,store?:Store){
 let look:BoksulLook='sheep'
 if(profile)look=profile.state.boksul??'sheep'
 else try{
  const saved=(store??localStorage).getItem(key)
  if(isBoksulLook(saved))look=saved
 }catch{ /* The wardrobe still works for the current walk. */ }
 function choose(next:BoksulLook){
  if(!isBoksulLook(next)||profile&&profile.state.role!==0)return false
  look=next
  if(profile){
   profile.state.boksul=next
   return profile.change()
  }
  try{(store??localStorage).setItem(key,next);return true}
  catch{return false}
 }
 return {current:()=>look,choose}
}
