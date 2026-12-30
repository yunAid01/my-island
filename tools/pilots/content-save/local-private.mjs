import {initialAccountProfile,splitAccountProfile} from '../../../server/account-profile-fields.js'
import {accountProfileHandler} from '../../../server/account-profile-http.js'
import {privateAlbums} from './private-albums.mjs'
import {lifeService} from './life-service.mjs'
import {fish} from '../../../src/world/fishing/catalog/fishing.ts'
import {readFile} from 'node:fs/promises'
export async function startPrivate(db,ids){
 if(process.env.VERCEL||process.env.VERCEL_ENV||db.dataDir&&!db.dataDir.startsWith('memory://'))throw Error('Local only')
 const schema=await readFile(new URL('./local-life.sql',import.meta.url),'utf8')
 await db.exec(schema)
 for(const role of [0,1]){
  const id=ids[role],world='boksul',p=initialAccountProfile(role),h=p.home
  if(role===0){
   h.wood=4
   const counts=Array(24).fill(0);counts[22]=1
   h.insects={counts,total:counts.slice(),donated:[],ready:Array(24).fill(0)}
   for(const name of ['귤빛돔',fish.at(-1).name])p.fish[name]={count:1,total:1,best:3}
   h.woods={cut:{0:9},picked:{255:100}}
   h.fruit=[1,2,3,4,5,6,7,8]
   h.orchard={seeds:h.fruit.slice(),trees:Array(6).fill(null)}
   h.petRack={owned:[58,59,60],wearing:{boksul:60},trails:[],trail:-1}
   h.isles={'fish.carp':3,'done.roll-call':20817}
   p.wardrobe={owned:[0,130,153],wearing:153}
  }else h.fruit=[1,2,3]
  const {assets,estate}=splitAccountProfile(p,role)
  const life={version:1,job:null,garden:{worldId:world,revision:0,members:['owner'],inventory:[{id:'seed-1',species:'acornoak',owner:'owner',source:'seed'}],specimens:[],collected:[]}}
  await db.query('update island_account_draft.personal_progress set state=$2 where account_id=$1',[id,JSON.stringify(assets)])
  await db.query('insert into island_account_draft.estates values($1,$2,1,$3) on conflict(world_id,account_id) do update set state=excluded.state',[world,id,JSON.stringify(estate)])
  await db.query("insert into island_private_life.bindings values($1,$2,$3,'fixture',$2)",[world,id,role])
  await db.query('insert into island_private_life.homes values($1,$2,$3)',[world,id,JSON.stringify(life)])
 }
 return async(op,p)=>{
  const args=op==='read'?[p.p_nonce]:[p.p_nonce,p.p_operation,p.p_asset_rev,p.p_assets,p.p_estate_rev,p.p_estate,p.p_life]
  const sql=op==='read'?'select public.island_life_read_review($1) as v':'select public.island_life_commit_review($1,$2,$3,$4,$5,$6,$7) as v'
  return (await db.query(sql,args)).rows[0].v
 }
}
export function localPrivate(f,rpc,root,clock){
 const album=privateAlbums(root,rpc)
 const profile=accountProfileHandler({env:()=>({VERCEL_ENV:'preview'}),config:()=>({}),verify:h=>f.verify(h),rpc:()=>rpc,life:lifeService(rpc,clock)})
 return {profile,async photos(req,res){
  if(req.method!=='POST'||req.headers['content-type']!=='application/json')return res.status(400).end()
  const member=f.verify(req.headers.authorization)
  if(!member)return res.status(401).end()
  const parts=[];let bytes=0
  for await(const chunk of req){bytes+=chunk.length;if(bytes>3200000)return res.status(413).end();parts.push(chunk)}
  const r=await album(member,JSON.parse(Buffer.concat(parts).toString()))
  res.status(r.status).end(JSON.stringify(r.data??{}))
 }}
}
