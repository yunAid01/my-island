import {accountSharedTree} from '../../world/accounts/account-resource-site.ts'
import type {homeStand} from '../timber/stand.ts'
// The one shared tree of the account preview stands among the island's own.
export function accountSharedTreeView(stand:ReturnType<typeof homeStand>){
 const {slot}=accountSharedTree,none=()=>0
 let chopping=false
 return (view:{until:number,now:number}|null,body:{action:string,age:number})=>{
  // Server snapshot only; a remote cut shows same stump, never local
  // speculative disappearance or a visual-only reward.
  const until=view?.until??0,now=view?.now??0,felled=until>now,t=performance.now()/1000
  if(body.action==='chop'&&felled&&!chopping)stand.fell(slot,0,t-body.age)
  chopping=body.action==='chop'&&felled
  stand.draw({cut:id=>id===slot?until:0,picked:none},now,t)
 }
}
