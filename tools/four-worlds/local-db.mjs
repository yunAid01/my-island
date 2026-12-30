// The real SQL in a private local database, reached through a pretend fetch.
import {createHash} from 'node:crypto'
import {mkdtemp,mkdir,readFile,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import {installSql,readSchema} from './install.mjs'
import {oldRows,passwords,saveKeyHex} from './scenario.mjs'
export async function localDatabase(){
 const {PGlite}=await import(pathToFileURL(process.env.PGLITE).href),db=new PGlite()
 await db.exec('create role anon;create role authenticated;')
 await db.exec(await readFile(new URL('../../supabase/migrations/202612200001_island_profiles.sql',import.meta.url),'utf8'))
 await db.query("insert into island_private.save_keys values('production',$1)",[createHash('sha256').update(saveKeyHex).digest()])
 for(const [slot,row] of oldRows().entries())await db.query("insert into island_private.profiles(scope,role_id,revision,state) values('production',$1,$2,$3)",[slot,row.revision,JSON.stringify(row.state)])
 const shown=await db.exec(installSql(await readSchema(),Object.entries(passwords).map(([account,password])=>({account,password}))))
 await db.exec('set role anon')
 const args=body=>Object.keys(body).map((k,i)=>`${k}=>$${i+1}`).join(',')
 globalThis.fetch=async(url,{body})=>{
  const name=String(url).split('/').at(-1),b=JSON.parse(body)
  try{
   const r=await db.query(`select public.${name}(${args(b)}) as v`,Object.values(b).map(v=>v!==null&&typeof v==='object'?JSON.stringify(v):v))
   return {ok:true,json:async()=>r.rows[0].v}
  }catch(e){
   // The admin functions may not be installed, which the real service answers with 404.
   if(/function .* does not exist/.test(e.message))return {ok:false,status:404}
   console.error(name,e.message);return {ok:false,status:400}
  }
 }
 Object.assign(process.env,{VERCEL_ENV:'production',ISLAND_PASS:'0123456789abcdef',ISLAND_SAVE_KEY:saveKeyHex})
 return {db,installed:shown.at(-1).rows[0]}
}
// Requests read private/game.txt from the working folder.
export async function pretendGame(text){
 const dir=await mkdtemp(tmpdir()+'/four-worlds-');await mkdir(dir+'/private');await writeFile(dir+'/private/game.txt',text);process.chdir(dir)
}
