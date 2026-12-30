const people={jiwon:'윤꾸익',yejin:'박꾸익',seoyeon:'서연',beomjin:'범진',taeyoung:'태영',hyoseon:'효선',hyerin:'혜린',kyungmin:'경민',jinju:'진주'}
const worlds={dkrc:'DKRC 월드',janghowon:'장호원 월드',healing:'힐링 월드',boksul:'복슬 월드'}
const backupKinds={auto:'자동 백업',manual:'직접 만든 백업',before:'되돌리기 직전 백업'}
const eventWords={enter:e=>`${people[e.account]} 님이 ${worlds[e.world]}에 들어왔어요`,denied:e=>`${people[e.account]} 이름으로 입장하려다 실패했어요 (${worlds[e.world]})`,
 'admin-login':()=>'관리실에 들어왔어요','admin-denied':()=>'누군가 관리실 암호를 틀렸어요',backup:()=>'백업을 만들었어요','backup-failed':()=>'자동 백업에 실패했어요',
 restore:e=>`${worlds[e.world]}${e.account?' '+people[e.account]:' 전체'}를 백업으로 되돌렸어요`}
const day=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'long',day:'numeric',hour:'numeric',minute:'2-digit'})
const at=value=>day.format(new Date(value))
function ago(value,now){
 const minutes=Math.max(0,Math.floor((now-new Date(value))/60000))
 return minutes<1?'방금':minutes<60?minutes+'분 전':minutes<1440?Math.floor(minutes/60)+'시간 전':Math.floor(minutes/1440)+'일 전'
}
const lasting=(value,now)=>ago(value,now).replace(' 전','째')
const size=bytes=>bytes<1048576?Math.max(1,Math.round(bytes/1024))+'KB':(bytes/1048576).toFixed(1)+'MB'
// Supabase's free plan holds 500 MB.
const room=500*1048576
// One answer for the top of the page: the worst thing wins, every reason is listed.
function judge(data,doors,now){
 const bad=[],warn=[]
 if(data.storage==='down')bad.push('저장소가 대답하지 않아요. 지금은 입장과 저장이 안 될 수 있어요.')
 for(const door of doors)if(door.ok===false)bad.push(`${door.name} 서버가 제대로 대답하지 않아요.`)
 if(data.realtime===false)bad.push('친구가 서로 보이게 하는 실시간 연결이 안 돼요.')
 if(data.storage==='setup')warn.push('관리실 저장소가 아직 설치되지 않았어요. 접속, 오류, 백업은 설치한 뒤부터 보여요.')
 if(data.storage==='ok'){
  const fresh=data.errors.filter(e=>!e.resolved_at||e.last_at>e.resolved_at).length
  if(fresh)warn.push(`확인하지 않은 오류가 ${fresh}개 있어요.`)
  if(data.database>room*.8)warn.push('저장 공간이 80%를 넘었어요.')
  const saved=Math.max(0,...data.people.map(p=>p.saved?+new Date(p.saved):0)),backed=data.backups[0]?+new Date(data.backups[0].at):0
  if(saved&&saved-backed>36*3600000)warn.push('마지막 백업 뒤로 하루 넘게 새 저장이 쌓였어요. 지금 백업해 주세요.')
  if(data.ms>2500)warn.push('저장소가 평소보다 느려요.')
 }
 return {level:bad.length?'bad':warn.length?'warn':'good',why:[...bad,...warn]}
}
