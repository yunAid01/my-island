// One answer for the whole page: the worst thing wins, every reason is listed.
// An old answer proves nothing about now, except that a known fault is not yet known to be over.
const levelNow=(release,level)=>release?.stale&&level!=='bad'?'unknown':level
function judgeRelease(release,build){
 if(!release?.sha)return {level:'unknown',text:'깃허브에 묻지 못했어요'}
 const known=lastRelease(release,build)
 return {...known,level:levelNow(release,known.level)}
}
function lastRelease(release,build){
 const failed=release.checks.filter(c=>c.level==='bad')
 if(['failure','error'].includes(release.vercel))return {level:'bad',text:'마지막 배포가 실패했어요. 이전 버전이 계속 운영 중이에요.'}
 if(release.vercel!=='success')return {level:'warn',text:'새 버전을 배포하는 중이에요.'}
 if(failed.length)return {level:'bad',text:`배포는 됐지만 ${failed.map(c=>c.name).join(', ')}에서 문제가 나왔어요.`}
 if(build&&build!=='local'&&!release.sha.startsWith(build))return {level:'warn',text:'공개된 버전이 최신 배포와 달라요. 몇 분 뒤에도 그러면 확인이 필요해요.'}
 if(release.checks.some(c=>c.level==='warn'))return {level:'warn',text:'배포는 됐고, 확인 검사가 도는 중이에요.'}
 return {level:'good',text:'최신 버전이 잘 운영되고 있어요'}
}
function judge(data,doors,now,release,stuck=0){
 const bad=[],warn=[],ship=judgeRelease(release,data.build)
 if(ship.level==='bad')bad.push(ship.text)
 if(ship.level==='warn')warn.push(ship.text)
 if(stuck)warn.push(`배포 검사에서 걸린 것이 ${stuck}개 있어요.`)
 if(data.storage==='down')bad.push('저장소가 대답하지 않아요. 지금은 입장과 저장이 안 될 수 있어요.')
 for(const door of doors)if(door.ok===false)bad.push(`${door.name} 서버가 제대로 대답하지 않아요.`)
 if(data.realtime===false)bad.push('친구가 서로 보이게 하는 실시간 연결이 안 돼요.')
 if(data.storage==='setup')warn.push('관리실 저장소가 아직 설치되지 않았어요. 접속, 오류, 백업은 설치한 뒤부터 보여요.')
 if(data.storage==='ok'){
  const fresh=data.errors.filter(e=>!e.resolved_at||e.last_at>e.resolved_at).length
  if(fresh)warn.push(`해결하지 않은 게임 오류가 ${fresh}개 있어요.`)
  const told=data.reports?.filter(r=>r.state==='new').length
  if(told)warn.push(`새 버그 신고가 ${told}개 있어요.`)
  if(data.database>room*.8)warn.push('저장 공간이 80%를 넘었어요.')
  const saved=Math.max(0,...data.people.map(p=>p.saved?+new Date(p.saved):0)),backed=data.backups[0]?+new Date(data.backups[0].at):0
  if(saved&&saved-backed>36*3600000)warn.push('마지막 백업 뒤로 하루 넘게 새 저장이 쌓였어요. 지금 백업해 주세요.')
  if(data.ms>2500)warn.push('저장소가 평소보다 느려요.')
 }
 return {level:bad.length?'bad':warn.length?'warn':'good',why:[...bad,...warn],ship}
}
