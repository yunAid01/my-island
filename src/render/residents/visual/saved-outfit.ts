import {islandStorage} from '../../online/island-storage.ts'

export function savedOutfit(key:string,count:number){
 try{
  const n=Number(islandStorage.getItem(key))
  if(Number.isInteger(n)&&n>=0&&n<count)return n
 }catch{ /* Storage can be disabled in private windows. */ }
 return 0
}
