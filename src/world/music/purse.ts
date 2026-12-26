// Tells when miles leave the purse, whichever shop took them. A purse that was
// just swapped for another save is only read, never counted as spending.
export function purseWatch<Purse extends {miles:number}>(read:()=>Purse){
 let purse=read(),last=purse.miles
 return ()=>{
  const now=read(),spent=now===purse?last-now.miles:0
  purse=now;last=now.miles
  return spent>0?spent:0
 }
}
