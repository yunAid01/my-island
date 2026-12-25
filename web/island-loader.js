// The private game arrives as linked files: the core first, then rooms that open
// later. Start the island as soon as the core is here.
async function openIsland(reply,awake){
 const reader=reply.body.getReader(),decoder=new TextDecoder(),mark='\n//@@island ',links={},rooms={},waiting={}
 const link=source=>URL.createObjectURL(new Blob([source.replace(/\b(from|import)"\.\/([\w-]+\.js)"/g,(_,word,name)=>word+'"'+links[name]+'"')],{type:'text/javascript'}))
 let lost
 const room=name=>rooms[name]??=lost?Promise.reject(lost):new Promise((resolve,reject)=>{waiting[name]={resolve,reject}})
 globalThis.islandRoom=name=>room(name).then(url=>import(url))
 let text='',from=mark.length,main,started
 const start=()=>started??=(awake(),import(main))
 function take(part){
  const cut=part.indexOf('\n'),[kind,name]=part.slice(0,cut).split(' ')
  if(kind==='later')start()
  const url=links[name]=link(part.slice(cut+1))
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
 await started
}
