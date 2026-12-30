import {memberAt} from '../../world/homes/house-lots.ts'

// Clothes for the face belong to the person: one choice of character and hair
// follows an account through all of its worlds on this device.
const look=/^kkuik\.(?:avatar|hair)\.v1\.[01]$/
export const lookKey=(account:string,key:string)=>look.test(key)?'kkuik.look.'+account+'.'+key:undefined
const old:Readonly<Record<string,readonly [string,number]>>={jiwon:['',0],yejin:['',1],hyoseon:['kkuik.visitor.2.',0],hyerin:['kkuik.visitor.3.',1]}
// Four of them already chose a look on the old island. Copy it once and leave
// the original where it is.
export function seedLooks(role:number,store:Pick<Storage,'getItem'|'setItem'>){
 const account=memberAt(role),from=account&&old[account]
 if(!from)return
 for(const kind of ['avatar','hair']){
  const key='kkuik.'+kind+'.v1.'+from[1],mine=lookKey(account,key)!
  try{
   const before=store.getItem(from[0]+key)
   if(before!==null&&store.getItem(mine)===null)store.setItem(mine,before)
  }catch{ /* Private browsing keeps the plain character. */ }
 }
}
