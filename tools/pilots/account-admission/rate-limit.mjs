// Local-only test double; hosted systems require a durable, distributed atomic
// implementation of this consume contract before doing hash work.
export function memoryRateLimit({windowMs=60000,accountMax=5,clientMax=12,maxEntries=512}={}){
 const accounts=new Map(),clients=new Map()
 function prune(table,now){for(const [id,v] of table)if(v.until<=now)table.delete(id)}
 function take(table,id,now,max){
  const old=table.get(id)
  if(old)return {ok:old.count<max,until:old.until,next:{count:Math.min(max,old.count+1),until:old.until}}
  if(table.size>=maxEntries)return {ok:false,until:now+windowMs}
  return {ok:true,until:now+windowMs,next:{count:1,until:now+windowMs}}
 }
 return {consume(accountId,clientId,now){
  if(typeof accountId!=='string'||typeof clientId!=='string'||!Number.isSafeInteger(now)||now<0)return {ok:false,retryAfter:60}
  prune(accounts,now);prune(clients,now)
  const a=take(accounts,accountId,now,accountMax),b=take(clients,clientId,now,clientMax)
  if(a.next)accounts.set(accountId,a.next)
  if(b.next)clients.set(clientId,b.next)
  return {ok:a.ok&&b.ok,retryAfter:Math.max(1,Math.ceil((Math.max(a.until,b.until)-now)/1000))}
 }}
}
