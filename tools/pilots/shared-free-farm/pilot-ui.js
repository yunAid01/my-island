const el=id=>document.getElementById(id)
const crops=['감자','토마토','호박','쌀']
const days=[45000,75000,120000,150000]
const token=location.hash.slice(1)||sessionStorage.getItem('pilot-token')
if(location.hash){sessionStorage.setItem('pilot-token',token);history.replaceState(null,'',location.pathname)}
let state,busy=false,timer
function render(snapshot){
 if(state&&snapshot.revision<state.revision)return
 state=snapshot
 el('balance').textContent='씨앗: '+snapshot.seeds.join(' · ')+' / 수확: '+snapshot.harvested+' / 마일: '+snapshot.miles
 for(const [key,list] of [['plots',snapshot.plots],['privatePlots',snapshot.privatePlots]]){
  const rows=list.map(p=>{
   const li=document.createElement('li')
   const crop=p.crop<0?'빈 밭':crops[p.crop]
   const ripe=p.crop>=0&&p.watered>=0&&snapshot.now-p.watered>=days[p.crop]
   li.textContent=p.region+' ('+p.x+', '+p.z+') '+crop+(ripe?' · 수확 가능':p.crop<0?'':p.watered>=0?' · 자라는 중':' · 물 필요')
   if(key==='plots'){
    const button=document.createElement('button');button.textContent='선택'
    button.onclick=()=>{el('x').value=p.x;el('z').value=p.z}
    li.append(button)
   }
   return li
  })
  el(key).replaceChildren(...rows)
 }
}
function enable(on){for(const button of el('actions').querySelectorAll('button'))button.disabled=!on}
async function request(command){
 if(!token||busy)return
 busy=true;enable(false)
 try{
  const reply=await fetch('/field',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(command)})
  if(reply.status!==200&&reply.status!==409)throw Error('연결을 다시 확인해 주세요.')
  render(await reply.json())
  if(command.op!=='read')el('status').textContent=reply.ok?'작업 완료!':'이미 밭이 바뀌었거나 작업할 수 없어요. 다시 확인해 주세요.'
  else if(!state||el('status').textContent==='연결 중...')el('status').textContent='연결됨'
 }catch(e){state=undefined;el('status').textContent=e.message}
 finally{busy=false;enable(!!state)}
}
function schedule(){clearTimeout(timer);if(!document.hidden)timer=setTimeout(async()=>{await request({op:'read'});schedule()},750)}
for(const button of el('actions').querySelectorAll('button'))button.onclick=()=>{
 if(!state)return
 request({op:button.dataset.op,revision:state.revision,region:'home',seed:0,
  spot:{x:Number(el('x').value),z:Number(el('z').value)},crop:Number(el('crop').value),dir:'east'})
}
for(const name of ['shared','private'])el(name).onclick=()=>{
 el('sharedView').hidden=name!=='shared';el('privateView').hidden=name!=='private'
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)void request({op:'read'});schedule()})
enable(false)
if(!token)el('status').textContent='실험용 인증이 필요합니다.'
else {await request({op:'read'});schedule()}
