// Synthetic record test double, not a real game write endpoint.
export function syntheticStorage(admission){
 const assets=new Map(),estates=new Map()
 function record(header,scope){
  const member=admission.verify(header)
  if(!member||!['assets','estate'].includes(scope))return null
  const personal=scope==='assets',table=personal?assets:estates
  const key=personal?member.accountId:member.worldId+'/'+member.accountId
  return {table,key,current:table.get(key)??{revision:0,state:personal?{coins:0,inventory:[]}:{house:null,field:[]}}}
 }
 return {
  read(header,scope){const item=record(header,scope);return item?structuredClone(item.current):null},
  write(header,scope,expected,state){
   const item=record(header,scope)
   if(!item||!Number.isSafeInteger(expected)||expected!==item.current.revision)return null
   const next={revision:expected+1,state:structuredClone(state)}
   item.table.set(item.key,next);return structuredClone(next)
  }
 }
}
