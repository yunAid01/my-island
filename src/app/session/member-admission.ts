import {selectGuestStorage} from '../../render/online/island-storage.ts'
import {memberAt} from '../../world/homes/house-lots.ts'
import {seatsOf,type FourWorldId} from '../../world/accounts/four-worlds.js'
import {startProfile} from '../../render/online/profile.ts'

// Every seat of the four worlds signs in the same way: one personal token, one
// room name. Consume the entrance data once, before the island is built.
export async function admitMember(body:HTMLElement,saveState:HTMLButtonElement,worldId:FourWorldId){
 const data=body.dataset,role=data.role?.trim()?Number(data.role):-1,token=data.profile??'',account=data.account
 const sharedHunt=data.hunt==='1',personalFarm=data.personalFarm==='1'
 for(const key of ['profile','account','hunt','personalFarm','realtime','resources','commonFarm','legacyLayout','neighbors','village','host','privateChannel'])delete data[key]
 if(!Number.isInteger(role)||role<0||role>=seatsOf(worldId)||!token||!data.channel)throw Error('World session is incomplete')
 selectGuestStorage(role,worldId)
 if(account&&account!==memberAt(role))throw Error('World session is incomplete')
 // `guest` only picks which pair of local rigs a seat uses; it grants nothing.
 const profile=await startProfile(role%2,token,saveState,undefined,personalFarm)
 return {role,worldId:worldId as string,worldPilot:true,sharedResources:false,sharedHunt,realtimeToken:'',guest:role>=2,
  token,hostToken:'',privateChannel:undefined,guestChannel:undefined,profile}
}
