import type {Profile} from '../../render/online/profile.ts'
export type FarmHint={role:number,stamp:number}

// A refresh hint, not a claim. No inventory, crop positions, general save
// revision or private garden status leave the client. Read-only projection is
// still fetched with the viewer's authenticated token. Publish only confirmed
// changes of the exact field data already allowed by that projection.
export function confirmedFarmStamp(profile:Pick<Profile,'state'|'ready'|'pending'|'revision'>,nonce=()=>crypto.getRandomValues(new Uint32Array(1))[0]!){
 let seen=-1,last='',stamp:number|undefined
 return ()=>{
  if(!profile.ready()||profile.pending())return stamp
  const revision=profile.revision()
  if(revision===seen)return stamp
  seen=revision
  const signature=JSON.stringify(profile.state.home.freePlots??[])
  if(signature!==last){
   last=signature
   const value=nonce()>>>0
   stamp=value===stamp?(value+1)>>>0:value
  }
  return stamp
 }
}
// A changed/reconnected publisher invalidates only an already authorized
// bounded read. Older hint/session serials are discarded upstream by live.ts.
export function farmPeerHints(){
 const seen=new Map<number,number>()
 return (peers:readonly FarmHint[])=>{
  let changed=false
  for(const p of peers){
   if(seen.get(p.role)===p.stamp)continue
   seen.set(p.role,p.stamp);changed=true
  }
  return changed
 }
}

export function personalFarmVisibility(profile:Profile|null){
 const projection=profile?.commonFarm?.personal??profile?.personalFarm,observe=farmPeerHints()
 return {enabled:!!projection,publish:profile&&projection?confirmedFarmStamp(profile):undefined,observe(hints:readonly FarmHint[]){if(projection&&observe(hints))projection.invalidate()}}
}
