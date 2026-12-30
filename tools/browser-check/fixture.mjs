import {readFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import game from '../../api/game.js'
import profile from '../../api/profile.js'
import garden from '../../api/garden.js'
import {perform,settlement} from '../../src/world/land/settlement.ts'
import {randomUUID} from 'node:crypto'

export function browserFixture(port){
 const previousPass=process.env.ISLAND_PASS,previousKey=process.env.ISLAND_SAVE_PREVIEW_KEY
 process.env.ISLAND_PASS=randomUUID()
 process.env.ISLAND_SAVE_PREVIEW_KEY=randomUUID().replaceAll('-','').repeat(2)
 // Replace only the database transport. No cloud keys or real player data in CI.
 const saves=new Map()
 const field=settlement(null)
 field.can=true
 field.plots=field.plots.slice(0,4)
 const collected=[[0,0,0],[0,0,0]]
 let gardenRevision=0
 const originalFetch=globalThis.fetch
 globalThis.fetch=async(url,opts)=>{
  if(String(url).endsWith('/rest/v1/rpc/island_garden_v1')){
   const {command,player}=JSON.parse(opts.body)
   const now=Date.now()
   let changed=false
   if(command.op==='seed'&&!gardenRevision){field.plots=command.plots;changed=true}
   if(command.index!==undefined&&JSON.stringify(field.plots[command.index])===JSON.stringify(command.expected)){
    changed=perform(field,{type:command.op,i:command.index,crop:command.crop},now+(command.op==='water'?900:0))
    if(changed&&command.op==='harvest')collected[player][command.expected.crop]++
   }
   if(changed)gardenRevision++
   return Response.json({revision:gardenRevision,receipts:collected[player],now,plots:gardenRevision?field.plots:null,changed})
  }
  if(!String(url).endsWith('/rest/v1/rpc/island_profile_v1'))return originalFetch(url,opts)
  const {player,expected_revision,new_state}=JSON.parse(opts.body)
  const row=saves.get(player)??{revision:0,state:null}
  if(expected_revision===null)return Response.json(row)
  if(expected_revision!==row.revision)return Response.json({conflict:true})
  saves.set(player,{revision:row.revision+1,state:new_state})
  return Response.json({revision:row.revision+1})
 }
 const server=createServer(async(req,res)=>{
  if(req.url==='/api/game'||req.url==='/api/profile'||req.url==='/api/garden'){
   let body=''
   for await(const part of req)body+=part
   req.body=body
   res.status=n=>{res.statusCode=n;return res}
   return req.url==='/api/game'?game(req,res):req.url==='/api/garden'?garden(req,res):profile(req,res)
  }
  res.setHeader('Content-Type','text/html')
  res.end(await readFile('dist/index.html'))
 }).listen(port,'127.0.0.1')
 async function close(){
  try{await new Promise((resolve,reject)=>server.close(error=>error?reject(error):resolve()))}
  finally{
   globalThis.fetch=originalFetch
   for(const [key,value] of [['ISLAND_PASS',previousPass],['ISLAND_SAVE_PREVIEW_KEY',previousKey]]){
    if(value===undefined)delete process.env[key]
    else process.env[key]=value
   }
  }
 }
 return {server,saves,field,close}
}
export async function enterIsland(page,role){
 await page.fill('#pass',process.env.ISLAND_PASS)
 await page.click('#login button[type=submit]')
 await page.selectOption('#mode',role)
 await page.click('#login button[type=submit]')
}
