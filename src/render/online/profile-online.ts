import {openProfile,labels,type Status,type Transport} from './profile.ts'
import {islandStorage,storageKey,selectedWorld} from './island-storage.ts'
import {admittedFarmMode} from '../../world/farming/common-farm-admission.ts'
import {openRoomSync} from '../room/room-sync-client.ts'
import {commonFarmClient} from '../farming/common-farm-client.ts'
import {endSession,endingOf,memberToken,onSessionOver,sessionOver,endingText} from '../hud/session-over.ts'
import {personalFarmClient} from '../farming/personal-farm-client.ts'
export async function startProfile(role:number,token:string,status:HTMLButtonElement,farmAdmission?:string,personalAdmission=false){
 const member=memberToken(token),strictAccount=member||token.startsWith('aw1.'),accountWorld=selectedWorld()
 if(strictAccount&&!['dkrc','janghowon','healing','boksul'].includes(accountWorld))throw Error('계정 월드 확인이 필요합니다.')
 const once:Transport=async body=>{
  if(member&&sessionOver())throw Error('expired')
  const text=JSON.stringify(body)
  // Browsers refuse a request that may outlive its page once it is past 64 KB.
  const res=await fetch('/api/profile',{method:'POST',cache:'no-store',keepalive:new Blob([text]).size<60000,
   headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
   body:text,signal:AbortSignal.timeout(8500)})
  const over=member&&await endingOf(res);if(over){endSession(over);throw Error('expired')}
  if(res.status===409)return {revision:0,conflict:true}
  if(!res.ok)throw Error(res.status===401?'expired':'offline')
  const reply=await res.json()
  if(strictAccount&&!member&&(reply.worldId!==accountWorld||selectedWorld()!==accountWorld))throw Error('expired')
  return reply
 }
 // Nothing is on screen yet, so a first load may wait out a short hiccup.
 let opening=member
 const transport:Transport=async body=>{
  for(let i=0;opening&&i<2;i++)try{return await once(body)}catch(e){if(sessionOver())throw e;await new Promise(done=>setTimeout(done,900))}
  return once(body)
 }
 let current:Status='ready'
 const p=await openProfile(role,token?transport:null,islandStorage,s=>{
  current=s;status.dataset.status=s;status.textContent=labels[s];status.hidden=false
 },strictAccount)
 opening=false
 if(member)onSessionOver(()=>void p.check())
 if(strictAccount&&!p.ready())throw Error('계정 저장소 연결 또는 기존 저장 이관 검증이 필요합니다.')
 status.onclick=()=>{
  if(p.locked()){
   const over=sessionOver(),reason=over?endingText[over]:current==='expired'?'저장 시간이 만료됐어.':current==='newer'?'다른 기기에 새 기록이 있어.':'다른 기기에서 먼저 저장했어. 이 화면의 변경은 서버에 반영되지 않았어.'
   if(confirm(reason+' 다시 입장해서 최신 기록을 불러올까?'))location.reload()
  }else void p.check()
 }
 const sync=()=>{if(p.pending()&&!p.locked())void p.flush()}
 setInterval(()=>{if(p.due()&&!p.locked())void p.flush()},1800)
 addEventListener('online',()=>void p.check())
 addEventListener('pagehide',sync)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)sync();else void p.check()})
 addEventListener('storage',e=>{if(e.key===storageKey('kkuik.profile.v1.'+role)&&!document.hidden)void p.check()})
 sync()
 const farmMode=admittedFarmMode(farmAdmission,new URLSearchParams(location.search).get('commonFarm')==='1')
 const roomSync=token&&new URLSearchParams(location.search).get('roomSync')==='1'?await openRoomSync(token):undefined
 return Object.assign(p,roomSync?{roomSync}:{},farmMode&&token?{commonFarm:commonFarmClient(p,token,Date.now,farmMode==='fixed')}:personalAdmission&&token&&(member||selectedWorld()==='kkuik')?{personalFarm:personalFarmClient(token,selectedWorld(),Date.now,'/api/personal-farm')}:{})
}
