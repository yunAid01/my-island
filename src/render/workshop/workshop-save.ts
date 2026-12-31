import { restoreTransport,encodeTransport } from '../../world/vehicles/local-transport.ts'
import { islandStorage } from '../online/island-storage.ts'
import { clearTownGround } from '../../world/plaza/new-town.ts'
import { yardBook } from '../homes/yard-book.ts'
import { moveOffFarm } from '../../world/farming/farm-move.ts'
import { settlement } from '../../world/land/settlement.ts'
import { retireAnnex } from '../../world/homes/annex.ts'
import type { Host } from './contracts.ts'
export function workshopSave(ctx:Host,key:string){
 let temporary=false
 const book=yardBook(ctx.profile)
 let savedRaw:string|null=null
 const load=()=>{
  let raw:string|null=null
  try{raw=islandStorage.getItem(key)}catch{ /* no local store */ }
  savedRaw=raw;book.restore(raw)
  const home=settlement(raw);restoreTransport(home,raw,ctx.localTransport===true);return home
 }
 const s=ctx.profile?.state.home??load();clearTownGround(s);moveOffFarm(s);retireAnnex(s)
 function save(){
  if(ctx.profile){temporary=!ctx.profile.change();return !temporary}
  try{const raw=encodeTransport(s,book.encode(s));islandStorage.setItem(key,raw);savedRaw=raw;temporary=false}
  catch{temporary=true;ctx.notice('저장 공간이 부족해 이번 접속 동안만 유지돼.')}
  return !temporary
 }
 function saveTransport(){
  if(ctx.profile||!ctx.localTransport)return false
  try{if(islandStorage.getItem(key)!==savedRaw){ctx.notice('다른 창에서 저장했어요. 새로고침 후 다시 구매해 줘.');return false}}catch{return false}
  return save()
 }
 return {book,s,save,saveTransport,load,temporary:()=>temporary}
}
