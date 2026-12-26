import {openProfile,labels,type Status,type Transport} from './profile.ts'
import {islandStorage,storageKey,selectedWorld} from './island-storage.ts'
import {admittedFarmMode} from '../world/farming/common-farm-admission.ts'
import {openRoomSync} from './room-sync-client.ts'
import {commonFarmClient} from './farming/common-farm-client.ts'
import {personalFarmClient} from './farming/personal-farm-client.ts'
export async function startProfile(role:number,token:string,status:HTMLButtonElement,farmAdmission?:string,personalAdmission=false){
 const transport:Transport=async body=>{
  const res=await fetch('/api/profile',{method:'POST',cache:'no-store',keepalive:true,
   headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
   body:JSON.stringify(body),signal:AbortSignal.timeout(8500)})
  if(res.status===409)return {revision:0,conflict:true}
  if(!res.ok)throw Error(res.status===401?'expired':'offline')
  return res.json()
 }
 let current:Status='ready'
 const p=await openProfile(role,token?transport:null,islandStorage,s=>{
  current=s;status.dataset.status=s;status.textContent=labels[s];status.hidden=false
 })
 status.onclick=()=>{
  if(p.locked()){
   const reason=current==='expired'?'저장 시간이 만료됐어.':current==='newer'?'다른 기기에 새 기록이 있어.':'다른 기기에서 먼저 저장했어. 이 화면의 변경은 서버에 반영되지 않았어.'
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
 return Object.assign(p,roomSync?{roomSync}:{},farmMode&&token?{commonFarm:commonFarmClient(p,token,Date.now,farmMode==='fixed')}:personalAdmission&&token&&selectedWorld()==='kkuik'?{personalFarm:personalFarmClient(token,'kkuik',Date.now,'/api/personal-farm')}:{})
}
