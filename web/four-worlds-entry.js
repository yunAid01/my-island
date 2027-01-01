// Pick a world, sign in as yourself, and land in the full game.
function mountFourWorlds(config,legacy){
 const themes={dkrc:'five',janghowon:'garden',healing:'woods',boksul:'home'}
 if(!Array.isArray(config?.worlds)||config.worlds.length!==4||config.worlds.some(w=>!themes[w?.id]||typeof w.label!=='string'))return false
 const el=(tag,text='',attrs={})=>Object.assign(document.createElement(tag),{textContent:text,...attrs})
 const ask='오늘은 어느 섬으로 갈까요?',remembered='kkuik.four.login'
 const entry=el('form','',{id:'accountEntry'}),title=el('h2',ask),cards=el('fieldset','',{id:'accountWorlds'}),person=el('div','',{hidden:true})
 const login=el('input','',{id:'accountLoginId',autocomplete:'username',placeholder:'이름 (예: 지원)',maxLength:64,required:true,autocapitalize:'none',spellcheck:false})
 const secret=el('input','',{id:'accountLoginPassword',type:'password',autocomplete:'current-password',placeholder:'개인 암호',maxLength:128,required:true})
 const submit=el('button','내 집으로 출발',{type:'submit'}),back=el('button','‹ 월드 다시 고르기',{type:'button',hidden:true}),old=el('button','기존 섬 입장',{type:'button'}),status=el('p','',{role:'alert'})
 const again=el('button','4개 월드로 돌아가기',{type:'button',hidden:true})
 cards.append(el('legend','월드 선택'))
 person.append(el('label','내 이름 또는 아이디',{htmlFor:login.id}),login,el('label','내 개인 암호',{htmlFor:secret.id}),secret,submit)
 entry.append(title,cards,person,status,back,old);legacy.after(entry,again)
 let chosen
 function show(world){
  chosen=world;title.textContent=world?world.label:ask;status.textContent='';secret.value=''
  cards.hidden=!!world;person.hidden=back.hidden=!world
  if(!world)return
  try{login.value||=localStorage.getItem(remembered)??''}catch{}
  (login.value?secret:login).focus()
 }
 for(const world of config.worlds){
  const card=el('button',world.label,{type:'button',className:'account-world-card',onclick:()=>show(world)})
  card.dataset.theme=themes[world.id];card.append(el('small',' '+world.seats+'명'));cards.append(card)
 }
 back.onclick=()=>show()
 old.onclick=()=>{show();entry.hidden=true;legacy.hidden=again.hidden=false;legacy.querySelector('#pass').focus()}
 again.onclick=()=>{legacy.hidden=again.hidden=true;entry.hidden=false}
 const trouble={401:'이름이나 암호가 맞지 않거나, 이 월드에 등록된 계정이 아니에요.',429:'잘못된 시도가 많았어요. 10분 뒤에 다시 시도해 주세요.'}
 entry.onsubmit=async e=>{
  e.preventDefault();if(!chosen||submit.disabled)return
  const voyage=document.getElementById('voyage'),arrival=document.getElementById('arrival'),heading=voyage.querySelector('h2'),id=login.value.trim().toLowerCase()
  submit.disabled=true;status.textContent='';heading.textContent=chosen.label+' · 준비 중';arrival.hidden=true;voyage.hidden=false
  try{
   const r=await fetch('/api/game',{method:'POST',cache:'no-store',redirect:'error',headers:{'Content-Type':'application/json','X-Island-World':chosen.id},body:JSON.stringify({login:id,password:secret.value})})
   if(!r.ok){status.textContent=trouble[r.status]??'지금은 입장할 수 없어요. 잠시 후 다시 시도해 주세요.';return}
   try{localStorage.setItem(remembered,id)}catch{}
   const data=document.body.dataset
   for(const [name,header] of Object.entries({role:'Role',world:'World',account:'Account',profile:'Profile',channel:'Room',hunt:'Hunt',personalFarm:'Personal-Farm',visit:'Visit'}))data[name]=r.headers.get('X-Island-'+header)??''
   islandReport.as(data.profile);secret.value=''
   await openIsland(r,()=>{heading.textContent='마을을 깨우는 중'})
   await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
  }catch(error){console.error(error);islandReport(error);status.textContent='섬을 열지 못했어요. 연결을 확인하고 다시 시도해 주세요.'}
  finally{voyage.hidden=true;arrival.hidden=false;submit.disabled=false}
 }
 legacy.hidden=true;return true
}
