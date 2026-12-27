import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {syncBuiltinESMExports} from 'node:module'
import game from '../../api/game.js'

export const pass='owner-password-for-tests-only',secret='9'.repeat(64)
export function setup(t,env='production'){
 process.env.VERCEL_ENV=env
 process.env.ISLAND_PASS=pass
 process.env.ISLAND_SAVE_KEY=secret
 delete process.env.ISLAND_SAVE_PREVIEW_KEY
 delete process.env.ISLAND_GUEST_PASS
 t.mock.timers.enable({apis:['Date'],now:1800000000000})
 t.mock.method(globalThis,'fetch',async(_url,opts)=>{
  const body=JSON.parse(opts.body);assert.equal(body.expected_revision,null);assert.equal(body.new_state,null)
  return Response.json({revision:0,state:null})
 })
 t.mock.method(fs,'readFile',async()=>Buffer.from('game'))
 syncBuiltinESMExports()
 t.after(()=>{t.mock.restoreAll();syncBuiltinESMExports()})
}
export async function run(body,headers){
 const res={headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},end(data){this.data=data}}
 await game({method:'POST',headers,body},res)
 assert.equal(res.headers['Cache-Control'],'private, no-store')
 assert.equal(res.headers['X-Content-Type-Options'],'nosniff')
 return res
}
export const login=(role,body=pass)=>run(body,role===undefined?{}:{'x-island-role':String(role)})
export const invite=(token,raw=false)=>run(raw?'{"op":"invite"}':{op:'invite'},
 {authorization:'Bearer '+token,'content-type':'application/json'})
export function noSecrets(res){
 for(const key of ['Room','Host','Profile','Private'])assert.equal(res.headers['X-Island-'+key],undefined)
}
