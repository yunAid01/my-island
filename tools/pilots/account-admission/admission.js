// Local synthetic UI only; no roster, token persistence or game navigation.
const by=id=>document.getElementById(id)
const sections=['choose-world','choose-password','confirmed']
const status=message=>{by('status').textContent=message}
let world
function step(i){
 for(const [n,id] of sections.entries())by(id).hidden=n!==i
 for(const [n,el] of [...document.querySelectorAll('.steps li')].entries()){
  if(n===i)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')
 }
 status('');by('password').value=''
 by(sections[i]).querySelector('h2').focus()
}
function nextWorld(w){
 world=w;by('account').value='';by('member-caption').textContent=w.label
 step(1);by('account').focus()
}
async function load(){
 const res=await fetch('/catalog',{cache:'no-store'});if(!res.ok)throw Error('catalog')
 const catalog=await res.json()
 by('worlds').replaceChildren(...catalog.map(w=>{
  const b=document.createElement('button');b.className='world';b.dataset.theme=w.theme;b.type='button'
  const art=document.createElement('span');art.className='world-art';art.setAttribute('aria-hidden','true')
  const info=document.createElement('span');info.className='world-info'
  const title=document.createElement('strong');title.textContent=w.label
  info.append(title);b.append(art,info);b.addEventListener('click',()=>nextWorld(w));return b
 }))
}
const reset=()=>{world=undefined;by('account').value='';by('confirmation').textContent='';step(0)}
by('back-world').onclick=reset;by('restart').onclick=reset
by('login-form').addEventListener('submit',async event=>{
 event.preventDefault();if(!world)return
 const button=event.currentTarget.querySelector('button'),chosen=world
 const accountId=by('account').value.trim(),password=by('password').value;by('password').value=''
 button.disabled=true;status('입장 정보를 확인하고 있어요…')
 try{
  const response=await fetch('/login',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({worldId:chosen.id,accountId,password})})
  const reply=await response.json()
  if(chosen!==world)return
  if(!response.ok){status(reply.error??'잠시 후 다시 시도해 주세요.');by('password').focus();return}
  by('account').value=''
  by('confirmation').textContent=world.label+' · '+reply.account.name+' 확인 완료'+(reply.requiresFiveSeatRuntime?' · 실제 5인 동기화는 준비 중':'')
  step(2)
 }catch{status('연결을 확인하고 다시 시도해 주세요.')}finally{button.disabled=false}
})
load().catch(()=>status('월드 목록을 불러오지 못했어요.'))
