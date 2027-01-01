// The private game arrives as linked files: the core first, then rooms that open
// later. Start the island as soon as the core is here.
async function openIsland(reply,awake){
 const reader=reply.body.getReader(),decoder=new TextDecoder(),mark='\n//@@island ',links={},rooms={},waiting={}
 // The name lets an error say which file it came from (tools/fault-where.mjs).
 const link=(source,name)=>URL.createObjectURL(new Blob([source.replace(/\b(from|import)"\.\/([\w-]+\.js)"/g,(_,word,name)=>word+'"'+links[name]+'"'),name?'\n//# sourceURL='+name:''],{type:'text/javascript'}))
 let lost
 const room=name=>rooms[name]??=lost?Promise.reject(lost):new Promise((resolve,reject)=>{waiting[name]={resolve,reject}})
 globalThis.islandRoom=name=>room(name).then(url=>import(url))
 let text='',from=mark.length,main,started
 const start=()=>started??=(awake(),import(main))
 function take(part){
  const cut=part.indexOf('\n'),[kind,name]=part.slice(0,cut).split(' ')
  if(kind==='later')start()
  const url=links[name]=link(part.slice(cut+1),name)
  if(kind==='core')main=url
  else{room(name);waiting[name].resolve(url)}
 }
 const rest=(async()=>{
  for(;;){
   const {done,value}=await reader.read()
   text+=done?decoder.decode():decoder.decode(value,{stream:true})
   if(!text.startsWith(mark)){
    if(!done)continue
    main=link(text);break
   }
   for(let at;(at=text.indexOf(mark,from))>=0;from=mark.length){take(text.slice(mark.length,at));text=text.slice(at)}
   // The next file has begun, so the core is complete.
   if(text.startsWith(mark+'later '))start()
   if(done){take(text.slice(mark.length));break}
   from=Math.max(mark.length,text.length-mark.length)
  }
  start()
 })()
 // A connection lost after the start only closes the rooms still on their way.
 const settled=rest.then(()=>{lost=Error('missing room')},err=>{lost=err;if(!started)throw err}).finally(()=>{for(const {reject} of Object.values(waiting))reject(lost)})
 await Promise.race([settled,new Promise(ok=>{const look=()=>started?ok():setTimeout(look,30);look()})])
 return await started
}

