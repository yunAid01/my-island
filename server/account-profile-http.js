import {accountProfileTransaction} from './account-profile-store.js'
const limit=48*1024
// A narrow adapter, never recognizes legacy w1 or local1 tokens. Dependency
// injection lets tests exercise the real HTTP contract against a local DB.
export function accountProfileHandler({config,verify,rpc,readCharacter,purchase,life,env=()=>process.env}){
 return async (req,res)=>{
  if(env().VERCEL_ENV!=='preview')return res.status(503).end()
  if(req.method!=='POST')return res.status(405).end()
  const settings=config(env());if(!settings)return res.status(503).end()
  const member=verify(req.headers?.authorization,settings)
  if(!member)return res.status(401).end()
  if(Number(req.headers['content-length'])>limit)return res.status(413).end()
  if(!/^application\/json(?:;|$)/i.test(req.headers?.['content-type']??''))return res.status(415).end()
  let body
  try{
   const raw=req.body
   if(Buffer.byteLength(typeof raw==='string'?raw:JSON.stringify(raw))>limit)return res.status(413).end()
   body=typeof raw==='string'?JSON.parse(raw):raw
  }catch{return res.status(400).end()}
  try{
   if(env().ISLAND_ACCOUNT_SCENE_PREVIEW==='1'||env().ISLAND_ACCOUNT_SERVER_HINT_PILOT==='1'){
    if(body?.op!=='load-existing'||!await (await import('./account-scene/preview.mjs')).allowedSceneProfile(member))return res.status(403).end()
   }
   if(life&&(body?.op==='life'||body?.op==='life-read')){
    const result=await life.run(member,body)
    return res.status(result.status).end(result.status===200?JSON.stringify(result.data):undefined)
   }
   // Only the loopback harness supplies a purchase adapter. Never supplied by accountProfileHttp.
   if(purchase&&body?.op==='buy-bench'){
    const result=await purchase(member,body,rpc(settings))
    return res.status(result.status).end(result.status===200?JSON.stringify({revision:result.revision,estateRevision:result.estateRevision}):undefined)
   }
   const {status,data}=await accountProfileTransaction(member,body,rpc(settings),!!purchase)
   // Optional private selection, bound to the same active session as the read.
   if(status===200&&body.op==='load-existing'&&readCharacter){
    const selection=await readCharacter(member.nonce)
    if(!selection)return res.status(409).end()
    data.character={avatar:selection.avatar,hair:selection.hair}
   }
   return res.status(status).end(data===undefined?undefined:JSON.stringify(status===200?{...data,worldId:member.worldId}:data))
  }catch(error){return res.status(error?.kind==='denied'?401:503).end()}
 }
}
export async function accountProfileHttp(req,res){
 // Avoid importing any preview authentication or privileged adapter in the
 // unchanged production path, even if a client spoofs the header prefix.
 if(process.env.VERCEL_ENV!=='preview')return res.status(503).end()
 const [{accountPreviewConfig,accountPreviewRpc},{verifyAccountPreview}]=await Promise.all([
  import('./account-preview-rpc.js'),import('./account-preview-token.js')])
 return accountProfileHandler({config:accountPreviewConfig,verify:verifyAccountPreview,rpc:accountPreviewRpc})(req,res)
}
