import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {syncBuiltinESMExports} from 'node:module'
import game from '../api/game.js'
import profile from '../api/profile.js'
import {settlement} from '../src/world/land/settlement.ts'

const pass='password-for-tests-only',secret='a'.repeat(64)
const state={version:1,role:0,home:settlement(null),fish:{귤빛돔:{count:1,total:1,best:32}},
 gifts:[1,3],tool:'rod',spot:{zone:'home',seed:0,x:-.86,z:1.6,yaw:0}}
function response(){
 return {headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},
  end(data){this.data=data;return this}}
}
async function login(role=0,body=pass){
 const res=response()
 await game({method:'POST',headers:{'x-island-role':String(role)},body},res)
 return res
}
async function request(token,body={op:'load'}){
 const res=response()
 await profile({method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body},res)
 assert.equal(res.headers['Cache-Control'],'private, no-store')
 return {status:res.code,data:res.data?JSON.parse(res.data):null}
}
function setup(t){
 process.env.ISLAND_PASS=pass
 process.env.ISLAND_SAVE_KEY=secret
 process.env.ISLAND_SAVE_PREVIEW_KEY='b'.repeat(64)
 process.env.VERCEL_ENV='production'
 t.mock.method(fs,'readFile',async()=>Buffer.from('fixture game'))
 syncBuiltinESMExports()
 t.after(()=>{t.mock.restoreAll();syncBuiltinESMExports()})
 const rows=new Map()
 t.mock.method(globalThis,'fetch',async(url,options)=>{
  assert.equal(url,'https://ohluxikhsosbldkoneft.supabase.co/rest/v1/rpc/island_profile_v1')
  assert.match(options.headers.apikey,/^sb_publishable_/)
  assert.equal(options.headers.Authorization,undefined)
  assert.equal(options.redirect,'error')
  assert.equal(options.method,'POST')
  const {access_key,player,expected_revision,new_state}=JSON.parse(options.body)
  assert.equal(access_key,process.env.VERCEL_ENV==='production'?secret:'b'.repeat(64))
  const slot=access_key+player
  const old=rows.get(slot)
  if(expected_revision===null)return Response.json(old??{revision:0,state:null})
  if(expected_revision!==(old?.revision??0))return Response.json({conflict:true})
  const revision=expected_revision+1
  rows.set(slot,{revision,state:new_state})
  return Response.json({revision})
 })
 return rows
}
const getToken=async role=>(await login(role)).headers['X-Island-Profile']
export {setup,state,login,getToken,pass,secret,request}
