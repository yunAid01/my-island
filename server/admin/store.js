// The admin page's own database functions (tools/admin/schema.sql). The key
// stays on the server; a missing install is told apart from an outage.
const origin='https://ohluxikhsosbldkoneft.supabase.co/rest/v1/rpc/'
const apikey='sb_publishable_MPZSuQqBG-b0b1ogIxfuQA_y-A3NufC'
export class NotInstalled extends Error{constructor(){super('Admin storage is not installed');this.notInstalled=true}}
export async function adminRpc(name,body,{timeout=8000,request=fetch}={}){
 const reply=await request(origin+'island_admin_'+name+'_v1',{method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(timeout),
  headers:{apikey,'Content-Type':'application/json'},body:JSON.stringify(body)})
 if(reply.status===404)throw new NotInstalled()
 if(!reply.ok)throw Error('Admin storage unavailable')
 return reply.json()
}
