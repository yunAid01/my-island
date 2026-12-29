// Atomic document storage for the four worlds. Every game rule stays in the
// server modules above this one; the database compares revisions and sessions.
const origin='https://ohluxikhsosbldkoneft.supabase.co/rest/v1/rpc/'
const apikey='sb_publishable_MPZSuQqBG-b0b1ogIxfuQA_y-A3NufC'
const safe=n=>Number.isSafeInteger(n)&&n>=0
// The account signed in on another device; nothing was written.
export class SessionEnded extends Error{constructor(){super('Session ended');this.sessionEnded=true}}
export async function fourRpc(name,body,request=fetch){
 const reply=await request(origin+'island_four_'+name+'_v1',{method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(6000),
  headers:{apikey,'Content-Type':'application/json'},body:JSON.stringify(body)})
 if(!reply.ok)throw Error('Four-world storage unavailable')
 return reply.json()
}
export function documentId(member,name){
 if(name==='save')return 'e/'+member.world+'/'+member.account
 const peer=/^save:([a-z]{1,24})$/.exec(name)
 if(peer)return 'e/'+member.world+'/'+peer[1]
 if(!/^[a-z0-9-]{1,24}$/.test(name))throw Error('Unknown document')
 return 'w/'+member.world+'/'+name
}
async function exchange(key,member,reads,writes,rpc){
 const reply=await rpc('docs',{access_key:key,member_account:member.account,world_id:member.world,session_id:member.session,reads,writes})
 if(reply?.error==='session')throw new SessionEnded()
 if(reply?.conflict===true)return null
 if(!reply?.docs)throw Error('Invalid storage reply')
 return reply.docs
}
// The page already names the revision it is replacing, so one call is enough:
// the database refuses any other revision and any older session.
export const replace=async(key,member,name,revision,state,rpc=fourRpc)=>
 !!await exchange(key,member,[],[{id:documentId(member,name),expected:revision,state}],rpc)
export const sessionAlive=(key,member,rpc=fourRpc)=>exchange(key,member,[],[],rpc)
const pause=attempt=>new Promise(done=>setTimeout(done,15+Math.random()*45*(attempt+1)))
// `path` reads one part of a document, e.g. {name:'save:jinju',path:['home','freePlots']}.
export async function transact(key,member,{read=[],peek=[]},apply,rpc=fourRpc){
 const wanted=[...read.map(r=>typeof r==='string'?{name:r}:r),...peek.map(name=>({name,peek:true}))]
 const reads=wanted.map(({name,...rest})=>({id:documentId(member,name),...rest}))
 for(let attempt=0;attempt<9;attempt++){
  if(attempt)await pause(attempt)
  const found=await exchange(key,member,reads,[],rpc)
  if(!found)throw Error('Unexpected read conflict')
  const docs={}
  wanted.forEach(({name},i)=>{
   const doc=found[reads[i].id]
   if(!safe(doc?.revision))throw Error('Invalid document')
   docs[name]=doc
  })
  const {write,result}=apply(docs),names=Object.keys(write??{})
  if(!names.length)return result
  const writes=names.map(name=>({id:documentId(member,name),expected:docs[name].revision,state:write[name]}))
  if(await exchange(key,member,[],writes,rpc))return result
 }
 throw Error('Concurrent updates')
}