// Opt-in account admission preview. Legacy game loading is intentionally not
// called here: the account token cannot authorize the legacy role/profile path.
function mountAccountEntry(config,legacy){
 const expected=['dkrc','janghowon','healing','boksul'],labels=['DKRC 월드','장호원 월드','힐링 월드','복슬 월드']
 if(config?.available!==true||!Array.isArray(config.worlds)||config.worlds.length!==4||!expected.every((id,i)=>config.worlds[i]?.id===id&&config.worlds[i].label===labels[i]))return false
 const el=(tag,text='',attrs={})=>Object.assign(document.createElement(tag),{textContent:text,...attrs})
 const form=el('form','',{id:'accountEntry'}),title=el('h2','오늘은 어느 섬으로 갈까요?'),description=el('p','새 월드 입장 검수 중 · 실제 플레이 준비 중')
 const cards=el('fieldset','',{id:'accountWorlds'}),legend=el('legend','월드 선택'),credentials=el('div','',{hidden:true}),status=el('p','',{role:'status'}),result=el('p','',{hidden:true})
 cards.append(legend)
 const identity=el('input','',{id:'accountLoginId',autocomplete:'username',placeholder:'개인 아이디',maxLength:24,required:true,pattern:'[a-z0-9_\\-]{1,24}'})
 const secret=el('input','',{id:'accountLoginPassword',type:'password',autocomplete:'current-password',placeholder:'개인 암호',minLength:16,maxLength:128,required:true})
 const accountLabel=el('label','내 아이디',{htmlFor:identity.id}),passwordLabel=el('label','내 개인 암호',{htmlFor:secret.id})
 const submit=el('button','입장 정보 확인',{type:'submit'}),back=el('button','‹ 월드 다시 고르기',{type:'button',hidden:true}),old=el('button','기존 섬 입장',{type:'button'}),again=el('button','새 월드 입장 확인',{type:'button'})
 credentials.append(accountLabel,identity,passwordLabel,secret,submit)
 form.append(title,description,cards,credentials,result,back,old,status);legacy.after(form,again);again.hidden=true
 let chosen,token,generation=0,busy=false,closeScene
 const release=(value=token)=>{
  if(value===token)token=undefined
  if(value)void fetch('/api/world',{method:'POST',cache:'no-store',keepalive:true,headers:{'Content-Type':'application/json',Authorization:'Bearer '+value},body:JSON.stringify({op:'account-release'})}).catch(()=>{})
 }
 const reset=()=>{++generation;release();chosen=undefined;secret.value='';identity.value='';cards.hidden=false;credentials.hidden=result.hidden=back.hidden=true;result.textContent=status.textContent='';title.textContent='오늘은 어느 섬으로 갈까요?'}
 const pick=id=>{reset();chosen=id;title.textContent=labels[expected.indexOf(id)];cards.hidden=true;credentials.hidden=back.hidden=false;identity.focus()}
 for(const [i,id] of expected.entries()){
  const card=el('button',labels[i],{type:'button',className:'account-world-card'});card.dataset.theme=['five','garden','woods','home'][i];card.onclick=()=>pick(id);cards.append(card)
 }
 back.onclick=reset
 old.onclick=()=>{reset();form.hidden=true;legacy.hidden=false;again.hidden=false;legacy.querySelector('#pass').focus()}
 again.onclick=()=>{legacy.hidden=true;again.hidden=true;form.hidden=false;cards.querySelector('button').focus()}
 addEventListener('pagehide',()=>{++generation;closeScene?.();release()})
 async function preview(ticket,attempt){
  const current=()=>attempt===generation&&ticket.token===token
  const root=document.createElement('section'),login=document.getElementById('login')
  let scene,ended=false
  const finish=async()=>{
   if(ended)return
   ended=true;closeScene=undefined;root.remove();login.hidden=false
   old.disabled=back.disabled=false
   if(current()){reset();status.textContent='월드 검수를 마쳤어요.'}
   await scene?.stop()
  }
  closeScene=finish
  const request=async(path,op)=>{
   if(!current()||ended)throw Error()
   const r=await fetch(path,{method:'POST',headers:{Authorization:'Bearer '+ticket.token,'Content-Type':'application/json'},body:JSON.stringify({op}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000)})
   if(!r.ok||!current()||ended)throw Error()
   return r
  }
  try{
   old.disabled=back.disabled=true;result.textContent='내 섬을 준비하고 있어요…'
   const profile=await (await request('/api/profile','load-existing')).json()
   if(profile.worldId!==ticket.worldId||!Number.isSafeInteger(profile.revision)||profile.revision<1||!profile.state?.home)throw Error()
   const reply=await request('/api/world','account-renderer')
   if(reply.headers.get('Cache-Control')!=='private, no-store'||!reply.headers.get('Content-Type')?.startsWith('text/javascript'))throw Error()
   const url=URL.createObjectURL(await reply.blob())
   try{
    if(!current()||ended)throw Error()
    const entry=await import(url)
    if(!current()||ended)throw Error()
    root.style.cssText='position:fixed;inset:0;z-index:9999;background:#96e3ec'
    document.body.append(root);login.hidden=true
    const {home,wardrobe}=profile.state
    const display={miles:home.miles,wearing:wardrobe?.wearing,hat:wardrobe?.hat,
     avatar:profile.character?.avatar??undefined,hair:profile.character?.hair??undefined}
    if(location.hostname==='127.0.0.1'&&entry.localMain){
     const parts=await Promise.all(['account-main-core','account-main-rooms'].map(async op=>{
      const r=await request('/api/world',op)
      if(r.headers.get('Cache-Control')!=='private, no-store'||!r.headers.get('Content-Type')?.startsWith('text/javascript'))throw Error()
      return r.blob()
     }))
     if(!current()||ended)throw Error()
     document.body.dataset.localMain='1'
     const game=await openIsland(new Response(new Blob(parts)),()=>{})
     if(!current()||ended)throw Error()
     scene=await entry.localMain(root,ticket,finish,display,profile,game.startIsland)
    }else scene=await entry.openScene(root,ticket,finish,display)
    if(ended||!current())await scene.stop()
   }finally{URL.revokeObjectURL(url)}
  }catch{
   await finish()
   if(!document.hidden)status.textContent='검수 월드에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.'
  }
 }
 form.onsubmit=async event=>{
  event.preventDefault();if(!chosen||busy)return
  const worldId=chosen,loginId=identity.value.trim(),password=secret.value,attempt=++generation
  secret.value='';status.textContent='입장 정보를 확인하고 있어요…';submit.disabled=busy=true
  try{
   const size=new TextEncoder().encode(password).byteLength
   if(!/^[a-z0-9_-]{1,24}$/.test(loginId)||size<16||size>128){status.textContent='아이디·개인 암호를 다시 확인해 주세요.';return}
   const response=await fetch('/api/world',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'account-login',worldId,loginId,password})}),reply=await response.json().catch(()=>null)
   const candidate=typeof reply?.token==='string'&&reply.token.length<=4096&&reply.token.startsWith('aw1.')?reply.token:undefined
   if(attempt!==generation){release(candidate);return}
   if(!response.ok||reply?.ok!==true||reply.worldId!==worldId||!candidate){
    release(candidate);status.textContent=response.status===429?'잠시 후 다시 시도해 주세요.':response.status===409?'이미 접속 중인 계정이에요. 잠시 후 다시 시도해 주세요.':response.status===401?'아이디·월드 또는 개인 암호를 다시 확인해 주세요.':'입장 정보를 아직 확인할 수 없어요.';secret.focus();return
   }
   token=candidate;identity.value='';credentials.hidden=true;result.hidden=false
   if(config.scene==='server-hints-v1'&&config.gameReady===false&&reply.gameReady===false){
    await preview(reply,attempt)
    return
   }
   // Even a future server readiness bit alone cannot authorize the old bundle
   // path; a new verified runtime handoff is required before navigation.
   result.textContent=labels[expected.indexOf(worldId)]+' · 계정 확인 완료. 실제 게임 입장은 준비 중이에요.'
   status.textContent='기존 섬과 저장 기록은 그대로 유지돼요.'
   release()
  }catch{if(attempt===generation)status.textContent='연결을 확인하고 다시 시도해 주세요.'}
  finally{submit.disabled=busy=false}
 }
 legacy.hidden=true;return true
}
