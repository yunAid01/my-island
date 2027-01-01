// Tells the owner's admin page when the game breaks on someone's device, and the
// player in one small card. At most six different faults per visit, never the same
// one twice, and nothing typed.
const islandReport=(()=>{
 // The game takes its ticket off the page when it starts, so the entry hands over its own.
 let token=''
 const told=new Set(),passing=/abort|timed? ?out|failed to fetch|load failed|networkerror|resizeobserver|^script error/i
 // Only the server knows the number a fault goes by; without it nothing was noted.
 const send=async(message,stack)=>{
  if(!token.startsWith('f1.'))return
  try{
   const r=await fetch('/api/admin',{method:'POST',keepalive:true,cache:'no-store',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},
    body:JSON.stringify({op:'report',message,stack:String(stack).slice(0,2000),build:'{{build}}'})})
   return r.status===200?(await r.json()).code:undefined
  }catch{}
 }
 const tell=(message,stack='',kind='fault')=>{
  message=String(message??'').slice(0,600)
  if(!message||told.size>5||told.has(message)||passing.test(message)||/-extension:\/\//.test(stack))return
  told.add(message)
  const card=faultCard(kind)
  void send(message,stack).then(code=>card?.noted(code))
 }
 const fault=error=>tell(error?.message?(error.name&&error.name!=='Error'?error.name+': ':'')+error.message:error,error?.stack)
 addEventListener('error',event=>{if(event.message)event.error?fault(event.error):tell(event.message)})
 addEventListener('unhandledrejection',event=>fault(event.reason))
 // Pictures drawn on the side give their canvas back; only the island's own counts.
 addEventListener('webglcontextlost',event=>{if(event.target?.id==='view'&&!document.getElementById('game').hidden)tell('WebGL context lost','','picture')},true)
 // src/app/keep-drawing.ts gave up: nothing moves any more.
 addEventListener('island-stopped',()=>faultCard('stopped'))
 // The server notes its own refusals (503); these are the ones it could not.
 try{new PerformanceObserver(list=>{for(const {name,responseStatus:code} of list.getEntries()){
  const path=new URL(name).pathname
  if([500,502,504].includes(code)&&path.startsWith('/api/')&&path!=='/api/admin')tell('Server answered '+code+' at '+path,'','server')
 }}).observe({type:'resource',buffered:true})}catch{}
 return Object.assign(fault,{as:ticket=>{token=ticket}})
})()
