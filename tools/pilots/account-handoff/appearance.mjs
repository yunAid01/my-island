import {readPeerLooks} from '../../../src/app/network/account-main-looks.ts'

// Only on successful local load-existing and quota-checked peer snapshots.
// Never retain account ids, profile records, ownership lists or tokens.
export function appearanceRegistry(){
 const entries=new Map()
 const key=(world,p)=>[world,p.role,p.generation].join('/')
 function add(member,row){
  if(!member||row.worldId!==member.worldId)throw Error('Wrong world')
  const look={role:member.role,generation:member.generation}
  for(const k of ['avatar','hair'])if(row.character?.[k]!=null)look[k]=row.character[k]
  for(const k of ['wearing','hat'])if(row.state.wardrobe?.[k]!=null)look[k]=row.state.wardrobe[k]
  readPeerLooks([look],[member])
  entries.set(key(member.worldId,member),look)
 }
 return {add,leave:a=>{if(a)entries.delete(key(a.worldId,a))},
  project:s=>s.peers.map(p=>entries.get(key(s.worldId,p))).filter(Boolean).map(v=>({...v}))}
}
export function projectResponse(res,project){
 return {setHeader:(...args)=>res.setHeader(...args),status(status){
  return {end:bytes=>res.status(status).end(status===200?JSON.stringify(project(JSON.parse(bytes))):bytes)}
 }}
}
