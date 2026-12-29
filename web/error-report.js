// Tells the owner's admin page when the game breaks on someone's device. At most
// six different faults per visit, never the same one twice, and nothing typed.
const islandReport=(()=>{
 const told=new Set(),passing=/abort|timed? ?out|failed to fetch|load failed|networkerror|resizeobserver|^script error/i
 const send=(message,stack='')=>{
  const token=document.body?.dataset.profile??''
  message=String(message??'').slice(0,600)
  if(!token.startsWith('f1.')||!message||told.size>5||told.has(message)||passing.test(message)||/-extension:\/\//.test(stack))return
  told.add(message)
  void fetch('/api/admin',{method:'POST',keepalive:true,cache:'no-store',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},
   body:JSON.stringify({op:'report',message,stack:String(stack).slice(0,2000),build:'{{build}}'})}).catch(()=>{})
 }
 const fault=error=>send(error?.message?(error.name&&error.name!=='Error'?error.name+': ':'')+error.message:error,error?.stack)
 addEventListener('error',event=>{if(event.message)event.error?fault(event.error):send(event.message)})
 addEventListener('unhandledrejection',event=>fault(event.reason))
 addEventListener('webglcontextlost',()=>send('WebGL context lost'),true)
 // The server notes its own refusals (503); these are the ones it could not.
 try{new PerformanceObserver(list=>{for(const {name,responseStatus:code} of list.getEntries()){
  const path=new URL(name).pathname
  if([500,502,504].includes(code)&&path.startsWith('/api/')&&path!=='/api/admin')send('Server answered '+code+' at '+path)
 }}).observe({type:'resource',buffered:true})}catch{}
 return fault
})()
