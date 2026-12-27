import {selectGuestStorage} from '../../render/island-storage.ts'
import {startProfile} from '../../render/profile.ts'

// Admission data is consumed once and removed from the DOM before world setup.
export async function startIslandSession(body:HTMLElement,saveState:HTMLButtonElement){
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
