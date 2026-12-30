import {selectGuestStorage,selectLocalAccount} from '../../render/online/island-storage.ts'
import {requireLocalGame,type MainPort} from './account-main-port.ts'
import {startProfile} from '../../render/online/profile.ts'
import {isFourWorld} from '../../world/accounts/four-worlds.js'
import {admitMember} from './member-admission.ts'

// Admission data is consumed once and removed from the DOM before world setup.
export async function startIslandSession(body:HTMLElement,saveState:HTMLButtonElement,account?:MainPort){
 if(account){
  requireLocalGame(account,body)
  const {role,worldId,capacity,profile}=account
  selectLocalAccount(role,worldId,capacity,account.look)
  saveState.textContent='공동 밭만 저장'
  return {role,worldId,worldPilot:true,sharedResources:false,sharedHunt:false,realtimeToken:'',guest:role>=2,
   token:'',hostToken:'',privateChannel:undefined,guestChannel:undefined,profile}
 }
 if(isFourWorld(body.dataset.world))return admitMember(body,saveState,body.dataset.world)
 const role=Number(body.dataset.role)
 const worldId=body.dataset.world??'kkuik'
 const worldPilot=worldId!=='kkuik'
 const realtimeToken=body.dataset.realtime??''
 delete body.dataset.realtime
 const sharedResources=!worldPilot&&body.dataset.resources==='1';delete body.dataset.resources
 const sharedHunt=!worldPilot&&body.dataset.hunt==='1';delete body.dataset.hunt
 const commonFarm=worldPilot?'':body.dataset.commonFarm;delete body.dataset.commonFarm;const personalFarm=!worldPilot&&body.dataset.personalFarm==='1';delete body.dataset.personalFarm
 const guest=role===2||role===3
 selectGuestStorage(role,worldId,body.dataset.legacyLayout);delete body.dataset.legacyLayout
 const token=(guest?body.dataset.village:body.dataset.profile)??''
 const hostToken=guest||worldPilot?'':body.dataset.host||token
 const privateChannel=body.dataset.privateChannel
 const guestChannel=body.dataset.neighbors
 delete body.dataset.neighbors
 delete body.dataset.village
 delete body.dataset.host
 delete body.dataset.privateChannel
 delete body.dataset.profile
 if(worldPilot&&(!token||!realtimeToken||!body.dataset.channel))throw Error('World session is incomplete')
 const profile=role===0||role===1||guest&&!!token?await startProfile(role%2,token,saveState,commonFarm,personalFarm):null
 return {role,worldId,worldPilot,sharedResources,sharedHunt,realtimeToken,guest,token,hostToken,privateChannel,guestChannel,profile}
}
