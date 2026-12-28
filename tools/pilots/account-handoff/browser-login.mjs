export const pause=ms=>new Promise(ok=>setTimeout(ok,ms))
export const until=async(check,ms=16000)=>{
 for(let end=Date.now()+ms;Date.now()<end;await pause(100))if(await check())return
 throw Error('Timeout')
}
export function browserLogin({browser,host,f,launch,onError,wide=i=>i===0}){
 return async function login(i,world='DKRC',defer=false){
 const context=await browser.newContext({viewport:wide(i)?{width:710,height:440}:{width:360,height:520},serviceWorkers:'block'})
 await context.route('**/*',r=>r.request().url().startsWith(host.url+'/')||r.request().url().startsWith('blob:'+host.url+'/')?r.continue():r.abort())
 await context.addInitScript(()=>{
  const raf=requestAnimationFrame.bind(window)
  window.requestAnimationFrame=fn=>setTimeout(()=>raf(fn),document.body?.dataset.trip==='battle'?
   document.body?.hasAttribute('data-focus-swing')?30:520:1200)
  window.cancelAnimationFrame=clearTimeout
  const Socket=WebSocket
  window.WebSocket=class extends Socket{
   constructor(path){
    if(new URL(path).origin!=='wss://mlmbhuvndgqysjeqlehm.supabase.co')throw Error('Rejected')
    super('ws://'+location.host+'/realtime/v1/websocket')
   }
  }
 })
 const page=await context.newPage()
 page.on('pageerror',onError)
 const r={page,reads:[],acks:[],grants:0,renewals:0,denied:[],batches:0}
 page.on('request',req=>{
  if(req.url()===host.url+'/api/world'&&req.method()==='POST'&&req.postDataJSON()?.command?.op==='batch')r.batches++
 })
 page.on('response',response=>{
  if(response.status()>=400)r.denied.push(response.status())
 })
 page.on('response',async response=>{
  if(launch&&response.url().endsWith('/api/profile')&&response.ok()){
   const d=await response.json().catch(()=>null)
   r.loaded=d?.state&&{character:d.character,miles:d.state.home.miles,wardrobe:d.state.wardrobe,petRack:d.state.home.petRack,
    book:d.state.home.defeated?.[d.state.role]}
  }
  if(!response.url().endsWith('/api/world')||response.request().method()!=='POST'||!response.ok())return
  const c=response.request().postDataJSON()
  if(c.op==='account-renew')r.renewals++
  if(!['account-peers','account-scene-move','account-realtime'].includes(c.op))return
  const d=await response.json().catch(()=>null)
  if(!d)return
  if(c.op==='account-peers')r.reads.push(d.peers)
  if(c.op==='account-realtime'){r.grants++;r.channels=d.peers.length;r.firstChannels??=r.channels}
  if(c.command?.op==='batch')r.acks.push(d)
 })
 await page.goto(host.url)
 await page.getByRole('button',{name:world+' 월드',exact:true}).click({timeout:12000})
 await page.locator('#accountLoginId').fill(f.credentials[i].login)
 await page.locator('#accountLoginPassword').fill(f.credentials[i].password)
 r.enter=()=>page.getByRole('button',{name:'입장 정보 확인'}).click()
 if(!defer)await r.enter()
 return r
}
}
